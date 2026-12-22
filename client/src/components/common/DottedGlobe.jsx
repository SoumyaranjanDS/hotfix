import { useEffect, useRef } from 'react';

const MARKERS = [
  { lat: 37.77, lon: -122.41, label: 'SF · React' },
  { lat: 51.5, lon: -0.12, label: 'LON · Systems' },
  { lat: 12.97, lon: 77.59, label: 'BLR · Node' },
  { lat: 35.67, lon: 139.65, label: 'TYO · DSA' },
  { lat: 52.52, lon: 13.4, label: 'BER · Security' },
  { lat: 1.35, lon: 103.82, label: 'SGP · Deploy' },
];

const ARCS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [2, 5],
  [0, 4],
  [4, 5],
];

function latLonToVec(lat, lon) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return [
    -Math.sin(phi) * Math.cos(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.sin(theta),
  ];
}

function buildSphereDots(count = 520) {
  const dots = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    dots.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return dots;
}

export function DottedGlobe({ size = 340, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dots = buildSphereDots(520);
    const markerVecs = MARKERS.map((m) => ({
      ...m,
      vec: latLonToVec(m.lat, m.lon),
    }));

    let rotY = 0.4;
    let rotX = 0.25;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let raf = 0;
    let visible = true;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const project = ([x, y, z]) => {
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;

      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      return [x1, y2, z2];
    };

    const draw = () => {
      t += 0.016;
      if (!dragging) rotY += 0.0035;

      const cx = size / 2;
      const cy = size / 2;
      const R = size * 0.39;

      ctx.clearRect(0, 0, size, size);

      // Subtle atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R * 1.16);
      halo.addColorStop(0, 'rgba(31, 79, 255, 0.06)');
      halo.addColorStop(0.7, 'rgba(96, 165, 250, 0.04)');
      halo.addColorStop(1, 'rgba(6, 9, 15, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.16, 0, Math.PI * 2);
      ctx.fill();

      // Dotted globe surface
      for (const d of dots) {
        const [px, py, pz] = project(d);
        if (pz < -0.15) continue;
        const alpha = 0.12 + 0.45 * Math.max(0, pz);
        ctx.fillStyle = `rgba(148, 197, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + px * R, cy - py * R, pz > 0.4 ? 1.35 : 0.95, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing arcs between markers
      ARCS.forEach(([aIdx, bIdx], idx) => {
        const a = markerVecs[aIdx].vec;
        const b = markerVecs[bIdx].vec;
        const pa = project(a);
        const pb = project(b);
        if (pa[2] < 0 && pb[2] < 0) return;

        const mid = [
          (a[0] + b[0]) * 0.5,
          (a[1] + b[1]) * 0.5,
          (a[2] + b[2]) * 0.5,
        ];
        const len = Math.hypot(mid[0], mid[1], mid[2]) || 1;
        const lift = 1.28;
        const pm = project([
          (mid[0] / len) * lift,
          (mid[1] / len) * lift,
          (mid[2] / len) * lift,
        ]);

        const ax = cx + pa[0] * R;
        const ay = cy - pa[1] * R;
        const mx = cx + pm[0] * R;
        const my = cy - pm[1] * R;
        const bx = cx + pb[0] * R;
        const by = cy - pb[1] * R;

        ctx.strokeStyle = 'rgba(96, 165, 250, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, bx, by);
        ctx.stroke();

        // Flowing pulse dot along the arc
        const p = (t * 0.35 + idx * 0.22) % 1;
        const inv = 1 - p;
        const fx = inv * inv * ax + 2 * inv * p * mx + p * p * bx;
        const fy = inv * inv * ay + 2 * inv * p * my + p * p * by;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Markers & labels
      for (const m of markerVecs) {
        const [px, py, pz] = project(m.vec);
        if (pz < 0.05) continue;
        const sx = cx + px * R;
        const sy = cy - py * R;
        const alpha = Math.min(1, pz * 1.4);

        ctx.fillStyle = `rgba(52, 211, 153, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = `rgba(245, 240, 222, ${(alpha * 0.85).toFixed(2)})`;
        ctx.fillText(m.label, sx + 7, sy + 3);
      }

      if (visible) raf = requestAnimationFrame(draw);
    };

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.008;
      rotX = Math.max(-0.85, Math.min(0.85, rotX + dy * 0.006));
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`cursor-grab active:cursor-grabbing touch-pan-y select-none ${className}`}
      aria-label="Global developer activity globe"
    />
  );
}
