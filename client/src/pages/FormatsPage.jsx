import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { useAuth } from '../context/AuthContext';

const EASE = [0.22, 1, 0.36, 1];

export function FormatsPage() {
  const { user } = useAuth();
  const [spotPicked, setSpotPicked] = useState(null);
  const [outputInput, setOutputInput] = useState('');
  const [outputChecked, setOutputChecked] = useState(null);
  const [multiPicked, setMultiPicked] = useState([]);

  const toggleMulti = (id) => {
    setMultiPicked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-dvh w-full text-[#F3EEE3] px-5 safe-top pb-32 relative overflow-x-hidden">
      <div className="max-w-4xl mx-auto space-y-16 relative z-10">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={896} />
        </div>

        <header className="space-y-4 pt-4">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06]"
          >
            Interactive Formats
          </motion.h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Format 1: Spot the Bug */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: EASE }}
            className="rounded-2xl border border-white/10 bg-[#0A0F1A]/80 p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Spot the Bug</h2>
              <span className="font-mono text-xs text-[#7BA0FF]">Tap faulty line</span>
            </div>

            <div className="font-mono text-[13px] leading-7 space-y-1">
              {[
                'const prices = [10, 20, 5];',
                'let total = 0;',
                'for (let i = 0; i <= prices.length; i++) {',
                '  total += prices[i];',
                '}',
              ].map((line, idx) => {
                const active = spotPicked === idx;
                const isBug = idx === 2;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSpotPicked(idx)}
                    className={`w-full text-left flex gap-3 px-2 py-0.5 rounded-md transition ${
                      active
                        ? isBug
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                        : 'hover:bg-white/6 text-[#F3EEE3]/80'
                    }`}
                  >
                    <span className="opacity-35 w-4">{idx + 1}</span>
                    <span className="truncate">{line}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Format 2: Predict Output */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
            className="rounded-2xl border border-white/10 bg-[#0A0F1A]/80 p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Predict Output</h2>
              <span className="font-mono text-xs text-[#7BA0FF]">Type exact result</span>
            </div>

            <pre className="font-mono text-[13px] leading-7 text-[#F3EEE3]/85">
              {`const qty = "3";\nconsole.log(qty + 2);`}
            </pre>

            <div className="flex gap-2">
              <input
                type="text"
                value={outputInput}
                onChange={(e) => {
                  setOutputInput(e.target.value);
                  setOutputChecked(null);
                }}
                placeholder="Type output..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-black/40 border border-white/12 font-mono text-sm focus:outline-none focus:border-[#60A5FA]"
              />
              <button
                type="button"
                onClick={() =>
                  setOutputChecked(outputInput.trim().replace(/['"]/g, '') === '32')
                }
                className="px-4 py-2 rounded-xl bg-[#1F4FFF] text-white text-sm font-medium hover:bg-[#325EFF] transition"
              >
                Run
              </button>
            </div>
            {outputChecked !== null && (
              <p
                className={`text-xs font-mono ${
                  outputChecked ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {outputChecked ? 'Correct — "32"' : 'Try again'}
              </p>
            )}
          </motion.div>

          {/* Format 3: Multi-Select */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
            className="rounded-2xl border border-white/10 bg-[#0A0F1A]/80 p-6 space-y-4 md:col-span-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Non-Mutating Array Methods</h2>
              <span className="font-mono text-xs text-[#7BA0FF]">Multi-Select</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'a', label: 'arr.map((x) => x * 2)', ok: true },
                { id: 'b', label: 'arr.sort((a, b) => a - b)', ok: false },
                { id: 'c', label: 'arr.filter((x) => x > 0)', ok: true },
                { id: 'd', label: 'arr.reverse()', ok: false },
              ].map((opt) => {
                const picked = multiPicked.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleMulti(opt.id)}
                    className={`px-4 py-3 rounded-xl border text-left font-mono text-sm transition ${
                      picked
                        ? opt.ok
                          ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                          : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25 text-[#F3EEE3]/85'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>

        <div className="flex justify-end">
          <Link
            to={user ? '/feed' : '/auth'}
            className="px-6 py-3.5 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white text-sm font-semibold transition"
          >
            {user ? 'Open Live Feed →' : 'Sign in to Practice →'}
          </Link>
        </div>
      </div>
    </div>
  );
}
