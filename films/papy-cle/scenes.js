// scenes.js — « L'histoire de la clé » (formule COURSE-POURSUITE) : une pie vole la clé de Papy et s'envole dans l'histoire.
// Les clés de la ville (Moyen Âge), le roi serrurier (Versailles, vers 1780), la clé plate à dents (États-Unis, vers 1865), le badge (aujourd'hui).
// Gag récurrent : Papy essaie d'ouvrir la porte avec n'importe quoi (peigne, lunettes, cuillère, carotte) ; à la maison, la porte n'était pas fermée.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, open: 0, bip: 0, drawer: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;

export const DX = 1300;
export function cross(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); for (const a of [.785, -.785]) { push(); rotate(a); shape(rr(-80, -18, 160, 36, 14), { fill: '#e8452f', lw: 7, boil: 0 }); pop(); } pop(); }
export function check(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); stroke([[-70, 0], [-20, 50], [80, -60]], 34, { line: INK }); stroke([[-70, 0], [-20, 50], [80, -60]], 22, { line: '#3fd06a' }); pop(); }

// ———— the magpie, the keys, Papy's props ————
export function key(x, y, s = 1, a = 0, kind = 'old') { push(); translate(x, y); rotate(a); scale(s);
  if (kind === 'flat') { shape(ell(-40, 0, 26, 26, 12), { fill: '#c9b06a', lw: 4 }); fillOnly(ell(-40, 0, 8, 8, 6), '#f4ecd8', { boil: 0 }); shape([[-16, -8], [50, -8], [50, 0], [40, 6], [32, 0], [24, 8], [14, 0], [-16, 8]], { fill: '#c9b06a', lw: 4 }); }
  else { stroke(ell(-46, 0, 22, 22, 12), 7, { line: '#c9a44a' }); stroke([[-24, 0], [50, 0]], 8, { line: '#c9a44a' }); fillOnly(rr(34, 0, 10, 20, 2), '#c9a44a', { boil: 0 }); fillOnly(rr(20, 0, 10, 14, 2), '#c9a44a', { boil: 0 }); }
  pop(); }
export function pie(x, y, s = 1, t = 0, { fly = 0, hold = 1, face = 1, kind = 'flat' } = {}) { push(); translate(x, y); scale(s * face, s);
  const fl = fly ? Sn(t * 22) : 0;
  shape([[-40, -10], [-140, -40], [-150, -20], [-40, 10]], { fill: '#1d2a3a', lw: 4 });
  push(); translate(-10, -20); rotate(-.3 - fl * .9); shape(spline([[0, 0], [-60, -30], [-110, -10], [-50, 10]]), { fill: '#1d1820', lw: 4, shade: () => fillOnly(ell(-60, -10, 24, 10, 6), '#f4f4f4', { boil: 0 }) }); pop();
  shape(ell(0, 0, 50, 32, 14), { fill: '#1d1820', lw: 5 }); fillOnly(ell(6, 14, 30, 16, 10), '#f4f4f4', { boil: 0 });
  shape(ell(46, -20, 24, 22, 10), { fill: '#1d1820', lw: 5 }); fillOnly(ell(54, -24, 6, 6, 4), '#fff', { boil: 0 }); fillOnly(ell(55, -24, 3, 3, 3), INK, { boil: 0 });
  shape([[66, -20], [92, -14], [66, -10]], { fill: '#3a3340', lw: 3 });
  if (!fly) for (const d of [-8, 8]) stroke([[d, 28], [d + 4, 50]], 4, { line: '#3a3340' });
  if (hold) key(110, -8, .5, .2, kind);
  pop(); }
export function prop(kind, x, y, a = 0) { push(); translate(x, y); rotate(a);
  if (kind === 'comb') { shape(rr(0, -10, 100, 18, 4), { fill: '#e8452f', lw: 4 }); for (let k = 0; k < 9; k++) stroke([[6 + k * 11, 8], [6 + k * 11, 26]], 4, { line: '#e8452f' }); }
  if (kind === 'glasses') { for (const d of [0, 50]) stroke(ell(30 + d, 0, 22, 16, 10), 5, { line: '#2a2430' }); stroke([[52, 0], [58, 0]], 4, { line: '#2a2430' }); stroke([[8, 0], [-20, -6]], 4, { line: '#2a2430' }); }
  if (kind === 'spoon') { stroke([[0, 0], [80, 0]], 8, { line: '#b8bcc4' }); shape(ell(100, 0, 26, 16, 10), { fill: '#c8ccd4', lw: 4 }); }
  if (kind === 'carrot') { shape([[0, -16], [110, -2], [110, 2], [0, 16]], { fill: '#f08a2a', lw: 4 }); for (const d of [-1, 0, 1]) stroke([[0, d * 6], [-30, d * 18]], 5, { line: '#3f8a4a' }); }
  if (kind === 'oldkey') key(40, 0, .9, 0, 'flat');
  pop(); }
export const LK = [1480, FLOOR - 420];
const keyhole = (x, y, s = 1, plate = '#3a3340') => { shape(rr(x - 34 * s, y - 50 * s, 68 * s, 100 * s, 10), { fill: plate, lw: 5 }); fillOnly(ell(x, y - 10 * s, 10 * s, 10 * s, 6), INK, { boil: 0 }); fillOnly([[x - 6 * s, y - 6 * s], [x + 6 * s, y - 6 * s], [x + 10 * s, y + 26 * s], [x - 10 * s, y + 26 * s]], INK, { boil: 0 }); };
// ———— home: the front door, the key hook ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow });
  if (ACT.open) fillOnly(rr(790, FLOOR - 700, 210, 660, 10), '#3a3340', { boil: 0 });
  shape(rr(790, FLOOR - 700, 210 * (1 - .7 * ACT.open), 660, 10), { fill: '#7a4a2c', lw: 7 }); if (!ACT.open) { fillOnly(ell(965, FLOOR - 380, 14, 14, 6), '#c9a44a', { boil: 0 }); keyhole(965, FLOOR - 320, .5, '#c9a44a'); }
  shape(rr(600, 620, 120, 70, 10), { fill: '#a8805a', lw: 5 }); for (let k = 0; k < 3; k++) stroke([[620 + k * 40, 660], [620 + k * 40, 680]], 5, { line: '#3a3340' }); }
// ———— the hook: Louis XVI, the king who made locks ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a3a6a', { boil: 0 }); for (let k = 0; k < 20; k++) fillOnly(ell((k * 173) % 1080, 500 + (k * 197) % 1200, 10, 10, 6), 'rgba(255,220,120,.35)', { boil: 0 });
  push(); translate(540, 980); rotate(-.3); key(0, 0, 6, 0, 'old'); pop();
  push(); translate(540, 620); shape([[-150, 60], [-170, -60], [-90, 0], [0, -90], [90, 0], [170, -60], [150, 60]], { fill: '#e0b040', lw: 8 }); for (const dx of [-100, 0, 100]) fillOnly(ell(dx, 30, 16, 16, 8), '#e8452f', { boil: 0 }); pop();
  const fx = 700 + 60 * Sn(t * 10); stroke([[fx - 140, 1120], [fx + 60, 1060]], 16, { line: '#8a8a94' }); for (let k = 0; k < 4; k++) fillOnly(ell(fx - 60 + 30 * Sn(t * 13 + k), 1120 + ((t * 300 + k * 40) % 120), 5, 5, 4), '#ffe24a', { boil: 0 });
  const k = ss(clamp((u - .08) / .25)); push(); translate(540, 220); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('LOUIS XVI…', 0, 0, { font: '400 62px Bungee', fill: '#fff', outlineW: 12 });
  text('ROI ET SERRURIER !', 0, 86, { font: '400 54px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: the Middle Ages — the town wall, the great gate, its lock ————
export function w1(t) {
  wall('#b8ac94', null); for (let r = 0; r < 14; r++) for (let c = 0; c < 18; c++) stroke(rr(-890 + c * 180 + (r % 2) * 90, -200 + r * 110, 170, 100, 10), 3, { line: '#a0947c' });
  for (let x = -800; x < X1; x += 200) shape(rect(x, 60, 110, 100), { fill: '#b8ac94', lw: 6 });
  gnd('#8a7a6a');
  shape(spline([[1250, FLOOR - 40], [1250, FLOOR - 640], [1300, FLOOR - 760], [1480, FLOOR - 820], [1660, FLOOR - 760], [1710, FLOOR - 640], [1710, FLOOR - 40]]), { fill: '#6e4426', lw: 8, shade: () => { stroke([[1480, FLOOR - 820], [1480, FLOOR - 40]], 6, { line: '#4a2a14' }); for (let k = 1; k < 6; k++) stroke([[1250 + k * 77, FLOOR - 780], [1250 + k * 77, FLOOR - 40]], 3, { line: '#5a3a1e' }); } });
  for (const yy of [FLOOR - 620, FLOOR - 220]) shape(rr(1240, yy, 480, 24, 6), { fill: '#3a3340', lw: 4 });
  keyhole(LK[0] + 60, LK[1], 1.2);
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'medieval', hat: 'coif', hatC: '#8a8a94', top: '#5a5a6a', topS: '#4a4a5a', skin: '#e7b48c', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the gatekeeper
}
// ———— w2: Versailles, about 1780 — the king's workshop: panelled walls, the bench, a board full of keys ————
export function w2(t) {
  wall('#e8dcc0', null); for (let k = 0; k < 10; k++) stroke(rr(-800 + k * 340, 200, 280, 700, 10), 6, { line: '#c9a44a' });
  plank('#a8805a', '#8a6a48');
  shape(rr(700, FLOOR - 340, 560, 40, 8), { fill: '#6e4426', lw: 6 }); for (const lx of [720, 1220]) shape(rect(lx, FLOOR - 300, 22, 260), { fill: '#5a3a1e', lw: 5 });
  shape(rr(760, 420, 440, 300, 10), { fill: '#8a5a34', lw: 6 }); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) key(800 + c * 70, 480 + r * 90, .55, 1.57, 'old');
  shape(rr(1380, FLOOR - 720, 260, 680, 10), { fill: '#f4ecd8', lw: 7, shade: () => stroke(rr(1410, FLOOR - 680, 200, 600, 8), 4, { line: '#c9a44a' }) });
  keyhole(LK[0] + 60, LK[1], 1, '#c9a44a');
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'georgian', hat: null, top: '#3a5aa8', topS: '#2a4a98', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#e8e4dc', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the king's locksmith
}
// ———— w3: about 1865 — a hardware shop: drawers, a board of flat keys, the shop door ————
export function w3(t) {
  wall('#d8e0d0', null); plank('#8a6a48', '#6e5238');
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const op = r === 3 && c === 4 ? ACT.drawer : 0; shape(rr(560 + c * 110, 300 + r * 110, 100, 100, 6), { fill: '#a8805a', lw: 5 }); if (op) shape(rr(560 + c * 110 - 10, 300 + r * 110 + 20, 120, 90, 6), { fill: '#8a6a48', lw: 5 }); fillOnly(ell(610 + c * 110, 360 + r * 110, 8, 8, 6), '#c9a44a', { boil: 0 }); }
  shape(rr(540, FLOOR - 300, 700, 40, 8), { fill: '#6e4426', lw: 6 }); shape(rect(560, FLOOR - 260, 660, 220), { fill: '#8a5a34', lw: 6 });
  shape(rr(1380, FLOOR - 720, 260, 680, 10), { fill: '#3f5a4a', lw: 7, shade: () => fillOnly(rr(1420, FLOOR - 680, 180, 260, 8), '#bfd8e0', { boil: 0 }) });
  shape(ell(LK[0] + 60, LK[1], 22, 22, 10), { fill: '#c9b06a', lw: 4 }); fillOnly(rr(LK[0] + 56, LK[1] - 12, 8, 24, 2), INK, { boil: 0 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#a8326a', topS: '#8a2a5a', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .8 });   // the ironmonger
}
// ———— w4: today — a building lobby: the glass door, the badge reader ————
export function w4(t) {
  wall('#e8eef2', '#dde4ea'); plank('#9aa0a8', '#8a9098');
  fillOnly(rect(1400, FLOOR - 720, 260 * ACT.open + 10, 680), '#3a4a5a', { boil: 0 });
  shape(rr(1400 + 230 * ACT.open, FLOOR - 720, 260, 680, 8), { fill: 'rgba(190,220,240,.75)', lw: 7 }); stroke([[1400 + 230 * ACT.open + 30, FLOOR - 400], [1400 + 230 * ACT.open + 30, FLOOR - 300]], 10, { line: '#8a9098' });
  shape(rr(1310, FLOOR - 620, 56, 90, 10), { fill: '#2a2430', lw: 5 }); fillOnly(ell(1338, FLOOR - 600, 7, 7, 4), ACT.bip ? '#3fd06a' : '#e8452f', { boil: 0 }); stroke(arc(1338, FLOOR - 560, 14, 14, -2.4, -.7), 4, { line: '#8a9098' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'modern', top: '#2f6a5a', topS: '#245a4a', skin: '#8a5a3a', hairC: '#1d1820', beardC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the building caretaker
}
// ———— the insert: the key to the city ————
export function cityKeyIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  text('LA CLÉ DE LA VILLE', 540, 210, { font: '400 60px Bungee', fill: '#c8642a', outlineW: 0 }); text('UN CADEAU D’HONNEUR', 540, 286, { font: '400 42px Bungee', fill: '#2a2430', outlineW: 0 });
  shape(rr(240, 900, 600, 160, 60), { fill: '#a8322a', lw: 8 }); for (const d of [-1, 1]) fillOnly(ell(540 + d * 290, 1000, 30, 30, 10), '#e0b040', { boil: 0 });
  const k = back(clamp((u - .05) / .2), 2.4); push(); translate(540, 860 - 20 * Sn(t * 2)); scale(k); key(0, 0, 6, -.05, 'old'); pop();
  for (let j = 0; j < 6; j++) { const a = t * 1.5 + j; fillOnly(ell(540 + 320 * C(a), 820 + 120 * Sn(a), 6, 6, 4), '#ffe24a', { boil: 0 }); }
}
export function titleProp(t) { key(0, 170, 2.2, -.3, 'old'); }
