export function CodeCard({
  code = '',
  filename = 'snippet.js',
  clickableLines = false,
  onLineClick,
  wrongLines = [],
  correctLines = [],
  highlightLines = [],
  disabled = false,
}) {
  const lines = String(code ?? '').split('\n');

  return (
    <div className="rounded-[14px] bg-[#18181b] text-[#f4f4f5] overflow-hidden shadow-[0_4px_10px_-4px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
      <div className="flex items-center gap-1.5 px-3.5 py-2 border-b border-white/10 bg-white/5">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
        <span className="ml-2 text-[11px] font-mono text-white/55">{filename}</span>
      </div>

      <div className="p-3 overflow-x-auto no-scrollbar">
        <div className="font-mono text-xs sm:text-[13px] leading-relaxed space-y-0.5">
          {lines.map((line, i) => {
            const isWrong = wrongLines.includes(i);
            const isCorrect = correctLines.includes(i);
            const isHighlight = highlightLines.includes(i);

            let rowClass = 'flex gap-3 px-2 py-0.5 rounded-md transition-colors';
            if (isCorrect) rowClass += ' bg-emerald-500/20 ring-1 ring-emerald-400/50';
            else if (isWrong) rowClass += ' bg-rose-500/20 ring-1 ring-rose-400/50';
            else if (isHighlight) rowClass += ' bg-sky-500/15 ring-1 ring-sky-400/35';
            else if (clickableLines && !disabled) rowClass += ' hover:bg-white/10 cursor-pointer active:bg-white/15';

            if (clickableLines) {
              return (
                <button
                  key={i}
                  type="button"
                  disabled={disabled || isWrong}
                  onClick={() => onLineClick?.(i)}
                  className={`${rowClass} w-full text-left`}
                >
                  <span className="w-4 text-right select-none text-white/35 shrink-0">{i + 1}</span>
                  <span className="whitespace-pre text-white/95">{line || ' '}</span>
                </button>
              );
            }

            return (
              <div key={i} className={rowClass}>
                <span className="w-4 text-right select-none text-white/30 shrink-0">{i + 1}</span>
                <span className="whitespace-pre text-white/95">{line || ' '}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
