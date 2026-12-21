export function StarBorder({
  as: Component = 'button',
  color = '#34d399',
  duration = 4,
  radius = 16,
  backgroundColor = '#141418',
  textColor = '#f4f4f5',
  className = '',
  children,
  ...props
}) {
  return (
    <Component
      className={`group relative inline-flex items-center justify-center overflow-hidden p-[1.5px] transition active:scale-[0.985] ${className}`}
      style={{ borderRadius: `${radius}px` }}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-120%] animate-spin"
        style={{
          animationDuration: `${duration}s`,
          background: `conic-gradient(from 0deg, transparent 0deg 260deg, ${color} 310deg, #ffffff 340deg, transparent 360deg)`,
        }}
      />
      <span
        className="relative z-10 flex w-full items-center justify-center gap-2.5 px-5 py-3.5 font-semibold text-sm"
        style={{
          borderRadius: `${Math.max(4, radius - 1.5)}px`,
          background: backgroundColor,
          color: textColor,
        }}
      >
        {children}
      </span>
    </Component>
  );
}
export default StarBorder;
