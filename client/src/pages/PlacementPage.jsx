import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { AnimatedList } from '../components/common/AnimatedList';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function PlacementPage() {
  const { resolvedTheme } = useTheme();
  const { refreshMe } = useAuth();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    apiFetch('/api/placement/questions')
      .then((res) => setQuestions(res.questions || []))
      .finally(() => setLoading(false));
  }, []);

  const current = questions[idx];

  const handleSelect = async (optionId) => {
    if (!current) return;
    const nextAnswers = [...answers, { questionId: current.id, selectedAnswer: optionId }];
    setAnswers(nextAnswers);

    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      return;
    }

    const res = await apiFetch('/api/placement/submit', {
      method: 'POST',
      data: { answers: nextAnswers },
    });
    setResult(res);
    await refreshMe();
  };

  return (
    <div className="min-h-dvh w-full text-[#F5F0DE] px-4 py-8 flex flex-col items-center justify-center relative overflow-hidden">

      <div className="w-full max-w-[420px] al-frame rounded-[26px] p-[12px] space-y-3 z-10 text-[#27272a] dark:text-[#f4f4f5]">
        {loading ? (
          <div className="al-tile rounded-[14px] p-6 text-center text-sm">
            Loading placement quiz...
          </div>
        ) : result ? (
          <div className="al-tile rounded-[14px] p-6 text-center space-y-4">
            <h1 className="text-xl font-bold capitalize">
              Starting at {result.assignedLevel}
            </h1>
            <p className="text-sm opacity-75">
              You scored {result.correctCount} / {result.total}.
            </p>
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="w-full py-3 rounded-xl bg-[#0EA5E9] text-white font-semibold text-sm"
            >
              Continue to Home
            </button>
          </div>
        ) : current ? (
          <>
            <div className="al-tile rounded-[14px] px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold">
              <span>Placement Check</span>
              <span className="font-mono opacity-60">
                {idx + 1}/{questions.length}
              </span>
            </div>

            <div className="al-tile rounded-[14px] px-4 py-3.5">
              <h2 className="text-[15.5px] font-semibold leading-snug">{current.prompt}</h2>
            </div>

            {current.payload?.code && (
              <pre className="rounded-[14px] bg-[#18181b] text-[#f4f4f5] p-3.5 text-xs font-mono overflow-x-auto no-scrollbar">
                <code>{current.payload.code}</code>
              </pre>
            )}

            <AnimatedList
              items={(current.payload?.options || []).map((opt, i) => ({
                id: opt.id,
                icon: (
                  <span className="text-xs font-mono font-bold">
                    {String.fromCharCode(65 + i)}
                  </span>
                ),
                title: opt.label,
              }))}
              frame={false}
              width="100%"
              maxHeight={300}
              radius={14}
              gap={8}
              animation="pop"
              theme={resolvedTheme}
              displayScrollbar={false}
              showGradients={false}
              onItemSelect={(item) => void handleSelect(item.id)}
            />

            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="w-full py-1.5 text-xs font-medium opacity-55 hover:opacity-100 transition"
            >
              Skip and start at Learner
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
