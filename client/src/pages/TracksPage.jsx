import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { useAuth } from '../context/AuthContext';
import { LEVEL_METADATA, TRACK_METADATA } from '../lib/curriculum';

const EASE = [0.22, 1, 0.36, 1];

export function TracksPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedSlug, setSelectedSlug] = useState(TRACK_METADATA[0].slug);

  const activeTrack =
    TRACK_METADATA.find((t) => t.slug === selectedSlug) || TRACK_METADATA[0];

  return (
    <div className="min-h-dvh w-full text-[#F3EEE3] px-5 safe-top pb-32 relative overflow-x-hidden">
      <div className="max-w-4xl mx-auto space-y-14 relative z-10">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={896} />
        </div>

        <header className="pt-4">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06]"
          >
            Engineering Tracks
          </motion.h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Track List */}
          <div className="md:col-span-4 divide-y divide-white/10 border-y border-white/10">
            {TRACK_METADATA.map((track) => {
              const active = track.slug === activeTrack.slug;
              return (
                <button
                  key={track.slug}
                  type="button"
                  onClick={() => setSelectedSlug(track.slug)}
                  className={`w-full py-3.5 px-2 text-left flex items-center justify-between transition ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-[#F3EEE3]/50 hover:text-[#F3EEE3]/85'
                  }`}
                >
                  <span className="text-base">{track.name}</span>
                  <span
                    className={`font-mono text-xs ${
                      active ? 'text-[#60A5FA]' : 'opacity-0'
                    }`}
                  >
                    ●
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Track Detail */}
          <motion.div
            key={activeTrack.slug}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="md:col-span-8 rounded-2xl border border-white/10 bg-[#0A0F1A]/80 p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">{activeTrack.name}</h2>
              <p className="text-sm text-[#F3EEE3]/65 leading-relaxed">
                {activeTrack.description}
              </p>
            </div>

            <div className="divide-y divide-white/8 border-t border-white/8">
              {LEVEL_METADATA.map((lvl, idx) => (
                <div
                  key={lvl.key}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F3EEE3]">
                      <span className="font-mono text-xs text-[#7BA0FF] mr-2.5">
                        0{idx + 1}
                      </span>
                      {lvl.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        user ? `/feed?category=${activeTrack.slug}&level=${lvl.key}` : '/auth'
                      )
                    }
                    className="font-mono text-xs text-[#7BA0FF] hover:text-white transition shrink-0"
                  >
                    Practice →
                  </button>
                </div>
              ))}
            </div>

            {!user && (
              <Link
                to="/auth"
                className="inline-block px-5 py-3 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white text-sm font-semibold transition"
              >
                Sign in to Start →
              </Link>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
