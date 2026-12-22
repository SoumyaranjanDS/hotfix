import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { useAuth } from '../context/AuthContext';
import { LEVEL_METADATA } from '../lib/curriculum';

const EASE = [0.22, 1, 0.36, 1];

export function RoadmapPage() {
  const { user } = useAuth();
  const [activeIdx, setActiveIdx] = useState(0);
  const current = LEVEL_METADATA[activeIdx] || LEVEL_METADATA[0];

  return (
    <div className="min-h-dvh w-full text-[#F3EEE3] px-5 safe-top pb-32 relative overflow-x-hidden">
      <div className="max-w-4xl mx-auto space-y-16 relative z-10">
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
            Career Progression
          </motion.h1>
        </header>

        {/* Interactive 7-Tier Timeline Scrubber */}
        <section className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {LEVEL_METADATA.map((lvl, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={lvl.key}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`relative px-3 py-3 rounded-xl border text-left transition ${
                    active
                      ? 'border-[#60A5FA]/60 bg-[#1F4FFF]/15 text-white'
                      : 'border-white/10 bg-white/[0.02] text-[#F3EEE3]/55 hover:border-white/25'
                  }`}
                >
                  <span className="block font-mono text-xs text-[#7BA0FF]">
                    0{idx + 1}
                  </span>
                  <span className="block text-sm font-semibold mt-1 truncate">
                    {lvl.name}
                  </span>
                </button>
              );
            })}
          </div>

          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="rounded-2xl border border-white/10 bg-[#0A0F1A]/80 p-8 space-y-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {current.name}
              </h2>
              <span className="font-mono text-sm text-[#7BA0FF]">
                45% solved + 80% accuracy → Next tier
              </span>
            </div>

            <p className="text-base text-[#F3EEE3]/75 leading-relaxed max-w-2xl">
              {current.description}
            </p>

            <div className="pt-2 flex items-center gap-4">
              <Link
                to={user ? `/feed?level=${current.key}` : '/auth'}
                className="px-5 py-3 rounded-xl bg-[#1F4FFF] hover:bg-[#325EFF] text-white text-sm font-semibold transition"
              >
                {user ? `Practice ${current.name} →` : 'Sign in to Start →'}
              </Link>
              <Link
                to="/tracks"
                className="text-sm font-medium text-[#F3EEE3]/70 hover:text-white transition"
              >
                Browse Tracks →
              </Link>
            </div>
          </motion.div>
        </section>

        {/* XP Curve Overview */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-white/10 pt-10">
          <div className="space-y-2">
            <p className="font-mono text-2xl font-bold text-[#F3EEE3]">1.0x – 2.5x</p>
            <p className="text-sm text-[#F3EEE3]/65">Style complexity XP multiplier</p>
          </div>
          <div className="space-y-2">
            <p className="font-mono text-2xl font-bold text-[#F3EEE3]">45%</p>
            <p className="text-sm text-[#F3EEE3]/65">Minimum questions solved per tier</p>
          </div>
          <div className="space-y-2">
            <p className="font-mono text-2xl font-bold text-[#F3EEE3]">0</p>
            <p className="text-sm text-[#F3EEE3]/65">Repeated questions once solved</p>
          </div>
        </section>
      </div>
    </div>
  );
}
