import { useEffect, useState } from 'react';
import { feedbackApi, errorMessage } from '../services/api';

const LABELS = { 1: 'Not at all', 3: 'Somewhat', 5: 'Very' };

// A 1-5 rating with an optional comment, stored for the evaluation study.
// Roadmap ratings are per plan, so they also carry the plan's timeframe.
export default function RatingFeedback({ kind, targetId, timeframe, question }) {
  const [rating, setRating] = useState(null);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!targetId) return;
    let cancelled = false;
    setRating(null);
    setComment('');
    setStatus('');
    feedbackApi.get(kind, targetId, timeframe)
      .then(({ data }) => {
        if (cancelled) return;
        setRating(data.rating);
        setComment(data.comment || '');
      })
      .catch(() => {}); // 404 = not rated yet
    return () => { cancelled = true; };
  }, [kind, targetId, timeframe]);

  const save = async (value, text) => {
    setError('');
    setStatus('Saving…');
    try {
      await feedbackApi.save({ kind, target_id: targetId, timeframe, rating: value, comment: text.trim() || null });
      setStatus('Saved. Thank you.');
    } catch (err) {
      setStatus('');
      setError(errorMessage(err, 'Could not save your rating.'));
    }
  };

  if (!targetId) return null;

  return (
    <div className="border-t border-ink-200 pt-6 mt-8">
      <p className="text-sm font-medium text-ink-800 mb-1">{question}</p>
      <p className="text-xs text-ink-500 mb-3">
        Ratings and comments are used anonymously for a university research study on PathPrism.
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => { setRating(value); save(value, comment); }}
            aria-pressed={rating === value}
            className={`w-10 h-10 rounded-lg border font-mono text-sm transition-colors ${
              rating === value
                ? 'bg-primary-500 border-primary-500 text-ink-50'
                : 'border-ink-300 text-ink-700 hover:border-ink-500'
            }`}
          >
            {value}
          </button>
        ))}
        <span className="text-xs text-ink-500 ml-2">1 = {LABELS[1]}, 5 = {LABELS[5]}</span>
      </div>

      {rating && (
        <div className="mt-4">
          <label htmlFor={`comment-${kind}-${timeframe || ''}`} className="block text-xs text-ink-500 mb-1.5">
            Anything to add? (optional)
          </label>
          <textarea
            id={`comment-${kind}-${timeframe || ''}`}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={2000}
            rows={2}
            className="input-field text-sm"
          />
          <button type="button" onClick={() => save(rating, comment)} className="btn-secondary text-sm mt-2 py-1.5 px-4">
            Save comment
          </button>
        </div>
      )}

      {status && <p className="text-xs text-ink-500 mt-2" role="status">{status}</p>}
      {error && <p className="text-xs text-red-700 mt-2" role="alert">{error}</p>}
    </div>
  );
}
