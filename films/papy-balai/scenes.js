// scenes.js — « L'histoire du balai » (formule COURSE-POURSUITE) : un mouton de poussière échappe au balai de Malik et
// saute dans le livre ; ils le poursuivent d'époque en époque : le balai de genêt (Bretagne), le balai en sorgho de Levi
// Dickenson (Massachusetts, 1797), le balai mécanique (1876), la machine à aspirer de Hubert Booth (Londres, 1901).
// Gag récurrent : la poussière fait éternuer Papy, de plus en plus fort, et l'éternuement souffle le mouton plus loin.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, mBroom: 0, mSweep: 0, mHose: 0, mad: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
const C = Math.cos, Sn = Math.sin;
// the runaway dust bunny: a grey fluff ball with two eyes and tiny feet
export function bunny(x, y, s = 1, t = 0, { look = -1, scared = 0, hop = 0 } = {}) {
  push(); translate(x, y - hop); scale(s);
  for (const d of [-1, 1]) { const ph = Sn(t * 24 + (d > 0 ? Math.PI : 0)); stroke([[d * 14, -6], [d * 16 + ph * 8, 6]], 5, { line: '#5a5a62' }); }
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10; fillOnly(ell(C(a) * 26, -36 + Sn(a) * 22, 16, 14, 10), k % 2 ? '#a8a8b0' : '#bcbcc4', { boil: .5 }); }
  shape(ell(0, -36, 30, 26, 18), { fill: '#b4b4bc', lw: 4, boil: .5 });
  for (const d of [-1, 1]) { shape(ell(look * 8 + d * 11, -42, 8, scared ? 11 : 9, 8), { fill: '#fff', lw: 3 }); fillOnly(ell(look * 11 + d * 11, -41, 3.5, 3.5, 6), INK, { boil: 0 }); }
  pop(); }
export function genetBroom(x, y, s = 1, a = 0) {   // a bundle of broom-plant twigs, yellow flowers, tied to a stick
  push(); translate(x, y); rotate(a); scale(s);
  stroke([[0, 0], [0, -320]], 12, { line: '#8a5a34' });
  for (let k = 0; k < 9; k++) { const dx = (k - 4) * 12; stroke(spline([[0, -10], [dx * .6, 60], [dx * 1.6, 150]]), 5, { line: '#4a7a3a' }); if (k % 2) fillOnly(ell(dx * 1.4, 120 + (k % 3) * 10, 8, 6, 6), '#ffd23a', { boil: .2 }); }
  stroke([[-16, 6], [16, 6]], 8, { line: '#c9a44a' });
  pop(); }
export function sorghumBroom(x, y, s = 1, a = 0) {   // 1797: a stiff fan of golden sorghum straw, sewn in bands
  push(); translate(x, y); rotate(a); scale(s);
  stroke([[0, 0], [0, -340]], 12, { line: '#8a5a34' });
  shape([[-24, 0], [24, 0], [70, 150], [-70, 150]], { fill: '#e9b949', lw: 5, shade: () => { for (let k = -5; k <= 5; k++) stroke([[k * 4, 6], [k * 12, 148]], 2, { line: '#c9942a' }); } });
  for (const yy of [20, 50]) stroke([[-28 - yy * .15, yy], [28 + yy * .15, yy]], 5, { line: '#c22f3a' });
  pop(); }
export function sweeper(x, y, s = 1, t = 0, ang = -.9) {   // 1876: the carpet sweeper — a box on little wheels, a brush inside, a long handle
  push(); translate(x, y); scale(s);
  push(); translate(0, -60); rotate(ang); stroke([[0, 0], [0, -330]], 10, { line: '#6e4426' }); pop();
  shape(rr(-110, -80, 220, 70, 14), { fill: '#7a2a2a', lw: 6, shade: () => stroke([[-100, -60], [100, -60]], 3, { line: '#c9a44a' }) });
  for (const d of [-1, 1]) { shape(ell(d * 80, -10, 16, 16, 8), { fill: '#3a3340', lw: 4 }); stroke([[d * 80, -10], [d * 80 + C(t * 12) * 12, -10 + Sn(t * 12) * 12]], 3, { line: '#c8ccd4' }); }
  pop(); }
export function dustpan(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape([[-70, -10], [70, -10], [60, 30], [-60, 30]], { fill: '#e8452f', lw: 5 }); stroke([[0, -10], [0, -90]], 10, { line: '#e8452f' }); pop(); }
export function brush(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(rr(-60, -20, 120, 30, 8), { fill: '#3fb6e8', lw: 4 }); for (let k = 0; k < 10; k++) stroke([[-54 + k * 12, 10], [-56 + k * 12, 40]], 3, { line: '#2a2430' }); stroke([[60, -6], [130, -30]], 10, { line: '#3fb6e8' }); pop(); }
export function hoseEnd(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-60, -14, 120, 28, 10), { fill: '#5a5a62', lw: 5 }); shape([[-60, -14], [-100, -24], [-100, 24], [-60, 14]], { fill: '#5a5a62', lw: 5 }); pop(); }
export const blow = (x, y, t, dir = 1, n = 6, a = 1, len = 260) => { for (let k = 0; k < n; k++) { const ph = (t * 1.6 + k / n) % 1, yy = y + (hash(k) - .5) * 260, xx = x + dir * ph * 500; stroke(spline([[xx, yy], [xx + dir * len * .5, yy - 14 * Sn(t * 6 + k)], [xx + dir * len, yy]]), 6, { line: `rgba(255,255,255,${a * Sn(Math.PI * ph) * .9})` }); } };

// ———— home: the living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: twigs of yellow-flowered broom, bundled: « BALAI = GENÊT » ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#cfe8b8', { boil: 0 }); fillOnly(rect(-2000, 1250, 5000, 3000), '#8a7a4a', { boil: 0 });
  for (let k = 0; k < 7; k++) { const x = 140 + k * 140, h = 260 + 60 * Sn(k * 2); for (let j = 0; j < 6; j++) stroke(spline([[x, 1260], [x + (j - 3) * 14, 1260 - h * .5], [x + (j - 3) * 30, 1260 - h]]), 5, { line: '#4a7a3a' }); for (let j = 0; j < 5; j++) fillOnly(ell(x + (j - 2) * 26, 1260 - h + 30 + (j % 2) * 30, 10, 8, 6), '#ffd23a', { boil: .2 }); }
  const k = ss(clamp((u - .3) / .3)); push(); translate(540, lerp(1500, 1050, k)); scale(1.8); genetBroom(0, 0, 1, Math.PI); pop();
  push(); translate(540, 330); scale(.95 + .05 * Sn(t * 6));
  text('BALAI = GENÊT', 0, 0, { font: '400 72px Bungee', fill: '#fff', outlineW: 14 });
  text('EN BRETON', 0, 100, { font: '400 60px Bungee', fill: '#ffd23a', outlineW: 14 });
  pop();
}
// ———— w1: Brittany, long ago — a stone farmhouse, a thatched roof, broom bushes in flower; the farmer's wife ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f4', { boil: 0 });
  shape(rect(-600, 300, 1300, FLOOR - 340), { fill: '#a8a090', lw: 8, shade: () => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) stroke(rr(-590 + c * 160 + (r % 2) * 80, 310 + r * 130, 150, 120, 20), 3, { line: '#948c7c' }); shape(rr(-100, 800, 200, FLOOR - 840, 8), { fill: '#6e4426', lw: 6 }); } });
  shape([[-680, 320], [50, -100], [780, 320]], { fill: '#c9a44a', lw: 8, shade: () => { for (let k = 0; k < 10; k++) stroke([[-600 + k * 140, 300], [-560 + k * 140, 200]], 3, { line: '#a88a3a' }); } });
  gnd('#8a9a5a'); for (let k = 0; k < 6; k++) { const x = 900 + k * 260; for (let j = 0; j < 5; j++) stroke(spline([[x, FLOOR - 40], [x + (j - 2) * 20, FLOOR - 160], [x + (j - 2) * 34, FLOOR - 240]]), 5, { line: '#4a7a3a' }); for (let j = 0; j < 4; j++) fillOnly(ell(x + (j - 1.5) * 30, FLOOR - 220 + (j % 2) * 30, 10, 8, 6), '#ffd23a', { boil: .2 }); }
  if (!VIEW.ins) { figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'medieval', hat: 'coif', hatC: '#f4f1ea', top: '#3f5a7a', topS: '#2f4a6a', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 }); genetBroom(WIT_X - 10, FLOOR - 300, .9, .15); }   // the farmer's wife
}
// ———— w2: Massachusetts, 1797 — a wooden farmhouse kitchen, sorghum stalks drying, brooms on the wall; Levi Dickenson ————
export function w2(t) {
  wall('#c9a070', '#b89060', 140);
  for (let k = 0; k < 5; k++) sorghumBroom(-500 + k * 160, 300, .7, Math.PI);
  for (let k = 0; k < 8; k++) { stroke([[-560 + k * 90, 620], [-540 + k * 90, 900]], 6, { line: '#a8862e' }); fillOnly(ell(-540 + k * 90, 610, 20, 36, 10), '#a83a2a', { boil: .2 }); }
  plank('#8a5a34', '#6e4426');
  shape(rr(1500, FLOOR - 300, 160, 260, 10), { fill: '#6e4426', lw: 6 });
  if (!VIEW.ins) { figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'georgian', hat: null, wig: null, top: '#5a4a3a', topS: '#4a3a2c', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#6a4a2e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 }); if (!ACT.mBroom) sorghumBroom(WIT_X - 10, FLOOR - 300, .9, .12); }   // Levi Dickenson
}
// ———— w3: 1876 — a parlour with a patterned carpet, a sofa, a crate of glassware; the shopkeeper sneezes too ————
export function w3(t) {
  wall('#7a9a8a', null); for (let r = 0; r < 12; r++) for (let c = 0; c < 14; c++) fillOnly(ell(-700 + c * 180 + (r % 2) * 90, -200 + r * 150, 16, 22, 8), '#6a8a7a', { boil: .1 });
  plank('#6e4426', '#5a3a1e'); fillOnly(rr(-300, FLOOR - 40, 2200, 200, 20), '#a83a3a', { boil: 0 }); for (let k = 0; k < 12; k++) fillOnly(ell(-200 + k * 180, FLOOR + 60, 40, 20, 10), '#e9b949', { boil: .1 });
  shape(rr(-500, FLOOR - 380, 560, 340, 40), { fill: '#7a2a4a', lw: 7 });
  if (!ACT.mSweep) sweeper(1500, FLOOR, .9, 0);
  if (!VIEW.ins) figure(WIT_X + 80, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', vest: '#8a6a3a', skin: '#f2c9a0', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .4 });   // the shopkeeper
}
// ———— w4: London, 1901 — a grand drawing room; through the window, the huge red machine in the street; the hose comes in ————
export function w4(t) {
  wall('#e9d7b0', null); for (let k = 0; k < 8; k++) stroke([[-700 + k * 300, -300], [-700 + k * 300, FLOOR - 40]], 8, { line: '#d8c4a0' });
  shape(rr(700, 200, 560, 640, 10), { fill: '#9ad0f0', lw: 10, shade: () => { shape(rr(760, 520, 420, 280, 20), { fill: '#c22f3a', lw: 6 }); for (const d of [0, 1]) shape(ell(820 + d * 300, 800, 50, 50, 16), { fill: '#3a3340', lw: 5 }); stroke([[980, 520], [980, 420]], 18, { line: '#3a3340' }); fillOnly(ell(990 + 10 * Sn(t * 3), 380 - (t * 40) % 80, 30, 24, 10), 'rgba(120,120,130,.6)', { boil: .3 }); } });
  stroke([[980, 200], [980, 840]], 8, {}); stroke([[700, 520], [1260, 520]], 8, {});
  plank('#6e4426', '#5a3a1e'); fillOnly(rr(-500, FLOOR - 40, 2000, 180, 20), '#3f5a7a', { boil: 0 });
  if (!ACT.mHose) { stroke(spline([[1100, 640], [1240, 900], [1300, FLOOR - 30], [1500, FLOOR - 20]]), 22, { line: '#5a5a62' }); hoseEnd(1560, FLOOR - 20, 1); }
  if (!VIEW.ins) figure(WIT_X + 80, FLOOR - 30, .8, t, { era: 'thirties', hat: 'cap', hatC: '#3a3340', top: '#5a5a62', topS: '#4a4a52', pants: '#3a3340', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the workman
}
export function boothIns(t, u) {   // the street: the horse-drawn machine, its engine puffing, the hose going up into the window
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfd8e8', { boil: 0 }); fillOnly(rect(-2000, 1250, 5000, 3000), '#8a8a90', { boil: 0 });
  shape(rect(-100, -100, 600, 1350), { fill: '#d8c4a0', lw: 8, shade: () => { shape(rr(120, 300, 260, 340, 8), { fill: '#9ad0f0', lw: 8 }); } });
  push(); translate(lerp(760, 700, u), 1250); scale(1.2);
  shape(rr(-200, -320, 400, 260, 20), { fill: '#c22f3a', lw: 7, shade: () => { fillOnly(rr(-170, -290, 120, 200, 10), '#3a3340', { boil: .1 }); text('POMPE', 60, -190, { font: '400 34px Bungee', fill: '#ffe9a0' }); } });
  for (const d of [-1, 1]) { shape(ell(d * 130, -40, 60, 60, 18), { fill: '#3a3340', lw: 6 }); for (let k = 0; k < 6; k++) stroke([[d * 130, -40], [d * 130 + C(t * 3 + k) * 54, -40 + Sn(t * 3 + k) * 54]], 3, { line: '#8a8f98' }); }
  stroke([[-60, -320], [-60, -420]], 20, { line: '#3a3340' }); for (let k = 0; k < 3; k++) { const ph = (t * .8 + k / 3) % 1; fillOnly(ell(-60 + 20 * Sn(t * 3 + k), -440 - ph * 260, 30 + ph * 40, 24 + ph * 30, 10), `rgba(110,110,120,${.6 * (1 - ph)})`, { boil: .3 }); }
  pop();
  stroke(spline([[600, 1000], [460, 900], [380, 640]]), 24, { line: '#5a5a62' });
  text('UNE MACHINE GÉANTE', 540, 300, { font: '400 54px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function panIns(t, u) {   // today: an old broom and a dustpan, next to a vacuum cleaner — the broom is still here
  fillOnly(rect(-2000, -2000, 5000, 6000), '#fff3d6', { boil: 0 });
  push(); translate(400, 1250); scale(2.2); sorghumBroom(0, 0, 1, Math.PI); pop();
  dustpan(700, 1180, 2.4, -.1); brush(760, 1000, 1.8, -.3);
  text('LE BALAI EST TOUJOURS LÀ', 540, 330, { font: '400 50px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { bunny(0, 110, .9, t, { look: 1 }); }
