// scenes.js — « L'histoire du trombone » (formule COURSE-POURSUITE) : le trombone rouge de Malik tombe dans le livre et file
// d'époque en époque : l'attache de Samuel Fay (États-Unis, 1867), les usines anglaises du trombone à double boucle (années 1890),
// la Norvège de 1940 (le trombone porté sur la veste), le trombone géant de 1989. Gag récurrent : la chaîne de trombones de Malik
// grandit à chaque époque… et sert de lasso à la fin.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0 };
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const ticks = (x0, y, len, n, h = 14, col = INK) => { for (let k = 0; k <= n; k++) stroke([[x0 + k * len / n, y], [x0 + k * len / n, y + (k % 5 ? h : h * 1.8)]], 2.5, { line: col }); };

// ———— the rulers ————
import { hand, PAL } from './chars.js';
export const WX = 1040;
export const RED = '#e8452f';

// ———— the objects ————
// a paper clip, the double loop (« trombone »); w: wire width
export function clip(x, y, s = 1, a = 0, col = '#a8aeb8', w = 7) {
  push(); translate(x, y); rotate(a); scale(s);
  const P = [[-34, 12], [-34, -50], [-22, -62], [-10, -50], [-10, 30], [2, 42], [14, 30], [14, -38], [4, -48], [-4, -38], [-4, 18]];
  const S = spline(P, false); stroke(S, w + 5, { line: INK }); stroke(S, w, { line: col }); pop();
}
// a chain of linked clips hanging from (x, y); n links shown (at most 14), swinging
export function chain(x, y, n, s = 1, t = 0, sw = 0, tip = null) {
  const k = Math.min(14, n); let px = x, py = y;
  for (let i = 0; i < k; i++) { const a = Math.sin(t * 3 + i * .4) * .08 * (1 + sw) + sw * .3; px += Math.sin(a) * 52 * s; py += Math.cos(a) * 52 * s; clip(px, py, .8 * s, a + (i % 2 ? .25 : -.25)); }
  if (tip) clip(px, py + 50 * s, .9 * s, 0, tip);
  return [px, py];
}
// Samuel Fay's 1867 ticket fastener: a bent wire holding a price tag
export function fayClip(x, y, s = 1, a = 0, col = '#a8aeb8') { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-40, 10, 80, 50, 6), { fill: '#f1e3c2', lw: 4, shade: () => text('$1', 0, 38, { font: '400 26px Bungee', fill: '#7a2a2a', outlineW: 0 }) });
  const S = spline([[-20, 30], [-20, -30], [0, -44], [20, -30], [20, 20]], false); stroke(S, 10, { line: INK }); stroke(S, 5, { line: col }); pop(); }
// a bolt of cloth; unroll: how far it has rolled out (x px)
export function bolt(x, y, s = 1, col = '#7b4fd1', unroll = 0) { push(); translate(x, y); scale(s);
  if (unroll > 0) shape(rr(0, -8, unroll, 16, 4), { fill: col, lw: 5 });
  shape(ell(unroll, -40, 40 * (1 - unroll / 2400 * .6), 40 * (1 - unroll / 2400 * .6), 16), { fill: col, lw: 6, shade: () => stroke(ell(unroll, -40, 14, 14, 10), 3) }); pop(); }
// the brass instrument, a slide trombone, to compare shapes
function brass(x, y, s = 1) { push(); translate(x, y); scale(s);
  const S = spline([[-200, 0], [140, 0], [170, 30], [140, 60], [-80, 60], [-110, 90], [-80, 120], [160, 120]], false); stroke(S, 26, { line: INK }); stroke(S, 18, { line: '#e9b949' });
  shape(spline([[160, 90], [260, 60], [270, 180], [160, 150]]), { fill: '#e9b949', lw: 6 }); pop(); }
// the sled
export function sled(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-90, -40, 180, 24, 6), { fill: '#c22f3a', lw: 5 }); stroke(spline([[-100, 0], [80, 0], [110, -20]], false), 8); for (const lx of [-60, 50]) stroke([[lx, -16], [lx, 0]], 6); pop(); }
// the giant paper clip (Sandvika, 1989): a steel clip standing on end, about 7 m tall
export function giant(x, y, s = 1) { push(); translate(x, y); scale(s);
  const P = [[-120, 0], [-120, -1000], [-60, -1070], [0, -1000], [0, -60], [60, 0], [120, -60], [120, -880], [60, -940], [10, -880], [10, -100]];
  const S = spline(P.map(([a, b]) => [a * 1.3, b]), false); stroke(S, 46, { line: INK }); stroke(S, 34, { line: '#8a96a8' }); stroke(S.map(([a, b]) => [a - 8, b]), 8, { line: 'rgba(255,255,255,.35)' });
  shape(rr(-240, -10, 480, 50, 10), { fill: '#a0a6b0', lw: 6 }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: Norway, 1940: a snowy street; a coat lapel with a paper clip pinned on it ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#9ab8d0', { boil: 0 }); for (let k = 0; k < 40; k++) { const v = (t * .15 + hash(k)) % 1; dot(hash(k + 4) * 1080, v * 1920, 5, '#fff'); }
  push(); translate(540, 1150); scale(lerp(1, 1.08, u));
  shape(spline([[-500, 900], [-420, -300], [-200, -560], [0, -600], [200, -560], [420, -300], [500, 900]]), { fill: '#3a4a6a', lw: 9 });
  shape([[-200, -560], [-40, -200], [-260, -120]], { fill: '#2a3a5a', lw: 7 }); shape([[200, -560], [40, -200], [260, -120]], { fill: '#2a3a5a', lw: 7 });
  clip(-170, -330, 2.4, .3);
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('UN SIMPLE TROMBONE…', 0, 0, { font: '400 62px Bungee', fill: '#fff', outlineW: 14 });
  text('UN ACTE DE COURAGE ?', 0, 100, { font: '400 62px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: the United States, 1867 — a street: a dry-goods shop with bolts of cloth outside, wooden boardwalk ————
export function w1(t, { unroll = 0 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f4', { boil: 0 });
  for (let k = 0; k < 6; k++) { const x = -900 + k * 600, c = ['#c98e6a', '#a8703a', '#d8b878'][k % 3]; shape(rect(x, 100, 560, FLOOR - 140), { fill: c, lw: 7 }); shape(rect(x - 20, 60, 600, 60), { fill: '#6e4426', lw: 6 });
    for (let j = 0; j < 2; j++) shape(rr(x + 60 + j * 240, 260, 180, 280, 6), { fill: '#e8f4fb', lw: 6 }); }
  shape(rr(1300, 160, 620, 110, 10), { fill: '#f1e3c2', lw: 6, shade: () => text('DRY GOODS', 1610, 215, { font: '400 44px Bungee', fill: '#7a2a2a' }) });
  gnd('#a8875a'); for (let x = -900; x < X1; x += 90) stroke([[x, FLOOR - 40], [x, FLOOR + 60]], 3, { line: '#8a6a44' });
  box(1400, FLOOR - 260, 500, 30, '#6e4426', 6); for (const lx of [1420, 1880]) stroke([[lx, FLOOR - 230], [lx, FLOOR - 40]], 12);
  for (let k = 0; k < 3; k++) { const col = ['#7b4fd1', '#2fbf9b', '#e9b949'][k]; if (k === 0 && unroll > 0) continue; bolt(1500 + k * 150, FLOOR - 260, 1, col); fayClip(1500 + k * 150, FLOOR - 330, .7, 0); }
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'victorian', hat: 'tophat', hairC: '#3a2416', top: '#3a3340', topS: '#2a2430', vest: '#7a5a3a', skin: '#f2c9a0', face: -1, arms: -.4, sm: .4 });
}
export function fayIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#7b4fd1', { boil: 0 }); for (let k = 0; k < 14; k++) stroke([[-100, k * 150], [1200, k * 150 + 60]], 4, { line: '#6a3fc0' });
  const k = ss(clamp(u / .4)); fayClip(540, lerp(500, 860, k), 4, 0);
  text('UNE ÉTIQUETTE', 540, 380, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 });
  if (u > .5) text('ACCROCHÉE AU TISSU', 540, 1500, { font: '400 54px Bungee', fill: '#ffe24a', outlineW: 12 });
  if (u > .3) clip(820, 820, 2.2, .3, RED);   // there it is!
}

// ———— w2: England, the 1890s — a factory: brick walls, a wire-bending machine, a belt, crates of clips ————
export function w2(t, { spray = 0 } = {}) {
  wall('#a8573a'); for (let y = -1200; y < FLOOR; y += 60) for (let x = -900 + ((y / 60) % 2) * 60; x < X1; x += 120) stroke(rect(x, y, 120, 60), 2, { line: '#8a4028' });
  for (const wx of [-400, 400]) { shape(rr(wx, 160, 400, 500, 8), { fill: '#c8d8e0', lw: 7 }); for (let k = 1; k < 4; k++) stroke([[wx + k * 100, 160], [wx + k * 100, 660]], 4); }
  plank('#5a5050', '#4a4040');
  // the machine: a spool of wire, wheels, a chute
  shape(ell(1350, FLOOR - 560, 90, 90, 30), { fill: '#8a8f98', lw: 7, shade: () => { for (let k = 0; k < 4; k++) stroke(ell(1350, FLOOR - 560, 80 - k * 16, 80 - k * 16, 20), 2, { line: '#c0c4cc' }); } });
  box(1260, FLOOR - 460, 420, 420, '#3a4a3a', 12); for (const [cx, r] of [[1380, 60], [1560, 44]]) { push(); translate(cx, FLOOR - 320); rotate(t * 4 * (r > 50 ? 1 : -1)); shape(ell(0, 0, r, r, 16), { fill: '#e9b949', lw: 5 }); for (let k = 0; k < 6; k++) stroke([[0, 0], [Math.cos(k) * r, Math.sin(k) * r]], 4); pop(); }
  stroke([[1350, FLOOR - 470], [1350, FLOOR - 400]], 4, { line: '#c0c4cc' });
  shape([[1680, FLOOR - 300], [1900, FLOOR - 200], [1900, FLOOR - 170], [1680, FLOOR - 260]], { fill: '#8a8f98', lw: 5 });   // the chute
  for (let k = 0; k < 3; k++) { box(1920 + k * 30, FLOOR - 200 - k * 0, 200, 160, '#a8703a', 6); }
  for (let k = 0; k < 8; k++) clip(1960 + hash(k) * 140, FLOOR - 210 + hash(k + 2) * 10, .5, hash(k) * 3);
  if (spray > 0) for (let k = 0; k < 30; k++) { const v = (t * 1.5 + hash(k)) % 1; clip(1700 + v * 500 * (.5 + hash(k)), FLOOR - 300 - Math.sin(v * Math.PI) * 400 * hash(k + 1) + v * 200, .6, v * 9 + k); }
  if (!VIEW.ins) figure(-300, FLOOR - 30, .76, t, { era: 'victorian', hat: null, top: '#4a4250', topS: '#3a3340', vest: '#6e5a48', hairC: '#8a5a34', skin: '#f2c9a0', face: 1, arms: -.6, sm: .4 });
}
export function brassIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2430', { boil: 0 });
  const k = ss(clamp(u / .4));
  clip(540, 700, 3.4, Math.PI / 2 * (1 - k));
  if (u > .35) { push(); translate(470, 1080); scale(1.4); brass(0, 0, 1); pop(); text('=', 540, 930, { font: '400 120px Bungee', fill: '#ffe24a', outlineW: 12 }); }
  text('« TROMBONE »', 540, 380, { font: '400 76px Bungee', fill: '#fff', outlineW: 12 });
}
// top view of the belt: hundreds of clips… one red one jumps into a crate
export function beltTop(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a4040', { boil: 0 });
  shape(rect(200, -100, 520, 2200), { fill: '#2a2430', lw: 8 }); for (let y = -100; y < 2100; y += 120) stroke([[200, y + (t * 300) % 120], [720, y + (t * 300) % 120]], 3, { line: '#4a4250' });
  for (let k = 0; k < 60; k++) { const y = ((hash(k) * 2200 + t * 300) % 2200) - 100; clip(240 + hash(k + 1) * 440, y, .9, hash(k + 2) * 6); }
  box(780, 1100, 260, 300, '#a8703a', 8);
  const j = clamp((u - .45) / .25), rx = lerp(460, 910, j), ry = lerp(900 + (1 - j) * 0, 1180, j) - Math.sin(j * Math.PI) * 300;
  clip(rx, j > 0 ? ry : 900 + ((t * 300) % 40), 1.3, j * 8, RED);
  if (u < .45) { stroke(ell(460, 900, 80, 80, 20), 8, { line: '#ffe24a' }); text('LE ROUGE !', 460, 760, { font: '400 54px Bungee', fill: '#ffe24a', outlineW: 12 }); }
  if (j >= 1) text('DANS LA CAISSE !', 540, 560, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w3: Norway, 1940 — a snowy street: painted wooden houses, snow on the roofs, a slope with sleds ————
export function w3(t, { sledX = null } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#b8c8d8', { boil: 0 });
  for (let k = 0; k < 6; k++) { const x = -900 + k * 520, c = ['#c22f3a', '#e9b949', '#3f7a9a', '#f1e3c2'][k % 4]; shape(rect(x, 300, 440, FLOOR - 340), { fill: c, lw: 7 }); shape([[x - 30, 300], [x + 220, 80], [x + 470, 300]], { fill: '#5a3a2a', lw: 7 }); shape(spline([[x - 30, 300], [x + 220, 80], [x + 470, 300], [x + 220, 130]]), { fill: '#fbfaf6', lw: 5 });
    for (let j = 0; j < 2; j++) shape(rr(x + 60 + j * 200, 420, 120, 140, 6), { fill: '#fff6dc', lw: 5 }); }
  shape([[X0, FLOOR - 40], [1700, FLOOR - 40], [X1, FLOOR + 200], [X1, FLOOR + 1200], [X0, FLOOR + 1200]], { fill: '#f4f6fa', lw: 6 });   // snow, sloping down to the right
  for (let k = 0; k < 40; k++) { const v = (t * .12 + hash(k)) % 1; dot(X0 + hash(k + 4) * (X1 - X0), -400 + v * 1800, 5, '#fff'); }
  if (!VIEW.ins) { figure(2150, FLOOR - 20, .76, t, { era: 'thirties', hat: 'fedora', top: '#3a4a6a', topS: '#2a3a5a', pants: '#3a3340', skin: '#f2c9a0', face: -1, arms: -.3, sm: .3 }); clip(2150 - 30, FLOOR - 470, .5, .3); }
}
export function lapelIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8c8d8', { boil: 0 });
  shape(spline([[-200, 2000], [-100, 300], [300, 100], [780, 100], [1180, 300], [1280, 2000]]), { fill: '#3a4a6a', lw: 9 });
  shape([[300, 100], [480, 700], [200, 900]], { fill: '#2a3a5a', lw: 8 }); shape([[780, 100], [600, 700], [880, 900]], { fill: '#2a3a5a', lw: 8 });
  clip(360, 520, 3, .35);
  if (u > .35) text('« NOUS RESTONS UNIS »', 540, 1300, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w4: Norway, 1989 — a lawn in front of a modern school building; the giant paper clip ————
export function w4(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(ell(300, 120, 90, 90, 30), '#fff4c0', { boil: .2 });
  shape(rect(-900, 300, 1500, FLOOR - 340), { fill: '#d8d4cc', lw: 7 }); for (let y = 360; y < FLOOR - 100; y += 140) for (let x = -860; x < 560; x += 160) shape(rr(x, y, 120, 100, 4), { fill: '#7ab0d0', lw: 4 });
  gnd('#7acf5a'); for (let k = 0; k < 30; k++) stroke([[-900 + hash(k) * 3400, FLOOR + 40 + hash(k + 3) * 300], [-890 + hash(k) * 3400, FLOOR + 20 + hash(k + 3) * 300]], 4, { line: '#5aaf3a' });
  giant(1550, FLOOR - 40, 1);
}

export function titleProp(t) { clip(0, 0, .8, t * 2, RED); }
// Malik's necklace of clips (drawn in his head's frame, under the chin); n clips, and the red one once caught
export function necklace(n, caught = 0) {
  const k = Math.min(n, 16); if (!k && !caught) return;
  for (let i = 0; i < k; i++) { const f = k > 1 ? i / (k - 1) : .5, a = Math.PI * (.12 + .76 * f), x = Math.cos(a) * 96, y = 112 + Math.sin(a) * 88; clip(x, y, .55, a + Math.PI / 2); }
  if (caught) clip(0, 214, .7, 0, RED);
}
