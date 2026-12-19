// Generates our own cartoon drawings of the PT exercise positions (no third-party art).
// Run: npm run drawings -w @work-ouch/pt   → writes src/pictures/cartoon/<key>.png (+ preview.html here).
// Rendering the PNGs needs Playwright's Chromium (preinstalled in cloud sessions; else `npx playwright install chromium`).
// A pose is a few joint targets (hips, ankles, wrists); knees and elbows are solved with 2-bone IK.
// Units are roughly centimetres, y up, floor at y = 0, figure facing right.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const L = { torso: 50, neck: 5, head: 10, upper: 28, fore: 26, hand: 7, thigh: 42, shin: 40, foot: 22 };
const W = { torso: 18, thigh: 13, shin: 10, upper: 8, fore: 7, hand: 6, neck: 6, foot: 7 };
const C = {
  bg: '#F1F5F9', line: '#1F2937', skin: '#F3C9A6', skinFar: '#DDAE88', shirt: '#4D7C0F', shirtFar: '#3F6212',
  shorts: '#334155', shortsFar: '#1E293B', shoe: '#111827', prop: '#CBD5E1', propLine: '#94A3B8', pad: '#93C5FD', wood: '#B08968',
};
const rad = (d) => (d * Math.PI) / 180;
const dir = (d) => [Math.cos(rad(d)), Math.sin(rad(d))];
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** 2-bone IK: joint between root and target, on the side `prefer` points to ({x:1} = forward). */
function ik(root, target, a, b, prefer, warn) {
  const v = sub(target, root);
  let d = len(v);
  if (d > a + b - 0.01) { if (d > a + b + 1.5) warn(`reach short by ${(d - a - b).toFixed(1)}`); d = a + b - 0.01; }
  const base = Math.atan2(v[1], v[0]);
  const A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const mids = [base + A, base - A].map((t) => [root[0] + a * Math.cos(t), root[1] + a * Math.sin(t)]);
  const score = (m) => (prefer.x ?? 0) * m[0] + (prefer.y ?? 0) * m[1];
  const mid = score(mids[0]) >= score(mids[1]) ? mids[0] : mids[1];
  const end = [root[0] + d * Math.cos(base), root[1] + d * Math.sin(base)];
  return [mid, end];
}

/** Foot from heel, toe or ankle plus the heel→toe angle. Returns heel, toe, ankle. */
function foot(f) {
  const u = dir(f.a), n = dir(f.a + 90);
  let heel;
  if (f.heel) heel = f.heel;
  else if (f.toe) heel = add(f.toe, u, -L.foot);
  else heel = add(add(f.ankle, u, -5), n, -7);
  return { heel, toe: add(heel, u, L.foot), ankle: add(add(heel, u, 5), n, 7) };
}

function figure(pose, warn) {
  const hip = pose.hip;
  const shoulder = add(hip, dir(pose.torso), L.torso);
  const neckTop = add(shoulder, dir(pose.head ?? pose.torso), L.neck);
  const head = add(neckTop, dir(pose.head ?? pose.torso), L.head - 1);
  const legs = {}, arms = {};
  for (const side of ['far', 'near']) {
    const lg = pose.legs[side];
    const f = foot(lg.foot);
    const [knee, ankle] = ik(hip, f.ankle, L.thigh, L.shin, lg.knee ?? { x: 1 }, (m) => warn(`${side} leg ${m}`));
    legs[side] = { knee, ankle, heel: f.heel, toe: f.toe };
    const ar = pose.arms[side];
    const [elbow, wrist] = ik(shoulder, ar.wrist, L.upper, L.fore, ar.elbow ?? { y: -1 }, (m) => warn(`${side} arm ${m}`));
    const handDir = ar.hand !== undefined ? dir(ar.hand) : (() => { const v = sub(wrist, elbow); const l = len(v); return [v[0] / l, v[1] / l]; })();
    arms[side] = { elbow, wrist, fingers: add(wrist, handDir, L.hand) };
  }
  return { hip, shoulder, neckTop, head, legs, arms, facing: pose.facing ?? 1 };
}

// ---- SVG -----------------------------------------------------------------------------
function draw(fig, props, mark) {
  const pts = [];
  const P = (p) => { pts.push(p); return `${p[0].toFixed(1)},${(-p[1]).toFixed(1)}`; };
  const seg = (a, b, w, color, outline = true) =>
    (outline ? `<path d="M${P(a)}L${P(b)}" stroke="${C.line}" stroke-width="${w + 2.6}" stroke-linecap="round"/>` : '') +
    `<path d="M${P(a)}L${P(b)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  const poly = (ps, w, color) =>
    `<path d="M${ps.map(P).join('L')}" stroke="${C.line}" stroke-width="${w + 2.6}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    `<path d="M${ps.map(P).join('L')}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const leg = (s, far) => {
    const l = fig.legs[s];
    return poly([fig.hip, l.knee, l.ankle], W.shin, far ? C.skinFar : C.skin) +
      seg(fig.hip, lerp(fig.hip, l.knee, 0.55), W.thigh, far ? C.shortsFar : C.shorts) +
      seg(l.heel, l.toe, W.foot, C.shoe);
  };
  const arm = (s, far) => {
    const a = fig.arms[s];
    return poly([fig.shoulder, a.elbow, a.wrist, a.fingers], W.fore, far ? C.skinFar : C.skin) +
      seg(fig.shoulder, lerp(fig.shoulder, a.elbow, 0.45), W.upper + 2, far ? C.shirtFar : C.shirt);
  };
  const torsoTop = lerp(fig.hip, fig.shoulder, 0.97);
  const front = dir(Math.atan2(fig.head[1] - fig.neckTop[1], fig.head[0] - fig.neckTop[0]) * 180 / Math.PI - 90 * fig.facing);
  const nose = add(fig.head, front, L.head - 1);
  const body =
    arm('far', true) + leg('far', true) +
    seg(fig.hip, torsoTop, W.torso, C.shirt) + seg(fig.hip, lerp(fig.hip, fig.shoulder, 0.18), W.torso + 1, C.shorts) +
    seg(fig.shoulder, fig.neckTop, W.neck, C.skin) +
    `<circle cx="${nose[0].toFixed(1)}" cy="${(-nose[1]).toFixed(1)}" r="3" fill="${C.skin}" stroke="${C.line}" stroke-width="1.3"/>` +
    `<circle cx="${fig.head[0].toFixed(1)}" cy="${(-fig.head[1]).toFixed(1)}" r="${L.head}" fill="${C.skin}" stroke="${C.line}" stroke-width="1.3"/>` +
    leg('near', false) + arm('near', false) + ring(fig, mark, P);
  pts.push(add(fig.head, [L.head, L.head]), add(fig.head, [-L.head, -L.head]));
  const propSvg = props.map((p) => prop(p, P)).join('');
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => -p[1]);
  const pad = 13; // room for stroke widths
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) + pad - x0, h = Math.max(...ys) + pad - y0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}" width="${(w * 2).toFixed(0)}" height="${(h * 2).toFixed(0)}">` +
    `<rect x="${x0.toFixed(0)}" y="${y0.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${C.bg}"/>` + propSvg + body + '</svg>';
}

/** A circle that points out one spot, e.g. { at: 'far.toe' } ("look here"). */
function ring(fig, mark, P) {
  if (!mark) return '';
  const [side, part] = mark.at.split('.');
  const c = fig.legs[side][part];
  const r = mark.r ?? 12;
  P([c[0] - r - 2, c[1] - r - 2]); P([c[0] + r + 2, c[1] + r + 2]);
  return `<circle cx="${c[0].toFixed(1)}" cy="${(-c[1]).toFixed(1)}" r="${r}" fill="none" stroke="#EA580C" stroke-width="2.5" stroke-dasharray="5 3"/>`;
}

function prop(p, P) {
  const rect = (x, y, w, h, fill, stroke = C.propLine, r = 2) => {
    P([x, y]); P([x + w, y + h]);
    return `<rect x="${x}" y="${-(y + h)}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  };
  switch (p.type) {
    case 'floor': return `<path d="M${P([p.from, 0])}L${P([p.to, 0])}" stroke="${C.propLine}" stroke-width="2"/>`;
    case 'wall': return rect(p.x, 0, p.w ?? 10, p.h ?? 170, C.prop, C.propLine, 0);
    case 'pad': return rect(p.x, 0, p.w, 4, C.pad, '#60A5FA', 2);
    case 'step': return rect(p.x, 0, p.w, p.h, C.prop);
    case 'pole': return `<path d="M${P([p.x, 0])}L${P([p.x, p.h])}" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>`;
    case 'stool': return rect(p.x, p.h - 4, p.w, 4, C.wood, '#7F5539', 1) +
      `<path d="M${P([p.x + 3, 0])}L${P([p.x + 5, p.h - 4])}M${P([p.x + p.w - 3, 0])}L${P([p.x + p.w - 5, p.h - 4])}" stroke="#7F5539" stroke-width="3" stroke-linecap="round"/>`;
    case 'chair': return rect(p.x, p.h - 5, p.w, 5, '#E2E8F0', C.propLine, 2) +
      `<path d="M${P([p.x + 3, 0])}L${P([p.x + 3, p.h - 5])}M${P([p.x + p.w - 3, 0])}L${P([p.x + p.w - 3, p.h - 5])}M${P([p.x + 2, p.h])}L${P([p.x - 2, p.h + 30])}" stroke="${C.propLine}" stroke-width="3" stroke-linecap="round"/>`;
    case 'mat': return rect(p.from, 0, p.to - p.from, 2.5, C.pad, '#60A5FA', 1);
    default: throw new Error(p.type);
  }
}

// ---- Poses ---------------------------------------------------------------------------
const flat = (x) => ({ heel: [x, 0], a: 0 });
const ATG = { hip: [36, 29], torso: 90, head: 90,
      legs: { far: { foot: { toe: [-32, 0], a: -35 }, knee: { y: 1 } }, near: { foot: flat(40) } },
      arms: { far: { wrist: [40, 34], hand: -90 }, near: { wrist: [42, 31], hand: -80, elbow: { x: -1 } } } };
const DRAWINGS = {
  'kot-tib-1': {
    pose: { hip: [13, 80], torso: 97, head: 85, legs: { far: { foot: flat(44) }, near: { foot: flat(41) } },
      arms: { far: { wrist: [22, 82] }, near: { wrist: [20, 80], hand: -60 } } },
    props: [{ type: 'wall', x: -10 }, { type: 'floor', from: -10, to: 75 }],
  },
  'kot-tib-2': {
    pose: { hip: [13, 80], torso: 97, head: 80, legs: { far: { foot: { heel: [44, 0], a: 35 } }, near: { foot: { heel: [41, 0], a: 35 } } },
      arms: { far: { wrist: [22, 82] }, near: { wrist: [20, 80], hand: -60 } } },
    props: [{ type: 'wall', x: -10 }, { type: 'floor', from: -10, to: 75 }],
  },
  'kot-fhl-1': {
    pose: { hip: [11, 88], torso: 70, head: 70, legs: { far: { foot: { toe: [3, 0], a: -15 } }, near: { foot: { toe: [0, 0], a: -15 } } },
      arms: { far: { wrist: [79, 142], hand: 95 }, near: { wrist: [79, 138], hand: 95 } } },
    props: [{ type: 'wall', x: 80, h: 175 }, { type: 'floor', from: -30, to: 80 }],
  },
  'kot-fhl-2': {
    pose: { hip: [17, 96], torso: 75, head: 75, legs: { far: { foot: { toe: [3, 0], a: -55 } }, near: { foot: { toe: [0, 0], a: -55 } } },
      arms: { far: { wrist: [79, 150], hand: 95 }, near: { wrist: [79, 146], hand: 95 } } },
    props: [{ type: 'wall', x: 80, h: 175 }, { type: 'floor', from: -30, to: 80 }],
  },
  'kot-fhl-harder': {
    pose: { hip: [17, 96], torso: 75, head: 75,
      legs: { far: { foot: { ankle: [-8, 34], a: -100 }, knee: { x: 1 } }, near: { foot: { toe: [0, 0], a: -55 } } },
      arms: { far: { wrist: [79, 150], hand: 95 }, near: { wrist: [79, 146], hand: 95 } } },
    props: [{ type: 'wall', x: 80, h: 175 }, { type: 'floor', from: -30, to: 80 }],
  },
  'kot-kcr-1': {
    pose: { hip: [-24, 70], torso: 78, head: 80, legs: { far: { foot: flat(-20) }, near: { foot: flat(-23) } },
      arms: { far: { wrist: [37, 122], hand: 95 }, near: { wrist: [37, 118], hand: 95 } } },
    props: [{ type: 'wall', x: 38, h: 160 }, { type: 'floor', from: -50, to: 38 }],
  },
  'kot-kcr-2': {
    pose: { hip: [-20, 80], torso: 78, head: 80, legs: { far: { foot: { toe: [2, 0], a: -40 } }, near: { foot: { toe: [-1, 0], a: -40 } } },
      arms: { far: { wrist: [37, 130], hand: 95 }, near: { wrist: [37, 126], hand: 95 } } },
    props: [{ type: 'wall', x: 38, h: 160 }, { type: 'floor', from: -50, to: 38 }],
  },
  'kot-ps-2': {
    pose: { hip: [-4, 70], torso: 86, head: 75,
      legs: { far: { foot: flat(0) }, near: { foot: { heel: [46, 0], a: 25 }, knee: { y: 1 } } },
      arms: { far: { wrist: [-34, 100], hand: 90 }, near: { wrist: [6, 72], hand: -70, elbow: { x: 1 } } } },
    props: [{ type: 'pole', x: -38, h: 160 }, { type: 'floor', from: -48, to: 80 }],
  },
  'kot-ps-3': {
    pose: { hip: [-2, 58], torso: 82, head: 70,
      legs: { far: { foot: flat(0) }, near: { foot: { heel: [58, 0], a: 25 }, knee: { y: 1 } } },
      arms: { far: { wrist: [-34, 88], hand: 90 }, near: { wrist: [9, 60], hand: -70, elbow: { x: 1 } } } },
    props: [{ type: 'pole', x: -38, h: 160 }, { type: 'floor', from: -48, to: 90 }],
  },
  'kot-atg-1': {
    pose: ATG,
    props: [{ type: 'floor', from: -60, to: 80 }],
  },
  'kot-atg-easier': {
    pose: { hip: [34, 50], torso: 74, head: 78,
      legs: { far: { foot: { toe: [-24, 0], a: -35 }, knee: { y: 1 } }, near: { foot: { heel: [40, 20], a: 0 } } },
      arms: { far: { wrist: [80, 64], hand: 0 }, near: { wrist: [78, 62], hand: 0 } } },
    props: [{ type: 'step', x: 32, w: 36, h: 20 }, { type: 'stool', x: 74, w: 22, h: 60 }, { type: 'floor', from: -55, to: 105 }],
  },
  'kot-ew-1': {
    pose: { hip: [10, 86], torso: -45, head: -60,
      legs: { far: { foot: { toe: [24, 0], a: -30 } }, near: { foot: flat(0) } },
      arms: { far: { wrist: [63, 6], hand: 0 }, near: { wrist: [60, 6], hand: 0 } } },
    props: [{ type: 'mat', from: -10, to: 85 }, { type: 'floor', from: -15, to: 90 }],
  },
  'kot-ew-goal': {
    pose: { hip: [8, 88], torso: -62, head: -80,
      legs: { far: { foot: flat(3) }, near: { foot: flat(0) } },
      arms: { far: { wrist: [44, 6], hand: 0 }, near: { wrist: [41, 6], hand: 0 } } },
    props: [{ type: 'mat', from: -10, to: 60 }, { type: 'floor', from: -15, to: 65 }],
  },
  'kot-ls-1': {
    pose: { hip: [0, 9], torso: 100, head: 85,
      legs: { far: { foot: { ankle: [82, 6], a: 80 } }, near: { foot: { ankle: [77, 34], a: 95 } } },
      arms: { far: { wrist: [0, 7], hand: 0 }, near: { wrist: [-2, 7], hand: 0, elbow: { x: -1 } } } },
    props: [{ type: 'mat', from: -25, to: 100 }, { type: 'floor', from: -30, to: 105 }],
  },
  'kot-ls-2': {
    pose: { hip: [0, 19], torso: 92, head: 85,
      legs: { far: { foot: { ankle: [80, 7], a: 80 } }, near: { foot: { ankle: [77, 40], a: 95 } } },
      arms: { far: { wrist: [3, 15], hand: -90 }, near: { wrist: [1, 15], hand: -90, elbow: { x: -1 } } } },
    props: [{ type: 'mat', from: -25, to: 100 }, { type: 'floor', from: -30, to: 105 }],
  },
  'kot-ls-3': {
    pose: { hip: [0, 19], torso: 92, head: 85,
      legs: { far: { foot: { ankle: [81, 27], a: 95 } }, near: { foot: { ankle: [81, 24], a: 95 } } },
      arms: { far: { wrist: [3, 15], hand: -90 }, near: { wrist: [1, 15], hand: -90, elbow: { x: -1 } } } },
    props: [{ type: 'mat', from: -25, to: 100 }, { type: 'floor', from: -30, to: 105 }],
  },
  'kot-cs-1': {
    pose: { hip: [16, 44], torso: 72, head: 70,
      legs: { far: { foot: flat(52), }, near: { foot: { ankle: [-20, 34], a: 180 }, knee: { y: -1 } } },
      arms: { far: { wrist: [50, 52], hand: -60 }, near: { wrist: [47, 54], hand: -60 } } },
    props: [{ type: 'pad', x: 0, w: 22 }, { type: 'chair', x: -48, w: 40, h: 30 }, { type: 'floor', from: -55, to: 85 }],
  },
  'kot-cs-goal': {
    pose: { hip: [27, 37], torso: 110, head: 95,
      legs: { far: { foot: flat(62), knee: { y: 1 } }, near: { foot: { ankle: [5, 45], a: 92 }, knee: { y: -1 } } },
      arms: { far: { wrist: [40, 44], hand: -50 }, near: { wrist: [37, 42], hand: -50 } } },
    props: [{ type: 'wall', x: -10, h: 150 }, { type: 'pad', x: 0, w: 24 }, { type: 'floor', from: -10, to: 90 }],
  },
  // ---- the poses for the rest of the book's pictures ----
  'kot-tib-easier': {
    pose: { hip: [13, 86], torso: 96, head: 80, legs: { far: { foot: { heel: [29, 0], a: 30 } }, near: { foot: { heel: [26, 0], a: 30 } } },
      arms: { far: { wrist: [20, 86] }, near: { wrist: [18, 84], hand: -60 } } },
    props: [{ type: 'wall', x: -10 }, { type: 'floor', from: -10, to: 75 }],
  },
  'kot-tib-harder': {
    pose: { hip: [13, 70], torso: 97, head: 80, legs: { far: { foot: { heel: [59, 0], a: 30 } }, near: { foot: { heel: [56, 0], a: 30 } } },
      arms: { far: { wrist: [24, 72] }, near: { wrist: [22, 70], hand: -60 } } },
    props: [{ type: 'wall', x: -10 }, { type: 'floor', from: -10, to: 95 }],
  },
  'kot-fhl-easier': {
    pose: { hip: [42, 98], torso: 80, head: 80, legs: { far: { foot: { toe: [35, 0], a: -55 } }, near: { foot: { toe: [32, 0], a: -55 } } },
      arms: { far: { wrist: [79, 152], hand: 95 }, near: { wrist: [79, 148], hand: 95 } } },
    props: [{ type: 'wall', x: 80, h: 175 }, { type: 'floor', from: 0, to: 80 }],
  },
  'kot-kcr-harder': {
    pose: { hip: [-20, 80], torso: 78, head: 80,
      legs: { far: { foot: { ankle: [-45, 26], a: -100 }, knee: { x: 1 } }, near: { foot: { toe: [-1, 0], a: -40 } } },
      arms: { far: { wrist: [37, 130], hand: 95 }, near: { wrist: [37, 126], hand: 95 } } },
    props: [{ type: 'wall', x: 38, h: 160 }, { type: 'floor', from: -60, to: 38 }],
  },
  'kot-ps-1': {
    pose: { hip: [0, 86], torso: 90, head: 88,
      legs: { far: { foot: flat(-6) }, near: { foot: flat(8) } },
      arms: { far: { wrist: [-34, 112], hand: 90 }, near: { wrist: [5, 84], hand: -85, elbow: { x: -1 } } } },
    props: [{ type: 'pole', x: -38, h: 160 }, { type: 'floor', from: -48, to: 50 }],
  },
  'kot-ps-goal': {
    pose: { hip: [-2, 52], torso: 80, head: 68,
      legs: { far: { foot: flat(0) }, near: { foot: { heel: [62, 7], a: 22 }, knee: { y: 1 } } },
      arms: { far: { wrist: [-34, 84], hand: 90 }, near: { wrist: [11, 55], hand: -70, elbow: { x: 1 } } } },
    props: [{ type: 'pole', x: -38, h: 160 }, { type: 'floor', from: -48, to: 95 }],
  },
  'kot-atg-toes': {
    pose: ATG,
    props: [{ type: 'floor', from: -60, to: 80 }],
    mark: { at: 'far.toe', r: 10 },
  },
  'kot-atg-knee': {
    pose: ATG,
    props: [{ type: 'floor', from: -60, to: 80 }],
    mark: { at: 'far.knee', r: 11 },
  },
  'kot-ew-2': {
    pose: { hip: [10, 86], torso: -45, head: -60,
      legs: { far: { foot: flat(3) }, near: { foot: { toe: [24, 0], a: -30 } } },
      arms: { far: { wrist: [63, 6], hand: 0 }, near: { wrist: [60, 6], hand: 0 } } },
    props: [{ type: 'mat', from: -10, to: 85 }, { type: 'floor', from: -15, to: 90 }],
  },
  'kot-cs-2': {
    pose: { hip: [32, 39], torso: 22, head: 0,
      legs: { far: { foot: flat(62), knee: { y: 1 } }, near: { foot: { ankle: [5, 45], a: 92 }, knee: { y: -1 } } },
      arms: { far: { wrist: [86, 5], hand: 0 }, near: { wrist: [83, 5], hand: 0 } } },
    props: [{ type: 'wall', x: -10, h: 150 }, { type: 'pad', x: 0, w: 24 }, { type: 'floor', from: -10, to: 105 }],
  },
};

const out = {};
for (const [key, { pose, props, mark }] of Object.entries(DRAWINGS)) {
  out[key] = draw(figure(pose, (m) => console.warn(`${key}: ${m}`)), props, mark);
}
writeFileSync(join(here, 'preview.html'), `<!doctype html><body style="margin:0;background:#fff;font:14px system-ui;display:flex;flex-wrap:wrap;gap:12px;padding:12px">` +
  Object.entries(out).map(([k, s]) => `<figure style="margin:0"><div style="height:200px">${s.replace('<svg ', '<svg style="height:200px;width:auto" ')}</div><figcaption>${k}</figcaption></figure>`).join('') + '</body>');
// PNGs at 3× for sharp phone and iPad screens.
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { chromium = (await import('playwright')).chromium; }
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 3 });
for (const [key, svg] of Object.entries(out)) {
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.locator('svg').screenshot({ path: join(here, '..', 'src', 'pictures', 'cartoon', `${key}.png`) });
}
await browser.close();
console.log(`wrote ${Object.keys(out).length} drawings to src/pictures/cartoon`);
