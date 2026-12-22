import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { apiFetch } from '../api/client';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { HotfixLogoAnimation } from '../components/common/HotfixLogoAnimation';
import { useAuth } from '../context/AuthContext';
import { LEVEL_METADATA, TRACK_METADATA } from '../lib/curriculum';

const EASE = [0.22, 1, 0.36, 1];

function InteractiveCodeStage({ onPractice }) {
  const [patched, setPatched] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: EASE }}
      className="rounded-2xl border border-white/10 bg-[#080D17]/85 p-6 sm:p-7 space-y-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-[#F3EEE3]/50">session.js</span>
        <button
          type="button"
          onClick={() => setPatched((v) => !v)}
          className={`px-3 py-1 rounded-lg font-mono text-xs transition ${
            patched
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
              : 'bg-[#1F4FFF]/20 text-[#7BA0FF] border border-[#1F4FFF]/40 hover:bg-[#1F4FFF]/30'
          }`}
        >
          {patched ? 'Patched ✓' : 'Apply Fix'}
        </button>
      </div>

      <div className="font-mono text-sm leading-8 select-none">
        <div className="text-[#F3EEE3]/45">async function loadUser(id) {'{'}</div>
        <motion.div
          animate={{
            backgroundColor: patched ? 'rgba(52, 211, 153, 0.12)' : 'rgba(244, 63, 94, 0.12)',
          }}
          transition={{ duration: 0.35 }}
          className="px-2 -mx-2 rounded-md"
        >
          <span className="text-[#F3EEE3]/85">const res = </span>
          <span className={patched ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
            {patched ? 'await fetch(`/api/users/${id}`);' : 'fetch(`/api/users/${id}`);'}
          </span>
        </motion.div>
        <div className="text-[#F3EEE3]/45">return res.json();</div>
        <div className="text-[#F3EEE3]/45">{'}'}</div>
      </div>

      <div className="pt-2 border-t border-white/8 flex items-center justify-between">
        <span className="font-mono text-xs text-[#F3EEE3]/55">
          {patched ? '+15 XP · Promise resolved' : 'TypeError: res.json is not a function'}
        </span>
        <button
          type="button"
          onClick={onPractice}
          className="text-sm font-medium text-[#7BA0FF] hover:text-white transition"
        >
          Open Feed →
        </button>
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

  return (
    <div className="min-h-dvh w-full text-[#F3EEE3] relative overflow-x-hidden pb-36">
      <div className="relative z-10 max-w-4xl mx-auto px-5 safe-top space-y-20">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={896} />
        </div>

        {/* Hero Section */}
        <section className="space-y-8 pt-2">
          <div className="max-w-md">
            <HotfixLogoAnimation />
          </div>

          <div className="space-y-6 max-w-2xl">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[1.04]"
              >
                {user ? 'Train like you ship.' : 'Fix real code.'}
              </motion.h1>
            </div>

            {user && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
                className="max-w-md space-y-2.5"
              >
                <div className="flex items-center justify-between text-sm font-mono text-[#F3EEE3]/75">
                  <span>
                    @{user.username} · Lv.{xpLevel}
                  </span>
                  <span>
                    {user.gamification?.currentStreak ?? 0}d ·{' '}
                    {user.gamification?.totalXp ?? 0} XP
                  </span>
                </div>
                <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, xpPct)}%` }}
                    transition={{ duration: 0.85, delay: 0.2, ease: EASE }}
                    className="h-full bg-gradient-to-r from-[#1F4FFF] to-[#60A5FA]"
                  />
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Link
                to={user ? '/feed' : '/auth'}
                className="px-6 py-3.5 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm shadow-[0_12px_30px_-8px_rgba(31,79,255,0.65)] transition"
              >
                {user ? 'Start Practice →' : 'Sign in to Start →'}
              </Link>
              <Link
                to="/formats"
                className="px-5 py-3.5 rounded-xl border border-white/15 hover:border-white/30 text-[#F3EEE3] text-sm font-medium transition"
              >
                Try Formats
              </Link>
              {user && userRank && (
                <Link
                  to="/leaderboard"
                  className="px-4 py-3.5 font-mono text-sm text-[#7BA0FF] hover:text-white transition"
                >
                  Rank #{userRank.rank}
                </Link>
              )}
            </motion.div>
          </div>
        </section>

        {/* Interactive Split Showcase */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <InteractiveCodeStage
            onPractice={() => navigate(user ? '/feed' : '/auth')}
          />

          {/* Interactive Track & Level Switcher */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.08, ease: EASE }}
            className="rounded-2xl border border-white/10 bg-[#080D17]/85 p-6 sm:p-7 space-y-6"
          >
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-white/10">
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
                      active ? 'text-white font-semibold' : 'text-[#F3EEE3]/45 hover:text-[#F3EEE3]/80'
                    }`}
                  >
                    {cat.short}
                    {active && (
                      <motion.span
                        layoutId="home-track-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[#60A5FA]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {activeCategory && (
              <div className="space-y-5">
                <h2 className="text-2xl font-bold tracking-tight">{activeCategory.name}</h2>

                <div className="flex flex-wrap gap-1.5">
                  {(activeCategory.levels || []).map((lvl) => {
                    const isSel = lvl.key === activeLevel?.key;
                    return (
                      <button
                        key={lvl.key}
                        type="button"
                        onClick={() => setSelectedLevelKey(lvl.key)}
                        className={`px-3 py-1.5 rounded-lg font-mono text-xs transition ${
                          isSel
                            ? 'bg-white text-[#06090F] font-semibold'
                            : 'bg-white/6 text-[#F3EEE3]/65 hover:bg-white/12'
                        }`}
                      >
                        {lvl.name}
                      </button>
                    );
                  })}
                </div>

                {activeLevel && (
                  <div className="pt-2 flex items-center justify-between border-t border-white/8">
                    <span className="font-mono text-xs text-[#F3EEE3]/60">
                      {user
                        ? `${activeLevel.solvedCount ?? 0} / ${activeLevel.questionCount ?? 0} solved`
                        : activeLevel.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          user
                            ? `/feed?category=${activeCategory.slug}&level=${activeLevel.key}`
                            : '/auth'
                        )
                      }
                      className="text-sm font-semibold text-[#7BA0FF] hover:text-white transition"
                    >
                      Practice →
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </section>

        {/* Clean Page Directory */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/10 pt-10">
          <Link
            to="/tracks"
            className="text-base font-semibold text-[#F3EEE3]/85 hover:text-[#7BA0FF] transition"
          >
            Tracks →
          </Link>
          <Link
            to="/formats"
            className="text-base font-semibold text-[#F3EEE3]/85 hover:text-[#7BA0FF] transition"
          >
            Formats →
          </Link>
          <Link
            to="/roadmap"
            className="text-base font-semibold text-[#F3EEE3]/85 hover:text-[#7BA0FF] transition"
          >
            Roadmap →
          </Link>
          <Link
            to={user ? '/leaderboard' : '/auth'}
            className="text-base font-semibold text-[#F3EEE3]/85 hover:text-[#7BA0FF] transition"
          >
            Leaderboard →
          </Link>
        </section>
      </div>
    </div>
  );
}
