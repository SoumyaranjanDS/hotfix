import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function buildPathFromNumbers(template, nums) {
  let i = 0;
  return template.replace(/#/g, () => nums[i++].toFixed(2));
}

function createPathMorph(el, template, fromNums, toNums) {
  const state = { t: 0 };
  const update = () => {
    const current = new Array(fromNums.length);
    for (let i = 0; i < fromNums.length; i++) {
      current[i] = fromNums[i] + (toNums[i] - fromNums[i]) * state.t;
    }
    el.setAttribute('d', buildPathFromNumbers(template, current));
  };
  return { state, update };
}

function buildRingPath(cx, cy, rOut, rIn) {
  const ro = Math.max(0.01, rOut).toFixed(2);
  const ri = Math.max(0.01, rIn).toFixed(2);
  const outer = `M ${cx} ${(cy - rOut).toFixed(2)} A ${ro} ${ro} 0 1 0 ${cx} ${(cy + rOut).toFixed(2)} A ${ro} ${ro} 0 1 0 ${cx} ${(cy - rOut).toFixed(2)} Z`;
  const inner = `M ${cx} ${(cy - rIn).toFixed(2)} A ${ri} ${ri} 0 1 0 ${cx} ${(cy + rIn).toFixed(2)} A ${ri} ${ri} 0 1 0 ${cx} ${(cy - rIn).toFixed(2)} Z`;
  return `${outer} ${inner}`;
}

function quadBezier(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

const H_TPL = 'M # # L # # C # # # # # # C # # # # # # L # #';
const H_START = [244, 150, 244, 172, 244, 185, 244, 198, 244, 210, 244, 220, 244, 230, 244, 240, 244, 240];
const H_END = [244, 102, 244, 172, 258, 152, 274, 146, 294, 146, 318, 146, 334, 166, 334, 192, 334, 240];

const T_STEM_TPL = 'M # # L # # C # # # # # # L # #';
const T_STEM_START = [510, 150, 510, 212, 510, 222, 510, 232, 510, 240, 510, 240];
const T_STEM_END = [510, 114, 510, 212, 510, 230, 520, 240, 536, 240, 544, 240];

const T_BAR_TPL = 'M # # L # #';
const T_BAR_START = [510, 150, 510, 150];
const T_BAR_END = [488, 150, 538, 150];

const F_STEM_TPL = 'M # # L # # C # # # # # # L # #';
const F_STEM_START = [594, 240, 594, 150, 594, 150, 594, 150, 594, 150, 594, 150];
const F_STEM_END = [594, 240, 594, 134, 594, 112, 606, 102, 624, 102, 632, 102];

const F_BAR_TPL = 'M # # L # #';
const F_BAR_START = [594, 150, 594, 150];
const F_BAR_END = [572, 150, 622, 150];

const I_STEM_TPL = 'M # # L # #';
const I_STEM_START = [666, 168, 666, 240];
const I_STEM_END = [666, 154, 666, 240];

const X_ARM_START = 34;
const X_ARM_END = 59.4;

const BUG_OFFSETS = [
  { x: -6, y: 7 },
  { x: 5, y: -6 },
  { x: -4, y: 8 },
  { x: 6, y: -5 },
  { x: -5, y: 6 },
  { x: 7, y: -7 },
];

let hasPlayedLogoIntro = false;

export function HotfixLogoAnimation({ className = '' }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const q = (sel) => root.querySelector(sel);
    const elLockup = q('#hf-logo-lockup');
    const elRipple = q('#hf-dot-ripple');
    const elIDotWrap = q('#hf-i-dot-wrap');
    const elIDot = q('#hf-i-dot');

    const elHWrap = q('#hf-h-wrap');
    const elH = q('#hf-h');
    const elOWrap = q('#hf-o-wrap');
    const elO = q('#hf-o');
    const elT = q('#hf-t');
    const elTStem = q('#hf-t-stem');
    const elTBar = q('#hf-t-bar');
    const elF = q('#hf-f');
    const elFStem = q('#hf-f-stem');
    const elFBar = q('#hf-f-bar');
    const elIWrap = q('#hf-i-wrap');
    const elIStem = q('#hf-i-stem');
    const elXWrap = q('#hf-x-wrap');
    const elXRotator = q('#hf-x-rotator');
    const elXBarA = q('#hf-x-bar-a');
    const elXBarB = q('#hf-x-bar-b');

    const elBracketLeftWrap = q('#hf-bracket-left-wrap');
    const elBracketRightWrap = q('#hf-bracket-right-wrap');
    const elBracketLeft = q('#hf-bracket-left');
    const elBracketRight = q('#hf-bracket-right');
    const elLightSweep = q('#hf-light-sweep');

    const letterWraps = [elHWrap, elOWrap, elT, elF, elIWrap, elXWrap];
    const bracketLeftLen = elBracketLeft.getTotalLength();
    const bracketRightLen = elBracketRight.getTotalLength();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (hasPlayedLogoIntro || prefersReduced) {
        gsap.set(elLockup, { scale: 1, opacity: 1, svgOrigin: '500 180' });
        gsap.set(elXRotator, { rotation: 45, svgOrigin: '742 197' });
        elXBarA.setAttribute(
          'd',
          `M 742 ${(197 - X_ARM_END).toFixed(2)} L 742 ${(197 + X_ARM_END).toFixed(2)}`
        );
        elXBarB.setAttribute(
          'd',
          `M ${(742 - X_ARM_END).toFixed(2)} 197 L ${(742 + X_ARM_END).toFixed(2)} 197`
        );
        if (!hasPlayedLogoIntro && prefersReduced) {
          hasPlayedLogoIntro = true;
          gsap.fromTo(elLockup, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' });
        }
        return;
      }

      hasPlayedLogoIntro = true;

      const hMorph = createPathMorph(elH, H_TPL, H_START, H_END);
      const tStemMorph = createPathMorph(elTStem, T_STEM_TPL, T_STEM_START, T_STEM_END);
      const tBarMorph = createPathMorph(elTBar, T_BAR_TPL, T_BAR_START, T_BAR_END);
      const fStemMorph = createPathMorph(elFStem, F_STEM_TPL, F_STEM_START, F_STEM_END);
      const fBarMorph = createPathMorph(elFBar, F_BAR_TPL, F_BAR_START, F_BAR_END);
      const iStemMorph = createPathMorph(elIStem, I_STEM_TPL, I_STEM_START, I_STEM_END);
      const oState = { rOut: 34, rIn: 0.01 };
      const xState = { arm: X_ARM_START };
      const dotArc = { t: 0 };

      const updateO = () =>
        elO.setAttribute('d', buildRingPath(414, 193, oState.rOut, oState.rIn));
      const updateX = () => {
        elXBarA.setAttribute(
          'd',
          `M 742 ${(197 - xState.arm).toFixed(2)} L 742 ${(197 + xState.arm).toFixed(2)}`
        );
        elXBarB.setAttribute(
          'd',
          `M ${(742 - xState.arm).toFixed(2)} 197 L ${(742 + xState.arm).toFixed(2)} 197`
        );
      };
      const updateDotArc = () => {
        const pt = quadBezier({ x: 500, y: 180 }, { x: 605, y: 42 }, { x: 666, y: 74 }, dotArc.t);
        elIDot.setAttribute('cx', pt.x.toFixed(2));
        elIDot.setAttribute('cy', pt.y.toFixed(2));
      };

      const tl = gsap.timeline();

      tl.call(() => {
        hMorph.state.t = 0; hMorph.update();
        tStemMorph.state.t = 0; tStemMorph.update();
        tBarMorph.state.t = 0; tBarMorph.update();
        fStemMorph.state.t = 0; fStemMorph.update();
        fBarMorph.state.t = 0; fBarMorph.update();
        iStemMorph.state.t = 0; iStemMorph.update();
        oState.rOut = 34; oState.rIn = 0.01; updateO();
        xState.arm = X_ARM_START; updateX();
      }, null, 0);

      tl.set(elLockup, { scale: 0.98, opacity: 1, svgOrigin: '500 180' }, 0);
      tl.set(elIDot, { attr: { cx: 500, cy: 180 } }, 0);
      tl.set(elIDotWrap, { x: 0, y: 0, scaleX: 0, scaleY: 0, opacity: 1, svgOrigin: '500 180' }, 0);
      tl.set(elRipple, { attr: { cx: 500, cy: 180 }, scale: 1, opacity: 0, svgOrigin: '500 180' }, 0);

      letterWraps.forEach((wrap, idx) => {
        tl.set(wrap, {
          x: BUG_OFFSETS[idx].x,
          y: BUG_OFFSETS[idx].y,
          scaleX: 0.65,
          scaleY: 0.65,
          opacity: 0,
          transformOrigin: '50% 100%',
        }, 0);
      });
      tl.set(elXRotator, { rotation: 0, svgOrigin: '742 197' }, 0);
      tl.set(elBracketLeftWrap, { x: -100, scale: 1, opacity: 0, svgOrigin: '253 223' }, 0);
      tl.set(elBracketRightWrap, { x: 100, scale: 1, opacity: 0, svgOrigin: '293 223' }, 0);
      tl.set(elBracketLeft, { strokeDasharray: bracketLeftLen, strokeDashoffset: bracketLeftLen }, 0);
      tl.set(elBracketRight, { strokeDasharray: bracketRightLen, strokeDashoffset: bracketRightLen }, 0);
      tl.set(elLightSweep, { x: -160, opacity: 0 }, 0);

      // 0.00-0.35s: Commit node + ripple
      tl.to(elIDotWrap, { scaleX: 1, scaleY: 1, duration: 0.32, ease: 'back.out(1.4)' }, 0.0);
      tl.fromTo(
        elRipple,
        { scale: 1, opacity: 0.5, svgOrigin: '500 180' },
        { scale: 2.2, opacity: 0, duration: 0.35, ease: 'power2.out' },
        0.04
      );

      // 0.35-0.90s: Dot arc + 6 primitives enter
      tl.to(dotArc, { t: 1, duration: 0.55, ease: 'power2.inOut', onUpdate: updateDotArc }, 0.35);
      tl.to(elIDotWrap, {
        scaleX: 0.7,
        scaleY: 0.7,
        opacity: 0.65,
        duration: 0.55,
        ease: 'power2.inOut',
        svgOrigin: '666 74',
      }, 0.35);
      tl.to(elLockup, { scale: 1, duration: 4.15, ease: 'power1.out' }, 0.35);

      letterWraps.forEach((wrap, idx) => {
        tl.to(wrap, {
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          duration: 0.32,
          ease: 'power3.out',
        }, 0.38 + idx * 0.06);
      });

      // 0.90-2.10s: Shape morph phase
      const morphStart = 0.9;
      const morphDur = 0.7;
      const morphStagger = 0.09;

      tl.to(hMorph.state, { t: 1, duration: morphDur, ease: 'power3.inOut', onUpdate: hMorph.update }, morphStart);
      tl.to(oState, { rOut: 57, rIn: 29, duration: morphDur, ease: 'power3.inOut', onUpdate: updateO }, morphStart + morphStagger);
      tl.to(tStemMorph.state, { t: 1, duration: morphDur, ease: 'power3.inOut', onUpdate: tStemMorph.update }, morphStart + 2 * morphStagger);
      tl.to(tBarMorph.state, { t: 1, duration: morphDur * 0.85, ease: 'power3.inOut', onUpdate: tBarMorph.update }, morphStart + 2 * morphStagger + 0.08);
      tl.to(fStemMorph.state, { t: 1, duration: morphDur, ease: 'power3.inOut', onUpdate: fStemMorph.update }, morphStart + 3 * morphStagger);
      tl.to(fBarMorph.state, { t: 1, duration: morphDur * 0.85, ease: 'power3.inOut', onUpdate: fBarMorph.update }, morphStart + 3 * morphStagger + 0.08);
      tl.to(iStemMorph.state, { t: 1, duration: morphDur * 0.75, ease: 'power3.inOut', onUpdate: iStemMorph.update }, morphStart + 4 * morphStagger);
      tl.to(elXRotator, { rotation: 45, duration: morphDur, ease: 'power3.inOut', svgOrigin: '742 197' }, morphStart + 5 * morphStagger);
      tl.to(xState, { arm: X_ARM_END, duration: morphDur, ease: 'power3.inOut', onUpdate: updateX }, morphStart + 5 * morphStagger);

      // 2.10-2.60s: The Fix Moment
      tl.to(letterWraps, { x: 0, y: 0, duration: 0.35, ease: 'power4.out' }, 2.1);
      tl.to(letterWraps, { scaleY: 0.98, duration: 0.12, ease: 'power2.out' }, 2.1);
      tl.to(letterWraps, { scaleY: 1, duration: 0.28, ease: 'power3.out' }, 2.22);

      tl.to(elIDot, { attr: { cy: 108 }, duration: 0.24, ease: 'power3.in' }, 2.1);
      tl.to(elIDotWrap, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.22, ease: 'power2.out', svgOrigin: '666 108' }, 2.1);
      tl.to(elIDotWrap, { scaleX: 1.12, scaleY: 0.88, duration: 0.08, ease: 'power2.out', svgOrigin: '666 108' }, 2.34);
      tl.to(elIDotWrap, { scaleX: 1, scaleY: 1, duration: 0.18, ease: 'power3.out', svgOrigin: '666 108' }, 2.42);

      tl.set(elRipple, { attr: { cx: 666, cy: 108 }, svgOrigin: '666 108' }, 2.33);
      tl.fromTo(
        elRipple,
        { scale: 1, opacity: 0.45, svgOrigin: '666 108' },
        { scale: 2.1, opacity: 0, duration: 0.32, ease: 'power2.out' },
        2.34
      );

      // 2.60-3.40s: Brackets snap & blink
      tl.to(elBracketLeftWrap, { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, 2.6);
      tl.to(elBracketRightWrap, { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, 2.6);
      tl.to([elBracketLeft, elBracketRight], { strokeDashoffset: 0, duration: 0.4, ease: 'none' }, 2.6);
      tl.to([elBracketLeftWrap, elBracketRightWrap], { scale: 1.08, duration: 0.1, ease: 'power2.out' }, 3.0);
      tl.to([elBracketLeftWrap, elBracketRightWrap], { scale: 1, duration: 0.14, ease: 'power2.inOut' }, 3.1);
      tl.to(elBracketRightWrap, { opacity: 0.15, duration: 0.06, ease: 'power1.inOut' }, 3.24);
      tl.to(elBracketRightWrap, { opacity: 1, duration: 0.08, ease: 'power1.inOut' }, 3.31);

      // 3.40-4.20s: Light sweep
      tl.set(elLightSweep, { x: -160, opacity: 1 }, 3.4);
      tl.to(elLightSweep, { x: 920, duration: 0.8, ease: 'power2.inOut' }, 3.4);
      tl.set(elLightSweep, { opacity: 0 }, 4.2);
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className={`w-full select-none ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="190 70 640 210"
        className="w-full h-auto block"
        role="img"
        aria-label="Hotfix animated logo"
      >
        <defs>
          <linearGradient id="hf-sweep-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.15" />
            <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <mask id="hf-letters-sweep-mask">
            <rect width="1000" height="360" fill="black" />
            <g fill="none" stroke="white" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 244 102 L 244 172 C 258 152 274 146 294 146 C 318 146 334 166 334 192 L 334 240" />
              <path fill="white" stroke="none" fillRule="evenodd" d="M 414 136 A 57 57 0 1 0 414 250 A 57 57 0 1 0 414 136 Z M 414 164 A 29 29 0 1 0 414 222 A 29 29 0 1 0 414 164 Z" />
              <path d="M 510 114 L 510 212 C 510 230 520 240 536 240 L 544 240" />
              <path d="M 488 150 L 538 150" />
              <path d="M 594 240 L 594 134 C 594 112 606 102 624 102 L 632 102" />
              <path d="M 572 150 L 622 150" />
              <path d="M 666 154 L 666 240" />
              <path d="M 700 155 L 784 239" />
              <path d="M 784 155 L 700 239" />
            </g>
          </mask>
        </defs>

        <g id="hf-logo-lockup" transformOrigin="500 180">
          <circle
            id="hf-dot-ripple"
            cx="500"
            cy="180"
            r="16.5"
            fill="none"
            stroke="#1F4FFF"
            strokeWidth="2.5"
            opacity="0"
          />

          <g fill="none" stroke="#F3EEE3" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round">
            <g id="hf-h-wrap">
              <path id="hf-h" d="M 244 102 L 244 172 C 258 152 274 146 294 146 C 318 146 334 166 334 192 L 334 240" />
            </g>
            <g id="hf-o-wrap">
              <path
                id="hf-o"
                fill="#F3EEE3"
                stroke="none"
                fillRule="evenodd"
                d="M 414 136 A 57 57 0 1 0 414 250 A 57 57 0 1 0 414 136 Z M 414 164 A 29 29 0 1 0 414 222 A 29 29 0 1 0 414 164 Z"
              />
            </g>
            <g id="hf-t">
              <path id="hf-t-stem" d="M 510 114 L 510 212 C 510 230 520 240 536 240 L 544 240" />
              <path id="hf-t-bar" d="M 488 150 L 538 150" />
            </g>
            <g id="hf-f">
              <path id="hf-f-stem" d="M 594 240 L 594 134 C 594 112 606 102 624 102 L 632 102" />
              <path id="hf-f-bar" d="M 572 150 L 622 150" />
            </g>
            <g id="hf-i-wrap">
              <path id="hf-i-stem" d="M 666 154 L 666 240" />
            </g>
            <g id="hf-x-wrap">
              <g id="hf-x-rotator">
                <path id="hf-x-bar-a" d="M 700 155 L 784 239" />
                <path id="hf-x-bar-b" d="M 784 155 L 700 239" />
              </g>
            </g>
          </g>

          <g>
            <g id="hf-i-dot-wrap">
              <circle id="hf-i-dot" cx="666" cy="108" r="16.5" fill="#1F4FFF" />
            </g>
            <g fill="none" stroke="#1F4FFF" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
              <g id="hf-bracket-left-wrap">
                <path id="hf-bracket-left" d="M 262 206 L 244 223 L 262 240" />
              </g>
              <g id="hf-bracket-right-wrap">
                <path id="hf-bracket-right" d="M 284 206 L 302 223 L 284 240" />
              </g>
            </g>
          </g>

          <g mask="url(#hf-letters-sweep-mask)" pointerEvents="none">
            <rect
              id="hf-light-sweep"
              x="40"
              y="70"
              width="140"
              height="220"
              fill="url(#hf-sweep-grad)"
              transform="skewX(-18)"
              opacity="0"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
