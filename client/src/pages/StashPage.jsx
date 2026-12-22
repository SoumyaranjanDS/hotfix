import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { LevelEmblem } from '../components/common/LevelEmblem';
import { CodeCard } from '../components/post-types/CodeCard';
import { formatCorrectAnswer, formatShortDate } from '../lib/formatQuestion';

export function StashPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/saved')
      .then((res) => setItems(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  const removeSaved = async (questionId) => {
    setItems((prev) => prev.filter((item) => item.id !== questionId));
    await apiFetch(`/api/saved/${questionId}/toggle`, { method: 'POST' }).catch(() => {});
  };

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] px-4 safe-top pb-28 relative overflow-x-hidden">
      <div className="max-w-[420px] mx-auto space-y-4 relative z-10">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={420} />
        </div>

        <section className="al-frame rounded-[26px] p-[12px]">
          <div className="al-tile rounded-[14px] px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold tracking-tight">Saved Questions</h1>
              <p className="text-xs text-[#f4f4f5]/55">
                Quick revision stash from your feed.
              </p>
            </div>
            <div className="al-well w-9 h-9 rounded-[10px] text-[#f4f4f5] flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4" />
            </div>
          </div>
        </section>

        {loading ? (
          <div className="space-y-3">
            {[0, 1].map((n) => (
              <div key={n} className="al-frame rounded-[26px] p-[12px] space-y-2.5 animate-pulse">
                <div className="al-tile rounded-[14px] p-4 space-y-2.5">
                  <div className="h-3 w-28 rounded-full bg-white/10" />
                  <div className="h-4 w-full rounded-full bg-white/12" />
                  <div className="h-4 w-3/4 rounded-full bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="al-frame rounded-[26px] p-[12px] space-y-2.5">
            <div className="al-tile rounded-[14px] p-6 text-center space-y-3">
              <div className="al-well w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-[#f4f4f5]/75">
                <Bookmark className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold">Nothing saved yet</p>
                <p className="text-xs text-[#f4f4f5]/55 leading-relaxed">
                  Tap the bookmark icon or double-tap any card in the feed to save it here.
                </p>
              </div>
              <Link
                to="/feed"
                className="al-well inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[12px] text-xs font-semibold text-[#f4f4f5] hover:brightness-115 transition"
              >
                <span>Open Feed</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const formattedAnswer = formatCorrectAnswer(item);
              const savedDate = formatShortDate(item.savedAt);
              return (
                <div key={item.id} className="al-frame rounded-[26px] p-[12px]">
                  <div className="al-tile rounded-[14px] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold min-w-0">
                        <LevelEmblem levelKey={item.levelKey} size="xs" />
                        <span className="truncate">{item.category?.name}</span>
                        <span className="opacity-30">•</span>
                        <span className="capitalize text-[#f4f4f5]/55">{item.levelKey}</span>
                        {savedDate && (
                          <>
                            <span className="opacity-30">•</span>
                            <span className="text-[11px] font-mono text-[#f4f4f5]/45">{savedDate}</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeSaved(item.id)}
                        aria-label="Remove from saved"
                        className="al-well w-8 h-8 rounded-[10px] text-[#f4f4f5]/50 hover:text-rose-400 flex items-center justify-center transition shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold leading-snug">{item.prompt}</p>

                    {item.code && <CodeCard code={item.code} filename="snippet.js" />}

                    {formattedAnswer && (
                      <div className="rounded-[12px] bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 space-y-0.5">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-300/80">
                          Answer
                        </p>
                        <p className="text-xs font-mono text-emerald-200 whitespace-pre-wrap break-words">
                          {formattedAnswer}
                        </p>
                      </div>
                    )}

                    <p className="text-xs text-[#f4f4f5]/75 border-t border-white/10 pt-2.5 leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
