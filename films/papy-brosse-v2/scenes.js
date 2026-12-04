// scenes.js — « L'histoire de la brosse à dents » (formule DÉFI) : la brosse de Malik est toute aplatie ; Papy lui lance quatre
// défis avec les « brosses » d'autrefois : la poudre égyptienne, le siwak d'Arabie, la brosse en poils de cochon (Chine, 1498),
// la brosse en os de William Addis (Angleterre, vers 1780). Gag récurrent : le dentier de Papy, qui s'échappe à chaque époque.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, camelDent: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };

// ———— the props ————
// Papy's false teeth: pink gums, white teeth; open 0–1 (they chatter)
export function denture(x, y, s = 1, a = 0, open = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  push(); translate(0, -open * 20); shape(spline([[-80, 0], [-70, -40], [0, -54], [70, -40], [80, 0], [0, -14], [-80, 0]]), { fill: '#f08aa0', lw: 5 }); for (let k = 0; k < 6; k++) shape(rr(-60 + k * 20, -10, 18, 22, 6), { fill: '#fbfaf6', lw: 3 }); pop();
  push(); translate(0, open * 20); shape(spline([[-80, 10], [-70, 50], [0, 64], [70, 50], [80, 10], [0, 24], [-80, 10]]), { fill: '#f08aa0', lw: 5 }); for (let k = 0; k < 6; k++) shape(rr(-60 + k * 20, 0, 18, 20, 6), { fill: '#fbfaf6', lw: 3 }); pop();
  pop();
}
export function toothbrush(x, y, s = 1, a = 0, { flat = 0, col = '#3fb6e8' } = {}) {   // a plain modern brush, no brand
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-170, -14, 300, 28, 14), { fill: col, lw: 5 });
  for (let k = 0; k < 6; k++) { const sp = flat ? (k - 2.5) * 10 : 0; stroke([[60 + k * 14, -14], [60 + k * 14 + sp, -50 + flat * 16]], 6, { line: '#fbfaf6' }); }
  pop();
}
export function siwak(x, y, s = 1, a = 0, fib = 0) {   // a chewed stick: its end frays into a little brush
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-160, -14, 280, 28, 12), { fill: '#a8703a', lw: 5, shade: () => stroke([[-150, 0], [110, 0]], 2, { line: '#8a5a2a' }) });
  if (fib > 0) for (let k = 0; k < 7; k++) stroke([[118, -10 + k * 3.3], [118 + 50 * fib, -10 + k * 3.3 + (k - 3) * 10 * fib]], 4, { line: '#e8c88a' });
  pop();
}
export function pigBrush(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(rr(-170, -14, 280, 28, 10), { fill: '#f1e3c2', lw: 5 }); for (let k = 0; k < 6; k++) stroke([[50 + k * 12, -14], [46 + k * 13, -54]], 5, { line: '#2a2430' }); pop(); }
export function boneBrush(x, y, s = 1, a = 0, k = 1) {   // Addis's brush: a bone, holes, tufts tied in (k = how finished)
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-180, -20], [-200, -34], [-170, -22], [120, -16], [140, -24], [146, 0], [140, 24], [120, 16], [-170, 22], [-200, 34], [-180, 20]]), { fill: '#f4ecd8', lw: 5 });
  for (let j = 0; j < 5; j++) { if (k > .2 + j * .1) fillOnly(ell(40 + j * 20, 0, 5, 5, 6), '#5a4a3a', { boil: 0 }); if (k > .7 + j * .06) stroke([[40 + j * 20, -4], [40 + j * 20, -46]], 6, { line: '#5a4a3a' }); }
  pop();
}
export function glass(x, y, s = 1, t = 0, { dent = 0, open = 0 } = {}) {   // a glass of water, the denture inside
  push(); translate(x, y); scale(s);
  if (dent) denture(0, -90, .7, 0, open);
  shape([[-70, -220], [70, -220], [56, 0], [-56, 0]], { fill: 'rgba(180,220,255,.35)', lw: 6, line: '#5a7a9a', shade: () => fillOnly(rect(-70, -170, 140, 170), 'rgba(120,180,240,.25)', { boil: .2 }) });
  for (let k = 0; k < 3; k++) { const ph = (t * .8 + k / 3) % 1; stroke(ell(-20 + k * 20, -40 - ph * 120, 6, 6, 6), 2, { line: 'rgba(255,255,255,.8)' }); }
  pop();
}
export function camel(x, y, s = 1, t = 0, { dent = 0, face = -1 } = {}) {
  push(); translate(x, y); scale(s * face, s);
  for (const lx of [-120, -70, 80, 130]) stroke([[lx, -260], [lx, 0]], 20, { line: '#b8884a' });
  shape(spline([[-170, -260], [-150, -380], [-80, -460], [-20, -380], [30, -460], [100, -380], [170, -280], [150, -240], [-170, -240]]), { fill: '#d8a860', lw: 6 });
  stroke(spline([[150, -300], [230, -420], [250, -540]]), 40, { line: '#d8a860' }); 
  push(); translate(270, -560); shape(ell(30, 0, 70, 40, 16), { fill: '#d8a860', lw: 6 }); fillOnly(ell(10, -16, 9, 9, 6), '#2a2430', { boil: 0 }); shape(ell(-10, -40, 12, 22, 8), { fill: '#d8a860', lw: 4 });
  const ch = Math.sin(t * 10) * 6; stroke([[60, 22 + ch], [100, 18 + ch]], 5);
  if (dent) denture(96, 22, .45, .2, .3 + .3 * Math.sin(t * 10)); pop();
  pop();
}
export function pig(x, y, s = 1, t = 0, { dent = 0, run = 0, face = -1 } = {}) {
  push(); translate(x, y); scale(s * face, s);
  const b = run ? Math.abs(Math.sin(t * 16)) * 14 : 0; translate(0, -b);
  for (const [lx, ph] of [[-60, 0], [-20, 1], [40, 2], [80, 3]]) { const sw = run ? Math.sin(t * 16 + ph * 1.6) * 18 : 0; stroke([[lx, 30], [lx + sw, 100]], 16, { line: '#e88a9a' }); }
  shape(ell(0, -10, 130, 80, 24), { fill: '#f4a8b8', lw: 6 }); shape(ell(130, -30, 60, 54, 16), { fill: '#f4a8b8', lw: 6 });
  shape(ell(178, -24, 24, 18, 10), { fill: '#e88a9a', lw: 4 }); fillOnly(ell(172, -24, 4, 6, 4), '#7a3a4a', { boil: 0 }); fillOnly(ell(186, -24, 4, 6, 4), '#7a3a4a', { boil: 0 });
  fillOnly(ell(140, -50, 8, 8, 6), '#2a2430', { boil: 0 }); shape([[100, -76], [120, -110], [136, -74]], { fill: '#e88a9a', lw: 4 });
  stroke(spline([[-128, -20], [-160, -40], [-150, -60], [-140, -40]]), 5);
  if (dent) denture(178, 10, .45, 0, .2 + .2 * Math.sin(t * 12));
  pop();
}

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a twig chewed into a brush ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a8a4a', { boil: 0 });
  push(); translate(540, 1000); scale(2.4); siwak(0, 0, 1, -.2, ss(clamp((u - .2) / .5))); pop();
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('IL Y A 5 000 ANS…', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('UN BÂTON À MÂCHER !', 0, 104, { font: '400 62px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: ancient Egypt — sand, palms, a pyramid; a stool with a bowl of grey tooth powder ————
export function palm(x, y, s = 1) { push(); translate(x, y); scale(s); stroke(spline([[0, 0], [20, -300], [0, -600]]), 30, { line: '#8a5a34' }); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .5; stroke(spline([[0, -600], [Math.cos(a) * 160, -600 + Math.sin(a) * 120], [Math.cos(a) * 260, -560 + Math.sin(a) * 60]]), 14, { line: '#3f8a3a' }); } pop(); }
export function w1(t, { dentSand = 0 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 });
  shape([[1300, 1000], [1700, 420], [2100, 1000]], { fill: '#e8c070', lw: 6, shade: () => fillOnly([[1700, 420], [2100, 1000], [1880, 1000]], 'rgba(120,70,20,.2)', { boil: .2 }) });
  fillOnly(spline([[X0, 1000], [200, 920], [900, 980], [1600, 900], [X1, 980], [X1, 1400], [X0, 1400]]), '#f0cc84', { boil: .1 });
  palm(-300, 1000, 1); palm(500, 1000, .8);
  gnd('#e8c47a');
  shape(rr(1180, FLOOR - 220, 140, 180, 10), { fill: '#8a5a34', lw: 6 }); shape(ell(1250, FLOOR - 230, 90, 30, 14), { fill: '#c98e5a', lw: 6 }); fillOnly(ell(1250, FLOOR - 240, 70, 16, 10), '#a8a098', { boil: .2 });
}
export function powderIns(t, u) {   // insert: ash + crushed eggshells + myrrh → a grey powder
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8c47a', { boil: 0 });
  const k = ss(clamp(u / .5));
  for (const [x, c, i] of [[260, '#6a6a72', 0], [540, '#fbf6e8', 1], [820, '#c98e3a', 2]]) { push(); translate(lerp(x, 540, k), lerp(900, 1050, k)); scale(1 - k * .6); shape(ell(0, 0, 100, 70, 20), { fill: c, lw: 6 }); if (i === 1) for (let j = 0; j < 4; j++) stroke([[-60 + j * 30, -20], [-40 + j * 30, 20]], 4, { line: '#c8c0b0' }); pop(); }
  if (k > .9) { shape(ell(540, 1100, 200, 60, 20), { fill: '#c98e5a', lw: 6 }); fillOnly(ell(540, 1086, 170, 34, 14), '#a8a098', { boil: .2 }); }
  text(k > .9 ? '= DE LA POUDRE À DENTS' : 'CENDRE + ŒUF + MYRRHE', 540, 440, { font: '400 50px Bungee', fill: '#2a2430', outlineW: 0 });
}

// ———— w2: Arabia — dunes, a striped tent, a well; a camel chewing ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#f8d8a0', { boil: 0 }); fillOnly(ell(300, 200, 110, 110, 30), '#fff2a0', { boil: .2 });
  fillOnly(spline([[X0, 900], [0, 700], [800, 880], [1500, 720], [X1, 900], [X1, 1400], [X0, 1400]]), '#e8b870', { boil: .1 });
  gnd('#e8c080');
  push(); translate(-200, FLOOR - 40); shape([[-400, 0], [-300, -420], [300, -420], [400, 0]], { fill: '#c22f3a', lw: 7, shade: () => { for (let k = 0; k < 6; k++) fillOnly(rect(-360 + k * 130, -420, 60, 420), 'rgba(255,240,220,.4)', { boil: 0 }); } }); shape([[-80, 0], [0, -260], [80, 0]], { fill: '#3a2a24', lw: 5 }); pop();
  camel(1900, FLOOR - 40, .9, t, { dent: ACT.camelDent || 0 });
}
export function siwakIns(t, u) {   // insert: chew the end of the twig: the fibres open into a brush
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8c080', { boil: 0 });
  push(); translate(480, 1000); scale(2.6); siwak(0, 0, 1, -.1, ss(clamp((u - .2) / .6))); pop();
  text('LE SIWAK', 540, 440, { font: '400 70px Bungee', fill: '#2a2430', outlineW: 0 }); if (u > .6) text('LES FIBRES = UNE BROSSE', 540, 540, { font: '400 46px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— w3: China, 1498 — a courtyard: red pillars, roof tiles, a pen with a pig ————
export function w3(t, { pigOn = 1 } = {}) {
  wall('#f1d8a8'); fillOnly(rect(X0, -1200, X1 - X0, 500), '#2f6a4a', { boil: 0 });
  for (let k = 0; k < 5; k++) shape(rr(-700 + k * 640, -700, 70, FLOOR - 640 + 700, 8), { fill: '#b8302a', lw: 6 });
  gnd('#c8b898');
  for (let k = 0; k < 7; k++) stroke([[1500 + k * 90, FLOOR - 40], [1500 + k * 90, FLOOR - 220]], 10, { line: '#8a5a34' }); stroke([[1480, FLOOR - 190], [2080, FLOOR - 190]], 8, { line: '#8a5a34' });
  if (pigOn) pig(1800, FLOOR - 140, .9, t);
}
export function bristleIns(t, u) {   // insert: stiff pig hairs, pushed into a handle of bone
  fillOnly(rect(-2000, -2000, 5000, 6000), '#c8b898', { boil: 0 });
  const k = ss(clamp(u / .6));
  push(); translate(540, 1050); scale(2.6); shape(rr(-170, -14, 280, 28, 10), { fill: '#f1e3c2', lw: 5 }); for (let j = 0; j < 6; j++) { const kk = clamp(k * 6 - j); if (kk > 0) stroke([[50 + j * 12, -14 - (1 - kk) * 40], [46 + j * 13, -54 - (1 - kk) * 40]], 5, { line: '#2a2430' }); } pop();
  text('DES POILS DE COCHON', 540, 440, { font: '400 54px Bungee', fill: '#2a2430', outlineW: 0 }); if (k > .9) text('DANS UN MANCHE EN OS', 540, 540, { font: '400 46px Bungee', fill: '#b8302a', outlineW: 0 });
}

// ———— w4: England, about 1780 — Addis's workshop: bones in a crate, bundles of bristles, a drill, a bench ————
export function w4(t) {
  wall('#b8a890', '#a89880', 160);
  shape(rr(-500, 300, 400, 300, 10), { fill: '#bcc8d4', lw: 7, shade: () => { for (let k = 0; k < 4; k++) stroke([[-460 + k * 100, 300], [-460 + k * 100, 600]], 10, { line: '#3a3340' }); } });
  plank('#8a6a44', '#6e5034');
  box(900, FLOOR - 320, 700, 40, '#6e4426', 6); for (const x of [930, 1560]) shape(rr(x, FLOOR - 280, 30, 240, 6), { fill: '#5a3a24', lw: 5 });
  for (let k = 0; k < 4; k++) boneBrush(1000 + k * 60, FLOOR - 340, .3, .1 * k, 0);
  for (let k = 0; k < 3; k++) { push(); translate(1380 + k * 50, FLOOR - 350); for (let j = 0; j < 8; j++) stroke([[j * 3 - 12, 0], [j * 4 - 16, -40]], 3, { line: '#3a3340' }); pop(); }
  shape(rr(300, FLOOR - 200, 300, 160, 8), { fill: '#a8703a', lw: 6 }); for (let k = 0; k < 4; k++) shape(rr(330 + k * 60, FLOOR - 240, 40, 60, 16), { fill: '#f4ecd8', lw: 4 });
}
export function addisIns(t, u) {   // insert: drill holes in a bone; tie tufts of bristle through them
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8a890', { boil: 0 });
  push(); translate(540, 1050); scale(2.6); boneBrush(0, 0, 1, 0, ss(clamp(u / .85))); pop();
  text('UN OS + DES TROUS', 540, 440, { font: '400 58px Bungee', fill: '#2a2430', outlineW: 0 }); if (u > .7) text('+ DES POILS', 540, 540, { font: '400 52px Bungee', fill: '#fff', outlineW: 10 });
}
export function titleProp(t) { toothbrush(0, 0, .6, Math.sin(t * 2) * .3); }
