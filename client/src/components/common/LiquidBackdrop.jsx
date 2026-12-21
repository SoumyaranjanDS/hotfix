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

export function LiquidBackdrop({ state = 'idle' }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Low-opacity 3D volumetric Plasma background */}
      <div className="absolute inset-0">
        <Plasma
          color={PLASMA_COLOR[state] || PLASMA_COLOR.idle}
          speed={0.85}
          direction="forward"
          scale={1}
          twist={1}
          softness={0.55}
          shine={0.9}
          opacity={0.22}
          quality={0.65}
          mouseInteractive={true}
        />
      </div>

      {/* Top Aurora shifted slightly higher with increased wave amplitude */}
      <div className="absolute -top-10 inset-x-0 h-[64vh] sm:h-[620px]">
        <Aurora
          colorStops={STOPS[state] || STOPS.idle}
          amplitude={1.45}
          blend={0.5}
          height={0.45}
          speed={1}
          glow={0.65}
          scale={1}
          brightness={1}
          layers={1}
          direction="top"
          opacity={0.95}
          mouseInteraction
          intro
          lightMode={false}
        />
      </div>
    </div>
  );
}
