import { useState } from 'react';
import { CodeKeyboard } from './CodeKeyboard';

export function TypeTheFixPost({ post, result, onSubmit, submitting }) {
  const { before = '', blankPlaceholder = '??', after = '', quickTokens = [] } = post.payload || {};
  const [codeInput, setCodeInput] = useState('');

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-zinc-200/80 dark:border-white/10 bg-[#0B0F17] text-[#F5F0DE] overflow-hidden">
        <div className="flex items-center gap-1.5 px-3.5 py-2 border-b border-white/10 bg-white/5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5E3A]/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#00D084]/85" />
          <span className="ml-2 text-[11px] font-mono text-[#F5F0DE]/55">patch.js</span>
        </div>

        <div className="p-3.5 overflow-x-auto no-scrollbar">
          <pre className="text-xs sm:text-[13px] font-mono leading-relaxed whitespace-pre-wrap">
            <code>
              {before}
              <span
                className={`inline-block min-w-[3.2rem] px-2 py-0.5 mx-0.5 rounded-md border text-center font-bold ${
                  result
                    ? result.isCorrect
                      ? 'border-[#00D084]/70 bg-[#00D084]/20 text-[#00D084]'
                      : 'border-[#FF5E3A]/70 bg-[#FF5E3A]/20 text-[#FF5E3A]'
                    : 'border-[#2563EB]/70 bg-[#2563EB]/20 text-[#60A5FA]'
                }`}
              >
                {codeInput || blankPlaceholder}
              </span>
              {after}
            </code>
          </pre>
        </div>
      </div>

      {!result && (
        <CodeKeyboard
          value={codeInput}
          onChange={setCodeInput}
          quickTokens={quickTokens}
          disabled={submitting}
          onSubmit={() => onSubmit(codeInput)}
        />
      )}
    </div>
  );
}
