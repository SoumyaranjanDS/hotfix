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
        { label: 'Quick Feed', href: '/feed' },
        { label: 'Leaderboard', href: '/leaderboard' },
        { label: 'Placement Quiz', href: '/placement' },
        { label: 'Saved Stash', href: '/stash' },
      ],
    },
    {
      label: 'Tracks',
      description: 'Jump straight into a stack.',
      links: [
        { label: 'JavaScript', href: '/feed?category=js' },
        { label: 'React', href: '/feed?category=react' },
        { label: 'Node & Express', href: '/feed?category=node' },
        { label: 'MongoDB', href: '/feed?category=mongo' },
      ],
    },
    {
      label: 'Account',
      description: user ? `@${user.username} · ${user.gamification?.currentStreak ?? 0}d streak` : 'Manage your profile',
      links: [
        { label: 'Home', href: '/' },
        { label: 'Profile', href: '/profile' },
        ...(user?.role === 'admin' ? [{ label: 'Admin', href: '/admin' }] : []),
        {
          label: 'Sign out',
          onClick: () => void logout(),
        },
      ],
    },
  ];

  const cta =
    location.pathname === '/feed'
      ? { label: 'Home', href: '/' }
      : { label: 'Open Feed', href: '/feed' };

  const logoElement = (
    <span className="inline-flex items-center">
      <span className="h-8 w-8 rounded-xl overflow-hidden bg-[#0B1120] ring-1 ring-white/20 shadow-[0_2px_10px_rgba(0,0,0,0.45)] flex items-center justify-center">
        <img
          src="/hotfix-logo.jpg"
          alt="hotfix"
          className="w-full h-full object-cover scale-105"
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
