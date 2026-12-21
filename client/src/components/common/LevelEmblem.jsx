const LEVEL_META = {
  learner: {
    label: 'Learner',
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.14)',
    ring: 'rgba(56, 189, 248, 0.35)',
  },
  intern: {
    label: 'Intern',
    color: '#2DD4BF',
    bg: 'rgba(45, 212, 191, 0.14)',
    ring: 'rgba(45, 212, 191, 0.35)',
  },
  junior: {
    label: 'Junior Dev',
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.14)',
    ring: 'rgba(52, 211, 153, 0.35)',
  },
  sde1: {
    label: 'SDE-1',
    color: '#7CFF67',
    bg: 'rgba(124, 255, 103, 0.14)',
    ring: 'rgba(124, 255, 103, 0.35)',
  },
  sde2: {
    label: 'SDE-2',
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.14)',
    ring: 'rgba(251, 191, 36, 0.35)',
  },
  senior: {
    label: 'Senior',
    color: '#60A5FA',
    bg: 'rgba(96, 165, 250, 0.14)',
    ring: 'rgba(96, 165, 250, 0.35)',
  },
  staff: {
    label: 'Staff',
    color: '#E4E4E7',
    bg: 'rgba(228, 228, 231, 0.16)',
    ring: 'rgba(228, 228, 231, 0.4)',
  },
};

function EmblemGlyph({ levelKey, className = 'w-4 h-4' }) {
  switch (levelKey) {
    case 'learner':
      // Four-point spark
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3L14.4 9.6L21 12L14.4 14.4L12 21L9.6 14.4L3 12L9.6 9.6L12 3Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'intern':
      // Terminal prompt >_
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 8L10.5 12L6 16M12.5 16H18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'junior':
      // Code brackets < />
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 7.5L4 12L8.5 16.5M15.5 7.5L20 12L15.5 16.5M13.2 6.5L10.8 17.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sde1':
      // Precision bolt
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M13 3L5.5 13.5H12L11 21L18.5 10.5H12L13 3Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sde2':
      // Layered shield
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.5L19 6.5V12.2C19 16.4 15.9 19.6 12 20.8C8.1 19.6 5 16.4 5 12.2V6.5L12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 12L11.2 13.7L14.8 10"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'senior':
      // Faceted diamond prism
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6.5 4.5H17.5L21 9.5L12 20L3 9.5L6.5 4.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M3 9.5H21M12 4.5L9.5 9.5L12 20L14.5 9.5L12 4.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'staff':
    default:
      // Architectural orbit / crown
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.9" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.8"
            transform="rotate(-25 12 12)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.8"
            transform="rotate(25 12 12)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
  }
}

export function LevelEmblem({ levelKey = 'learner', size = 'md', showLabel = false, locked = false }) {
  const meta = LEVEL_META[levelKey] || LEVEL_META.learner;
  const sizes = {
    xs: { box: 'w-6 h-6 rounded-lg', icon: 'w-3.5 h-3.5' },
    sm: { box: 'w-7 h-7 rounded-[9px]', icon: 'w-3.5 h-3.5' },
    md: { box: 'w-8 h-8 rounded-[10px]', icon: 'w-4 h-4' },
  };
  const s = sizes[size] || sizes.md;

  const badge = (
    <span
      className={`${s.box} inline-flex items-center justify-center shrink-0 transition`}
      style={{
        color: locked ? 'rgba(244,244,245,0.4)' : meta.color,
        background: locked ? 'rgba(255,255,255,0.06)' : meta.bg,
        boxShadow: locked
          ? 'inset 0 0 0 1px rgba(255,255,255,0.08)'
          : `inset 0 0 0 1px ${meta.ring}, 0 4px 12px -4px ${meta.bg}`,
      }}
    >
      <EmblemGlyph levelKey={levelKey} className={s.icon} />
    </span>
  );

  if (!showLabel) return badge;

  return (
    <span className="inline-flex items-center gap-1.5">
      {badge}
      <span className="text-xs font-semibold text-[#f4f4f5]/85">{meta.label}</span>
    </span>
  );
}
