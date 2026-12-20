import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { roadmapApi, errorMessage } from '../services/api';
import RatingFeedback from '../components/RatingFeedback';

// "https://www.kaggle.com/learn" -> "kaggle.com/learn"
function linkLabel(url) {
  try {
    const { hostname, pathname } = new URL(url);
    const path = pathname.replace(/\/$/, '');
    const label = hostname.replace(/^www\./, '') + path;
    return label.length > 48 ? label.slice(0, 47) + '…' : label;
  } catch {
    return url;
  }
}

// gap_coverage was scored by the AI reviewer until 2026-12-12; it is now checked in code
const CRITERIA = {
  gap_coverage: 'covers your gaps',
  level: 'right level for you',
  feasibility: 'doable in the time',
  resource_relevance: 'useful links',
};

// What the automatic review said about a plan, in plain words. For plans that passed, the scores are
// folded away so they do not sway the user's own rating. A failed plan gets a short warning only; the
// scores and the reviewer's comments are kept with the roadmap for the evaluation, not shown.
function ReviewNote({ plan }) {
  const evaluation = plan.evaluation;
  if (!evaluation) return null;
  const attempts = evaluation.attempts || [];
  const last = attempts[attempts.length - 1];
  const verdict = last?.verdict;
  const linksKept = last?.links?.kept ?? 0;
  const reused = evaluation.from_cache && ' This plan was first written for someone with exactly the same skills and gaps, and reused for you.';

  if (evaluation.status === 'passed') {
    return (
      <details className="mb-4 px-4 py-3 rounded-xl border border-ink-300 bg-ink-100 text-xs text-ink-600 leading-relaxed">
        <summary className="cursor-pointer text-ink-800">
          Passed an automatic AI review{attempts.length > 1 && ' on the second try'}. Show the scores
        </summary>
        <p className="mt-2">
          {Object.entries(CRITERIA).filter(([key]) => key in verdict.scores)
            .map(([key, text]) => `${text} ${verdict.scores[key]}/5`).join(' · ')}.
          {' '}{linksKept} {linksKept === 1 ? 'link was' : 'links were'} opened and working when the plan was made.
          {reused}
        </p>
        <p className="mt-1 text-ink-500">The reviewer is also an AI, so its scores are a guide, not a guarantee.</p>
      </details>
    );
  }

  if (evaluation.status === 'failed') {
    return (
      <div className="mb-4 px-4 py-3 rounded-xl border border-amber-300 bg-amber-50 text-sm text-ink-800" role="status">
        This plan did not pass all of our automatic quality checks, so some parts may not fit you well. Use it as a
        starting point.
      </div>
    );
  }

  return (
    <div className="mb-4 px-4 py-3 rounded-xl border border-amber-300 bg-amber-50 text-sm text-ink-800" role="status">
      The automatic review could not be run for this plan, so it has not been checked. Its links were still opened
      and {linksKept} worked.
    </div>
  );
}

export default function RoadmapPage() {
  const { id } = useParams();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('1week');
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    roadmapApi.getRoadmap(id)
      .then(({ data }) => setRoadmap(data))
      .catch((err) => {
        if (err.response?.status !== 404) setError(errorMessage(err, 'Could not load this roadmap.'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
        <div className="text-ink-500 text-sm">Loading your roadmap…</div>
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

  if (!roadmap) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-ink-950 mb-4">Roadmap not found</h2>
          <Link to="/" className="btn-primary">Go Home</Link>
        </div>
      </div>
    );
  }

  // Roadmaps have one plan of the length the user chose; older ones have three fixed-length plans (tabs)
  const tabs = roadmap.plan
    ? [{ key: roadmap.duration.key, label: roadmap.duration.label, data: roadmap.plan }]
    : [
      { key: '1week',  label: '1 Week',   data: roadmap.roadmap_1week },
      { key: '1month', label: '1 Month',  data: roadmap.roadmap_1month },
      { key: '3month', label: '3 Months', data: roadmap.roadmap_3month },
    ];

  const activeTabInfo = tabs.length === 1 ? tabs[0] : tabs.find(t => t.key === activeTab);
  const activeRoadmap = activeTabInfo?.data;
  const activeFailed = !activeRoadmap && roadmap.failed_timeframes?.includes(activeTabInfo.key);

  return (
    <div className="py-12 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="card mb-6 text-center border-primary-500/10">
          <span className="section-label mb-3 block">Your Learning Roadmap</span>
          <h1 className="text-3xl font-bold text-ink-950 mb-1">{roadmap.career?.title}</h1>
          {roadmap.duration && <p className="text-sm text-ink-600">{roadmap.duration.label}</p>}
          <div className="mt-4 inline-flex items-baseline gap-1.5 px-5 py-2 bg-primary-500/10 border border-primary-500/20 rounded-xl">
            <span className="text-2xl font-bold font-mono accent-text">{roadmap.readiness_score.toFixed(0)}%</span>
            <span className="text-xs text-ink-500">Current Readiness</span>
          </div>
        </div>

        {/* Tabs (only older roadmaps have more than one plan) */}
        {tabs.length > 1 && <div className="flex gap-2 mb-6 bg-ink-100 border border-ink-200 rounded-xl p-1">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-primary-500 text-ink-50 shadow-sm'
                  : 'text-ink-600 hover:text-ink-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>}

        {activeFailed && (
          <div className="mb-4 px-4 py-3 rounded-xl border border-amber-300 bg-amber-50 text-sm text-ink-800" role="status">
            The AI could not write this plan.{' '}
            <Link to={`/career/${roadmap.career?.id}/analysis`} className="underline font-medium">
              Try creating the roadmap again
            </Link>
          </div>
        )}

        {activeRoadmap && <ReviewNote plan={activeRoadmap} />}

        {activeRoadmap?.is_fallback && (
          <div className="mb-4 px-4 py-3 rounded-xl border border-amber-300 bg-amber-50 text-sm text-ink-800" role="status">
            The AI could not create this plan, so a generic starter plan is shown instead. It is not
            based on your skills.{' '}
            <Link to={`/career/${roadmap.career?.id}/analysis`} className="underline font-medium">
              Try generating again
            </Link>
          </div>
        )}

        {activeRoadmap && (
          <div className="space-y-4 animate-fade-in">
            {/* Goals */}
            <div className="card">
              <h2 className="text-base font-semibold text-ink-900 mb-3">Goals</h2>
              <ul className="space-y-2">
                {activeRoadmap.goals?.map((goal, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-600">
                    <span className="text-primary-500 mt-0.5 shrink-0">›</span>
                    {goal}
                  </li>
                ))}
              </ul>
            </div>

            {/* Weekly Plan */}
            {activeRoadmap.weeks?.map((week, idx) => (
              <div key={idx} className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary-500/10 border border-primary-500/20 text-primary-600 rounded-xl flex items-center justify-center font-bold font-mono text-sm shrink-0">
                    W{week.week_number}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-ink-900">{week.focus_area}</h3>
                    <p className="text-xs font-mono text-ink-500">Week {week.week_number}</p>
                  </div>
                </div>

                <div className="space-y-2.5 mb-4">
                  {week.tasks?.map((task, taskIdx) => (
                    <div key={taskIdx} className="p-3.5 bg-ink-200/50 rounded-xl border border-ink-300/30">
                      <div className="flex items-start justify-between gap-3 mb-1.5">
                        <h4 className="text-sm font-medium text-ink-800 flex-1">{task.task}</h4>
                        <span className="text-xs font-mono text-ink-500 shrink-0">{task.estimated_hours}h</span>
                      </div>
                      <p className="text-xs text-ink-500 mb-2">
                        Skill: <span className="text-ink-600">{task.skill_targeted}</span>
                      </p>
                      {task.resources?.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {task.resources.map((resource, resIdx) => (
                            <a
                              key={resIdx}
                              href={resource}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-primary-600 hover:text-primary-700 transition-colors hover:underline"
                            >
                              {linkLabel(resource)}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="px-4 py-3 bg-ink-200/50 border border-ink-300 rounded-xl">
                  <span className="text-xs font-semibold text-ink-800">Milestone · </span>
                  <span className="text-xs text-ink-600">{week.milestone}</span>
                </div>
              </div>
            ))}

            {/* Success Criteria */}
            <div className="card border-primary-500/10">
              <h2 className="text-base font-semibold text-ink-900 mb-3">Success Criteria</h2>
              <ul className="space-y-2">
                {activeRoadmap.success_criteria?.map((criterion, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-600">
                    <svg className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {criterion}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeRoadmap && !activeRoadmap.is_fallback && (
          <RatingFeedback
            kind="roadmap"
            targetId={roadmap.id}
            timeframe={activeTabInfo.key}
            question={tabs.length > 1 ? `How useful is this ${activeTabInfo.label.toLowerCase()} plan for you?` : 'How useful is this plan for you?'}
          />
        )}

        <div className="mt-8 flex justify-between text-sm">
          <Link to="/roadmaps" className="text-ink-500 hover:text-ink-700">All my roadmaps</Link>
          <Link to="/" className="text-ink-500 hover:text-ink-700">Back to home</Link>
        </div>
      </div>
    </div>
  );
}
