import { useHaptics } from '../../hooks/useHaptics';
import { AnimatedList } from '../common/AnimatedList';
import { CodeCard } from './CodeCard';

export function McqPost({ post, selectedAnswer, wrongIds = [], result, onSubmit, submitting }) {
  const haptics = useHaptics();
  const options = post.payload?.options || [];
  const code = post.payload?.code || post.code;

  const items = options.map((opt, idx) => {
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
          {String.fromCharCode(65 + idx)}
        </span>
      ),
      title: opt.label,
      meta: isCorrectOption ? '✓' : isWrongAttempt ? '✕' : undefined,
    };
  });

  const selectedIdx = options.findIndex((o) => String(o.id) === String(selectedAnswer));

  return (
    <div className="space-y-2.5">
      {code && <CodeCard code={code} filename="snippet.js" />}
      <AnimatedList
        items={items}
        frame={false}
        width="100%"
        maxHeight={340}
        radius={14}
        gap={8}
        animation="pop"
        theme="dark"
        displayScrollbar={false}
        showGradients={false}
        initialSelectedIndex={selectedIdx}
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
