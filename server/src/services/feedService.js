export function normalizeCodeAnswer(val) {
  return String(val ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

function normalizeText(val, { caseSensitive = true, ignoreWhitespace = false } = {}) {
  let s = String(val ?? '').trim();
  if (!caseSensitive) s = s.toLowerCase();
  if (ignoreWhitespace) s = s.replace(/\s+/g, '');
  return s;
}

export function evaluateAnswer(question, selectedAnswer) {
  const { postType, correctAnswer, acceptedVariants = [], payload = {} } = question;

  if (postType === 'type-the-fix') {
    return normalizeCodeAnswer(selectedAnswer) === normalizeCodeAnswer(correctAnswer);
  }

  if (postType === 'mcq') {
    if (payload.multiSelect) {
      const expected = [...(payload.correctOptionIds || (Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer]))].map(String).sort();
      const got = [...(Array.isArray(selectedAnswer) ? selectedAnswer : [selectedAnswer])].map(String).sort();
      return expected.length === got.length && expected.every((v, i) => v === got[i]);
    }
    const expected = payload.correctOptionIds?.[0] ?? (Array.isArray(correctAnswer) ? correctAnswer[0] : correctAnswer);
    return String(selectedAnswer) === String(expected);
  }

  if (postType === 'true-or-myth') {
    const expectedBool = typeof payload.isTrue === 'boolean'
      ? payload.isTrue
      : String(correctAnswer).toLowerCase() === 'true';
    if (typeof selectedAnswer === 'boolean') return selectedAnswer === expectedBool;
    const norm = String(selectedAnswer ?? '').trim().toLowerCase();
    return expectedBool ? norm === 'true' : (norm === 'false' || norm === 'myth');
  }

  if (postType === 'predict-output' || postType === 'command-type') {
    const accepted = [
      String(correctAnswer ?? ''),
      ...(acceptedVariants || []).map(String),
      ...(payload.acceptedAnswers || []).map(String),
    ];
    const opts = {
      caseSensitive: payload.caseSensitive !== false,
      ignoreWhitespace: Boolean(payload.ignoreWhitespace),
    };
    const got = normalizeText(selectedAnswer, opts);
    return accepted.some((a) => normalizeText(a, opts) === got);
  }

  if (postType === 'fill-blank') {
    const gotArr = Array.isArray(selectedAnswer) ? selectedAnswer : [selectedAnswer];
    const blanks = payload.blanks || [];
    if (blanks.length > 0) {
      return blanks.every((b, idx) => {
        const got = normalizeText(gotArr[idx], { caseSensitive: b.caseSensitive !== false });
        return (b.acceptedAnswers || []).some(
          (a) => normalizeText(a, { caseSensitive: b.caseSensitive !== false }) === got
        );
      });
    }
    const expArr = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
    return expArr.every((e, i) => String(gotArr[i] ?? '').trim() === String(e ?? '').trim());
  }

  if (postType === 'fix-bug') {
    const accepted = [
      ...(payload.acceptedLineFixes || []),
      String(correctAnswer ?? ''),
      ...(acceptedVariants || []).map(String),
    ].filter(Boolean);
    const got = normalizeCodeAnswer(selectedAnswer);
    return accepted.some((a) => normalizeCodeAnswer(a) === got);
  }

  if (postType === 'spot-line') {
    const bugIndices = payload.buggyLineIndices || [Number(correctAnswer)];
    return bugIndices.includes(Number(selectedAnswer));
  }

  if (postType === 'arrange-code' || postType === 'workflow-design') {
    const exp = payload.correctOrder || payload.correctGraph?.nodes || (Array.isArray(correctAnswer) ? correctAnswer : []);
    const got = Array.isArray(selectedAnswer) ? selectedAnswer : [];
    if (exp.length === got.length && exp.every((v, i) => String(v) === String(got[i]))) {
      return true;
    }
    return (payload.equivalentOrders || []).some(
      (ord) => ord.length === got.length && ord.every((v, i) => String(v) === String(got[i]))
    );
  }

  if (postType === 'match-nodes') {
    const edges = payload.correctEdges || [];
    const gotMap = selectedAnswer && typeof selectedAnswer === 'object' ? selectedAnswer : {};
    if (edges.length > 0) {
      const gotKeys = Object.keys(gotMap);
      if (gotKeys.length !== edges.length) return false;
      return edges.every((e) => String(gotMap[e.from]) === String(e.to));
    }
    return JSON.stringify(gotMap) === JSON.stringify(correctAnswer);
  }

  if (postType === 'short-answer') {
    const got = String(selectedAnswer ?? '').trim().toLowerCase();
    if (!got) return false;
    const groups = payload.requiredKeywordGroups || [];
    if (groups.length > 0) {
      return groups.every((group) => group.some((kw) => got.includes(String(kw).toLowerCase())));
    }
    const kws = payload.acceptedKeywords || [];
    if (kws.length > 0 && kws.some((kw) => got.includes(String(kw).toLowerCase()))) {
      return true;
    }
    const accepted = [String(correctAnswer ?? ''), ...(acceptedVariants || []).map(String)];
    return accepted.some((a) => a.trim().toLowerCase() === got);
  }

  if (postType === 'refactor-pick') {
    return String(selectedAnswer).toUpperCase() === String(payload.correctVersion || correctAnswer).toUpperCase();
  }

  if (postType === 'read-error') {
    return String(selectedAnswer) === String(payload.correctAnswer ?? correctAnswer);
  }

  if (postType === 'edge-case-hunt') {
    if (payload.options?.length) {
      return String(selectedAnswer) === String(payload.correctOptionId ?? correctAnswer);
    }
    const got = String(selectedAnswer ?? '').trim().toLowerCase();
    const accepted = [
      String(correctAnswer ?? ''),
      ...(acceptedVariants || []).map(String),
      ...(payload.exampleBreakingInputs || []).map((x) => (typeof x === 'string' ? x : JSON.stringify(x))),
    ];
    return accepted.some((a) => a.trim().toLowerCase() === got);
  }

  if (postType === 'complexity-call') {
    return String(selectedAnswer).trim() === String(payload.correctTime ?? correctAnswer).trim();
  }

  if (postType === 'add-component') {
    const expId = payload.correctPlacement?.candidateId ?? correctAnswer?.candidateId ?? correctAnswer;
    const gotId = selectedAnswer?.candidateId ?? selectedAnswer;
    return String(gotId) === String(expId);
  }

  if (postType === 'query-builder') {
    const got = Array.isArray(selectedAnswer) ? selectedAnswer : [];
    const seqs = payload.acceptedSequences || (Array.isArray(correctAnswer) ? [correctAnswer] : []);
    return seqs.some((s) => s.length === got.length && s.every((v, i) => String(v) === String(got[i])));
  }

  if (postType === 'boss-post') {
    const steps = payload.steps || [];
    const answers = selectedAnswer && typeof selectedAnswer === 'object' ? selectedAnswer : {};
    if (steps.length === 0) return false;
    let passed = 0;
    for (const step of steps) {
      const stepAns = answers[step.stepNumber] ?? answers[String(step.stepNumber)];
      const stepQuestion = {
        postType: step.styleId,
        payload: step.payload,
        correctAnswer: correctAnswer?.[step.stepNumber] ?? correctAnswer?.[String(step.stepNumber)],
        acceptedVariants: [],
      };
      if (evaluateAnswer(stepQuestion, stepAns)) passed++;
    }
    const minScore = payload.minScore ?? 1.0;
    return passed / steps.length >= minScore;
  }

  return String(selectedAnswer) === String(correctAnswer);
}

export function pickReaction(question, isCorrect) {
  const reactions = question.reactions || [];
  if (reactions.length === 0) {
    return {
      persona: isCorrect ? 'hype_intern' : 'sarcastic_qa',
      text: isCorrect
        ? 'Clean! Ship it before anyone changes the spec.'
        : 'Prod just paged on-call. Check the one-liner below.',
    };
  }
  const chosen = reactions[Math.floor(Math.random() * reactions.length)];
  return {
    persona: chosen.persona,
    text: isCorrect ? chosen.onCorrect : chosen.onWrong,
  };
}
