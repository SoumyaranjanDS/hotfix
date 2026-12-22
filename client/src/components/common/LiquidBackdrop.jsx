import { useEffect, useState } from 'react';
import { Aurora } from './Aurora';
import { Plasma } from './Plasma';

const STOPS = {
  idle: ['#059669', '#7cff67', '#10b981'],
  correct: ['#10B981', '#7cff67', '#34d399'],
  wrong: ['#F43F5E', '#FB923C', '#E11D48'],
};

const PLASMA_COLOR = {
  idle: '#34d399',
  correct: '#10b981',
  wrong: '#f43f5e',
};

function useLowPowerMode() {
  const [lowPower, setLowPower] = useState(() => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    const narrow = window.innerWidth < 768;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return Boolean(coarse || narrow || reduced);
  });

  useEffect(() => {
    const onResize = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      const narrow = window.innerWidth < 768;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      setLowPower(Boolean(coarse || narrow || reduced));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return lowPower;
}

export function LiquidBackdrop({ state = 'idle' }) {
  const lowPower = useLowPowerMode();
  const accent = PLASMA_COLOR[state] || PLASMA_COLOR.idle;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* On small/touch devices, use a zero-GPU-cost CSS ambient glow instead of the 60-step 3D Plasma raymarcher */}
      {lowPower ? (
        <div
          className="absolute inset-0 transition-colors duration-700"
          style={{
            background: `radial-gradient(90% 60% at 50% 65%, ${accent}24 0%, transparent 72%)`,
          }}
        />
      ) : (
        <div className="absolute inset-0">
          <Plasma
            color={accent}
            speed={0.85}
            direction="forward"
            scale={1}
            twist={1}
            softness={0.55}
            shine={0.9}
            opacity={0.22}
            quality={0.45}
            dpr={1}
            mouseInteractive={true}
          />
        </div>
      )}

      {/* Top Aurora capped at dpr=1 on mobile for 60fps performance */}
      <div className="absolute -top-10 inset-x-0 h-[56vh] sm:h-[620px]">
        <Aurora
          colorStops={STOPS[state] || STOPS.idle}
          amplitude={1.45}
          blend={0.5}
          height={0.45}
          speed={lowPower ? 0.7 : 1}
          glow={0.65}
          scale={1}
          brightness={1}
          layers={1}
          direction="top"
          opacity={0.95}
          dpr={lowPower ? 1 : 1.5}
          mouseInteraction={!lowPower}
          intro
          lightMode={false}
        />
      </div>
    </div>
  );
}
