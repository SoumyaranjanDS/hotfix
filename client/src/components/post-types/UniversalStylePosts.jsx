import { useEffect, useRef, useState } from 'react';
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
  const expectedTrue =
    typeof post.payload?.isTrue === 'boolean'
      ? post.payload.isTrue
      : String(result?.correctAnswer).toLowerCase() === 'true';

  const options = [
    { id: 'true', label: 'TRUE', sub: 'Accurate in production' },
    { id: 'false', label: 'MYTH', sub: 'False or misleading' },
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-[14px] bg-[#18181b]/90 px-4 py-3.5 text-sm text-[#f4f4f5] ring-1 ring-white/10 leading-relaxed">
        “{statement}”
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {options.map((opt) => {
          const isTrueBtn = opt.id === 'true';
          const isCorrect = result && String(expectedTrue) === String(opt.id);
          const isWrong = wrongIds.includes(String(opt.id));

          let cls =
            'rounded-[14px] p-3.5 text-left transition border active:scale-[0.98] ';
          if (isCorrect) {
            cls += 'bg-emerald-500/20 border-emerald-400/60 text-white';
          } else if (isWrong) {
            cls += 'bg-rose-500/20 border-rose-400/60 text-rose-200 opacity-75';
          } else if (isTrueBtn) {
            cls += 'bg-emerald-500/8 hover:bg-emerald-500/15 border-emerald-500/25 text-emerald-200';
          } else {
            cls += 'bg-rose-500/8 hover:bg-rose-500/15 border-rose-500/25 text-rose-200';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(result) || submitting || isWrong}
              onClick={() => {
                haptics.tap();
                onSubmit(opt.id === 'true');
              }}
              className={cls}
            >
              <div className="font-mono text-sm font-bold tracking-wider">
                {opt.label}
              </div>
              <div className="text-[11px] opacity-65 mt-0.5">{opt.sub}</div>
            </button>
          );
        })}
      </div>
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

const PAIR_COLORS = ['#60A5FA', '#34D399', '#FBBF24', '#C084FC', '#F472B6', '#38BDF8'];

export function MatchNodesPost({ post, result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const payload = post.payload || {};
  const leftNodes = payload.leftNodes || payload.left || [];
  const rightNodes = payload.rightNodes || payload.right || [];
  const isReviewMode = payload.mode === 'review' && Array.isArray(payload.prewiredEdges);

  const [selectedLeft, setSelectedLeft] = useState(null);
  const [pairs, setPairs] = useState(() => {
    if (!isReviewMode) return {};
    const init = {};
    for (const edge of payload.prewiredEdges) {
      init[edge.from] = edge.to;
    }
    return init;
  });

  const gridRef = useRef(null);
  const leftBtnRefs = useRef({});
  const rightBtnRefs = useRef({});
  const [lines, setLines] = useState([]);

  const rightLabels = new Map(rightNodes.map((r) => [r.id, r.label]));
  const colorByLeft = new Map(leftNodes.map((l, idx) => [l.id, PAIR_COLORS[idx % PAIR_COLORS.length]]));

  useEffect(() => {
    const measure = () => {
      const box = gridRef.current;
      if (!box) return;
      const boxRect = box.getBoundingClientRect();
      const next = [];
      for (const [lId, rId] of Object.entries(pairs)) {
        const lEl = leftBtnRefs.current[lId];
        const rEl = rightBtnRefs.current[rId];
        if (!lEl || !rEl) continue;
        const lr = lEl.getBoundingClientRect();
        const rr = rEl.getBoundingClientRect();
        next.push({
          lId,
          rId,
          x1: lr.right - boxRect.left,
          y1: lr.top + lr.height / 2 - boxRect.top,
          x2: rr.left - boxRect.left,
          y2: rr.top + rr.height / 2 - boxRect.top,
          color: colorByLeft.get(lId) || '#60A5FA',
        });
      }
      setLines(next);
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && gridRef.current) ro.observe(gridRef.current);
    return () => ro?.disconnect();
  }, [pairs, leftNodes.length, rightNodes.length]);

  const handleRightTap = (rightId) => {
    if (!selectedLeft || result) return;
    haptics.tap();
    setPairs((prev) => ({ ...prev, [selectedLeft]: rightId }));
    setSelectedLeft(null);
  };

  return (
    <div className="space-y-3">
      {isReviewMode && (
        <p className="text-[11px] font-mono text-amber-300/85">
          Review pre-wired links — tap a left item then its right match to fix any wrong edge.
        </p>
      )}

      <div ref={gridRef} className="relative grid grid-cols-[1fr_28px_1fr] items-stretch">
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
          aria-hidden="true"
        >
          {lines.map((ln) => {
            const cx = (ln.x1 + ln.x2) / 2;
            const d = `M ${ln.x1} ${ln.y1} C ${cx} ${ln.y1}, ${cx} ${ln.y2}, ${ln.x2} ${ln.y2}`;
            return (
              <path
                key={`${ln.lId}-${ln.rId}`}
                d={d}
                fill="none"
                stroke={ln.color}
                strokeWidth="2"
                strokeOpacity="0.85"
              />
            );
          })}
        </svg>

        <div className="space-y-2 relative z-20">
          {leftNodes.map((l) => {
            const linked = pairs[l.id];
            const active = selectedLeft === l.id;
            const dotColor = colorByLeft.get(l.id);
            return (
              <button
                key={l.id}
                ref={(el) => {
                  leftBtnRefs.current[l.id] = el;
                }}
                type="button"
                disabled={Boolean(result)}
                onClick={() => {
                  haptics.tap();
                  setSelectedLeft(active ? null : l.id);
                }}
                className={`w-full text-left rounded-[12px] px-2.5 py-2 text-xs font-mono transition ${
                  active
                    ? 'bg-sky-500/25 ring-1 ring-sky-400 text-white'
                    : linked
                      ? 'bg-[#18181b] ring-1 ring-white/25 text-white'
                      : 'bg-[#18181b] ring-1 ring-white/10 text-white/90'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span className="break-words">{l.label}</span>
                </div>
                {linked && (
                  <div className="text-[10px] text-white/55 truncate mt-1 pl-4">
                    → {rightLabels.get(linked)}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div aria-hidden="true" />

        <div className="space-y-2 relative z-20">
          {rightNodes.map((r) => {
            const matchedLeft = Object.entries(pairs).find(([, v]) => v === r.id)?.[0];
            const matchColor = matchedLeft ? colorByLeft.get(matchedLeft) : null;
            return (
              <button
                key={r.id}
                ref={(el) => {
                  rightBtnRefs.current[r.id] = el;
                }}
                type="button"
                disabled={Boolean(result) || !selectedLeft}
                onClick={() => handleRightTap(r.id)}
                style={matchColor ? { borderColor: matchColor } : undefined}
                className={`w-full text-left rounded-[12px] px-2.5 py-2 text-xs transition border ${
                  selectedLeft
                    ? 'bg-white/12 hover:bg-white/20 border-white/30 text-white cursor-pointer'
                    : matchedLeft
                      ? 'bg-[#18181b] text-white'
                      : 'bg-[#18181b] border-white/10 text-white/80'
                }`}
              >
                {r.label}
              </button>
            );
          })}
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

export function WorkflowDesignPost({ post, result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const initialLines = post.payload?.lines || [];
  const [items, setItems] = useState(initialLines);

  const move = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    haptics.tap();
    const copy = [...items];
    const [picked] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, picked);
    setItems(copy);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        {items.map((line, idx) => (
          <div key={line.id} className="flex flex-col items-center">
            <div className="w-full flex items-center gap-2.5 rounded-[12px] bg-[#0F172A]/90 px-3 py-2.5 ring-1 ring-sky-400/20">
              <span className="w-6 h-6 rounded-md bg-sky-500/20 text-sky-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="flex-1 text-xs text-white/95 leading-snug">{line.text}</span>
              {!result && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-white disabled:opacity-25"
                    aria-label="Move step up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, 1)}
                    className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-xs text-white disabled:opacity-25"
                    aria-label="Move step down"
                  >
                    ↓
                  </button>
                </div>
              )}
            </div>
            {idx < items.length - 1 && (
              <span className="text-[11px] font-mono text-sky-400/60 leading-none py-0.5">↓</span>
            )}
          </div>
        ))}
      </div>

      {!result && (
        <button
          type="button"
          disabled={submitting}
          onClick={() => onSubmit(items.map((x) => x.id))}
          className="w-full py-2.5 rounded-[12px] bg-white text-[#121016] text-xs font-bold active:scale-[0.99] transition"
        >
          {submitting ? 'Checking Flow...' : 'Verify Workflow'}
        </button>
      )}
    </div>
  );
}

export function CommandTypePost({ post, result, onSubmit, submitting }) {
  const [val, setVal] = useState('');
  const placeholder = post.payload?.placeholder || 'git ...';

  return (
    <div className="space-y-3">
      <div className="rounded-[14px] bg-[#090D16] ring-1 ring-white/12 px-3.5 py-3 font-mono text-xs flex items-center gap-2">
        <span className="text-emerald-400 font-bold select-none">$</span>
        <span className="text-white/75 truncate">
          {val || <span className="text-white/30">{placeholder}</span>}
        </span>
      </div>

      {!result && (
        <CodeKeyboard
          value={val}
          onChange={setVal}
          showSymbols={false}
          placeholder="Type the exact CLI command..."
          submitLabel="Run Command"
          disabled={submitting}
          onSubmit={() => onSubmit(val)}
        />
      )}
    </div>
  );
}
