// scenes.js — « L'histoire du ventilateur » (formule PANNE) : le ventilateur de Malik est en panne et le radiateur est
// bloqué à fond ; pour comprendre, ils vont voir ses ancêtres : l'éventail en plumes (Égypte), le panka tiré à la corde
// (Inde, vers 1800), le ventilateur électrique de Schuyler Wheeler (New York, 1882), le ventilateur à grille qui tourne
// la tête (un bureau, années 1920). La panne : la prise, débranchée pour la bouilloire de Papy.
// Gag récurrent : chaque ventilateur souffle un peu plus fort sur Papy.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, on: 1, plugged: 1, fast: 0, mad: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
const C = Math.cos, Sn = Math.sin;
export function featherFan(x, y, s = 1, a = 0) {   // Egypt: a long pole, a half-disc of ostrich feathers at the top
  push(); translate(x, y); rotate(a); scale(s);
  stroke([[0, 0], [0, -520]], 12, { line: '#c9a44a' }); shape(ell(0, -520, 22, 14, 8), { fill: '#e9b949', lw: 4 });
  for (let k = 0; k < 9; k++) { const b = -Math.PI * .92 + k * Math.PI * .84 / 8; push(); translate(0, -530); rotate(b + Math.PI / 2); shape(spline([[0, 0], [-34, -110], [0, -190], [34, -110]]), { fill: k % 2 ? '#fbf6e8' : '#e8d6b0', lw: 4 }); stroke([[0, -10], [0, -180]], 3, { line: '#c9b890' }); pop(); }
  pop(); }
export function punkah(x0, x1, y, sw = 0) {   // India: a wooden bar under the ceiling, a big cloth panel with a fringe; it swings
  stroke([[x0 + 60, -300], [x0 + 60, y]], 5, { line: '#5a4028' }); stroke([[x1 - 60, -300], [x1 - 60, y]], 5, { line: '#5a4028' });
  shape(rr(x0, y - 18, x1 - x0, 30, 6), { fill: '#8a5a34', lw: 5 });
  const d = sw * 120;
  shape([[x0 + 10, y + 10], [x1 - 10, y + 10], [x1 - 10 + d, y + 230], [x0 + 10 + d, y + 230]], { fill: '#f4ecd8', lw: 6, shade: () => fillOnly([[x0 + 10, y + 180], [x1 - 10, y + 180], [x1 - 10 + d, y + 230], [x0 + 10 + d, y + 230]], '#c22f3a', { boil: .1 }) });
  for (let xx = x0 + 20; xx < x1 - 10; xx += 26) stroke([[xx + d, y + 230], [xx + d * 1.1, y + 270]], 4, { line: '#e9b949' });
  return [x1 - 10 + d, y + 200];   // where the rope is tied
}
export function wheelerFan(x, y, s = 1, t = 0, spin = 1) {   // 1882: a brass motor on a little base, two bare blades, no guard
  push(); translate(x, y); scale(s);
  shape(ell(0, 0, 110, 22, 10), { fill: '#b8862e', lw: 5 }); shape(rr(-22, -170, 44, 170, 8), { fill: '#8a6a3a', lw: 5 });
  shape(rr(-80, -250, 160, 110, 40), { fill: '#c9a44a', lw: 6, shade: () => { for (let k = 0; k < 4; k++) stroke([[-60, -230 + k * 22], [60, -230 + k * 22]], 3, { line: '#a8862e' }); } });
  shape(ell(-100, -195, 14, 14, 6), { fill: '#5a4028', lw: 4 });
  const a = t * 30 * spin;
  if (spin > .3) fillOnly(ell(-118, -195, 26, 150, 20), 'rgba(200,190,170,.35)', { boil: .3 });
  for (const d of [0, Math.PI]) { const k = C(a + d); shape(ell(-118, -195 + k * 75, 10, 66 * Math.abs(k) + 6, 10), { fill: '#d8c8a0', lw: 4 }); }
  pop(); }
export function grilleFan(x, y, s = 1, t = 0, { on = 1, osc = 0, col = '#2a2430', blade = '#6a6470' } = {}) {   // a fan with a round guard; its head turns
  push(); translate(x, y); scale(s);
  shape(ell(0, 0, 100, 22, 10), { fill: col, lw: 5 }); stroke([[0, 0], [0, -150]], 14, { line: col });
  const sx = .45 + .55 * Math.abs(C(osc));
  push(); translate(0, -260); scale(sx, 1);
  shape(ell(0, 0, 120, 120, 30), { fill: 'rgba(240,240,240,.25)', lw: 0 });
  const a = t * 24 * on;
  if (on > .3) fillOnly(ell(0, 0, 105, 105, 30), 'rgba(160,160,170,.35)', { boil: .3 });
  else for (let k = 0; k < 3; k++) { push(); rotate(a + k * TAU / 3); shape(ell(0, -55, 34, 52, 14), { fill: blade, lw: 4 }); pop(); }
  for (let k = 0; k < 12; k++) stroke([[0, 0], [C(k * TAU / 12) * 120, Sn(k * TAU / 12) * 120]], 3, { line: col });
  stroke(arc(0, 0, 120, 120, 0, TAU, 40), 7, { line: col }); stroke(arc(0, 0, 70, 70, 0, TAU, 30), 4, { line: col });
  shape(ell(0, 0, 22, 22, 10), { fill: col, lw: 4 });
  pop(); pop(); }
export function kettle(x, y, s = 1, steam = 0, t = 0) {
  push(); translate(x, y); scale(s);
  shape(ell(0, 0, 70, 12, 8), { fill: '#3a3340', lw: 4 });
  shape(spline([[-60, -8], [-70, -90], [-40, -150], [40, -150], [70, -90], [60, -8]]), { fill: '#e8452f', lw: 6 });
  stroke(spline([[-40, -150], [0, -200], [40, -150]]), 10, { line: '#2a2430' }); shape([[60, -100], [110, -140], [100, -150], [58, -120]], { fill: '#e8452f', lw: 5 });
  if (steam) for (let k = 0; k < 3; k++) { const ph = (t * .8 + k / 3) % 1; stroke(spline([[110, -150 - ph * 120], [130, -190 - ph * 120], [110, -230 - ph * 120]]), 8, { line: `rgba(255,255,255,${.7 * (1 - ph)})` }); }
  pop(); }
export function socket(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-60, -60, 120, 120, 20), { fill: '#f4f1ea', lw: 5 }); shape(ell(0, 0, 40, 40, 16), { fill: '#e0dcd0', lw: 4 }); fillOnly(ell(-14, 0, 6, 6, 6), INK, { boil: 0 }); fillOnly(ell(14, 0, 6, 6, 6), INK, { boil: 0 }); pop(); }
export function plug(x, y, s = 1, a = 0, col = '#f4f1ea') { push(); translate(x, y); rotate(a); scale(s); shape(rr(-34, -40, 68, 80, 16), { fill: col, lw: 5 }); for (const d of [-1, 1]) stroke([[d * 14, -40], [d * 14, -70]], 7, { line: '#c9b890' }); pop(); }
export const wind = (x, y, t, dir = -1, n = 6, a = 1, len = 260) => { for (let k = 0; k < n; k++) { const ph = (t * 1.6 + k / n) % 1, yy = y + (hash(k) - .5) * 360, xx = x + dir * ph * 600; stroke(spline([[xx, yy], [xx + dir * len * .5, yy - 16 * Sn(t * 6 + k)], [xx + dir * len, yy]]), 6, { line: `rgba(255,255,255,${a * Sn(Math.PI * ph) * .9})` }); } };
export function radiator(x, y, s = 1, t = 0) { push(); translate(x, y); scale(s); for (let k = 0; k < 7; k++) shape(rr(-140 + k * 40, -200, 34, 200, 14), { fill: '#f4f1ea', lw: 5 }); for (let k = 0; k < 3; k++) { const ph = (t * .7 + k / 3) % 1; stroke(spline([[-80 + k * 80, -220 - ph * 140], [-60 + k * 80, -260 - ph * 140], [-80 + k * 80, -300 - ph * 140]]), 6, { line: `rgba(255,140,90,${.6 * (1 - ph)})` }); } pop(); }

// ———— home: the living room, the broken stand fan, the radiator stuck on full, the socket ————
export function home(t, { glow = 0 } = {}) {
  livingRoom(t, { glow }); radiator(110, FLOOR - 50, .9, t); socket(800, FLOOR - 150, .7);
  if (!ACT.plugged) { plug(820, FLOOR - 150, .6, 0, '#2a2430'); stroke(spline([[820, FLOOR - 105], [900, FLOOR - 60], [990, FLOOR - 40]]), 5, { line: '#2a2430' }); kettle(1000, FLOOR - 40, .7, 1, t); }
  else { plug(800, FLOOR - 150, .6); }
  const cord = ACT.plugged ? [[800, FLOOR - 105], [760, FLOOR - 50], [690, FLOOR - 40]] : [[690, FLOOR - 40], [740, FLOOR - 30], [760, FLOOR - 10]];
  stroke(spline(cord), 5, { line: '#f4f1ea' }); if (!ACT.plugged) plug(780, FLOOR - 10, .55, 1.5);
  grilleFan(660, FLOOR - 40, 1.25, t, { on: ACT.on, col: '#f4f1ea', blade: '#3fb6e8' });
}
// ———— the hook: India, a hot night — the punkah swings over the beds; outside, a man pulls the rope ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2a4a', { boil: 0 });
  fillOnly(rect(-2000, 1300, 5000, 3000), '#3a2e3a', { boil: 0 });
  const sw = Sn(t * 2.4), [rx, ry] = punkah(80, 760, 560, sw);
  shape(rr(140, 1180, 520, 90, 20), { fill: '#f4ecd8', lw: 6 }); shape(ell(220, 1170, 60, 34, 14), { fill: '#fbf6e8', lw: 5 });
  stroke([[rx, ry], [880, 620 - sw * 20], [940, 980]], 5, { line: '#c9a44a' });
  push(); translate(940, 1300); figure(0, 0, .8, t, { era: 'antique', top: '#f4f1ea', topS: '#d8d0c0', hat: 'wrap', hatC: '#f4f1ea', skin: '#9a6a44', hairC: '#2a1e14', face: -1, arms: -1.6 + .6 * sw, mo: 0, sm: .2 }); pop();
  for (const [k, w] of [[0, 'TIRE…'], [1, 'LÂCHE…']]) if ((Math.floor(t * 2.4 / Math.PI) % 2) === k) text(w, 620, 1150, { font: '400 64px Bungee', fill: '#ffe24a', outlineW: 12 });
  push(); translate(540, 300); scale(.95 + .05 * Sn(t * 6));
  text('UN VENTILATEUR', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('À LA MAIN', 0, 100, { font: '400 66px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}
const desk = (x = 1100, w = 500, c = '#6e4426') => { box(x, FLOOR - 200, w, 40, c, 6); for (const lx of [x + 20, x + w - 40]) shape(rect(lx, FLOOR - 160, 20, 130), { fill: '#5a3a1e', lw: 5 }); };
// ———— w1: Egypt, 3 000 years ago — sandstone, two lotus columns, a golden throne under the servant's fan ————
export const fanA = t => ACT.fast ? -.5 + .45 * Sn(t * 9) : -.5 + .25 * Sn(t * 2.2);
export function w1(t) {
  wall('#e3c48a', '#d4b47a', 240);
  for (let k = 0; k < 8; k++) { fillOnly(rect(-600 + k * 300, 300, 180, 14), '#3f7f9a', { boil: 0 }); fillOnly(ell(-510 + k * 300, 380, 24, 40, 10), '#c22f3a', { boil: .1 }); }
  for (const cx of [-350, 450]) { shape(rect(cx - 70, 200, 140, FLOOR - 240), { fill: '#efd9a4', lw: 6 }); shape(spline([[cx - 120, 200], [cx - 90, 120], [cx, 160], [cx + 90, 120], [cx + 120, 200]]), { fill: '#3f9a6a', lw: 6 }); }
  gnd('#d8b878'); for (let x = -800; x < X1; x += 200) stroke([[x, FLOOR - 40], [x - 60, 2400]], 4, { line: '#c4a464' });
  shape(rr(1240, FLOOR - 420, 260, 380, 20), { fill: '#e9b949', lw: 6, shade: () => fillOnly(rr(1270, FLOOR - 250, 200, 60, 10), '#3f5bd6', { boil: .1 }) });   // the throne (empty: the pharaoh is out)
  if (!VIEW.ins) { figure(WIT_X, FLOOR - 30, .8, t, { era: 'antique', top: '#f4f1ea', topS: '#d8d0c0', belt: '#3f5bd6', hat: 'wrap', hatC: '#2a2430', skin: '#a8714a', hairC: '#1d1820', face: -1, arms: -1.4, mo: mo(), sm: ACT.mad ? -.4 : .5 });
    featherFan(WIT_X - 60, FLOOR - 330, 1, fanA(t)); }
}
// ———— w2: India, around 1800 — a whitewashed room, an arched window, the punkah; the rope runs out to the puller ————
export const swing = t => Sn(t * (ACT.fast ? 7 : 2.4)) * (ACT.fast ? 1.3 : 1);
export function w2(t) {
  wall('#efe6d2', null); shape(spline([[-300, FLOOR - 140], [-300, 420], [-150, 280], [0, 420], [0, FLOOR - 140]]), { fill: '#7ac0f0', lw: 8, shade: () => fillOnly(ell(-120, 600, 60, 60, 16), '#ffe24a', { boil: .1 }) });
  gnd('#c26a3a'); for (let x = -800; x < X1; x += 160) stroke([[x, FLOOR - 40], [x - 30, 2400]], 4, { line: '#a85a2e' });
  shape(rr(300, FLOOR - 160, 700, 120, 20), { fill: '#f4ecd8', lw: 6 });   // a low bed
  const [rx, ry] = punkah(500, 1400, 260, swing(t));
  shape(ell(1640, 220, 22, 22, 8), { fill: '#8a5a34', lw: 4 });
  stroke([[rx, ry], [1640, 220]], 5, { line: '#c9a44a' });
  if (!VIEW.ins) { stroke([[1640, 220], [WIT_X + 10, FLOOR - 560 + 30 * swing(t)]], 5, { line: '#c9a44a' });
    figure(WIT_X + 40, FLOOR - 30, .8, t, { era: 'antique', top: '#f4f1ea', topS: '#d8d0c0', belt: '#e9b949', hat: 'wrap', hatC: '#e8452f', skin: '#8a5a34', hairC: '#1d1820', beardC: '#2a1e14', face: -1, arms: -1.8 + .5 * swing(t), mo: mo(), sm: ACT.mad ? -.4 : .4 }); }
}
// ———— w3: New York, 1882 — a brick workshop, a gas lamp, a bench, the brass fan with its two bare blades ————
export function w3(t) {
  wall('#a8503a', null); for (let r = 0; r < 26; r++) for (let c = 0; c < 18; c++) stroke([[-800 + c * 180 + (r % 2) * 90, -200 + r * 60], [-800 + c * 180 + (r % 2) * 90 + 170, -200 + r * 60]], 3, { line: '#8a3e2c' });
  stroke([[-100, 300], [-100, 560]], 8, { line: '#3a3340' }); shape(spline([[-150, 300], [-100, 220], [-50, 300]]), { fill: '#ffe9a0', lw: 5 });
  plank('#5a4a3a', '#4a3a2c'); desk(1150, 520, '#5a3a1e');
  for (let k = 0; k < 3; k++) stroke(arc(1250 + k * 40, FLOOR - 220, 30, 18, 0, TAU, 16), 5, { line: '#c9733a' });
  wheelerFan(1500, FLOOR - 200, 1.1, t, ACT.on);
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', vest: '#5a6a8a', skin: '#f2c9a0', hairC: '#3a2a1e', beardC: null, face: -1, arms: ACT.wa, mo: mo(), sm: ACT.mad ? -.4 : .6 });   // Wheeler
}
export function wheelerIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#a8503a', { boil: 0 });
  push(); translate(600, 1180); scale(lerp(2.6, 2.9, u)); wheelerFan(0, 0, 1, t, 1); pop();
  wind(300, 800, t, -1, 7, .8, 220);
  text('DEUX PALES + UN MOTEUR', 540, 380, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
}
// ———— w4: an office in the 1920s — cream and green walls, blinds, desks, the guarded fan turning its head; its wire across the floor ————
export function w4(t) {
  wall('#efe2c0', null); fillOnly(rect(X0, FLOOR - 520, X1 - X0, 480), '#5a8a6a', { boil: 0 }); stroke([[X0, FLOOR - 520], [X1, FLOOR - 520]], 6, {});
  shape(rr(-500, 220, 520, 420, 8), { fill: '#bfe0f4', lw: 8, shade: () => { for (let k = 0; k < 9; k++) fillOnly(rect(-490, 240 + k * 44, 500, 22), '#e9dcb8', { boil: 0 }); } });
  plank('#6e4426', '#5a3a1e'); desk(1150, 520, '#6e4426'); desk(-300, 480, '#6e4426');
  for (let k = 0; k < 4; k++) shape(rr(-240 + k * 20, FLOOR - 240 - k * 8, 200, 12, 2), { fill: '#fbf6e8', lw: 3 });
  socket(950, FLOOR - 130, .6);
  const osc = ACT.on ? Sn(t * 1.3) * 1.1 : .3;
  grilleFan(1420, FLOOR - 200, .9, t, { on: ACT.on, osc });
  if (ACT.plugged) stroke(spline([[1420, FLOOR - 200], [1340, FLOOR - 60], [1100, FLOOR - 30], [960, FLOOR - 40], [950, FLOOR - 130]]), 5, { line: '#2a2430' });
  else { stroke(spline([[1420, FLOOR - 200], [1340, FLOOR - 60], [1100, FLOOR - 30], [1000, FLOOR + 20]]), 5, { line: '#2a2430' }); plug(985, FLOOR + 20, .55, 1.2, '#2a2430'); }
  if (!VIEW.ins) figure(WIT_X + 40, FLOOR - 30, .8, t, { era: 't_lady', hat: null, top: '#3f7f9a', topS: '#2f6a80', skin: '#f2c9a0', hairC: '#2a1e14', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.mad ? -.4 : .5 });   // the secretary
}
export function plugIns(t, u) {   // insert: the socket — the kettle's plug in it, the fan's plug lying on the floor
  fillOnly(rect(-2000, -2000, 5000, 6000), '#efe2c0', { boil: 0 }); fillOnly(rect(-2000, 1180, 5000, 3000), '#8a5a34', { boil: 0 });
  const k = ss(clamp(u / .4)); push(); translate(540, 780); scale(lerp(2.2, 2.5, k));
  socket(0, 0, 1); plug(14, 4, .9, 0, '#2a2430'); stroke(spline([[14, 60], [80, 160], [200, 230]]), 6, { line: '#2a2430' }); pop();
  kettle(860, 1180, .9, 1, t); plug(300, 1150, 1.3, 1.6); stroke(spline([[230, 1150], [100, 1180], [-50, 1170]]), 8, { line: '#f4f1ea' });
  if (u > .3) { text('LA BOUILLOIRE', 860, 1240, { font: '400 36px Bungee', fill: '#fff', outlineW: 10 }); text('LE VENTILATEUR', 300, 1050, { font: '400 36px Bungee', fill: '#fff', outlineW: 10 }); }
  text('LA PRISE !', 540, 380, { font: '400 72px Bungee', fill: '#e8452f', outlineW: 12 });
}
export function titleProp(t) { grilleFan(0, 120, .35, t, { on: 1, col: '#f4f1ea' }); }
