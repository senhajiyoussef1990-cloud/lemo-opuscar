// scenes.js — « L'histoire de la poignée de porte » (formule CLASSEMENT) : Malik note chaque poignée, de bof à génial.
// L'anneau de fer (Moyen Âge), la chevillette du Petit Chaperon rouge (1697), le bouton en porcelaine (XIXe), la poignée à levier (Vancouver, 2014).
// Gag récurrent : Papy arrive toujours les bras chargés, et fait tout tomber… sauf avec le levier.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, open: 0, hand: 0, hide: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;

// ———— the props ————
export const DX = 1300;   // the door, in every era
// a door in its frame; o: how far it has swung open (the leaf narrows, the dark room shows); kind: the handle; h: 0..1 the handle in use
export function door(x, y, s = 1, { col = '#8a5a34', o = 0, kind = 'ring', h = 0, frame = '#5a3a1e' } = {}) {
  push(); translate(x, y); scale(s);
  shape(rect(-150, -640, 300, 640), { fill: '#2a2018', lw: 8 }); shape(rect(-170, -660, 340, 24), { fill: frame, lw: 6 });
  const w = 300 * (1 - .75 * o); shape(rect(-150, -640, w, 640), { fill: col, lw: 7, shade: () => { for (let k = 1; k < 4; k++) stroke([[-150 + w * k / 4, -630], [-150 + w * k / 4, -10]], 3, { line: 'rgba(0,0,0,.18)' }); } });
  const hx = -150 + w - 40;
  if (kind === 'ring') { fillOnly(ell(hx, -340, 22, 22, 12), '#3a3340', { boil: 0 }); push(); translate(hx, -340); rotate(h * .5); stroke(ell(0, 40, 34, 40, 20), 9, { line: '#3a3340' }); pop(); }
  if (kind === 'latch') { shape(rr(hx - 70, -400 - h * 30, 100, 20, 6), { fill: '#6e4426', lw: 4 }); fillOnly(ell(hx + 20, -360, 8, 8, 6), INK, { boil: 0 });
    stroke([[hx + 20, -360], [hx + 24, -360 + 120 + h * 30]], 4, { line: '#e9d7a8' }); shape(rr(hx + 12, -250 + h * 30, 24, 30, 6), { fill: '#a8803a', lw: 3 }); }
  if (kind === 'knob') { fillOnly(ell(hx, -330, 14, 14, 8), '#c9a44a', { boil: 0 }); push(); translate(hx, -330); rotate(h * 1.5); shape(ell(0, 0, 30, 30, 16), { fill: '#f8f4ec', lw: 5 }); stroke([[-14, 0], [14, 0]], 4, { line: '#3157d6' }); pop(); }
  if (kind === 'lever' || kind === 'copper') { const c = kind === 'copper' ? '#d8843a' : '#b8bcc4'; shape(rr(hx - 12, -380, 24, 90, 8), { fill: c, lw: 4 }); push(); translate(hx, -340); rotate(-Math.PI / 2 + .1 + h * .6); shape(rr(-10, -6, 90, 20, 10), { fill: c, lw: 4 }); pop(); }
  pop(); }
export function logs(x, y, s = 1) { push(); translate(x, y); scale(s); for (let k = 0; k < 4; k++) { const yy = -k * 26 + (k > 1 ? 0 : 0); shape(rr(-80 + (k % 2) * 20, yy - 24, 150, 26, 12), { fill: '#8a5a34', lw: 4 }); fillOnly(ell(70 + (k % 2) * 20, yy - 11, 10, 11, 8), '#d8b878', { boil: 0 }); } pop(); }
export function basket(x, y, s = 1, full = 1) { push(); translate(x, y); scale(s); stroke(spline([[-60, -50], [0, -120], [60, -50]]), 7, { line: '#a8803a' }); if (full) { fillOnly(ell(-15, -58, 44, 16, 12), '#e0a860', { boil: 0 }); shape(rr(18, -84, 34, 34, 8), { fill: '#f4f1ea', lw: 4 }); } shape([[-70, -50], [70, -50], [54, 10], [-54, 10]], { fill: '#c9a060', lw: 5 }); pop(); }
export function galette(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(ell(0, 0, 46, 18, 14), { fill: '#e0a860', lw: 4 }); pop(); }
export function tray(x, y, s = 1, cups = 3) { push(); translate(x, y); scale(s); for (let k = 0; k < cups; k++) { shape(rr(-60 + k * 44, -44, 34, 36, 6), { fill: '#f8f4ec', lw: 4 }); stroke(ell(-22 + k * 44, -26, 8, 10, 6), 3, {}); } shape(rr(-90, -10, 180, 16, 6), { fill: '#b8bcc4', lw: 5 }); pop(); }
export function cup(x, y, a = 0, broken = 0) { push(); translate(x, y); rotate(a); if (broken) { for (let k = 0; k < 3; k++) shape([[k * 16 - 20, 0], [k * 16 - 8, -14], [k * 16, 0]], { fill: '#f8f4ec', lw: 3 }); } else shape(rr(-17, -36, 34, 36, 6), { fill: '#f8f4ec', lw: 4 }); pop(); }
export function bags(x, y, s = 1) { push(); translate(x, y); scale(s); for (const d of [-1, 1]) { shape(rr(d * 50 - 46, -110, 92, 110, 10), { fill: d < 0 ? '#e8d6b0' : '#cfe0c0', lw: 5 }); fillOnly(ell(d * 50 - 10, -112, 16, 16, 8), d < 0 ? '#2f9a6a' : '#e8452f', { boil: 0 }); fillOnly(rr(d * 50 + 6, -140, 14, 40, 4), '#f4e0a0', { boil: 0 }); } pop(); }
export function cake(x, y, s = 1, squash = 0) { push(); translate(x, y); scale(s, s * (1 - squash * .4)); shape(rr(-70, -60, 140, 60, 10), { fill: '#f4d8e0', lw: 5 }); shape(rr(-74, -74, 148, 22, 10), { fill: '#fff', lw: 4 }); fillOnly(ell(0, -84, 12, 12, 8), '#e8452f', { boil: 0 }); pop(); }
export function stars(x, y, n, k = 1) { for (let j = 0; j < 5; j++) { push(); translate(x + (j - 2) * 46, y); scale(j < n ? back(clamp(k * 5 - j * .6), 2.4) : 1); shape([[0, -20], [6, -6], [20, -6], [9, 4], [13, 19], [0, 10], [-13, 19], [-9, 4], [-20, -6], [-6, -6]], { fill: j < n ? '#ffd23a' : 'rgba(255,255,255,.25)', lw: j < n ? 4 : 2, boil: 0 }); pop(); } }

// ———— home: the living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a cottage door in the forest: « TIRE LA CHEVILLETTE… » ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#9ad08a', { boil: 0 }); for (let k = 0; k < 6; k++) { shape(rect(-60 + k * 220, 600, 60, 760), { fill: '#6e4426', lw: 6 }); shape(ell(-30 + k * 220, 560, 150, 130, 30), { fill: '#3f8a4a', lw: 6 }); }
  fillOnly(rect(-2000, 1350, 5000, 3000), '#6e8a3a', { boil: 0 });
  shape(rect(240, 760, 600, 600), { fill: '#e8d6b0', lw: 8 }); shape([[200, 780], [540, 520], [880, 780]], { fill: '#a83a2a', lw: 8 });
  door(540, 1350, .85, { kind: 'latch', h: ss(clamp((u - .5) / .2)), o: .3 * ss(clamp((u - .7) / .2)) });
  const k = ss(clamp((u - .1) / .25)); push(); translate(540, 250); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('« TIRE LA CHEVILLETTE,', 0, 0, { font: '400 50px Bungee', fill: '#fff', outlineW: 12 });
  text('LA BOBINETTE CHERRA ! »', 0, 80, { font: '400 50px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: Middle Ages — the forge and a heavy oak door with an iron ring ————
export function w1(t) {
  wall('#a8a090', null); for (let r = 0; r < 14; r++) for (let c = 0; c < 18; c++) stroke(rr(-890 + c * 160 + (r % 2) * 80, -200 + r * 110, 150, 100, 10), 3, { line: '#948c7c' });
  plank('#7a6a5a', '#5a4a3a');
  door(DX, FLOOR - 40, 1, { col: '#6e4426', kind: 'ring', o: ACT.open, h: ACT.hand });
  shape(rr(1550, FLOOR - 300, 200, 260, 10), { fill: '#3a3340', lw: 6, shade: () => fillOnly(ell(1650, FLOOR - 250, 50, 30, 14), `rgba(255,${120 + 60 * Sn(t * 7)},40,.9)`, { boil: .3 }) });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'medieval', hat: null, top: '#5a4a3a', topS: '#4a3a2c', skin: '#e7b48c', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the blacksmith
}
// ———— w2: 1697 — Grandmother's cottage in the wood: the latch, the string, the peg ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe8c8', { boil: 0 }); for (let k = 0; k < 7; k++) { shape(rect(-700 + k * 420, 200, 70, FLOOR - 240), { fill: '#6e4426', lw: 6 }); shape(ell(-665 + k * 420, 200, 200, 160, 30), { fill: '#3f8a4a', lw: 6 }); }
  shape(rect(1000, 500, 650, FLOOR - 540), { fill: '#e8d6b0', lw: 8 }); shape([[960, 520], [1325, 240], [1690, 520]], { fill: '#a83a2a', lw: 8 });
  gnd('#6e8a3a');
  door(DX, FLOOR - 40, 1, { col: '#a8804a', kind: 'latch', o: ACT.open, h: ACT.hand });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: 'bonnet', hatC: '#f4f1ea', top: '#a8326a', topS: '#8a2a5a', skin: '#f2c9a0', hairC: '#e8e4dc', face: -1, arms: ACT.wa, mo: mo(), sm: .7, glasses: 1 });   // Grandmother
}
// ———— w3: 19th century — a hallway: striped wallpaper, a white door with a porcelain knob ————
export function w3(t) {
  wall('#e8d6c8', null); for (let k = 0; k < 24; k++) fillOnly(rect(-880 + k * 150, -1200, 50, 2700), '#dcc4b4', { boil: 0 });
  plank('#8a5a34', '#6e4426');
  door(DX, FLOOR - 40, 1, { col: '#f4f1ea', kind: 'knob', o: ACT.open, h: ACT.hand, frame: '#c9a978' });
  shape(rr(1600, FLOOR - 340, 160, 300, 8), { fill: '#7a4a24', lw: 6 }); shape(ell(1680, FLOOR - 360, 50, 20, 14), { fill: '#f4f1ea', lw: 5 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3f5a7a', topS: '#2f4a6a', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#5a3a1e', beardC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the ironmonger
}
// ———— w4: Vancouver, 2014 — a bright new house: wood and glass, a lever handle ————
export function w4(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#cfe8f4', { boil: 0 }); for (let k = 0; k < 4; k++) shape([[-800 + k * 700, 700], [-450 + k * 700, 200], [-100 + k * 700, 700]], { fill: '#8aa0b0', lw: 6 });
  shape(rect(800, 300, 1200, FLOOR - 340), { fill: '#f4f1ea', lw: 8, shade: () => { for (let k = 0; k < 8; k++) stroke([[800, 340 + k * 120], [2000, 340 + k * 120]], 3, { line: '#e0dcd0' }); } });
  shape(rr(1500, 420, 360, 320, 8), { fill: '#bfe0f4', lw: 7 }); gnd('#7a9a5a');
  door(DX, FLOOR - 40, 1, { col: '#c98a4a', kind: 'lever', o: ACT.open, h: ACT.hand, frame: '#3a3340' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'modern', top: '#3a3340', topS: '#2a2430', skin: '#b8784a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .7, glasses: 1 });   // the architect
}
export function copperIns(t, u) {   // a hospital door with a copper lever: the microbes run away
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8f4f0', { boil: 0 });
  push(); translate(540, 1300); scale(1.5); door(0, 0, 1, { col: '#f4f8f8', kind: 'copper', frame: '#8ab0a8' }); pop();
  for (let k = 0; k < 6; k++) { const an = k * 1.05 + t * .5, r = 120 + 260 * clamp(u * 1.4 - k * .08); push(); translate(740 + Math.cos(an) * r, 790 + Math.sin(an) * r * .7); shape(ell(0, 0, 22, 18, 10), { fill: '#7ac04a', lw: 4 }); fillOnly(ell(-6, -3, 4, 4, 4), INK, { boil: 0 }); fillOnly(ell(6, -3, 4, 4, 4), INK, { boil: 0 }); pop(); }
  text('LE CUIVRE', 540, 200, { font: '400 64px Bungee', fill: '#d8843a', outlineW: 0 }); text('CHASSE LES MICROBES', 540, 268, { font: '400 44px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { door(0, 170, .35, { kind: 'knob' }); }
