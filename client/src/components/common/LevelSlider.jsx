import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const STYLE = `
@keyframes level-slider-pop { from { opacity: 0; transform: translateY(4px) scale(0.98); } }
@keyframes level-slider-tide {
  to { background-position: 100% 50%; }
}
`;

const VERTEX = `#version 300 es
out vec2 uv;
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
uniform float power;
uniform vec3 accent;
out vec4 fragColor;

float grain(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(0.06711,0.00584))));
}

void main(){
  float t = time * 0.75;
  float x = uv.x;
  float y = uv.y;
  float edge = pow(abs(x * 2.0 - 1.0), 3.0);
  float z = y / (0.27 + edge * 0.5 + power * 0.10);
  float flute = fract(uv.x * 64.0 + y * (2.9 * x - 1.45)) - 0.5;
  float lens = flute / sqrt(0.35 - flute * flute);
  float a = x * 7.0 + 1.25 * sin(x * 3.2 + t) + 0.15 * lens;
  float v = z * 2.3 - a - 0.95 * sin(1.7 * a - t - z) + sin(t) * 2.2;
  float f = 0.5 + 0.5 * cos(v * 2.0);
  float shine = pow(f, 7.0) * (0.4 + 0.3 * cos(a + 1.6 * t));
  float light = 0.23 + f * 0.72 + shine + 0.085 * lens;
  light *= exp(-z * 1.72) * (1.4 + power * 0.84);
  float bloom = smoothstep(0.64, 2.1, light);
  vec3 c = mix(accent * vec3(0.58,0.32,0.9), accent, smoothstep(0.0,0.6,light));
  c = mix(c, vec3(0.88,0.82,1.0), bloom);
  float alpha = (1.0 - exp(-light * 1.35)) * (1.0 - smoothstep(0.18, 0.79, y));
  alpha *= 1.0 - 0.56 * smoothstep(0.055, 0.25, y);
  alpha += (grain(gl_FragCoord.xy)-0.5) * 0.12 * smoothstep(0.0,0.18,alpha);
  fragColor = vec4(c, clamp(alpha,0.0,1.0));
}`;

const LIGHT_DURATION = 340;

export function LevelSlider({
  levels = [],
  value,
  onChange,
  background = '#19191b',
  color = '#fafafa',
  sparkColor = '#905bff',
  sparkBoost = 1,
  className = '',
}) {
  const reduce = useReducedMotion();
  const lightRef = useRef(null);
  const charge = useRef(0);

  const index = Math.max(
    0,
    levels.findIndex((l) => l.key === value)
  );
  const current = levels[index] || levels[0];
  const fraction = index / Math.max(1, levels.length - 1);
  const maxed = levels.length > 1 && index === levels.length - 1;

  const [illuminated, setIlluminated] = useState(maxed);
  useEffect(() => {
    if (illuminated === maxed) return;
    if (maxed || reduce) {
      setIlluminated(maxed);
      return;
    }
    const timer = setTimeout(() => setIlluminated(false), LIGHT_DURATION);
    return () => clearTimeout(timer);
  }, [illuminated, maxed, reduce]);

  useEffect(() => {
    const canvas = lightRef.current;
    if (!canvas || !illuminated) return undefined;
    const gl = canvas.getContext('webgl2', {
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
    });
    if (!gl) return undefined;
    const still = reduce || sparkBoost <= 0;
    let frame = 0;
    let last = 0;
    let t = 0;
    let energy = 0;
    let visible = false;
    let program = null;
    let timeLoc = null;
    let powerLoc = null;
    charge.current = still ? 0 : 1;

    const draw = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      charge.current *= Math.exp(-3.2 * dt);
      energy += (charge.current - energy) * (1 - Math.exp(-12 * dt));
      t += dt * (0.52 + energy * 0.82);
      gl.uniform1f(timeLoc, t);
      gl.uniform1f(powerLoc, energy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) frame = requestAnimationFrame(draw);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && program) draw(performance.now());
    };

    const init = () => {
      const next = gl.createProgram();
      if (!next) return;
      const attach = (type, source) => {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(next, shader);
        gl.deleteShader(shader);
      };
      attach(gl.VERTEX_SHADER, VERTEX);
      attach(gl.FRAGMENT_SHADER, FRAGMENT);
      gl.linkProgram(next);
      if (!gl.getProgramParameter(next, gl.LINK_STATUS)) {
        gl.deleteProgram(next);
        return;
      }
      program = next;
      gl.useProgram(program);
      timeLoc = gl.getUniformLocation(program, 'time');
      powerLoc = gl.getUniformLocation(program, 'power');
      const rgb = getComputedStyle(canvas).color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      const [r, g, b] = rgb ? rgb.slice(1).map(Number) : [144, 91, 255];
      gl.uniform3f(gl.getUniformLocation(program, 'accent'), r / 255, g / 255, b / 255);
      sync();
    };

    const lost = (event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      program = null;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', init);
    init();

    return () => {
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', init);
      cancelAnimationFrame(frame);
      gl.useProgram(null);
      gl.deleteProgram(program);
    };
  }, [illuminated, reduce, sparkBoost, sparkColor]);

  const setIndex = (nextIdx) => {
    const clamped = Math.max(0, Math.min(levels.length - 1, nextIdx));
    if (clamped !== index && levels[clamped]) {
      if (clamped === levels.length - 1 && !reduce && sparkBoost > 0) {
        charge.current = Math.min(1, charge.current + 0.5 * sparkBoost);
      }
      onChange?.(levels[clamped].key);
    }
  };

  const fromPointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const k = (e.clientX - rect.left - 14) / Math.max(1, rect.width - 28);
    const position = levels.length > 1 ? Math.min(1, Math.max(0, k)) : 0;
    e.currentTarget.style.setProperty('--pb-drag', String(position));
    setIndex(Math.round(position * (levels.length - 1)));
  };

  const onKeyDown = (e) => {
    const step =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -1
          : 0;
    if (step) {
      e.preventDefault();
      setIndex(index + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setIndex(levels.length - 1);
    }
  };

  return (
    <div
      className={`relative isolate overflow-hidden w-full rounded-[18px] px-3.5 pt-3 pb-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.05),0_2px_6px_rgba(0,0,0,0.2)] ${className}`}
      style={{
        '--pb-bg': background,
        '--pb-ink': color,
        '--pb-spark': sparkColor,
        '--pb-accent': maxed ? 'color-mix(in srgb, var(--pb-spark) 62%, var(--pb-ink))' : color,
        '--pb-fade': `${LIGHT_DURATION}ms cubic-bezier(0.32, 0, 0.18, 1)`,
        '--pb-fill':
          'linear-gradient(110deg, color-mix(in srgb, var(--pb-spark) 72%, #221153), var(--pb-spark) 40%, color-mix(in srgb, var(--pb-spark) 75%, white) 60%, var(--pb-spark) 75%, color-mix(in srgb, var(--pb-spark) 68%, #221153))',
        background,
        color,
      }}
    >
      <style>{STYLE}</style>
      <canvas
        ref={lightRef}
        width={896}
        height={200}
        className="absolute -z-10 w-full h-[100px] left-0 bottom-0 rounded-[inherit] [color:var(--pb-spark)] opacity-0 pointer-events-none motion-safe:[transition:opacity_var(--pb-fade)] data-[on]:opacity-100 [background:linear-gradient(transparent_60%,color-mix(in_srgb,var(--pb-spark)_18%,transparent))]"
        data-on={maxed ? '' : undefined}
        aria-hidden="true"
      />

      <div className="truncate text-center text-[15px] font-[550] leading-[21px] tracking-[-0.02em] [color:var(--pb-accent)] motion-safe:[transition:color_var(--pb-fade)] [&>span]:block motion-safe:[&>span]:[animation:level-slider-pop_150ms_cubic-bezier(0.23,1,0.32,1)_both]">
        <span key={current?.key}>{current?.label}</span>
      </div>

      {current?.desc && (
        <p className="text-center text-[11px] text-[#fafafa]/55 mt-0.5 truncate">
          {current.desc}
        </p>
      )}

      <div
        className="group/track relative h-11 mt-1 cursor-pointer outline-none touch-none select-none [-webkit-tap-highlight-color:transparent]"
        role="slider"
        tabIndex={0}
        aria-label="Level selection"
        aria-valuemin={0}
        aria-valuemax={Math.max(0, levels.length - 1)}
        aria-valuenow={index}
        aria-valuetext={current?.label || ''}
        style={{ '--pb-position': `var(--pb-drag, ${fraction})` }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus({ preventScroll: true });
          fromPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e);
        }}
        onLostPointerCapture={(e) => e.currentTarget.style.removeProperty('--pb-drag')}
        onKeyDown={onKeyDown}
      >
        <span className="absolute inset-y-2 inset-x-3.5 pointer-events-none before:absolute before:inset-y-0 before:-inset-x-3.5 before:rounded-full before:[background:color-mix(in_srgb,var(--pb-ink)_9%,transparent)] group-focus-visible/track:before:[outline:1px_solid_color-mix(in_srgb,var(--pb-ink)_25%,transparent)] group-focus-visible/track:before:[outline-offset:2px]">
          <span className="absolute inset-y-0 -inset-x-3.5 rounded-full [background:color-mix(in_srgb,var(--pb-ink)_20%,transparent)] [clip-path:inset(0_calc((1-var(--pb-position))*(100%-28px))_0_0_round_14px)] motion-safe:[transition:clip-path_200ms_cubic-bezier(0.23,1,0.32,1)] group-active/track:transition-none">
            <span
              className="absolute inset-0 rounded-full [background:var(--pb-fill)] [background-size:160%_100%] opacity-0 data-[max]:opacity-100 motion-safe:[transition:opacity_var(--pb-fade)] motion-safe:[animation:level-slider-tide_3.4s_ease-in-out_infinite_alternate] motion-safe:[animation-play-state:paused] motion-safe:data-[max]:[animation-play-state:running]"
              data-max={maxed ? '' : undefined}
            />
          </span>
          {levels.map((lvl, i) => (
            <span
              key={lvl.key}
              className="absolute top-1/2 size-1 -mt-0.5 -ml-0.5 rounded-full [background:color-mix(in_srgb,var(--pb-ink)_30%,transparent)] data-[on]:[background:rgb(255_255_255/62%)]"
              data-on={i <= index ? '' : undefined}
              style={{ left: `${(100 * i) / Math.max(1, levels.length - 1)}%` }}
            />
          ))}
          <span className="absolute top-1/2 [left:calc(100%*var(--pb-position))] size-[22px] -mt-[11px] -ml-[11px] rounded-full bg-white [box-shadow:0_1px_3px_rgb(0_0_0/14%),0_3px_8px_rgb(0_0_0/12%)] motion-safe:[transition:left_200ms_cubic-bezier(0.23,1,0.32,1)] group-active/track:transition-none" />
        </span>
      </div>
    </div>
  );
}

export default LevelSlider;
