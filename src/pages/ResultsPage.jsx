import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { quizApi, careerApi, errorMessage } from '../services/api';
import RatingFeedback from '../components/RatingFeedback';
import { JOB_ZONES, onetLink } from '../utils/onet';

const AREA_ORDER = ['REALISTIC', 'INVESTIGATIVE', 'ARTISTIC', 'SOCIAL', 'ENTERPRISING', 'CONVENTIONAL'];
const label = (code) => code.charAt(0) + code.slice(1).toLowerCase();

function cachedResults() {
  try {
    const stored = JSON.parse(localStorage.getItem('latestQuizResults'));
    // Results saved before the full O*NET catalogue have no clear_profile flag and are reloaded
    return stored && 'clear_profile' in stored ? stored : null;
  } catch {
    return null;
  }
}

export default function ResultsPage() {
  const location = useLocation();
  const [results, setResults] = useState(() => location.state?.results ?? cachedResults());
  const [loading, setLoading] = useState(!results);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    quizApi.getLatestResult()
      .then(({ data }) => {
        setResults(data);
        localStorage.setItem('latestQuizResults', JSON.stringify(data));
      })
      .catch((err) => {
        if (err.response?.status !== 404) setError(errorMessage(err, 'Could not load your results.'));
      })
      .finally(() => setLoading(false));
  };

  // The local copy is cleared on logout, so fall back to the saved result on the server
  useEffect(() => {
    if (!results) load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4">
        <p className="text-ink-500 text-sm">Loading your results…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-sm text-red-700 mb-4" role="alert">{error}</p>
          <button onClick={load} className="btn-primary">Try again</button>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-ink-950 mb-4">No results yet</h2>
          <Link to="/quiz" className="btn-primary">Take the assessment</Link>
        </div>
      </div>
    );
  }

  const { personality_type, holland_code, score_breakdown, top_careers, quiz_result_id, clear_profile } = results;
  const areas = [...AREA_ORDER].sort((a, b) => score_breakdown[b] - score_breakdown[a]);
  const topScore = score_breakdown[areas[0]];
  const tied = areas.filter((a) => score_breakdown[a] === topScore);

  return (
    <div className="py-12 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Interest profile */}
        <section className="mb-10">
          <span className="section-label">Your interest profile</span>
          {clear_profile ? (
            <>
              <h1 className="text-3xl font-bold text-ink-950 mt-2 mb-1">
                Holland code <span className="font-mono accent-text">{holland_code}</span>
              </h1>
              <p className="text-ink-600 mb-1">
                {tied.length > 1
                  ? <>You scored equally high on {tied.map(label).join(' and ')}.</>
                  : <>Your strongest interest area is <strong>{personality_type.name}</strong>.</>}
              </p>
              <p className="text-ink-600 text-sm leading-relaxed mb-6">{personality_type.description}</p>
            </>
          ) : (
            <h1 className="text-3xl font-bold text-ink-950 mt-2 mb-6">No clear pattern yet</h1>
          )}

          <div className="space-y-2.5">
            {areas.map((area) => (
              <div key={area} className="flex items-center gap-4">
                <span className="w-28 text-sm text-ink-700 shrink-0">{label(area)}</span>
                <div className="flex-1 h-2 bg-ink-200 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-500 rounded-full" style={{ width: `${score_breakdown[area]}%` }} />
                </div>
                <span className="text-xs font-mono text-ink-500 w-10 text-right">{score_breakdown[area].toFixed(0)}%</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-ink-500 mt-3 leading-relaxed">
            Each area is the share of the maximum score you could get from its five statements.
            The six areas are Holland's RIASEC interest types, the model used by the O*NET Interest Profiler.
            {clear_profile && tied.length > 1 && ' Tied areas are listed in R-I-A-S-E-C order.'}
          </p>
        </section>

        {clear_profile ? (
          <CareerMatches quizResultId={quiz_result_id} initial={top_careers} />
        ) : (
          <section className="border-t border-ink-200 pt-8">
            <h2 className="text-2xl font-bold text-ink-950 mb-2">Your answers don't point clearly to any area</h2>
            <p className="text-ink-600 text-sm leading-relaxed mb-3">
              Your highest and lowest areas are only {results.differentiation.toFixed(0)} points apart, so your
              profile is almost flat. Matching works by comparing the shape of your profile with each job's, and a
              flat profile has no shape to compare. Any list of careers we showed you would be close to random.
            </p>
            <p className="text-ink-600 text-sm leading-relaxed mb-5">
              Try the assessment again and use the ends of the scale where you can: a clear "dislike" tells us as
              much as a clear "like".
            </p>
            <Link to="/quiz" className="btn-primary text-sm">Retake the assessment</Link>
          </section>
        )}

        <div className="mt-8 flex justify-between text-sm">
          {clear_profile ? (
            <Link to="/quiz" className="text-ink-500 hover:text-ink-700">Retake the assessment</Link>
          ) : <span />}
          <Link to="/" className="text-ink-500 hover:text-ink-700">Back to home</Link>
        </div>
      </div>
    </div>
  );
}

const PAGE_SIZE = 10;

// Matches are ranked against every occupation in the catalogue. The first ten come with the result; the rest,
// or the best matches inside one field, are fetched when asked for.
function CareerMatches({ quizResultId, initial }) {
  const [fields, setFields] = useState([]);
  const [field, setField] = useState('');
  const [matches, setMatches] = useState(initial);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    careerApi.listFields().then(({ data }) => setFields(data)).catch(() => {});
  }, []);

  const catalogueSize = fields.reduce((sum, f) => sum + f.count, 0);

  const load = async (nextField, offset) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await quizApi.browseMatches(quizResultId, {
        field: nextField || undefined, offset, limit: PAGE_SIZE,
      });
      setMatches((prev) => (offset === 0 ? data.items : [...prev, ...data.items]));
      setTotal(data.total);
    } catch (err) {
      setError(errorMessage(err, 'Could not load more matches.'));
    } finally {
      setLoading(false);
    }
  };

  const chooseField = (value) => {
    setField(value);
    if (value) {
      load(value, 0);
    } else {
      setMatches(initial);
      setTotal(null);
    }
  };

  const canShowMore = matches.length < (total ?? catalogueSize);

  return (
    <section>
      <span className="section-label">Career matches</span>
      <h2 className="text-2xl font-bold text-ink-950 mt-2 mb-1">
        {field ? 'Your best matches in this field' : 'Your best matches'}
      </h2>
      <p className="text-sm text-ink-500 mb-1">
        Ranked against {catalogueSize ? `all ${catalogueSize}` : 'all'} technical occupations PathPrism takes from the O*NET database.
      </p>
      <p className="text-xs text-ink-500 leading-relaxed mb-5">
        Fit is the correlation (r) between your six interest scores and the six O*NET gives the occupation.
        1 means the same shape, 0 means no relation and a negative value means opposite interests.
        We call 0.6 or more a strong fit and 0.3 to 0.6 a moderate fit.
      </p>

      {fields.length > 0 && (
        <div className="mb-5">
          <label htmlFor="field" className="block text-xs text-ink-500 mb-1.5">Only show jobs in</label>
          <select
            id="field"
            value={field}
            onChange={(e) => chooseField(e.target.value)}
            className="input-field text-sm max-w-md"
          >
            <option value="">Any field</option>
            {fields.map((f) => (
              <option key={f.code} value={f.code}>{f.name} ({f.count})</option>
            ))}
          </select>
        </div>
      )}

      <ol className="space-y-4">
        {matches.map((match, idx) => (
          <li key={match.career.id} className="card">
            <div className="flex items-baseline justify-between gap-4 mb-1">
              <h3 className="text-lg font-semibold text-ink-950">
                <span className="font-mono text-sm text-ink-400 mr-2">#{idx + 1}</span>
                {match.career.title}
              </h3>
              <span className="font-mono text-xs text-ink-700 shrink-0 text-right">
                {match.fit}<br />r = {match.match_score.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-ink-500 mb-2">
              {match.career.field_name}
              {match.career.job_zone && <> · {JOB_ZONES[match.career.job_zone]}</>}
            </p>
            <p className="text-ink-600 text-sm leading-relaxed mb-2 line-clamp-3">{match.career.description}</p>
            <p className="text-ink-700 text-sm leading-relaxed mb-3">{match.reasoning}</p>
            <p className="text-xs text-ink-500 mb-4">
              Source:{' '}
              <a href={onetLink(match.career.onet_code)} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink-700">
                O*NET {match.career.onet_code}
              </a>
            </p>
            <div className="flex gap-3">
              <Link to={`/career/${match.career.id}`} className="btn-secondary text-sm flex-1">
                View details
              </Link>
              <Link to={`/career/${match.career.id}/analysis`} state={{ career: match.career }} className="btn-primary text-sm flex-1">
                Check my skills
              </Link>
            </div>
          </li>
        ))}
      </ol>

      {loading && <p className="text-sm text-ink-500 mt-4" role="status">Loading matches…</p>}
      {error && <p className="text-sm text-red-700 mt-4" role="alert">{error}</p>}
      {!loading && canShowMore && (
        <button type="button" onClick={() => load(field, matches.length)} className="btn-secondary text-sm mt-5">
          Show {PAGE_SIZE} more
        </button>
      )}

      <RatingFeedback
        kind="matches"
        targetId={quizResultId}
        question="How well does this list of matches fit you?"
      />
    </section>
  );
}
