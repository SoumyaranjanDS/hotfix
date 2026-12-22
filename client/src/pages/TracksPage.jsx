import { Link, useNavigate } from 'react-router-dom';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { useAuth } from '../context/AuthContext';
import { LEVEL_METADATA, QUESTION_FORMATS, TRACK_METADATA } from '../lib/curriculum';

export function TracksPage() {
  const { user, openAuthModal } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] px-4 safe-top pb-28 relative overflow-x-hidden">
      <div className="max-w-[440px] mx-auto space-y-8 relative z-10">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={440} />
        </div>

        <header className="space-y-2 border-b border-white/10 pb-5">
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#7BA0FF]">
            Curriculum Index
          </p>
          <h1 className="text-2xl font-bold tracking-tight">
            8 Engineering Tracks, 7 Career Levels
          </h1>
          <p className="text-xs text-[#f4f4f5]/60 leading-relaxed">
            Every track progresses from Learner fundamentals to Staff architecture. Switch levels
            anytime or auto-advance at 45% solved + 80% accuracy.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[#f4f4f5]/50">
            Tracks
          </h2>
          <div className="divide-y divide-white/8 border-y border-white/8">
            {TRACK_METADATA.map((track, idx) => (
              <div key={track.slug} className="py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="text-xs font-mono text-[#7BA0FF] pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#f4f4f5]">{track.name}</h3>
                    <p className="text-xs text-[#f4f4f5]/55 leading-snug mt-0.5">
                      {track.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (user ? navigate(`/feed?category=${track.slug}`) : openAuthModal())}
                  className="text-xs font-mono text-[#7BA0FF] hover:text-white transition shrink-0 pt-0.5"
                >
                  Open →
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[#f4f4f5]/50">
            Career Levels
          </h2>
          <div className="border-l border-white/12 ml-2 pl-4 space-y-4">
            {LEVEL_METADATA.map((lvl, idx) => (
              <div key={lvl.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#f4f4f5]">
                    <span className="font-mono text-xs text-[#7BA0FF] mr-2">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {lvl.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => (user ? navigate(`/feed?level=${lvl.key}`) : openAuthModal())}
                    className="text-[11px] font-mono text-[#f4f4f5]/55 hover:text-[#7BA0FF] transition"
                  >
                    Practice →
                  </button>
                </div>
                <p className="text-xs text-[#f4f4f5]/55 leading-relaxed">{lvl.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[#f4f4f5]/50">
            Interactive Formats
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/8 pt-3">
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

        {!user && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="block w-full py-3 px-4 rounded-md bg-[#1F4FFF] hover:bg-[#325EFF] text-white text-center text-sm font-semibold transition"
            >
              Sign in to start tracking progress
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
