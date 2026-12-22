import { useHaptics } from '../../hooks/useHaptics';
import { AnimatedList } from '../common/AnimatedList';
import { CodeCard } from './CodeCard';

export function WhatPrintsPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { code = '', options = [] } = post.payload || {};

  const optionItems = options.map((opt, idx) => {
    const isCorrectOption = result && String(result.correctAnswer) === String(opt.id);
    const isWrongAttempt = wrongIds.includes(String(opt.id));

    let badgeClass = '';
    if (isCorrectOption) badgeClass = 'bg-emerald-500 text-white';
    else if (isWrongAttempt) badgeClass = 'bg-rose-500/80 text-white';

    return {
      id: opt.id,
      icon: (
        <span
          className={`w-full h-full flex items-center justify-center text-xs font-mono font-bold ${badgeClass}`}
        >
          {idx + 1}
        </span>
      ),
      title: opt.label,
      meta: isCorrectOption ? '✓' : isWrongAttempt ? '✕' : undefined,
    };
  });

  return (
    <div className="space-y-2.5">
      {code && <CodeCard code={code} />}

      <AnimatedList
        items={optionItems}
        frame={false}
        width="100%"
        maxHeight={280}
        radius={14}
        gap={8}
        animation="pop"
        theme="dark"
        displayScrollbar={false}
        showGradients={false}
        selectOnHover={!result}
        onItemSelect={(item) => {
          if (result || submitting || wrongIds.includes(String(item.id))) return;
          haptics.tap();
          onSubmit(item.id);
        }}
      />
    </div>
  );
}
