import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CardNav } from './CardNav';

function RouterLink({ href, children, ...props }) {
  return (
    <Link to={href} {...props}>
      {children}
    </Link>
  );
}

export function HotfixCardNav({ maxWidth = 420 }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const items = [
    {
      label: 'Practice',
      description: 'Level-wise developer tickets from Learner to Staff.',
      links: [
        { label: 'Quick Feed', href: user ? '/feed' : '/auth' },
        { label: 'Tracks & Syllabus', href: '/tracks' },
        { label: 'Leaderboard', href: user ? '/leaderboard' : '/auth' },
        { label: 'Saved Stash', href: user ? '/stash' : '/auth' },
      ],
    },
    {
      label: 'Tracks',
      description: 'Jump straight into a stack.',
      links: [
        { label: 'JavaScript', href: user ? '/feed?category=js' : '/auth' },
        { label: 'React', href: user ? '/feed?category=react' : '/auth' },
        { label: 'Node & Express', href: user ? '/feed?category=node' : '/auth' },
        { label: 'MongoDB', href: user ? '/feed?category=mongo' : '/auth' },
      ],
    },
    {
      label: 'Account',
      description: user ? `@${user.username} · ${user.gamification?.currentStreak ?? 0}d streak` : 'Sign in to save progress',
      links: user
        ? [
            { label: 'Home', href: '/' },
            { label: 'Profile', href: '/profile' },
            ...(user.role === 'admin' ? [{ label: 'Admin', href: '/admin' }] : []),
            {
              label: 'Sign out',
              onClick: () => void logout(),
            },
          ]
        : [
            { label: 'Home', href: '/' },
            { label: 'Sign in', href: '/auth' },
          ],
    },
  ];

  const cta = !user
    ? { label: 'Sign in', href: '/auth' }
    : location.pathname === '/feed'
      ? { label: 'Home', href: '/' }
      : { label: 'Open Feed', href: '/feed' };

  const logoElement = (
    <span className="inline-flex items-center">
      <span className="h-8 w-8 rounded-xl overflow-hidden bg-[#0B1120] p-1.5 ring-1 ring-white/20 shadow-[0_2px_10px_rgba(0,0,0,0.45)] flex items-center justify-center">
        <img
          src="/logo.svg"
          alt="hotfix"
          className="w-full h-full object-contain"
        />
      </span>
    </span>
  );

  return (
    <CardNav
      logo={logoElement}
      logoAlt="hotfix"
      logoHref="/"
      items={items}
      cta={cta}
      theme="dark"
      surface="glass"
      cardEffect="rise"
      openOn="click"
      maxWidth={maxWidth}
      linkComponent={RouterLink}
    />
  );
}
