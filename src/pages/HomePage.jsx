import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const steps = [
    {
        num: '01',
        title: 'Take the Quiz',
        desc: 'Rate 30 everyday activities to find your Holland (RIASEC) interest profile.',
    },
    {
        num: '02',
        title: 'Get Matched',
        desc: 'Your profile is compared with the interest profiles of 40 technical O*NET occupations.',
    },
    {
        num: '03',
        title: 'Start Learning',
        desc: 'Get a week-by-week plan for the skills you are missing, with links that are checked before you see them.',
    },
];

const features = [
    {
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
        title: 'Interest Assessment',
        desc: 'Scores the six Holland interest areas: Realistic, Investigative, Artistic, Social, Enterprising and Conventional.',
    },
    {
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
        ),
        title: 'Career Matching',
        desc: 'Ranked against every computing, data and maths occupation PathPrism takes from the O*NET database.',
    },
    {
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
        ),
        title: 'Skill Gap Analysis',
        desc: 'Rate yourself on the technologies employers ask for in a job and see which ones to work on first.',
    },
    {
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
        ),
        title: 'AI Learning Roadmaps',
        desc: 'A plan of the length you choose, written for your skill gaps, then checked by a second AI review.',
    },
    {
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
        ),
        title: 'Links That Work',
        desc: 'Resources are found by web search when your plan is written, and every link is opened before it reaches you.',
    },
    {
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
        title: 'Open Data',
        desc: 'Occupations, interest profiles and technologies come from the O*NET 31.0 database of the US Department of Labor. Which technologies a job requires is an AI estimate.',
    },
];

// Sample result for the hero preview. Values come from the real scoring in apps/api/app/services.py
// against the O*NET 31.0 catalogue, for the profile R 45, I 85, A 30, S 20, E 35, C 75 (Holland code ICR).
const sampleMatch = {
    title: 'Computer Systems Analysts',
    r: 0.99,
    detail: 'Computer and Mathematical · Considerable preparation',
    code: 'ICR',
    reasons: [
        "Correlates r = 0.99 with O*NET's interest profile for this occupation",
        'You share its strongest areas: Investigative and Conventional',
    ],
};

const sampleOtherMatches = [
    { rank: 2, title: 'Digital Forensics Analysts', r: 0.99 },
    { rank: 3, title: 'Software Developers', r: 0.98 },
];

// have / need on the basic(1) → advanced(3) scale used by the skill gap analysis, for four of the
// occupation's O*NET technologies. SQL is its only core technology and the others are bonus
// (apps/api/ai_skill_groups.json). Counted technologies need intermediate and bonus ones no level,
// so readiness is SQL's credit alone: basic of intermediate = 1/2 = 50%.
const sampleGaps = [
    { skill: 'SQL', have: 1, need: 2 },
    { skill: 'Python', have: 1, need: 0 },
    { skill: 'Power BI', have: 1, need: 0 },
    { skill: 'ServiceNow', have: 0, need: 0 },
];

const levelNames = ['', 'Basic', 'Intermediate', 'Advanced'];

function ResultPreview() {
    return (
        <div
            className="rounded-xl border border-ink-200 bg-ink-100 shadow-xl shadow-black/30 overflow-hidden"
        >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 border-b border-ink-200">
                <span className="text-xs font-medium text-ink-600">Your top career matches</span>
                <span className="text-[11px] font-mono text-ink-500 truncate">Holland code {sampleMatch.code}</span>
            </div>

            <div className="p-4 sm:p-5">
                {/* Top match */}
                <div className="flex items-end justify-between gap-4">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-ink-500">#1</span>
                            <h3 className="text-base font-semibold text-ink-950">{sampleMatch.title}</h3>
                        </div>
                        <p className="text-xs text-ink-500 mt-0.5">{sampleMatch.detail}</p>
                    </div>
                    <div className="shrink-0 text-right leading-none">
                        <span className="font-mono text-[2rem] font-semibold tracking-tight text-ink-950">
                            {sampleMatch.r.toFixed(2)}
                        </span>
                        <div className="text-[11px] text-ink-500 mt-1">Strong fit (r)</div>
                    </div>
                </div>
                <div className="relative mt-3 h-1 rounded-full bg-ink-200">
                    <div
                        className="absolute inset-y-0 left-0 rounded-full bg-primary-500"
                        style={{ width: `${sampleMatch.r * 100}%` }}
                    />
                </div>

                <ul className="mt-3 space-y-1.5 text-[13px] leading-snug text-ink-600">
                    {sampleMatch.reasons.map((r) => (
                        <li key={r} className="flex gap-2">
                            <span className="mt-[7px] w-1 h-1 rounded-full bg-ink-500 shrink-0" />
                            <span>{r}</span>
                        </li>
                    ))}
                </ul>

                {/* Skill gap */}
                <div className="mt-4 pt-4 border-t border-ink-200">
                    <div className="flex items-baseline justify-between mb-3">
                        <span className="text-xs font-medium text-ink-700">Skill gap</span>
                        <span className="text-xs text-ink-500">
                            Readiness <span className="font-mono text-ink-700">50%</span>
                        </span>
                    </div>
                    <div className="space-y-2.5">
                        {sampleGaps.map((g) => (
                            <div key={g.skill} className="flex items-center gap-3">
                                <span className="w-20 sm:w-24 text-[13px] text-ink-700 truncate">{g.skill}</span>
                                <div className="flex-1 grid grid-cols-3 gap-1">
                                    {[0, 1, 2].map((i) => (
                                        <span
                                            key={i}
                                            className={`h-1.5 rounded-sm ${
                                                i < g.have
                                                    ? 'bg-primary-500'
                                                    : i < g.need
                                                        ? 'bg-ink-300'
                                                        : 'bg-transparent'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className="w-[5.5rem] text-right text-[11px] font-mono text-ink-500">
                                    {g.have ? levelNames[g.have] : 'New'}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-[11px] text-ink-500">
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-1.5 rounded-sm bg-primary-500" /> Your level
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-1.5 rounded-sm bg-ink-300" /> Required
                        </span>
                    </div>
                </div>

                {/* Other matches */}
                <div className="mt-4 pt-3 border-t border-ink-200 space-y-2">
                    {sampleOtherMatches.map((m) => (
                        <div key={m.rank} className="flex items-center gap-3 text-[13px]">
                            <span className="w-40 sm:w-44 shrink-0 truncate text-ink-600">
                                <span className="font-mono text-[11px] text-ink-400 mr-2">#{m.rank}</span>
                                {m.title}
                            </span>
                            <div className="relative flex-1 h-1 rounded-full bg-ink-200">
                                <div
                                    className="absolute inset-y-0 left-0 rounded-full bg-ink-400"
                                    style={{ width: `${m.r * 100}%` }}
                                />
                            </div>
                            <span className="w-8 text-right font-mono text-xs text-ink-500">{m.r.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function HomePage() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="max-w-7xl mx-auto px-6">
            {/* Hero */}
            <section className="pt-10 pb-14 md:pt-14 lg:pt-12 lg:pb-16 xl:pt-16 animate-fade-in">
                <div className="grid lg:grid-cols-[11fr_9fr] gap-10 xl:gap-16 items-center">
                    <div className="max-w-xl">
                        <h1 className="text-[2rem] sm:text-4xl xl:text-[2.75rem] font-semibold text-ink-950 leading-[1.15] text-balance">
                            See which careers fit how you think, and what to learn next.
                        </h1>
                        <p className="mt-5 text-base sm:text-[17px] text-ink-600 leading-relaxed">
                            Rate 30 everyday activities. Your interest profile is compared with 40 computing,
                            data and maths occupations from the O*NET database, then you get a breakdown of the
                            technologies you still need and a week-by-week plan for learning them.
                        </p>

                        <div className="mt-8 flex flex-col sm:flex-row gap-3">
                            <Link to="/quiz" className="btn-primary h-12 px-6 text-[15px] gap-2 group">
                                Take the assessment
                            </Link>
                            {isAuthenticated ? (
                                <Link to="/roadmaps" className="btn-secondary h-12 px-6 text-[15px]">
                                    My roadmaps
                                </Link>
                            ) : (
                                <a href="#how-it-works" className="btn-secondary h-12 px-6 text-[15px]">
                                    See how it works
                                </a>
                            )}
                        </div>
                    </div>

                    <div className="w-full max-w-xl lg:max-w-none">
                        <ResultPreview />
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="scroll-mt-16 py-20 border-t border-ink-200/60">
                <div className="text-center mb-14">
                    <span className="section-label">Process</span>
                    <h2 className="text-3xl font-bold text-ink-950 mt-3">How It Works</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                    {steps.map((step) => (
                        <div key={step.num} className="card group hover:border-primary-500/20 transition-colors">
                            <div className="text-4xl font-bold font-mono accent-text mb-4 opacity-60 group-hover:opacity-100 transition-opacity">
                                {step.num}
                            </div>
                            <h3 className="text-lg font-semibold text-ink-900 mb-2">{step.title}</h3>
                            <p className="text-ink-500 text-sm leading-relaxed">{step.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="py-20 border-t border-ink-200/60">
                <div className="text-center mb-14">
                    <span className="section-label">Features</span>
                    <h2 className="text-3xl font-bold text-ink-950 mt-3">Platform Capabilities</h2>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {features.map((f) => (
                        <div key={f.title} className="card hover:border-ink-300 group">
                            <div className="w-9 h-9 rounded-lg bg-primary-500/10 text-primary-600 flex items-center justify-center mb-4 group-hover:bg-primary-500/20 transition-colors">
                                {f.icon}
                            </div>
                            <h3 className="text-base font-semibold text-ink-900 mb-1.5">{f.title}</h3>
                            <p className="text-sm text-ink-500 leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="py-20">
                <div className="rounded-xl border border-ink-200 bg-ink-100 px-6 py-10 sm:px-10 sm:py-12 grid md:grid-cols-[1fr_auto] gap-8 md:gap-12 items-end">
                    <div className="max-w-2xl">
                        <h2 className="text-2xl sm:text-3xl font-semibold text-ink-950 leading-tight text-balance">
                            Still deciding between roles? A few minutes of questions will narrow it down.
                        </h2>
                        <p className="mt-3 text-[15px] text-ink-600 leading-relaxed">
                            You'll leave with your top three matches, the skills each one asks for, and a
                            plan for the first week. Sign in with Google so your results are saved.
                        </p>
                    </div>
                    <div className="md:text-right">
                        <Link
                            to="/quiz"
                            className="btn-primary"
                        >
                            Take the assessment
                        </Link>
                        {/* <p className="mt-2 text-xs text-ink-500">Free · about 5 minutes</p> */}
                    </div>
                </div>
            </section>
        </div>
    );
}
