// scenes.js — « L'histoire du savon » (formule COURSE-POURSUITE) : le savon glisse des mains de Malik et file dans le livre ;
// Papy et Malik le poursuivent à Babylone (la graisse et la cendre), en Gaule (Pline et les cheveux roux), à Alep (l'huile
// d'olive et le laurier, les tours de savons qui sèchent), à Marseille en 1688 (la loi de l'huile d'olive). À chaque époque
// quelqu'un glisse dessus ; et à chaque époque, le savon a rétréci.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, gaul: 0, tower: 0, caught: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
// THE soap: a rounded pink bar; size shrinks era by era; bubbles trail behind it when it slides
export function soap(x, y, s = 1, a = 0, { t = 0, bubbles = 0, col = '#f7a8c0' } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-90, -46, 180, 92, 40), { fill: col, lw: 6, shade: () => { fillOnly(rr(-70, -36, 90, 22, 11), 'rgba(255,255,255,.55)', { boil: .1 }); fillOnly(rr(-90, 20, 180, 26, 13), 'rgba(160,40,80,.18)', { boil: .1 }); } });
  pop();
  if (bubbles) for (let k = 0; k < 5; k++) { const ph = (t * 1.3 + k / 5) % 1; push(); translate(x - 60 * s - ph * 160 * s, y - 30 * s - ph * 120 * s + Math.sin(t * 5 + k) * 10); const r = (10 + 10 * hash(k)) * s * (1 - ph * .5); shape(ell(0, 0, r, r, 10), { fill: 'rgba(220,240,255,.45)', lw: 3, line: 'rgba(120,160,200,.9)' }); pop(); }
}
export function cauldron(x, y, s = 1, t = 0, { fire = 1, col = '#e8dcb0' } = {}) {
  push(); translate(x, y); scale(s);
  if (fire) for (let k = 0; k < 5; k++) { const f = .8 + .3 * Math.sin(t * 11 + k * 2); fillOnly(ell(-80 + k * 40, -30, 26, 60 * f, 12), k % 2 ? '#ffcf3a' : '#ff7a3a', { boil: .4 }); }
  shape(spline([[-170, -230], [-180, -120], [-120, -20], [120, -20], [180, -120], [170, -230]]), { fill: '#3a3340', lw: 7 });
  shape(ell(0, -230, 172, 34, 20), { fill: col, lw: 6 });
  for (let k = 0; k < 3; k++) { const ph = (t * .7 + k / 3) % 1; fillOnly(ell(-60 + k * 60, -260 - ph * 160, 30 + ph * 30, 20 + ph * 16, 12), `rgba(255,255,255,${.4 * (1 - ph)})`, { boil: .3 }); }
  pop();
}
// soap bars in a dry-stack tower (Aleppo), tilt in radians; fall 0–1 scatters them
export function soapTower(x, y, t, { tilt = 0, fall = 0, rows = 9 } = {}) {
  for (let r = 0; r < rows; r++) for (let k = 0; k < 3; k++) {
    const bx = (k - 1) * 84, by = -40 - r * 74, h = hash(r * 3 + k);
    const fx = fall * (300 + 900 * h) * (k - 1 + (h - .5)), fy = fall * (FLOOR > 0 ? -by * .98 : 0);
    push(); translate(x + bx + Math.sin(tilt) * -by + fx, y + by * Math.cos(tilt) + fy); rotate(tilt + fall * (h - .5) * 3);
    shape(rr(-38, -32, 76, 64, 8), { fill: r % 2 ? '#c9b46a' : '#b8a85a', lw: 4, shade: () => fillOnly(rr(-38, 14, 76, 18, 8), 'rgba(70,90,30,.35)', { boil: .1 }) });
    pop(); }
}
export function bubbleCloud(x, y, s = 1, t = 0) { for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + t * .5, r = 70 * s * (.6 + .4 * hash(k)); push(); translate(x + Math.cos(a) * r, y + Math.sin(a) * r * .7); const rr_ = (18 + 18 * hash(k + 4)) * s; shape(ell(0, 0, rr_, rr_, 10), { fill: 'rgba(220,240,255,.6)', lw: 3, line: 'rgba(120,160,200,.9)' }); pop(); } }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a clay tablet in cuneiform: the oldest soap recipes ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a4a3a', { boil: 0 });
  push(); translate(540, 980); rotate(-.04); scale(lerp(.9, 1.05, ss(u)));
  shape(rr(-260, -330, 520, 660, 40), { fill: '#c98e5a', lw: 8 });
  for (let r = 0; r < 8; r++) for (let j = 0; j < 6; j++) { const k = clamp(u * 1.6 - (r * 6 + j) / 48); if (k > 0) shape([[-190 + j * 70, -270 + r * 74], [-160 + j * 70, -258 + r * 74], [-190 + j * 70, -246 + r * 74]], { fill: '#8a5a34', lw: 2 }); }
  pop();
  if (u > .55) soap(540, 1420, 1, -.1, { t, bubbles: 1 });
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('BABYLONE, IL Y A 4 000 ANS :', 0, 0, { font: '400 52px Bungee', fill: '#fff', outlineW: 14 });
  text('UNE RECETTE DE SAVON !', 0, 96, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Babylon, 4 000 years ago — mud-brick walls, a ziggurat beyond, a fat-and-ash cauldron on the fire ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#f0c88a', { boil: 0 });
  for (let k = 0; k < 4; k++) shape(rect(1500 - 400 + k * 110, 740 - k * 120, 800 - k * 220, 120), { fill: '#c99a5a', lw: 6 });
  shape(rect(X0, 860, X1 - X0, FLOOR - 900), { fill: '#d8a868', lw: 6, shade: () => { for (let r = 0; r < 5; r++) for (let k = 0; k < 30; k++) stroke(rect(-900 + k * 120 + (r % 2) * 60, 860 + r * 96, 120, 96), 2, { line: '#b88848' }); } });
  gnd('#e0bc84');
  cauldron(1250, FLOOR - 40, 1, t);
  shape(spline([[1500, FLOOR - 40], [1520, FLOOR - 140], [1640, FLOOR - 150], [1660, FLOOR - 40]]), { fill: '#8a8f98', lw: 6 });   // a basket of ash
}
export function babyIns(t, u) {   // insert: fat + ash → boiled → a lump of soap
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e0bc84', { boil: 0 });
  const k1 = ss(clamp(u / .35)), k2 = ss(clamp((u - .5) / .3));
  if (k2 < 1) { shape(ell(lerp(260, 480, k1), 900, 110, 80, 20), { fill: '#f4ecc8', lw: 6 }); shape(ell(lerp(820, 600, k1), 900, 110, 80, 20), { fill: '#8a8f98', lw: 6 }); }
  text(k2 > 0 ? 'ÇA BOUT… = DU SAVON !' : 'GRAISSE + CENDRE', 540, 440, { font: '400 58px Bungee', fill: '#2a2430', outlineW: 0 });
  if (k2 > 0) { cauldron(540, 1300, 1.3, t); soap(540, lerp(1300, 1000, k2), 1, 0, { t, col: '#e8dcb0' }); }
}

// ———— w2: Gaul, 2 000 years ago — a forest edge, a round thatched hut, a fence; a Gaul with a red moustache ————
export function gaul(x, y, t, { slip = 0, face = -1 } = {}) {   // the Gaul (slip 0–1: feet out, flat on his back)
  push(); translate(x, y); rotate(-slip * 1.45 * face); translate(-x, -y);
  figure(x, y - 30, .85, t, { era: 'antique', hat: null, top: '#2f8a4a', topS: '#226a3a', belt: '#c9a44a', skin: '#f2c9a0', hairC: '#d8642a', face, arms: slip > 0 ? -2.6 : -.8, mo: mo(), sm: slip > 0 ? -.6 : .5 });
  const hx = x + face * 8, hy = y - 30 - 300 * .85;
  stroke(spline([[hx - 60, hy], [hx - 20, hy - 14], [hx, hy - 6], [hx + 20, hy - 14], [hx + 60, hy]]), 14, { line: '#d8642a' });   // the red moustache
  pop();
}
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f0', { boil: 0 });
  for (let k = 0; k < 10; k++) shape(ell(-800 + k * 360, 700 + (k % 3) * 40, 220, 300, 30), { fill: k % 2 ? '#3f7f4a' : '#2f6a3a', lw: 6 });
  gnd('#8fbf6a');
  push(); translate(300, FLOOR - 40); shape(rect(-300, -380, 600, 380), { fill: '#c8a878', lw: 7 }); shape([[-360, -360], [0, -720], [360, -360]], { fill: '#d8b84a', lw: 7, shade: () => { for (let k = 0; k < 8; k++) stroke([[-300 + k * 80, -380], [-20 + k * 10, -700]], 3, { line: '#b8983a' }); } }); shape(rr(-70, -240, 140, 240, 50), { fill: '#5a3a24', lw: 6 }); pop();
  for (let k = 0; k < 8; k++) stroke([[900 + k * 120, FLOOR - 40], [900 + k * 120, FLOOR - 200]], 10, { line: '#8a5a34' }); stroke([[880, FLOOR - 170], [1780, FLOOR - 170]], 8, { line: '#8a5a34' });
  if (!VIEW.ins) gaul(WIT_X, FLOOR, t, { slip: ACT.gaul || 0 });
}

// ———— w3: Aleppo, Middle Ages — a soap khan: arches, a vat of olive oil, towers of soap bars drying ————
export function w3(t) {
  wall('#e8d8b8'); for (let k = 0; k < 5; k++) shape(arc(-600 + k * 600, 760, 220, 380, Math.PI, TAU, 20).concat([[-380 + k * 600, FLOOR - 40], [-820 + k * 600, FLOOR - 40]]), { fill: '#c8b090', lw: 6 });
  for (let k = 0; k < 18; k++) fillOnly(rect(-900 + k * 200, 160, 200, 40), (k % 2) ? '#c22f3a' : '#2a2430', { boil: 0 });
  plank('#c8a878', '#b08a5a');
  soapTower(400, FLOOR - 40, t, { rows: 7 }); soapTower(-300, FLOOR - 40, t, { rows: 8 });
  soapTower(1350, FLOOR - 40, t, { tilt: ACT.tower || 0, fall: ACT.fall || 0 });
  for (let k = 0; k < 3; k++) { push(); translate(2050 + k * 120, FLOOR - 300 + k * 40); for (let j = 0; j < 5; j++) shape(ell(j * 30 - 60, 0, 20, 40, 10, .5 + j * .3), { fill: '#4f8a3a', lw: 3 }); pop(); }   // laurel
}
export function alepIns(t, u) {   // insert: olive oil + laurel → cut into bars, stacked in towers to dry for months
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8d8b8', { boil: 0 });
  const k = ss(clamp((u - .4) / .4));
  if (k < 1) { push(); translate(0, -k * 700); shape(spline([[260, 1100], [240, 850], [330, 760], [420, 850], [400, 1100]]), { fill: '#9ab04a', lw: 6 }); for (let j = 0; j < 6; j++) shape(ell(700 + (j % 3) * 60, 860 + Math.floor(j / 3) * 90, 24, 50, 10, .4 + j), { fill: '#4f8a3a', lw: 4 }); text('HUILE D’OLIVE + LAURIER', 540, 440 + k * 700, { font: '400 50px Bungee', fill: '#2a2430', outlineW: 0 }); pop(); }
  if (k > 0) { push(); translate(0, (1 - k) * 900); soapTower(540, 1400 - 120, t, { rows: 10 }); text('ÇA SÈCHE DES MOIS…', 540, 440, { font: '400 56px Bungee', fill: '#2a2430', outlineW: 0 }); pop(); }
}

// ———— w4: Marseille, 1688 — a soap works on the harbour: boats through the arch, a huge cauldron, cubes of soap ————
export function w4(t) {
  wall('#e8dcc8', '#d8ccb4', 220);
  shape(rr(-700, 200, 900, 560, 10), { fill: '#7ac0f0', lw: 7, shade: () => { fillOnly(rect(-700, 560, 900, 200), '#3f8ab8', { boil: 0 }); for (let k = 0; k < 3; k++) { shape([[-620 + k * 280, 560], [-460 + k * 280, 560], [-490 + k * 280, 610], [-590 + k * 280, 610]], { fill: '#8a5a34', lw: 4 }); stroke([[-540 + k * 280, 560], [-540 + k * 280, 330]], 4); shape([[-536 + k * 280, 340], [-440 + k * 280, 520], [-536 + k * 280, 520]], { fill: '#fbfaf6', lw: 4 }); } } });
  plank('#a87a4a', '#8a5a34');
  cauldron(1050, FLOOR - 40, 1.4, t, { col: '#e0d8a0' });
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) shape(rr(1300 + k * 90 + r * 45, FLOOR - 120 - r * 80, 84, 80, 6), { fill: '#e0d090', lw: 4 });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'georgian', hat: null, wig: null, top: '#f4f1ea', topS: '#d8d0c0', vest: '#2f6a8a', skin: '#e0a070', hairC: '#2a1d14', face: -1, arms: ACT.caught ? -1.6 : -.8, mo: mo(), sm: .6 });   // the soap-maker
}
export function marseilleIns(t, u) {   // insert: the law of 1688 — olive oil only — a cube of soap
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8dcc8', { boil: 0 });
  const k = ss(clamp(u / .5));
  push(); translate(540, 1000); scale(lerp(.6, 1, k)); shape(rr(-200, -200, 400, 400, 20), { fill: '#e0d090', lw: 8, shade: () => fillOnly(rr(-200, 120, 400, 80, 20), 'rgba(120,100,20,.25)', { boil: .2 }) }); shape(spline([[-60, 60], [-80, -40], [0, -100], [80, -40], [60, 60], [0, 90], [-60, 60]]), { fill: '#7a9a3a', lw: 6 }); pop();
  text('1688 : SEULEMENT', 540, 440, { font: '400 60px Bungee', fill: '#2a2430', outlineW: 0 });
  text('DE L’HUILE D’OLIVE !', 540, 530, { font: '400 54px Bungee', fill: '#2f6a3a', outlineW: 0 });
}
export function titleProp(t) { soap(0, 0, .55, Math.sin(t * 2) * .3, { t }); }
