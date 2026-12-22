import { useState } from 'react';
import { useHaptics } from '../../hooks/useHaptics';
import { AnimatedList } from '../common/AnimatedList';
import { CodeCard } from './CodeCard';

export function McqPost({ post, selectedAnswer, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const options = post.payload?.options || [];
  const code = post.payload?.code || post.code;
  const isMulti = Boolean(post.payload?.multiSelect);
  const [pickedIds, setPickedIds] = useState([]);

  const correctIds = Array.isArray(result?.correctAnswer)
    ? result.correctAnswer.map(String)
    : post.payload?.correctOptionIds?.map(String) ||
      (result?.correctAnswer !== undefined ? [String(result.correctAnswer)] : []);

  const items = options.map((opt, idx) => {
    const idStr = String(opt.id);
    const isCorrectOption = Boolean(result && correctIds.includes(idStr));
    const isPicked = isMulti && pickedIds.includes(idStr);
    const isWrongAttempt = !isMulti && wrongIds.includes(idStr);

    let badgeClass = '';
    if (isCorrectOption) badgeClass = 'bg-emerald-500 text-white';
    else if (isWrongAttempt) badgeClass = 'bg-rose-500/80 text-white';
    else if (isPicked) badgeClass = 'bg-[#f4f4f5] text-[#18181b]';

    return {
      id: opt.id,
      icon: (
        <span
          className={`w-full h-full flex items-center justify-center text-xs font-mono font-bold ${badgeClass}`}
        >
          {String.fromCharCode(65 + idx)}
        </span>
      ),
      title: opt.label,
      meta: isCorrectOption ? '✓' : isWrongAttempt ? '✕' : isPicked ? '●' : undefined,
    };
  });

  const selectedIdx = isMulti
    ? -1
    : options.findIndex((o) => String(o.id) === String(selectedAnswer));

  const toggleMulti = (id) => {
    const idStr = String(id);
    setPickedIds((prev) =>
      prev.includes(idStr) ? prev.filter((x) => x !== idStr) : [...prev, idStr]
    );
  };

  return (
    <div className="space-y-2.5">
      {code && <CodeCard code={code} filename="snippet.js" />}
      {isMulti && !result && (
        <p className="text-[11px] font-mono text-[#f4f4f5]/55 px-1">
          Select all that apply ({pickedIds.length} selected)
        </p>
      )}
      <AnimatedList
        items={items}
        frame={false}
        width="100%"
        maxHeight={340}
        radius={14}
        gap={8}
        animation="pop"
        theme="dark"
        displayScrollbar={false}
        showGradients={false}
        initialSelectedIndex={selectedIdx}
        selectOnHover={!result}
        onItemSelect={(item) => {
          if (result || submitting) return;
          if (isMulti) {
            haptics.tap();
            toggleMulti(item.id);
            return;
          }
          if (wrongIds.includes(String(item.id))) return;
          haptics.tap();
          onSubmit(item.id);
        }}
      />
      {isMulti && !result && (
        <button
          type="button"
          disabled={submitting || pickedIds.length === 0}
          onClick={() => {
            haptics.tap();
            onSubmit(pickedIds);
          }}
          className="al-tile w-full py-2.5 px-4 rounded-[12px] text-xs font-semibold text-[#f4f4f5] hover:brightness-115 active:scale-[0.99] transition disabled:opacity-45"
        >
          {submitting ? 'Checking...' : 'Check Selection'}
        </button>
      )}
    </div>
  );
}
