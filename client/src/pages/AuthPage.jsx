import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Flame, Layers, ShieldCheck, Sparkles, Terminal, Zap } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || '';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const SLIDES = [
  { id: 'play', label: 'Try a fix' },
  { id: 'styles', label: '19 styles' },
  { id: 'ranks', label: '7 ranks' },
];

const DEMO_OPTIONS = [
  { id: 'a', label: '"32"', correct: true },
  { id: 'b', label: '5', correct: false },
  { id: 'c', label: 'NaN', correct: false },
];

const STYLE_PILLS = [
  { icon: Terminal, name: 'Predict Output', tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25' },
  { icon: Zap, name: 'Spot Bug', tone: 'text-amber-300 bg-amber-500/15 border-amber-400/25' },
  { icon: Layers, name: 'Match Nodes', tone: 'text-sky-300 bg-sky-500/15 border-sky-400/25' },
  { icon: ShieldCheck, name: 'Boss Gate', tone: 'text-rose-300 bg-rose-500/15 border-rose-400/25' },
  { icon: Sparkles, name: 'Fix Line', tone: 'text-teal-300 bg-teal-500/15 border-teal-400/25' },
  { icon: Flame, name: 'True or Myth', tone: 'text-orange-300 bg-orange-500/15 border-orange-400/25' },
];

const RANKS = ['Learner', 'Intern', 'Junior', 'SDE-1', 'SDE-2', 'Senior', 'Staff'];
const TRACKS = ['JS', 'React', 'Node', 'MongoDB', 'DSA', 'Deploy', 'System Design', 'Security'];

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error')
    ? 'Sign-in could not be completed. Please try again.'
    : null;

  const [slide, setSlide] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [demoPick, setDemoPick] = useState(null);
  const [demoShake, setDemoShake] = useState(false);

  useEffect(() => {
    if (!autoCycle) return;
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % SLIDES.length);
    }, 5200);
    return () => clearInterval(id);
  }, [autoCycle]);

  const handleDemoTap = (opt) => {
    setAutoCycle(false);
    setDemoPick(opt.id);
    if (!opt.correct) {
      setDemoShake(true);
      setTimeout(() => setDemoShake(false), 380);
    }
  };

  const demoSolved = demoPick === 'a';

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] flex flex-col items-center justify-between px-4 sm:px-6 py-4 safe-top safe-bottom relative overflow-hidden">
      {/* Top Brand Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[430px] flex items-center justify-between pt-2 z-10"
      >
        <div className="al-frame rounded-2xl px-3.5 py-2 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#0B1120] border border-white/15 p-1 flex items-center justify-center">
            <img src="/logo.svg" alt="hotfix" className="w-full h-full object-contain" />
          </div>
          <span className="font-bold text-base tracking-tight">hotfix</span>
        </div>

        <div className="al-frame rounded-full px-3 py-1.5 flex items-center gap-2 text-[11px] font-medium text-[#f4f4f5]/80">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>1,150+ fixes live</span>
        </div>
      </motion.header>

      {/* Main Interactive Flow */}
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[430px] my-auto py-4 z-10"
      >
        <div className="al-frame rounded-[28px] p-3 space-y-3">
          {/* Hero Title Block */}
          <div className="al-tile rounded-[18px] p-5 space-y-2">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight leading-[1.15]">
              Scroll. Tap. Patch.
              <span className="block text-emerald-300/95">Level up in 5 min/day.</span>
            </h1>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#f4f4f5]/65">
              Reels-style developer practice across MERN, DSA, Deploy, and System Design — built for phone-first muscle memory.
            </p>
          </div>

          {/* Interactive 3-Slide Preview */}
          <div className="al-tile rounded-[18px] p-4 space-y-3 overflow-hidden">
            {/* Slide Switcher Pills */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setAutoCycle(false);
                      setSlide(idx);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                      slide === idx
                        ? 'bg-[#f4f4f5] text-[#121016]'
                        : 'bg-white/5 text-[#f4f4f5]/55 hover:text-[#f4f4f5]/85'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-[#f4f4f5]/40">
                {slide + 1}/{SLIDES.length}
              </span>
            </div>

            {/* Animated Slide Body */}
            <div className="min-h-[168px] flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {slide === 0 && (
                  <motion.div
                    key="play"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                    className={`space-y-2.5 ${demoShake ? 'animate-shake' : ''}`}
                  >
                    <div className="rounded-[12px] bg-[#141418] p-3 ring-1 ring-white/10 font-mono text-xs leading-relaxed">
                      <div className="flex items-center justify-between text-[10px] text-white/40 mb-1.5">
                        <span>preview.js</span>
                        <span>What logs?</span>
                      </div>
                      <code className="text-white/95">
                        {`const qty = "3";\nconsole.log(qty + 2);`}
                      </code>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {DEMO_OPTIONS.map((opt) => {
                        const isPicked = demoPick === opt.id;
                        const isRight = isPicked && opt.correct;
                        const isWrong = isPicked && !opt.correct;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleDemoTap(opt)}
                            className={`py-2 rounded-[11px] font-mono text-xs font-bold transition border ${
                              isRight
                                ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                                : isWrong
                                  ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                                  : 'bg-white/5 border-white/10 text-white/90 hover:bg-white/12'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {demoSolved ? (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between text-[11px] text-emerald-300 font-medium px-1"
                      >
                        <span className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          <span>String + number concatenates to &quot;32&quot;!</span>
                        </span>
                        <span className="font-mono font-bold">+10 XP</span>
                      </motion.div>
                    ) : (
                      <p className="text-[11px] text-[#f4f4f5]/45 px-1">
                        Tap an output above to test the feed feel.
                      </p>
                    )}
                  </motion.div>
                )}

                {slide === 1 && (
                  <motion.div
                    key="styles"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3"
                  >
                    <p className="text-xs text-[#f4f4f5]/70">
                      Not just boring MCQs — every concept is tested with hands-on formats:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {STYLE_PILLS.map(({ icon: Icon, name, tone }) => (
                        <div
                          key={name}
                          className={`rounded-[11px] px-2.5 py-2 border flex items-center gap-2 text-xs font-medium ${tone}`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{name}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {slide === 2 && (
                  <motion.div
                    key="ranks"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#f4f4f5]/60">
                        <span>Progression Path</span>
                        <span className="font-mono text-emerald-300">Boss Gates</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {RANKS.map((r, i) => (
                          <span
                            key={r}
                            className={`px-2 py-1 rounded-lg text-[11px] font-medium border ${
                              i === 0
                                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                                : 'bg-white/5 border-white/10 text-[#f4f4f5]/60'
                            }`}
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] text-[#f4f4f5]/60 block">8 Engineering Tracks</span>
                      <div className="flex flex-wrap gap-1.5">
                        {TRACKS.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md bg-white/8 text-[11px] font-mono text-[#f4f4f5]/80"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {error && (
            <div className="al-tile rounded-[14px] px-4 py-3 text-xs font-medium text-rose-400 border border-rose-500/30">
              {error}
            </div>
          )}

          {/* Primary Google Sign-In CTA */}
          <a
            href={`${API_BASE}/api/auth/oauth/google`}
            className="w-full py-3.5 px-5 rounded-[16px] bg-[#f4f4f5] hover:bg-white text-[#121016] font-bold text-sm flex items-center justify-between shadow-[0_12px_28px_-10px_rgba(255,255,255,0.45)] active:scale-[0.985] transition"
          >
            <span className="flex items-center gap-3">
              <GoogleIcon />
              <span>Continue with Google</span>
            </span>
            <ArrowRight className="w-4 h-4 opacity-70" />
          </a>

          <p className="text-center text-[11px] text-[#f4f4f5]/45 pb-0.5">
            Synced progress · Installable PWA · No spam
          </p>
        </div>
      </motion.main>

      <footer className="w-full max-w-[430px] pb-2 text-center text-[11px] text-[#f4f4f5]/40 z-10">
        hotfix · built for daily shipping
      </footer>
    </div>
  );
}
