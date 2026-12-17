// scenes.js — « L'histoire de la prise électrique » (formule TÉMOIN) : un témoin par époque ; Malik l'aide à brancher.
// La première centrale (New York, 1882), le fer vissé à la place de l'ampoule (vers 1900), la prise à deux broches (1904), la prise avec terre (Allemagne, 1926).
// Gag récurrent : Papy s'emmêle un peu plus dans les fils à chaque époque ; à la fin, Malik tire, et Papy tourne comme une toupie.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, on: 0, dark: 0, hide: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;



// ———— the props ————
export const DX = 1300;
export function cross(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); for (const a of [.785, -.785]) { push(); rotate(a); shape(rr(-80, -18, 160, 36, 14), { fill: '#e8452f', lw: 7, boil: 0 }); pop(); } pop(); }
export function check(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); stroke([[-70, 0], [-20, 50], [80, -60]], 34, { line: INK }); stroke([[-70, 0], [-20, 50], [80, -60]], 22, { line: '#3fd06a' }); pop(); }

// Papy in the wires: n = how tangled (1 feet, 2 legs, 3 arm, 4 everything); x, y: his feet
export function tangle(x, y, n, t = 0, f = 1) { if (n <= 0) return; const L = { line: '#2a2430' };
  const loops = [[-30, 36, 70], [-90, 60, 60], [-150, 66, 56]];
  if (n >= 2) loops.push([-220, 80, 60], [-280, 86, 60]);
  if (n >= 3) loops.push([-380, 100, 70]);
  if (n >= 4) loops.push([-450, 104, 60], [-520, 96, 56], [-330, 104, 60]);
  for (const [dy, rx, ry] of loops) { stroke(arc(x, y + dy, rx, ry * .3, .1, Math.PI - .1), 7, L); }
  const ex = x + f * (n >= 4 ? 160 : 120), ey = y + (n >= 3 ? -380 : -40);
  stroke(spline([[x + f * 60, ey + 10], [x + f * 110, ey + 40], ex > x ? [ex, ey + 20] : [ex, ey + 20]]), 7, L);
  shape(rr(ex - 18, ey + 10, 36, 30, 6), { fill: '#f4f1ea', lw: 4 }); for (const d of [-8, 8]) stroke([[ex + d, ey + 40], [ex + d, ey + 56]], 4, { line: '#b8bcc4' }); }
// the French wall socket (two holes, the earth pin)
export function socket(x, y, s = 1, { kind = 'fr', plug = 0 } = {}) { push(); translate(x, y); scale(s);
  shape(rr(-50, -50, 100, 100, 18), { fill: '#f4f1ea', lw: 5 }); shape(ell(0, 0, 36, 36, 16), { fill: '#e8e4dc', lw: 4 });
  if (kind === 'us') { fillOnly(rr(-16, -14, 8, 26, 3), INK, { boil: 0 }); fillOnly(rr(8, -14, 8, 26, 3), INK, { boil: 0 }); }
  else { fillOnly(ell(-14, 0, 6, 6, 6), INK, { boil: 0 }); fillOnly(ell(14, 0, 6, 6, 6), INK, { boil: 0 }); if (kind === 'de') for (const d of [-1, 1]) shape(rr(-6, d * 30 - 5, 12, 10, 3), { fill: '#c9a44a', lw: 3 }); else shape(rr(-5, -26, 10, 14, 3), { fill: '#c9a44a', lw: 3 }); }
  if (plug) { shape(rr(-30, -30, 60, 60, 14), { fill: '#3a3340', lw: 5 }); stroke(spline([[0, 30], [10, 80], [-20, 140]]), 7, { line: '#2a2430' }); }
  pop(); }
export function shovel(x, y, a = 0, coal = 0) { push(); translate(x, y); rotate(a); stroke([[0, 0], [0, 200]], 8, { line: '#8a5a34' }); shape([[-36, 190], [36, 190], [30, 260], [-30, 260]], { fill: '#7a7a84', lw: 5 }); if (coal) for (let k = 0; k < 4; k++) fillOnly(ell(-16 + k * 11, 196, 12, 9, 6), '#2a2430', { boil: 0 }); pop(); }
export function bulbSock(x, y, { bulb = 1, lit = 1, iron = 0 } = {}) { stroke([[x, 100], [x, y - 40]], 5, { line: '#2a2430' }); shape(rr(x - 22, y - 46, 44, 46, 6), { fill: '#c9a44a', lw: 4 });
  if (bulb) { shape(ell(x, y + 40, 34, 40, 16), { fill: lit ? '#fff4a0' : '#d8d4cc', lw: 5 }); if (lit) fillOnly(ell(x, y + 40, 80, 84, 20), 'rgba(255,240,150,.25)', { boil: 0 }); }
  if (iron) stroke(spline([[x, y], [x + 40, y + 120], [x + 120, y + 300], [iron, FLOOR - 330]]), 6, { line: '#2a2430' }); }
export function ironP(x, y, hot = 0) { shape([[x - 70, y], [x + 60, y], [x + 80, y - 20], [x + 40, y - 60], [x - 70, y - 60]], { fill: hot ? '#e8604a' : '#8a8a94', lw: 5 }); stroke(spline([[x - 50, y - 60], [x - 40, y - 110], [x + 30, y - 110], [x + 40, y - 60]]), 9, { line: '#2a2430' }); }

// ———— home: the living room, with a socket on the wall ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); socket(1000, FLOOR - 220, 1); }
// ———— the hook: an iron, hanging from the ceiling lamp's cord ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4e0c8', { boil: 0 }); for (let k = 0; k < 10; k++) stroke([[k * 120, 0], [k * 120, 1920]], 8, { line: '#ecd4b8' });
  const sw = .06 * Sn(t * 2.4); push(); translate(540, 0); rotate(sw); translate(-540, 0);
  stroke([[540, 0], [540, 760]], 6, { line: '#2a2430' }); shape(rr(510, 740, 60, 60, 8), { fill: '#c9a44a', lw: 5 });
  const k2 = ss(clamp((u - .35) / .2)); if (k2 < 1) { push(); translate(540 + 300 * k2, 840 + 200 * k2); shape(ell(0, 0, 40, 46, 16), { fill: '#fff4a0', lw: 5 }); pop(); }
  stroke(spline([[540, 800], [520, 900], [560, 1000]]), 6, { line: '#2a2430' }); ironP(560, 1140, 1);
  pop(); fillOnly(rect(-2000, 1500, 5000, 3000), '#a8805a', { boil: 0 });
  const k = ss(clamp((u - .08) / .25)); push(); translate(540, 210); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('POUR REPASSER…', 0, 0, { font: '400 58px Bungee', fill: '#fff', outlineW: 12 });
  text('ON DÉVISSAIT L’AMPOULE !', 0, 86, { font: '400 46px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: New York, 1882 — the power station: brick, the boiler's fire, the dynamo, the street through the window ————
export function w1(t) {
  wall('#8a4a34', null); for (let r = 0; r < 14; r++) for (let c = 0; c < 18; c++) stroke(rr(-890 + c * 160 + (r % 2) * 80, -200 + r * 110, 150, 100, 10), 3, { line: '#7a3e2a' });
  shape(rr(1430, 260, 300, 400, 10), { fill: '#1d2a4a', lw: 7 }); for (let k = 0; k < 3; k++) { const x = 1480 + k * 100; stroke([[x, 640], [x, 420]], 5, { line: '#2a2430' }); shape(ell(x, 410, 18, 18, 8), { fill: ACT.on ? '#fff4a0' : '#5a5a6a', lw: 4 }); if (ACT.on) fillOnly(ell(x, 410, 44, 44, 12), 'rgba(255,240,150,.3)', { boil: 0 }); }
  stroke([[1430, 460], [1730, 460]], 5, { line: '#4a3424' }); stroke([[1580, 260], [1580, 660]], 5, { line: '#4a3424' });
  plank('#5a5a64', '#4a4a54');
  shape(rr(760, FLOOR - 560, 360, 520, 30), { fill: '#3a3340', lw: 8 }); shape(rr(860, FLOOR - 300, 160, 130, 10), { fill: '#2a2430', lw: 6 });
  fillOnly(ell(940, FLOOR - 236, 60 + 20 * ACT.on, 40 + 10 * ACT.on, 16), `rgba(255,${130 + 60 * Sn(t * 9)},40,.95)`, { boil: .3 });
  for (let k = 0; k < 6; k++) fillOnly(ell(700 + (k % 3) * 40, FLOOR - 60 - Math.floor(k / 3) * 30, 26, 18, 8), '#2a2430', { boil: 0 });
  stroke([[1120, FLOOR - 420], [1260, FLOOR - 420]], 16, { line: '#5a5a64' }); push(); translate(1300, FLOOR - 420); rotate(t * (ACT.on ? 9 : 0)); shape(ell(0, 0, 70, 70, 16), { fill: '#c9a44a', lw: 6 }); for (let k = 0; k < 4; k++) { push(); rotate(k * Math.PI / 2); stroke([[0, 0], [60, 0]], 6, {}); pop(); } pop();
  shape(rr(1360, FLOOR - 500, 140, 180, 20), { fill: '#7a3a2a', lw: 6 });
  stroke([[1430, FLOOR - 320], [1430, FLOOR - 50], [2400, FLOOR - 50]], 18, { line: '#2a2430' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#4a4a5a', topS: '#3a3a4a', vest: '#8a6a48', skin: '#e7b48c', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the stoker
}
// ———— w2: around 1900 — a laundry room: the lamp cord from the ceiling, the ironing board ————
export function w2(t) {
  wall('#e8d8b8', null); for (let k = 0; k < 24; k++) stroke([[-800 + k * 150, -1200], [-800 + k * 150, FLOOR - 40]], 8, { line: '#dccaa8' });
  plank('#8a5a34', '#6e4426');
  shape(rr(DX - 160, FLOOR - 340, 400, 24, 10), { fill: '#f4f1ea', lw: 5 }); stroke([[DX - 100, FLOOR - 320], [DX + 160, FLOOR - 40]], 7, { line: '#6e4426' }); stroke([[DX + 160, FLOOR - 320], [DX - 100, FLOOR - 40]], 7, { line: '#6e4426' });
  for (let k = 0; k < 3; k++) shape(rr(1520, FLOOR - 300 + k * 40, 180, 36, 8), { fill: ['#f4f1ea', '#bfd8f4', '#f4d8e0'][k], lw: 4 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#a8326a', topS: '#8a2a5a', skin: '#f2c9a0', hairC: '#7a4a24', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the laundress
}
// ———— w3: USA, 1904 — an office hallway: a two-slot socket, the floor polisher ————
export function w3(t) {
  wall('#d8e0e8', null); fillOnly(rect(X0, FLOOR - 340, X1 - X0, 300), '#8a6a48', { boil: 0 }); stroke([[X0, FLOOR - 340], [X1, FLOOR - 340]], 6, { line: '#5a3a22' });
  for (let k = 0; k < 6; k++) shape(rr(-600 + k * 520, 300, 260, 400, 8), { fill: '#a8c0d0', lw: 6 });
  plank('#c8b898', '#b0a080');
  socket(DX + 170, FLOOR - 250, 1, { kind: 'us', plug: ACT.on });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'thirties', hat: 'cap', top: '#3f5a7a', topS: '#2f4a6a', skin: '#c8885a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the janitor
}
export function polisher(x, y, on = 0, t = 0) { const j = on ? 4 * Sn(t * 40) : 0; push(); translate(x + j, y);
  shape(ell(0, -30, 110, 30, 16), { fill: '#7a7a84', lw: 6 }); shape(rr(-80, -80, 160, 50, 12), { fill: '#c9a44a', lw: 5 }); stroke([[0, -80], [-120, -460]], 12, { line: '#5a3a22' }); stroke([[-160, -460], [-80, -460]], 12, { line: '#5a3a22' });
  if (on) for (let k = 0; k < 3; k++) stroke(arc(0, -30, 130 + k * 14, 40, t * 10 + k, t * 10 + k + 1), 3, { line: 'rgba(255,255,255,.7)' }); pop(); }
// ———— w4: Germany, 1926 — a tiled laundry: the earthed socket, the washing machine ————
export function w4(t) {
  wall('#e0ecec', null); for (let r = 0; r < 20; r++) for (let c = 0; c < 22; c++) stroke(rect(-800 + c * 120, -200 + r * 90, 120, 90), 2, { line: '#c8dcdc' });
  plank('#7a8a8a', '#6a7a7a');
  socket(DX + 190, FLOOR - 300, 1, { kind: 'de', plug: ACT.on });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'thirties', hat: null, top: '#2f7a6a', topS: '#245a4a', skin: '#f2c9a0', hairC: '#e8c46a', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the engineer
}
export function washer(x, y, on = 0, t = 0) { const j = on ? 3 * Sn(t * 30) : 0; push(); translate(x + j, y);
  shape(rr(-150, -360, 300, 360, 20), { fill: '#f4f1ea', lw: 6 }); shape(ell(0, -170, 90, 90, 24), { fill: '#bfe0f4', lw: 6 });
  push(); translate(0, -170); rotate(on ? t * 8 : 0); for (let k = 0; k < 3; k++) fillOnly(ell(40 * C(k * 2.1), 40 * Sn(k * 2.1), 22, 16, 8), ['#e8452f', '#3157d6', '#ffd23a'][k], { boil: 0 }); pop();
  stroke(ell(0, -170, 90, 90, 24), 6, {}); shape(rr(-130, -340, 260, 40, 10), { fill: '#d8d4cc', lw: 4 }); pop(); }
// ———— the insert: inside today's socket: the little shutters only open for a plug's two pins ————
export function shutterIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#eef0f2', { boil: 0 });
  text('LES PETITES TRAPPES', 540, 210, { font: '400 60px Bungee', fill: '#c8642a', outlineW: 0 }); text('PROTÈGENT LES DOIGTS', 540, 286, { font: '400 44px Bungee', fill: '#2a2430', outlineW: 0 });
  push(); translate(540, 820); shape(rr(-300, -300, 600, 600, 60), { fill: '#f4f1ea', lw: 8 }); shape(ell(0, 0, 230, 230, 40), { fill: '#e8e4dc', lw: 6 });
  const k = ss(clamp((u - .45) / .2)), open = k > .9;
  for (const d of [-1, 1]) { fillOnly(ell(d * 90, 0, 34, 34, 14), INK, { boil: 0 }); if (!open) shape(rr(d * 90 - 40, -40 + 0, 80, 80, 10), { fill: '#d8d4cc', lw: 4 }); }
  shape(rr(-20, -190, 40, 60, 8), { fill: '#c9a44a', lw: 4 });
  if (u > .2) { const pz = lerp(1.6, 1, k); push(); scale(pz); fillOnly(rr(-260, -200, 520, 400, 60), `rgba(58,51,64,${.15 + .5 * k})`, { boil: 0 }); for (const d of [-1, 1]) shape(rr(d * 90 - 12, -40, 24, 80, 10), { fill: '#b8bcc4', lw: 4 }); pop(); }
  pop();
  if (u < .45) { push(); translate(540, 1215); text('UN SEUL TROU ? FERMÉ !', 0, 0, { font: '400 44px Bungee', fill: '#e8452f', outlineW: 10 }); pop(); }
  else { push(); translate(540, 1215); scale(back(clamp((u - .6) / .1), 2.4)); text('DEUX BROCHES : OUVERT !', 0, 0, { font: '400 44px Bungee', fill: '#3fd06a', outlineW: 10 }); pop(); }
}
export function titleProp(t) { socket(0, 170, 1.4); }
