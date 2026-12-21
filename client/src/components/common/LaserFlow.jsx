'use client';

import { useEffect, useRef } from 'react';

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uResolution;
uniform float uDpr;
uniform float uScale;
uniform float uTime;
uniform float uBeamX;
uniform vec4 uSurface;
uniform float uRadius;
uniform vec3 uIntro;
uniform vec4 uPour;
uniform vec2 uRun;
uniform vec4 uLens;
uniform sampler2D uReveal;
uniform vec4 uRevealMap;
uniform vec2 uRevealInfo;
uniform float uAtmosphere;
uniform vec4 uAmount;
uniform vec4 uShape;
uniform vec4 uExtra;
uniform float uTheme;
uniform vec3 uTint[16];

#define BEAM uTint[0]
#define LEFT uTint[1]
#define RIGHT uTint[2]
#define CYAN uTint[3]
#define PINK uTint[4]
#define LILAC uTint[5]
#define SKY uTint[6]
#define PURPLE uTint[7]
#define DEEP uTint[8]
#define MIST uTint[9]
#define NAVY uTint[10]
#define WARM uTint[11]
#define EMBER uTint[12]
#define WHITE uTint[13]
#define HAZE uTint[14]
#define LAVENDER uTint[15]

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; } return v; }
float sq(float x) { return x * x; }
float roundBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

vec3 spill(float e, float fall, float strength, float front, float t, out vec3 glow) {
  glow = vec3(0.0); if (strength < 0.0005) return vec3(0.0);
  float f = max(fall, 0.0), d = max(e, 0.0), u = d / (6.0 + 0.28 * f), start = smoothstep(-6.0, 12.0, fall);
  float fade = exp(-sq(max(f - 125.0, 0.0) / 40.0)), streak = 0.88 + 0.24 * noise(vec2(u * 6.0, f / 22.0 - t * 1.7));
  float bright = pow(strength, 1.5), soft = sqrt(strength), warmth = smoothstep(90.0, 130.0, f);
  vec3 coreK = mix(WHITE, WARM, warmth * exp(-d / 9.0));
  float core = mix(9.0, 2.6, warmth) * exp(-sq(d / (3.5 + 0.04 * f))) * exp(-sq(max(f - 130.0, 0.0) / 38.0));
  float wall = 24.0 * exp(-sq(d / 1.1)) * exp(-sq(max(f - 100.0, 0.0) / 30.0));
  float bandCenter = 0.7 - 0.3 * smoothstep(30.0, 110.0, f), offset = u - bandCenter, decay = (1.05 - bandCenter) / 1.31;
  float profile = (offset < 0.0 ? exp(-sq(offset / 0.3)) : exp(-offset / decay)) * (1.0 - smoothstep(1.0, 1.4, u));
  vec3 bandA = mix(mix(CYAN, PINK, smoothstep(50.0, 75.0, f)), LILAC, smoothstep(100.0, 125.0, f));
  vec3 bandB = mix(SKY, PURPLE, smoothstep(50.0, 75.0, f));
  vec3 fanK = mix(mix(bandA, bandB, smoothstep(0.06, 0.18, offset)), DEEP, smoothstep(0.22, 0.42, offset));
  vec3 thread = WHITE * wall * bright + coreK * core * streak * bright;
  glow += fanK * 4.5 * profile * fade * streak * bright;
  glow += MIST * 0.7 * exp(-max(u - 1.0, 0.0) / 0.9) * smoothstep(0.7, 1.2, u) * fade * soft;
  glow += EMBER * 0.35 * exp(-sq((f - 165.0) / 22.0)) * exp(-d / 25.0) * bright;
  float lag = u * (6.0 + 0.28 * f) * 0.35, reveal = 1.0 - smoothstep(front - 70.0, front + 8.0, f + lag);
  glow *= start * reveal; return thread * start * reveal;
}
vec3 easeLight(vec3 light, float amount) { return -log(max(1.0 - amount * (1.0 - exp(-light)), vec3(0.0001))); }

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uResolution.y * uDpr - gl_FragCoord.y) / uDpr, p = frag / uScale;
  float t = uTime, bx = uBeamX / uScale, sl = uSurface.x / uScale, sy = uSurface.y / uScale, sr = uSurface.z / uScale, sb = uSurface.w / uScale, radius = uRadius / uScale;
  float dx = p.x - bx, adx = abs(dx), h = sy - p.y, hp = max(h, 0.0), above = smoothstep(-0.5, 0.5, h), side = smoothstep(-24.0, 24.0, dx);
  vec3 sideK = mix(mix(LAVENDER, LEFT, smoothstep(40.0, 140.0, adx)), RIGHT, side);
  float beamWidth = uShape.x, flare = uShape.y, spread = 250.0 * uShape.z, reachL = max(bx - sl, 1.0), reachR = max(sr - bx, 1.0), reach = dx < 0.0 ? reachL : reachR;
  float layerLen = clamp(0.29 * reach, 20.0, 100.0) * sqrt(uShape.z), run = uRun.x, runMask = 1.0 - smoothstep(run - 34.0, run + 6.0, adx);
  float bead = exp(-sq((adx - run + 16.0) / (18.0 + 0.04 * run))) * uRun.y;
  float flowMask = (1.0 - smoothstep(0.75 * spread, 1.1 * spread, adx)) * runMask, edgeMask = (1.0 - smoothstep(0.8 * spread, 1.25 * spread, adx)) * runMask, bloom = uIntro.y;
  vec2 center = vec2((sl + sr) * 0.5, (sy + sb) * 0.5), halfSize = vec2((sr - sl) * 0.5, (sb - sy) * 0.5);
  float sd = roundBox(p - center, halfSize, radius), outline = max(sd, 0.0), below = max(p.y - sy - radius, 0.0);
  float hug = smoothstep(-0.5, 0.5, sd) * exp(-sq(below / 14.0)), hugWide = smoothstep(-0.5, 0.5, sd) * exp(-sq(below / 40.0));
  vec3 col = vec3(0.0);
  float breathe = 1.0 + uExtra.x * (0.12 * sin(t * 1.5708) + 0.08 * (noise(vec2(t * 0.5, 3.0)) - 0.5));
  float front = uIntro.x / uScale, drop = smoothstep(front + 10.0, front - 110.0, p.y), falling = 1.0 - smoothstep(sy - 24.0, sy, front), top = mix(0.3, 1.0, smoothstep(0.0, 0.3 * sy, p.y));
  float beamCore = 24.0 * exp(-adx / (2.0 * beamWidth)), beamHalo = 1.3 * exp(-adx / (6.0 * beamWidth)) + 0.3 * exp(-adx / (22.0 * beamWidth));
  col += (BEAM * beamCore + mix(BEAM, sideK, exp(-hp / 80.0)) * beamHalo) * top * above * drop;
  col += mix(WHITE, BEAM, 0.35) * exp(-sq((p.y - front) / 24.0)) * falling * (7.0 * exp(-adx / (2.6 * beamWidth)) + 1.0 * exp(-adx / (14.0 * beamWidth)));
  float psi = adx * (outline + 1.0), rise = max(hp - 17.9 * flare, 0.0);
  float skirtAmp = 16.6 * (exp(-sq(rise / (11.8 * flare))) + 0.3 * exp(-rise / (60.0 * flare)));
  float skirtSpread = mix(134.0, 155.0, side) * breathe * flare * flare * mix(0.35, 1.0, min(bloom, 1.0)) * max(bloom, 1.0);
  col += sideK * skirtAmp * exp(-psi / skirtSpread) * exp(-sq(adx / (max(layerLen, 60.0 * sqrt(uShape.z)) * 1.48))) * hug * flowMask * min(bloom, 1.0);
  col += sideK * 12.0 * exp(-adx / layerLen) * exp(-outline / (0.19 * layerLen)) * (1.0 + 0.4 * bead) * hug * flowMask * min(bloom, 1.0);
  float washMask = smoothstep(sl - 60.0, sl + 6.0, p.x) * (1.0 - smoothstep(sr - 6.0, sr + 45.0, p.x));
  col += mix(BEAM, sideK, 0.25) * 1.4 * exp(-adx / 100.0) * exp(-outline / 30.0) * hugWide * washMask * flowMask * min(bloom, 1.0);
  col += mix(BEAM, NAVY, 0.5) * 0.7 * exp(-adx / 140.0) * exp(-outline / 60.0) * hugWide * washMask * runMask * min(bloom, 1.0);
  float sideSign = dx < 0.0 ? 0.0 : 1.0, along = 0.5 * log((hp + 1.0) / (adx + 1.0)), lineScale = 6.0;
  float lp = log(max(psi, 1.0) / (120.0 * flare * flare)) * lineScale, lineIndex = floor(lp) + sideSign * 97.0;
  float lf = fract(lp + 0.22 * (noise(vec2(lineIndex * 3.7, t * 0.4 + along)) - 0.5)) - 0.5;
  float gradient = lineScale * length(vec2(hp + 1.0, adx)) / max(psi, 1.0) / uScale, halfWidth = max(0.35 * gradient, 0.0001), drawWidth = max(halfWidth, 0.6 * gradient);
  float lineShape = exp(-lf * lf / (drawWidth * drawWidth)) * (halfWidth / drawWidth), lineOn = step(0.3, hash(vec2(lineIndex, 1.3)));
  float lineFlow = smoothstep(0.25, 0.85, noise(vec2(lineIndex * 5.3 + 2.0, along * 3.0 + t * 1.1))), flareArea = 120.0 * flare * flare;
  float lineEnvelope = smoothstep(0.85 * flareArea, 1.4 * flareArea, psi) * (1.0 - smoothstep(3.2 * flareArea, 7.5 * flareArea, psi)) * exp(-adx / (layerLen * 1.5)) * hug * flowMask * (1.0 - smoothstep(35.0 * flare, 80.0 * flare, hp));
  col += mix(sideK, WHITE, 0.6) * lineShape * lineOn * lineFlow * lineEnvelope * mix(0.35, 1.0, hash(vec2(lineIndex, 4.0))) * 2.6 * uAmount.w * min(bloom, 1.0);
  float edgeGlow = 22.8 * exp(-sq(adx / (150.0 * uShape.z))) * edgeMask * (1.0 + 0.9 * bead), onTop = 1.0 - smoothstep(sy + radius, sy + radius + 10.0, p.y);
  col += mix(sideK, WHITE, 0.6) * (exp(-sq(max(sd, 0.0) / 0.9)) + 0.12 * exp(-max(sd, 0.0) / 3.0)) * edgeGlow * onTop * min(bloom, 1.0);
  float pour = uShape.w, baseline = exp(-sq(130.0 / 150.0)), strengthR = exp(-sq(reachR / (150.0 * uShape.z))) * (1.0 - smoothstep(0.8 * spread, 1.25 * spread, reachR)) / baseline * pour;
  float strengthL = exp(-sq(reachL / (150.0 * uShape.z))) * (1.0 - smoothstep(0.8 * spread, 1.25 * spread, reachL)) / baseline * pour;
  float fallY = p.y - sy - 0.3 * radius, rightHalf = smoothstep(center.x - 4.0, center.x + 4.0, p.x);
  vec3 glowR, glowL;
  col += spill(sd, fallY, strengthR, uPour.y, t, glowR) * rightHalf + spill(sd, fallY, strengthL, uPour.x, t, glowL) * (1.0 - rightHalf);
  col += easeLight(glowR * rightHalf + NAVY * 0.9 * exp(-length(p - vec2(sr - 0.3 * radius, sy + 0.3 * radius)) / 40.0) * sqrt(strengthR), uPour.w);
  col += easeLight(glowL * (1.0 - rightHalf) + NAVY * 0.9 * exp(-length(p - vec2(sl + 0.3 * radius, sy + 0.3 * radius)) / 40.0) * sqrt(strengthL), uPour.z);
  vec2 toLens = frag - uLens.xy; float lens = exp(-dot(toLens, toLens) / sq(uLens.z)) * uLens.w;
  col *= 1.0 + 0.35 * lens * hug;
  float fogAmount = uAmount.y * uAtmosphere, near = exp(-adx / 150.0), envelope = near * (0.3 + 0.4 * exp(-hp / 50.0) + 1.2 * exp(-p.y / 120.0));
  if (fogAmount > 0.001 && h > -2.0 && envelope * max(0.25, 6.0 * exp(-adx / 50.0)) > 0.002) {
    vec2 fq = vec2(dx / 1.7, h) / 85.0 + vec2(t * 0.012, -t * 0.03) + uExtra.zw;
    vec2 fw = vec2(fbm(fq * 1.3 + vec2(1.7, 9.2) + t * 0.03), fbm(fq * 1.3 + vec2(8.3, 2.8) - t * 0.025));
    float cloud = fbm(fq + 1.4 * fw), density = smoothstep(0.5, 0.78, cloud), lit = exp(-adx / 50.0), fogMask = smoothstep(-2.0, 20.0, h), reached = smoothstep(front + 80.0, front - 40.0, p.y);
    vec3 fog = (HAZE * 0.45 + BEAM * 6.0 * lit * reached) * density * envelope * fogMask;
    fog += sideK * 2.2 * exp(-adx / (layerLen * 1.3)) * exp(-outline / 28.0) * hugWide * flowMask * washMask * min(bloom, 1.0) * (smoothstep(0.38, 0.72, cloud) - 0.35) * fogMask;
    fog += BEAM * 0.35 * exp(-adx / (22.0 * beamWidth)) * (0.35 + 0.9 * smoothstep(0.3, 0.75, cloud)) * fogMask * top * drop;
    col += fog * fogAmount * (1.0 + 1.2 * lens) * mix(1.0, 0.45, uTheme);
  }
  col *= uAmount.x * (1.0 + uIntro.z * 0.9 * exp(-length(vec2(dx, h * 1.6)) / 70.0)) * smoothstep(-0.75, 0.25, sd * uScale);
  vec3 emit = 1.0 - exp(-col * mix(1.0, 0.6, uTheme));
  float peak = max(emit.r, max(emit.g, emit.b));
  outColor = vec4(emit, peak);
}`;

const TINTS = [[0, 1], [-11.5, 0.77], [9.5, 0.95], [-53.5, 0.79], [39.5, 0.77], [16, 0.81], [-16.3, 0.92], [13.3, 0.96], [3, 1.01], [1, 0.68], [1, 1.15], [142.5, 0.51], [113.6, 0.28], [-7.5, 0.13], [-2.7, 0.32], [7.5, 0.81]];
const BASE_SATURATION = 0.78, MAX_RENDER_DIM = 2048, INTRO_DROP = 1.25, INTRO_END = 5;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v)), easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const spring = t => 1 - Math.exp(-0.62 * 8 * t) * (Math.cos(8 * Math.sqrt(1 - 0.62 * 0.62) * t) + (0.62 / Math.sqrt(1 - 0.62 * 0.62)) * Math.sin(8 * Math.sqrt(1 - 0.62 * 0.62) * t));
const toHsv = ([r, g, b]) => { const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min; let h = 0; if (d > 0) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, max > 0 ? d / max : 0]; };
const fromHsv = (hue, sat) => { const h = (((hue % 360) + 360) % 360) / 60, c = sat, x = c * (1 - Math.abs((h % 2) - 1)), m = 1 - c; const [r, g, b] = h < 1 ? [c, x, 0] : h < 2 ? [x, c, 0] : h < 3 ? [0, c, x] : h < 4 ? [0, x, c] : h < 5 ? [x, 0, c] : [c, 0, x]; return [r + m, g + m, b + m]; };
const buildTints = rgb => { const [h, s] = toHsv(rgb), k = s / BASE_SATURATION, data = new Float32Array(TINTS.length * 3); TINTS.forEach(([sh, sc], i) => data.set(fromHsv(h + sh, clamp(BASE_SATURATION * sc * k, 0, 1)), i * 3)); return data; };
const compile = (gl, type, source) => { const s = gl.createShader(type); if (!s) return null; gl.shaderSource(s, source); gl.compileShader(s); return s; };
const link = (gl, vs, fs) => { const v = compile(gl, gl.VERTEX_SHADER, vs), f = compile(gl, gl.FRAGMENT_SHADER, fs), p = gl.createProgram(); if (!v || !f || !p) return null; gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); gl.deleteShader(v); gl.deleteShader(f); return p; };
const locate = (gl, p, names) => Object.fromEntries(names.map(n => [n, gl.getUniformLocation(p, n)]));

export const LaserFlow = ({
  surfaceRef, beamPosition = 0.6, surfaceLevel = 1, color = '#3847ff', intensity = 1.8,
  beamWidth = 1.5, flare = 1.5, spread = 1.5, spill = 1, fog = 0.2, dust = 1.6,
  streaks = 1.5, dots = 1, pulse = 1.5, speed = 1.5, seed = 3, mouseInteraction = true,
  revealImage, revealRadius = 220, revealOpacity = 0.6, intro = true, theme = 'dark',
  paused = false, dpr, ...rest
}) => {
  const containerRef = useRef(null), canvasRef = useRef(null), wakeRef = useRef(null), releaseRef = useRef(0);
  const settings = { surfaceRef, beamPosition: clamp(beamPosition, 0, 1), surfaceLevel: clamp(surfaceLevel, 0, 1), color: String(color), intensity: Math.max(0, intensity), beamWidth: clamp(beamWidth, 0.2, 5), flare: clamp(flare, 0.2, 4), spread: clamp(spread, 0.1, 4), spill: Math.max(0, spill), fog: Math.max(0, fog), dust: Math.max(0, dust), streaks: Math.max(0, streaks), dots: Math.max(0, dots), pulse: Math.max(0, pulse), speed, seed, mouseInteraction, revealImage, revealRadius: Math.max(1, revealRadius), revealOpacity: clamp(revealOpacity, 0, 1), intro, theme, paused, dpr };
  const settingsRef = useRef(settings); settingsRef.current = settings;

  useEffect(() => {
    const container = containerRef.current, canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!container || !canvas || !gl) return undefined;
    cancelAnimationFrame(releaseRef.current); releaseRef.current = 0;
    const parallel = gl.getExtension('KHR_parallel_shader_compile'), program = link(gl, VERTEX, FRAGMENT); if (!program) return undefined;
    const vao = gl.createVertexArray(), buffer = gl.createBuffer(); let uniforms = {}, ready = false;
    const linked = () => !parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
    const resolveProgram = () => {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      uniforms = locate(gl, program, ['uResolution', 'uDpr', 'uScale', 'uTime', 'uBeamX', 'uSurface', 'uRadius', 'uIntro', 'uPour', 'uRun', 'uLens', 'uReveal', 'uRevealMap', 'uRevealInfo', 'uAtmosphere', 'uAmount', 'uShape', 'uExtra', 'uTheme', 'uTint']);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, 'aPosition'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
      ready = true; return true;
    };
    const revealTexture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, revealTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    const probe = document.createElement('canvas'); probe.width = probe.height = 1;
    const probeContext = probe.getContext('2d', { willReadFrequently: true }), reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const state = { time: 0, introTime: settingsRef.current.intro && !reduce ? 0 : INTRO_END, width: 1, height: 1, ratio: 1, colorKey: '', tints: buildTints([0.22, 0.28, 1]), observed: null, pointer: { x: 0, y: 0, inside: false }, lens: { x: 0, y: 0, vx: 0, vy: 0, strength: 0, placed: false } };
    let raf = 0, last = 0, visible = true, alive = true;
    const toRgb = v => { if (!probeContext) return [0.22, 0.28, 1]; probeContext.clearRect(0, 0, 1, 1); probeContext.fillStyle = '#3847ff'; probeContext.fillStyle = v; probeContext.fillRect(0, 0, 1, 1); const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data; return [r / 255, g / 255, b / 255]; };
    const measure = (s, width, height) => {
      const element = s.surfaceRef?.current ?? null;
      if (element !== state.observed) { if (state.observed) resizeObserver.unobserve(state.observed); if (element) resizeObserver.observe(element); state.observed = element; }
      if (element) {
        const box = container.getBoundingClientRect(), rect = element.getBoundingClientRect();
        if (rect.width > 0) {
          const computed = getComputedStyle(element), radius = Math.max(parseFloat(computed.borderTopLeftRadius) || 0, parseFloat(computed.borderTopRightRadius) || 0);
          return { left: rect.left - box.left, top: rect.top - box.top, right: rect.right - box.left, bottom: rect.bottom - box.top, radius: Math.min(radius, rect.width / 2, rect.height / 2), real: true };
        }
      }
      return { left: -width * 2, top: s.surfaceLevel * height, right: width * 3, bottom: height * 3, radius: 0, real: false };
    };
    const resize = () => {
      const width = Math.max(1, container.clientWidth), height = Math.max(1, container.clientHeight), s = settingsRef.current;
      const baseDpr = Math.min(s.dpr || window.devicePixelRatio || 1, 2), longest = Math.max(width, height) * baseDpr, ratio = longest > MAX_RENDER_DIM ? (baseDpr * MAX_RENDER_DIM) / longest : baseDpr;
      const pw = Math.max(1, Math.round(width * ratio)), ph = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      state.width = width; state.height = height; state.ratio = canvas.width / width; render();
    };
    const render = () => {
      if (!ready) return;
      const s = settingsRef.current; if (s.color !== state.colorKey) { state.colorKey = s.color; state.tints = buildTints(toRgb(s.color)); }
      const { width, height } = state, scale = Math.max(0.2, Math.min(width / 585, height / 507));
      let surface = measure(s, width, height), beamX = s.beamPosition * width;
      if (surface.real) {
        const margin = surface.radius + 6;
        if (beamX >= surface.left && beamX <= surface.right) beamX = clamp(beamX, surface.left + margin, surface.right - margin);
        else surface = { left: -width * 2, top: height, right: width * 3, bottom: height * 3, radius: 0, real: false };
      }
      const startY = -0.15 * height, span = surface.top - startY + 0.3 * height, it = state.introTime, settled = it >= INTRO_END;
      const front = settled ? surface.top + 0.3 * height : startY + span * Math.pow(clamp(it / INTRO_DROP, 0, 1), 1.3), impact = INTRO_DROP * Math.pow(Math.max(0, surface.top - startY) / span, 1 / 1.3), tau = it - impact;
      const bloom = settled ? 1 : tau <= 0 ? 0 : spring(tau), flash = settled || tau <= 0 ? 0 : Math.exp(-tau / 0.35) * (1 - Math.exp(-tau / 0.05));
      const runRange = s.spread * 250 * 1.3 + 80, runFront = settled ? 100000 : tau <= 0 ? -40 : runRange * (1 - Math.exp(-1.15 * tau)), beadStrength = settled || tau <= 0 ? 0 : Math.exp(-1.15 * tau) * (1 - Math.exp(-tau / 0.08));
      const pour = reach => {
        if (settled) return [1000, 1]; if (tau <= 0) return [-reach, 0];
        const target = Math.min(reach, runRange * 0.97), arrival = -Math.log(1 - target / runRange) / 1.15, elapsed = tau - arrival, ease = clamp((elapsed + 0.15) / 0.8, 0, 1), fill = ease * ease * ease * (ease * (ease * 6 - 15) + 10);
        if (elapsed <= 0) return [runFront - target, fill];
        return [1.15 * (runRange - target) * elapsed + 260 * elapsed * elapsed, fill];
      };
      const [frontL, fillL] = pour((beamX - surface.left) / scale), [frontR, fillR] = pour((surface.right - beamX) / scale);
      const atmosphere = settled ? 1 : tau <= 0 ? 0.3 * easeOut(it / INTRO_DROP) : 0.3 + 0.7 * (1 - Math.exp(-1.3 * tau)), seedValue = Number(s.seed) || 0;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(program);
      gl.uniform2f(uniforms.uResolution, width, height); gl.uniform1f(uniforms.uDpr, state.ratio); gl.uniform1f(uniforms.uScale, scale);
      gl.uniform1f(uniforms.uTime, state.time); gl.uniform1f(uniforms.uBeamX, beamX);
      gl.uniform4f(uniforms.uSurface, surface.left, surface.top, surface.right, surface.bottom); gl.uniform1f(uniforms.uRadius, surface.radius);
      gl.uniform3f(uniforms.uIntro, front, bloom, flash); gl.uniform4f(uniforms.uPour, frontL, frontR, fillL, fillR); gl.uniform2f(uniforms.uRun, runFront, beadStrength);
      gl.uniform4f(uniforms.uLens, state.lens.x, state.lens.y, 95 * scale, state.lens.strength);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, revealTexture); gl.uniform1i(uniforms.uReveal, 0);
      gl.uniform4f(uniforms.uRevealMap, 1, 1, 0, 0); gl.uniform2f(uniforms.uRevealInfo, s.revealRadius, 0);
      gl.uniform1f(uniforms.uAtmosphere, atmosphere); gl.uniform4f(uniforms.uAmount, s.intensity, s.fog, s.dust, s.streaks);
      gl.uniform4f(uniforms.uShape, s.beamWidth, s.flare, s.spread, s.spill); gl.uniform4f(uniforms.uExtra, s.pulse, s.dots, 34.34 + seedValue * 7.31, 11.58 + seedValue * 3.17);
      gl.uniform1f(uniforms.uTheme, s.theme === 'light' ? 1 : 0); gl.uniform3fv(uniforms.uTint, state.tints);
      gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    };
    const frame = now => {
      raf = 0; if (!alive || !visible || document.hidden) return;
      if (!ready) { if (!gl.isContextLost() && !linked()) { raf = requestAnimationFrame(frame); return; } if (!resolveProgram()) { dispose(); return; } }
      const s = settingsRef.current, dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
      const moving = !s.paused && !reduce; if (moving) state.time += dt * s.speed;
      const introducing = state.introTime < INTRO_END; if (introducing) state.introTime = Math.min(INTRO_END, state.introTime + dt);
      const { pointer, lens } = state, active = s.mouseInteraction && pointer.inside && !reduce;
      if (active && !lens.placed) { lens.x = pointer.x; lens.y = pointer.y; lens.vx = lens.vy = 0; lens.placed = true; }
      lens.vx += (120 * (pointer.x - lens.x) - 19 * lens.vx) * dt; lens.vy += (120 * (pointer.y - lens.y) - 19 * lens.vy) * dt;
      lens.x += lens.vx * dt; lens.y += lens.vy * dt;
      const goal = active ? 1 : 0; lens.strength += (goal - lens.strength) * (1 - Math.exp(-dt / (goal > lens.strength ? 0.3 : 0.55)));
      if (lens.strength < 0.001 && !active) lens.placed = false;
      render();
      if (moving || introducing || Math.abs(state.lens.strength - (s.mouseInteraction && state.pointer.inside ? 1 : 0)) > 0.002 || Math.hypot(state.lens.vx, state.lens.vy) > 0.5) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => { if (!raf && alive && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    const onPointerMove = e => { const r = container.getBoundingClientRect(); state.pointer.x = e.clientX - r.left; state.pointer.y = e.clientY - r.top; state.pointer.inside = state.pointer.x >= 0 && state.pointer.y >= 0 && state.pointer.x <= r.width && state.pointer.y <= r.height; wake(); };
    const onPointerLeave = () => { state.pointer.inside = false; wake(); };
    const onVisibility = () => { last = 0; wake(); };
    const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(container);
    const intersection = new IntersectionObserver(entries => { visible = entries.some(e => e.isIntersecting); if (visible) { last = 0; wake(); } });
    intersection.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true }); document.documentElement.addEventListener('pointerleave', onPointerLeave); document.addEventListener('visibilitychange', onVisibility);
    const dispose = () => {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); wakeRef.current = null;
      resizeObserver.disconnect(); intersection.disconnect(); window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave); document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteTexture(revealTexture); gl.deleteBuffer(buffer); gl.deleteVertexArray(vao);
      if (!gl.isContextLost() && (ready || linked())) gl.deleteProgram(program);
    };
    wakeRef.current = () => { if (!raf) render(); wake(); };
    if (parallel || resolveProgram()) { resize(); wake(); } else dispose();
    return () => {
      dispose();
      const free = () => { releaseRef.current = 0; if (!canvas.isConnected && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext(); };
      if (canvas.isConnected) releaseRef.current = requestAnimationFrame(free); else free();
    };
  }, []);

  useEffect(() => { wakeRef.current?.(); });
  const { className = '', ...attributes } = rest;
  return (
    <div ref={containerRef} className={`pointer-events-none relative h-full w-full${className ? ` ${className}` : ''}`} {...attributes}>
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
    </div>
  );
};
export default LaserFlow;
