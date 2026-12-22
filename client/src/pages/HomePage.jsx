import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { apiFetch } from '../api/client';
import ContextMeter from '../components/common/ContextMeter';
import { DottedGlobe } from '../components/common/DottedGlobe';
import { Footer8 } from '../components/common/Footer8';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { HotfixLogoAnimation } from '../components/common/HotfixLogoAnimation';
import LogoLoop from '../components/common/LogoLoop';
import { useAuth } from '../context/AuthContext';
import { LEVEL_METADATA, TRACK_METADATA } from '../lib/curriculum';

const EASE_EXPO = [0.22, 1, 0.36, 1];

const STACK_LOGOS = [
  { node: <span className="font-mono font-bold text-[#FACC15]">JS</span>, title: 'JavaScript', hoverColor: '#FACC15' },
  { node: <span className="font-mono font-bold text-[#60A5FA]">React</span>, title: 'React', hoverColor: '#60A5FA' },
  { node: <span className="font-mono font-bold text-[#34D399]">Node</span>, title: 'Node & Express', hoverColor: '#34D399' },
  { node: <span className="font-mono font-bold text-[#4ADE80]">Mongo</span>, title: 'MongoDB', hoverColor: '#4ADE80' },
  { node: <span className="font-mono font-bold text-[#A78BFA]">DSA</span>, title: 'DSA', hoverColor: '#A78BFA' },
  { node: <span className="font-mono font-bold text-[#38BDF8]">Deploy</span>, title: 'Deploy', hoverColor: '#38BDF8' },
  { node: <span className="font-mono font-bold text-[#F472B6]">System</span>, title: 'System Design', hoverColor: '#F472B6' },
  { node: <span className="font-mono font-bold text-[#FB7185]">Sec</span>, title: 'Security', hoverColor: '#FB7185' },
];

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
      <div className="flex items-center justify-between mb-3.5">
        <span className="text-[11px] font-mono text-[#f4f4f5]/50">auth.js</span>
        <motion.span
          key={fixed ? 'fixed' : 'bug'}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-[11px] font-mono ${fixed ? 'text-emerald-400' : 'text-rose-400'}`}
        >
          {fixed ? '+15 XP · PATCHED' : 'BUG ON LINE 02'}
        </motion.span>
      </div>

      <div className="font-mono text-[13.5px] sm:text-[14px] leading-7 space-y-0.5 select-none">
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
      className="relative w-screen left-1/2 -translate-x-1/2 overflow-hidden py-7 border-y border-white/10 select-none"
    >
      <motion.div
        style={{ x: xLeft }}
        className="flex items-center gap-8 whitespace-nowrap font-display text-[clamp(2rem,5.5vw,4.25rem)] font-bold tracking-[-0.04em] leading-none"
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
        className="mt-3 flex items-center gap-8 whitespace-nowrap font-display text-[clamp(2rem,5.5vw,4.25rem)] font-bold tracking-[-0.04em] leading-none"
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

function ScrollableTrackCards({ displayTracks, user, navigate, openAuthModal }) {
  const [levelBySlug, setLevelBySlug] = useState({});

  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F5F0DE] leading-[1.05]">
          Eight tracks.
        </h2>
        <Link
          to="/tracks"
          className="text-xs font-mono text-[#F5F0DE]/60 hover:text-white transition"
        >
          Syllabus ↗
        </Link>
      </div>

      <div className="relative w-screen left-1/2 -translate-x-1/2 overflow-x-auto no-scrollbar snap-x snap-mandatory">
        <div className="flex items-stretch gap-4 px-5 sm:px-10 w-max pb-2">
          {displayTracks.map((cat, idx) => {
            const selectedKey = levelBySlug[cat.slug] || cat.currentLevelKey || 'learner';
            const activeLevel =
              (cat.levels || []).find((l) => l.key === selectedKey) || cat.levels?.[0];
            const levelPct = activeLevel?.solvedPct ?? 0;
            const levelHasQuestions = !user || (activeLevel?.questionCount ?? 0) > 0;

            return (
              <div
                key={cat.slug}
                onClick={() => {
                  if (!levelHasQuestions) return;
                  if (user) {
                    navigate(`/feed?category=${cat.slug}&level=${activeLevel?.key || 'learner'}`);
                  } else {
                    openAuthModal();
                  }
                }}
                className="snap-start shrink-0 w-[272px] sm:w-[290px] rounded-2xl border border-white/10 bg-[#0A0F1A]/85 p-5 flex flex-col justify-between cursor-pointer hover:border-[#60A5FA]/45 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#F5F0DE]/45">
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                    <span>{user ? `${cat.categoryXp ?? 0} XP` : cat.short}</span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F5F0DE]">
                      {cat.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#F5F0DE]/60 line-clamp-3">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/8 space-y-3">
                  <div
                    className="flex items-center gap-1 overflow-x-auto no-scrollbar"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {(cat.levels || []).map((lvl, lIdx) => {
                      const isSel = lvl.key === activeLevel?.key;
                      return (
                        <button
                          key={lvl.key}
                          type="button"
                          onClick={() =>
                            setLevelBySlug((prev) => ({ ...prev, [cat.slug]: lvl.key }))
                          }
                          className={`px-2 py-1 rounded-md text-[10px] font-mono whitespace-nowrap transition-colors ${
                            isSel
                              ? 'bg-white text-[#06090F] font-semibold'
                              : 'bg-white/6 text-[#F5F0DE]/55 hover:text-white'
                          }`}
                        >
                          L{lIdx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#F5F0DE]/75 truncate">
                      {activeLevel?.name}
                      {user ? ` · ${levelPct}%` : ''}
                    </span>
                    <span className={levelHasQuestions ? 'text-[#7BA0FF]' : 'text-[#F5F0DE]/35'}>
                      {levelHasQuestions ? 'Open →' : 'Soon'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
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
      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F5F0DE] leading-[1.05]">
        Built for how engineers actually learn.
      </h2>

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
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [publicStats, setPublicStats] = useState(null);
  const [xpInfo, setXpInfo] = useState(null);
  const [userRank, setUserRank] = useState(null);

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    apiFetch('/api/progress/public-stats')
      .then((res) => setPublicStats(res))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user || user.role === 'admin') return;
    apiFetch('/api/progress/overview')
      .then((res) => {
        const list = res.categories || [];
        setCategories(list);
        setXpInfo(res.xpInfo || null);
        setUserRank(res.userRank || null);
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

  const meterPalette = [
    '#60A5FA',
    '#34D399',
    '#FBBF24',
    '#A78BFA',
    '#38BDF8',
    '#F472B6',
    '#FB7185',
    '#4ADE80',
  ];

  const meterItems = useMemo(() => {
    if (publicStats?.categories?.length) {
      return publicStats.categories.map((c, idx) => ({
        label: c.name,
        tokens: c.count,
        color: meterPalette[idx % meterPalette.length],
      }));
    }
    return displayTracks.map((t, idx) => ({
      label: t.name,
      tokens: (t.levels || []).reduce((sum, l) => sum + (l.questionCount || 0), 0),
      color: meterPalette[idx % meterPalette.length],
    }));
  }, [publicStats, displayTracks]);

  const totalQuestionsCount =
    publicStats?.totalQuestions ??
    meterItems.reduce((sum, item) => sum + item.tokens, 0);

  const levelMeterItems = useMemo(() => {
    const levelCountMap = new Map(
      (publicStats?.levels || []).map((l) => [l.key, l.count])
    );
    return LEVEL_METADATA.map((lvl, idx) => ({
      label: lvl.name,
      tokens:
        levelCountMap.get(lvl.key) ??
        displayTracks.reduce((sum, t) => {
          const found = (t.levels || []).find((x) => x.key === lvl.key);
          return sum + (found?.questionCount || 0);
        }, 0),
      color: meterPalette[idx % meterPalette.length],
    }));
  }, [publicStats, displayTracks]);

  return (
    <div className="min-h-dvh w-full text-[#F5F0DE] relative overflow-x-hidden pb-28">
      <motion.div
        style={{ scaleX: scrollScaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#1F4FFF] via-[#60A5FA] to-[#34d399] z-50 pointer-events-none"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 safe-top space-y-20">
        <div className="relative z-30 max-w-[440px] mx-auto">
          <HotfixCardNav maxWidth={440} />
        </div>

        {/* Hero */}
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
              {user ? (
                <Link
                  to="/feed"
                  className="flex-1 py-3.5 px-5 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm text-center shadow-[0_10px_28px_-8px_rgba(31,79,255,0.65)] active:scale-[0.99] transition"
                >
                  Start Practice →
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal()}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm text-center shadow-[0_10px_28px_-8px_rgba(31,79,255,0.65)] active:scale-[0.99] transition"
                >
                  Sign in to Start →
                </button>
              )}
              <Link
                to={user ? '/leaderboard' : '/tracks'}
                className="py-3.5 px-4 rounded-xl border border-white/15 hover:border-white/30 text-[#f4f4f5] text-sm font-medium transition"
              >
                {user ? (userRank ? `#${userRank.rank}` : 'Ranks') : 'Tracks'}
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Live Code Triage */}
        <section className="max-w-[440px] mx-auto">
          <LiveTriageGraphic
            onStart={() => (user ? navigate('/feed') : openAuthModal())}
          />
        </section>

        {/* Kinetic Scroll Marquee */}
        <KineticScrollBand />

        {/* LogoLoop Stack Strip */}
        <section className="relative w-screen left-1/2 -translate-x-1/2">
          <LogoLoop
            logos={STACK_LOGOS}
            speed={85}
            direction="left"
            logoHeight={24}
            gap={48}
            hoverSpeed={0}
            scaleOnHover
            ariaLabel="Engineering stacks"
          />
        </section>

        {/* Simple Manual Scrollable Track Cards */}
        <ScrollableTrackCards
          displayTracks={displayTracks}
          user={user}
          navigate={navigate}
          openAuthModal={openAuthModal}
        />

        {/* Interactive 3-Beat Workflow */}
        <WorkflowScrollStage
          onLaunch={() => (user ? navigate('/feed') : openAuthModal())}
        />

        {/* Question Bank Meters (Category + Level) */}
        <section className="space-y-8">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F5F0DE] leading-[1.06]">
              {totalQuestionsCount > 0
                ? `${totalQuestionsCount.toLocaleString()} live questions.`
                : 'Live question bank.'}
            </h2>
            <p className="text-sm text-[#F5F0DE]/60 leading-relaxed">
              Tap either dial to inspect how questions are distributed by engineering category or career level.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start justify-items-center">
            <div className="w-full max-w-[360px] flex flex-col items-center space-y-3">
              <div className="w-full flex items-center justify-between px-1 text-xs font-mono">
                <span className="text-[#F5F0DE]/85 font-semibold">By Category</span>
                <span className="text-[#F5F0DE]/45">{meterItems.length} tracks</span>
              </div>

              <ContextMeter
                title="By Category"
                limit={Math.max(totalQuestionsCount, 1)}
                segments={48}
                defaultOpen={false}
                showRemaining={false}
                surfaceColor="#0B101B"
                color="#F5F0DE"
                duration={360}
                width={360}
                radius={22}
                items={meterItems}
              />

              <div className="w-full flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 pt-1 text-[11px] font-mono text-[#F5F0DE]/65">
                {meterItems.map((item) => (
                  <span key={item.label} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.label}</span>
                    <span className="text-[#F5F0DE]/40">{item.tokens}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full max-w-[360px] flex flex-col items-center space-y-3">
              <div className="w-full flex items-center justify-between px-1 text-xs font-mono">
                <span className="text-[#F5F0DE]/85 font-semibold">By Level</span>
                <span className="text-[#F5F0DE]/45">{levelMeterItems.length} tiers</span>
              </div>

              <ContextMeter
                title="By Level"
                limit={Math.max(totalQuestionsCount, 1)}
                segments={48}
                defaultOpen={false}
                showRemaining={false}
                surfaceColor="#0B101B"
                color="#F5F0DE"
                duration={360}
                width={360}
                radius={22}
                items={levelMeterItems}
              />

              <div className="w-full flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 pt-1 text-[11px] font-mono text-[#F5F0DE]/65">
                {levelMeterItems.map((item) => (
                  <span key={item.label} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.label}</span>
                    <span className="text-[#F5F0DE]/40">{item.tokens}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Dotted Globe Showcase */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#F5F0DE] leading-[1.06]">
              Practice alongside engineers everywhere.
            </h2>
            <p className="text-sm text-[#F5F0DE]/60 leading-relaxed max-w-md">
              Solve daily production bugs, climb the live leaderboard, and benchmark your instincts across every stack.
            </p>
            <div>
              {user ? (
                <Link
                  to="/leaderboard"
                  className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#7BA0FF] hover:text-white transition"
                >
                  View Leaderboard →
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal()}
                  className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#7BA0FF] hover:text-white transition"
                >
                  Join with Google →
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-6 flex justify-center">
            <DottedGlobe size={320} />
          </div>
        </section>

        {/* Centered Minimal Footer with Repo Link & Animated Give a Star */}
        <Footer8 />
      </div>
    </div>
  );
}
