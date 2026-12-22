import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { HotfixLogoAnimation } from '../components/common/HotfixLogoAnimation';
import { useAuth } from '../context/AuthContext';
import { LEVEL_METADATA, QUESTION_FORMATS, TRACK_METADATA } from '../lib/curriculum';

export function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [xpInfo, setXpInfo] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState('js');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role === 'admin') return;
    setLoading(true);
    apiFetch('/api/progress/overview')
      .then((res) => {
        const list = res.categories || [];
        setCategories(list);
        setXpInfo(res.xpInfo || null);
        setUserRank(res.userRank || null);
        if (list.length > 0) {
          setSelectedSlug(list[0].slug);
        }
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!authLoading && user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const displayTracks = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((c) => {
        const meta = TRACK_METADATA.find((t) => t.slug === c.slug);
        return {
          ...c,
          short: meta?.short || c.name,
        };
      });
    }
    return TRACK_METADATA.map((t) => ({
      ...t,
      categoryXp: 0,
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

  const { totalSolved, totalQuestions } = useMemo(() => {
    let solved = 0;
    let total = 0;
    for (const cat of categories) {
      for (const lvl of cat.levels || []) {
        solved += lvl.solvedCount || 0;
        total += lvl.questionCount || 0;
      }
    }
    return { totalSolved: solved, totalQuestions: total };
  }, [categories]);

  const xpLevel = xpInfo?.xpLevel ?? user?.gamification?.xpLevel ?? 1;
  const xpInLevel = xpInfo?.xpInLevel ?? user?.gamification?.xpInLevel ?? 0;
  const xpForNext = xpInfo?.xpForNextLevel ?? user?.gamification?.xpForNextLevel ?? 100;
  const xpPct = xpInfo?.progressPct ?? user?.gamification?.progressPct ?? 0;

  return (
    <div className="min-h-dvh w-full text-[#F5F0DE] relative overflow-x-hidden pb-28">
      <div className="relative z-10 max-w-[440px] mx-auto px-4 safe-top space-y-7">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={440} />
        </div>

        {/* Animated Vector Logo */}
        <div className="pt-1">
          <HotfixLogoAnimation />
        </div>

        {/* Hero / Status Section (supports both logged-in and logged-out states) */}
        {user ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#f4f4f5]/85">
                @{user.username} · <span className="font-mono text-[#7BA0FF]">Lv.{xpLevel}</span>
              </span>
              <span className="font-mono text-[#f4f4f5]/70">
                {user.gamification?.currentStreak ?? 0}d streak · {user.gamification?.totalXp ?? 0} XP
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#f4f4f5]/55">
                <span>Level {xpLevel} progress</span>
                <span>
                  {xpInLevel} / {xpForNext} XP
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1F4FFF] to-[#60A5FA] transition-all duration-500"
                  style={{ width: `${Math.max(4, xpPct)}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/feed"
                className="flex-1 py-3 px-4 rounded-md bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm text-center shadow-[0_8px_24px_-6px_rgba(31,79,255,0.6)] active:scale-[0.99] transition"
              >
                Start Practice →
              </Link>
              <Link
                to="/leaderboard"
                className="py-3 px-4 rounded-md border border-white/15 hover:border-white/30 text-[#f4f4f5] font-mono text-xs transition"
              >
                {userRank ? `Rank #${userRank.rank}` : 'Leaderboard'}
              </Link>
            </div>
          </section>
        ) : (
          <section className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-widest text-[#7BA0FF]">
                Developer Practice Feed
              </p>
              <h1 className="text-xl font-bold tracking-tight text-[#f4f4f5] leading-snug">
                Short interactive code fixes across 8 engineering tracks.
              </h1>
              <p className="text-xs text-[#f4f4f5]/60 leading-relaxed">
                Predict output, spot faulty lines, patch bugs, and climb from Learner to Staff.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/auth"
                className="flex-1 py-3 px-4 rounded-md bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm text-center shadow-[0_8px_24px_-6px_rgba(31,79,255,0.6)] active:scale-[0.99] transition"
              >
                Sign in to Start →
              </Link>
              <Link
                to="/tracks"
                className="py-3 px-4 rounded-md border border-white/15 hover:border-white/30 text-[#f4f4f5] font-mono text-xs transition"
              >
                Syllabus
              </Link>
            </div>
          </section>
        )}

        {/* Open 3-Column Metrics Strip */}
        <section className="grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3.5 text-center">
          {user ? (
            <>
              <div className="px-2">
                <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">
                  {totalSolved}
                  <span className="text-xs font-mono font-normal text-[#f4f4f5]/45">
                    /{totalQuestions}
                  </span>
                </p>
                <p className="text-[11px] font-mono text-[#f4f4f5]/50 mt-0.5">Solved</p>
              </div>
              <div className="px-2">
                <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">
                  {user.gamification?.currentStreak ?? 0}d
                </p>
                <p className="text-[11px] font-mono text-[#f4f4f5]/50 mt-0.5">Streak</p>
              </div>
              <Link to="/leaderboard" className="px-2 block hover:opacity-80 transition">
                <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">
                  {userRank ? `#${userRank.rank}` : '—'}
                </p>
                <p className="text-[11px] font-mono text-[#f4f4f5]/50 mt-0.5">
                  {userRank ? `of ${userRank.totalUsers}` : 'Rank'}
                </p>
              </Link>
            </>
          ) : (
            <>
              <div className="px-2">
                <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">1,228+</p>
                <p className="text-[11px] font-mono text-[#f4f4f5]/50 mt-0.5">Questions</p>
              </div>
              <div className="px-2">
                <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">8</p>
                <p className="text-[11px] font-mono text-[#f4f4f5]/50 mt-0.5">Tracks</p>
              </div>
              <div className="px-2">
                <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">18</p>
                <p className="text-[11px] font-mono text-[#f4f4f5]/50 mt-0.5">Formats</p>
              </div>
            </>
          )}
        </section>

        {/* Tracks & Roadmap — IDE Tab Bar + Numbered Timeline (No Pills, No Icons) */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-mono uppercase tracking-widest text-[#f4f4f5]/55">
              Tracks & Roadmap
            </h2>
            <Link
              to="/tracks"
              className="text-[11px] font-mono text-[#7BA0FF] hover:underline"
            >
              All tracks →
            </Link>
          </div>

          {/* IDE-style underlined tab strip */}
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-white/10">
            {displayTracks.map((cat) => {
              const active = cat.slug === activeCategory?.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className={`pb-2.5 text-xs font-mono whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? 'border-[#60A5FA] text-[#f4f4f5] font-semibold'
                      : 'border-transparent text-[#f4f4f5]/50 hover:text-[#f4f4f5]/85'
                  }`}
                >
                  {cat.short}
                </button>
              );
            })}
          </div>

          {activeCategory && (
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-xs text-[#f4f4f5]/65 leading-relaxed">
                <span className="font-semibold text-[#f4f4f5]">{activeCategory.name}</span> —{' '}
                {activeCategory.description}
              </p>
              {user && (
                <span className="text-[11px] font-mono text-[#7BA0FF] shrink-0">
                  {activeCategory.categoryXp ?? 0} XP
                </span>
              )}
            </div>
          )}

          {/* Numbered Vertical Level Timeline */}
          {loading ? (
            <div className="py-8 text-center text-xs font-mono text-[#f4f4f5]/45">
              Loading roadmap...
            </div>
          ) : activeCategory ? (
            <div className="border-l border-white/12 ml-1.5 pl-4 space-y-4">
              {(activeCategory.levels || []).map((lvl, idx) => {
                const pct = lvl.solvedPct ?? 0;
                const cutoffPct = Math.min(100, Math.round((pct / 45) * 100));
                const hasQuestions = !user || (lvl.questionCount ?? 0) > 0;
                const targetUrl = user
                  ? `/feed?category=${activeCategory.slug}&level=${lvl.key}`
                  : '/auth';

                return (
                  <div key={lvl.key} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-[11px] font-mono text-[#7BA0FF] shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-sm font-bold text-[#f4f4f5] truncate">
                          {lvl.name}
                        </h3>
                        {user && lvl.isCurrent && (
                          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                            current
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {user && (
                          <span className="text-[11px] font-mono text-[#f4f4f5]/45">
                            {lvl.solvedCount ?? 0}/{lvl.questionCount ?? 0}
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={!hasQuestions}
                          onClick={() => navigate(targetUrl)}
                          className={`text-xs font-mono transition ${
                            hasQuestions
                              ? 'text-[#7BA0FF] hover:text-white underline underline-offset-4'
                              : 'text-[#f4f4f5]/25 cursor-not-allowed'
                          }`}
                        >
                          {hasQuestions ? (user && lvl.isCurrent ? 'Continue' : 'Open') : 'Soon'}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#f4f4f5]/55 leading-snug">
                      {lvl.description}
                    </p>

                    {user && (
                      <div className="flex items-center gap-2 pt-0.5">
                        <div className="h-[2px] flex-1 bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              lvl.meetsCutoff ? 'bg-emerald-400' : 'bg-[#60A5FA]'
                            }`}
                            style={{ width: `${pct > 0 ? Math.max(4, cutoffPct) : 0}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-[#f4f4f5]/40 shrink-0">
                          {pct}% / 45%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>

        {/* How Hotfix Tests You — Editorial Format Index */}
        <section className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-mono uppercase tracking-widest text-[#f4f4f5]/55">
              Question Formats
            </h2>
            <span className="text-[11px] font-mono text-[#f4f4f5]/40">18 total</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
            {QUESTION_FORMATS.map((fmt) => (
              <div key={fmt.code} className="space-y-0.5">
                <p className="text-xs font-bold text-[#f4f4f5]">
                  <span className="font-mono text-[#7BA0FF] mr-1.5">{fmt.code}</span>
                  {fmt.name}
                </p>
                <p className="text-[11px] text-[#f4f4f5]/55 leading-snug">{fmt.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Navigation Directory */}
        <section className="divide-y divide-white/8 border-y border-white/8">
          <Link
            to="/tracks"
            className="py-3 flex items-center justify-between text-xs hover:text-[#7BA0FF] transition"
          >
            <span className="font-semibold">Explore Full Syllabus</span>
            <span className="font-mono text-[#f4f4f5]/45">/tracks →</span>
          </Link>
          <Link
            to={user ? '/leaderboard' : '/auth'}
            className="py-3 flex items-center justify-between text-xs hover:text-[#7BA0FF] transition"
          >
            <span className="font-semibold">Developer Leaderboard</span>
            <span className="font-mono text-[#f4f4f5]/45">/leaderboard →</span>
          </Link>
          <Link
            to={user ? '/stash' : '/auth'}
            className="py-3 flex items-center justify-between text-xs hover:text-[#7BA0FF] transition"
          >
            <span className="font-semibold">Saved Revision Stash</span>
            <span className="font-mono text-[#f4f4f5]/45">/stash →</span>
          </Link>
        </section>
      </div>
    </div>
  );
}
