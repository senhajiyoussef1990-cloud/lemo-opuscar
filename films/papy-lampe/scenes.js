// scenes.js — « L'histoire de la lampe de poche » (formule CLASSEMENT) : Malik note chaque lampe, de bof à génial.
// La lampe à graisse (Lascaux, il y a 17 000 ans), la lanterne en corne (Moyen Âge), la première lampe de poche (New York, 1899), la lampe à LED (aujourd'hui).
// Gag récurrent : à chaque lampe, Papy fait une ombre chinoise (lapin, oiseau, chien, dinosaure) ; à la maison, la plus belle : un Papy géant.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, lit: 1 };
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

// ———— the lamps (x, y: the hand that holds them) ————
const flame = (x, y, s, t) => { fillOnly(ell(x, y, 22 * s, 34 * s, 10), '#ffb03a', { boil: .4 }); fillOnly(ell(x, y + 8 * s, 11 * s, 18 * s, 8), '#fff4c0', { boil: .3 }); };
export function greaseLamp(x, y, t) {
  shape(spline([[x - 70, y - 20], [x + 70, y - 20], [x + 56, y + 20], [x, y + 34], [x - 56, y + 20]]), { fill: '#8a5a3a', lw: 5 });
  shape(rr(x + 50, y - 12, 70, 22, 10), { fill: '#7a4a2c', lw: 4 });
  flame(x - 20, y - 52 + 3 * Sn(t * 11), 1.1 + .1 * Sn(t * 17), t);
  for (let k = 0; k < 3; k++) { const d = ((t * .8 + k / 3) % 1); fillOnly(ell(x - 20 + 30 * Sn(t * 2 + k * 2) * d, y - 110 - d * 220, 20 + 30 * d, 16 + 20 * d, 10), `rgba(70,60,60,${.45 * (1 - d)})`, { boil: .3 }); } }
export function lantern(x, y, t, sw = 0) { push(); translate(x, y); rotate(sw);
  stroke(arc(0, 0, 30, 30, Math.PI, TAU), 6, { line: '#2a2430' });
  shape(rr(-50, 20, 100, 20, 6), { fill: '#3a3340', lw: 5 }); shape(rr(-44, 40, 88, 140, 10), { fill: '#e8b85a', lw: 6, shade: () => { for (const d of [-1, 1]) stroke([[d * 15, 44], [d * 15, 176]], 5, { line: '#3a3340' }); } });
  flame(0, 110 + 3 * Sn(t * 9), .9, t); shape(rr(-50, 178, 100, 22, 6), { fill: '#3a3340', lw: 5 }); pop(); }
export function tube(x, y, on, a = 0) { push(); translate(x, y); rotate(a);
  if (on) fillOnly([[60, -22], [900, -260], [900, 260], [60, 22]], 'rgba(255,250,200,.3)', { boil: 0 });
  shape(rr(-90, -22, 150, 44, 12), { fill: '#3a3340', lw: 5 }); shape(rr(40, -30, 30, 60, 8), { fill: '#b8bcc4', lw: 5 }); fillOnly(ell(70, 0, 10, 20, 8), on ? '#fff4a0' : '#6a6a74', { boil: 0 });
  shape(rr(-40, -34, 20, 14, 4), { fill: '#c9a44a', lw: 3 }); pop(); }
export function led(x, y, a = 0, beam = 1) { push(); translate(x, y); rotate(a);
  if (beam) fillOnly([[60, -26], [1100, -420], [1100, 420], [60, 26]], 'rgba(235,245,255,.32)', { boil: 0 });
  shape(rr(-80, -20, 120, 40, 14), { fill: '#2f6a8a', lw: 5 }); shape(rr(30, -32, 34, 64, 10), { fill: '#2a2430', lw: 5 }); fillOnly(ell(64, 0, 8, 22, 8), '#f4fbff', { boil: 0 }); pop(); }
// ———— Papy's hand shadows, on the wall (x, y: centre) ————
const SH = 'rgba(16,10,28,.82)';
export function shadowOf(kind, x, y, s, t, a = 1) { if (a <= 0) return; push(); translate(x, y); scale(s); g.globalAlpha = a;
  fillOnly([[-50, 60], [50, 60], [80, 320], [-80, 320]], SH, { boil: .2 });   // the wrist
  if (kind === 'lapin') { fillOnly(ell(0, 0, 100, 76, 14), SH, { boil: .2 }); for (const [dx, r] of [[-34, -.25], [30, .2]]) { push(); translate(dx, -60); rotate(r + .08 * Sn(t * 7 + dx)); fillOnly(ell(0, -80, 24, 86, 12), SH, { boil: .2 }); pop(); } fillOnly(ell(70, 20, 50, 40, 10), SH, { boil: .2 }); }
  if (kind === 'oiseau') { const fl = .5 * Sn(t * 9); fillOnly(ell(0, 0, 80, 44, 12), SH, { boil: .2 }); fillOnly(ell(84, -30, 34, 30, 10), SH, { boil: .2 }); fillOnly([[110, -40], [160, -26], [110, -18]], SH, { boil: .2 });
    for (const d of [-1, 1]) { push(); translate(-10, -20); rotate(d * .25 + fl * (d > 0 ? 1 : .6)); fillOnly([[0, 0], [-140, -150], [-40, -150], [40, -10]], SH, { boil: .2 }); pop(); } fillOnly([[-70, 0], [-160, -30], [-150, 30]], SH, { boil: .2 }); }
  if (kind === 'chien') { const o = .35 + .3 * Math.max(0, Sn(t * 8)); fillOnly(ell(0, 0, 100, 80, 14), SH, { boil: .2 }); fillOnly(rr(40, -40, 150, 56, 20), SH, { boil: .2 });
    push(); translate(60, 20); rotate(o); fillOnly(rr(0, -10, 120, 36, 14), SH, { boil: .2 }); pop(); fillOnly(ell(-40, -80, 34, 60, 10), SH, { boil: .2 }); fillOnly(ell(30, -36, 9, 9, 6), '#f0e6c8', { boil: 0 }); }
  if (kind === 'dino') { const o = .25 + .25 * Math.max(0, Sn(t * 5)); fillOnly(ell(-20, 40, 110, 110, 14), SH, { boil: .2 }); fillOnly(rr(20, -70, 230, 80, 30), SH, { boil: .2 });
    for (let k = 0; k < 5; k++) fillOnly([[60 + k * 38, 6], [78 + k * 38, 6], [69 + k * 38, 30]], SH, { boil: 0 });
    push(); translate(40, 20); rotate(o); fillOnly(rr(0, -10, 200, 50, 20), SH, { boil: .2 }); for (let k = 0; k < 4; k++) fillOnly([[40 + k * 40, -10], [58 + k * 40, -10], [49 + k * 40, -34]], SH, { boil: 0 }); pop();
    for (let k = 0; k < 5; k++) fillOnly([[-120 + k * 30, -40 - k * 14], [-90 + k * 30, -60 - k * 14], [-80 + k * 30, -20 - k * 14]], SH, { boil: 0 }); fillOnly(ell(150, -40, 12, 9, 6), '#f0e6c8', { boil: 0 }); }
  if (kind === 'papy') {   // a giant Papy: bald head, the tufts, the moustache, the coat
    fillOnly([[-170, 120], [170, 120], [230, 700], [-230, 700]], SH, { boil: .2 }); fillOnly(ell(0, 0, 130, 150, 20), SH, { boil: .2 });
    for (const d of [-1, 1]) fillOnly(ell(d * 130, -20, 50, 60, 12), SH, { boil: .2 }); fillOnly(ell(-40, 70, 70, 26, 10), SH, { boil: .2 }); fillOnly(ell(40, 70, 70, 26, 10), SH, { boil: .2 }); }
  g.globalAlpha = 1; pop(); }
// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: « flash-light »: the 1899 torch that only flashed ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1d2240', { boil: 0 }); for (let k = 0; k < 30; k++) fillOnly(ell((k * 173) % 1080, 400 + (k * 97) % 1000, 3, 3, 4), 'rgba(255,255,255,.5)', { boil: 0 });
  const on = (t * 1.4) % 1 < .3; push(); translate(400, 1000); scale(2.6); tube(0, 0, on, -.12); pop();
  if (on) { push(); translate(760, 820); text('FLASH !', 0, 0, { font: '400 70px Bungee', fill: '#fff4a0', outlineW: 12 }); pop(); }
  const k = ss(clamp((u - .08) / .25)); push(); translate(540, 220); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('FLASH + LIGHT', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 12 });
  text('= LUMIÈRE-ÉCLAIR !', 0, 90, { font: '400 54px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: Lascaux — a cave: warm rock, painted horses and aurochs ————
const horse = (x, y, s, c) => { push(); translate(x, y); scale(s); fillOnly(ell(0, 0, 110, 46, 12), c, { boil: .3 }); fillOnly([[80, -20], [150, -70], [170, -50], [110, 10]], c, { boil: .3 }); for (const dx of [-70, -40, 50, 80]) stroke([[dx, 30], [dx + 6, 110]], 12, { line: c }); stroke([[-100, -10], [-150, 30]], 10, { line: c }); pop(); };
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#6a4a34', { boil: 0 });
  for (let k = 0; k < 16; k++) fillOnly(ell(-800 + (k * 233) % 3300, 100 + (k * 137) % 1000, 160 + (k % 3) * 60, 110, 16), k % 2 ? '#7a5a40' : '#5e402c', { boil: .2 });
  horse(560, 640, 1, '#a8542a'); horse(900, 520, .8, '#2a1a14'); horse(1620, 700, .9, '#b8742a'); horse(2100, 560, 1, '#2a1a14');
  gnd('#4a3428'); for (let k = 0; k < 12; k++) shape(ell(-700 + k * 300, FLOOR - 20, 60, 24, 10), { fill: '#5e402c', lw: 4 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#8a6a4a', topS: '#6e5238', skin: '#c8946a', hairC: '#3a2416', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the painter
}
// ———— w2: the Middle Ages — a night street of half-timbered houses ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#1d2440', { boil: 0 }); for (let k = 0; k < 40; k++) fillOnly(ell(-800 + (k * 173) % 3300, -100 + (k * 97) % 500, 3, 3, 4), '#fff', { boil: 0 });
  for (let k = 0; k < 8; k++) { const x = -800 + k * 430, top = 260 + (k % 2) * 80; shape(rect(x, top, 400, FLOOR), { fill: '#c8b896', lw: 7 });
    for (let j = 0; j < 4; j++) stroke([[x + j * 133, top], [x + j * 133, FLOOR - 40]], 10, { line: '#5a3a24' }); stroke([[x, top + 320], [x + 400, top + 320]], 10, { line: '#5a3a24' }); stroke([[x, top], [x + 133, top + 320]], 8, { line: '#5a3a24' });
    shape([[x - 30, top + 10], [x + 200, top - 200], [x + 430, top + 10]], { fill: '#5a3a3a', lw: 7 }); shape(rr(x + 160, top + 420, 90, 120, 6), { fill: '#2a2438', lw: 4 }); }
  gnd('#4a4a5a'); for (let x = -800; x < X1; x += 90) stroke(ell(x, FLOOR + 20, 40, 14, 8), 3, { line: '#3a3a4a' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'medieval', hat: 'hood', hatC: '#3a2a4a', top: '#4a3a5a', topS: '#3a2a4a', skin: '#e7b48c', hairC: '#5a3a1e', beardC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the night watchman
}
// ———— w3: New York, 1899 — a night street of brick fronts, a shop window ————
export function w3(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#1a2034', { boil: 0 });
  for (let k = 0; k < 9; k++) { const x = -800 + k * 380; shape(rect(x, 120 + (k % 3) * 70, 360, FLOOR), { fill: k % 2 ? '#7a3a2a' : '#6a3428', lw: 7 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) shape(rr(x + 50 + c * 160, 220 + (k % 3) * 70 + r * 190, 100, 130, 6), { fill: (k + r + c) % 5 ? '#2a2438' : '#c8a04a', lw: 4 }); }
  gnd('#4a4a54'); stroke([[X0, FLOOR + 60], [X1, FLOOR + 60]], 6, { line: '#3a3a44' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: 'fedora', hatC: '#1a2040', top: '#2a3a6a', topS: '#1e2c56', vest: '#c9a44a', skin: '#f2c9a0', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the policeman
}
// ———— w4: today — a deep cave: cold rock, stalactites, a rope ————
export function w4(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#38424e', { boil: 0 });
  for (let k = 0; k < 16; k++) fillOnly(ell(-800 + (k * 251) % 3300, 200 + (k * 151) % 900, 180, 120, 16), k % 2 ? '#424e5a' : '#303a46', { boil: .2 });
  for (let k = 0; k < 14; k++) shape([[-800 + k * 250, 60], [-740 + k * 250, 60], [-770 + k * 250, 200 + (k % 3) * 80]], { fill: '#5a6672', lw: 5 });
  stroke([[2200, -400], [2180, FLOOR - 60]], 8, { line: '#e8452f' });
  gnd('#2e3640'); for (let k = 0; k < 10; k++) shape(ell(-700 + k * 360, FLOOR - 10, 80, 26, 10), { fill: '#424e5a', lw: 4 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'modern', hat: 'cloche', hatC: '#e8c020', top: '#c8642a', topS: '#a8542a', skin: '#b8784a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .8 });   // the caver
}
// ———— the insert: an old bulb against a LED ————
export function ledIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  text('VIEILLE AMPOULE', 280, 380, { font: '400 36px Bungee', fill: '#2a2430', outlineW: 0 }); text('LED', 800, 380, { font: '400 52px Bungee', fill: '#2f6a8a', outlineW: 0 });
  shape(ell(280, 700, 150, 170, 20), { fill: '#fff4a0', lw: 7 }); stroke([[240, 780], [250, 680], [270, 720], [290, 680], [310, 720], [320, 780]], 6, { line: '#c8642a' }); shape(rr(200, 860, 160, 90, 12), { fill: '#b8bcc4', lw: 6 });
  for (let k = 0; k < 3; k++) stroke([[170 + k * 110, 500 - 20 * Sn(t * 6 + k)], [190 + k * 110, 440], [170 + k * 110, 380 + 20 * Sn(t * 6 + k)]].map(([x, y]) => [x, y + 60]), 6, { line: 'rgba(232,69,47,.6)' });
  shape(rr(720, 600, 160, 200, 30), { fill: '#f4fbff', lw: 7 }); for (let k = 0; k < 3; k++) fillOnly(ell(760 + k * 40, 690, 12, 12, 6), '#ffe680', { boil: 0 }); shape(rr(720, 800, 160, 140, 12), { fill: '#b8bcc4', lw: 6 });
  const a = ss(clamp((u - .3) / .15)), b = ss(clamp((u - .6) / .15));
  if (a) { push(); translate(540, 1080); scale(back(a, 2.4)); text('4 FOIS MOINS D’ÉNERGIE', 0, 0, { font: '400 46px Bungee', fill: '#3fa06a', outlineW: 10 }); pop(); }
  if (b) { push(); translate(540, 1180); scale(back(b, 2.4)); text('ET ELLE DURE DES ANNÉES !', 0, 0, { font: '400 46px Bungee', fill: '#c8642a', outlineW: 10 }); pop(); }
}
export function titleProp(t) { led(-40, 170, -.2, 0); }
export function stars(x, y, n, k = 1) { for (let j = 0; j < 5; j++) { push(); translate(x + (j - 2) * 46, y); scale(j < n ? back(clamp(k * 5 - j * .6), 2.4) : 1); shape([[0, -20], [6, -6], [20, -6], [9, 4], [13, 19], [0, 10], [-13, 19], [-9, 4], [-20, -6], [-6, -6]], { fill: j < n ? '#ffd23a' : 'rgba(255,255,255,.25)', lw: j < n ? 4 : 2, boil: 0 }); pop(); } }
