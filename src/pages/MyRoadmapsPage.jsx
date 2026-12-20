import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roadmapApi, errorMessage } from '../services/api';

export default function MyRoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    roadmapApi.listRoadmaps()
      .then(res => setRoadmaps(res.data))
      .catch(err => setError(errorMessage(err, 'Could not load your roadmaps.')))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
        <div className="text-ink-500 text-sm">Loading your roadmaps…</div>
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

  return (
    <div className="py-12 px-6 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="section-label">History</span>
            <h1 className="text-3xl font-bold text-ink-950 mt-2">My Roadmaps</h1>
            <p className="text-ink-500 text-sm mt-1">Your AI-generated learning plans</p>
          </div>
          <Link to="/quiz" className="btn-primary text-sm">
            New Analysis
          </Link>
        </div>

        {roadmaps.length === 0 ? (
          <div className="card text-center py-16 border-ink-200/40">
            <div className="w-12 h-12 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-ink-900 mb-2">No roadmaps yet</h2>
            <p className="text-ink-500 text-sm mb-6">Take the quiz and analyze your skill gaps to generate a personalized roadmap.</p>
            <Link to="/quiz" className="btn-primary">Start Career Assessment</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {roadmaps.map((roadmap, idx) => (
              <Link
                key={roadmap.id}
                to={`/roadmap/${roadmap.id}`}
                className="card hover:border-ink-300 flex items-center gap-5 animate-slide-up group"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center shrink-0">
                  <span className="text-primary-600 font-bold text-sm">{roadmap.readiness_score.toFixed(0)}%</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-ink-900 group-hover:text-ink-950 transition-colors">
                    {roadmap.career_title}
                  </h3>
                  <p className="text-xs text-ink-500 mt-0.5">
                    {new Date(roadmap.created_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:flex items-center gap-1.5">
                    <div className="w-24 h-1.5 bg-ink-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full"
                        style={{ width: `${roadmap.readiness_score}%` }}
                      />
                    </div>
                    <span className="text-xs text-ink-500">readiness</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
