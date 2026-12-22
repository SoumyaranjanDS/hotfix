import { useEffect, useRef, useState } from 'react';
import { Bookmark, Flame, Home, Trophy, User } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const TABS = [
  { to: '/', label: 'Home', Icon: Home, end: true },
  { to: '/feed', label: 'Feed', Icon: Flame },
  { to: '/leaderboard', label: 'Ranks', Icon: Trophy },
  { to: '/stash', label: 'Save', Icon: Bookmark },
  { to: '/profile', label: 'Profile', Icon: User },
];

export function BottomNav() {
  const { pathname } = useLocation();
  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => (t.end ? pathname === t.to : pathname.startsWith(t.to)))
  );

  const prevIdxRef = useRef(activeIdx);
  const [morphPhase, setMorphPhase] = useState('idle'); // 'idle' | 'squeeze'

  useEffect(() => {
    if (prevIdxRef.current !== activeIdx) {
      prevIdxRef.current = activeIdx;
      setMorphPhase('squeeze');
      const timer = setTimeout(() => setMorphPhase('idle'), 170);
      return () => clearTimeout(timer);
    }
  }, [activeIdx]);

  const scaleTransform =
    morphPhase === 'squeeze' ? 'scaleX(1.24) scaleY(0.8)' : 'scaleX(1) scaleY(1)';

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 flex justify-center px-4 safe-bottom pt-3 pointer-events-none bg-gradient-to-t from-[#06090F]/95 via-[#06090F]/70 to-transparent backdrop-blur-[8px]">
      <div className="pointer-events-auto al-frame !bg-[#141720]/88 !backdrop-blur-2xl w-full max-w-[420px] rounded-[22px] p-1.5">
        <div className="relative grid grid-cols-5">
          {/* Shared morphing squeeze-slide-squash highlight button */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0.5 left-0 w-1/5 px-0.5"
            style={{
              transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
              transition: 'transform 420ms cubic-bezier(0.34, 1.45, 0.64, 1)',
            }}
          >
            <div
              className="al-tile w-full h-full rounded-[14px] ring-1 ring-white/20 brightness-115"
              style={{
                transform: scaleTransform,
                transition: 'transform 260ms cubic-bezier(0.34, 1.6, 0.64, 1)',
              }}
            />
          </div>

          {TABS.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative z-10 flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-[14px] text-[11px] font-semibold transition-colors duration-200 ${
                  isActive ? 'text-[#f4f4f5]' : 'text-[#f4f4f5]/55 hover:text-[#f4f4f5]/85'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
