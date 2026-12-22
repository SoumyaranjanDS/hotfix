import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Flame, Play, Trophy, Zap } from 'lucide-react';
import { apiFetch } from '../api/client';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { HotfixLogoAnimation } from '../components/common/HotfixLogoAnimation';
import { LevelEmblem } from '../components/common/LevelEmblem';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [xpInfo, setXpInfo] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState('js');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  const activeCategory = categories.find((c) => c.slug === selectedSlug) || categories[0];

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
      <div className="relative z-10 max-w-[440px] mx-auto px-4 safe-top space-y-6">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={440} />
        </div>

        {/* Animated Vector Logo */}
        <div className="pt-1">
          <HotfixLogoAnimation />
        </div>

        {/* Open Status & XP Progress */}
        <section className="space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#f4f4f5]/80">
              @{user?.username} · <span className="text-[#7BA0FF]">Lv.{xpLevel}</span>
            </span>
            <div className="flex items-center gap-3 font-mono text-[#f4f4f5]/75">
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                {user?.gamification?.currentStreak ?? 0}d
              </span>
              <span className="inline-flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-[#7BA0FF]" />
                {user?.gamification?.totalXp ?? 0} XP
              </span>
            </div>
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

          {/* Primary Actions */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/feed"
              className="flex-1 py-3 px-4 rounded-full bg-[#1F4FFF] hover:bg-[#325EFF] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_8px_24px_-6px_rgba(31,79,255,0.65)] active:scale-[0.98] transition"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Practice</span>
            </Link>

            <Link
              to="/leaderboard"
              className="py-3 px-4 rounded-full bg-white/8 hover:bg-white/14 text-[#f4f4f5] font-semibold text-xs inline-flex items-center gap-1.5 transition"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span>{userRank ? `#${userRank.rank}` : 'Ranks'}</span>
            </Link>
          </div>

          {!user?.preferences?.placementCompleted && (
            <Link
              to="/placement"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#7BA0FF] hover:underline"
            >
              <span>Take quick placement check</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </section>

        {/* Open 3-Column Metrics Strip */}
        <section className="grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3.5 text-center">
          <div className="px-2">
            <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">
              {totalSolved}
              <span className="text-xs font-mono font-normal text-[#f4f4f5]/45">
                /{totalQuestions}
              </span>
            </p>
            <p className="text-[11px] text-[#f4f4f5]/50 mt-0.5">Solved</p>
          </div>
          <div className="px-2">
            <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">
              {user?.gamification?.currentStreak ?? 0}d
            </p>
            <p className="text-[11px] text-[#f4f4f5]/50 mt-0.5">Streak</p>
          </div>
          <Link to="/leaderboard" className="px-2 block hover:opacity-85 transition">
            <p className="text-lg font-bold tracking-tight text-[#f4f4f5]">
              {userRank ? `#${userRank.rank}` : '—'}
            </p>
            <p className="text-[11px] text-[#f4f4f5]/50 mt-0.5">
              {userRank ? `of ${userRank.totalUsers}` : 'Rank'}
            </p>
          </Link>
        </section>

        {/* Tracks & Open Level Roadmap */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#f4f4f5]/60">
              Tracks & Roadmap
            </h2>
            {activeCategory && (
              <span className="text-xs font-mono text-[#7BA0FF]">
                {activeCategory.categoryXp ?? 0} XP
              </span>
            )}
          </div>

          {/* Track Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const active = cat.slug === activeCategory?.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-[#f4f4f5] text-[#0B1120]'
                      : 'bg-white/6 text-[#f4f4f5]/70 hover:bg-white/12 hover:text-[#f4f4f5]'
                  }`}
                >
                  <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {activeCategory && (
            <p className="text-xs text-[#f4f4f5]/60 leading-relaxed">
              <span className="font-semibold text-[#f4f4f5]">{activeCategory.name}:</span>{' '}
              {activeCategory.description}
            </p>
          )}

          {/* Open Vertical Level Ladder (No Cards) */}
          {loading ? (
            <div className="py-8 text-center text-xs text-[#f4f4f5]/50">
              Loading roadmap...
            </div>
          ) : activeCategory ? (
            <div className="divide-y divide-white/8 border-t border-white/8">
              {(activeCategory.levels || []).map((lvl) => {
                const pct = lvl.solvedPct ?? 0;
                const cutoffPct = Math.min(100, Math.round((pct / 45) * 100));
                const hasQuestions = (lvl.questionCount ?? 0) > 0;
                return (
                  <div
                    key={lvl.key}
                    className="py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="pt-0.5 shrink-0">
                        <LevelEmblem levelKey={lvl.key} size="sm" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-[#f4f4f5] leading-tight">
                            {lvl.name}
                          </h3>
                          {lvl.isCurrent && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#1F4FFF]/25 text-[#7BA0FF] text-[10px] font-mono">
                              Active
                            </span>
                          )}
                          <span className="text-[11px] font-mono text-[#f4f4f5]/45 ml-auto">
                            {lvl.solvedCount ?? 0}/{lvl.questionCount ?? 0}
                          </span>
                        </div>

                        <p className="text-xs text-[#f4f4f5]/55 leading-snug line-clamp-2">
                          {lvl.description}
                        </p>

                        <div className="flex items-center gap-2 pt-0.5">
                          <div className="h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                lvl.meetsCutoff ? 'bg-emerald-400' : 'bg-[#60A5FA]'
                              }`}
                              style={{ width: `${pct > 0 ? Math.max(4, cutoffPct) : 0}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-[#f4f4f5]/45 shrink-0">
                            {pct}% / 45%
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!hasQuestions}
                      onClick={() =>
                        navigate(`/feed?category=${activeCategory.slug}&level=${lvl.key}`)
                      }
                      className={`mt-1 px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition ${
                        hasQuestions
                          ? 'bg-white/10 hover:bg-white/18 text-[#f4f4f5]'
                          : 'bg-white/5 text-[#f4f4f5]/30 cursor-not-allowed'
                      }`}
                    >
                      <span>{hasQuestions ? (lvl.isCurrent ? 'Continue' : 'Practice') : 'Soon'}</span>
                      {hasQuestions && <ArrowRight className="w-3 h-3" />}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
