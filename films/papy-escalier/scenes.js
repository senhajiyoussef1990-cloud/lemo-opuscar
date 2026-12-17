// scenes.js — « L'histoire de l'escalier » (formule COURSE-POURSUITE) : le ballon de Malik dévale les escaliers de l'histoire.
// La ziggourat d'Ur (il y a 4 000 ans), l'escalier en colimaçon (Moyen Âge), l'escalier à double vis de Chambord (1519), l'escalier roulant (Paris, 1900).
// Gag récurrent : Papy compte toutes les marches, de plus en plus essoufflé… et à la maison, il en reste quatorze.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, dir: 1, hide: 0 };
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
export function ball(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(ell(0, 0, 44, 44, 20), { fill: '#f8f4ec', lw: 6 }); fillOnly([[0, 0], ...Array.from({ length: 9 }, (_, k) => [44 * C(-.6 + k * .15), 44 * Sn(-.6 + k * .15)])], '#e8452f', { boil: 0 });
  fillOnly([[0, 0], ...Array.from({ length: 9 }, (_, k) => [44 * C(2.5 + k * .15), 44 * Sn(2.5 + k * .15)])], '#3157d6', { boil: 0 }); stroke(ell(0, 0, 44, 44, 20), 6, {}); pop(); }
// the ziggurat's great stair: from (ZA, FLOOR-40) up to (ZB, FLOOR-40-ZH)
export const ZA = 880, ZB = 1480, ZH = 600;
export const zigY = x => FLOOR - 40 - clamp((x - ZA) / (ZB - ZA)) * ZH;
// the escalator: from (EA, FLOOR-40) up to (EB, ...), slope .75
export const EA = 820, EB = 1640;
export const escY = x => FLOOR - 40 - clamp((x - EA) / (EB - EA)) * (EB - EA) * .75;
// the tower's spiral: a central post, wedge steps turning around it
export function spiral(x, t, { top = 200, n = 18 } = {}) {
  const h = (FLOOR - 40 - top) / n;
  for (let k = n - 1; k >= 0; k--) { const a = k * .62, w = 230 * Sn(a), y = FLOOR - 40 - k * h, back = C(a) < 0;
    if (back) shape([[x, y], [x + w, y + 6], [x + w, y + h * .5], [x, y + h * .4]], { fill: '#8a8a94', lw: 5 }); }
  shape(rect(x - 34, top - 40, 68, FLOOR - top), { fill: '#a8a8b0', lw: 6 });
  for (let k = n - 1; k >= 0; k--) { const a = k * .62, w = 230 * Sn(a), y = FLOOR - 40 - k * h, back = C(a) < 0;
    if (!back) shape([[x, y], [x + w, y + 10], [x + w, y + h * .55], [x, y + h * .45]], { fill: '#c8c4bc', lw: 5 }); } }
// the arch frames of the double stair at Chambord
export const ARCH = { L: 1060, R: 1540, lo: FLOOR - 40, hi: FLOOR - 560 };

// ———— home: the living room, with its staircase going up on the right ————
export function homeStairs() { for (let k = 0; k < 9; k++) shape(rect(760 + k * 46, FLOOR - 40 - (k + 1) * 58, 600, 58), { fill: k % 2 ? '#b8865a' : '#c9966a', lw: 5 }); stroke([[740, FLOOR - 340], [1180, FLOOR - 840]], 10, { line: '#6e4426' }); for (let k = 0; k < 6; k++) stroke([[770 + k * 80, FLOOR - 40 - k * 90 - 20], [770 + k * 80, FLOOR - 380 - k * 90]], 6, { line: '#6e4426' }); }
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); homeStairs(); }
// ———— the hook: two spirals that wind together and never meet ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 }); shape(rect(300, 520, 480, 1000), { fill: '#e8dcc0', lw: 8 }); shape([[260, 540], [540, 340], [820, 540]], { fill: '#3a4a6a', lw: 8 });
  const ph = t * 1.6;
  for (const [c, o] of [['#3157d6', 0], ['#e8452f', Math.PI]]) { const pts = []; for (let k = 0; k <= 60; k++) { const y = 1480 - k * 15; pts.push([540 + 160 * Sn(k * .25 + o + ph * 0), y]); } stroke(spline(pts), 22, { line: c }); }
  const k1 = (u * 1.2) % 1; for (const [o, dir, col] of [[0, 1, '#3157d6'], [Math.PI, -1, '#e8452f']]) { const kk = dir > 0 ? k1 : 1 - k1, y = 1480 - kk * 900, a = (1480 - y) / 15 * .25 + o; if (C(a) > -2) shape(ell(540 + 160 * Sn(a), y - 30, 22, 22, 12), { fill: col, lw: 5 }); }
  const k = ss(clamp((u - .1) / .25)); push(); translate(540, 200); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('MONTER ET DESCENDRE…', 0, 0, { font: '400 52px Bungee', fill: '#fff', outlineW: 12 });
  text('SANS SE CROISER !', 0, 84, { font: '400 58px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: Ur — the ziggurat of mud brick, its great stair ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#f4d8a0', { boil: 0 }); fillOnly(ell(300, 260, 90, 90, 30), '#fff0b0', { boil: 0 });
  shape(rect(700, FLOOR - 340, 1900, 300), { fill: '#c8945a', lw: 7 }); shape(rect(1020, FLOOR - 560, 1400, 220), { fill: '#b8844a', lw: 7 }); shape(rect(1300, FLOOR - 760, 900, 200), { fill: '#a8743a', lw: 7 });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 26; c++) stroke(rr(720 + c * 72 + (r % 2) * 36, FLOOR - 330 + r * 48, 66, 42, 4), 2, { line: 'rgba(90,50,20,.25)' });
  const n = 12; for (let k = 0; k < n; k++) { const x = ZA - 20 + (ZB - ZA) * k / n, y = FLOOR - 40 - ZH * (k + 1) / n; shape(rect(x, y, ZB + 300 - x, FLOOR - 40 - y), { fill: k % 2 ? '#d8a86a' : '#e0b478', lw: 4 }); }
  shape(rr(ZB - 40, FLOOR - 40 - ZH - 30, 340, 40, 6), { fill: '#e0b478', lw: 5 });
  gnd('#d8b070');
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#e0dccc', skin: '#c8885a', hairC: '#1d1820', beardC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the priest
}
// ———— w2: a castle tower, cut open: the spiral stair ————
export function w2(t) {
  wall('#8a8478', null); for (let r = 0; r < 14; r++) for (let c = 0; c < 18; c++) stroke(rr(-890 + c * 160 + (r % 2) * 80, -200 + r * 110, 150, 100, 10), 3, { line: '#7a7468' });
  shape(rect(DX - 300, 120, 600, FLOOR - 160), { fill: '#5a5448', lw: 8 }); spiral(DX, t, { top: 220 });
  shape(rr(DX - 360, 80, 720, 60, 8), { fill: '#6e6858', lw: 6 }); plank('#6a6458', '#5a5448');
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'medieval', hat: null, top: '#8a8a9a', topS: '#6a6a7a', skin: '#f2c9a0', hairC: '#7a4a24', beardC: '#7a4a24', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the knight
}
// ———— w3: Chambord — the white stone lantern, two arched openings on two floors ————
export function w3(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#cfe4f4', { boil: 0 });
  shape(rect(820, 60, 960, FLOOR - 100), { fill: '#f4ecd8', lw: 8 }); shape([[780, 80], [1300, -200], [1820, 80]], { fill: '#3a4a6a', lw: 8 });
  for (const [x, c1] of [[ARCH.L, '#3157d6'], [ARCH.R, '#e8452f']]) for (const y of [ARCH.lo, ARCH.hi]) {
    shape([[x - 190, y], [x - 190, y - 360], ...Array.from({ length: 9 }, (_, k) => [x - 190 * C(k * Math.PI / 8), y - 360 - 120 * Sn(k * Math.PI / 8)]), [x + 190, y - 360], [x + 190, y]], { fill: '#5a5448', lw: 7 });
    for (let k = 0; k < 6; k++) { const yy = y - 20 - k * 70, xx = x + (c1 === '#3157d6' ? -1 : 1) * (150 - k * 50); shape(rr(xx - 60, yy, 120, 18, 4), { fill: c1 === '#3157d6' ? '#8aa8e8' : '#e8a090', lw: 3 }); } }
  shape(rect(1270, 60, 60, FLOOR - 100), { fill: '#e8dcc0', lw: 6 }); stroke([[820, ARCH.hi + 10], [1780, ARCH.hi + 10]], 14, { line: '#d8ccb0' });
  gnd('#7a9a5a');
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#a8326a', topS: '#8a2a5a', skin: '#f2c9a0', hairC: '#a8642a', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the lady of the court
}
// ———— w4: Paris, 1900 — the Exposition: iron and glass, the moving stair ————
export function w4(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#e8e0c8', { boil: 0 }); for (let k = 0; k < 12; k++) stroke(spline([[-800 + k * 300, FLOOR - 40], [-650 + k * 300, -100], [-500 + k * 300, FLOOR - 40]]), 6, { line: '#7a8a7a' });
  gnd('#a89878');
  shape(rect(EB - 40, escY(EB) - 10, 500, FLOOR - 30 - escY(EB)), { fill: '#6e5a3a', lw: 6 });
  shape([[EA - 60, FLOOR - 40], [EB, escY(EB) - 30], [EB, escY(EB) + 60], [EA + 40, FLOOR - 40]], { fill: '#5a4a30', lw: 7 });
  const sh = ((t * 60 * ACT.dir) % 60 + 60) % 60;
  for (let x = EA - 40 + sh; x < EB; x += 60) { const y = escY(x); stroke([[x, y], [x + 40, y]], 6, { line: '#c9a44a' }); }
  stroke([[EA - 60, FLOOR - 220], [EB, escY(EB) - 200]], 12, { line: '#2a2430' }); stroke([[EA - 60, FLOOR - 220], [EA - 60, FLOOR - 40]], 8, {});
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#2f5a8a', topS: '#2a4a6a', vest: '#e9d7a8', skin: '#e7b48c', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the attendant
}
// ———— the insert: the longest stair in the world, up a Swiss mountain: the counter runs ————
export function swissIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#cfe8f4', { boil: 0 });
  shape([[-100, 1700], [560, 520], [1200, 1700]], { fill: '#7a9a6a', lw: 8 }); shape([[440, 740], [560, 520], [680, 740], [610, 700], [560, 760], [500, 700]], { fill: '#fff', lw: 6 });
  const k = ss(clamp(u * 1.3)); const pts = []; for (let j = 0; j <= 40 * k; j++) pts.push([100 + j * 11, 1650 - j * 25]); if (pts.length > 1) stroke(pts, 8, { line: '#6e4426' });
  for (let j = 0; j < 40 * k; j += 2) stroke([[92 + j * 11, 1650 - j * 25], [112 + j * 11, 1650 - j * 25]], 5, { line: '#6e4426' });
  text('LE PLUS LONG ESCALIER', 540, 200, { font: '400 54px Bungee', fill: '#c8642a', outlineW: 0 }); text('SUISSE', 540, 270, { font: '400 44px Bungee', fill: '#2a2430', outlineW: 0 });
  push(); translate(540, 420); text(`${Math.round(11674 * k).toLocaleString('fr-FR').replace(/\s/g, ' ')} MARCHES`, 0, 0, { font: '400 72px Bungee', fill: '#fff', outlineW: 12 }); pop();
}
export function titleProp(t) { ball(0, 150, 1.6, t * 2); }
