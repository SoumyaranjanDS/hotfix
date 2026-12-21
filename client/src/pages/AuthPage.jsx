import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Bell,
  Check,
  Code2,
  Cpu,
  Flame,
  Layers,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import { AnimatedList } from '../components/common/AnimatedList';
import { Carousel } from '../components/common/Carousel';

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

const DEMO_OPTIONS = [
  { id: 'a', label: '"32"', correct: true },
  { id: 'b', label: '5', correct: false },
  { id: 'c', label: 'NaN', correct: false },
];

const FLOW_ITEMS = [
  {
    icon: <Layers className="w-4 h-4 text-emerald-300" />,
    title: '1. Pick Your Track & Rank',
    description: 'Start at Learner or jump in via placement across 8 MERN+ tracks.',
    meta: 'Step 1',
  },
  {
    icon: <Zap className="w-4 h-4 text-amber-300" />,
    title: '2. Scroll & Solve in 20s',
    description: 'Reels-style vertical feed with 19 hands-on coding formats.',
    meta: 'Step 2',
  },
  {
    icon: <Flame className="w-4 h-4 text-rose-300" />,
    title: '3. Build Combos & Streaks',
    description: 'Wrong picks shake without spoiling — retry until it clicks.',
    meta: 'Step 3',
  },
  {
    icon: <Trophy className="w-4 h-4 text-sky-300" />,
    title: '4. Clear the Boss Gate',
    description: 'Multi-step real-world tickets unlock your next engineering rank.',
    meta: '2.5x XP',
  },
];

const RANK_CARDS = [
  {
    icon: <Sparkles className="w-4 h-4 text-emerald-300" />,
    title: 'Learner',
    description: 'JS syntax, types, loops, arrays, objects, JSON, DOM, HTML/CSS & React basics. Gate: Trace & fix a 10-line script.',
  },
  {
    icon: <Code2 className="w-4 h-4 text-sky-300" />,
    title: 'Intern',
    description: 'Scope, map/filter/reduce, fetch, HTTP codes, Git, .env & reading stack traces. Gate: Fix 3 bugs in one script.',
  },
  {
    icon: <Terminal className="w-4 h-4 text-teal-300" />,
    title: 'Junior Dev',
    description: 'Async/await, React state & effects, Express routes, Mongo CRUD, CORS & hash maps. Gate: Fix a broken feature end-to-end.',
  },
  {
    icon: <Layers className="w-4 h-4 text-amber-300" />,
    title: 'SDE-1',
    description: 'Closures, custom hooks, middleware order, JWT/auth, Mongo indexes, trees/BFS & Docker. Gate: Build from a mini ticket.',
  },
  {
    icon: <ShieldCheck className="w-4 h-4 text-rose-300" />,
    title: 'SDE-2',
    description: 'Race conditions, N+1 queries, XSS/CSRF/injection, graphs/DP, CI/CD & CDNs. Gate: PR review with hidden bugs.',
  },
  {
    icon: <Cpu className="w-4 h-4 text-orange-300" />,
    title: 'Senior',
    description: 'Retries, idempotency, observability, LRU/consistent hashing, K8s, queues & CAP. Gate: Mini system-design scenario.',
  },
  {
    icon: <Trophy className="w-4 h-4 text-yellow-300" />,
    title: 'Staff / Architect',
    description: 'Zero-downtime migrations, strangler-fig, multi-region, cost & platform trade-offs. Gate: Multi-service architecture review.',
  },
];

const STYLE_TIERS = [
  { tier: 'Tier 1 · 1.0x XP', items: ['MCQ', 'Spot the Bug', 'True or Myth', 'Complexity Call', 'Refactor Pick'] },
  { tier: 'Tier 2 · 1.25x XP', items: ['Arrange Code', 'Add Component', 'Read Error', 'Query Builder', 'Word Bank'] },
  { tier: 'Tier 3 · 1.5x XP', items: ['Predict Output', 'Short Answer', 'Command Type', 'Typed Blanks', 'Match Nodes'] },
  { tier: 'Tier 4 · 1.75x XP', items: ['Fix the Bug', 'Edge-Case Hunt', 'Workflow Design'] },
  { tier: 'Tier 5 · 2.5x XP', items: ['Speed Round', 'Boss Gate'] },
];

const TRACKS = ['JS', 'React', 'Node / Express', 'MongoDB', 'DSA', 'Deploy', 'System Design', 'Security'];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error')
    ? 'Sign-in could not be completed. Please try again.'
    : null;

  const [demoPick, setDemoPick] = useState(null);
  const [demoShake, setDemoShake] = useState(false);

  const handleDemoTap = (opt) => {
    setDemoPick(opt.id);
    if (!opt.correct) {
      setDemoShake(true);
      setTimeout(() => setDemoShake(false), 380);
    }
  };

  const scrollToDetails = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] px-4 sm:px-6 safe-top safe-bottom relative overflow-x-hidden">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 pt-3 pb-2 flex justify-center">
        <div className="al-frame w-full max-w-[460px] rounded-2xl px-3.5 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#0B1120] border border-white/15 p-1 flex items-center justify-center">
              <img src="/logo.svg" alt="hotfix" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-base tracking-tight">hotfix</span>
          </div>

          <a
            href={`${API_BASE}/api/auth/oauth/google`}
            className="px-3.5 py-1.5 rounded-xl bg-[#f4f4f5] hover:bg-white text-[#121016] text-xs font-bold flex items-center gap-2 active:scale-95 transition"
          >
            <GoogleIcon />
            <span>Sign in</span>
          </a>
        </div>
      </header>

      <main className="w-full max-w-[460px] mx-auto pt-4 pb-16 space-y-6 relative z-10">
        {error && (
          <div className="al-frame rounded-2xl p-3.5 text-xs font-medium text-rose-300 border border-rose-500/35">
            {error}
          </div>
        )}

        {/* 1. Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="al-frame rounded-[28px] p-3.5 space-y-3"
        >
          <div className="rounded-[18px] overflow-hidden border border-white/10 bg-[#0B0F17]">
            <img
              src="/hotfix-logo.jpg"
              alt="hotfix"
              className="w-full h-28 object-cover object-center"
            />
          </div>

          <div className="al-tile rounded-[18px] p-5 space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-[11px] font-medium text-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>1,150+ Learner fixes live now</span>
            </div>

            <h1 className="text-[26px] sm:text-3xl font-bold tracking-tight leading-[1.15]">
              Reels-style developer practice, built for real muscle memory.
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed text-[#f4f4f5]/70">
              Skip 40-minute tutorials. Scroll bite-sized code bugs, output traces, and architecture tickets in 5 minutes a day — from your first <code className="text-emerald-300">console.log</code> to Staff-level trade-offs.
            </p>

            <div className="pt-1 flex flex-col gap-2">
              <a
                href={`${API_BASE}/api/auth/oauth/google`}
                className="w-full py-3.5 px-5 rounded-[14px] bg-[#f4f4f5] hover:bg-white text-[#121016] font-bold text-sm flex items-center justify-between shadow-[0_12px_28px_-10px_rgba(255,255,255,0.45)] active:scale-[0.985] transition"
              >
                <span className="flex items-center gap-3">
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </span>
                <ArrowRight className="w-4 h-4 opacity-70" />
              </a>

              <button
                type="button"
                onClick={scrollToDetails}
                className="w-full py-2.5 px-4 rounded-[14px] bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#f4f4f5]/80 flex items-center justify-center gap-1.5 transition"
              >
                <span>See how Hotfix works</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              ['1,150+', 'Fixes'],
              ['19', 'Styles'],
              ['7', 'Ranks'],
              ['8', 'Tracks'],
            ].map(([val, lbl]) => (
              <div key={lbl} className="al-tile rounded-[14px] py-2.5 px-2 text-center">
                <div className="text-sm font-bold font-mono text-emerald-300">{val}</div>
                <div className="text-[10px] text-[#f4f4f5]/55">{lbl}</div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* 2. Interactive Card Demo */}
        <motion.section {...fadeUp} className="al-frame rounded-[26px] p-3.5 space-y-2.5">
          <div className="px-1.5 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight">Try a real card right here</h2>
            <span className="text-[11px] font-mono text-emerald-300">Interactive demo</span>
          </div>

          <div className={`al-tile rounded-[18px] p-4 space-y-3 ${demoShake ? 'animate-shake' : ''}`}>
            <div className="rounded-[12px] bg-[#141418] p-3.5 ring-1 ring-white/10 font-mono text-xs leading-relaxed">
              <div className="flex items-center justify-between text-[10px] text-white/40 mb-1.5">
                <span>snippet.js · JS Learner</span>
                <span>Predict Output</span>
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
                    className={`py-2.5 rounded-[12px] font-mono text-xs font-bold transition border ${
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

            {demoPick === 'a' ? (
              <div className="rounded-[12px] bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>&quot;3&quot; + 2 concatenates to &quot;32&quot;!</span>
                </span>
                <span className="font-mono font-bold">+15 XP</span>
              </div>
            ) : (
              <p className="text-[11px] text-[#f4f4f5]/50 px-1">
                Notice how wrong picks shake without spoiling the answer — just like the live feed.
              </p>
            )}
          </div>
        </motion.section>

        {/* 3. How It Works (React Bits AnimatedList) */}
        <motion.section id="how-it-works" {...fadeUp} className="space-y-2.5">
          <div className="px-2 flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight">How the flow works</h2>
            <span className="text-[11px] text-[#f4f4f5]/50">4-step loop</span>
          </div>
          <AnimatedList
            items={FLOW_ITEMS}
            frame={true}
            width="100%"
            maxHeight={420}
            radius={14}
            gap={8}
            animation="pop"
            theme="dark"
            displayScrollbar={false}
            showGradients={false}
            selectOnHover={true}
          />
        </motion.section>

        {/* 4. 7 Ranks Progression (React Bits Carousel) */}
        <motion.section {...fadeUp} className="space-y-2.5">
          <div className="px-2 flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight">7 Engineering Ranks</h2>
            <span className="text-[11px] text-[#f4f4f5]/50">Swipe cards →</span>
          </div>
          <div className="flex justify-center">
            <Carousel
              items={RANK_CARDS}
              baseWidth={430}
              aspectRatio={1.55}
              effect="tilt"
              indicator="dots"
              frame={true}
              arrows={false}
              loop={false}
              autoplay={false}
              theme="dark"
            />
          </div>
        </motion.section>

        {/* 5. 19 Universal Styles & 8 Tracks */}
        <motion.section {...fadeUp} className="al-frame rounded-[26px] p-3.5 space-y-3">
          <div className="px-1 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight">19 Styles · Scaled XP</h2>
            <span className="text-[11px] text-[#f4f4f5]/50">Harder style = more XP</span>
          </div>

          <div className="space-y-2">
            {STYLE_TIERS.map((group) => (
              <div key={group.tier} className="al-tile rounded-[14px] p-3 space-y-2">
                <div className="text-[11px] font-mono font-semibold text-emerald-300">{group.tier}</div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((name) => (
                    <span
                      key={name}
                      className="px-2 py-0.5 rounded-md bg-white/8 text-[11px] text-[#f4f4f5]/85"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="al-tile rounded-[14px] p-3 space-y-2">
            <div className="text-[11px] font-mono font-semibold text-sky-300">8 MERN+ Tracks (Independent Levels)</div>
            <div className="flex flex-wrap gap-1.5">
              {TRACKS.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-lg bg-white/8 border border-white/10 text-xs font-medium text-[#f4f4f5]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </motion.section>

        {/* 6. Full PWA Features */}
        <motion.section {...fadeUp} className="al-frame rounded-[26px] p-3.5 space-y-2.5">
          <div className="px-1">
            <h2 className="text-sm font-bold tracking-tight">Installable PWA</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="al-tile rounded-[14px] p-3.5 space-y-1.5">
              <Smartphone className="w-4 h-4 text-emerald-300" />
              <div className="text-xs font-bold">Offline App Shell</div>
              <p className="text-[11px] text-[#f4f4f5]/60 leading-relaxed">
                Install on Android, iOS, or Desktop for instant full-screen launch.
              </p>
            </div>
            <div className="al-tile rounded-[14px] p-3.5 space-y-1.5">
              <Bell className="w-4 h-4 text-sky-300" />
              <div className="text-xs font-bold">Streak Reminders</div>
              <p className="text-[11px] text-[#f4f4f5]/60 leading-relaxed">
                Optional Web Push alerts &amp; spaced-repetition review scheduling.
              </p>
            </div>
          </div>
        </motion.section>

        {/* 7. Final Sign-In CTA */}
        <motion.section {...fadeUp} className="al-frame rounded-[26px] p-4 space-y-3 text-center">
          <h2 className="text-lg font-bold tracking-tight">Ready to patch your first bug?</h2>
          <p className="text-xs text-[#f4f4f5]/65">
            Sign in with Google to pick your username, avatar, and starting level.
          </p>
          <a
            href={`${API_BASE}/api/auth/oauth/google`}
            className="w-full py-3.5 px-5 rounded-[14px] bg-[#f4f4f5] hover:bg-white text-[#121016] font-bold text-sm flex items-center justify-center gap-3 shadow-[0_12px_28px_-10px_rgba(255,255,255,0.45)] active:scale-[0.985] transition"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </a>
        </motion.section>

        <footer className="text-center text-[11px] text-[#f4f4f5]/40 pt-2">
          hotfix · level-wise developer practice
        </footer>
      </main>
    </div>
  );
}
