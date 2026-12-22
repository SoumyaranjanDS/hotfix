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
  const { user, logout, openAuthModal } = useAuth();
  const location = useLocation();

  const authOrHref = (href) => (user ? { href } : { onClick: () => openAuthModal() });

  const items = [
    {
      label: 'Practice',
      description: 'Level-wise developer tickets from Learner to Staff.',
      links: [
        { label: 'Quick Feed', ...authOrHref('/feed') },
        { label: 'Tracks & Syllabus', href: '/tracks' },
        { label: 'Leaderboard', ...authOrHref('/leaderboard') },
        { label: 'Saved Stash', ...authOrHref('/stash') },
      ],
    },
    {
      label: 'Tracks',
      description: 'Jump straight into a stack.',
      links: [
        { label: 'JavaScript', ...authOrHref('/feed?category=js') },
        { label: 'React', ...authOrHref('/feed?category=react') },
        { label: 'Node & Express', ...authOrHref('/feed?category=node') },
        { label: 'MongoDB', ...authOrHref('/feed?category=mongo') },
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
            { label: 'Sign in', onClick: () => openAuthModal() },
          ],
    },
  ];

  const cta = !user
    ? { label: 'Sign in', onClick: () => openAuthModal() }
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
