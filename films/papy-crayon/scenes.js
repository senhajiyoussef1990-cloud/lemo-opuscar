// scenes.js — « L'histoire du crayon » (formule DÉFI) : le crayon de Malik est tout usé ; Papy lui lance un défi de dessin avec
// les crayons d'autrefois : charbon et ocre à Lascaux (un cheval), stylet et tablette de cire à Rome (son prénom), graphite de
// Borrowdale (marquer un mouton), mine de Conté à Paris (un portrait). Score MALIK – PAPY ; gag récurrent : les patates de Papy.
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
// draw a polyline only up to fraction k (a line being drawn)
const part = (pts, k) => { if (k <= 0) return null; const n = Math.max(2, Math.ceil(pts.length * k)); return pts.slice(0, n); };

// ———— the props ————
export function pencil(x, y, s = 1, a = 0, { len = 1, eraser = 0 } = {}) {   // a plain yellow pencil, no brand; len = how much is left
  push(); translate(x, y); rotate(a); scale(s);
  const L = 360 * len;
  shape([[-L / 2, -20], [L / 2, -20], [L / 2 + 60, 0], [L / 2, 20], [-L / 2, 20]], { fill: '#ffcf3a', lw: 5, shade: () => fillOnly(rect(-L / 2, 6, L, 14), 'rgba(160,100,0,.25)', { boil: .1 }) });
  shape([[L / 2, -20], [L / 2 + 60, 0], [L / 2, 20]], { fill: '#f2c9a0', lw: 4 }); shape([[L / 2 + 40, -7], [L / 2 + 60, 0], [L / 2 + 40, 7]], { fill: '#2a2430', lw: 2 });
  if (eraser) { shape(rect(-L / 2 - 30, -22, 30, 44), { fill: '#b8b8c0', lw: 4 }); shape(rr(-L / 2 - 80, -20, 54, 40, 10), { fill: '#f08aa0', lw: 5 }); }
  pop();
}
export function potato(x, y, s = 1, a = 0, { col = '#2a2430', fill = null, k = 1 } = {}) {   // Papy's « drawing »: a potato with two dots
  push(); translate(x, y); rotate(a); scale(s);
  const P = spline([[-110, 0], [-90, -60], [0, -80], [100, -50], [120, 20], [60, 70], [-60, 66], [-110, 0]]);
  if (fill && k >= 1) fillOnly(P, fill, { boil: .2 });
  const pp = part(P, k); if (pp) stroke(pp, 9, { line: col });
  if (k >= 1) { fillOnly(ell(-30, -10, 9, 9, 8), col, { boil: .1 }); fillOnly(ell(30, -14, 9, 9, 8), col, { boil: .1 }); stroke(arc(0, 14, 26, 12, .3, 2.8, 8), 6, { line: col }); }
  pop();
}
export function horse(x, y, s = 1, k = 1, col = '#2a2430') {   // Malik's cave horse, drawn line by line
  push(); translate(x, y); scale(s);
  const body = spline([[-160, 0], [-120, -60], [40, -70], [110, -110], [160, -130], [190, -100], [150, -70], [130, -20], [110, 30], [-120, 30], [-160, 0]]);
  const legs = [[[-110, 30], [-120, 130]], [[-60, 30], [-50, 130]], [[60, 30], [50, 130]], [[100, 30], [120, 130]]];
  const tail = spline([[-160, 0], [-210, 30], [-220, 90]]), mane = spline([[40, -70], [80, -130], [130, -140]]);
  const pb = part(body, clamp(k / .5)); if (pb) stroke(pb, 10, { line: col });
  legs.forEach((l, i) => { const kk = clamp((k - .5 - i * .08) / .08); if (kk > 0) stroke([l[0], [lerp(l[0][0], l[1][0], kk), lerp(l[0][1], l[1][1], kk)]], 10, { line: col }); });
  if (k > .85) { stroke(tail, 9, { line: '#c46a2a' }); stroke(mane, 9, { line: '#c46a2a' }); fillOnly(ell(160, -105, 7, 7, 6), col, { boil: .1 }); }
  pop();
}
export function tablet(x, y, s = 1, { text: tx = '', melt = 0, erase = 0, potato: pt = 0 } = {}) {   // a wax tablet in its wooden frame
  push(); translate(x, y); scale(s);
  shape(rr(-220, -160, 440, 320, 14), { fill: '#8a5a34', lw: 7 });
  shape(rr(-190, -130, 380, 260, 8), { fill: '#3a2a24', lw: 4, shade: () => {
    if (tx) { push(); translate(0, 20 + melt * 30); scale(1, 1 + melt * .8); text(tx, 0, 0, { font: '400 120px Bungee', fill: `rgba(220,190,140,${1 - erase})`, outlineW: 0 }); pop(); }
    if (melt > 0) for (let k = 0; k < 6; k++) fillOnly(rr(-150 + k * 60, 40, 16, 40 + melt * (60 + 40 * hash(k)), 8), 'rgba(80,60,50,.9)', { boil: .2 });
    if (pt) potato(80, -60, .5, -.1, { col: 'rgba(220,190,140,.95)' });
  } });
  pop();
}
export function stylus(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape([[-160, -10], [140, -6], [190, 0], [140, 6], [-160, 10]], { fill: '#c9a44a', lw: 5 }); shape(rr(-200, -22, 50, 44, 6), { fill: '#c9a44a', lw: 5 }); pop(); }
export function sheep(x, y, s = 1, t = 0, { mark = 0, run = 0, face = 1 } = {}) {
  push(); translate(x, y); scale(s * face, s);
  const b = run ? Math.abs(Math.sin(t * 16)) * 20 : 0; translate(0, -b);
  for (const [lx, ph] of [[-60, 0], [-20, 1], [40, 2], [80, 3]]) { const sw = run ? Math.sin(t * 16 + ph * 1.6) * 20 : 0; stroke([[lx, 20], [lx + sw, 100]], 12, { line: '#2a2430' }); }
  shape(spline([[-120, 0], [-110, -60], [-50, -90], [20, -95], [90, -70], [120, -10], [90, 40], [-90, 40], [-120, 0]]), { fill: '#f4f1ea', lw: 6, shade: () => { for (let k = 0; k < 6; k++) stroke(arc(-90 + k * 36, -60 + (k % 2) * 20, 24, 20, 3.4, 6.0, 8), 3, { line: '#d8d0c0' }); if (mark) { stroke([[-60, -40], [-50, 0], [-30, -30], [-10, 0], [0, -40]], 12, { line: '#2a2a30' }); } } });
  shape(ell(140, -40, 40, 34, 14), { fill: '#3a3340', lw: 5 }); fillOnly(ell(152, -50, 8, 8, 6), '#fff', { boil: 0 }); fillOnly(ell(154, -50, 4, 4, 4), '#2a2430', { boil: 0 });
  shape(ell(110, -66, 20, 10, 8, -.5), { fill: '#3a3340', lw: 4 });
  pop();
}
export function easel(x, y, s = 1, draw) {
  push(); translate(x, y); scale(s);
  for (const [a, b] of [[[-120, 0], [-60, -700]], [[120, 0], [60, -700]], [[0, 0], [0, -620]]]) stroke([a, b], 12, { line: '#8a5a34' });
  shape(rect(-200, -660, 400, 400), { fill: '#fbf6e8', lw: 6 }); shape(rect(-210, -270, 420, 24), { fill: '#8a5a34', lw: 5 });
  if (draw) { push(); translate(0, -460); draw(); pop(); }
  pop();
}
// Malik's portrait of Papy (bald, a fringe of white hair, glasses, moustache)
export function portraitPapy(k = 1) {
  const c = '#3a3a44';
  const h = part(spline([[-90, 40], [-100, -40], [-60, -110], [0, -125], [60, -110], [100, -40], [90, 40], [50, 100], [0, 115], [-50, 100], [-90, 40]]), clamp(k / .5)); if (h) stroke(h, 7, { line: c });
  if (k > .55) { stroke(ell(-36, -10, 26, 20, 12), 5, { line: c }); stroke(ell(36, -10, 26, 20, 12), 5, { line: c }); stroke([[-10, -10], [10, -10]], 5, { line: c }); }
  if (k > .7) { stroke(spline([[-50, 50], [-20, 34], [0, 42], [20, 34], [50, 50]]), 9, { line: c }); stroke(arc(-100, -20, 20, 40, 1.6, 4.6, 8), 6, { line: c }); stroke(arc(100, -20, 20, 40, -1.4, 1.4, 8), 6, { line: c }); }
  if (k > .85) { stroke(arc(0, 70, 26, 12, .3, 2.8, 8), 5, { line: c }); fillOnly(ell(-36, -10, 6, 6, 4), c, { boil: 0 }); fillOnly(ell(36, -10, 6, 6, 4), c, { boil: 0 }); }
}
export function smudge(x, y, s = 1) { push(); translate(x, y); scale(s); for (let k = 0; k < 7; k++) fillOnly(ell((hash(k) - .5) * 160, -100 - k * 70, 30 + 20 * hash(k + 3), 18 + 10 * hash(k + 5), 10, hash(k) * 3), 'rgba(40,40,48,.55)', { boil: .3 }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: chalk, then charcoal, writing the word CRAIE → CRAYON ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2f4a3a', { boil: 0 });
  const k1 = ss(clamp(u / .35)), k2 = ss(clamp((u - .45) / .3));
  push(); translate(540, 900); text('CRAIE', 0, 0, { font: '400 150px Bungee', fill: `rgba(244,241,234,${k1})`, outlineW: 0 }); pop();
  push(); translate(lerp(200, 830, k1), 980); rotate(-.4); shape(rr(-90, -26, 180, 52, 10), { fill: '#f4f1ea', lw: 5 }); pop();
  if (k2 > 0) { push(); translate(540, 1180); scale(k2); text('→ CRAYON', 0, 0, { font: '400 120px Bungee', fill: '#ffcf3a', outlineW: 12 }); pop(); }
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('LE MOT CRAYON…', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('VIENT DE « CRAIE » !', 0, 104, { font: '400 62px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: the Lascaux cave, 17 000 years ago — rock walls, a torch, painted aurochs; a smooth patch of wall to draw on ————
export function w1(t, { draw = ACT.draw || 0, potatoK = ACT.potK || 0 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#5a3a28', { boil: 0 });
  fillOnly(spline([[X0, -400], [0, -200], [800, -300], [1600, -150], [X1, -350], [X1, -1200], [X0, -1200]]), '#3a241a', { boil: .1 });
  for (let k = 0; k < 7; k++) fillOnly(ell(-600 + k * 480, 200 + (k % 3) * 160, 200, 90, 20, k), 'rgba(140,90,60,.35)', { boil: .2 });
  push(); translate(-200, 330); scale(1.4); stroke(spline([[-160, 0], [-100, -70], [60, -80], [150, -40], [170, 20], [-140, 30], [-160, 0]]), 10, { line: '#2a1a14' }); fillOnly(spline([[-150, 0], [-100, -60], [60, -70], [140, -30], [160, 20], [-130, 26]]), 'rgba(196,106,42,.6)', { boil: .2 }); stroke([[150, -40], [200, -90]], 8, { line: '#2a1a14' }); pop();
  push(); translate(300, 520); scale(.8); horse(0, 0, 1, 1, '#2a1a14'); pop();
  const fl = .8 + .2 * Math.sin(t * 13) * Math.sin(t * 7);
  push(); translate(700, 760); stroke([[0, 0], [0, 200]], 16, { line: '#6e4426' }); fillOnly(ell(0, -40, 40 * fl, 70 * fl, 14), '#ffb43a', { boil: .4 }); fillOnly(ell(0, -30, 20, 40 * fl, 10), '#fff2a0', { boil: .4 }); pop();
  g.save(); const gr = g.createRadialGradient(700, 720, 50, 700, 720, 1100); gr.addColorStop(0, `rgba(255,190,90,${.18 * fl})`); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(-900, -1200, 3500, 2700); g.restore();
  fillOnly(ell(1450, 860, 360, 190, 30), 'rgba(200,150,110,.35)', { boil: .2 });   // the smooth patch
  if (draw > 0) horse(1340, 880, .8, draw);
  if (potatoK > 0) potato(1650, 830, .9, .1, { k: potatoK, col: '#2a1a14' });
  gnd('#4a3020');
}
export function ochreIns(t, u) {   // insert: a stick of charcoal and lumps of ochre, ground and spread with a finger
  fillOnly(rect(-2000, -2000, 5000, 6000), '#7a5038', { boil: 0 });
  push(); translate(330, 900); rotate(-.5); shape(rr(-150, -30, 300, 60, 20), { fill: '#1d1820', lw: 6 }); pop();
  for (const [x, y, c] of [[640, 880, '#c46a2a'], [800, 960, '#e0a040'], [700, 1040, '#8a3a1a']]) shape(ell(x, y, 70, 54, 16, x), { fill: c, lw: 6 });
  const k = ss(clamp((u - .3) / .5)); stroke(part([[200, 1250], [400, 1220], [600, 1240], [880, 1210]], k) || [[0, 0], [0, 0]], 30, { line: '#c46a2a' });
  text('CHARBON + OCRE', 540, 440, { font: '400 66px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— w2: Rome, 2 000 years ago — a school under a portico: a bench, the teacher's chair; bright sun ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(ell(1800, 160, 100, 100, 30), '#ffe680', { boil: .2 });
  shape(rect(X0, 100, X1 - X0, 90), { fill: '#e8d8c0', lw: 6 });
  for (let k = 0; k < 6; k++) shape(rr(-700 + k * 560, 190, 100, FLOOR - 230, 6), { fill: '#f1e3c2', lw: 6 });
  fillOnly(rect(X0, 700, X1 - X0, FLOOR - 740), 'rgba(196,106,58,.25)', { boil: 0 });
  gnd('#d8b48a');
  box(-400, FLOOR - 180, 800, 60, '#8a5a34', 6);
}
export function waxIns(t, u, { erase = 0 } = {}) {   // insert: the pointed end scratches the wax; the flat end smooths it out
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8b48a', { boil: 0 });
  const k = ss(clamp(u / .6));
  tablet(540, 1000, 1.8, { text: erase ? 'MA' : 'MA'.slice(0, Math.ceil(k * 2)), erase: erase ? ss(clamp((u - .2) / .5)) : 0, melt: 0, potato: erase && u > .75 });
  if (!erase) stylus(lerp(560, 760, k), 900, 1, -.6); else stylus(lerp(360, 760, (u * 3) % 1), 1000, 1, 2.6);
  text(erase ? 'LE BOUT PLAT EFFACE' : 'LE BOUT POINTU ÉCRIT', 540, 440, { font: '400 58px Bungee', fill: '#2a2430', outlineW: 0 });
}

// ———— w3: Borrowdale, about 1560 — green fells, a dry-stone wall, a flock, a black outcrop of graphite ————
export function w3(t, { flock = 1 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bcd8ec', { boil: 0 });
  fillOnly(spline([[X0, 600], [-200, 200], [500, 500], [1200, 150], [1900, 450], [X1, 250], [X1, 1400], [X0, 1400]]), '#7aa860', { boil: .1 });
  fillOnly(spline([[X0, 900], [300, 700], [1100, 850], [1800, 720], [X1, 820], [X1, 1400], [X0, 1400]]), '#8fbf6a', { boil: .1 });
  for (let k = 0; k < 16; k++) shape(rr(-800 + k * 120, 960 - (k % 2) * 10, 110, 50, 16), { fill: '#a8a098', lw: 4 });
  gnd('#8fbf6a');
  shape(spline([[1900, FLOOR - 40], [1940, FLOOR - 200], [2080, FLOOR - 260], [2200, FLOOR - 160], [2240, FLOOR - 40]]), { fill: '#2a2a30', lw: 6, shade: () => fillOnly(ell(2060, FLOOR - 200, 30, 14, 8), 'rgba(200,200,220,.5)', { boil: .2 }) });
  if (flock) for (const [x, y, s] of [[-500, 1100, .6], [-200, 1060, .5], [1300, 1090, .55], [1600, 1120, .6]]) sheep(x, y, s, t, { face: x > 500 ? -1 : 1 });
}
export function graphiteIns(t, u) {   // insert: a lump of black graphite, it writes; the shepherd's mark on the fleece
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8fbf6a', { boil: 0 });
  shape(spline([[200, 1100], [240, 860], [420, 800], [560, 900], [580, 1100]]), { fill: '#2a2a30', lw: 7, shade: () => fillOnly(ell(400, 880, 50, 20, 10), 'rgba(200,200,220,.5)', { boil: .2 }) });
  const k = ss(clamp((u - .3) / .5)); sheep(800, 1060, 1.3, t, { mark: k > .5 ? 1 : 0, face: -1 });
  text('LE GRAPHITE', 540, 440, { font: '400 70px Bungee', fill: '#2a2430', outlineW: 0 });
  if (k > .5) text('UNE PIERRE QUI ÉCRIT', 540, 540, { font: '400 46px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— w4: Paris, 1795 — Conté's workshop: a kiln, a bowl of clay, a stone of graphite, rods in a tray; two easels ————
export function w4(t) {
  wall('#d8c8a8', '#c8b898', 200);
  shape(rr(-600, 300, 520, 420, 10), { fill: '#9ad0f0', lw: 7, shade: () => { for (let k = 0; k < 4; k++) shape(rect(-560 + k * 120, 460, 100, 260), { fill: '#e8dcc8', lw: 4 }); } });
  plank('#a87a4a', '#8a5a34');
  shape([[-40, FLOOR - 40], [-20, FLOOR - 520], [340, FLOOR - 520], [360, FLOOR - 40]], { fill: '#b8584a', lw: 7, shade: () => { for (let r = 0; r < 6; r++) stroke([[-30, FLOOR - 120 - r * 70], [350, FLOOR - 120 - r * 70]], 3, { line: '#8a3a2a' }); } });
  shape(rr(70, FLOOR - 300, 180, 140, 60), { fill: '#2a1d14', lw: 6 }); fillOnly(ell(160, FLOOR - 210, 60, 40, 14), `rgba(255,${140 + 40 * Math.sin(t * 9)},60,.9)`, { boil: .4 });
  box(500, FLOOR - 300, 480, 40, '#6e4426', 6); for (const x of [530, 920]) shape(rr(x, FLOOR - 260, 30, 220, 6), { fill: '#5a3a24', lw: 5 });
  shape(ell(600, FLOOR - 330, 60, 30, 14), { fill: '#b88a6a', lw: 5 }); shape(ell(760, FLOOR - 330, 50, 34, 14), { fill: '#2a2a30', lw: 5 });
  for (let k = 0; k < 5; k++) stroke([[850 + k * 14, FLOOR - 340], [880 + k * 14, FLOOR - 310]], 6, { line: '#2a2a30' });
}
export function conteIns(t, u) {   // insert: graphite + clay → rods → the kiln → a lead: more clay = harder
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8c8a8', { boil: 0 });
  const k1 = ss(clamp(u / .35)), k2 = ss(clamp((u - .45) / .4));
  shape(ell(lerp(300, 480, k1), 900, 100, 70, 20), { fill: '#2a2a30', lw: 6 }); shape(ell(lerp(780, 600, k1), 900, 100, 70, 20), { fill: '#b88a6a', lw: 6 });
  text(k1 < 1 ? 'GRAPHITE + ARGILE' : 'ON CUIT !', 540, 440, { font: '400 62px Bungee', fill: '#2a2430', outlineW: 0 });
  if (k2 > 0) { for (let k = 0; k < 3; k++) { push(); translate(300 + k * 240, 1180); shape(rr(-20, -140, 40, 280, 10), { fill: ['#4a4a52', '#2a2a30', '#14141a'][k], lw: 5 }); pop(); text(['DUR', 'MOYEN', 'DOUX'][k], 300 + k * 240, 1400 - 380 - 60, { font: '400 36px Bungee', fill: '#fff', outlineW: 8 }); } }
}
// ———— home again: 1858, a rubber glued to the end of the pencil ————
export function eraserIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a3f6a', { boil: 0 });
  const k = ss(clamp(u / .5));
  pencil(540, 1000, 1.6, -.3, { len: 1 });
  push(); translate(lerp(-200, 540 - 290 * Math.cos(-.3) * 1.6 / 1.6, k), lerp(600, 1000 + 290 * .3, k)); pop();
  if (k >= 1) pencil(540, 1000, 1.6, -.3, { len: 1, eraser: 1 }); else { push(); translate(lerp(-100, 540 - 330, k), lerp(700, 1090, k)); rotate(-.3); scale(1.6); shape(rr(-27, -20, 54, 40, 10), { fill: '#f08aa0', lw: 5 }); pop(); }
  text(k < 1 ? '1858 : UNE GOMME…' : '… AU BOUT DU CRAYON !', 540, 440, { font: '400 56px Bungee', fill: '#fff', outlineW: 10 });
}
export function titleProp(t) { pencil(0, 0, .5, Math.sin(t * 2) * .3, { eraser: 1 }); }
