import { useState } from 'react';
import { CheckCircle2, ChevronDown, Sparkles } from 'lucide-react';

const PERSONA_META = {
  grumpy_lead: {
    name: 'Grumpy Tech Lead',
    initials: 'GL',
    avatarBg: 'bg-white/10 text-[#f4f4f5] border-white/15',
  },
  hype_intern: {
    name: 'Hype Intern',
    initials: 'HI',
    avatarBg: 'bg-white/10 text-[#f4f4f5] border-white/15',
  },
  sarcastic_qa: {
    name: 'Sarcastic QA',
    initials: 'QA',
    avatarBg: 'bg-white/10 text-[#f4f4f5] border-white/15',
  },
};

export function ReactionFeedback({ result }) {
  const [showWhy, setShowWhy] = useState(false);
  if (!result || !result.isCorrect) return null;

  const persona = PERSONA_META[result.reaction?.persona] || PERSONA_META.hype_intern;

  return (
    <div className="animate-slide-up al-tile rounded-[14px] p-3.5 space-y-2.5 border border-emerald-500/30">
      <div className="flex items-start gap-2.5">
        <div
          className={`w-8 h-8 rounded-xl border text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${persona.avatarBg}`}
        >
          {persona.initials}
        </div>
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#f4f4f5]">{persona.name}</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Merged
            </span>
          </div>
          <p className="text-xs leading-snug text-[#f4f4f5]/80">
            "{result.reaction?.text}"
          </p>
        </div>
      </div>

      {result.explanation && (
        <p className="text-xs leading-relaxed text-[#f4f4f5]/80 bg-black/25 rounded-xl px-3 py-2">
          {result.explanation}
        </p>
      )}

      {result.followUpWhy?.prompt && (
        <div>
          <button
            type="button"
            onClick={() => setShowWhy((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Why? {result.followUpWhy.prompt}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showWhy ? 'rotate-180' : ''}`}
            />
          </button>
          {showWhy && (
            <p className="mt-1.5 text-xs text-[#f4f4f5]/75 bg-black/30 rounded-xl p-2.5">
              {result.followUpWhy.answer}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
