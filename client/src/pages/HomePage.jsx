import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, Lock, Play, Zap } from 'lucide-react';
import { apiFetch } from '../api/client';
import { Carousel } from '../components/common/Carousel';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { LevelEmblem } from '../components/common/LevelEmblem';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [xpInfo, setXpInfo] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState('js');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/progress/overview')
      .then((res) => {
        const list = res.categories || [];
        setCategories(list);
        setXpInfo(res.xpInfo || null);
        if (list.length > 0) {
          setSelectedSlug(list[0].slug);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const activeCategory = categories.find((c) => c.slug === selectedSlug) || categories[0];

  const levelSlides = (activeCategory?.levels || []).map((lvl) => {
    const locked = !lvl.unlocked;
    return (
      <div
        key={lvl.key}
        className={`h-full w-full p-5 flex flex-col justify-between ${locked ? 'opacity-65' : ''}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LevelEmblem levelKey={lvl.key} size="md" locked={locked} />
            {locked ? (
              <Lock className="w-3.5 h-3.5 text-zinc-400" />
            ) : !lvl.isCurrent ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : null}
          </div>
          <span className="text-xs font-mono text-white/55">
            {locked
              ? '45% cutoff'
              : `${lvl.solvedCount ?? 0}/${lvl.questionCount ?? 0} (${lvl.solvedPct ?? 0}%)`}
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-bold tracking-tight text-white">
            {lvl.name}
          </h3>
          <p className="text-xs leading-relaxed text-white/65 line-clamp-2">
            {locked
              ? 'Solve at least 45% of the previous level to unlock'
              : lvl.description}
          </p>
          {!locked && (
            <div className="pt-1 space-y-1">
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    lvl.meetsCutoff ? 'bg-emerald-400' : 'bg-[#f4f4f5]/80'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.round(((lvl.solvedPct ?? 0) / 45) * 100))}%`,
                  }}
                />
              </div>
              <p className="text-[10px] font-mono text-white/50">
                {lvl.meetsCutoff
                  ? '45% cutoff reached'
                  : `Solve 45% (${lvl.requiredSolved ?? 0} Qs) for next level`}
              </p>
            </div>
          )}
        </div>

          <button
            type="button"
            disabled={locked}
            onClick={(e) => {
              e.stopPropagation();
              if (!locked) {
                navigate(`/feed?category=${activeCategory.slug}&level=${lvl.key}`);
              }
            }}
            className={`w-full py-2.5 px-4 rounded-[12px] text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              locked
                ? 'bg-white/5 text-white/35 cursor-not-allowed'
                : 'al-tile text-[#f4f4f5] hover:brightness-110 active:scale-[0.98]'
            }`}
          >
            <span>{locked ? 'Locked' : lvl.isCurrent ? 'Continue' : 'Practice'}</span>
            {!locked && <ArrowRight className="w-3.5 h-3.5" />}
          </button>
      </div>
    );
  });

  return (
    <div className="min-h-dvh w-full text-[#F5F0DE] relative overflow-x-hidden pb-28">
      <div className="relative z-10 max-w-[420px] mx-auto px-4 pt-4 space-y-5">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={420} />
        </div>

        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-[#f4f4f5]/60">
            @{user?.username} · Lv.{xpInfo?.xpLevel ?? user?.gamification?.xpLevel ?? 1}
          </span>
          <div className="al-tile px-3 py-1.5 rounded-[12px] flex items-center gap-2.5 text-xs font-semibold text-[#f4f4f5]">
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 opacity-80" />
              {user?.gamification?.currentStreak ?? 0}d
            </span>
            <span className="opacity-25">|</span>
            <span className="inline-flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 opacity-80" />
              {user?.gamification?.totalXp ?? 0} XP
            </span>
          </div>
        </div>

        <section className="al-frame rounded-[26px] p-[12px] space-y-2.5 text-[#f4f4f5]">
          <div className="al-tile rounded-[14px] p-4 space-y-2">
            <h1 className="text-xl font-bold tracking-tight leading-snug">
              Hey @{user?.username}, ready for a 5-minute sprint?
            </h1>
            <p className="text-xs text-[#f4f4f5]/65 leading-relaxed">
              Solve at least 45% of questions in your current level (with 80% accuracy) to unlock
              the next tier.
            </p>
            <div className="pt-1 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#f4f4f5]/60">
                <span>XP Level {xpInfo?.xpLevel ?? user?.gamification?.xpLevel ?? 1}</span>
                <span>
                  {xpInfo?.xpInLevel ?? user?.gamification?.xpInLevel ?? 0}/
                  {xpInfo?.xpForNextLevel ?? user?.gamification?.xpForNextLevel ?? 100} XP
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                  style={{
                    width: `${Math.max(4, xpInfo?.progressPct ?? user?.gamification?.progressPct ?? 0)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <Link
            to="/feed"
            className="al-tile w-full py-3.5 px-4 rounded-[14px] text-[#f4f4f5] font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.99] transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Open Quick Feed</span>
          </Link>

          {!user?.preferences?.placementCompleted && (
            <Link
              to="/placement"
              className="al-tile w-full py-2.5 px-4 rounded-[14px] text-xs font-semibold text-[#f4f4f5]/80 flex items-center justify-center hover:brightness-110 transition"
            >
              Take Placement Quiz
            </Link>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-bold tracking-tight">Tracks & Levels</h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const active = cat.slug === activeCategory?.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className={`al-tile px-3.5 py-2 rounded-[14px] text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-all ${
                    active
                      ? 'text-white ring-1 ring-white/35 brightness-115'
                      : 'text-[#f4f4f5]/65 opacity-80 hover:opacity-100'
                  }`}
                >
                  <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5 opacity-80" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {activeCategory && (
            <div className="al-frame rounded-[18px] p-[8px]">
              <div className="al-tile rounded-[12px] px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="al-well w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 text-[#f4f4f5]/85">
                    <CategoryIcon icon={activeCategory.icon} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#f4f4f5] truncate">{activeCategory.name}</p>
                    <p className="text-[11px] text-[#f4f4f5]/55 truncate">{activeCategory.description}</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#f4f4f5]/70 shrink-0">
                  {activeCategory.categoryXp ?? 0} XP
                </span>
              </div>
            </div>
          )}

          {loading ? (
            <div className="liquid-glass rounded-3xl p-6 text-center text-sm text-zinc-400">
              Loading your tracks...
            </div>
          ) : activeCategory ? (
            <Carousel
              key={activeCategory.slug}
              items={levelSlides}
              baseWidth={420}
              aspectRatio={1.7}
              effect="tilt"
              indicator="dots"
              frame={true}
              arrows={true}
              loop={false}
              theme="dark"
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}
