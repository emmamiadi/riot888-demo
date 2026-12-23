import { useMemo } from 'react';

// Chrome thorn clusters drawn as vectors. Every horn is a smooth curved taper split into lengthwise strips
// (flutes); each strip is shaded from a light direction so the metal reads as rounded and grooved.
const rng = (seed) => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const f1 = (n) => n.toFixed(1);

const RAMP = [[0, [10, 10, 14]], [0.25, [48, 48, 58]], [0.5, [140, 141, 151]], [0.75, [216, 217, 223]], [1, [255, 255, 255]]];
function chrome(s) {
  s = clamp(s);
  for (let i = 1; i < RAMP.length; i++) {
    if (s <= RAMP[i][0]) {
      const [a, ca] = RAMP[i - 1], [b, cb] = RAMP[i], k = (s - a) / (b - a);
      return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`;
    }
  }
  return '#fff';
}

function sample(P, t) {
  const u = 1 - t;
  const c = [0, 1].map((k) => u*u*u*P[0][k] + 3*u*u*t*P[1][k] + 3*u*t*t*P[2][k] + t*t*t*P[3][k]);
  const d = [0, 1].map((k) => 3*u*u*(P[1][k]-P[0][k]) + 6*u*t*(P[2][k]-P[1][k]) + 3*t*t*(P[3][k]-P[2][k]));
  const l = Math.hypot(d[0], d[1]) || 1;
  return { c, t: [d[0] / l, d[1] / l], n: [-d[1] / l, d[0] / l] };
}

function horn(x, y, tx, ty, bend, w0, steps = 24) {
  const dx = tx - x, dy = ty - y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const P = [[x, y], [x + ux*len*0.33 + nx*bend*len*0.28, y + uy*len*0.33 + ny*bend*len*0.28], [x + ux*len*0.72 + nx*bend*len*0.34, y + uy*len*0.72 + ny*bend*len*0.34], [tx, ty]];
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, s = sample(P, t);
    return { ...s, w: w0 * Math.pow(1 - t, 0.82) * (1 + 0.14 * Math.sin(Math.PI * Math.min(1, t * 1.4))), at: t };
  });
  return { P, pts };
}

const K = 5, CHUNK = 4, LIGHT = [-0.45, -0.65, 0.62];
function drawHorn({ pts }) {
  const out = [], U = Array.from({ length: K + 1 }, (_, k) => -1 + (2 * k) / K);
  const edge = (i, u) => [pts[i].c[0] + pts[i].n[0] * pts[i].w * u, pts[i].c[1] + pts[i].n[1] * pts[i].w * u];
  for (let j = 0; j < pts.length - 1; j += CHUNK) {
    const j2 = Math.min(pts.length - 1, j + CHUNK), mid = pts[Math.min(pts.length - 1, j + 2)];
    for (let k = 0; k < K; k++) {
      const u = (U[k] + U[k + 1]) / 2, nz = Math.sqrt(Math.max(0, 1 - u * u));
      const nx = mid.n[0] * u, ny = mid.n[1] * u;
      const dot = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
      const spec = Math.pow(clamp(2 * dot * nz - LIGHT[2]), 12);
      const s = (0.1 + 0.6 * clamp(dot) + 0.95 * spec + 0.16 * Math.sin(ny * 5 + 1.3 + k)) * (0.62 + 0.38 * clamp(mid.at * 3));
      const a = [], b = [];
      for (let i = j; i <= j2; i++) { a.push(edge(i, U[k])); b.push(edge(i, U[k + 1])); }
      const d = 'M' + a.concat(b.reverse()).map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
      out.push({ d, fill: chrome(s) });
    }
  }
  const line = (u) => 'M' + pts.map((_, i) => edge(i, u).map(f1).join(' ')).join('L');
  const sil = 'M' + pts.map((_, i) => edge(i, 1).map(f1).join(' ')).join('L') + 'L' + [...pts].reverse().map((_, i) => edge(pts.length - 1 - i, -1).map(f1).join(' ')).join('L') + 'Z';
  return { strips: out, grooves: U.slice(1, -1).map(line), lit: line(-0.35), sil };
}

function cluster(seed, mains, branches) {
  const r = rng(seed), horns = [], stems = [];
  for (const m of mains) {
    const main = horn(m.x, m.y, m.tx, m.ty, m.bend, m.w);
    stems.push(main); // drawn last so it covers the flat base of every branch
    for (let i = 0; i < branches; i++) {
      const t = 0.1 + (0.72 * (i + r() * 0.8)) / branches, s = main.pts[Math.round(t * 24)];
      const side = i % 2 ? 1 : -1, ang = Math.atan2(s.t[1], s.t[0]) + side * (0.55 + r() * 0.7);
      const len = 70 + r() * 105, w = Math.max(6, s.w * (0.62 + r() * 0.3));
      horns.push(horn(s.c[0], s.c[1], s.c[0] + Math.cos(ang) * len, s.c[1] + Math.sin(ang) * len, (r() - 0.4) * 1.5, w));
    }
  }
  return horns.concat(stems).map(drawHorn);
}

export const VARIANTS = {
  a: [7, [{ x: -30, y: 40, tx: 190, ty: 300, bend: 0.5, w: 36 }, { x: -30, y: 540, tx: 160, ty: 280, bend: -0.45, w: 32 }], 5],
  b: [13, [{ x: -30, y: 120, tx: 210, ty: 200, bend: -0.5, w: 34 }, { x: -30, y: 470, tx: 190, ty: 380, bend: 0.55, w: 34 }], 4],
  c: [21, [{ x: -30, y: 20, tx: 150, ty: 280, bend: 0.6, w: 32 }, { x: -30, y: 300, tx: 210, ty: 470, bend: 0.45, w: 34 }], 5],
  d: [34, [{ x: -30, y: 200, tx: 220, ty: 110, bend: 0.5, w: 36 }, { x: -30, y: 360, tx: 200, ty: 520, bend: -0.5, w: 32 }], 4],
  e: [45, [{ x: -30, y: 80, tx: 180, ty: 330, bend: -0.55, w: 34 }, { x: -30, y: 520, tx: 220, ty: 360, bend: 0.5, w: 36 }], 5],
};
export const VARIANT_KEYS = Object.keys(VARIANTS);

export default function Thorns({ variant = 'a', className = '' }) {
  const horns = useMemo(() => cluster(...VARIANTS[variant]), [variant]);
  return (
    <svg className={'thorns ' + className} viewBox="0 0 300 560" aria-hidden="true" focusable="false">
      {horns.map((h, i) => (
        <g key={i}>
          <path d={h.sil} fill="#0b0b0e" stroke="#0b0b0e" strokeWidth="1.6" strokeLinejoin="round" />
          {h.strips.map((s, j) => <path key={j} d={s.d} fill={s.fill} stroke={s.fill} strokeWidth=".5" />)}
          {h.grooves.map((d, j) => <path key={j} d={d} fill="none" stroke="#050507" strokeOpacity=".75" strokeWidth=".7" />)}
          <path d={h.lit} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".6" />
          <path d={h.sil} fill="none" stroke="#050507" strokeWidth=".8" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}
