export function formatCorrectAnswer(item) {
  const { postType, correctAnswer, payload = {} } = item || {};

  if (postType === 'mcq' || postType === 'what-prints' || postType === 'read-error') {
    const options = payload.options || [];
    const targetIds = payload.multiSelect
      ? (payload.correctOptionIds || (Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer]))
      : [payload.correctOptionIds?.[0] ?? (Array.isArray(correctAnswer) ? correctAnswer[0] : correctAnswer)];

    const labels = targetIds
      .map((id) => options.find((o) => String(o.id) === String(id))?.label ?? String(id))
      .filter(Boolean);
    if (labels.length > 0) return labels.join(' • ');
  }

  if (postType === 'true-or-myth') {
    const val = typeof payload.isTrue === 'boolean' ? payload.isTrue : String(correctAnswer) === 'true';
    return val ? 'True' : 'Myth (False)';
  }

  if (postType === 'arrange-code' || postType === 'workflow-design') {
    const lines = payload.lines || payload.nodes || [];
    const order = payload.correctOrder || (Array.isArray(correctAnswer) ? correctAnswer : []);
    const texts = order.map((id) => lines.find((l) => String(l.id) === String(id))?.text || lines.find((l) => String(l.id) === String(id))?.label || String(id));
    return texts.join('\n');
  }

  if (postType === 'match-nodes') {
    const left = payload.left || [];
    const right = payload.right || [];
    const edges = payload.correctEdges || [];
    if (edges.length > 0) {
      return edges
        .map((e) => {
          const l = left.find((x) => String(x.id) === String(e.from))?.label || e.from;
          const r = right.find((x) => String(x.id) === String(e.to))?.label || e.to;
          return `${l} → ${r}`;
        })
        .join('\n');
    }
  }

  if (postType === 'spot-line') {
    const lines = payload.lines || [];
    const idx = payload.buggyLineIndices?.[0] ?? Number(correctAnswer);
    if (lines[idx]) return `Line ${idx + 1}: ${lines[idx].trim()}`;
  }

  if (Array.isArray(correctAnswer)) {
    return correctAnswer.join(', ');
  }

  if (correctAnswer && typeof correctAnswer === 'object') {
    return JSON.stringify(correctAnswer);
  }

  return String(correctAnswer ?? '');
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
