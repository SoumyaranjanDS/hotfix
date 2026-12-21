import { CornerDownLeft, Delete } from 'lucide-react';
import { useHaptics } from '../../hooks/useHaptics';

const SYMBOL_ROW = ['===', '!==', '==', '=>', '(', ')', '{', '}', '[', ']', ';', '.'];

export function CodeKeyboard({
  value,
  onChange,
  onSubmit,
  quickTokens = [],
  showSymbols = true,
  placeholder = 'Type your answer...',
  submitLabel = 'Check',
  disabled = false,
}) {
  const haptics = useHaptics();

  const append = (token) => {
    if (disabled) return;
    haptics.tap();
    onChange(`${value}${token}`);
  };

  const backspace = () => {
    if (disabled || !value) return;
    haptics.tap();
    onChange(value.slice(0, -1));
  };

  return (
    <div className="rounded-[14px] border border-white/12 bg-[#141418]/95 p-2.5 space-y-2 select-none">
      <div className="flex items-center gap-2 rounded-[10px] bg-[#1e1e24] px-3 py-2 ring-1 ring-white/15 focus-within:ring-white/40">
        <input
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.trim() && !disabled) {
              haptics.tap();
              onSubmit();
            }
          }}
          placeholder={placeholder}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="w-full bg-transparent font-mono text-xs sm:text-sm text-[#f4f4f5] placeholder:text-white/35 focus:outline-none"
        />
        {value && !disabled && (
          <button
            type="button"
            onClick={backspace}
            aria-label="Backspace"
            className="text-white/50 hover:text-white p-1"
          >
            <Delete className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {quickTokens.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {quickTokens.map((tok) => (
            <button
              key={tok}
              type="button"
              disabled={disabled}
              onClick={() => {
                haptics.tap();
                onChange(tok);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-white/90 font-mono text-xs font-medium active:scale-95 transition disabled:opacity-50"
            >
              {tok}
            </button>
          ))}
        </div>
      )}

      {showSymbols && (
        <div className="grid grid-cols-6 gap-1.5">
          {SYMBOL_ROW.map((sym) => (
            <button
              key={sym}
              type="button"
              disabled={disabled}
              onClick={() => append(sym)}
              className="py-1.5 rounded-lg bg-[#22222a] border border-white/10 font-mono text-xs font-medium text-[#f4f4f5] active:scale-95 transition disabled:opacity-50"
            >
              {sym}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={disabled || !value.trim()}
        onClick={() => {
          haptics.tap();
          onSubmit();
        }}
        className="w-full py-2.5 px-4 rounded-[12px] bg-[#f4f4f5] hover:bg-white text-[#121016] text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.99] transition disabled:opacity-40"
      >
        <span>{submitLabel}</span>
        <CornerDownLeft className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
