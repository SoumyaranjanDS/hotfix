import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { apiFetch } from '../api/client';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { LevelEmblem } from '../components/common/LevelEmblem';
import { PostCard } from '../components/feed/PostCard';
import { useBackdrop } from '../context/BackdropContext';

export function FeedPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialLevel = searchParams.get('level') || 'all';

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [levelProgress, setLevelProgress] = useState(null);
  const [leveledUpBanner, setLeveledUpBanner] = useState(null);
  const [xpToast, setXpToast] = useState(null);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeLevel, setActiveLevel] = useState(initialLevel);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [includeSolved, setIncludeSolved] = useState(false);
  const { washState, setWashState } = useBackdrop();
  const [combo, setCombo] = useState(0);
  const feedRef = useRef(null);

  const loadFeed = useCallback(async (categorySlug, levelKey, showSolved = false) => {
    setLoading(true);
    setWashState('idle');
    try {
      const params = {};
      if (categorySlug && categorySlug !== 'all') params.category = categorySlug;
      if (levelKey && levelKey !== 'all') params.level = levelKey;
      if (showSolved) params.includeSolved = '1';
      const res = await apiFetch('/api/feed', { params });
      setPosts(res.posts || []);
      setCategories(res.categories || []);
      setLevelProgress(res.levelProgress || null);
      setHasMore(Boolean(res.hasMore));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMorePosts = useCallback(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    try {
      const params = {};
      if (activeCategory && activeCategory !== 'all') params.category = activeCategory;
      if (activeLevel && activeLevel !== 'all') params.level = activeLevel;
      if (includeSolved) params.includeSolved = '1';
      const recentIds = posts.slice(-150).map((p) => p.id).join(',');
      if (recentIds) params.exclude = recentIds;
      const res = await apiFetch('/api/feed', { params });
      const incoming = res.posts || [];
      if (incoming.length > 0) {
        setPosts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const unique = incoming.filter((p) => !seen.has(p.id));
          return unique.length > 0 ? [...prev, ...unique] : prev;
        });
      }
      setHasMore(Boolean(res.hasMore));
    } catch {
      // ignore background pagination errors
    } finally {
      setLoadingMore(false);
    }
  }, [activeCategory, activeLevel, hasMore, includeSolved, loading, loadingMore, posts]);

  useEffect(() => {
    void loadFeed(activeCategory, activeLevel, includeSolved);
  }, [activeCategory, activeLevel, includeSolved, loadFeed]);

  const selectCategory = (slug) => {
    setActiveCategory(slug);
    setActiveLevel('all');
    setIncludeSolved(false);
    setSearchParams(slug === 'all' ? {} : { category: slug });
  };

  const handleToggleSave = async (questionId) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === questionId ? { ...p, isSaved: !p.isSaved } : p))
    );
    try {
      const res = await apiFetch(`/api/saved/${questionId}/toggle`, { method: 'POST' });
      setPosts((prev) =>
        prev.map((p) => (p.id === questionId ? { ...p, isSaved: res.saved } : p))
      );
    } catch {
      setPosts((prev) =>
        prev.map((p) => (p.id === questionId ? { ...p, isSaved: !p.isSaved } : p))
      );
    }
  };

  const handleAnswered = (isCorrect, nextProgress, leveledUpTo, syncOnly = false, xpEarned = 0) => {
    if (!syncOnly) {
      setWashState(isCorrect ? 'correct' : 'wrong');
      setCombo((prev) => (isCorrect ? prev + 1 : 0));
    }
    if (xpEarned > 0) {
      setXpToast(`+${xpEarned} XP`);
      setTimeout(() => setXpToast(null), 1600);
    }
    if (nextProgress) setLevelProgress(nextProgress);
    if (leveledUpTo) {
      setLeveledUpBanner(leveledUpTo);
      setTimeout(() => setLeveledUpBanner(null), 3500);
    }
  };

  const scrollToNext = (index) => {
    if (!feedRef.current) return;
    setWashState('idle');
    if (index >= posts.length - 5) {
      void loadMorePosts();
    }
    const nextEl = feedRef.current.children[index + 1];
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const progressPct = levelProgress
    ? Math.min(
        100,
        Math.round(((levelProgress.solvedPct ?? 0) / Math.max(1, levelProgress.requiredPct ?? 45)) * 100)
      )
    : 0;

  return (
    <div className="h-dvh w-full text-[#F5F0DE] relative overflow-hidden">
      {/* Top CardNav + category bar + level progress bar */}
      <header className="fixed top-0 inset-x-0 z-30 px-4 safe-top pb-1 flex flex-col items-center gap-2 pointer-events-none">
        <div className="w-full max-w-[420px] pointer-events-auto relative z-30">
          <HotfixCardNav maxWidth={420} />
        </div>

        <div className="w-full max-w-[420px] flex items-center gap-1.5 overflow-x-auto no-scrollbar pointer-events-auto py-0.5">
          <button
            type="button"
            onClick={() => selectCategory('all')}
            className={`al-tile px-3 py-1.5 rounded-[12px] text-xs font-semibold whitespace-nowrap transition ${
              activeCategory === 'all'
                ? 'text-white ring-1 ring-white/35 brightness-115'
                : 'text-[#f4f4f5]/65 opacity-80 hover:opacity-100'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => selectCategory(cat.slug)}
              className={`al-tile px-3 py-1.5 rounded-[12px] text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition ${
                activeCategory === cat.slug
                  ? 'text-white ring-1 ring-white/35 brightness-115'
                  : 'text-[#f4f4f5]/65 opacity-80 hover:opacity-100'
              }`}
            >
              <CategoryIcon icon={cat.icon} className="w-3 h-3 opacity-80" />
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Clean Level Progress Bar */}
        {levelProgress && (
          <div className="w-full max-w-[420px] al-frame rounded-2xl px-3.5 py-2 space-y-1.5 pointer-events-auto">
            <div className="flex items-center justify-between text-xs font-semibold text-[#27272a] dark:text-[#f4f4f5]">
              <span className="inline-flex items-center gap-2 capitalize">
                <LevelEmblem levelKey={levelProgress.currentLevelKey} size="xs" />
                {levelProgress.categoryName} · {levelProgress.currentLevelKey}
              </span>
              <span className="font-mono text-[11px] opacity-80 inline-flex items-center gap-2">
                {xpToast && <span className="text-emerald-400 font-bold">{xpToast}</span>}
                <span>
                  {levelProgress.readyForBoss
                    ? 'Boss ready'
                    : levelProgress.meetsCutoff
                      ? `${levelProgress.accuracy}% acc`
                      : `${levelProgress.solvedPct ?? 0}% / ${levelProgress.requiredPct ?? 45}% for next`}
                </span>
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className={`relative overflow-hidden h-full rounded-full transition-all duration-500 ${
                  levelProgress.readyForBoss
                    ? 'bg-emerald-400 animate-bar-shimmer'
                    : levelProgress.meetsCutoff
                      ? 'bg-emerald-400/80'
                      : 'bg-[#f4f4f5]/80'
                }`}
                style={{ width: `${Math.max(6, progressPct)}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {leveledUpBanner && (
        <div className="fixed top-24 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
          <div className="al-frame animate-correct-glow rounded-2xl px-4 py-2.5 text-xs font-bold text-emerald-400 animate-slide-up capitalize inline-flex items-center gap-2">
            <LevelEmblem levelKey={leveledUpBanner} size="xs" />
            <span>Promoted to {leveledUpBanner}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="h-dvh w-full flex flex-col items-center justify-center px-4 sm:px-6 pt-36 pb-24 relative z-10">
          <div className="w-full max-w-[420px] al-frame rounded-[26px] p-[12px] space-y-2.5 animate-pulse">
            <div className="al-tile rounded-[14px] px-3.5 py-3 flex items-center justify-between">
              <div className="h-3.5 w-32 rounded-full bg-white/10" />
              <div className="flex gap-1.5">
                <div className="w-8 h-8 rounded-[10px] bg-white/10" />
                <div className="w-8 h-8 rounded-[10px] bg-white/10" />
              </div>
            </div>
            <div className="al-tile rounded-[14px] p-4 space-y-2.5">
              <div className="h-4 w-full rounded-full bg-white/12" />
              <div className="h-4 w-4/5 rounded-full bg-white/10" />
            </div>
            <div className="space-y-2">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="al-tile rounded-[14px] px-4 py-3.5">
                  <div className="h-3.5 w-3/5 rounded-full bg-white/10" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="h-dvh w-full flex flex-col items-center justify-center px-4 sm:px-6 pt-36 pb-24 relative z-10">
          <div className="w-full max-w-[420px] al-frame rounded-[26px] p-[12px]">
            <div className="al-tile rounded-[14px] p-6 text-center space-y-3">
              <div className="al-well w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-[#f4f4f5]/75">
                <Layers className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#f4f4f5]">
                  All questions solved in this filter!
                </p>
                <p className="text-xs text-[#f4f4f5]/55">
                  Solved questions are hidden so you never get repeats. You can review solved ones or switch tracks.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIncludeSolved(true)}
                  className="al-well px-4 py-2 rounded-[12px] text-xs font-semibold text-[#f4f4f5] hover:brightness-115 transition"
                >
                  Review solved
                </button>
                {activeCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => selectCategory('all')}
                    className="al-well px-4 py-2 rounded-[12px] text-xs font-semibold text-[#f4f4f5] hover:brightness-115 transition"
                  >
                    Show all
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <main
          ref={feedRef}
          onScroll={(e) => {
            if (washState !== 'idle') setWashState('idle');
            const el = e.currentTarget;
            if (el.scrollHeight - el.scrollTop - el.clientHeight < el.clientHeight * 3) {
              void loadMorePosts();
            }
          }}
          className="h-dvh w-full overflow-y-scroll no-scrollbar snap-y snap-mandatory scroll-smooth relative z-10"
        >
          {posts.map((post, idx) => (
            <PostCard
              key={post.id}
              post={post}
              index={idx}
              total={posts.length}
              comboCount={combo}
              onToggleSave={handleToggleSave}
              onAnswered={handleAnswered}
              onAutoNext={() => scrollToNext(idx)}
            />
          ))}
        </main>
      )}
    </div>
  );
}
