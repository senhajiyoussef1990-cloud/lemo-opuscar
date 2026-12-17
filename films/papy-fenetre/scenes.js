// scenes.js — « L'histoire de la fenêtre » (formule TÉMOIN) : un artisan par époque, Malik l'aide dans son geste.
// Pompéi (le verre coulé), le Moyen Âge (les vitraux), France 1798 (l'impôt sur les portes et fenêtres), Angleterre 1959 (le verre flotté).
// Gag récurrent : Papy se cogne dans la vitre (ou la fenêtre bouchée) à chaque époque.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, pour: 0, piece: 0, brick: 0, lever: 0, glass: 1 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;

// ———— the props ————
export const GX = 1000;   // where the pane Papy bumps into stands, in every era
export function bump(x, y, t, t0, n = 1) { const d = t - t0; if (d < 0 || d > 2.2) return; const a = 1 - clamp((d - 1.6) / .6);
  for (let k = 0; k < 3 + n; k++) { const an = t * 5 + k * TAU / (3 + n); push(); translate(x + C(an) * 70, y + Sn(an) * 22); rotate(t * 4); scale(.9 * a); shape([[0, -22], [7, -7], [22, -6], [10, 5], [14, 21], [0, 12], [-14, 21], [-10, 5], [-22, -6], [-7, -7]], { fill: '#ffe24a', lw: 4 }); pop(); } }
export function romanWin(x, y, s = 1) {   // a little bronze grid with thick, blue-green, cloudy panes
  push(); translate(x, y); scale(s); shape(rr(-90, -170, 180, 340, 6), { fill: '#8a6a3a', lw: 7 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const px = -78 + c * 82, py = -158 + r * 162; shape(rr(px, py, 74, 154, 4), { fill: 'rgba(150,200,190,.75)', lw: 4, shade: () => { for (let k = 0; k < 4; k++) fillOnly(ell(px + 37 + 18 * Sn(k * 3), py + 30 + k * 34, 16, 10, 8), 'rgba(255,255,255,.35)', { boil: .2 }); } }); }
  pop(); }
export function moldTable(x, y, s = 1, pour = 0, t = 0) {   // a stone slab: the glowing glass spreads in the flat mould
  push(); translate(x, y); scale(s); shape(rr(-170, -40, 340, 50, 8), { fill: '#a8a090', lw: 6 }); for (const d of [-140, 120]) shape(rect(d, 10, 22, 190), { fill: '#948c7c', lw: 5 });
  shape(rr(-130, -60, 260, 24, 4), { fill: '#6e6458', lw: 4 });
  if (pour > 0) fillOnly(rr(-126, -58, 252 * pour, 20, 6), `rgba(255,${150 + 60 * Sn(t * 5)},60,.95)`, { boil: .2 });
  pop(); }
export function paddle(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); stroke([[0, 0], [0, 200]], 10, { line: '#6e4426' }); shape(rr(-40, 196, 80, 24, 6), { fill: '#8a8f98', lw: 4 }); pop(); }
const PIECES = ['#e8452f', '#3157d6', '#ffd23a', '#2f9a6a', '#7b4fd1', '#3fb6e8'];
export function stainedWin(x, y, s = 1, t = 0, piece = 1) {   // a gothic arch: coloured pieces, black lead lines; the red piece is missing until Malik places it
  push(); translate(x, y); scale(s);
  const arch = [[-130, 260], [-130, -100], [-100, -200], [0, -270], [100, -200], [130, -100], [130, 260]];
  shape(arch, { fill: '#2a2430', lw: 10 });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { const px = -118 + c * 60, py = -170 + r * 72, k = r * 4 + c; if (k === 9 && piece < 1) continue;
    if (py < -150 && (c === 0 || c === 3)) continue;
    fillOnly(rr(px, py, 54, 66, 4), PIECES[(k * 7) % 6] + 'dd', { boil: .1 }); }
  stroke(spline([[0, -260], [0, 250]]), 6, { line: '#2a2430' });
  pop(); }
export function redPiece(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(rr(-27, -33, 54, 66, 4), { fill: '#e8452f', lw: 4 }); pop(); }
export function bricked(x, y, s = 1, k = 1) {   // a window frame, filled with bricks from the bottom up as k grows
  push(); translate(x, y); scale(s); shape(rr(-90, -170, 180, 340, 6), { fill: '#bfe0f4', lw: 7 });
  const rows = Math.round(10 * k); for (let r = 0; r < rows; r++) { const yy = 136 - r * 34; for (let c = 0; c < 3; c++) shape(rr(-84 + c * 56 + (r % 2 ? -20 : 0), yy, 54, 30, 3), { fill: '#b8573a', lw: 3 }); }
  if (k < 1) { stroke([[0, -170], [0, 170]], 6, {}); stroke([[-90, 0], [90, 0]], 6, {}); }
  pop(); }
export function bigPane(x, y, s = 1) {   // a sheet of float glass on a stand: almost invisible, only two glints
  push(); translate(x, y); scale(s); fillOnly(rect(-100, -380, 200, 380), 'rgba(200,235,255,.12)', { boil: 0 });
  stroke([[-60, -330], [-10, -380]], 6, { line: 'rgba(255,255,255,.9)' }); stroke([[-40, -260], [30, -330]], 4, { line: 'rgba(255,255,255,.7)' });
  shape(rr(-120, 0, 240, 24, 6), { fill: '#5a5a62', lw: 5 }); pop(); }
export function floatLine(x, y, t = 0, run = 1) {   // the furnace, then the bath of liquid tin, the ribbon of glass gliding on it
  push(); translate(x, y);
  shape(rr(-160, -420, 260, 420, 16), { fill: '#a83a2a', lw: 7, shade: () => { fillOnly(rr(-100, -200, 140, 120, 30), `rgba(255,${170 + 60 * Sn(t * 6)},60,1)`, { boil: .2 }); } });
  shape(rr(100, -120, 900, 80, 10), { fill: '#3a3340', lw: 7 }); fillOnly(rr(110, -112, 880, 40, 8), '#c8ccd6', { boil: 0 });
  if (run > 0) { const len = 860 * run; fillOnly(rr(110, -120, len, 18, 6), 'rgba(190,240,255,.9)', { boil: 0 }); for (let k = 0; k < 5; k++) { const px = 120 + ((t * 120 + k * 180) % len); stroke([[px, -116], [px + 40, -116]], 3, { line: 'rgba(255,255,255,.9)' }); } }
  pop(); }
export function lever(x, y, s = 1, a = 0) { push(); translate(x, y); scale(s); shape(rr(-40, -10, 80, 40, 8), { fill: '#5a5a62', lw: 5 }); push(); rotate(a); stroke([[0, 0], [0, -160]], 12, { line: '#3a3340' }); shape(ell(0, -166, 20, 20, 10), { fill: '#e8452f', lw: 4 }); pop(); pop(); }
export function glassDoor(x, y, s = 1) {   // home: a French window — glass from floor to ceiling, white frame
  push(); translate(x, y); scale(s); shape(rr(-110, -860, 220, 860, 8), { fill: 'rgba(200,235,255,.35)', lw: 9 }); stroke([[-110, -430], [110, -430]], 7, {});
  stroke([[-70, -780], [-20, -830]], 6, { line: 'rgba(255,255,255,.9)' }); fillOnly(ell(80, -420, 10, 10, 8), '#c9a44a', { boil: 0 }); pop(); }

// ———— home: the living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a façade with windows bricked up — « UN IMPÔT SUR LES FENÊTRES » ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe0f4', { boil: 0 }); fillOnly(rect(-2000, 1350, 5000, 3000), '#8a8a90', { boil: 0 });
  shape(rect(140, 620, 800, 730), { fill: '#e8d6b0', lw: 8 }); shape([[100, 640], [540, 470], [980, 640]], { fill: '#8a4a3a', lw: 8 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const k = r * 3 + c, bk = clamp((u - .2 - k * .08) / .1); bricked(280 + c * 260, 830 + r * 330, .7, k % 2 ? bk : 0); }
  const k = ss(clamp((u - .1) / .25)); push(); translate(540, 280); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('1798 – 1926', 0, -90, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 12 });
  text('UN IMPÔT SUR', 0, 10, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('LES FENÊTRES !', 0, 100, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 }); pop();
}
// ———— w1: Pompeii, 1st century — ochre walls, a red band, columns; the glassmaker's slab; the little bronze window ————
export function w1(t) {
  wall('#e0a860', null); fillOnly(rect(X0, 900, X1 - X0, 200), '#a83a2a', { boil: 0 }); for (let k = 0; k < 6; k++) shape(rr(-600 + k * 520, 100, 90, FLOOR - 140, 10), { fill: '#f1e3c2', lw: 7 });
  plank('#c9a070', '#a8804a');
  if (ACT.glass) romanWin(GX, FLOOR - 600, 1);
  moldTable(1360, FLOOR - 240, 1, ACT.pour, t);
  if (!VIEW.ins) figure(WIT_X + 80 + ACT.wdx, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#c97a3a', topS: '#a8602a', skin: '#c98a5a', hairC: '#2a1d14', beardC: '#2a1d14', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the glassmaker
}
// ———— w2: a cathedral — stone pillars, the great window; the master glazier's bench ————
export function w2(t) {
  wall('#8a8478', '#7a7468', 220); fillOnly(rect(X0, -1200, X1 - X0, 2700), 'rgba(40,30,60,.25)', { boil: 0 });
  for (let k = 0; k < 5; k++) shape(rr(-700 + k * 640, -200, 110, FLOOR - 160, 10), { fill: '#a8a090', lw: 7 });
  stainedWin(GX, FLOOR - 620, 1, t, 1);
  stainedWin(1420, FLOOR - 640, .9, t, ACT.piece);
  plank('#6e6458', '#5a5248');
  if (ACT.piece >= 1) for (let k = 0; k < 6; k++) fillOnly(ell(1300 + k * 50, FLOOR + 40, 40, 16, 10), PIECES[k] + '66', { boil: .1 });
  if (!VIEW.ins) figure(WIT_X + 80 + ACT.wdx, FLOOR - 30, .8, t, { era: 'medieval', hat: 'coif', hatC: '#e9d7a8', top: '#3f5a7a', topS: '#2f4a6a', skin: '#f2c9a0', hairC: '#7a5a3a', beardC: '#7a5a3a', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the master glazier
}
export function stainedIns(t, u) {   // close on the stained glass: the coloured light falls on the floor
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a4458', { boil: 0 }); fillOnly(rect(-2000, 1200, 5000, 3000), '#6e6458', { boil: 0 });
  push(); translate(540, 820); scale(lerp(1.9, 2.05, u)); stainedWin(0, 0, 1, t, 1); pop();
  for (let k = 0; k < 6; k++) fillOnly(ell(260 + k * 110, 1260, 60, 22, 10), PIECES[k] + '77', { boil: .1 });
}
// ———— w3: France, 1798 — a street: a house with several windows; the tax collector with his notebook ————
export function w3(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#cfe6f4', { boil: 0 });
  shape(rect(700, -100, 1300, FLOOR - 60), { fill: '#e8d6b0', lw: 8 });
  bricked(GX, FLOOR - 600, 1, ACT.glass ? 1 : 1);
  for (let k = 0; k < 3; k++) bricked(1250 + k * 250, 520, .8, k === 1 ? ACT.brick : 0);
  shape(rect(X0, FLOOR - 40, X1 - X0, 1000), { fill: '#9a9488', lw: 6 }); for (let k = 0; k < 20; k++) stroke(ell(-800 + k * 170, FLOOR + 40 + (k % 2) * 60, 60, 20, 10), 3, { line: '#86807a' });
  if (!VIEW.ins) { figure(WIT_X + 80 + ACT.wdx, FLOOR - 30, .8, t, { era: 'georgian', hat: 'tricorn', top: '#3a3340', topS: '#2a2430', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .4 }); }   // the tax collector
}
// ———— w4: England, 1959 — a glassworks: the furnace, the long tin bath, a finished sheet on its stand ————
export function w4(t) {
  wall('#c8ccd0', '#b8bcc0', 240); for (let k = 0; k < 6; k++) shape(rr(-600 + k * 420, 120, 260, 200, 6), { fill: '#e8f4f8', lw: 6 });
  shape(rect(X0, FLOOR - 40, X1 - X0, 1000), { fill: '#7a7a82', lw: 6 });
  if (ACT.glass) bigPane(GX, FLOOR - 40, 1);
  floatLine(1250, FLOOR - 40, t, ACT.lever);
  if (!VIEW.ins) figure(WIT_X + 80 + ACT.wdx, FLOOR - 30, .8, t, { era: 'lab', top: '#f8f7f2', topS: '#d5d8e0', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the engineer
}
export function doubleIns(t, u) {   // today: double glazing, cut open — two panes, the air between, the warmth kept in
  fillOnly(rect(-2000, -2000, 5000, 6000), '#fff3d6', { boil: 0 });
  fillOnly(rect(-100, 500, 480, 760), '#ffd9a8', { boil: 0 }); fillOnly(rect(700, 500, 500, 760), '#cfe8ff', { boil: 0 });
  shape(rect(440, 500, 40, 760), { fill: 'rgba(200,235,255,.8)', lw: 6 }); shape(rect(600, 500, 40, 760), { fill: 'rgba(200,235,255,.8)', lw: 6 });
  fillOnly(rect(482, 500, 116, 760), 'rgba(255,255,255,.5)', { boil: 0 }); text('AIR', 540, 880, { font: '400 36px Bungee', fill: '#3157d6' });
  for (let k = 0; k < 3; k++) { const ph = (t * .6 + k / 3) % 1, x = lerp(140, 400, ph); stroke([[x, 640 + k * 200], [x + 50, 640 + k * 200]], 10, { line: `rgba(232,69,47,${1 - ph})` }); shape([[x + 50, 624 + k * 200], [x + 80, 640 + k * 200], [x + 50, 656 + k * 200]], { fill: `rgba(232,69,47,${1 - ph})`, lw: 0 }); }
  text('CHAUD', 200, 1210, { font: '400 40px Bungee', fill: '#e8452f' }); text('FROID', 900, 1210, { font: '400 40px Bungee', fill: '#3157d6' });
  text('LE DOUBLE VITRAGE', 540, 330, { font: '400 54px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { romanWin(0, 120, .55); }
