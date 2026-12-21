import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import ElasticMesh from '../components/common/ElasticMesh';
import Folder from '../components/common/Folder';
import LaserFlow from '../components/common/LaserFlow';
import SignalOrb from '../components/common/SignalOrb';
import StarBorder from '../components/common/StarBorder';

const API_BASE = import.meta.env.VITE_API_URL || '';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const FOLDER_ITEMS = [
  { title: 'JS Core', description: '680+ fixes' },
  { title: 'React + DOM', description: '160+ fixes' },
  { title: 'Node + Mongo', description: '91+ fixes' },
  { title: 'DSA + System', description: '55+ fixes' },
  { title: 'Boss Gates', description: '7 ranks' },
];

const ORB_STATES = ['thinking', 'listening', 'speaking', 'idle'];

const DEMO_OPTIONS = [
  { id: 'a', label: '"32"', correct: true },
  { id: 'b', label: '5', correct: false },
  { id: 'c', label: 'NaN', correct: false },
];

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error')
    ? 'Sign-in could not be completed. Please try again.'
    : null;

  const laserSurfaceRef = useRef(null);
  const [orbIdx, setOrbIdx] = useState(0);
  const [demoPick, setDemoPick] = useState(null);
  const [demoShake, setDemoShake] = useState(false);

  const handleDemoTap = (opt) => {
    setDemoPick(opt.id);
    if (!opt.correct) {
      setDemoShake(true);
      setTimeout(() => setDemoShake(false), 380);
    }
  };

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] px-4 sm:px-6 safe-top safe-bottom relative overflow-x-hidden">
      {/* Minimal Floating Header */}
      <header className="sticky top-0 z-30 pt-3 pb-2 flex justify-center">
        <div className="al-frame w-full max-w-[460px] rounded-2xl px-3.5 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#0B1120] border border-white/15 p-1 flex items-center justify-center">
              <img src="/logo.svg" alt="hotfix" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-base tracking-tight">hotfix</span>
          </div>

          <a
            href={`${API_BASE}/api/auth/oauth/google`}
            className="px-3.5 py-1.5 rounded-xl bg-[#f4f4f5] hover:bg-white text-[#121016] text-xs font-bold flex items-center gap-2 active:scale-95 transition"
          >
            <GoogleIcon />
            <span>Sign in</span>
          </a>
        </div>
      </header>

      <main className="w-full max-w-[460px] mx-auto pb-14 space-y-8 relative z-10">
        {error && (
          <div className="al-frame rounded-2xl p-3.5 text-xs font-medium text-rose-300 border border-rose-500/35">
            {error}
          </div>
        )}

        {/* 1. Squishy 3D Hero with ElasticMesh + StarBorder CTA */}
        <section className="pt-2 flex flex-col items-center text-center space-y-3">
          <div className="w-full h-[170px] sm:h-[200px] relative">
            <ElasticMesh
              text="hotfix"
              material="jelly"
              color="#34d399"
              inflate={1}
              stiffness={0.5}
              wobble={0.75}
              theme="dark"
            />
          </div>
          <p className="text-xs sm:text-sm text-[#f4f4f5]/65 tracking-wide">
            Poke the logo. Scroll the feed. Patch real code.
          </p>
          <div className="w-full pt-1">
            <StarBorder
              as="a"
              href={`${API_BASE}/api/auth/oauth/google`}
              color="#34d399"
              duration={4}
              radius={16}
              className="w-full"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </StarBorder>
          </div>
        </section>

        {/* 2. LaserFlow + Interactive Playable Card */}
        <section className="relative h-[340px] rounded-[24px] overflow-hidden border border-white/10 bg-[#080b10]">
          <LaserFlow
            surfaceRef={laserSurfaceRef}
            beamPosition={0.5}
            color="#10b981"
            intensity={1.5}
            flare={1.3}
            spread={1.35}
            spill={0.85}
            fog={0.22}
            dust={1.2}
            theme="dark"
          />

          <div
            ref={laserSurfaceRef}
            className={`absolute left-4 right-4 top-[40%] bottom-4 rounded-[18px] bg-[#101218]/95 border border-white/12 p-4 flex flex-col justify-between ${
              demoShake ? 'animate-shake' : ''
            }`}
          >
            <div className="font-mono text-xs leading-relaxed text-white/95">
              <div className="text-[10px] text-emerald-300/80 mb-1">tap output · js learner</div>
              <code>{`const qty = "3";\nconsole.log(qty + 2);`}</code>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {DEMO_OPTIONS.map((opt) => {
                const picked = demoPick === opt.id;
                const right = picked && opt.correct;
                const wrong = picked && !opt.correct;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleDemoTap(opt)}
                    className={`py-2 rounded-[11px] font-mono text-xs font-bold border transition ${
                      right
                        ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                        : wrong
                          ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                          : 'bg-white/5 border-white/10 text-white/90 hover:bg-white/12'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {demoPick === 'a' && (
              <div className="flex items-center justify-between text-[11px] text-emerald-300 font-medium">
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>&quot;32&quot;</span>
                </span>
                <span className="font-mono">+15 XP</span>
              </div>
            )}
          </div>
        </section>

        {/* 3. Interactive Glass Folder + SignalOrb */}
        <section className="al-frame rounded-[26px] p-5 flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-2 pt-2">
            <Folder
              mode="flap"
              variant="glass"
              color="#10b981"
              label="Tracks"
              items={FOLDER_ITEMS}
              size={0.95}
              theme="dark"
            />
            <span className="text-[11px] text-[#f4f4f5]/50 pt-2">
              Tap folder &amp; drag cards out
            </span>
          </div>

          <div className="w-full h-px bg-white/10" />

          <div className="flex items-center justify-between w-full gap-4 px-1">
            <SignalOrb
              state={ORB_STATES[orbIdx]}
              size={112}
              color="#059669"
              highlight="#6ee7b7"
              onClick={() => setOrbIdx((i) => (i + 1) % ORB_STATES.length)}
            />
            <div className="flex-1 space-y-2">
              <div className="text-xs font-mono text-emerald-300 uppercase tracking-wider">
                {ORB_STATES[orbIdx]}
              </div>
              <p className="text-xs text-[#f4f4f5]/70 leading-relaxed">
                7 ranks, 19 styles, offline PWA. Tap the orb or jump straight in.
              </p>
            </div>
          </div>

          <StarBorder
            as="a"
            href={`${API_BASE}/api/auth/oauth/google`}
            color="#34d399"
            duration={4}
            radius={16}
            className="w-full"
          >
            <GoogleIcon />
            <span>Start Practicing</span>
          </StarBorder>
        </section>
      </main>
    </div>
  );
}
