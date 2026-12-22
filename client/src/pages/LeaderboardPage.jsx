import { useEffect, useState } from 'react';
import { Flame, Medal, Trophy, Zap } from 'lucide-react';
import { apiFetch } from '../api/client';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { getRandomAnimeAvatar } from '../lib/avatars';

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="w-7 h-7 rounded-[10px] bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center text-xs font-bold shrink-0">
        <Trophy className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="w-7 h-7 rounded-[10px] bg-zinc-300/20 border border-zinc-300/35 text-zinc-200 flex items-center justify-center text-xs font-bold shrink-0">
        <Medal className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="w-7 h-7 rounded-[10px] bg-orange-400/20 border border-orange-400/35 text-orange-300 flex items-center justify-center text-xs font-bold shrink-0">
        <Medal className="w-3.5 h-3.5" />
      </span>
    );
  }
  return (
    <span className="w-7 h-7 rounded-[10px] bg-white/5 text-[#f4f4f5]/65 flex items-center justify-center text-xs font-mono font-bold shrink-0">
      {rank}
    </span>
  );
}

export function LeaderboardPage() {
  const [entries, setEntries] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/progress/leaderboard')
      .then((res) => {
        setEntries(res.entries || []);
        setMyRank(res.currentUserRank || null);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] px-4 safe-top pb-28 relative overflow-x-hidden">
      <div className="max-w-[420px] mx-auto space-y-4 relative z-10">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={420} />
        </div>

        <section className="al-frame rounded-[26px] p-[12px] space-y-2.5">
          <div className="al-tile rounded-[14px] px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold tracking-tight">Leaderboard</h1>
              <p className="text-xs text-[#f4f4f5]/55">
                Ranked by XP, streak, and solved questions.
              </p>
            </div>
            <div className="al-well w-9 h-9 rounded-[10px] text-amber-300 flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
          </div>

          {myRank && (
            <div className="al-tile rounded-[14px] px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#f4f4f5]/50">
                  Your Ranking
                </p>
                <p className="text-base font-bold text-[#f4f4f5]">
                  #{myRank.rank}{' '}
                  <span className="text-xs font-normal text-[#f4f4f5]/55">
                    of {myRank.totalUsers}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono text-[#f4f4f5]/80">
                <span>{myRank.solvedCount} solved</span>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                  <Zap className="w-3.5 h-3.5" />
                  {myRank.totalXp} XP
                </span>
              </div>
            </div>
          )}
        </section>

        {loading ? (
          <div className="al-frame rounded-[26px] p-[12px] space-y-2 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="al-tile rounded-[14px] px-4 py-3.5 flex items-center gap-3">
                <div className="w-7 h-7 rounded-[10px] bg-white/10" />
                <div className="w-9 h-9 rounded-xl bg-white/10" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-28 rounded-full bg-white/12" />
                  <div className="h-3 w-20 rounded-full bg-white/8" />
                </div>
              </div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="al-frame rounded-[26px] p-[12px]">
            <div className="al-tile rounded-[14px] p-6 text-center text-xs text-[#f4f4f5]/60">
              No ranked developers yet. Solve a few questions to claim #1!
            </div>
          </div>
        ) : (
          <section className="al-frame rounded-[26px] p-[12px] space-y-2">
            {entries.map((entry) => {
              const avatar = entry.avatarUrl || getRandomAnimeAvatar(entry.username);
              return (
                <div
                  key={entry.id}
                  className={`al-tile rounded-[14px] px-3.5 py-3 flex items-center justify-between gap-2.5 ${
                    entry.isCurrentUser ? 'ring-1 ring-emerald-400/50' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <RankBadge rank={entry.rank} />
                    <img
                      src={avatar}
                      alt={entry.username}
                      className="w-9 h-9 rounded-xl object-cover bg-[#18181b] ring-1 ring-white/15 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold truncate">
                          {entry.fullName || `@${entry.username}`}
                        </p>
                        {entry.isCurrentUser && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-300 text-[10px] font-mono">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-[#f4f4f5]/50 truncate">
                        @{entry.username} · Lv.{entry.xpLevel} · {entry.solvedCount} solved
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 space-y-0.5">
                    <p className="text-xs font-mono font-bold text-[#f4f4f5]">
                      {entry.totalXp} XP
                    </p>
                    <p className="text-[10px] font-mono text-[#f4f4f5]/50 inline-flex items-center gap-0.5 justify-end">
                      <Flame className="w-3 h-3" />
                      {entry.currentStreak}d
                    </p>
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}
