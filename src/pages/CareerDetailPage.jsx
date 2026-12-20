import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { careerApi, errorMessage } from '../services/api';
import { JOB_ZONES, onetLink } from '../utils/onet';

export default function CareerDetailPage() {
  const { id } = useParams();
  const [career, setCareer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    careerApi.getCareer(id)
      .then(({ data }) => setCareer(data))
      .catch((err) => {
        if (err.response?.status !== 404) setError(errorMessage(err, 'Could not load this career.'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
        <div className="text-ink-500 text-sm">Loading…</div>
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

  if (!career) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-ink-950 mb-4">Career not found</h2>
          <Link to="/" className="btn-primary">Go Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Header Card */}
        <div className="card mb-6 border-ink-300/60">
          <span className="section-label mb-3 block">Career Details</span>
          <h1 className="text-3xl font-bold text-ink-950 mb-3">{career.title}</h1>
          <p className="text-ink-600 leading-relaxed mb-5">{career.description}</p>

          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm mb-6">
            <div>
              <dt className="text-ink-500 text-xs">Field</dt>
              <dd className="text-ink-800">{career.field_name}</dd>
            </div>
            {career.job_zone && (
              <div>
                <dt className="text-ink-500 text-xs">Preparation (O*NET Job Zone {career.job_zone})</dt>
                <dd className="text-ink-800">{JOB_ZONES[career.job_zone]}</dd>
              </div>
            )}
            {career.onet_code && (
              <div className="sm:col-span-2">
                <dt className="text-ink-500 text-xs">Data source</dt>
                <dd className="text-ink-800">
                  <a
                    href={onetLink(career.onet_code)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-ink-950"
                  >
                    O*NET {career.onet_code}: {career.onet_title}
                  </a>
                </dd>
              </div>
            )}
          </dl>

          <Link to={`/career/${id}/analysis`} state={{ career }} className="btn-primary text-sm">
            Analyze Your Skills
          </Link>
        </div>

        {/* Required Skills */}
        <div className="card">
          <h2 className="text-lg font-semibold text-ink-900 mb-1">Key skills</h2>
          <p className="text-xs text-ink-500 mb-5">
            The technologies O*NET lists as in demand in this job's postings. Whether each is core, one of several
            alternatives, or a bonus is an AI estimate of what entry-level postings require. Core and alternatives
            are needed at intermediate level; bonus technologies at none.
          </p>
          {career.required_skills?.length === 0 && (
            <p className="text-sm text-ink-600">O*NET lists no technologies for this occupation.</p>
          )}
          <div className="space-y-2.5">
            {career.required_skills?.map((skill) => (
                <div key={skill.skill_id} className="p-4 bg-ink-200/50 rounded-xl border border-ink-300/30">
                  <h3 className="text-sm font-medium text-ink-800">{skill.skill_name}</h3>
                  <p className="text-xs text-ink-600 mt-0.5">
                    {skill.role === 'choice' ? `Choose one: ${skill.choice_group}` : skill.role === 'bonus' ? 'Bonus' : 'Core'}
                    {!skill.in_demand && ' · O*NET hot technology, not listed as in demand for this job'}
                  </p>
                  {skill.required_level && (
                    <p className="text-xs font-mono text-ink-500 mt-0.5">
                      Needed: {skill.required_level}
                    </p>
                  )}
                </div>
              ))}
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link to="/" className="text-sm text-ink-500 hover:text-ink-700 transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
