import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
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

export function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [xpInfo, setXpInfo] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState('js');
  const [selectedLevelKey, setSelectedLevelKey] = useState('learner');

  useEffect(() => {
    if (!user || user.role === 'admin') return;
    apiFetch('/api/progress/overview')
      .then((res) => {
        const list = res.categories || [];
        setCategories(list);
        setXpInfo(res.xpInfo || null);
        setUserRank(res.userRank || null);
        if (list.length > 0) {
          setSelectedSlug(list[0].slug);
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

  const activeCategory =
    displayTracks.find((c) => c.slug === selectedSlug) || displayTracks[0];
  const activeLevel =
    (activeCategory?.levels || []).find((l) => l.key === selectedLevelKey) ||
    activeCategory?.levels?.[0];

  const xpLevel = xpInfo?.xpLevel ?? user?.gamification?.xpLevel ?? 1;
  const xpPct = xpInfo?.progressPct ?? user?.gamification?.progressPct ?? 0;

  const levelPct = activeLevel?.solvedPct ?? 0;
  const cutoffBar = Math.min(100, Math.round((levelPct / 45) * 100));
  const levelHasQuestions = !user || (activeLevel?.questionCount ?? 0) > 0;

  return (
    <div className="min-h-dvh w-full text-[#F5F0DE] relative overflow-x-hidden pb-32">
      <div className="relative z-10 max-w-[440px] mx-auto px-5 safe-top space-y-12">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={440} />
        </div>

        {/* SECTION 1: Kinetic Logo & Bold Editorial Hero */}
        <section className="space-y-6">
          <HotfixLogoAnimation />

          <div className="space-y-4">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.65, ease: EASE_EXPO }}
                className="text-[32px] sm:text-[36px] font-bold tracking-[-0.03em] leading-[1.08] text-[#f4f4f5]"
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
        <section className="space-y-3">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7BA0FF]">
            01 · Live Triage
          </p>
          <LiveTriageGraphic onStart={() => navigate(user ? '/feed' : '/auth')} />
        </section>

        {/* SECTION 3: Track & Level Explorer (Single Focused View, Zero Clutter) */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7BA0FF]">
              02 · Career Tracks
            </p>
            <Link to="/tracks" className="text-xs font-mono text-[#f4f4f5]/55 hover:text-white">
              Full syllabus →
            </Link>
          </div>

          {/* IDE Tab Strip */}
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-white/10">
            {displayTracks.map((cat) => {
              const active = cat.slug === activeCategory?.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setSelectedSlug(cat.slug);
                    if (cat.currentLevelKey) setSelectedLevelKey(cat.currentLevelKey);
                  }}
                  className={`relative pb-3 text-sm font-mono whitespace-nowrap transition-colors ${
                    active ? 'text-[#f4f4f5] font-semibold' : 'text-[#f4f4f5]/45 hover:text-[#f4f4f5]/80'
                  }`}
                >
                  {cat.short}
                  {active && (
                    <motion.span
                      layoutId="home-track-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#60A5FA]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Track Headline */}
          {activeCategory && (
            <motion.div
              key={activeCategory.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_EXPO }}
              className="space-y-5"
            >
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-[#f4f4f5]">
                  {activeCategory.name}
                </h2>
                <p className="text-sm text-[#f4f4f5]/60">{activeCategory.description}</p>
              </div>

              {/* 7-Level Horizontal Stepper */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {(activeCategory.levels || []).map((lvl, idx) => {
                  const isSel = lvl.key === activeLevel?.key;
                  return (
                    <button
                      key={lvl.key}
                      type="button"
                      onClick={() => setSelectedLevelKey(lvl.key)}
                      className={`relative px-2.5 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-colors ${
                        isSel ? 'text-white font-semibold' : 'text-[#f4f4f5]/45 hover:text-[#f4f4f5]/80'
                      }`}
                    >
                      {isSel && (
                        <motion.span
                          layoutId="home-level-bg"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-white/12"
                        />
                      )}
                      <span className="relative z-10">
                        {String(idx + 1).padStart(2, '0')} {lvl.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Focused Level Detail */}
              {activeLevel && (
                <div className="border-l-2 border-[#1F4FFF] pl-4 py-1 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#f4f4f5]">{activeLevel.name}</h3>
                    {user && (
                      <span className="text-xs font-mono text-[#f4f4f5]/55">
                        {activeLevel.solvedCount ?? 0} / {activeLevel.questionCount ?? 0} solved
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#f4f4f5]/65 leading-relaxed">
                    {activeLevel.description}
                  </p>

                  {user && (
                    <div className="flex items-center gap-3">
                      <div className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            activeLevel.meetsCutoff ? 'bg-emerald-400' : 'bg-[#60A5FA]'
                          }`}
                          style={{ width: `${levelPct > 0 ? Math.max(4, cutoffBar) : 0}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-[#f4f4f5]/50">
                        {levelPct}% / 45%
                      </span>
                    </div>
                  )}

                  <div>
                    <button
                      type="button"
                      disabled={!levelHasQuestions}
                      onClick={() =>
                        navigate(
                          user
                            ? `/feed?category=${activeCategory.slug}&level=${activeLevel.key}`
                            : '/auth'
                        )
                      }
                      className={`text-sm font-semibold transition ${
                        levelHasQuestions
                          ? 'text-[#7BA0FF] hover:text-white'
                          : 'text-[#f4f4f5]/30 cursor-not-allowed'
                      }`}
                    >
                      {levelHasQuestions
                        ? `Practice ${activeCategory.name} · ${activeLevel.name} →`
                        : 'Questions coming soon'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </section>

        {/* SECTION 4: Clean Editorial Navigation */}
        <section className="pt-4 border-t border-white/10 flex items-center justify-between text-sm">
          <Link
            to="/tracks"
            className="font-semibold text-[#f4f4f5]/85 hover:text-[#7BA0FF] transition"
          >
            All Tracks →
          </Link>
          <Link
            to={user ? '/leaderboard' : '/auth'}
            className="font-semibold text-[#f4f4f5]/85 hover:text-[#7BA0FF] transition"
          >
            Leaderboard →
          </Link>
        </section>
      </div>
    </div>
  );
}
