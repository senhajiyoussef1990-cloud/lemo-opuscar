// scenes.js — « L'histoire de la cuillère » (formule CLASSEMENT) : plus une cuillère propre, Malik mange sa soupe à la fourchette ;
// il essaie les cuillères d'autrefois et leur met une note : la cuillère à fard égyptienne, le cochlear romain, la louche d'un festin
// du Moyen Âge, l'inox de Sheffield (1913). Un événement par époque (la crème pour le visage, l'escargot qui part avec la cuillère,
// la soupe renversée, le reflet), un gag récurrent (Papy fait tenir la cuillère de chaque époque en équilibre sur son nez).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0 };
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };

// ———— the spoons: origin at the end of the handle, the bowl up (y < 0) ————
const COL = { egypt: '#c98e4a', cochlear: '#c9a440', ladle: '#a87a4a', inox: '#d8dce4', fork: '#c0c4cc' };
export function spoon(x, y, s = 1, a = 0, kind = 'inox', { full = 0, rust = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  const c = rust ? '#c8703a' : COL[kind], sh = () => { if (kind === 'inox' && !rust) fillOnly(rect(-40, -400, 18, 400), 'rgba(255,255,255,.75)', { boil: 0 }); };
  if (kind === 'fork') { shape(rr(-9, -150, 18, 150, 8), { fill: c, lw: 4 }); shape([[-30, -150], [30, -150], [30, -170], [-30, -170]], { fill: c, lw: 4 }); for (let k = 0; k < 4; k++) shape(rr(-30 + k * 17, -240, 9, 80, 4), { fill: c, lw: 3 }); }
  else if (kind === 'cochlear') { shape([[0, 6], [-6, -200], [6, -200]], { fill: c, lw: 4 }); shape(ell(0, -226, 28, 28, 18), { fill: c, lw: 5, shade: () => { if (full) fillOnly(ell(0, -222, 20, 18, 12), '#fff6dc', { boil: .1 }); } }); }
  else if (kind === 'egypt') {   // a swimming girl holds out a duck-shaped dish
    shape(spline([[-10, 0], [-14, -60], [-6, -120], [8, -120], [14, -60], [10, 0]]), { fill: c, lw: 4 }); shape(ell(0, -134, 14, 16, 12), { fill: '#2a2430', lw: 4 });
    for (const k of [-1, 1]) stroke([[k * 6, -112], [k * 24, -160]], 6, { line: c });
    shape(ell(0, -200, 44, 36, 18), { fill: c, lw: 5, shade: () => { fillOnly(ell(0, -198, 32, 24, 14), full ? '#7ac08a' : '#a8703a', { boil: .1 }); } }); shape(ell(40, -230, 12, 12, 10), { fill: c, lw: 4 });
  } else if (kind === 'ladle') { stroke([[0, 0], [0, -520]], 22, { line: c }); shape(ell(0, -560, 90, 70, 22), { fill: c, lw: 6, shade: () => { if (full) fillOnly(ell(0, -570, 76, 40, 18), '#e8902f', { boil: .2 }); } }); }
  else { shape(spline([[-8, 0], [-12, -100], [-8, -200], [8, -200], [12, -100], [8, 0]]), { fill: c, lw: 4, shade: sh }); shape(ell(0, -250, 34, 52, 18), { fill: c, lw: 5, shade: () => { sh(); if (full) fillOnly(ell(0, -246, 24, 36, 14), '#e8902f', { boil: .1 }); if (rust) for (let k = 0; k < 6; k++) fillOnly(ell(-20 + hash(k) * 40, -280 + hash(k + 3) * 70, 6, 5, 6), '#8a4a2a', { boil: .1 }); } }); }
  pop();
}
export function bowl(x, y, s = 1, level = .8, col = '#e8902f') { push(); translate(x, y); scale(s); shape([[-120, -70], [120, -70], [90, 0], [-90, 0]], { fill: '#f4f1ea', lw: 6, shade: () => fillOnly(rect(-120, -100, 240, 20), '#3f7aff', { boil: 0 }) }); if (level > 0) fillOnly(ell(0, -70, 114 * Math.min(1, level + .3), 18, 18), col, { boil: .2 }); if (level > .3) for (let k = 0; k < 2; k++) { const v = (Date.now ? 0 : 0); } pop(); }
export function snail(x, y, s = 1, t = 0, stuck = 0) {
  push(); translate(x, y); scale(s);
  shape(spline([[-70, 0], [-60, -24], [60, -20], [90, -40], [104, -20], [90, 0]]), { fill: '#c8b080', lw: 5 }); for (const k of [0, 1]) { stroke([[90 + k * 10, -36], [96 + k * 14, -70]], 4); dot(96 + k * 14, -72, 5); }
  shape(ell(-10, -60, 54, 50, 20), { fill: '#a8703a', lw: 5, shade: () => stroke(spline([[-10, -60], [10, -70], [10, -40], [-30, -40], [-40, -80], [0, -100], [30, -80]], false), 4, { line: '#7a4a24' }) });
  if (stuck) spoon(-20, -90, .5, -.5, 'cochlear');
  pop();
}
export function egg(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-30, -20, 60, 30, 8), { fill: '#c98e4a', lw: 4 }); shape(ell(0, -44, 26, 34, 14), { fill: '#fbf6e8', lw: 4 }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a snail, a shell… and the word ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe0a0', { boil: 0 }); fillOnly(rect(-2000, 1300, 5000, 900), '#7ab04a', { boil: 0 }); stroke([[-100, 1300], [1200, 1300]], 6);
  push(); translate(lerp(380, 520, u), 1300); snail(0, 0, 3.2, t); pop();
  const k = ss(clamp((u - .35) / .3)); if (k > 0) spoon(800, 1300, 2.4 * k, .2, 'cochlear');
  push(); translate(540, 380); scale(.95 + .05 * Math.sin(t * 6));
  text('COCHLEAR', 0, 0, { font: '400 92px Bungee', fill: '#fff', outlineW: 14 });
  text('= ESCARGOT ?', 0, 110, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Egypt, 3 000+ years ago — a noble lady's room: painted columns, a dressing table, little pots of cream ————
export function creamPots(x, y, s = 1) { push(); translate(x, y); scale(s); for (const [px, c] of [[-120, '#7ac08a'], [0, '#3f5bd6'], [120, '#f4f1ea']]) { shape(rr(px - 44, -90, 88, 90, 20), { fill: '#e9d7a8', lw: 5 }); fillOnly(ell(px, -88, 40, 12, 12), c, { boil: .2 }); } pop(); }
export function w1(t) {
  wall('#f1dfb8'); for (let k = 0; k < 6; k++) fillOnly(rect(-800 + k * 520, 280, 520, 30), ['#2f6a8a', '#c22f3a'][k % 2], { boil: 0 });
  for (let k = 0; k < 4; k++) { const x = -600 + k * 760; shape(rr(x, 360, 90, FLOOR - 400, 10), { fill: '#e9c46a', lw: 6, shade: () => { for (let j = 0; j < 3; j++) fillOnly(rect(x, 420 + j * 300, 90, 30), '#2f8a6a', { boil: 0 }); } }); shape(spline([[x - 50, 360], [x - 30, 260], [x + 45, 240], [x + 120, 260], [x + 140, 360]]), { fill: '#4f9a3a', lw: 6 }); }
  gnd('#d8b880');
  box(1250, FLOOR - 300, 600, 40, '#a8703a', 6); for (const lx of [1280, 1820]) stroke([[lx, FLOOR - 260], [lx, FLOOR - 40]], 14, { line: '#8a5a34' });
  creamPots(1550, FLOOR - 300, .8); spoon(1720, FLOOR - 310, .5, 1.5, 'egypt');
  shape(ell(1350, FLOOR - 420, 70, 90, 20), { fill: '#e9b949', lw: 6, shade: () => fillOnly(ell(1350, FLOOR - 420, 54, 74, 18), '#c8d8e0', { boil: .1 }) }); stroke([[1350, FLOOR - 330], [1350, FLOOR - 300]], 8);   // a bronze mirror
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#d8d0c0', belt: '#2f6a8a', skin: '#a8714a', hairC: '#1d1820', face: -1, arms: -.6, sm: .5 });
}
export function swimIns(t, u) {   // insert: the swimming-girl spoon, turned slowly; a dab of green cream
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2f6a8a', { boil: 0 }); fillOnly(ell(540, 900, 420, 420, 30), 'rgba(255,240,200,.15)', { boil: .2 });
  spoon(540, 1350, 3.2, .1 * Math.sin(t), 'egypt', { full: u > .4 });
  text('CUILLÈRE À FARD', 540, 380, { font: '400 64px Bungee', fill: '#ffe24a', outlineW: 12 });
  if (u > .4) text('CRÈME, MAQUILLAGE…', 540, 1440, { font: '400 46px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— w2: Rome, 2 000 years ago — a dining room: a couch, a low table with snails and eggs, frescoes ————
export function w2(t, { snails = 1 } = {}) {
  wall('#c8503a'); for (let k = 0; k < 4; k++) shape(rr(-700 + k * 700, 300, 520, 500, 10), { fill: '#e8c890', lw: 6, shade: () => { fillOnly(ell(-440 + k * 700, 560, 120, 80, 16), '#4f9a3a', { boil: .2 }); } });
  gnd('#e8dcc0'); for (let x = -800; x < X1; x += 120) for (let y = FLOOR; y < FLOOR + 600; y += 120) stroke(rect(x, y, 120, 120), 2, { line: '#c8bca0' });
  shape(rr(-500, FLOOR - 300, 900, 120, 40), { fill: '#7a2a2a', lw: 6 }); for (const lx of [-460, 360]) stroke([[lx, FLOOR - 180], [lx, FLOOR - 40]], 16, { line: '#5a1e1e' });   // the couch
  box(1250, FLOOR - 240, 600, 40, '#a8703a', 6); stroke([[1550, FLOOR - 200], [1550, FLOOR - 40]], 20, { line: '#8a5a34' });
  if (snails) { snail(1350, FLOOR - 240, .55, t); snail(1480, FLOOR - 240, .5, t); }
  egg(1650, FLOOR - 240, 1); egg(1760, FLOOR - 240, 1);
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#d8d0c0', belt: '#7a2a2a', skin: '#d8a070', hairC: '#2a1a10', face: -1, arms: -.6, sm: .5 });
}

// ———— w3: the Middle Ages — a feast in a hall: banners, a long table, a cauldron, a cook ————
export function w3(t) {
  wall('#a8a098', '#908880', 200); for (let k = 0; k < 5; k++) { const x = -600 + k * 560; shape([[x, 200], [x + 180, 200], [x + 180, 560], [x + 90, 500], [x, 560]], { fill: ['#c22f3a', '#2f6a8a'][k % 2], lw: 6 }); }
  plank('#8a5a34', '#6e4426');
  box(-700, FLOOR - 300, 1300, 40, '#6e4426', 6); for (let k = 0; k < 4; k++) { shape(rr(-600 + k * 300, FLOOR - 340, 120, 40, 10), { fill: '#d8d0c0', lw: 4 }); }
  push(); translate(1800, FLOOR - 40); shape([[-180, -320], [180, -320], [150, -40], [-150, -40]], { fill: '#2a2430', lw: 7 }); fillOnly(ell(0, -320, 170, 30, 20), '#e8902f', { boil: .3 }); for (let k = 0; k < 3; k++) { const v = (t * .5 + k / 3) % 1; fillOnly(ell(-60 + k * 60, -380 - v * 220, 30 + v * 30, 24 + v * 20, 12), `rgba(255,255,255,${(1 - v) * .5})`, { boil: .3 }); } pop();
  if (!VIEW.ins) { figure(2200, FLOOR - 30, .8, t, { era: 'medieval', top: '#f4f1ea', topS: '#d8d0c0', hatC: '#f4f1ea', skin: '#f2c9a0', face: -1, arms: -.6, sm: .5 });   // the cook
    figure(-300, FLOOR - 30, .76, t, { era: 'medieval', skin: '#e0b088', face: 1, arms: -.3, sm: .6 }); spoon(-300 + 40, FLOOR - 330, .35, .3, 'egypt'); }
}

// ———— w4: Sheffield, 1913 — a steel lab: furnace glow, test samples, beakers, a chalkboard ————
export function w4(t) {
  wall('#6a6f78'); shape(rr(-500, 260, 800, 460, 8), { fill: '#2a3a30', lw: 8, shade: () => { text('Fe + Cr', -100, 400, { font: '400 70px VT323', fill: '#f4f1ea' }); text('13 %', -100, 520, { font: '400 70px VT323', fill: '#f4f1ea' }); } });
  plank('#5a5048', '#4a4038');
  shape(rr(2000, FLOOR - 700, 500, 660, 20), { fill: '#3a3340', lw: 7, shade: () => fillOnly(rr(2100, FLOOR - 500, 300, 200, 40), `rgba(255,${150 + 50 * Math.sin(t * 8)},60,1)`, { boil: .2 }) });
  box(1100, FLOOR - 320, 800, 40, '#8a5a34', 6); for (const lx of [1130, 1860]) stroke([[lx, FLOOR - 280], [lx, FLOOR - 40]], 16, { line: '#6e4426' });
  for (let k = 0; k < 5; k++) shape(rr(1180 + k * 120, FLOOR - 380, 60, 60, 4), { fill: k % 2 ? '#d8dce4' : '#8a6a5a', lw: 4 });
  if (!VIEW.ins) figure(1950, FLOOR - 30, .78, t, { era: 'thirties', hat: null, top: '#4a4250', topS: '#3a3340', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: -.6, sm: .5 });   // Brearley
}
export function rustIns(t, u) {   // insert: two spoons in glasses of water: ordinary steel rusts, the new steel stays bright
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a4652', { boil: 0 });
  const k = ss(clamp((u - .1) / .4));
  for (const [x, inox] of [[300, 0], [780, 1]]) { spoon(x + 20, 1250, 1.6, .15, 'inox', { rust: !inox && k > .5 }); shape([[x - 130, 900], [x + 130, 900], [x + 110, 1300], [x - 110, 1300]], { fill: inox || k < .5 ? 'rgba(150,200,255,.35)' : 'rgba(200,130,70,.4)', lw: 6 }); }
  text('ACIER', 300, 790, { font: '400 50px Bungee', fill: '#fff', outlineW: 10 }); text('INOX', 780, 790, { font: '400 50px Bungee', fill: '#7affc8', outlineW: 10 });
  if (k > .5) { text('ROUILLE !', 300, 680, { font: '400 52px Bungee', fill: '#ff9a3c', outlineW: 10 }); text('BRILLE !', 780, 680, { font: '400 52px Bungee', fill: '#fff', outlineW: 10 }); }
  text('INOXYDABLE = « NE ROUILLE PAS »', 540, 440, { font: '400 42px Bungee', fill: '#ffe24a', outlineW: 10 });
}
export function titleProp(t) { spoon(0, 60, .35, t * 2, 'inox'); }
