import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUp, Github, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const REPO_URL = 'https://github.com/SoumyaranjanDS/hotfix';

function GiveAStarButton() {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.a
      href={REPO_URL}
      target="_blank"
      rel="noreferrer noopener"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      className="relative inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-amber-400/35 bg-amber-400/10 hover:bg-amber-400/15 text-amber-300 text-xs font-mono font-semibold transition-colors"
    >
      <motion.span
        animate={hovered ? { rotate: [0, -18, 22, 0], scale: [1, 1.28, 1.12, 1] } : { rotate: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="inline-flex"
      >
        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
      </motion.span>
      <span>Give a Star</span>
    </motion.a>
  );
}

export function Footer8() {
  const { user, openAuthModal } = useAuth();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="pt-12 pb-6 border-t border-white/10 flex flex-col items-center text-center space-y-6">
      <button
        type="button"
        onClick={scrollToTop}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/12 bg-white/5 hover:bg-white/10 text-xs font-mono text-[#F5F0DE]/75 hover:text-white transition"
      >
        <ArrowUp className="w-3.5 h-3.5" />
        <span>Back to top</span>
      </button>

      <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-mono text-[#F5F0DE]/60">
        <Link to="/tracks" className="hover:text-[#F5F0DE] transition">
          Tracks
        </Link>
        {user ? (
          <>
            <Link to="/leaderboard" className="hover:text-[#F5F0DE] transition">
              Leaderboard
            </Link>
            <Link to="/profile" className="hover:text-[#F5F0DE] transition">
              Profile
            </Link>
          </>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal()}
            className="hover:text-[#F5F0DE] transition"
          >
            Sign in
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="GitHub Repository"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/12 bg-white/5 hover:bg-white/10 text-xs font-mono text-[#F5F0DE]/80 hover:text-white transition"
        >
          <Github className="w-3.5 h-3.5" />
          <span>SoumyaranjanDS/hotfix</span>
        </a>

        <GiveAStarButton />
      </div>

      <p className="text-[11px] font-mono text-[#F5F0DE]/40">
        © {new Date().getFullYear()} hotfix · Built for engineers who ship.
      </p>
    </footer>
  );
}
