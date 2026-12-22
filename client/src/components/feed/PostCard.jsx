import { useEffect, useRef, useState } from 'react';
import { Bookmark, Eye, EyeOff, Flag } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useHaptics } from '../../hooks/useHaptics';
import { formatCorrectAnswer } from '../../lib/formatQuestion';
import { getPostRenderer } from '../post-types/registry';
import { ReactionFeedback } from './ReactionFeedback';

function evaluateLocal(post, answer) {
  const { postType, correctAnswer, acceptedVariants = [], payload = {} } = post;
  const normCode = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');

  if (postType === 'type-the-fix') {
    return normCode(answer) === normCode(correctAnswer);
  }
  if (postType === 'mcq') {
    if (payload.multiSelect) {
      const exp = [...(payload.correctOptionIds || (Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer]))].map(String).sort();
      const got = [...(Array.isArray(answer) ? answer : [answer])].map(String).sort();
      return exp.length === got.length && exp.every((v, i) => v === got[i]);
    }
    const exp = payload.correctOptionIds?.[0] ?? (Array.isArray(correctAnswer) ? correctAnswer[0] : correctAnswer);
    return String(answer) === String(exp);
  }
  if (postType === 'true-or-myth') {
    const expBool = typeof payload.isTrue === 'boolean'
      ? payload.isTrue
      : String(correctAnswer).toLowerCase() === 'true';
    return typeof answer === 'boolean' ? answer === expBool : String(answer).toLowerCase() === String(expBool);
  }
  if (postType === 'predict-output' || postType === 'command-type') {
    const accepted = [String(correctAnswer ?? ''), ...acceptedVariants.map(String), ...(payload.acceptedAnswers || []).map(String)];
    const norm = (s) => {
      let out = String(s ?? '').trim();
      if (payload.caseSensitive === false) out = out.toLowerCase();
      if (payload.ignoreWhitespace) out = out.replace(/\s+/g, '');
      return out;
    };
    const got = norm(answer);
    return accepted.some((a) => norm(a) === got);
  }
  if (postType === 'fill-blank') {
    const gotArr = Array.isArray(answer) ? answer : [answer];
    if (payload.blanks?.length) {
      return payload.blanks.every((b, i) =>
        (b.acceptedAnswers || []).some((a) => String(a).trim() === String(gotArr[i] ?? '').trim())
      );
    }
    const expArr = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
    return expArr.every((e, i) => String(gotArr[i] ?? '').trim() === String(e ?? '').trim());
  }
  if (postType === 'fix-bug') {
    const accepted = [...(payload.acceptedLineFixes || []), String(correctAnswer ?? ''), ...acceptedVariants.map(String)].filter(Boolean);
    return accepted.some((a) => normCode(a) === normCode(answer));
  }
  if (postType === 'spot-line') {
    return (payload.buggyLineIndices || [Number(correctAnswer)]).includes(Number(answer));
  }
  if (postType === 'arrange-code' || postType === 'workflow-design') {
    const exp = payload.correctOrder || payload.correctGraph?.nodes || (Array.isArray(correctAnswer) ? correctAnswer : []);
    const got = Array.isArray(answer) ? answer : [];
    return exp.length === got.length && exp.every((v, i) => String(v) === String(got[i]));
  }
  if (postType === 'match-nodes') {
    const edges = payload.correctEdges || [];
    const gotMap = answer && typeof answer === 'object' ? answer : {};
    return edges.length > 0 && Object.keys(gotMap).length === edges.length && edges.every((e) => String(gotMap[e.from]) === String(e.to));
  }
  if (postType === 'short-answer') {
    const got = String(answer ?? '').trim().toLowerCase();
    const groups = payload.requiredKeywordGroups || [];
    if (groups.length) return groups.every((g) => g.some((kw) => got.includes(String(kw).toLowerCase())));
    return String(correctAnswer ?? '').trim().toLowerCase() === got;
  }
  if (postType === 'refactor-pick') {
    return String(answer).toUpperCase() === String(payload.correctVersion || correctAnswer).toUpperCase();
  }
  if (postType === 'read-error') {
    return String(answer) === String(payload.correctAnswer ?? correctAnswer);
  }
  if (postType === 'edge-case-hunt') {
    if (payload.options?.length) {
      return String(answer) === String(payload.correctOptionId ?? correctAnswer);
    }
    const got = String(answer ?? '').trim().toLowerCase();
    const accepted = [
      String(correctAnswer ?? ''),
      ...acceptedVariants.map(String),
      ...(payload.exampleBreakingInputs || []).map((x) => (typeof x === 'string' ? x : JSON.stringify(x))),
    ];
    return accepted.some((a) => a.trim().toLowerCase() === got);
  }
  if (postType === 'complexity-call') {
    return String(answer).trim() === String(payload.correctTime ?? correctAnswer).trim();
  }
  if (postType === 'add-component') {
    const expId = payload.correctPlacement?.candidateId ?? correctAnswer?.candidateId ?? correctAnswer;
    const gotId = answer?.candidateId ?? answer;
    return String(gotId) === String(expId);
  }
  if (postType === 'query-builder') {
    const got = Array.isArray(answer) ? answer : [];
    const seqs = payload.acceptedSequences || (Array.isArray(correctAnswer) ? [correctAnswer] : []);
    return seqs.some((s) => s.length === got.length && s.every((v, i) => String(v) === String(got[i])));
  }
  if (postType === 'boss-post') {
    const steps = payload.steps || [];
    const ans = answer && typeof answer === 'object' ? answer : {};
    return steps.length > 0 && steps.every((s) =>
      evaluateLocal({ postType: s.styleId, payload: s.payload, correctAnswer: correctAnswer?.[s.stepNumber] }, ans[s.stepNumber])
    );
  }
  return String(answer) === String(correctAnswer);
}

function pickLocalReaction(post, isCorrect) {
  const reactions = post.reactions || [];
  if (reactions.length === 0) {
    return {
      persona: isCorrect ? 'hype_intern' : 'sarcastic_qa',
      text: isCorrect
        ? 'Clean! Ship it before anyone changes the spec.'
        : 'Not quite — try another fix.',
    };
  }
  const chosen = reactions[0];
  return {
    persona: chosen.persona,
    text: isCorrect ? chosen.onCorrect : chosen.onWrong,
  };
}

export function PostCard({
  post,
  index,
  total,
  comboCount = 0,
  onToggleSave,
  onAnswered,
  onAutoNext,
}) {
  const haptics = useHaptics();
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [wrongIds, setWrongIds] = useState([]);
  const [refuseShaking, setRefuseShaking] = useState(false);
  const [result, setResult] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef(null);
  const cardRef = useRef(null);
  const autoNextTimerRef = useRef(null);
  const lastTapRef = useRef(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.45));
      },
      { threshold: [0.45] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!result?.isCorrect && !revealed) return;
    requestAnimationFrame(() => {
      if (cardRef.current) {
        cardRef.current.scrollTo({ top: cardRef.current.scrollHeight, behavior: 'smooth' });
      }
    });
  }, [result, revealed]);

  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    };
  }, []);

  const renderer = getPostRenderer(post.postType);
  const RendererComponent = renderer?.Component;

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      haptics.save();
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 600);
      if (!post.isSaved) {
        onToggleSave(post.id);
      }
    }
    lastTapRef.current = now;
  };

  const triggerRefuse = (answer) => {
    haptics.error();
    setWrongIds((prev) => (prev.includes(String(answer)) ? prev : [...prev, String(answer)]));
    setRefuseShaking(false);
    requestAnimationFrame(() => setRefuseShaking(true));
    setTimeout(() => setRefuseShaking(false), 450);
  };

  const scheduleAutoNext = () => {
    if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    autoNextTimerRef.current = setTimeout(() => {
      onAutoNext?.();
    }, 2000);
  };

  const handleSubmit = async (answer) => {
    if (result) return;
    setSelectedAnswer(answer);

    if (post.correctAnswer !== undefined) {
      const isCorrect = evaluateLocal(post, answer);

      if (!isCorrect) {
        triggerRefuse(answer);
        onAnswered?.(false, null, null);
        apiFetch('/api/feed/check', {
          method: 'POST',
          data: { questionId: post.id, selectedAnswer: answer, comboCount },
        })
          .then((res) =>
            onAnswered?.(res.isCorrect, res.levelProgress, res.leveledUpTo, true, res.xpEarned)
          )
          .catch(() => {});
        return;
      }

      const instantResult = {
        isCorrect: true,
        correctAnswer: post.correctAnswer,
        explanation: post.explanation,
        followUpWhy: post.followUpWhy || null,
        reaction: pickLocalReaction(post, true),
      };
      setResult(instantResult);
      haptics.success();
      onAnswered?.(true, null, null);
      scheduleAutoNext();

      apiFetch('/api/feed/check', {
        method: 'POST',
        data: { questionId: post.id, selectedAnswer: answer, comboCount },
      })
        .then((res) =>
          onAnswered?.(res.isCorrect, res.levelProgress, res.leveledUpTo, true, res.xpEarned)
        )
        .catch(() => {});
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/feed/check', {
        method: 'POST',
        data: { questionId: post.id, selectedAnswer: answer, comboCount },
      });
      if (!res.isCorrect) {
        triggerRefuse(answer);
        onAnswered?.(false, res.levelProgress, res.leveledUpTo, true, res.xpEarned);
      } else {
        setResult(res);
        haptics.success();
        onAnswered?.(true, res.levelProgress, res.leveledUpTo, true, res.xpEarned);
        scheduleAutoNext();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      onClick={handleDoubleTap}
      className="h-dvh w-full snap-start shrink-0 flex flex-col items-center justify-center px-4 sm:px-6 pt-[calc(8.75rem+env(safe-area-inset-top,0px))] pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] relative select-none"
    >
      {savedFlash && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
          <div className="w-16 h-16 rounded-full bg-white text-zinc-900 flex items-center justify-center animate-ping">
            <Bookmark className="w-7 h-7 fill-current" />
          </div>
        </div>
      )}

      <div
        ref={cardRef}
        data-in={inView ? 'true' : 'false'}
        className={`al-pop-tile w-full max-w-[420px] al-frame rounded-[26px] p-[12px] flex flex-col gap-2.5 max-h-full overflow-y-auto no-scrollbar z-10 text-[#f4f4f5] ${
          refuseShaking ? 'animate-refuse' : result?.isCorrect ? 'animate-correct-glow' : ''
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          data-in={inView ? 'true' : 'false'}
          style={{ transitionDelay: inView ? '0.04s' : '0s' }}
          className="al-pop-tile al-tile rounded-[14px] px-3.5 py-2.5 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span>{post.category?.name || 'Dev'}</span>
            <span className="opacity-30">•</span>
            <span className="capitalize opacity-65">{post.levelKey}</span>
            <span className="opacity-30">•</span>
            <span className="font-mono text-[11px] opacity-55">
              {index + 1}/{total}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {!result && (
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  setRevealed((v) => !v);
                }}
                aria-label={revealed ? 'Hide answer' : 'Reveal answer'}
                title={revealed ? 'Hide answer' : 'Reveal answer'}
                className={`h-8 px-2.5 rounded-[10px] text-[11px] font-semibold inline-flex items-center gap-1 transition active:scale-95 ${
                  revealed ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40' : 'al-well text-zinc-300'
                }`}
              >
                {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{revealed ? 'Hide' : 'Reveal'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                haptics.save();
                onToggleSave(post.id);
              }}
              aria-label="Save to stash"
              className={`w-8 h-8 rounded-[10px] flex items-center justify-center transition active:scale-90 ${
                post.isSaved ? 'bg-white text-zinc-900' : 'al-well text-zinc-300'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${post.isSaved ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              title="Report issue"
              aria-label="Report question"
              className="al-well w-8 h-8 rounded-[10px] text-zinc-400 flex items-center justify-center hover:text-rose-500 transition"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          data-in={inView ? 'true' : 'false'}
          style={{ transitionDelay: inView ? '0.09s' : '0s' }}
          className="al-pop-tile al-tile rounded-[14px] px-4 py-3.5"
        >
          <h2 className="text-[15.5px] font-semibold leading-snug tracking-[-0.01em]">
            {post.prompt}
          </h2>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          {RendererComponent ? (
            <RendererComponent
              post={post}
              selectedAnswer={selectedAnswer}
              wrongIds={wrongIds}
              result={result}
              onSubmit={handleSubmit}
              submitting={submitting}
            />
          ) : (
            <div className="al-tile rounded-[14px] p-4 text-xs">
              Unsupported post type: {post.postType}
            </div>
          )}
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          {revealed && !result && (
            <div className="al-tile rounded-[14px] p-3.5 space-y-2 border border-amber-400/25 mb-2">
              <div className="rounded-[10px] bg-emerald-500/10 border border-emerald-500/20 px-3 py-2">
                <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-300/80">
                  Answer
                </p>
                <p className="text-xs font-mono text-emerald-200 whitespace-pre-wrap break-words mt-0.5">
                  {formatCorrectAnswer(post)}
                </p>
              </div>
              {post.explanation && (
                <p className="text-xs text-[#f4f4f5]/75 leading-relaxed">
                  {post.explanation}
                </p>
              )}
            </div>
          )}
          <ReactionFeedback result={result} />
        </div>
      </div>
    </section>
  );
}
