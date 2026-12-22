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
    <span className="inline-flex items-center gap-2 font-bold text-base tracking-tight">
      <span className="w-7 h-7 rounded-lg bg-[#0B1120] border border-white/15 p-1 flex items-center justify-center">
        <img src="/logo.svg" alt="" className="w-full h-full object-contain" />
      </span>
      <span>hotfix</span>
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
