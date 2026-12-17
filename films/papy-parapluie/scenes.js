// scenes.js — « L'histoire du parapluie » (formule TÉMOIN) : un témoin par époque ; Malik l'aide.
// Le parapluie en papier huilé (Chine, il y a 2 000 ans), le parapluie pliant (Paris, 1710), le premier parapluie dans la rue (Londres, vers 1750), les baleines en acier (Angleterre, 1852).
// Gag récurrent : un petit nuage de pluie suit Papy et grossit à chaque époque ; à la maison, Malik ouvre le parapluie, et c'est un arc-en-ciel.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, rain: 0, wind: 0 };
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

// ———— rain, the cloud, the umbrella ————
export function rain(x0, x1, y0, y1, t, n = 30, a = .55, skip = null) {
  for (let k = 0; k < n; k++) { const x = x0 + ((k * 197.3) % 1) * 0 + (x1 - x0) * ((k * .6180339) % 1), sp = 1300, y = y0 + ((t * sp + k * 173) % (y1 - y0));
    if (skip && x > skip[0] && x < skip[1] && y > skip[2]) continue; stroke([[x, y], [x - 8, y + 46]], 4, { line: `rgba(150,190,240,${a})` }); } }
export function raincloud(x, y, n, t) { if (n <= 0) return; const s = .5 + .22 * n, c = ['#c8ccd4', '#a8aeb8', '#8a909c', '#6a707c'][Math.min(3, n - 1)];
  rain(x - 80 * s, x + 80 * s, y + 30 * s, FLOOR - 10, t, 6 + 5 * n, .7);
  if (n >= 3 && (t * .8) % 1 < .12) shape([[x - 10, y + 40 * s], [x + 30, y + 160], [x, y + 160], [x + 40, y + 300]], { fill: '#ffe24a', lw: 4 });
  push(); translate(x + 6 * Sn(t * 2), y); scale(s);
  for (const [dx, dy, r] of [[-70, 10, 60], [0, -20, 80], [70, 10, 60], [-30, 30, 60], [40, 30, 60]]) shape(ell(dx, dy, r, r * .8, 16), { fill: c, lw: 6 });
  pop(); fillOnly(ell(x, FLOOR - 4, 70 + 30 * n, 14 + 3 * n, 14), 'rgba(120,170,230,.45)', { boil: .3 }); }
// an umbrella: (x, y) the grip; open 0..1; kind: 'paper' (red, bamboo), 'silk', 'black', 'steel'; a: tilt
export function umbrella(x, y, open = 1, kind = 'black', a = 0, len = 400, bend = 0) {
  const col = { paper: '#d8442a', silk: '#7a5ac8', black: '#2a2430', steel: '#2f4a6a' }[kind];
  push(); translate(x, y); rotate(a);
  stroke(arc(-18, 0, 18, 18, 0, Math.PI), 7, { line: kind === 'paper' ? '#c89a5a' : '#6e4426' }); stroke([[0, 0], [0, -len]], 7, { line: kind === 'paper' ? '#c89a5a' : '#3a3340' });
  const w = lerp(26, 250, open), h = lerp(30, 110, open) - 40 * bend, top = -len - h;
  const pts = [[-w, -len + 10 * open], [-w * .7, top + h * .25 - 20 * bend], [0, top], [w * .7, top + h * .25 - 20 * bend], [w, -len + 10 * open]];
  if (open < .2) shape(spline([[-14, -len + 60], [0, top - 30], [14, -len + 60], [6, -len + 140], [-6, -len + 140]]), { fill: col, lw: 6 });
  else { shape(spline(pts.concat([[w * .5, -len + 30 * open], [0, -len], [-w * .5, -len + 30 * open]])), { fill: col, lw: 7, shade: () => { for (let k = 1; k < 6; k++) stroke([[0, top], [lerp(-w, w, k / 6), -len + 12]], 3, { line: kind === 'paper' ? '#f4d080' : 'rgba(255,255,255,.25)' }); } });
    fillOnly(ell(0, top - 8, 8, 12, 6), '#3a3340', { boil: 0 }); }
  pop(); }
// ———— home: the living room; rain at the window ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); if (ACT.rain) rain(-60, 270, 440, 850, t, 16, .8); }
// ———— the hook: the whale and the umbrella ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3f7fb8', { boil: 0 }); fillOnly(rect(-2000, 1250, 5000, 3000), '#2f5f9a', { boil: 0 });
  for (let k = 0; k < 8; k++) stroke(arc(-60 + k * 160, 1260 + 6 * Sn(t * 2 + k), 80, 20, Math.PI, TAU), 5, { line: '#cfe4f4' });
  push(); translate(560, 1150 + 10 * Sn(t * 1.5)); shape(spline([[-330, 0], [-200, -150], [100, -170], [300, -60], [330, 60], [200, 120], [-200, 110]]), { fill: '#3a4a6a', lw: 8 });
  shape([[-320, 10], [-440, -90], [-420, 20], [-460, 110]], { fill: '#3a4a6a', lw: 7 }); fillOnly(ell(200, -60, 14, 14, 6), '#fff', { boil: 0 });
  for (let k = 0; k < 10; k++) stroke([[100 + k * 20, 40], [104 + k * 20, 100]], 6, { line: '#e8dcc0' }); pop();
  const k2 = ss(clamp((u - .45) / .25)); if (k2) { push(); translate(800, 820); scale(k2); umbrella(0, 200, 1, 'black', .15, 360); pop(); stroke([[740, 1210], [790, 880]], 6, { line: '#ffe24a' }); }
  const k = ss(clamp((u - .08) / .25)); push(); translate(540, 220); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('UNE BALEINE…', 0, 0, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 });
  text('DANS TON PARAPLUIE ?', 0, 86, { font: '400 52px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: China, 2 000 years ago — a courtyard: red pillars, a tiled eave, paper umbrellas drying ————
export function w1(t) {
  wall('#e8d8b8', null); fillOnly(rect(X0, 100, X1 - X0, 90), '#2f5a4a', { boil: 0 }); for (let x = -800; x < X1; x += 60) stroke(arc(x, 190, 30, 20, 0, Math.PI), 5, { line: '#1e3a30' });
  for (let k = 0; k < 8; k++) shape(rect(-700 + k * 450, 190, 50, FLOOR - 230), { fill: '#a8322a', lw: 6 });
  gnd('#b8a890'); for (let x = -800; x < X1; x += 140) stroke([[x, FLOOR - 40], [x + 30, 2400]], 3, { line: '#a0907a' });
  for (const [x, c] of [[420, 'paper'], [640, 'paper'], [2250, 'paper']]) umbrella(x, FLOOR - 40, 1, c, 0, 260);
  if (ACT.stand) { umbrella(1440, FLOOR - 40, 1, 'paper', 0, 420); if (ACT.shine) fillOnly(ell(1400, FLOOR - 520, 120 * ACT.shine, 20, 10), 'rgba(255,255,255,.45)', { boil: .2 }); }
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'antique', hat: 'wrap', hatC: '#2a2430', top: '#a8322a', topS: '#8a2a22', skin: '#e8c090', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the umbrella maker
}
// ———— w2: Paris, 1710 — cream stone fronts, blue slate roofs, iron balconies ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#cfe0ec', { boil: 0 });
  for (let k = 0; k < 7; k++) { const x = -800 + k * 520; shape(rect(x, 300, 500, FLOOR), { fill: '#e8dcc0', lw: 7 }); shape([[x - 20, 310], [x + 40, 150], [x + 460, 150], [x + 520, 310]], { fill: '#5a6a8a', lw: 7 });
    for (let c = 0; c < 3; c++) { shape(rr(x + 50 + c * 150, 400, 90, 180, 6), { fill: '#7a9ab8', lw: 4 }); for (let j = 0; j < 4; j++) stroke([[x + 45 + c * 150 + j * 32, 580], [x + 45 + c * 150 + j * 32, 640]], 4, { line: '#2a2430' }); stroke([[x + 40 + c * 150, 580], [x + 150 + c * 150, 580]], 5, { line: '#2a2430' }); } }
  gnd('#a8a098'); for (let x = -800; x < X1; x += 90) stroke(ell(x, FLOOR + 20, 40, 14, 8), 3, { line: '#8a847c' });
  if (ACT.rain) rain(500, 1900, 0, FLOOR, t, 40, .5);
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#6a4aa8', topS: '#5a3a98', skin: '#f2d0b0', hairC: '#e8e4dc', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the marquise
}
// ———— w3: London, about 1750 — a rainy street of dark brick, a hackney carriage ————
export function w3(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#8a9aaa', { boil: 0 });
  for (let k = 0; k < 9; k++) { const x = -800 + k * 380; shape(rect(x, 180 + (k % 3) * 60, 360, FLOOR), { fill: k % 2 ? '#6a4a44' : '#5a3e3a', lw: 7 }); for (let r = 0; r < 3; r++) shape(rect(x + 60, 300 + (k % 3) * 60 + r * 220, 90, 130), { fill: '#3a3a4a', lw: 4 }); }
  gnd('#5a5a64');
  shape(rr(260, FLOOR - 420, 380, 280, 20), { fill: '#2a2430', lw: 7 }); shape(rr(300, FLOOR - 380, 120, 120, 8), { fill: '#7a8a9a', lw: 4 }); for (const wx of [320, 580]) { shape(ell(wx, FLOOR - 120, 80, 80, 20), { fill: 'rgba(0,0,0,0)', lw: 8 }); for (let k = 0; k < 4; k++) stroke([[wx, FLOOR - 120], [wx + 80 * C(k * .8), FLOOR - 120 + 80 * Sn(k * .8)]], 4, { line: INK }); }
  rain(X0 + 900, X1 - 300, -200, FLOOR, t, 70, .45);
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'georgian', hat: 'tricorn', top: '#4a4a5a', topS: '#3a3a4a', vest: '#a8322a', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .4 });   // the coachman
}
// ———— w4: England, 1852 — a workshop: brick, tall windows, umbrella frames on the bench ————
export function w4(t) {
  wall('#8a4a3a', null); for (let r = 0; r < 26; r++) stroke([[X0, -100 + r * 60], [X1, -100 + r * 60]], 3, { line: '#7a3e30' });
  for (let k = 0; k < 6; k++) shape(spline([[-600 + k * 560, 760], [-600 + k * 560, 330], [-500 + k * 560, 240], [-400 + k * 560, 330], [-400 + k * 560, 760]]), { fill: '#b8c8d0', lw: 6 });
  gnd('#5a4a40');
  shape(rr(300, FLOOR - 320, 640, 34, 8), { fill: '#6e4426', lw: 6 }); for (const lx of [320, 900]) shape(rect(lx, FLOOR - 290, 20, 250), { fill: '#5a3a1e', lw: 5 });
  for (let k = 0; k < 4; k++) { push(); translate(380 + k * 160, FLOOR - 320); for (let j = 0; j < 5; j++) stroke([[0, 0], [-90 + j * 45, -120]], 4, { line: '#9aa0a8' }); pop(); }
  if (ACT.wind) for (let k = 0; k < 7; k++) { const x = 600 + ((t * 1100 + k * 230) % 1400); stroke([[x, 420 + k * 80], [x + 180, 430 + k * 80]], 6, { line: 'rgba(240,240,255,.6)' }); }
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: 'bonnet', hatC: '#e8e0d0', top: '#2f6a5a', topS: '#245a4a', skin: '#f2c9a0', hairC: '#7a4a24', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the factory worker
}
// ———— the insert: the vented umbrella: two canopies, a gap, the wind goes through ————
export function ventIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#eef2f4', { boil: 0 });
  text('LA DOUBLE TOILE', 540, 210, { font: '400 62px Bungee', fill: '#c8642a', outlineW: 0 }); text('LE VENT PASSE PAR LA FENTE', 540, 286, { font: '400 38px Bungee', fill: '#2a2430', outlineW: 0 });
  push(); translate(540, 760);
  shape(spline([[-380, 160], [-260, 20], [-80, -30], [-60, 10], [-240, 60], [-360, 170]]), { fill: '#2f4a6a', lw: 7 }); shape(spline([[380, 160], [260, 20], [80, -30], [60, 10], [240, 60], [360, 170]]), { fill: '#2f4a6a', lw: 7 });
  shape(spline([[-150, -10], [0, -110], [150, -10], [0, -50]]), { fill: '#3f6a8a', lw: 7 }); stroke([[0, -60], [0, 440]], 8, { line: '#3a3340' });
  for (let k = 0; k < 3; k++) { const p = ((t * .7 + k / 3) % 1); const pts = [[-200 + k * 200, 520], [lerp(-90, 0, .5) + k * 40 - 40, 120], [0 + k * 40 - 40, -60], [k * 120 - 120, -320]]; const q = Math.floor(p * 3); stroke(pts.slice(0, Math.min(4, q + 2)), 8, { line: 'rgba(63,182,232,.8)' }); }
  pop();
  if (u > .4) { push(); translate(540, 1210); scale(back(clamp((u - .4) / .1), 2.4)); text('IL NE SE RETOURNE PLUS !', 0, 0, { font: '400 44px Bungee', fill: '#3fa06a', outlineW: 10 }); pop(); }
}
export function titleProp(t) { umbrella(0, 300, 1, 'black', 0, 220); }
