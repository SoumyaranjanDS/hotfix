import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { CodeCard } from './CodeCard';
import { getPostRenderer } from './registry';

function evaluateStepLocal(step, answer) {
  const { styleId, payload = {} } = step;
  if (styleId === 'spot-line') {
    return (payload.buggyLineIndices || []).includes(Number(answer));
  }
  if (styleId === 'fix-bug') {
    const norm = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');
    return (payload.acceptedLineFixes || []).some((f) => norm(f) === norm(answer));
  }
  if (styleId === 'predict-output') {
    const norm = (s) => {
      let out = String(s ?? '').trim();
      if (payload.caseSensitive === false) out = out.toLowerCase();
      if (payload.ignoreWhitespace) out = out.replace(/\s+/g, '');
      return out;
    };
    const got = norm(answer);
    return (payload.acceptedAnswers || []).some((a) => norm(a) === got);
  }
  return false;
}

export function BossPost({ post, result, onSubmit, submitting }) {
  const steps = post.payload?.steps || [];
  const [stepIdx, setStepIdx] = useState(0);
  const [stepAnswers, setStepAnswers] = useState({});
  const [stepWrong, setStepWrong] = useState([]);

  const currentStep = steps[stepIdx];
  const stepRenderer = currentStep ? getPostRenderer(currentStep.styleId) : null;
  const StepComponent = stepRenderer?.Component;

  const handleStepSubmit = (ans) => {
    if (!currentStep) return;
    const ok = evaluateStepLocal(currentStep, ans);
    if (!ok) {
      setStepWrong((prev) => [...prev, String(ans)]);
      return;
    }

    const nextAnswers = { ...stepAnswers, [currentStep.stepNumber]: ans };
    setStepAnswers(nextAnswers);
    setStepWrong([]);

    if (stepIdx < steps.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      onSubmit(nextAnswers);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-[12px] bg-amber-500/15 border border-amber-400/30 px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
          <ShieldAlert className="w-4 h-4 text-amber-300" />
          <span>BOSS GATE</span>
        </div>
        <span className="text-[11px] font-mono text-amber-200/90">
          Step {Math.min(stepIdx + 1, steps.length)} / {steps.length}
        </span>
      </div>

      {post.code && stepIdx === 0 && (
        <p className="text-xs text-white/70">{currentStep?.payload?.prompt}</p>
      )}
      {stepIdx > 0 && currentStep?.payload?.prompt && (
        <p className="text-xs text-white/85 font-medium">{currentStep.payload.prompt}</p>
      )}

      {StepComponent && currentStep && (
        <StepComponent
          key={currentStep.stepNumber}
          post={{ ...post, postType: currentStep.styleId, payload: currentStep.payload }}
          wrongIds={stepWrong}
          result={result}
          submitting={submitting}
          onSubmit={handleStepSubmit}
        />
      )}

      {!StepComponent && post.code && <CodeCard code={post.code} filename="boss.js" />}
    </div>
  );
}
