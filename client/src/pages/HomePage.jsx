import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { apiFetch } from '../api/client';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { HotfixLogoAnimation } from '../components/common/HotfixLogoAnimation';
import { useAuth } from '../context/AuthContext';
import { LEVEL_METADATA, TRACK_METADATA } from '../lib/curriculum';

const EASE_EXPO = [0.22, 1, 0.36, 1];

function LiveTriageGraphic({ onStart }) {
  const [fixed, setFixed] = useState(false);

  useEffect(() => {
    const loop = setInterval(() => {
      setFixed((prev) => !prev);
    }, 2600);
    return () => clearInterval(loop);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.65, ease: EASE_EXPO }}
      onClick={onStart}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onStart();
      }}
      className="cursor-pointer group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0F1A]/85 p-5 transition-colors hover:border-[#60A5FA]/40"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400/75" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/75" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
          <span className="ml-2 text-[11px] font-mono text-[#f4f4f5]/45">auth.js</span>
        </div>
        <motion.span
          key={fixed ? 'fixed' : 'bug'}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-[11px] font-mono ${fixed ? 'text-emerald-400' : 'text-rose-400'}`}
        >
          {fixed ? '+15 XP · PATCHED' : 'BUG ON LINE 02'}
        </motion.span>
      </div>

      <div className="font-mono text-[13px] leading-7 space-y-0.5 select-none">
        <div className="flex gap-4 text-[#f4f4f5]/45">
          <span className="w-5 text-right opacity-40">01</span>
          <span>async function verify(req) {'{'}</span>
        </div>

        <motion.div
          animate={{
            backgroundColor: fixed ? 'rgba(52, 211, 153, 0.12)' : 'rgba(244, 63, 94, 0.12)',
          }}
          transition={{ duration: 0.4 }}
          className="flex gap-4 rounded-md px-1 -mx-1"
        >
          <span className="w-5 text-right text-[#f4f4f5]/40">02</span>
          <span className="text-[#f4f4f5]">
            const user ={' '}
            <motion.span
              animate={{ color: fixed ? '#34d399' : '#fb7185' }}
              className="font-semibold"
            >
              {fixed ? 'await findUser(req.id);' : 'findUser(req.id);'}
            </motion.span>
          </span>
        </motion.div>

        <div className="flex gap-4 text-[#f4f4f5]/45">
          <span className="w-5 text-right opacity-40">03</span>
          <span>return user.role === 'admin';</span>
        </div>
        <div className="flex gap-4 text-[#f4f4f5]/45">
          <span className="w-5 text-right opacity-40">04</span>
          <span>{'}'}</span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between text-xs">
        <span className="text-[#f4f4f5]/50">Tap to jump into live tickets</span>
        <span className="font-mono text-[#7BA0FF] group-hover:translate-x-1 transition-transform">
          Try a fix →
        </span>
      </div>
    </motion.div>
  );
}

function KineticScrollBand() {
  const bandRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const xLeft = useTransform(smooth, [0, 1], ['0%', '-28%']);
  const xRight = useTransform(smooth, [0, 1], ['-24%', '4%']);

  return (
    <section
      ref={bandRef}
      aria-hidden="true"
      className="relative w-screen left-1/2 -translate-x-1/2 overflow-hidden py-8 border-y border-white/10 select-none"
    >
      <motion.div
        style={{ x: xLeft }}
        className="flex items-center gap-8 whitespace-nowrap font-display text-[clamp(2.2rem,6vw,4.5rem)] font-bold tracking-[-0.04em] leading-none"
      >
        <span className="text-[#F5F0DE]">DEBUG FASTER</span>
        <span className="text-transparent [-webkit-text-stroke:1px_rgba(245,240,222,0.32)]">
          SHIP CLEANER
        </span>
        <span className="text-[#60A5FA]">THINK IN SYSTEMS</span>
        <span className="text-transparent [-webkit-text-stroke:1px_rgba(245,240,222,0.32)]">
          DEBUG FASTER
        </span>
        <span className="text-[#F5F0DE]">SHIP CLEANER</span>
      </motion.div>

      <motion.div
        style={{ x: xRight }}
        className="mt-3 flex items-center gap-8 whitespace-nowrap font-display text-[clamp(2.2rem,6vw,4.5rem)] font-bold tracking-[-0.04em] leading-none"
      >
        <span className="text-transparent [-webkit-text-stroke:1px_rgba(245,240,222,0.28)]">
          30-SECOND REELS
        </span>
        <span className="text-[#F5F0DE]/90">8 ENGINEERING STACKS</span>
        <span className="text-transparent [-webkit-text-stroke:1px_rgba(96,165,250,0.45)]">
          7 CAREER TIERS
        </span>
        <span className="text-[#F5F0DE]/90">ZERO FLUFF</span>
        <span className="text-transparent [-webkit-text-stroke:1px_rgba(245,240,222,0.28)]">
          30-SECOND REELS
        </span>
      </motion.div>
    </section>
  );
}

const WORKFLOW_BEATS = [
  {
    num: '01',
    title: 'Spot the real failure',
    detail: 'Every reel drops you into a tight production snippet — stale closures, race conditions, N+1 queries, or misconfigured headers.',
    tag: 'CONTEXT · 5s',
    code: [
      { ln: '01', text: 'useEffect(() => {', tone: 'muted' },
      { ln: '02', text: '  const id = setInterval(() => setCount(count + 1), 1000);', tone: 'bug' },
      { ln: '03', text: '  return () => clearInterval(id);', tone: 'muted' },
      { ln: '04', text: '}, []);', tone: 'muted' },
    ],
  },
  {
    num: '02',
    title: 'Patch without guesswork',
    detail: 'Pick, reorder, predict output, or tap the broken line directly. Instant feedback explains the exact runtime behavior.',
    tag: 'PATCH · 15s',
    code: [
      { ln: '01', text: 'useEffect(() => {', tone: 'muted' },
      { ln: '02', text: '  const id = setInterval(() => setCount((c) => c + 1), 1000);', tone: 'fix' },
      { ln: '03', text: '  return () => clearInterval(id);', tone: 'muted' },
      { ln: '04', text: '}, []);', tone: 'muted' },
    ],
  },
  {
    num: '03',
    title: 'Compound across 7 tiers',
    detail: 'Clear 45% of a tier to qualify for promotion from Learner all the way to Staff / Architect while climbing the live leaderboard.',
    tag: 'GROWTH · +25 XP',
    code: [
      { ln: '01', text: 'track:   "React"', tone: 'muted' },
      { ln: '02', text: 'tier:    "Junior Dev → SDE-1"', tone: 'fix' },
      { ln: '03', text: 'cutoff:  "45% verified"', tone: 'muted' },
      { ln: '04', text: 'streak:  "active · +25 XP"', tone: 'accent' },
    ],
  },
];

function WorkflowScrollStage({ onLaunch }) {
  const [activeBeat, setActiveBeat] = useState(0);
  const current = WORKFLOW_BEATS[activeBeat];

  return (
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#7BA0FF]">
            03 · The Loop
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F5F0DE] leading-[1.05]">
            Built for how engineers actually learn.
          </h2>
        </div>
        <span className="text-xs font-mono text-[#F5F0DE]/45">
          Tap a stage to inspect
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-6 divide-y divide-white/10 border-y border-white/10">
          {WORKFLOW_BEATS.map((beat, idx) => {
            const active = idx === activeBeat;
            return (
              <button
                key={beat.num}
                type="button"
                onClick={() => setActiveBeat(idx)}
                className="w-full text-left py-5 group flex items-start gap-4 transition-colors"
              >
                <span
                  className={`font-mono text-xs pt-1.5 transition-colors ${
                    active ? 'text-[#60A5FA]' : 'text-[#F5F0DE]/30 group-hover:text-[#F5F0DE]/60'
                  }`}
                >
                  {beat.num}
                </span>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`font-display text-xl font-semibold tracking-tight transition-colors ${
                        active ? 'text-[#F5F0DE]' : 'text-[#F5F0DE]/55 group-hover:text-[#F5F0DE]/85'
                      }`}
                    >
                      {beat.title}
                    </h3>
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-all ${
                        active ? 'bg-[#60A5FA] scale-100' : 'bg-white/15 scale-75'
                      }`}
                    />
                  </div>
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: EASE_EXPO }}
                        className="text-sm text-[#F5F0DE]/65 leading-relaxed overflow-hidden"
                      >
                        {beat.detail}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </button>
            );
          })}
        </div>

        <div className="md:col-span-6">
          <div className="rounded-2xl border border-white/10 bg-[#0A0F1A]/90 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7BA0FF]">
                {current.tag}
              </span>
              <span className="font-mono text-[11px] text-[#F5F0DE]/40">
                stage {current.num}/03
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.num}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_EXPO }}
                className="font-mono text-[12.5px] sm:text-[13px] leading-7 space-y-1 overflow-x-auto no-scrollbar"
              >
                {current.code.map((line) => (
                  <div
                    key={line.ln}
                    className={`flex gap-3 px-2 py-0.5 rounded-md ${
                      line.tone === 'bug'
                        ? 'bg-rose-500/12 text-rose-300'
                        : line.tone === 'fix'
                          ? 'bg-emerald-500/12 text-emerald-300'
                          : line.tone === 'accent'
                            ? 'bg-[#1F4FFF]/15 text-[#7BA0FF]'
                            : 'text-[#F5F0DE]/60'
                    }`}
                  >
                    <span className="w-5 shrink-0 text-right opacity-40">{line.ln}</span>
                    <span className="whitespace-pre">{line.text}</span>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="pt-2 flex items-center justify-between border-t border-white/8">
              <span className="text-xs text-[#F5F0DE]/45">Interactive feed ready</span>
              <button
                type="button"
                onClick={onLaunch}
                className="font-mono text-xs font-semibold text-[#7BA0FF] hover:text-white transition"
              >
                Open feed →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [xpInfo, setXpInfo] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const [expandedSlug, setExpandedSlug] = useState('js');
  const [selectedLevelKey, setSelectedLevelKey] = useState('learner');

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    if (!user || user.role === 'admin') return;
    apiFetch('/api/progress/overview')
      .then((res) => {
        const list = res.categories || [];
        setCategories(list);
        setXpInfo(res.xpInfo || null);
        setUserRank(res.userRank || null);
        if (list.length > 0) {
          setExpandedSlug(list[0].slug);
          setSelectedLevelKey(list[0].currentLevelKey || 'learner');
        }
      })
      .catch(() => {});
  }, [user]);

  if (!authLoading && user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const displayTracks = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((c) => {
        const meta = TRACK_METADATA.find((t) => t.slug === c.slug);
        return { ...c, short: meta?.short || c.name };
      });
    }
    return TRACK_METADATA.map((t) => ({
      ...t,
      categoryXp: 0,
      currentLevelKey: 'learner',
      levels: LEVEL_METADATA.map((l) => ({
        ...l,
        solvedCount: 0,
        questionCount: 0,
        solvedPct: 0,
        isCurrent: l.key === 'learner',
      })),
    }));
  }, [categories]);

  const xpLevel = xpInfo?.xpLevel ?? user?.gamification?.xpLevel ?? 1;
  const xpPct = xpInfo?.progressPct ?? user?.gamification?.progressPct ?? 0;

  return (
    <div className="min-h-dvh w-full text-[#F5F0DE] relative overflow-x-hidden pb-36">
      {/* Top scroll-progress hairline */}
      <motion.div
        style={{ scaleX: scrollScaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#1F4FFF] via-[#60A5FA] to-[#34d399] z-50 pointer-events-none"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 safe-top space-y-20">
        <div className="relative z-30 max-w-[440px] mx-auto">
          <HotfixCardNav maxWidth={440} />
        </div>

        {/* SECTION 1: Kinetic Logo & Bold Editorial Hero */}
        <section className="max-w-[440px] mx-auto space-y-6">
          <HotfixLogoAnimation />

          <div className="space-y-4">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.65, ease: EASE_EXPO }}
                className="font-display text-[34px] sm:text-[40px] font-bold tracking-[-0.035em] leading-[1.06] text-[#f4f4f5]"
              >
                {user
                  ? 'Train like you ship.'
                  : 'Fix real bugs. Level up fast.'}
              </motion.h1>
            </div>

            {user ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: EASE_EXPO }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between text-sm text-[#f4f4f5]/75">
                  <span className="font-medium">
                    @{user.username} · <span className="font-mono text-[#7BA0FF]">Lv.{xpLevel}</span>
                  </span>
                  <span className="font-mono text-xs">
                    {user.gamification?.currentStreak ?? 0}d streak ·{' '}
                    {user.gamification?.totalXp ?? 0} XP
                  </span>
                </div>

                <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, xpPct)}%` }}
                    transition={{ duration: 0.8, delay: 0.2, ease: EASE_EXPO }}
                    className="h-full bg-gradient-to-r from-[#1F4FFF] to-[#60A5FA]"
                  />
                </div>
              </motion.div>
            ) : (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: EASE_EXPO }}
                className="text-sm text-[#f4f4f5]/65 leading-relaxed"
              >
                Interactive 30-second code challenges across 8 engineering stacks.
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: EASE_EXPO }}
              className="flex items-center gap-3 pt-1"
            >
              <Link
                to={user ? '/feed' : '/auth'}
                className="flex-1 py-3.5 px-5 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm text-center shadow-[0_10px_28px_-8px_rgba(31,79,255,0.65)] active:scale-[0.99] transition"
              >
                {user ? 'Start Practice →' : 'Sign in to Start →'}
              </Link>
              <Link
                to={user ? '/leaderboard' : '/tracks'}
                className="py-3.5 px-4 rounded-xl border border-white/15 hover:border-white/30 text-[#f4f4f5] text-sm font-medium transition"
              >
                {user ? (userRank ? `#${userRank.rank}` : 'Ranks') : 'Tracks'}
              </Link>
            </motion.div>
          </div>
        </section>

        {/* SECTION 2: Motion Graphic — Live Code Triage */}
        <section className="max-w-[440px] mx-auto space-y-3">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7BA0FF]">
            01 · Live Triage
          </p>
          <LiveTriageGraphic onStart={() => navigate(user ? '/feed' : '/auth')} />
        </section>

        {/* FULL-BLEED KINETIC SCROLL MARQUEE */}
        <KineticScrollBand />

        {/* SECTION 3: Editorial Stack Index (Scroll-Revealed Hairline Rows) */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#7BA0FF]">
                02 · Engineering Stacks
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F5F0DE] leading-[1.05]">
                Eight tracks. Zero filler.
              </h2>
            </div>
            <Link
              to="/tracks"
              className="text-xs font-mono text-[#F5F0DE]/60 hover:text-white transition self-start sm:self-end"
            >
              Explore full syllabus ↗
            </Link>
          </div>

          <div className="divide-y divide-white/10 border-y border-white/10">
            {displayTracks.map((cat, idx) => {
              const isOpen = expandedSlug === cat.slug;
              const activeLevel =
                (cat.levels || []).find((l) => l.key === selectedLevelKey) ||
                cat.levels?.[0];
              const levelPct = activeLevel?.solvedPct ?? 0;
              const cutoffBar = Math.min(100, Math.round((levelPct / 45) * 100));
              const levelHasQuestions = !user || (activeLevel?.questionCount ?? 0) > 0;

              return (
                <motion.div
                  key={cat.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.2), ease: EASE_EXPO }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isOpen) {
                        setExpandedSlug(null);
                      } else {
                        setExpandedSlug(cat.slug);
                        if (cat.currentLevelKey) setSelectedLevelKey(cat.currentLevelKey);
                      }
                    }}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left group"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span className="font-mono text-xs text-[#F5F0DE]/35 group-hover:text-[#7BA0FF] transition-colors">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3
                          className={`font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] transition-colors truncate ${
                            isOpen ? 'text-[#F5F0DE]' : 'text-[#F5F0DE]/75 group-hover:text-[#F5F0DE]'
                          }`}
                        >
                          {cat.name}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline font-mono text-xs text-[#F5F0DE]/45">
                        {user ? `${cat.categoryXp ?? 0} XP` : cat.short}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.25, ease: EASE_EXPO }}
                        className="font-mono text-lg text-[#7BA0FF]"
                      >
                        +
                      </motion.span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: EASE_EXPO }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 pl-8 sm:pl-11 space-y-5">
                          <p className="text-sm text-[#F5F0DE]/65 max-w-xl leading-relaxed">
                            {cat.description}
                          </p>

                          {/* 7-Tier Level Selector */}
                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                            {(cat.levels || []).map((lvl, lIdx) => {
                              const isSel = lvl.key === activeLevel?.key;
                              return (
                                <button
                                  key={lvl.key}
                                  type="button"
                                  onClick={() => setSelectedLevelKey(lvl.key)}
                                  className={`relative px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-colors ${
                                    isSel
                                      ? 'text-white font-semibold'
                                      : 'text-[#F5F0DE]/45 hover:text-[#F5F0DE]/85'
                                  }`}
                                >
                                  {isSel && (
                                    <motion.span
                                      layoutId={`track-lvl-${cat.slug}`}
                                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                                      className="absolute inset-0 rounded-lg bg-[#1F4FFF]/25 border border-[#60A5FA]/40"
                                    />
                                  )}
                                  <span className="relative z-10">
                                    {String(lIdx + 1).padStart(2, '0')} {lvl.name}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {activeLevel && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/8">
                              <div className="space-y-1.5 max-w-md">
                                <div className="flex items-center gap-3">
                                  <span className="font-mono text-xs text-[#7BA0FF]">
                                    {activeLevel.name}
                                  </span>
                                  {user && (
                                    <span className="font-mono text-[11px] text-[#F5F0DE]/45">
                                      {activeLevel.solvedCount ?? 0}/{activeLevel.questionCount ?? 0} solved ({levelPct}% · 45% cutoff)
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#F5F0DE]/55 leading-relaxed">
                                  {activeLevel.description}
                                </p>
                                {user && (
                                  <div className="h-1 w-48 bg-white/10 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full transition-all duration-500 ${
                                        activeLevel.meetsCutoff ? 'bg-emerald-400' : 'bg-[#60A5FA]'
                                      }`}
                                      style={{ width: `${levelPct > 0 ? Math.max(4, cutoffBar) : 0}%` }}
                                    />
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                disabled={!levelHasQuestions}
                                onClick={() =>
                                  navigate(
                                    user
                                      ? `/feed?category=${cat.slug}&level=${activeLevel.key}`
                                      : '/auth'
                                  )
                                }
                                className={`shrink-0 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold transition ${
                                  levelHasQuestions
                                    ? 'bg-white text-[#06090F] hover:bg-[#7BA0FF] hover:text-white'
                                    : 'bg-white/5 text-[#F5F0DE]/30 cursor-not-allowed'
                                }`}
                              >
                                {levelHasQuestions ? 'Launch Feed →' : 'Coming Soon'}
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: Interactive 3-Beat Workflow */}
        <WorkflowScrollStage onLaunch={() => navigate(user ? '/feed' : '/auth')} />

        {/* SECTION 5: Agency Closing CTA */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE_EXPO }}
          className="pt-12 border-t border-white/10 space-y-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-lg">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#7BA0FF]">
                Ready to ship
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.04em] leading-[1.02] text-[#F5F0DE]">
                Stop scrolling tutorials. Fix real code.
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to={user ? '/feed' : '/auth'}
                className="px-6 py-3.5 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm shadow-[0_12px_32px_-8px_rgba(31,79,255,0.65)] active:scale-[0.98] transition"
              >
                {user ? 'Open Practice Feed →' : 'Create Free Account →'}
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/8 text-xs font-mono text-[#F5F0DE]/45">
            <span>8 STACKS · 7 TIERS · PWA READY</span>
            <div className="flex items-center gap-6">
              <Link to="/tracks" className="hover:text-[#F5F0DE] transition">
                Tracks
              </Link>
              <Link to={user ? '/leaderboard' : '/auth'} className="hover:text-[#F5F0DE] transition">
                Leaderboard
              </Link>
              <Link to={user ? '/profile' : '/auth'} className="hover:text-[#F5F0DE] transition">
                Profile
              </Link>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
