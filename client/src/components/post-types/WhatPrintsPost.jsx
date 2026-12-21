import { useHaptics } from '../../hooks/useHaptics';
import { AnimatedList } from '../common/AnimatedList';

export function WhatPrintsPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { code = '', language = 'javascript', options = [] } = post.payload || {};
  const lines = code.split('\n');
  const ext = language === 'jsx' ? 'jsx' : 'js';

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
      <div className="rounded-[14px] bg-[#18181b] text-[#f4f4f5] overflow-hidden shadow-[0_4px_10px_-4px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
        <div className="flex items-center gap-1.5 px-3.5 py-2 border-b border-white/10 bg-white/5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-[11px] font-mono text-white/55">snippet.{ext}</span>
        </div>

        <div className="p-3.5 overflow-x-auto no-scrollbar">
          <div className="font-mono text-xs sm:text-[13px] leading-relaxed space-y-0.5">
            {lines.map((line, i) => (
              <div key={i} className="flex gap-3">
                <span className="w-4 text-right select-none text-white/30 shrink-0">
                  {i + 1}
                </span>
                <span className="whitespace-pre text-white/95">{line || ' '}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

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
