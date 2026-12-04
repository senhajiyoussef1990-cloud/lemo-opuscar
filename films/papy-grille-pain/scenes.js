// scenes.js — « L'histoire du grille-pain » (formule DÉFI) : le grille-pain ne marche plus ; Papy parie que Malik ne saura
// pas griller une tartine à l'ancienne : la fourchette dans la cheminée (Moyen Âge), le grille-pain électrique qui ne grille
// qu'un côté (1909), le grille-pain qui saute de Charles Strite (1919), le pain de mie tranché d'Otto Rohwedder (1928).
// Gag récurrent : la tartine de Papy tombe toujours côté confiture.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, down: 0, glow: 0, big: 0, mad: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
const C = Math.cos, Sn = Math.sin;
// a slice of bread: c = 0 raw, 1 golden, 2 burnt; jam on top (red) when jam
export function toast(x, y, s = 1, a = 0, { c = 0, jam = 0, smoke = 0, t = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  const col = c < 1 ? lerpC('#f6e6b8', '#d9a050', c) : lerpC('#d9a050', '#3a2418', c - 1), crust = c < 1 ? '#c9894a' : lerpC('#c9894a', '#1d1008', c - 1);
  shape(spline([[-46, 40], [-50, -20], [-58, -44], [-30, -62], [0, -52], [30, -62], [58, -44], [50, -20], [46, 40]]), { fill: crust, lw: 5 });
  fillOnly(spline([[-36, 30], [-40, -18], [-44, -38], [-24, -50], [0, -42], [24, -50], [44, -38], [40, -18], [36, 30]]), col, { boil: .2 });
  if (jam) fillOnly(spline([[-30, 20], [-34, -16], [-20, -40], [10, -36], [32, -20], [28, 16], [0, 26]]), '#d6283a', { boil: .3 });
  pop();
  if (smoke) for (let k = 0; k < 3; k++) { const ph = (t * .9 + k / 3) % 1; fillOnly(ell(x + 10 * Sn(t * 3 + k), y - 60 - ph * 200, 20 + ph * 30, 16 + ph * 24, 10), `rgba(80,80,80,${smoke * .6 * (1 - ph)})`, { boil: .3 }); }
}
function lerpC(a, b, k) { k = clamp(k); const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
export function splat(x, y, s = 1) { push(); translate(x, y); scale(s); shape(ell(0, 0, 70, 16, 10), { fill: '#c9894a', lw: 5 }); for (let k = 0; k < 4; k++) fillOnly(ell(-60 + k * 40, 8 + (k % 2) * 6, 16, 8, 6), '#d6283a', { boil: .3 }); pop(); }
export function fork(x0, y0, x1, y1) { stroke([[x0, y0], [x1, y1]], 7, { line: '#5a5a62' }); const a = Math.atan2(y1 - y0, x1 - x0); for (const d of [-1, 0, 1]) stroke([[x1, y1], [x1 + C(a) * 40 - Sn(a) * d * 14, y1 + Sn(a) * 40 + C(a) * d * 14]], 5, { line: '#5a5a62' }); }
export function hearth(x, y, t, big = 0) {   // a stone fireplace with a log fire
  shape(rr(x - 280, y - 560, 560, 560, 10), { fill: '#8a8070', lw: 8, shade: () => fillOnly(rr(x - 200, y - 400, 400, 400, 60), '#2a1e1a', { boil: .1 }) });
  shape(rr(x - 320, y - 600, 640, 60, 8), { fill: '#6e6050', lw: 7 });
  for (const d of [-1, 1]) shape(rr(x - 120 + d * 30, y - 60, 240, 36, 16), { fill: '#6e4426', lw: 5 });
  for (let k = 0; k < 5; k++) { const h = (120 + 60 * Sn(t * 9 + k * 2)) * (1 + big * .5); shape(spline([[x - 130 + k * 65, y - 50], [x - 150 + k * 65 + 20 * Sn(t * 7 + k), y - 50 - h * .6], [x - 120 + k * 65, y - 50 - h], [x - 100 + k * 65, y - 50]]), { fill: k % 2 ? '#ffb43a' : '#ff7a3a', lw: 4 }); }
}
export function wireToaster(x, y, s = 1, t = 0, heat = 1) {   // 1909: a bare frame, glowing wires, the slice leaning on one side
  push(); translate(x, y); scale(s);
  shape(rr(-120, -20, 240, 30, 6), { fill: '#3a3340', lw: 5 });
  for (const d of [-1, 1]) stroke([[d * 100, -20], [d * 100, -200]], 6, { line: '#8a8f98' });
  shape(rr(-70, -210, 140, 190, 10), { fill: '#3a3340', lw: 5, shade: () => { for (let k = 0; k < 7; k++) stroke(spline([[-60, -190 + k * 25], [0, -180 + k * 25], [60, -190 + k * 25]]), 4, { line: heat ? `rgba(255,${90 + 40 * Sn(t * 8 + k)},40,1)` : '#8a8f98' }); } });
  pop(); }
export function popToaster(x, y, s = 1, { down = 0, glow = 0, chrome = '#c8ccd4' } = {}) {   // 1919 and today: a chrome box, two slots, a lever
  push(); translate(x, y); scale(s);
  shape(rr(-150, -200, 300, 200, 50), { fill: chrome, lw: 6, shade: () => { fillOnly(rr(-120, -180, 60, 140, 20), 'rgba(255,255,255,.4)', { boil: .1 }); fillOnly(rect(-150, -40, 300, 40), 'rgba(0,0,0,.12)', { boil: .1 }); } });
  for (const d of [-1, 1]) shape(rr(d * 50 - 40, -212, 80, 20, 8), { fill: '#2a2430', lw: 4 });
  if (glow) for (const d of [-1, 1]) fillOnly(rr(d * 50 - 34, -210, 68, 12, 6), `rgba(255,120,40,${glow})`, { boil: .2 });
  stroke([[150, -160 + down * 100], [190, -160 + down * 100]], 14, { line: '#2a2430' });
  pop(); }
export function slicer(x, y, s = 1, t = 0, run = 1) {   // 1928: the bread-slicing machine — a box, a row of blades, a loaf going through
  push(); translate(x, y); scale(s);
  shape(rr(-220, -260, 440, 260, 14), { fill: '#3f7f9a', lw: 6, shade: () => fillOnly(rect(-220, -60, 440, 60), 'rgba(0,0,0,.15)', { boil: .1 }) });
  shape(rr(-160, -420, 320, 160, 30), { fill: '#d9a050', lw: 6 });
  for (let k = 0; k < 8; k++) stroke([[-140 + k * 40, -430], [-140 + k * 40 + (run ? 4 * Sn(t * 40 + k) : 0), -250]], 4, { line: '#c8ccd4' });
  shape(ell(180, -150, 30, 30, 10), { fill: '#e8452f', lw: 5 });
  pop(); }
export function loaf(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-120, 0], [-130, -70], [-60, -110], [60, -110], [130, -70], [120, 0]]), { fill: '#d9a050', lw: 5 }); for (let k = 0; k < 3; k++) stroke([[-60 + k * 50, -90], [-40 + k * 50, -60]], 4, { line: '#a8703a' }); pop(); }
export function jamJar(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-40, -90, 80, 90, 16), { fill: '#d6283a', lw: 5 }); shape(rr(-46, -110, 92, 24, 8), { fill: '#f4ecd8', lw: 4 }); pop(); }

// ———— home: the kitchen table, the toaster, the jam ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); popToaster(560, 1196, .7, { down: ACT.down, glow: ACT.glow }); jamJar(700, 1196, .8); }
// ———— the hook: 1919 — a factory canteen, a pile of burnt toast; « PLUS JAMAIS ÇA ! » ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#cfe0d8', { boil: 0 }); for (let r = 0; r < 20; r++) for (let c = 0; c < 10; c++) stroke(rect(c * 120, r * 120, 120, 120), 2, { line: '#b8ccc4' });
  fillOnly(rect(-2000, 1250, 5000, 3000), '#8a6a44', { boil: 0 });
  shape(ell(540, 1250, 300, 50, 20), { fill: '#f4f1ea', lw: 6 });
  for (let k = 0; k < 7; k++) toast(380 + (k % 4) * 100 + (k > 3 ? 50 : 0), 1200 - Math.floor(k / 4) * 60, 1.3, (hash(k) - .5) * .6, { c: 2, smoke: k === 6 ? 1 : 0, t });
  const k = clamp((u - .45) / .1); if (k > 0) { push(); translate(540, 820); scale(back(k, 2.4)); rotate(-.06); text('PLUS JAMAIS ÇA !', 0, 0, { font: '400 70px Bungee', fill: '#e8452f', outlineW: 12 }); pop(); }
  push(); translate(540, 340); scale(.95 + .05 * Sn(t * 6));
  text('1919 : DES TOASTS', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('TOUJOURS BRÛLÉS…', 0, 100, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}
const desk = (x = 1100, w = 500, c = '#6e4426') => { box(x, FLOOR - 200, w, 40, c, 6); for (const lx of [x + 20, x + w - 40]) shape(rect(lx, FLOOR - 160, 20, 130), { fill: '#5a3a1e', lw: 5 }); };
// ———— w1: the Middle Ages — a stone kitchen, the hearth, pots on hooks; the cook ————
export function w1(t) {
  wall('#a8a090', null); for (let r = 0; r < 14; r++) for (let c = 0; c < 16; c++) stroke(rr(-800 + c * 220 + (r % 2) * 110, -300 + r * 110, 210, 100, 14), 3, { line: '#948c7c' });
  gnd('#7a6a58'); for (let x = -800; x < X1; x += 240) stroke([[x, FLOOR - 40], [x - 60, 2400]], 4, { line: '#6a5a48' });
  hearth(1450, FLOOR - 40, t, ACT.big);
  for (let k = 0; k < 3; k++) { stroke([[-300 + k * 200, 300], [-300 + k * 200, 380]], 4, { line: '#3a3340' }); shape(spline([[-360 + k * 200, 380], [-370 + k * 200, 470], [-230 + k * 200, 470], [-240 + k * 200, 380]]), { fill: '#3a3340', lw: 5 }); }
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'medieval', hat: 'coif', hatC: '#f4f1ea', top: '#7a4a24', topS: '#5b341d', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the cook
}
// ———— w2: 1909 — a kitchen with flowered wallpaper, a table with the wire toaster, a cord to a light socket ————
export function w2(t) {
  wall('#e9d7b0', null); for (let r = 0; r < 12; r++) for (let c = 0; c < 14; c++) fillOnly(ell(-700 + c * 180 + (r % 2) * 90, -200 + r * 150, 14, 14, 8), '#c26a6a', { boil: .1 });
  plank('#8a5a34', '#6e4426'); desk(1050, 600, '#6e4426');
  wireToaster(1350, FLOOR - 200, 1.1, t, 1);
  stroke(spline([[1450, FLOOR - 210], [1600, FLOOR - 400], [1650, 0]]), 5, { line: '#2a2430' });
  jamJar(1150, FLOOR - 200, .8);
}
// ———— w3: 1919 — a factory canteen: green tiles, a counter, the chrome pop-up toaster; Charles Strite ————
export function w3(t) {
  wall('#cfe0d8', null); for (let r = 0; r < 20; r++) for (let c = 0; c < 26; c++) stroke(rect(-800 + c * 120, -300 + r * 120, 120, 120), 2, { line: '#b8ccc4' });
  plank('#6a645a', '#5a544a'); box(1000, FLOOR - 220, 700, 60, '#c8ccd4', 6); shape(rect(1020, FLOOR - 160, 660, 120), { fill: '#8a8f98', lw: 5 });
  popToaster(1350, FLOOR - 220, .9, { down: ACT.down, glow: ACT.glow });
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'thirties', hat: null, top: '#3a3340', topS: '#2a2430', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // Strite
}
// ———— w4: 1928 — a bakery: shelves of loaves, the slicing machine, a toaster on the counter; the baker ————
export function w4(t) {
  wall('#f0dcb0', null); for (let k = 0; k < 3; k++) { shape(rr(-600, 200 + k * 220, 1100, 24, 4), { fill: '#8a5a34', lw: 5 }); for (let j = 0; j < 5; j++) loaf(-520 + j * 220, 200 + k * 220, .7); }
  plank('#a8703a', '#8a5a34'); desk(1000, 700, '#8a5a34');
  slicer(1180, FLOOR - 200, .9, t, 1);
  popToaster(1520, FLOOR - 200, .7, { down: ACT.down, glow: ACT.glow });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'fifties', hat: 'toque', top: '#f4f1ea', topS: '#d8d0c0', pants: '#3a3340', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the baker
}
// ———— inserts ————
export function wireIns(t, u) {   // 1909: the bare toaster, its wires glowing red; one side of the slice goes golden
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e9d7b0', { boil: 0 });
  push(); translate(540, 1250); scale(lerp(2.6, 2.9, u)); wireToaster(0, 0, 1, t, 1); pop();
  toast(540 + 220, 900, 2.2, .1, { c: lerp(0, .9, u) });
  text('UN SEUL CÔTÉ À LA FOIS !', 540, 400, { font: '400 50px Bungee', fill: '#e8452f', outlineW: 12 });
}
export function todayIns(t, u) {   // today: the toaster counts the time — the slice pops by itself
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe0f4', { boil: 0 });
  const pop_ = clamp((u - .55) / .2);
  toast(540 - 120, pop_ > 0 ? 700 - 260 * Sn(Math.PI * Math.min(1, pop_ * 1.4)) : 900, 2, 0, { c: 1 });
  push(); translate(540, 1240); scale(2.4); popToaster(0, 0, 1, { down: pop_ > 0 ? 0 : 1, glow: pop_ > 0 ? 0 : .8 }); pop();
  const secs = Math.max(0, Math.ceil(3 - u * 5)); if (pop_ <= 0) text(`${secs}`, 820, 860, { font: '400 90px Bungee', fill: '#2a2430', outlineW: 0 });
  text('IL COMPTE LE TEMPS', 540, 400, { font: '400 54px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { toast(0, 60, .6, t * 2, { c: 1, jam: 1 }); }
