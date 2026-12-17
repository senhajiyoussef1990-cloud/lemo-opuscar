// scenes.js — « L'histoire de la sonnette » (formule PANNE) : la sonnette de la maison est muette ; Malik vérifie chaque pièce dans l'histoire.
// Le heurtoir (Moyen Âge), le cordon et les cloches (Londres, vers 1800), la cloche électrique (1831), la sonnette sans fil à pile (aujourd'hui).
// Gag récurrent : à chaque sonnerie, Papy sursaute, de plus en plus haut ; à la maison, jusqu'au plafond.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, ring: 0, pull: 0, knock: 0, open: 0 };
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

// ———— the props ————
// the wireless bell button (x, y: centre); open: the cover off, the battery inside
export function button(x, y, s = 1, open = 0) { push(); translate(x, y); scale(s);
  shape(rr(-34, -50, 68, 100, 12), { fill: '#f4f4f4', lw: 5 });
  if (open) { shape(rr(-20, -34, 40, 68, 6), { fill: '#e0e4e8', lw: 3 }); shape(rr(-12, -26, 24, 52, 6), { fill: '#3a3340', lw: 3 }); fillOnly(rect(-10, -18, 20, 6), '#c9a44a', { boil: 0 }); }
  else { shape(ell(0, 6, 20, 20, 10), { fill: '#c8ccd0', lw: 4 }); fillOnly(ell(0, -30, 5, 5, 4), '#3fb6e8', { boil: 0 }); } pop(); }
// a battery icon: empty (blinking red) or full
export function battery(x, y, blink = 1, s = 1) { push(); translate(x, y); scale(s);
  shape(rr(-70, -36, 140, 72, 12), { fill: '#fff', lw: 7 }); shape(rr(70, -14, 14, 28, 4), { fill: '#fff', lw: 5 });
  if (s < 1) fillOnly(rr(-60, -26, 120, 52, 6), '#3fd06a', { boil: 0 }); else if (blink) fillOnly(rr(-60, -26, 22, 52, 6), '#e8452f', { boil: 0 }); pop(); }
// the ceiling lamp Papy ends up hanging from (x, y: the bottom of the shade)
export function lampHang(x, y, t) { const sw = .03 * Sn(t * 4); push(); translate(x, y); rotate(sw);
  stroke([[0, -90], [0, -900]], 6, { line: '#2a2430' }); shape([[-90, 0], [90, 0], [40, -90], [-40, -90]], { fill: '#e8b85a', lw: 6 }); fillOnly(ell(0, 4, 26, 12, 8), '#fff4a0', { boil: 0 }); pop(); }
// ———— home: the front door, the button beside it, the chime on the wall ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow });
  shape(rr(790, FLOOR - 700, 210, 660, 10), { fill: '#7a4a2c', lw: 7, shade: () => { for (const yy of [FLOOR - 640, FLOOR - 340]) stroke(rr(820, yy, 150, 240, 8), 4, { line: '#5a3a1e' }); } }); fillOnly(ell(965, FLOOR - 380, 12, 12, 6), '#c9a44a', { boil: 0 });
  button(745, FLOOR - 520, .9, ACT.open);
  shape(rr(600, 620, 110, 70, 12), { fill: '#f4f1ea', lw: 5 }); for (const d of [-1, 1]) fillOnly(rr(625 + (d + 1) * 22, 636, 14, 38, 4), '#c9a44a', { boil: 0 }); }
// ———— the hook: 1831, a bell rung down a very long wire ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#eef2f4', { boil: 0 });
  const pts = []; for (let k = 0; k <= 40; k++) { const a = k / 40; pts.push([120 + 840 * a, 1000 + 260 * Sn(a * TAU * 2.5)]); } stroke(pts, 7, { line: '#c8642a' });
  for (const d of [0, 1]) shape(rr(60 + d * 70, 1120, 60, 120, 8), { fill: 'rgba(180,210,230,.8)', lw: 5 });
  const sp = Math.min(1, u * 1.6), idx = Math.floor(sp * 40); fillOnly(ell(pts[idx][0], pts[idx][1], 22, 22, 8), '#ffe24a', { boil: .4 });
  const on = sp >= 1; push(); translate(960, 860); rotate(on ? .2 * Sn(t * 30) : 0); shape(spline([[-80, 60], [-60, -40], [0, -80], [60, -40], [80, 60]]), { fill: '#e0b040', lw: 7 }); shape(ell(0, 70, 18, 18, 8), { fill: '#8a6a2a', lw: 4 }); pop();
  if (on) { push(); translate(800, 700); text('DRRRING !', 0, 0, { font: '400 60px Bungee', fill: '#ffd23a', outlineW: 12 }); pop(); }
  const k = ss(clamp((u - .08) / .25)); push(); translate(540, 220); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('EN 1831…', 0, 0, { font: '400 56px Bungee', fill: '#2a2430', outlineW: 0 });
  text('UNE CLOCHE AU BOUT D’1 KM DE FIL !', 0, 86, { font: '400 40px Bungee', fill: '#c8642a', outlineW: 0 }); pop();
}
// ———— w1: the Middle Ages — a stone gate, the big wooden door, the iron knocker ————
export const KN = [1400, FLOOR - 430];
export function w1(t) {
  wall('#b8ac94', null); for (let r = 0; r < 14; r++) for (let c = 0; c < 18; c++) stroke(rr(-890 + c * 180 + (r % 2) * 90, -200 + r * 110, 170, 100, 10), 3, { line: '#a0947c' });
  plank('#8a7a6a', '#6a5a4a');
  shape(spline([[1310, FLOOR - 40], [1310, FLOOR - 640], [1340, FLOOR - 740], [1480, FLOOR - 790], [1620, FLOOR - 740], [1650, FLOOR - 640], [1650, FLOOR - 40]]), { fill: '#7a4a2c', lw: 8, shade: () => { for (let k = 1; k < 5; k++) stroke([[1310 + k * 68, FLOOR - 760], [1310 + k * 68, FLOOR - 40]], 4, { line: '#5a3a1e' }); } });
  for (const yy of [FLOOR - 600, FLOOR - 200]) shape(rr(1300, yy, 360, 22, 6), { fill: '#3a3340', lw: 4 });
  shape(ell(KN[0], KN[1] - 50, 30, 30, 10), { fill: '#5a5a64', lw: 5 });
  push(); translate(KN[0], KN[1] - 50); rotate(-.9 * ACT.knock * 0 + (ACT.knock >= 1 ? 0 : -.5 * ACT.knock)); stroke(ell(0, 60, 44, 54, 16), 12, { line: '#4a4a54' }); pop();
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'medieval', hat: 'hood', hatC: '#5a3a1e', top: '#6a4a2a', topS: '#5a3a1e', skin: '#e7b48c', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the brother porter
}
// ———— w2: London, about 1800 — the hall: the bell pull; its wire runs to the bell board ————
export const BELLS = [1560, 520];
export function w2(t) {
  wall('#d8c8a8', null); fillOnly(rect(X0, FLOOR - 340, X1 - X0, 300), '#b8a07a', { boil: 0 }); stroke([[X0, FLOOR - 340], [X1, FLOOR - 340]], 6, { line: '#8a6a48' });
  plank('#8a5a34', '#6e4426');
  const ty = FLOOR - 520 + 80 * ACT.pull; stroke([[1300, 120], [1300, ty]], 6, { line: '#a8322a' }); shape(spline([[1286, ty], [1314, ty], [1324, ty + 60], [1300, ty + 80], [1276, ty + 60]]), { fill: '#c9a44a', lw: 4 });
  stroke([[1300, 120], [1660, 120], [1660, BELLS[1] - 80]], 4, { line: '#6a6a74' });
  shape(rr(BELLS[0] - 80, BELLS[1] - 90, 300, 240, 10), { fill: '#6e4426', lw: 6 });
  ['SALON', 'CHAMBRE', 'PORTE'].forEach((n, i) => { const bx = BELLS[0] - 20 + i * 90, sw = i === 2 && ACT.ring ? .35 * Sn(t * 26) : 0;
    stroke([[bx, BELLS[1] - 70], [bx, BELLS[1] - 30]], 4, { line: '#2a2430' }); push(); translate(bx, BELLS[1] - 30); rotate(sw); shape(spline([[-26, 40], [-20, 0], [0, -12], [20, 0], [26, 40]]), { fill: '#e0b040', lw: 5 }); pop();
    text(n, bx, BELLS[1] + 110, { font: '400 14px Bungee', fill: '#f4ecd8', outlineW: 0 }); });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: 'bonnet', hatC: '#f4f1ea', top: '#a8326a', topS: '#8a2a5a', skin: '#f2c9a0', hairC: '#7a4a24', face: -1, arms: ACT.wa, mo: mo(), sm: .8 });   // the cook
}
// ———— w3: 1831 — a lab: the battery jars, the long coiled wire, the electromagnet, the bell ————
export function w3(t) {
  wall('#e8e0d0', '#ddd2bc'); plank('#8a6a48', '#6e5238');
  for (let k = 0; k < 6; k++) stroke(ell(1180 + k * 70, 560, 40, 90, 16), 5, { line: '#c8642a' });
  shape(rr(1120, FLOOR - 320, 560, 36, 8), { fill: '#8a5a34', lw: 6 }); for (const lx of [1140, 1640]) shape(rect(lx, FLOOR - 290, 22, 250), { fill: '#6e4426', lw: 5 });
  for (const d of [0, 1]) { shape(rr(1150 + d * 70, FLOOR - 440, 60, 120, 8), { fill: 'rgba(180,210,230,.85)', lw: 5 }); stroke([[1170 + d * 70, FLOOR - 460], [1170 + d * 70, FLOOR - 380]], 6, { line: '#8a8a94' }); }
  shape(rr(1320, FLOOR - 344, 60, 20, 4), { fill: '#3a3340', lw: 4 }); stroke([[1330, FLOOR - 344], [1380, FLOOR - 364 + (ACT.ring ? 14 : 0)]], 6, { line: '#c9a44a' });
  stroke(spline([[1200, FLOOR - 460], [1300, FLOOR - 520], [1440, FLOOR - 420]]), 4, { line: '#c8642a' });
  shape(spline([[1430, FLOOR - 330], [1430, FLOOR - 450], [1470, FLOOR - 480], [1510, FLOOR - 450], [1510, FLOOR - 330]]), { fill: '#8a8a94', lw: 5 }); for (const d of [0, 1]) for (let k = 0; k < 4; k++) stroke([[1422 + d * 80, FLOOR - 430 + k * 22], [1442 + d * 80, FLOOR - 430 + k * 22]], 8, { line: '#c8642a' });
  const hm = ACT.ring ? .25 * Sn(t * 40) : 0; push(); translate(1530, FLOOR - 340); rotate(-.2 + hm); stroke([[0, 0], [60, -110]], 6, { line: '#3a3340' }); shape(ell(60, -116, 12, 12, 6), { fill: '#3a3340', lw: 4 }); pop();
  push(); translate(1610, FLOOR - 470); rotate(ACT.ring ? .08 * Sn(t * 40) : 0); shape(spline([[-60, 50], [-46, -30], [0, -60], [46, -30], [60, 50]]), { fill: '#e0b040', lw: 6 }); pop(); stroke([[1610, FLOOR - 420], [1610, FLOOR - 324]], 8, { line: '#3a3340' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'georgian', hat: null, top: '#3f5a7a', topS: '#2f4a6a', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the student
}
// ———— w4: today — an apartment landing: the door, the wireless button ————
export function w4(t) {
  wall('#e8eef2', '#dde4ea'); plank('#9aa0a8', '#8a9098');
  shape(rr(1400, FLOOR - 700, 240, 660, 8), { fill: '#3f6a8a', lw: 7 }); fillOnly(ell(1610, FLOOR - 380, 12, 12, 6), '#c9a44a', { boil: 0 }); text('12', 1520, FLOOR - 600, { font: '400 30px Bungee', fill: '#fff', outlineW: 0 });
  shape(rr(1400, FLOOR - 50, 240, 20, 6), { fill: '#8a5a34', lw: 4 });
  if (!ACT.open) button(1340, FLOOR - 560, .9, 0); else shape(rr(1310, FLOOR - 610, 60, 100, 10), { fill: '#d8dde2', lw: 4 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'modern', hat: 'cloche', hatC: '#2a4a8a', top: '#e0a020', topS: '#c08a18', skin: '#8a5a3a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .8 });   // the postwoman
}
// ———— the insert: inside a chime: a plunger, two metal bars — ding when you press, dong when you let go ————
export function chimeIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  text('LE « DING-DONG »', 540, 210, { font: '400 64px Bungee', fill: '#c8642a', outlineW: 0 }); text('DEUX BARRES DE MÉTAL', 540, 286, { font: '400 42px Bungee', fill: '#2a2430', outlineW: 0 });
  const press = u < .52, hitL = u > .18 && u < .3, hitR = u > .6 && u < .72, px = press ? lerp(0, -150, ss(clamp((u - .08) / .1))) : lerp(-150, 150, ss(clamp((u - .52) / .08))) - (u > .7 ? lerp(0, 150, ss(clamp((u - .72) / .1))) : 0);
  push(); translate(540, 820);
  push(); rotate(hitL ? .03 * Sn(t * 60) : 0); shape(rr(-260, -260, 50, 520, 12), { fill: '#c9b06a', lw: 6 }); pop();
  push(); rotate(hitR ? .03 * Sn(t * 60) : 0); shape(rr(210, -180, 50, 360, 12), { fill: '#d8c48a', lw: 6 }); pop();
  shape(rr(-100, -70, 200, 140, 20), { fill: '#c8642a', lw: 6, shade: () => { for (let k = 0; k < 7; k++) stroke([[-80 + k * 27, -60], [-80 + k * 27, 60]], 4, { line: '#a8542a' }); } });
  shape(rr(px - 200, -16, 400, 32, 10), { fill: '#8a8a94', lw: 5 });
  pop();
  if (u > .18) { push(); translate(280, 1150); scale(back(clamp((u - .18) / .08), 2.4)); text('DING !', 0, 0, { font: '400 64px Bungee', fill: '#ffd23a', outlineW: 12 }); pop(); text('ON APPUIE', 280, 1212, { font: '400 30px Bungee', fill: '#2a2430', outlineW: 0 }); }
  if (u > .6) { push(); translate(800, 1150); scale(back(clamp((u - .6) / .08), 2.4)); text('DONG !', 0, 0, { font: '400 64px Bungee', fill: '#ffd23a', outlineW: 12 }); pop(); text('ON LÂCHE', 800, 1212, { font: '400 30px Bungee', fill: '#2a2430', outlineW: 0 }); }
}
export function titleProp(t) { button(0, 170, 1.4, 0); }
