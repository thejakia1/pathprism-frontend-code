import { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { careerApi, roadmapApi, errorMessage } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

// Quick choices for the roadmap length; anything else can be typed (the server reads it, see app/duration.py)
const QUICK_LENGTHS = ['1 week', '1 month', '3 months'];

// Self-ratings are kept per user and career so they survive leaving the page (cleared on logout)
const storageKey = (userId, careerId) => `skills:${userId}:${careerId}`;

// The job's technologies in sections: core, each choose-one group, then bonus (the server sends them in that order)
function skillSections(skills) {
  const sections = [];
  for (const skill of skills) {
    const id = skill.role === 'choice' ? `choice:${skill.choice_group}` : skill.role;
    let section = sections.find((s) => s.id === id);
    if (!section) {
      section = { id, role: skill.role, group: skill.choice_group, skills: [] };
      sections.push(section);
    }
    section.skills.push(skill);
  }
  return sections;
}

const SECTION_TEXT = {
  core: ['Core', 'Most entry-level jobs expect all of these.'],
  bonus: ['Bonus', 'Useful extras. They never lower your readiness.'],
};

function loadSavedSkills(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

export default function SkillGapPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const key = storageKey(user?.id, id);
  const [career, setCareer] = useState(location.state?.career || null);
  const [skills, setSkills] = useState([]);
  const [userSkills, setUserSkills] = useState(() => loadSavedSkills(key));
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [stages, setStages] = useState(null);
  const [duration, setDuration] = useState('1 week');
  const progressId = useRef(null);
  const submitting = useRef(false); // a second click before the re-render must not start a second roadmap
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  const loadCareer = () => {
    setLoadError('');
    careerApi.getCareer(id)
      .then(({ data }) => {
        setCareer(data);
        setSkills(data.required_skills);
      })
      .catch((err) => setLoadError(errorMessage(err, 'Could not load the skills for this career.')));
  };

  useEffect(loadCareer, [id]);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(userSkills));
  }, [key, userSkills]);

  // While the roadmaps are made, count the seconds and ask the server what each plan is doing
  useEffect(() => {
    if (!generating) return;
    setElapsed(0);
    setStages(null);
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    const poll = setInterval(() => {
      roadmapApi.getProgress(progressId.current)
        .then(({ data }) => setStages(data.stages))
        .catch(() => {}); // not started yet, or another server process: the timer still runs
    }, 2000);
    return () => {
      clearInterval(timer);
      clearInterval(poll);
    };
  }, [generating]);

  const handleSkillToggle = (skillId, level) => {
    const existing = userSkills.find(s => s.skill_id === skillId);
    if (existing) {
      if (existing.level === level) {
        setUserSkills(userSkills.filter(s => s.skill_id !== skillId));
      } else {
        setUserSkills(userSkills.map(s =>
          s.skill_id === skillId ? { ...s, level } : s
        ));
      }
    } else {
      setUserSkills([...userSkills, { skill_id: skillId, level }]);
    }
    setAnalysis(null); // the old analysis no longer matches the ratings
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await careerApi.analyzeSkillGap(id, { user_skills: userSkills });
      setAnalysis(response.data);
    } catch (err) {
      setError(errorMessage(err, 'Could not analyse your skills. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async (event) => {
    event?.preventDefault();
    if (submitting.current || !duration.trim()) return;
    submitting.current = true;
    progressId.current = crypto.randomUUID();
    setGenerating(true);
    setError('');
    try {
      const response = await roadmapApi.generateRoadmap({
        career_id: id,
        user_skills: userSkills,
        duration: duration.trim(),
        progress_id: progressId.current,
      });
      navigate(`/roadmap/${response.data.roadmap_id}`);
    } catch (err) {
      setError(errorMessage(err, 'Could not create your roadmap. Please try again.'));
      setGenerating(false);
      submitting.current = false;
    }
  };

  if (loadError) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-sm text-red-700 mb-4" role="alert">{loadError}</p>
          <button onClick={loadCareer} className="btn-primary">Try again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <span className="section-label">Skill Analysis</span>
          <h1 className="text-3xl font-bold text-ink-950 mt-2">{career?.title || 'Career'}</h1>
          <p className="text-ink-500 text-sm mt-1">
            These are the technologies O*NET lists as in demand for this job. Pick your level for the ones you have used,
            and leave the rest unselected. Your choices are saved on this device. Where O*NET lists alternatives, one of
            them is enough. Which technologies are core, alternatives or bonus is estimated by AI, because O*NET does not say.
            Core technologies and alternatives are needed at intermediate level.
          </p>
          <p className="text-ink-500 text-xs mt-2">
            Basic: you have tried it a few times. Intermediate: you use it regularly without help.
            Advanced: you could handle hard cases or teach it to someone else.
          </p>
        </div>

        {/* Skill Selection */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-ink-900 mb-4">Technologies for This Job</h2>
          {career?.required_skills && skills.length === 0 && (
            <p className="text-sm text-ink-600">O*NET lists no technologies for this occupation, so there is nothing to check.</p>
          )}
          {skillSections(skills).map((section, sectionIdx) => {
            const [title, note] = section.role === 'choice'
              ? [`Choose one: ${section.group}`, 'One of these is enough. Rate the one you use.']
              : SECTION_TEXT[section.role] || SECTION_TEXT.core;
            return (
              <div key={section.id} className={sectionIdx > 0 ? 'mt-5' : ''}>
                <h3 className="text-sm font-semibold text-ink-800">{title}</h3>
                <p className="text-xs text-ink-500 mb-2">{note}</p>
                <div className="space-y-2">
                  {section.skills.map(skill => {
                    const userSkill = userSkills.find(s => s.skill_id === skill.skill_id);
                    return (
                      <div key={skill.skill_id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-ink-200/50 rounded-xl border border-ink-300/40">
                        <div>
                          <span className="text-sm font-medium text-ink-800">{skill.skill_name}</span>
                          {skill.required_level && (
                            <span className="block text-xs text-ink-500">
                              Needed: {skill.required_level}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          {['basic', 'intermediate', 'advanced'].map(level => (
                            <button
                              key={level}
                              onClick={() => handleSkillToggle(skill.skill_id, level)}
                              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all capitalize ${
                                userSkill?.level === level
                                  ? 'bg-primary-500 text-ink-50'
                                  : 'bg-ink-300/50 text-ink-600 hover:bg-ink-300 border border-ink-400/50'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <button
            onClick={handleAnalyze}
            disabled={userSkills.length === 0 || loading}
            className="btn-primary w-full mt-5 justify-center"
          >
            {loading ? 'Analyzing…' : 'Analyze Skill Gap'}
          </button>
          {error && !analysis && <p className="text-sm text-red-700 mt-3" role="alert">{error}</p>}
        </div>

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-4 animate-fade-in">
            {/* Readiness Score */}
            <div className="card text-center border-primary-500/10">
              <span className="section-label">Readiness Score</span>
              <div className="text-5xl font-bold font-mono accent-text my-4">
                {analysis.readiness_score.toFixed(0)}%
              </div>
              <p className="text-ink-500 text-sm">
                {analysis.readiness_score >= 70 ? "Great! You're well-prepared for this career." :
                 analysis.readiness_score >= 40 ? 'Good progress — keep building your skills.' :
                 'Focus on foundational skills first.'}
              </p>
            </div>

            {/* Matched Skills */}
            {analysis.matched_skills?.length > 0 && (
              <div className="card">
                <h3 className="text-base font-semibold text-ink-900 mb-3">
                  Skills You Have
                  <span className="ml-2 text-xs font-mono text-ink-500 font-normal">({analysis.matched_skills.length})</span>
                </h3>
                <div className="space-y-1.5">
                  {analysis.matched_skills.map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-sm">
                      <svg className="w-3.5 h-3.5 text-primary-600 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-ink-700">{skill.skill_name}</span>
                      <span className="text-ink-400 text-xs">· {skill.user_level}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skill Gaps */}
            {analysis.skill_gaps?.length > 0 && (
              <div className="card">
                <h3 className="text-base font-semibold text-ink-900 mb-3">
                  Skills to Learn
                  <span className="ml-2 text-xs font-mono text-ink-500 font-normal">({analysis.skill_gaps.length})</span>
                </h3>
                <div className="space-y-2.5">
                  {analysis.skill_gaps.map((gap, idx) => (
                    <div key={idx} className="p-3.5 bg-ink-200/60 rounded-xl border border-ink-300/30">
                      <div className="mb-1">
                        <span className="text-sm font-medium text-ink-800">{gap.skill_name}</span>
                      </div>
                      <p className="text-xs text-ink-500 leading-relaxed">{gap.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bonus technologies not yet met: shown, but never counted */}
            {analysis.bonus_gaps?.length > 0 && (
              <div className="card">
                <h3 className="text-base font-semibold text-ink-900 mb-1">
                  Optional Extras
                  <span className="ml-2 text-xs font-mono text-ink-500 font-normal">({analysis.bonus_gaps.length})</span>
                </h3>
                <p className="text-xs text-ink-500 mb-3">Useful to learn later. They do not count towards readiness or go into your roadmap.</p>
                <p className="text-sm text-ink-700">{analysis.bonus_gaps.map((gap) => gap.skill_name).join(', ')}</p>
              </div>
            )}

            {/* Generate Roadmap CTA */}
            <div className="card text-center border-primary-500/10 bg-primary-500/5">
              <h3 className="text-xl font-bold text-ink-950 mb-2">Ready for your learning plan?</h3>
              <p className="text-ink-600 text-sm mb-5 max-w-lg mx-auto">
                Choose how long your plan should be. The AI writes it for your most important gaps (fewer in a short plan)
                and finds resources with a web search. Every link is opened to check it works, and the plan is checked
                before you see it.
              </p>
              <form onSubmit={handleGenerateRoadmap} className="max-w-md mx-auto">
                <div className="flex gap-2 mb-3 bg-ink-100 border border-ink-200 rounded-xl p-1" role="group" aria-label="Plan length">
                  {QUICK_LENGTHS.map((length) => (
                    <button
                      key={length}
                      type="button"
                      onClick={() => setDuration(length)}
                      disabled={generating}
                      aria-pressed={duration === length}
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        duration === length ? 'bg-primary-500 text-ink-50 shadow-sm' : 'text-ink-600 hover:text-ink-800'
                      }`}
                    >
                      {length}
                    </button>
                  ))}
                </div>
                <label htmlFor="plan-length" className="block text-xs text-ink-500 mb-1.5 text-left">
                  Or type your own, e.g. "6 weeks" or "2 months, 10 hours a week"
                </label>
                <input
                  id="plan-length"
                  className="input-field text-sm mb-4"
                  value={QUICK_LENGTHS.includes(duration) ? '' : duration}
                  onChange={(e) => setDuration(e.target.value)}
                  maxLength={100}
                  disabled={generating}
                  placeholder="Any length from 1 week to 12 months"
                />
                <button type="submit" disabled={generating || !duration.trim()} className="btn-primary justify-center">
                  {generating ? `Working… ${elapsed}s` : 'Create my roadmap'}
                </button>
              </form>
              {generating && (
                <div className="text-xs text-ink-500 mt-3 space-y-1" role="status" aria-live="polite">
                  {stages ? (
                    Object.values(stages).map((stage) => <p key={stage}>{stage}</p>)
                  ) : (
                    <p>Starting…</p>
                  )}
                  <p className="pt-1">
                    This usually takes under a minute, longer for plans of several months or if the plan has to be
                    rewritten after review. Please keep this page open.
                  </p>
                </div>
              )}
              {error && <p className="text-sm text-red-700 mt-3" role="alert">{error}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
