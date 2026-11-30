#!/usr/bin/env node
// Traditorium module art — procedural, original, reproducible.
//
//   node scripts/generate-art.mjs            # every scene → public/art/
//   node scripts/generate-art.mjs replay     # one scene
//
// Each module gets a cinematic scene built from real market vocabulary
// (candles, structure levels, equity curves, session arcs, ledgers) rendered in
// true perspective, then lit (volumetric glows, rim light, floor reflection),
// graded and grained. Two grades per scene from the SAME geometry:
//   dark  — midnight #030407 ground, cobalt light, acid-lime accents
//   light — a cobalt → sky-blue gradient panel (the soft-blue fintech hero),
//           white/sky light, lime accents
// The left ~40% of every frame is kept calm and dark/deep so hero typography
// stays readable (the component adds its own scrim on top as well).
//
// Output: public/art/<scene>-<grade>-<w>.webp at 960/1600/2400 wide, 8:3.
// Deterministic (seeded PRNG) — re-running produces identical files.
// These are placeholders-by-design for photography: swap any file for a
// photograph of the same name/aspect and every hero picks it up.

import { mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const W = 2400;
const H = 900;
const SIZES = [960, 1600, 2400];
const OUT = path.resolve("public/art");

// ── Palettes ──────────────────────────────────────────────────────────────
const GRADES = {
  dark: {
    bg0: "#030407", bg1: "#060b16", bg2: "#0a1630",
    line: "#3d7bea", lineSoft: "#1558c9", glow: "#1558c9", glow2: "#2f6fe4",
    ink: "#c9d9ee", panel: "#0b111d", panelEdge: "#1d3a6e",
    lime: "#d4ff24", up: "#3d7bea", down: "#5b6878", gold: "#d8b25a", goldDeep: "#7a5a1c",
    fog: "#0d2550", floor: "#02040a", scrim: "#030407",
  },
  light: {
    bg0: "#0e3f94", bg1: "#1558c9", bg2: "#5aa7e6",
    line: "#ffffff", lineSoft: "#b9ddf7", glow: "#d9eefc", glow2: "#ffffff",
    ink: "#ffffff", panel: "#1a5fcf", panelEdge: "#b9ddf7",
    lime: "#d4ff24", up: "#ffffff", down: "#9cc6ee", gold: "#ffe08a", goldDeep: "#c99a2e",
    fog: "#b9ddf7", floor: "#0e3f94", scrim: "#0e3f94",
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => Math.round(n * 10) / 10;

/** Pinhole camera: world (x right, y up, z forward) → screen. */
function camera({ cx = W * 0.62, cy = H * 0.46, focal = 900, camY = 140, camZ = 0 } = {}) {
  return (x, y, z) => {
    const zz = Math.max(1, z - camZ);
    const s = focal / zz;
    return [cx + x * s, cy - (y - camY) * s, s];
  };
}

/** Random-walk OHLC series (shape only — never presented as data). */
function candles(r, n, start = 100, vol = 2.2, drift = 0.25) {
  const out = [];
  let c = start;
  for (let i = 0; i < n; i++) {
    const o = c;
    c = o + (r() - 0.5 + drift * 0.2) * vol * 2;
    const h = Math.max(o, c) + r() * vol;
    const l = Math.min(o, c) - r() * vol;
    out.push({ o, h, l, c });
  }
  return out;
}

function defs(g, extra = "") {
  return `<defs>
    <filter id="blur-xl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
    <filter id="blur-l" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>
    <filter id="blur-m" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
    <filter id="blur-s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="table" tableValues="0 0.07"/></feComponentTransfer>
    </filter>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${g.bg0}"/><stop offset="0.55" stop-color="${g.bg1}"/><stop offset="1" stop-color="${g.bg2}"/>
    </linearGradient>
    <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${g.scrim}" stop-opacity="0.92"/>
      <stop offset="0.34" stop-color="${g.scrim}" stop-opacity="0.55"/>
      <stop offset="0.62" stop-color="${g.scrim}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="floorfade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${g.floor}" stop-opacity="0"/><stop offset="1" stop-color="${g.floor}" stop-opacity="0.9"/>
    </linearGradient>
    <radialGradient id="vignette" cx="0.6" cy="0.45" r="0.85">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/>
    </radialGradient>
    ${extra}
  </defs>`;
}

function frame(g, body, { extraDefs = "", glow = [] } = {}) {
  const glows = glow
    .map(
      ([x, y, r, c, o], i) =>
        `<radialGradient id="gl${i}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="0.45" stop-color="${c}" stop-opacity="${f(o * 0.45)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` +
        `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 2.1)}" ry="${f(r * 1.5)}" fill="url(#gl${i})"/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${defs(g, extraDefs)}
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${glows}
  ${body}
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>
</svg>`;
}

/** Perspective floor grid. */
function floorGrid(g, P, { y = 0, x0 = -2400, x1 = 2400, z0 = 200, z1 = 5200, step = 200, op = 0.22 } = {}) {
  let s = "";
  for (let x = x0; x <= x1; x += step) {
    const [ax, ay] = P(x, y, z0);
    const [bx, by] = P(x, y, z1);
    s += `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`;
  }
  for (let z = z0; z <= z1; z += step) {
    const [ax, ay] = P(x0, y, z);
    const [bx, by] = P(x1, y, z);
    s += `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}" opacity="${f(Math.max(0.15, 1 - z / z1))}"/>`;
  }
  return `<g stroke="${g.lineSoft}" stroke-width="1.2" opacity="${op}">${s}</g>`;
}

/** Flat 2D candle chart drawn in a box (for screens / sheets). */
function chart2d(g, r, { x, y, w, h, n = 48, curve = false, lime = true, opacity = 1 }) {
  const cs = candles(r, n);
  const lo = Math.min(...cs.map((c) => c.l));
  const hi = Math.max(...cs.map((c) => c.h));
  const sy = (v) => y + h - ((v - lo) / (hi - lo)) * h;
  const cw = w / n;
  let s = "";
  cs.forEach((c, i) => {
    const cx = x + i * cw + cw / 2;
    const up = c.c >= c.o;
    const col = up ? g.up : g.down;
    s += `<line x1="${f(cx)}" x2="${f(cx)}" y1="${f(sy(c.h))}" y2="${f(sy(c.l))}" stroke="${col}" stroke-width="${f(Math.max(1, cw * 0.12))}"/>`;
    const top = sy(Math.max(c.o, c.c));
    const bh = Math.max(1.5, Math.abs(sy(c.o) - sy(c.c)));
    s += `<rect x="${f(cx - cw * 0.32)}" y="${f(top)}" width="${f(cw * 0.64)}" height="${f(bh)}" rx="${f(cw * 0.08)}" fill="${col}" opacity="${up ? 0.95 : 0.7}"/>`;
  });
  if (curve) {
    const pts = cs.map((c, i) => `${f(x + i * cw + cw / 2)},${f(sy((c.o + c.c) / 2) - h * 0.06)}`).join(" ");
    s += `<polyline points="${pts}" fill="none" stroke="${g.lineSoft}" stroke-width="${f(Math.max(1.4, w / 500))}" opacity="0.8"/>`;
  }
  if (lime) {
    const i = Math.floor(n * 0.82);
    const c = cs[i];
    s += `<circle cx="${f(x + i * cw + cw / 2)}" cy="${f(sy(c.h) - 8)}" r="${f(Math.max(3, cw * 0.28))}" fill="${g.lime}"/>`;
  }
  return `<g opacity="${opacity}">${s}</g>`;
}

// ── Scenes ────────────────────────────────────────────────────────────────

/** Dashboard — the command desk: a curved wall of terminals in perspective. */
function command(g) {
  const r = rng(11);
  const P = camera({ cx: W * 0.66, cy: H * 0.5, focal: 1000, camY: 230 });
  let screens = "";
  const panels = [
    [-1150, 1500, 34], [-560, 1300, 14], [40, 1250, 0], [640, 1300, -14], [1220, 1500, -34],
  ];
  panels.forEach(([x, z, rot], i) => {
    const w = 560, h = 330, y0 = 140;
    const dz = Math.sin((rot * Math.PI) / 180) * w * 0.5;
    const a = P(x - w / 2, y0 + h, z + dz), b = P(x + w / 2, y0 + h, z - dz);
    const c = P(x + w / 2, y0, z - dz), d = P(x - w / 2, y0, z + dz);
    const pts = [a, b, c, d].map((p) => `${f(p[0])},${f(p[1])}`).join(" ");
    const sx = Math.min(a[0], d[0]), ex = Math.max(b[0], c[0]);
    const sy = Math.min(a[1], b[1]), ey = Math.max(c[1], d[1]);
    screens += `<polygon points="${pts}" fill="${g.panel}" stroke="${g.panelEdge}" stroke-width="2"/>`;
    screens += `<clipPath id="scr${i}"><polygon points="${pts}"/></clipPath>`;
    screens += `<g clip-path="url(#scr${i})">${chart2d(g, r, { x: sx + 18, y: sy + 30, w: ex - sx - 36, h: ey - sy - 60, n: 36 + i * 4, curve: i % 2 === 0, lime: i === 2 })}</g>`;
    // reflection
    screens += `<g transform="translate(0 ${f(2 * Math.max(c[1], d[1]) + 10)}) scale(1 -1)" opacity="0.18" filter="url(#blur-s)"><polygon points="${pts}" fill="${g.glow}"/></g>`;
  });
  // city bokeh behind
  let bokeh = "";
  for (let i = 0; i < 70; i++) {
    bokeh += `<circle cx="${f(W * 0.35 + r() * W * 0.65)}" cy="${f(H * 0.1 + r() * H * 0.35)}" r="${f(4 + r() * 16)}" fill="${r() > 0.85 ? g.lime : g.lineSoft}" opacity="${f(0.08 + r() * 0.22)}"/>`;
  }
  return frame(g, `<g filter="url(#blur-m)">${bokeh}</g>${floorGrid(g, P, { y: 0, op: 0.12 })}${screens}`, {
    glow: [[W * 0.7, H * 0.35, 420, g.glow, 0.55], [W * 0.9, H * 0.8, 300, g.glow2, 0.25]],
  });
}

/** Today — pre-market dawn: layered skyline + the three session arcs. */
function dawn(g) {
  const r = rng(23);
  let layers = "";
  [0.62, 0.7, 0.8].forEach((base, li) => {
    let x = W * 0.25;
    let d = `M ${f(x)} ${H}`;
    while (x < W + 40) {
      const bw = 40 + r() * 110;
      const bh = H * (0.12 + r() * (0.34 - li * 0.08));
      d += ` L ${f(x)} ${f(H * base - bh)} L ${f(x + bw)} ${f(H * base - bh)}`;
      x += bw + r() * 14;
    }
    d += ` L ${W} ${H} Z`;
    const op = [0.55, 0.75, 1][li];
    layers += `<path d="${d}" fill="${li === 2 ? g.floor : g.panel}" opacity="${op}"/>`;
    if (li === 1) {
      for (let k = 0; k < 160; k++) {
        layers += `<rect x="${f(W * 0.3 + r() * W * 0.7)}" y="${f(H * (0.36 + r() * 0.3))}" width="5" height="7" fill="${r() > 0.93 ? g.lime : g.glow}" opacity="${f(0.25 + r() * 0.5)}"/>`;
      }
    }
  });
  // session arcs (Tokyo → London → New York) across the sky
  const arcs = [
    [W * 0.42, W * 0.7, H * 0.2, g.lineSoft, 0.6],
    [W * 0.58, W * 0.88, H * 0.12, g.line, 0.9],
    [W * 0.72, W * 1.02, H * 0.2, g.lime, 0.95],
  ]
    .map(([x0, x1, top, c, o]) => `<path d="M ${f(x0)} ${f(H * 0.56)} Q ${f((x0 + x1) / 2)} ${f(top)} ${f(x1)} ${f(H * 0.56)}" fill="none" stroke="${c}" stroke-width="3" opacity="${o}"/>`)
    .join("");
  return frame(g, `<rect y="${f(H * 0.5)}" width="${W}" height="${f(H * 0.12)}" fill="${g.glow}" opacity="0.35" filter="url(#blur-l)"/>${arcs}${layers}`, {
    glow: [[W * 0.78, H * 0.6, 520, g.glow2, 0.55], [W * 0.5, H * 0.65, 380, g.glow, 0.35]],
  });
}

/** Strategy Lab — monumental glass candles forming market structure. */
function research(g) {
  const r = rng(37);
  const P = camera({ cx: W * 0.58, cy: H * 0.72, focal: 1050, camY: 380 });
  const cs = candles(r, 16, 300, 70, 1.4);
  const lo = Math.min(...cs.map((c) => c.l));
  let body = floorGrid(g, P, { op: 0.16 });
  const items = [];
  cs.forEach((c, i) => {
    const x = -700 + i * 150;
    const z = 1250 + Math.abs(i - 8) * 30;
    items.push({ c, x, z, i });
  });
  items.sort((a, b) => b.z - a.z);
  for (const { c, x, z, i } of items) {
    const k = 0.9;
    const y0 = (Math.min(c.o, c.c) - lo) * k;
    const y1 = (Math.max(c.o, c.c) - lo) * k + 14;
    const [ax, ay] = P(x - 48, y1, z), [bx, by] = P(x + 48, y0, z);
    const [wx, wy1] = P(x, (c.h - lo) * k, z), [, wy0] = P(x, (c.l - lo) * k, z);
    const up = c.c >= c.o;
    body += `<line x1="${f(wx)}" x2="${f(wx)}" y1="${f(wy1)}" y2="${f(wy0)}" stroke="${g.lineSoft}" stroke-width="3" opacity="0.8"/>`;
    body += `<rect x="${f(ax)}" y="${f(ay)}" width="${f(bx - ax)}" height="${f(by - ay)}" rx="4" fill="${up ? g.line : g.panel}" fill-opacity="${up ? 0.35 : 0.85}" stroke="${g.line}" stroke-width="2" stroke-opacity="0.9"/>`;
    if (i === 12) body += `<circle cx="${f(wx)}" cy="${f(wy1 - 26)}" r="11" fill="${g.lime}"/><circle cx="${f(wx)}" cy="${f(wy1 - 26)}" r="30" fill="${g.lime}" opacity="0.35" filter="url(#blur-m)"/>`;
  }
  // structure levels
  const lv = [0.32, 0.62];
  for (const t of lv) {
    const yv = t * 560;
    const [ax, ay] = P(-1000, yv, 1300), [bx, by] = P(1700, yv, 1300);
    body += `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}" stroke="${t > 0.5 ? g.lime : g.line}" stroke-width="2" stroke-dasharray="14 10" opacity="0.7"/>`;
  }
  return frame(g, body, { glow: [[W * 0.66, H * 0.4, 460, g.glow, 0.6], [W * 0.95, H * 0.2, 260, g.glow2, 0.3]] });
}

/** Analytics — a heatmap terrain with a floating equity curve. */
function terrain(g) {
  const r = rng(51);
  const P = camera({ cx: W * 0.62, cy: H * 0.34, focal: 820, camY: 640 });
  let bars = "";
  const cols = 34, rows = 16;
  for (let zr = rows - 1; zr >= 0; zr--) {
    for (let xc = 0; xc < cols; xc++) {
      const x = -1500 + xc * 110, z = 1700 + zr * 170;
      const hgt = 40 + (Math.sin(xc * 0.35) + Math.cos(zr * 0.5 + xc * 0.12) + 2) * 90 + r() * 50;
      const [ax, ay] = P(x - 36, hgt, z), [bx, by] = P(x + 36, 0, z);
      const hot = hgt > 390 && r() > 0.8;
      const col = hot ? g.lime : hgt > 260 ? g.line : g.lineSoft;
      bars += `<rect x="${f(ax)}" y="${f(ay)}" width="${f(Math.max(1, bx - ax))}" height="${f(Math.max(1, by - ay))}" fill="${col}" opacity="${f(0.25 + (1 - zr / rows) * 0.55)}"/>`;
    }
  }
  // floating equity curve
  let pts = "";
  let v = 520;
  for (let i = 0; i <= 60; i++) {
    v += (r() - 0.38) * 40;
    const [x, y] = P(-1500 + i * 62, v + 260, 1900);
    pts += `${f(x)},${f(y)} `;
  }
  const curve = `<polyline points="${pts}" fill="none" stroke="${g.lime}" stroke-width="5" opacity="0.95"/><polyline points="${pts}" fill="none" stroke="${g.lime}" stroke-width="22" opacity="0.25" filter="url(#blur-m)"/>`;
  return frame(g, bars + curve, { glow: [[W * 0.7, H * 0.25, 480, g.glow, 0.5], [W * 0.5, H * 0.9, 380, g.glow2, 0.3]] });
}

/** Journal — an archive of annotated chart sheets fanned in perspective. */
function archive(g) {
  const r = rng(67);
  let sheets = "";
  const n = 7;
  for (let i = 0; i < n; i++) {
    const cx = W * (0.5 + i * 0.075), cy = H * (0.52 + (i % 2) * 0.04);
    const w = 520, h = 360, rot = -14 + i * 4.5;
    sheets += `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)}) skewX(-8)">
      <rect x="${-w / 2 + 14}" y="${-h / 2 + 22}" width="${w}" height="${h}" rx="10" fill="#000" opacity="0.35" filter="url(#blur-m)"/>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="${g.panel}" stroke="${g.panelEdge}" stroke-width="2"/>
      ${chart2d(g, r, { x: -w / 2 + 26, y: -h / 2 + 50, w: w - 52, h: h - 110, n: 30, curve: false, lime: i === n - 2 })}
      <line x1="${-w / 2 + 26}" x2="${-w / 2 + 160}" y1="${-h / 2 + 28}" y2="${-h / 2 + 28}" stroke="${g.ink}" stroke-width="6" stroke-linecap="round" opacity="0.5"/>
      <path d="M ${-w / 2 + 60} ${h / 2 - 70} q 120 -90 260 -40" fill="none" stroke="${i === n - 2 ? g.lime : g.lineSoft}" stroke-width="3" stroke-dasharray="8 7" opacity="0.85"/>
    </g>`;
  }
  return frame(g, sheets, { glow: [[W * 0.72, H * 0.45, 460, g.glow, 0.5], [W * 0.92, H * 0.85, 260, g.glow2, 0.3]] });
}

/** Accounts — capital: stacked bullion ingots under a cobalt light. */
function vault(g) {
  const P = camera({ cx: W * 0.64, cy: H * 0.56, focal: 1000, camY: 300 });
  let body = floorGrid(g, P, { op: 0.1 });
  const bars = [];
  for (let layer = 0; layer < 4; layer++) {
    for (let k = 0; k < 6 - layer; k++) {
      for (let row = 0; row < 2; row++) {
        bars.push({ x: -700 + k * 240 + layer * 120, y: layer * 70, z: 1300 + row * 160 });
      }
    }
  }
  bars.sort((a, b) => b.z - a.z || a.y - b.y);
  const gid = `<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g.gold}"/><stop offset="1" stop-color="${g.goldDeep}"/></linearGradient>`;
  for (const b of bars) {
    const w = 210, d = 120, h = 66;
    const tl = P(b.x - w / 2 + 18, b.y + h, b.z + d / 2), tr = P(b.x + w / 2 - 18, b.y + h, b.z + d / 2);
    const fl = P(b.x - w / 2, b.y, b.z - d / 2), fr = P(b.x + w / 2, b.y, b.z - d / 2);
    const ftl = P(b.x - w / 2 + 18, b.y + h, b.z - d / 2 + 14), ftr = P(b.x + w / 2 - 18, b.y + h, b.z - d / 2 + 14);
    const pt = (p) => `${f(p[0])},${f(p[1])}`;
    body += `<polygon points="${pt(tl)} ${pt(tr)} ${pt(ftr)} ${pt(ftl)}" fill="${g.gold}" opacity="0.95"/>`;
    body += `<polygon points="${pt(ftl)} ${pt(ftr)} ${pt(fr)} ${pt(fl)}" fill="url(#gold)"/>`;
  }
  // capital rings
  let rings = "";
  for (let i = 0; i < 4; i++) rings += `<ellipse cx="${f(W * 0.66)}" cy="${f(H * 0.62)}" rx="${520 + i * 170}" ry="${110 + i * 36}" fill="none" stroke="${i === 1 ? g.lime : g.line}" stroke-width="${i === 1 ? 2.5 : 1.5}" opacity="${f(0.55 - i * 0.1)}"/>`;
  return frame(g, rings + body, { extraDefs: gid, glow: [[W * 0.66, H * 0.42, 420, g.glow, 0.55], [W * 0.6, H * 0.75, 300, g.gold, 0.18]] });
}

/** Prop firms — an institutional trading floor receding to a vanishing point. */
function floor(g) {
  const r = rng(83);
  const P = camera({ cx: W * 0.64, cy: H * 0.42, focal: 900, camY: 260 });
  let body = floorGrid(g, P, { op: 0.14, step: 260 });
  const desks = [];
  for (let row = 0; row < 9; row++) for (const side of [-1, 1]) for (let k = 0; k < 3; k++) desks.push({ x: side * (360 + k * 300), z: 900 + row * 420 });
  desks.sort((a, b) => b.z - a.z);
  for (const dsk of desks) {
    const a = P(dsk.x - 120, 210, dsk.z), b = P(dsk.x + 120, 110, dsk.z);
    const sw = b[0] - a[0], sh = b[1] - a[1];
    body += `<rect x="${f(a[0])}" y="${f(a[1])}" width="${f(sw)}" height="${f(sh)}" rx="${f(Math.max(1, sw * 0.03))}" fill="${g.panel}" stroke="${g.panelEdge}" stroke-width="${f(Math.max(0.6, sw / 120))}"/>`;
    if (sw > 30) body += chart2d(g, r, { x: a[0] + sw * 0.08, y: a[1] + sh * 0.18, w: sw * 0.84, h: sh * 0.64, n: 18, curve: false, lime: r() > 0.85 });
    const t = P(dsk.x - 160, 100, dsk.z), u = P(dsk.x + 160, 100, dsk.z);
    body += `<line x1="${f(t[0])}" y1="${f(t[1])}" x2="${f(u[0])}" y2="${f(u[1])}" stroke="${g.lineSoft}" stroke-width="${f(Math.max(0.6, sw / 60))}" opacity="0.6"/>`;
  }
  // wall display: a rising curve with a drawdown band
  const wa = P(-700, 900, 5000), wb = P(700, 380, 5000);
  body += `<rect x="${f(wa[0])}" y="${f(wa[1])}" width="${f(wb[0] - wa[0])}" height="${f(wb[1] - wa[1])}" fill="${g.panel}" stroke="${g.line}" stroke-width="1.5" opacity="0.9"/>`;
  let p = "", v = 0;
  for (let i = 0; i <= 30; i++) { v += (r() - 0.3) * 1; p += `${f(wa[0] + ((wb[0] - wa[0]) * i) / 30)},${f(wb[1] - 10 - (v / 12) * (wb[1] - wa[1]))} `; }
  body += `<polyline points="${p}" fill="none" stroke="${g.lime}" stroke-width="2.5"/>`;
  return frame(g, body, { glow: [[W * 0.64, H * 0.35, 460, g.glow, 0.55], [W * 0.9, H * 0.7, 260, g.glow2, 0.25]] });
}

/** Backtesting — a corridor of candles receding along a replay timeline. */
function replay(g) {
  const r = rng(97);
  const P = camera({ cx: W * 0.62, cy: H * 0.5, focal: 820, camY: 200 });
  let body = floorGrid(g, P, { op: 0.14, step: 240 });
  const series = { [-1]: candles(r, 60, 200, 26, 0.6), [1]: candles(r, 60, 200, 26, -0.2) };
  const lo = Math.min(...[...series[-1], ...series[1]].map((c) => c.l));
  const cs = series[-1];
  for (let i = cs.length - 1; i >= 0; i--) {
    const z = 700 + i * 110;
    for (const side of [-1, 1]) {
      const c = series[side][i];
      const x = side * 520 + (side < 0 ? 0 : 40);
      const y0 = (Math.min(c.o, c.c) - lo) * 3.2, y1 = (Math.max(c.o, c.c) - lo) * 3.2 + 10;
      const a = P(x - 22, y1, z), b = P(x + 22, y0, z);
      const w1 = P(x, (c.h - lo) * 3.2, z), w0 = P(x, (c.l - lo) * 3.2, z);
      const up = c.c >= c.o;
      const op = f(Math.max(0.15, 1 - i / cs.length));
      body += `<line x1="${f(w1[0])}" x2="${f(w1[0])}" y1="${f(w1[1])}" y2="${f(w0[1])}" stroke="${g.lineSoft}" stroke-width="${f(Math.max(0.8, w1[2] * 3))}" opacity="${op}"/>`;
      body += `<rect x="${f(a[0])}" y="${f(a[1])}" width="${f(Math.max(1, b[0] - a[0]))}" height="${f(Math.max(1, b[1] - a[1]))}" fill="${up ? g.line : g.down}" opacity="${op}"/>`;
    }
  }
  // timeline track + lime playhead
  const t0 = P(0, 2, 600), t1 = P(0, 2, 7200);
  body += `<line x1="${f(t0[0])}" y1="${f(t0[1])}" x2="${f(t1[0])}" y2="${f(t1[1])}" stroke="${g.line}" stroke-width="4" opacity="0.8"/>`;
  for (let z = 700; z < 7000; z += 330) { const [x, y, s] = P(0, 2, z); body += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(1.5, s * 7))}" fill="${g.line}" opacity="0.7"/>`; }
  const ph0 = P(-700, 0, 1500), ph1 = P(700, 0, 1500), ph2 = P(-700, 700, 1500), ph3 = P(700, 700, 1500);
  body += `<polygon points="${f(ph0[0])},${f(ph0[1])} ${f(ph1[0])},${f(ph1[1])} ${f(ph3[0])},${f(ph3[1])} ${f(ph2[0])},${f(ph2[1])}" fill="${g.lime}" opacity="0.07"/>`;
  body += `<line x1="${f(ph0[0])}" y1="${f(ph0[1])}" x2="${f(ph1[0])}" y2="${f(ph1[1])}" stroke="${g.lime}" stroke-width="4"/>`;
  return frame(g, body, { glow: [[W * 0.62, H * 0.45, 380, g.glow, 0.6], [W * 0.62, H * 0.55, 160, g.glow2, 0.5]] });
}

/** Edge / markets — a dotted globe with session arcs between the three centres. */
function globe(g) {
  const r = rng(113);
  const cx = W * 0.7, cy = H * 0.62, R = 560;
  const tilt = 0.35, spin = 0.9;
  const proj = (lat, lon) => {
    const x = Math.cos(lat) * Math.sin(lon + spin), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon + spin);
    const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
    return [cx + x * R, cy - y2 * R, z2];
  };
  let dots = "";
  for (let la = -80; la <= 80; la += 4) {
    for (let lo = -180; lo < 180; lo += 4 / Math.max(0.2, Math.cos((la * Math.PI) / 180))) {
      const [x, y, z] = proj((la * Math.PI) / 180, (lo * Math.PI) / 180);
      if (z < 0) continue;
      // continents-ish noise mask: denser bands
      const land = Math.sin(lo * 0.05 + la * 0.03) + Math.cos(la * 0.09 - lo * 0.02) > 0.35;
      if (!land && r() > 0.12) continue;
      dots += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + z * 2.4)}" fill="${land ? g.line : g.lineSoft}" opacity="${f(0.2 + z * 0.65)}"/>`;
    }
  }
  const cities = { tokyo: [35.7, 139.7], london: [51.5, -0.1], ny: [40.7, -74] };
  const pos = Object.fromEntries(Object.entries(cities).map(([k, [la, lo]]) => [k, proj((la * Math.PI) / 180, (lo * Math.PI) / 180)]));
  const arc = (a, b, col, w) => {
    const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 220;
    return `<path d="M ${f(a[0])} ${f(a[1])} Q ${f(mx)} ${f(my)} ${f(b[0])} ${f(b[1])}" fill="none" stroke="${col}" stroke-width="${w}" opacity="0.9"/>`;
  };
  let arcs = arc(pos.tokyo, pos.london, g.line, 3) + arc(pos.london, pos.ny, g.lime, 3.5);
  for (const p of Object.values(pos)) if (p[2] > 0) arcs += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="9" fill="${g.lime}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="28" fill="${g.lime}" opacity="0.3" filter="url(#blur-m)"/>`;
  const rim = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${R + 6}" fill="none" stroke="${g.glow}" stroke-width="18" opacity="0.35" filter="url(#blur-m)"/>`;
  return frame(g, rim + dots + arcs, { glow: [[cx, cy, 520, g.glow, 0.45], [cx - 300, cy - 300, 260, g.glow2, 0.2]] });
}

/** Discipline / goals / achievements — a rising staircase of steps (progress). */
function summit(g) {
  const r = rng(131);
  const P = camera({ cx: W * 0.6, cy: H * 0.7, focal: 900, camY: 300 });
  let body = floorGrid(g, P, { op: 0.12 });
  const steps = 12;
  for (let i = steps - 1; i >= 0; i--) {
    const x = -500 + i * 150, z = 1500 + i * 40, h = 60 + i * 55;
    const top = [P(x - 70, h, z + 60), P(x + 70, h, z + 60), P(x + 70, h, z - 60), P(x - 70, h, z - 60)];
    const front = [P(x - 70, h, z - 60), P(x + 70, h, z - 60), P(x + 70, 0, z - 60), P(x - 70, 0, z - 60)];
    const pt = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join(" ");
    const last = i === steps - 1;
    body += `<polygon points="${pt(front)}" fill="${g.panel}" stroke="${g.panelEdge}" stroke-width="1.5"/>`;
    body += `<polygon points="${pt(top)}" fill="${last ? g.lime : g.line}" opacity="${last ? 1 : f(0.3 + i / steps * 0.5)}"/>`;
  }
  let stars = "";
  for (let i = 0; i < 90; i++) stars += `<circle cx="${f(W * 0.3 + r() * W * 0.7)}" cy="${f(r() * H * 0.45)}" r="${f(1 + r() * 2.2)}" fill="${g.ink}" opacity="${f(0.15 + r() * 0.5)}"/>`;
  return frame(g, stars + body, { glow: [[W * 0.8, H * 0.3, 380, g.glow, 0.55], [W * 0.55, H * 0.75, 320, g.glow2, 0.25]] });
}

/** Settings / data — a calm blueprint of connected system nodes. */
function system(g) {
  const r = rng(149);
  let body = "";
  const nodes = Array.from({ length: 26 }, () => [W * (0.42 + r() * 0.56), H * (0.12 + r() * 0.76)]);
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]);
      if (d < 330) body += `<path d="M ${f(nodes[i][0])} ${f(nodes[i][1])} H ${f((nodes[i][0] + nodes[j][0]) / 2)} V ${f(nodes[j][1])} H ${f(nodes[j][0])}" fill="none" stroke="${g.lineSoft}" stroke-width="1.6" opacity="0.5"/>`;
    }
  }
  nodes.forEach(([x, y], i) => {
    const hot = i % 9 === 4;
    body += `<rect x="${f(x - 16)}" y="${f(y - 16)}" width="32" height="32" rx="7" fill="${g.panel}" stroke="${hot ? g.lime : g.line}" stroke-width="2.5"/>`;
    body += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="${hot ? g.lime : g.line}"/>`;
  });
  let grid = "";
  for (let x = 0; x < W; x += 60) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
  for (let y = 0; y < H; y += 60) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
  return frame(g, `<g stroke="${g.lineSoft}" stroke-width="1" opacity="0.08">${grid}</g>${body}`, { glow: [[W * 0.72, H * 0.5, 460, g.glow, 0.45]] });
}

const SCENES = { command, dawn, research, terrain, archive, vault, floor, replay, globe, summit, system };

// ── Render ────────────────────────────────────────────────────────────────
mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
for (const [name, scene] of Object.entries(SCENES)) {
  if (only.length && !only.includes(name)) continue;
  for (const [grade, g] of Object.entries(GRADES)) {
    const svg = Buffer.from(scene(g));
    const master = await sharp(svg, { density: 72 }).png().toBuffer();
    for (const w of SIZES) {
      const file = path.join(OUT, `${name}-${grade}-${w}.webp`);
      const info = await sharp(master).resize({ width: w }).webp({ quality: w >= 2400 ? 70 : 74, effort: 6 }).toFile(file);
      console.log(`${path.relative(process.cwd(), file)}  ${Math.round(info.size / 1024)} KB`);
    }
  }
}
