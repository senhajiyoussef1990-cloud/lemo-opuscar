// scenes.js — « L'histoire de la radio » (formule TÉMOIN) : la radio de Malik ne fait plus que « crrr » ; Papy l'emmène
// interroger ceux qui ont fait la radio : Heinrich Hertz (1887, les ondes), Guglielmo Marconi (1901, trois bips à travers
// l'Atlantique), un opérateur radio en mer (Noël 1906, le premier violon), un père de famille (1925, le poste de TSF).
// Un événement par époque (l'étincelle qui fait friser Malik, le cerf-volant qui le soulève, le bateau qui tangue, le haut-parleur),
// un gag récurrent : Papy chante, et chaque témoin lui dit « chut ».
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.8, crr: 1, roll: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
const zig = (x0, y0, x1, y1, t, n = 7, amp = 18, w = 6, c = '#bfe8ff') => { const pts = []; for (let k = 0; k <= n; k++) { const f = k / n, j = k && k < n ? (hash(k + Math.floor(t * 20) * 13) - .5) * 2 * amp : 0; pts.push([lerp(x0, x1, f) + j * .4, lerp(y0, y1, f) + j]); } stroke(pts, w + 6, { line: 'rgba(120,200,255,.35)' }); stroke(pts, w, { line: c }); };
export { zig };
export function notes(x, y, t, n = 4, s = 1, c = '#2a2430') {   // music notes floating up from (x, y)
  for (let k = 0; k < n; k++) { const ph = (t * .7 + k / n) % 1, xx = x + Math.sin(ph * 6 + k) * 50 + (k - n / 2) * 30, yy = y - ph * 260 * s;
    push(); translate(xx, yy); scale(s * (.6 + .4 * Math.sin(ph * Math.PI))); rotate(-.2);
    fillOnly(ell(0, 0, 16, 12, 10), c, { boil: .1 }); stroke([[14, 0], [14, -50]], 5, { line: c }); if (k % 2) stroke([[14, -50], [34, -36]], 5, { line: c }); pop(); } }
export function radio(x, y, s = 1, t = 0, { on = 0 } = {}) {   // Malik's little radio: a box, a speaker grille, a dial, an antenna
  push(); translate(x, y); scale(s);
  stroke([[60, -150], [130, -330]], 5, { line: '#8a8f98' }); fillOnly(ell(130, -330, 8, 8, 6), '#8a8f98', { boil: .1 });
  shape(rr(-130, -160, 260, 160, 22), { fill: '#e0533a', lw: 7, shade: () => fillOnly(rr(-130, -160, 260, 30, 22), 'rgba(255,255,255,.2)', { boil: .1 }) });
  shape(ell(-50, -80, 50, 50, 20), { fill: '#3a3340', lw: 5, shade: () => { for (let k = -2; k <= 2; k++) stroke([[-90, -80 + k * 16], [-10, -80 + k * 16]], 3, { line: '#6a6370' }); } });
  shape(rr(20, -120, 90, 40, 8), { fill: '#fff6dc', lw: 4 }); stroke([[40 + 30 * Math.sin(t * .5), -116], [40 + 30 * Math.sin(t * .5), -84]], 3, { line: '#c22f3a' });
  shape(ell(65, -40, 18, 18, 10), { fill: '#f4ecd8', lw: 4 });
  pop(); }
export function crr(x, y, t, a = 1) {   // static: little zigzags and « crrr »
  if (a <= 0) return; for (let k = 0; k < 3; k++) { const ph = (t * 1.3 + k / 3) % 1; zig(x - 60 + k * 50, y - ph * 120, x - 30 + k * 50, y - 40 - ph * 120, t + k, 3, 10, 4, `rgba(80,80,90,${a * (1 - ph)})`); } }
export function sparkGap(x, y, s = 1, t = 0, on = 0) {   // Hertz's apparatus: a coil box, two brass rods with balls, a spark between them
  push(); translate(x, y); scale(s);
  shape(rr(-110, -120, 220, 120, 10), { fill: '#6e4426', lw: 6 }); for (let k = 0; k < 8; k++) stroke([[-80 + k * 22, -110], [-80 + k * 22, -10]], 4, { line: '#c9863a' });
  for (const d of [-1, 1]) { stroke([[d * 40, -120], [d * 40, -200], [d * 22, -200]], 7, { line: '#c9a44a' }); shape(ell(d * 16, -200, 12, 12, 8), { fill: '#e8c860', lw: 4 }); }
  if (on) zig(-6, -200, 6, -200, t, 2, 10, 5, '#fff');
  pop(); }
export function ring(x, y, s = 1, t = 0, on = 0) {   // the receiver: a wire ring on a stand, with a tiny gap
  push(); translate(x, y); scale(s); stroke([[0, 0], [0, -160]], 6, { line: '#6e4426' }); shape(rr(-60, -10, 120, 20, 6), { fill: '#6e4426', lw: 5 });
  stroke(arc(0, -260, 100, 100, .2, TAU - .2, 30), 7, { line: '#c9a44a' }); if (on) zig(98, -240, 98, -280, t, 2, 6, 5, '#fff'); pop(); }
export function kite(x, y, s = 1, t = 0) {   // Marconi's kite, lifting the aerial wire
  push(); translate(x, y); scale(s); rotate(.12 * Math.sin(t * 2));
  shape([[0, -110], [80, 0], [0, 130], [-80, 0]], { fill: '#f4ecd8', lw: 6, shade: () => { stroke([[0, -110], [0, 130]], 4, { line: '#8a6a44' }); stroke([[-80, 0], [80, 0]], 4, { line: '#8a6a44' }); } });
  stroke(spline([[0, 130], [20, 200], [-20, 260], [10, 320]]), 3, { line: '#8a6a44' }); for (const k of [0, 1, 2]) shape([[0 + k * 4, 180 + k * 50], [-20, 170 + k * 50], [-20, 194 + k * 50]], { fill: '#c22f3a', lw: 3 });
  pop(); }
export function headset(x, y, s = 1, { on = 0, t = 0 } = {}) {   // big headphones
  push(); translate(x, y); scale(s); stroke(arc(0, 0, 90, 90, Math.PI, TAU, 20), 10, { line: '#3a3340' });
  for (const d of [-1, 1]) shape(ell(d * 90, 10, 34, 46, 16), { fill: '#3a3340', lw: 5, shade: () => fillOnly(ell(d * 90, 10, 20, 30, 12), '#6a6370', { boil: .1 }) });
  pop(); if (on) notes(x, y - 40, t, 4, s); }
export function tsf(x, y, s = 1, t = 0, { on = 0 } = {}) {   // the 1920s wireless: a wooden cabinet with dials, a big horn loudspeaker on top
  push(); translate(x, y); scale(s);
  shape(rr(-170, -200, 340, 200, 12), { fill: '#8a5a34', lw: 7, shade: () => fillOnly(rect(-170, -200, 340, 24), 'rgba(255,255,255,.15)', { boil: .1 }) });
  for (const dx of [-90, 0, 90]) { shape(ell(dx, -110, 30, 30, 14), { fill: '#2a2430', lw: 5 }); stroke([[dx, -110], [dx + 18, -128]], 4, { line: '#e8c860' }); }
  for (const dx of [-120, 120]) { shape(rr(dx - 16, -300, 32, 100, 8), { fill: '#d8d0c0', lw: 4 }); fillOnly(ell(dx, -270, 10, 16, 8), on ? '#ffcf6a' : '#a8a098', { boil: .1 }); }   // the valves
  stroke([[0, -200], [0, -300], [30, -360]], 9, { line: '#3a3340' });
  const b = on ? 1 + .04 * Math.sin(t * 20) : 1; push(); translate(30, -360); rotate(-.5); scale(b); shape([[0, -14], [150, -90], [170, 90], [0, 14]], { fill: '#c9a44a', lw: 6, shade: () => fillOnly(ell(160, 0, 16, 90, 16), '#7a5a1a', { boil: .1 }) }); pop();
  pop(); if (on) notes(x + 180 * s, y - 420 * s, t, 5, s); }
export function transistor(x, y, s = 1, t = 0, { on = 0 } = {}) {   // a pocket radio: small, round-cornered, a dial wheel
  push(); translate(x, y); scale(s);
  shape(rr(-80, -130, 160, 130, 24), { fill: '#3fb6a8', lw: 6 });
  shape(rr(-60, -110, 70, 90, 10), { fill: '#f4ecd8', lw: 4, shade: () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) fillOnly(ell(-42 + c * 18, -96 + r * 20, 5, 5, 6), '#8a8f98', { boil: 0 }); } });
  shape(ell(44, -66, 22, 22, 12), { fill: '#e8c860', lw: 4 }); stroke([[44, -66], [44 + 16 * Math.cos(t), -66 + 16 * Math.sin(t)]], 3, { line: '#7a5a1a' });
  pop(); if (on) notes(x, y - 140 * s, t, 3, s); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); radio(570, 1196, .7, t, { on: ACT.crr === 2 }); if (ACT.crr === 1) crr(540, 1050, t); }
// ———— the hook: Christmas night 1906, at sea — a ship's light on the dark water; the antenna; out of the earphones… notes ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1d2a4a', { boil: 0 });
  for (let k = 0; k < 30; k++) fillOnly(ell(hash(k) * 1080, hash(k + 50) * 900, 3, 3, 4), '#fff6dc', { boil: 0 });
  fillOnly(rect(-200, 1300, 1600, 800), '#2a3a6a', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100 + k * 160, 1360 + (k % 2) * 40], [-20 + k * 160, 1360 + (k % 2) * 40]], 4, { line: '#5a6a9a' });
  push(); translate(540, 1300 + 10 * Math.sin(t * 1.5)); rotate(.03 * Math.sin(t * 1.2));
  shape([[-380, -100], [380, -100], [300, 40], [-300, 40]], { fill: '#3a3340', lw: 7 }); shape(rr(-120, -260, 240, 160, 10), { fill: '#e8e0d0', lw: 6 });
  for (const dx of [-60, 60]) shape(rr(dx - 30, -220, 60, 50, 6), { fill: '#ffd86a', lw: 4 });
  stroke([[-260, -100], [-260, -560]], 7, { line: '#3a3340' }); stroke([[260, -100], [260, -560]], 7, { line: '#3a3340' }); stroke([[-260, -540], [260, -540]], 4, { line: '#8a8f98' }); stroke([[0, -540], [0, -260]], 4, { line: '#8a8f98' });
  pop();
  if (u > .45) notes(540, 1000, t, 6, 1.4, '#ffe24a');
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('NOËL 1906, EN MER…', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  if (u > .45) text('UNE VOIX DANS LE CASQUE !', 0, 104, { font: '400 52px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Karlsruhe, 1887 — Hertz's lab: dark green wall, a blackboard of waves, the spark apparatus, the ring across the room ————
export function w1(t) {
  wall('#4f7a64', '#46705a', 180);
  shape(rr(-500, 300, 700, 420, 10), { fill: '#2f3a34', lw: 8, shade: () => { stroke(spline(Array.from({ length: 14 }, (_, k) => [-460 + k * 46, 520 + 70 * Math.sin(k * 1.1)])), 5, { line: '#e8e0d0' }); text('λ', 80, 400, { font: '400 60px Bungee', fill: '#e8e0d0' }); } });
  plank('#8a6a44', '#6e5034');
  box(1150, FLOOR - 240, 420, 40, '#6e4426', 6); for (const lx of [1170, 1530]) shape(rect(lx, FLOOR - 200, 20, 170), { fill: '#5a3a1e', lw: 5 });
  sparkGap(1360, FLOOR - 240, 1, t, ACT.spark ? 1 : 0);
  ring(2150, FLOOR - 40, 1, t, ACT.spark ? 1 : 0);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#2a2430', topS: '#1d1820', vest: '#6a6370', skin: '#f2c9a0', hairC: '#2a1e14', face: -1, arms: ACT.wa, mo: mo(), sm: .4 });   // Hertz
}
// ———— w2: Signal Hill, Newfoundland, 1901 — a grey windy cliff, a stone hut, the kite up in the sky on its wire ————
export function w2(t, { kiteOn = 1 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#a8b8c8', { boil: 0 });
  for (let k = 0; k < 4; k++) fillOnly(ell(-500 + k * 900 + 40 * Math.sin(t * .3 + k), 200 + (k % 2) * 140, 260, 70, 20), '#d8e0e8', { boil: .2 });
  fillOnly(rect(X0, 900, X1 - X0, 300), '#4a6a8a', { boil: 0 });
  gnd('#7a8a5a');
  shape(rr(-500, FLOOR - 460, 560, 420, 10), { fill: '#a8a098', lw: 7, shade: () => { for (let r = 0; r < 4; r++) stroke([[-500, FLOOR - 360 + r * 100], [60, FLOOR - 360 + r * 100]], 3, { line: '#888078' }); } });
  shape(rr(-300, FLOOR - 300, 140, 260, 6), { fill: '#5a3a1e', lw: 6 });
  if (kiteOn) { const kx = 1900 + 40 * Math.sin(t * .8), ky = 250 + 30 * Math.sin(t * 1.1); stroke(spline([[60, FLOOR - 400], [900, 600], [kx, ky + 130]]), 3, { line: '#3a3340' }); kite(kx, ky, 1, t); }
  box(-120, FLOOR - 180, 160, 100, '#6e4426', 6);
  if (!VIEW.ins) { figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', vest: '#a8a098', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .4 });   // Marconi
    if (ACT.wa > -1) headset(WIT_X - 6, FLOOR - 640, .55); }
}
// ———— w3: a ship's radio cabin, Christmas 1906 — porthole on the night sea, the key and the receiver, everything rocking ————
export function w3(t) {
  const r = .025 * Math.sin(t * 1.4) * (1 + ACT.roll * 2); push(); translate(800, 1000); rotate(r); translate(-800, -1000);
  wall('#6e5034', '#5a4028', 140);
  shape(ell(200, 560, 160, 160, 30), { fill: '#1d2a4a', lw: 12, shade: () => { fillOnly(rect(40, 600 + 40 * Math.sin(t * 1.4), 320, 200), '#2a3a6a', { boil: .2 }); fillOnly(ell(250, 480, 8, 8, 6), '#fff6dc', { boil: 0 }); } });
  plank('#8a6a44', '#6e5034');
  box(1300, FLOOR - 300, 600, 40, '#5a3a1e', 6); for (const lx of [1320, 1860]) shape(rect(lx, FLOOR - 260, 20, 230), { fill: '#4a2e18', lw: 5 });
  shape(rr(1400, FLOOR - 460, 260, 160, 10), { fill: '#3a3340', lw: 6, shade: () => { for (const dx of [1450, 1530, 1610]) shape(ell(dx, FLOOR - 390, 22, 22, 12), { fill: '#c9a44a', lw: 4 }); } });
  shape(rr(1720, FLOOR - 330, 110, 30, 6), { fill: '#c9a44a', lw: 4 });   // the Morse key
  if (!VIEW.ins) { figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#2a3a6a', topS: '#1d2a4a', vest: '#e8e0d0', skin: '#e8b890', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the operator
    headset(WIT_X - 6, FLOOR - 640, .55, { on: ACT.music, t }); }
  pop();
}
export function earIns(t, u) {   // insert: the earphone, close — bip bip… then a violin and notes pour out
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a3a6a', { boil: 0 });
  const k = u > .4;
  push(); translate(540, 900); scale(2.6); headset(0, 0, 1); pop();
  if (!k) { for (let j = 0; j < 3; j++) if ((u * 10 + j) % 2 < 1) text('BIP', 300 + j * 240, 600, { font: '400 70px Bungee', fill: '#bfe8ff', outlineW: 10 }); }
  else { notes(540, 1100, t, 8, 2, '#ffe24a'); push(); translate(820, 640); rotate(.5); shape(spline([[-60, -150], [60, -150], [80, -40], [40, 0], [80, 60], [60, 150], [-60, 150], [-80, 60], [-40, 0], [-80, -40]]), { fill: '#a8541e', lw: 6 }); stroke([[0, -260], [0, 150]], 5, { line: '#2a1e14' }); pop(); }
  text(k ? 'UN VIOLON !' : 'D’HABITUDE : DES BIPS', 540, 420, { font: `400 ${k ? 76 : 56}px Bungee`, fill: '#fff', outlineW: 12 });
}
// ———— w4: France, 1925 — a family parlour: patterned wallpaper, a lamp, armchairs, the TSF set on a dresser ————
export function w4(t) {
  wall('#e8c8a0'); for (let x = -800; x < X1; x += 140) for (let y = -1000; y < FLOOR - 200; y += 160) fillOnly(ell(x + (y / 160 % 2) * 70, y, 14, 22, 8), '#d8a878', { boil: .1 });
  plank('#8a5a34', '#6e4426');
  shape(rr(1100, FLOOR - 330, 420, 290, 12), { fill: '#6e4426', lw: 7 }); stroke([[1110, FLOOR - 200], [1510, FLOOR - 200]], 4, { line: '#4a2e18' });
  tsf(1310, FLOOR - 330, .9, t, { on: ACT.tsfOn });
  shape(rr(-300, FLOOR - 340, 380, 300, 60), { fill: '#a83a3a', lw: 7 }); shape(rr(-340, FLOOR - 220, 460, 180, 40), { fill: '#c24a4a', lw: 7 });
  if (!VIEW.ins) { figure(-100, FLOOR - 150, .8, t, { era: 'georgian', hat: null, top: '#3f5bd6', topS: '#2f4ab0', skin: '#f2c9a0', hairC: '#8a5a2a', face: 1, arms: -.4, sm: .5 });   // the mother, in the armchair
    figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#6a5a4a', topS: '#4a3e32', vest: '#e8e0d0', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 }); }   // the father
}
export function tsfIns(t, u) { }
export function transIns(t, u) {   // insert: the pocket transistor radio, 1954 — it fits in a hand
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  push(); translate(540, 1200); scale(3.2); transistor(0, 0, 1, t); pop();
  if (u > .3) notes(880, 1000, t, 4, 1.2, '#3fb6a8');
  text('1954 : LE TRANSISTOR', 540, 420, { font: '400 64px Bungee', fill: '#2a2430', outlineW: 0 });
  text('ÇA TIENT DANS LA POCHE !', 540, 520, { font: '400 44px Bungee', fill: '#3fb6a8', outlineW: 0 });
}
export function titleProp(t) { radio(0, 60, .5, t); }
