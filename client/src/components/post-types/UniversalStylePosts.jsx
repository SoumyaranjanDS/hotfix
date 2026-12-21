import { useState } from 'react';
import { useHaptics } from '../../hooks/useHaptics';
import { AnimatedList } from '../common/AnimatedList';
import { CodeCard } from './CodeCard';
import { CodeKeyboard } from './CodeKeyboard';

function buildOptionItems(options, result, wrongIds, lettered = false) {
  return options.map((opt, idx) => {
    const isCorrect =
      result &&
      (Array.isArray(result.correctAnswer)
        ? result.correctAnswer.map(String).includes(String(opt.id))
        : String(result.correctAnswer) === String(opt.id));
    const isWrong = wrongIds.includes(String(opt.id));

    let badgeClass = '';
    if (isCorrect) badgeClass = 'bg-emerald-500 text-white';
    else if (isWrong) badgeClass = 'bg-rose-500/80 text-white';

    return {
      id: opt.id,
      icon: (
        <span className={`w-full h-full flex items-center justify-center text-xs font-mono font-bold ${badgeClass}`}>
          {lettered ? String.fromCharCode(65 + idx) : idx + 1}
        </span>
      ),
      title: opt.label || opt.text,
      meta: isCorrect ? '✓' : isWrong ? '✕' : undefined,
    };
  });
}

export function PredictOutputPost({ post, result, onSubmit, submitting }) {
  const code = post.payload?.code ?? post.code ?? '';
  const [val, setVal] = useState('');
  const isMultiline = String(post.correctAnswer ?? '').includes('\n');

  return (
    <div className="space-y-3">
      {code && <CodeCard code={code} filename="trace.js" />}
      {!result && (
        isMultiline ? (
          <div className="space-y-2">
            <textarea
              rows={3}
              value={val}
              onChange={(e) => setVal(e.target.value)}
              placeholder="Type output (one line per console.log)..."
              className="w-full rounded-[14px] bg-[#18181b] text-[#f4f4f5] font-mono text-xs p-3 ring-1 ring-white/15 focus:outline-none focus:ring-white/40"
            />
            <button
              type="button"
              disabled={!val.trim() || submitting}
              onClick={() => onSubmit(val)}
              className="w-full py-2.5 rounded-[14px] bg-white text-[#121016] text-xs font-bold disabled:opacity-40"
            >
              Run Check
            </button>
          </div>
        ) : (
          <CodeKeyboard
            value={val}
            onChange={setVal}
            showSymbols={false}
            placeholder="Type exact output..."
            submitLabel="Check Output"
            disabled={submitting}
            onSubmit={() => onSubmit(val)}
          />
        )
      )}
    </div>
  );
}

export function FillBlankPost({ post, result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { template = '', wordBank = [], blanks = [] } = post.payload || {};
  const blankCount = Math.max(1, blanks.length);
  const [answers, setAnswers] = useState(() => Array(blankCount).fill(''));
  const [activeIdx, setActiveIdx] = useState(0);

  const pickToken = (tok) => {
    haptics.tap();
    const next = [...answers];
    next[activeIdx] = tok;
    setAnswers(next);
    if (blankCount === 1) {
      onSubmit(tok);
    } else if (activeIdx < blankCount - 1) {
      setActiveIdx(activeIdx + 1);
    }
  };

  const parts = String(template).split(/(\{\{\d+\}\})/g);

  return (
    <div className="space-y-3">
      <div className="rounded-[14px] bg-[#18181b] text-[#f4f4f5] p-3.5 ring-1 ring-white/10 font-mono text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap">
        {parts.map((part, idx) => {
          const m = part.match(/^\{\{(\d+)\}\}$/);
          if (!m) return <span key={idx}>{part}</span>;
          const bIdx = Number(m[1]);
          const isCurrent = bIdx === activeIdx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIdx(bIdx)}
              className={`inline-block min-w-[3rem] px-2 py-0.5 mx-0.5 rounded-md border font-bold ${
                result?.isCorrect
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-300'
                  : isCurrent
                    ? 'border-sky-400/80 bg-sky-500/20 text-sky-200'
                    : 'border-white/25 bg-white/10 text-white'
              }`}
            >
              {answers[bIdx] || '___'}
            </button>
          );
        })}
      </div>

      {!result && wordBank.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {wordBank.map((w) => (
            <button
              key={w}
              type="button"
              disabled={submitting}
              onClick={() => pickToken(w)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono text-white ring-1 ring-white/15"
            >
              {w}
            </button>
          ))}
        </div>
      )}

      {!result && wordBank.length === 0 && (
        <CodeKeyboard
          value={answers[activeIdx] || ''}
          onChange={(v) => {
            const next = [...answers];
            next[activeIdx] = v;
            setAnswers(next);
          }}
          showSymbols={true}
          placeholder="Type missing token..."
          submitLabel="Check Blank"
          disabled={submitting}
          onSubmit={() => onSubmit(blankCount === 1 ? answers[0] : answers)}
        />
      )}

      {!result && wordBank.length > 0 && blankCount > 1 && (
        <button
          type="button"
          disabled={answers.some((a) => !a) || submitting}
          onClick={() => onSubmit(answers)}
          className="w-full py-2.5 rounded-[14px] bg-white text-[#121016] text-xs font-bold disabled:opacity-40"
        >
          Check Blanks
        </button>
      )}
    </div>
  );
}

export function SpotLinePost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const lines = post.payload?.lines || [];
  const code = lines.map((l) => (typeof l === 'string' ? l : l.text)).join('\n');
  const wrongLines = wrongIds.map(Number);
  const correctLines = result?.isCorrect ? (post.payload?.buggyLineIndices || []) : [];

  return (
    <CodeCard
      code={code}
      filename="tap-buggy-line.js"
      clickableLines
      disabled={Boolean(result) || submitting}
      wrongLines={wrongLines}
      correctLines={correctLines}
      onLineClick={(idx) => {
        haptics.tap();
        onSubmit(idx);
      }}
    />
  );
}

export function FixBugPost({ post, result, onSubmit, submitting }) {
  const { code = '', editableLineIndices = [0] } = post.payload || {};
  const lines = String(code).split('\n');
  const targetLine = lines[editableLineIndices[0]] ?? '';
  const [val, setVal] = useState(targetLine);

  return (
    <div className="space-y-3">
      <CodeCard code={code} filename="fix-line.js" highlightLines={editableLineIndices} />
      {!result && (
        <CodeKeyboard
          value={val}
          onChange={setVal}
          showSymbols={true}
          placeholder="Edit the highlighted line..."
          submitLabel="Apply Fix"
          disabled={submitting}
          onSubmit={() => onSubmit(val)}
        />
      )}
    </div>
  );
}

export function TrueOrMythPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const statement = post.payload?.statement || post.prompt;
  const options = [
    { id: 'true', label: 'True' },
    { id: 'false', label: 'Myth' },
  ];
  const mappedResult = result
    ? {
        ...result,
        correctAnswer: String(
          typeof post.payload?.isTrue === 'boolean'
            ? post.payload.isTrue
            : String(result.correctAnswer).toLowerCase() === 'true'
        ),
      }
    : null;

  return (
    <div className="space-y-3">
      <div className="rounded-[14px] bg-[#18181b]/90 p-3.5 text-sm text-[#f4f4f5] ring-1 ring-white/10">
        {statement}
      </div>
      <AnimatedList
        items={buildOptionItems(options, mappedResult, wrongIds, false)}
        frame={false}
        width="100%"
        maxHeight={200}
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
          onSubmit(item.id === 'true');
        }}
      />
    </div>
  );
}

export function ReadErrorPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { logOutput = '', options = [] } = post.payload || {};
  const code = post.code;

  return (
    <div className="space-y-2.5">
      {code && <CodeCard code={code} filename="source.js" />}
      <div className="rounded-[12px] bg-rose-950/50 border border-rose-500/35 px-3.5 py-2.5 font-mono text-xs text-rose-200">
        {logOutput}
      </div>
      <AnimatedList
        items={buildOptionItems(options, result, wrongIds, true)}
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

export function RefactorPickPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { versionA = '', versionB = '' } = post.payload || {};
  const options = [
    { id: 'A', label: 'Version A' },
    { id: 'B', label: 'Version B' },
  ];

  return (
    <div className="space-y-2.5">
      <CodeCard code={versionA} filename="version-A.js" />
      <CodeCard code={versionB} filename="version-B.js" />
      <AnimatedList
        items={buildOptionItems(options, result, wrongIds, false)}
        frame={false}
        width="100%"
        maxHeight={180}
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

export function EdgeCaseHuntPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { code = '', options = [] } = post.payload || {};
  const [val, setVal] = useState('');

  return (
    <div className="space-y-2.5">
      {code && <CodeCard code={code} filename="edge-case.js" />}
      {options.length > 0 ? (
        <AnimatedList
          items={buildOptionItems(options, result, wrongIds, true)}
          frame={false}
          width="100%"
          maxHeight={260}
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
      ) : (
        !result && (
          <CodeKeyboard
            value={val}
            onChange={setVal}
            showSymbols={false}
            placeholder="Type an input that breaks it..."
            submitLabel="Test Input"
            disabled={submitting}
            onSubmit={() => onSubmit(val)}
          />
        )
      )}
    </div>
  );
}

export function ComplexityCallPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { code = '', choices = [], options = [] } = post.payload || {};
  const normalizedOpts = options.length
    ? options
    : choices.map((c) => ({ id: c, label: c }));

  return (
    <div className="space-y-2.5">
      {code && <CodeCard code={code} filename="complexity.js" />}
      <AnimatedList
        items={buildOptionItems(normalizedOpts, result, wrongIds, true)}
        frame={false}
        width="100%"
        maxHeight={240}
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

export function AddComponentPost({ post, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const { treeOrCode = '', slots = ['slot_1'], candidates = [] } = post.payload || {};
  const mappedResult = result
    ? { ...result, correctAnswer: result.correctAnswer?.candidateId ?? result.correctAnswer }
    : null;

  return (
    <div className="space-y-2.5">
      {treeOrCode && <CodeCard code={treeOrCode} filename="component.html" />}
      <AnimatedList
        items={buildOptionItems(candidates, mappedResult, wrongIds, true)}
        frame={false}
        width="100%"
        maxHeight={240}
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
          onSubmit({ slotId: slots[0] || 'slot_1', candidateId: item.id });
        }}
      />
    </div>
  );
}

export function QueryBuilderPost({ post, result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const tokens = post.payload?.tokens || [];
  const [seq, setSeq] = useState([]);

  return (
    <div className="space-y-3">
      <div className="rounded-[14px] bg-[#18181b] p-3.5 min-h-[48px] ring-1 ring-white/10 font-mono text-xs text-emerald-300 flex flex-wrap gap-1.5 items-center">
        {seq.length ? (
          seq.map((t, i) => (
            <span key={i} className="px-2 py-0.5 rounded bg-white/10 text-white">
              {t}
            </span>
          ))
        ) : (
          <span className="text-white/35">Tap tokens below to build query...</span>
        )}
      </div>

      {!result && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {tokens.map((tok, i) => (
              <button
                key={`${tok}-${i}`}
                type="button"
                disabled={submitting}
                onClick={() => {
                  haptics.tap();
                  setSeq((prev) => [...prev, tok]);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono text-white ring-1 ring-white/15"
              >
                {tok}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSeq([])}
              className="px-3 py-2 rounded-[12px] bg-white/10 text-xs text-white/80"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={seq.length === 0 || submitting}
              onClick={() => onSubmit(seq)}
              className="flex-1 py-2 rounded-[12px] bg-white text-[#121016] text-xs font-bold disabled:opacity-40"
            >
              Run Query
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function ShortAnswerPost({ post, result, onSubmit, submitting }) {
  const [val, setVal] = useState('');
  const isCommand = post.postType === 'command-type';

  return (
    <div className="space-y-3">
      {post.code && <CodeCard code={post.code} filename={isCommand ? 'terminal' : 'context.js'} />}
      {!result && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 rounded-[14px] bg-[#18181b] px-3.5 py-2.5 ring-1 ring-white/15">
            {isCommand && <span className="font-mono text-xs text-emerald-400">$</span>}
            <input
              type="text"
              value={val}
              onChange={(e) => setVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && val.trim() && onSubmit(val)}
              placeholder={isCommand ? 'Type command...' : 'Type your answer...'}
              className="w-full bg-transparent text-xs sm:text-sm font-mono text-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={!val.trim() || submitting}
            onClick={() => onSubmit(val)}
            className="w-full py-2.5 rounded-[14px] bg-white text-[#121016] text-xs font-bold disabled:opacity-40"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}

export function ArrangeCodePost({ post, result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const lines = post.payload?.lines || post.payload?.blocks || [];
  const [order, setOrder] = useState(() => lines.map((l) => l.id));

  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    haptics.tap();
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrder(next);
  };

  const byId = new Map(lines.map((l) => [l.id, l.text || l.label]));

  return (
    <div className="space-y-2.5">
      <div className="space-y-1.5">
        {order.map((id, idx) => (
          <div
            key={id}
            className="flex items-center justify-between gap-2 rounded-[12px] bg-[#18181b] px-3 py-2 ring-1 ring-white/10"
          >
            <span className="font-mono text-xs text-white/90 truncate">{byId.get(id)}</span>
            {!result && (
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  className="px-2 py-1 rounded-md bg-white/10 text-[11px] text-white disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === order.length - 1}
                  onClick={() => move(idx, 1)}
                  className="px-2 py-1 rounded-md bg-white/10 text-[11px] text-white disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {!result && (
        <button
          type="button"
          disabled={submitting}
          onClick={() => onSubmit(order)}
          className="w-full py-2.5 rounded-[14px] bg-white text-[#121016] text-xs font-bold disabled:opacity-40"
        >
          Check Order
        </button>
      )}
    </div>
  );
}

export function MatchNodesPost({ post, result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const leftNodes = post.payload?.leftNodes || [];
  const rightNodes = post.payload?.rightNodes || [];
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [pairs, setPairs] = useState({});

  const rightLabels = new Map(rightNodes.map((r) => [r.id, r.label]));

  const handleRightTap = (rightId) => {
    if (!selectedLeft || result) return;
    haptics.tap();
    setPairs((prev) => ({ ...prev, [selectedLeft]: rightId }));
    setSelectedLeft(null);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          {leftNodes.map((l) => {
            const linked = pairs[l.id];
            const active = selectedLeft === l.id;
            return (
              <button
                key={l.id}
                type="button"
                disabled={Boolean(result)}
                onClick={() => {
                  haptics.tap();
                  setSelectedLeft(active ? null : l.id);
                }}
                className={`w-full text-left rounded-[12px] px-2.5 py-2 text-xs font-mono transition ${
                  active
                    ? 'bg-sky-500/30 ring-1 ring-sky-400 text-white'
                    : linked
                      ? 'bg-emerald-500/20 ring-1 ring-emerald-400/50 text-white'
                      : 'bg-[#18181b] ring-1 ring-white/10 text-white/90'
                }`}
              >
                <div className="truncate">{l.label}</div>
                {linked && (
                  <div className="text-[10px] text-emerald-300 truncate mt-0.5">→ {rightLabels.get(linked)}</div>
                )}
              </button>
            );
          })}
        </div>
        <div className="space-y-1.5">
          {rightNodes.map((r) => (
            <button
              key={r.id}
              type="button"
              disabled={Boolean(result) || !selectedLeft}
              onClick={() => handleRightTap(r.id)}
              className={`w-full text-left rounded-[12px] px-2.5 py-2 text-xs transition ${
                selectedLeft
                  ? 'bg-white/15 hover:bg-white/25 ring-1 ring-white/30 text-white cursor-pointer'
                  : 'bg-[#18181b] ring-1 ring-white/10 text-white/80'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {!result && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPairs({});
              setSelectedLeft(null);
            }}
            className="px-3 py-2 rounded-[12px] bg-white/10 text-xs text-white/80"
          >
            Clear
          </button>
          <button
            type="button"
            disabled={Object.keys(pairs).length < leftNodes.length || submitting}
            onClick={() => onSubmit(pairs)}
            className="flex-1 py-2 rounded-[12px] bg-white text-[#121016] text-xs font-bold disabled:opacity-40"
          >
            Check Matches ({Object.keys(pairs).length}/{leftNodes.length})
          </button>
        </div>
      )}
    </div>
  );
}
