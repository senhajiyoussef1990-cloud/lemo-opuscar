// scenes.js — « L'histoire du papier » (formule TÉMOIN) : Malik n'a plus une feuille pour son avion en papier ; Papy l'emmène
// interroger ceux qui ont fabriqué le papier : un scribe égyptien (le papyrus), Cai Lun (Chine, 105), un papetier de Fabriano
// (vers 1280, le filigrane), Friedrich Keller (1844, la pâte de bois). Un événement par époque (l'avion raide qui tombe, l'avion
// dans le chapeau du garde, le vol jusqu'au bout de l'atelier, la guêpe), un gag récurrent (l'avion de Malik vole de plus en plus loin).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
export function plane(x, y, s = 1, a = 0, kind = 'paper') {   // a paper plane, nose to the right
  const C = { papyrus: ['#d8b870', '#b89850'], china: ['#f4ecd8', '#d8ccb0'], fabriano: ['#fbf6e8', '#e0d8c0'], wood: ['#f4f1ea', '#d8d0c0'], news: ['#e9e4d6', '#c8c0b0'], paper: ['#fbfaf6', '#d8d8e0'] }[kind];
  push(); translate(x, y); rotate(a); scale(s);
  shape([[120, 0], [-100, -60], [-60, 0]], { fill: C[0], lw: 5 }); shape([[120, 0], [-60, 0], [-100, 30]], { fill: C[1], lw: 5 });
  if (kind === 'papyrus') for (let k = 0; k < 4; k++) stroke([[-80 + k * 40, -40 + k * 8], [-60 + k * 40, 10]], 2, { line: '#a88840' });
  if (kind === 'news') for (let k = 0; k < 3; k++) stroke([[-60 + k * 10, -30 + k * 10], [60 - k * 10, -8 + k * 4]], 3, { line: '#8a8478' });
  pop();
}
export function sheet(x, y, s = 1, a = 0, { col = '#fbf6e8', mark = 0, back = 0 } = {}) {   // a sheet of paper; with the watermark against the light
  push(); translate(x, y); rotate(a); scale(s);
  shape(rect(-120, -160, 240, 320), { fill: back ? '#fff6c0' : col, lw: 5 });
  if (mark) { const al = back ? .6 : .12; stroke(spline([[-40, 40], [-50, -20], [0, -60], [50, -20], [40, 40], [0, 70]]), 6, { line: `rgba(160,130,60,${al})` }); stroke([[-20, -10], [20, -10]], 5, { line: `rgba(160,130,60,${al})` }); }
  pop();
}
export function wasp(x, y, t, s = 1) { push(); translate(x, y); scale(s); const f = Math.floor(t * 24) % 2; for (const k of [-1, 1]) shape(ell(k * 10, -18 - f * 4, 12, 20, 10, k * .5), { fill: 'rgba(220,240,255,.8)', lw: 3 }); shape(ell(0, 0, 26, 14, 14), { fill: '#ffcf3a', lw: 4, shade: () => { for (let k = 0; k < 3; k++) fillOnly(rect(-16 + k * 12, -14, 6, 28), '#2a2430', { boil: .1 }); } }); shape(ell(28, -2, 10, 10, 8), { fill: '#2a2430', lw: 3 }); stroke([[-26, 0], [-38, 4]], 4); pop(); }
export function nest(x, y, s = 1) { push(); translate(x, y); scale(s); stroke([[0, -200], [0, -120]], 6, { line: '#7a4a24' }); shape(ell(0, -40, 90, 110, 24), { fill: '#c8bca8', lw: 6, shade: () => { for (let k = 0; k < 6; k++) stroke(arc(0, -120 + k * 30, 80, 14, 0, Math.PI, 10), 3, { line: '#a89c88' }); fillOnly(ell(0, 50, 16, 14, 10), '#3a3340', { boil: .1 }); } }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: before paper — a stone, a clay tablet, a bone, each scratched with signs ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a4a3a', { boil: 0 });
  const k = i => ss(clamp((u - i * .2) / .2));
  push(); translate(540, 1050); scale(lerp(1, 1.06, u));
  if (k(0) > 0) { push(); translate(-280, 0); scale(k(0)); shape(spline([[-130, 120], [-150, -60], [-60, -150], [90, -130], [140, 20], [100, 130]]), { fill: '#a8a098', lw: 7 }); for (let j = 0; j < 4; j++) stroke([[-80 + j * 40, -60], [-60 + j * 40, 40]], 5, { line: '#6a6258' }); pop(); }
  if (k(1) > 0) { push(); translate(60, -40); scale(k(1)); shape(rr(-110, -150, 220, 300, 20), { fill: '#c98e5a', lw: 7 }); for (let r = 0; r < 5; r++) for (let j = 0; j < 4; j++) shape([[-80 + j * 50, -110 + r * 55], [-60 + j * 50, -100 + r * 55], [-80 + j * 50, -90 + r * 55]], { fill: '#8a5a34', lw: 2 }); pop(); }
  if (k(2) > 0) { push(); translate(330, 120); rotate(-.4); scale(k(2)); shape(spline([[-180, -20], [-200, -50], [-160, -40], [160, -30], [200, -50], [190, 0], [200, 40], [160, 20], [-160, 30], [-200, 40]]), { fill: '#f4ecd8', lw: 6 }); for (let j = 0; j < 5; j++) stroke([[-100 + j * 50, -16], [-90 + j * 50, 16]], 4, { line: '#8a7a5a' }); pop(); }
  pop();
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('AVANT LE PAPIER…', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('PIERRE, ARGILE, OS !', 0, 104, { font: '400 62px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Egypt, 5 000 years ago — the Nile bank: papyrus reeds, a scribe's mat, sheets drying in the sun ————
export function reeds(x, y, s = 1) { push(); translate(x, y); scale(s); for (let k = 0; k < 5; k++) { const a = (k - 2) * .12; stroke([[0, 0], [Math.sin(a) * 500, -500]], 8, { line: '#4f9a3a' }); for (let j = 0; j < 8; j++) { const b = j / 8 * Math.PI - Math.PI; stroke([[Math.sin(a) * 500, -500], [Math.sin(a) * 500 + Math.cos(b) * 60, -500 + Math.sin(b) * 60]], 4, { line: '#6ab84a' }); } } pop(); }
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(ell(2100, 150, 120, 120, 30), '#ffe680', { boil: .2 });
  fillOnly(rect(X0, 700, X1 - X0, 300), '#3f8ab8', { boil: 0 }); for (let k = 0; k < 6; k++) stroke([[-800 + k * 500, 800 + (k % 2) * 60], [-650 + k * 500, 800 + (k % 2) * 60]], 4, { line: '#bfe0f4' });
  for (const [x, s] of [[-600, 1], [-250, .8], [300, .9]]) reeds(x, 1000, s);
  gnd('#e0c088');
  for (let k = 0; k < 3; k++) sheet(1050 + k * 160, FLOOR - 160, .45, 0, { col: '#d8b870' });   // sheets drying
  shape(rr(1500, FLOOR - 70, 420, 40, 10), { fill: '#c9a46a', lw: 5 });   // the scribe's mat
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#d8d0c0', belt: '#2f6a8a', skin: '#a8714a', hairC: '#1d1820', face: -1, arms: -.8, mo: mo(), sm: .4 });
}
export function papyrusIns(t, u) {   // insert: the stem cut in strips; two layers crossed; pressed; dried
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e0c088', { boil: 0 });
  const k1 = ss(clamp(u / .25)), k2 = ss(clamp((u - .3) / .25)), k3 = ss(clamp((u - .6) / .3));
  for (let i = 0; i < 6; i++) shape(rr(300 + i * 80, lerp(500, 700, k1), 50, 500, 10), { fill: '#b8d080', lw: 4 });
  if (k2 > 0) for (let i = 0; i < 6; i++) shape(rr(280, 760 + i * 80 - (1 - k2) * 600, 520, 50, 10), { fill: 'rgba(200,220,140,.9)', lw: 4 });
  if (k3 > 0) { shape(rr(260, lerp(300, 560, k3), 560, 120, 12), { fill: '#8a8f98', lw: 6 }); fillOnly(ell(900, 300, 90, 90, 20), '#ffe680', { boil: .2 }); }
  text(k3 > 0 ? 'PRESSER, SÉCHER' : k2 > 0 ? 'CROISER' : 'DES LAMELLES', 540, 380, { font: '400 60px Bungee', fill: '#2a2430', outlineW: 0 });
}

// ———— w2: China, year 105 — a courtyard of the Han palace: red pillars, a vat of pulp, frames drying on a wall, a guard ————
export function w2(t, { guard = 1 } = {}) {
  wall('#f1d8a8'); fillOnly(rect(X0, -1200, X1 - X0, 500), '#2f6a4a', { boil: 0 });
  for (let k = 0; k < 5; k++) shape(rr(-700 + k * 640, -700, 70, FLOOR - 640 + 700, 8), { fill: '#b8302a', lw: 6 });
  for (let k = 0; k < 4; k++) shape(rr(-500 + k * 260, 400, 200, 260, 6), { fill: '#f4ecd8', lw: 5 });   // sheets drying on the wall
  gnd('#c8b898');
  push(); translate(1300, FLOOR - 40); shape([[-200, -220], [200, -220], [180, 0], [-180, 0]], { fill: '#8a5a34', lw: 7 }); fillOnly(ell(0, -220, 196, 30, 20), '#e8dcc0', { boil: .3 }); pop();
  if (guard && !VIEW.ins) figure(2250, FLOOR - 30, .8, t, { era: 'chinese', top: '#b8302a', topS: '#8a201a', skin: '#e0b088', hairC: '#1d1820', face: -1, arms: -.3, sm: .2 });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'chinese', hat: 'cone', hatC: '#2a2430', top: '#3f5bd6', topS: '#2f4ab0', skin: '#e0b088', hairC: '#1d1820', face: -1, arms: -.8, mo: mo(), sm: .4 });   // Cai Lun
}
export function vatIns(t, u) {   // insert: bark, rags, nets → into the water, pounded → the screen dips and comes up with a sheet
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2f6a4a', { boil: 0 });
  const k1 = ss(clamp(u / .3)), k2 = ss(clamp((u - .4) / .4));
  shape([[160, 900], [920, 900], [860, 1300], [220, 1300]], { fill: '#8a5a34', lw: 8 }); fillOnly(ell(540, 900, 376, 50, 30), '#e8dcc0', { boil: .3 });
  if (k1 < 1) { shape(rr(220, lerp(400, 860, k1), 140, 60, 20), { fill: '#a8703a', lw: 5 }); shape(rr(460, lerp(420, 860, k1), 160, 70, 20), { fill: '#c22f3a', lw: 5 }); for (let j = 0; j < 4; j++) stroke([[700 + j * 30, lerp(380, 840, k1)], [730 + j * 30, lerp(460, 900, k1)]], 4, { line: '#5a4a3a' }); }
  text(k2 > 0 ? 'UN TAMIS…' : 'ÉCORCE + CHIFFONS + FILETS', 540, 340, { font: `400 ${k2 > 0 ? 64 : 44}px Bungee`, fill: '#fff', outlineW: 10 });
  if (k2 > 0) { push(); translate(540, lerp(900, 640, k2)); shape(rect(-260, -30, 520, 60), { fill: '#6e4426', lw: 6 }); if (k2 > .6) fillOnly(rect(-240, -24, 480, 48), '#f4ecd8', { boil: .2 }); pop(); if (k2 > .8) text('= UNE FEUILLE !', 540, 540, { font: '400 56px Bungee', fill: '#ffe24a', outlineW: 12 }); }
}

// ———— w3: Fabriano, about 1280 — a paper mill: a water wheel through the window, hammers, a vat, sheets hung on lines ————
export function w3(t, { held = 1 } = {}) {
  wall('#d8c8a8', '#c8b898', 200);
  shape(rr(-600, 260, 600, 520, 10), { fill: '#9ad0f0', lw: 7, shade: () => { push(); translate(-300, 620); rotate(t * .8); for (let k = 0; k < 8; k++) { rotate(TAU / 8); shape(rr(-12, 0, 24, 200, 4), { fill: '#8a5a34', lw: 4 }); } pop(); } });
  for (let r = 0; r < 2; r++) { stroke([[200, 300 + r * 180], [1500, 300 + r * 180]], 3, { line: '#6e4426' }); for (let k = 0; k < 6; k++) sheet(280 + k * 220, 380 + r * 180, .4, .03 * Math.sin(t + k)); }
  plank('#a87a4a', '#8a5a34');
  push(); translate(1250, FLOOR - 40); shape([[-180, -200], [180, -200], [160, 0], [-160, 0]], { fill: '#6e4426', lw: 7 }); fillOnly(ell(0, -200, 176, 26, 20), '#e8e0d0', { boil: .3 }); pop();
  if (!VIEW.ins) { figure(WIT_X, FLOOR - 30, .8, t, { era: 'medieval', top: '#7a2a2a', topS: '#5a1e1e', hatC: '#2f6a8a', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: -1.5, mo: mo(), sm: .5 });   // the papermaker of Fabriano
    if (held) sheet(WIT_X - 120, FLOOR - 560, .55, -.05, { mark: 1, back: 1 }); }
}

// ———— w4: Saxony, 1844 — Keller's workshop: a grindstone turning, logs, a wasps' nest under the eaves ————
export function w4(t) {
  wall('#b8986a', '#a88858', 150);
  shape(rr(-500, 260, 500, 400, 10), { fill: '#bfe0a0', lw: 7, shade: () => { for (let k = 0; k < 3; k++) shape([[-450 + k * 160, 640], [-380 + k * 160, 380], [-310 + k * 160, 640]], { fill: '#2f6b4a', lw: 4 }); } });
  nest(400, 200, 1);
  plank('#8a6a44', '#6e5034');
  for (let k = 0; k < 4; k++) shape(rr(-600 + k * 40, FLOOR - 160 - k * 40, 380, 80, 40), { fill: '#a8703a', lw: 5, shade: () => fillOnly(ell(-220 + k * 40 + 380 - 40, FLOOR - 120 - k * 40, 30, 30, 12), '#e9c48a', { boil: .2 }) });
  push(); translate(1250, FLOOR - 260); rotate(t * 2); shape(ell(0, 0, 160, 160, 30), { fill: '#a8a098', lw: 7 }); for (let k = 0; k < 6; k++) { rotate(TAU / 6); stroke([[0, 0], [150, 0]], 3, { line: '#888078' }); } pop();
  box(1050, FLOOR - 120, 400, 80, '#6e4426', 6);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#4a4250', topS: '#3a3340', vest: '#8a5a34', skin: '#f2c9a0', hairC: '#8a6a4a', face: -1, arms: -.8, mo: mo(), sm: .5 });   // Keller
}
export function waspIns(t, u) {   // insert: the wasp chews wood… the nest is paper → Keller grinds wood into pulp
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe0a0', { boil: 0 });
  const k = ss(clamp((u - .45) / .3));
  if (k < 1) { push(); translate(0, -k * 600); nest(700, 1100, 2.6); shape(rr(80, 1000, 360, 60, 30), { fill: '#a8703a', lw: 6 }); wasp(300 + 30 * Math.sin(t * 6), 960, t, 2.2); text('UNE GUÊPE MÂCHE DU BOIS…', 540, 420, { font: '400 46px Bungee', fill: '#2a2430', outlineW: 0 }); pop(); }
  if (k > 0) { push(); translate(0, (1 - k) * 900); shape(ell(540, 950, 260, 260, 30), { fill: '#a8a098', lw: 8 }); shape(rr(200, 1240, 680, 120, 20), { fill: '#e8e0d0', lw: 6 }); text('BOIS RÂPÉ = PÂTE À PAPIER', 540, 560, { font: '400 46px Bungee', fill: '#2a2430', outlineW: 0 }); pop(); }
}
export function titleProp(t) { plane(0, 0, .4, Math.sin(t * 2) * .3); }
