import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizApi, errorMessage } from '../services/api';

// 5-point scale used by the O*NET Interest Profiler
const SCALE = [
    { value: 5, label: 'Strongly like' },
    { value: 4, label: 'Like' },
    { value: 3, label: 'Unsure' },
    { value: 2, label: 'Dislike' },
    { value: 1, label: 'Strongly dislike' },
];

export default function QuizPage() {
    const navigate = useNavigate();
    const [questions, setQuestions] = useState([]);
    const [loadError, setLoadError] = useState('');
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const loadQuestions = () => {
        setLoadError('');
        quizApi.getQuestions()
            .then(({ data }) => setQuestions(data))
            .catch((err) => setLoadError(errorMessage(err, 'Could not load the questions.')));
    };

    useEffect(loadQuestions, []);

    if (loadError) {
        return (
            <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4">
                <div className="text-center">
                    <p className="text-sm text-red-700 mb-4" role="alert">{loadError}</p>
                    <button onClick={loadQuestions} className="btn-primary">Try again</button>
                </div>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
                <p className="text-ink-500 text-sm">Loading questions…</p>
            </div>
        );
    }

    const question = questions[current];
    const answeredCount = Object.keys(answers).length;
    const allAnswered = answeredCount === questions.length;
    const isLast = current === questions.length - 1;
    const firstUnanswered = questions.findIndex((q) => !answers[q.id]);

    const handleAnswer = (value) => {
        setAnswers({ ...answers, [question.id]: value });
        if (!isLast) setTimeout(() => setCurrent((c) => Math.min(c + 1, questions.length - 1)), 200);
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setSubmitError('');
        try {
            const response = await quizApi.submitQuiz({
                answers: questions.map((q) => ({ question_id: q.id, rating: answers[q.id] })),
            });
            localStorage.setItem('latestQuizResults', JSON.stringify(response.data));
            navigate('/results', { state: { results: response.data } });
        } catch (err) {
            setSubmitError(errorMessage(err, 'Could not submit your answers. Please try again.'));
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
            <div className="max-w-2xl w-full">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-ink-950 mb-2">Interest Assessment</h1>
                    <p className="text-ink-500 text-sm">
                        How much would you enjoy each activity? There are no right answers, and you
                        don't need to know how to do it yet.
                    </p>
                </div>

                <div className="mb-8">
                    <div className="flex justify-between text-xs text-ink-500 mb-2.5 font-mono">
                        <span>Statement {current + 1} of {questions.length}</span>
                        <span>{answeredCount} answered</span>
                    </div>
                    <div className="h-1 bg-ink-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary-500 transition-all duration-300 rounded-full"
                            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
                        />
                    </div>
                </div>

                <div className="card mb-4">
                    <h2 className="text-xl font-semibold text-ink-950 mb-5 leading-snug">{question.text}</h2>
                    <div className="space-y-2">
                        {SCALE.map((option) => {
                            const selected = answers[question.id] === option.value;
                            return (
                                <button
                                    key={option.value}
                                    onClick={() => handleAnswer(option.value)}
                                    aria-pressed={selected}
                                    className={`w-full text-left px-5 py-3 rounded-xl border text-sm transition-colors ${
                                        selected
                                            ? 'border-primary-500/60 bg-primary-500/10 text-ink-900 font-medium'
                                            : 'border-ink-300/60 hover:border-ink-400 hover:bg-ink-200/60 text-ink-700'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex justify-between items-center gap-3">
                    <button
                        onClick={() => setCurrent(Math.max(0, current - 1))}
                        disabled={current === 0}
                        className="btn-secondary text-sm"
                    >
                        Previous
                    </button>

                    {!isLast && answers[question.id] && (
                        <button onClick={() => setCurrent(current + 1)} className="btn-secondary text-sm">
                            Next
                        </button>
                    )}

                    {isLast && !allAnswered && (
                        <button onClick={() => setCurrent(firstUnanswered)} className="btn-secondary text-sm">
                            Go to unanswered ({questions.length - answeredCount})
                        </button>
                    )}

                    {allAnswered && (
                        <button onClick={handleSubmit} disabled={submitting} className="btn-primary text-sm">
                            {submitting ? 'Submitting…' : 'See results'}
                        </button>
                    )}
                </div>

                {submitError && (
                    <p className="text-sm text-red-700 mt-4 text-right" role="alert">{submitError}</p>
                )}
            </div>
        </div>
    );
}
