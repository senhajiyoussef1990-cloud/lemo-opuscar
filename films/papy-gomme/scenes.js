// scenes.js — « L'histoire de la gomme » (formule DÉFI) : Papy parie que Malik ne saura pas effacer comme autrefois.
// Le fil rouge : le portrait de Papy que Malik a dessiné avec trop de cheveux ; à chaque époque il efface des mèches (mie de pain,
// cube de caoutchouc, caoutchouc cuit, gomme au bout du crayon) jusqu'au crâne tout lisse. Un événement par époque (le chien qui mange
// la gomme, le cube qui rebondit partout, le manteau de caoutchouc qui fond, la dernière mèche), un score 1/4… 4/4.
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

// ———— the portrait: Papy in pencil, with five big tufts of hair that Malik erases one by one ————
// hair: array of 5 alphas (1 = drawn, 0 = erased)
const TUFTS = [[-70, -150, -.5], [-24, -178, -.15], [24, -180, .15], [70, -152, .5], [0, -196, 0]];
export function portrait(x, y, s = 1, hair = [1, 1, 1, 1, 1], a = 0, { hole = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-170, -230, 340, 420, 10), { fill: '#fbfaf6', lw: 6, shade: () => fillOnly(rect(-170, 160, 340, 30), 'rgba(0,0,0,.05)', { boil: 0 }) });
  const L = { line: '#4a4a52' };
  hair.forEach((h, i) => { if (h <= .02) return; const [tx, ty, ta] = TUFTS[i];
    push(); translate(tx, ty); rotate(ta); fillOnly(spline([[-40, 34], [-46, -10], [-22, -50], [0, -36], [22, -54], [46, -14], [40, 34]]), `rgba(120,120,130,${.45 * h})`, { boil: .3 });
    for (let k = 0; k < 4; k++) stroke(arc(-24 + k * 16, -10 + (k % 2) * 14, 16, 22, Math.PI * .9, Math.PI * 2.6, 12), 4, { line: `rgba(60,60,70,${h})` }); pop(); });
  stroke(ell(0, -60, 100, 110, 30), 4, L);
  for (const ex of [-36, 36]) { stroke(ell(ex, -70, 16, 12, 12), 3.5, L); dot(ex, -68, 4, '#4a4a52'); }
  stroke(spline([[-60, -10], [-30, -24], [0, -14], [30, -24], [60, -10], [30, 0], [0, -4], [-30, 0]]), 3.5, L);
  stroke(arc(0, 20, 26, 10, .3, Math.PI - .3, 8), 3, L);
  stroke([[-80, 80], [-120, 180]], 3.5, L); stroke([[80, 80], [120, 180]], 3.5, L);
  text('PAPY', 0, 150, { font: '400 30px Bungee', fill: '#4a4a52' });
  if (hole > 0) { shape(spline([[-40 * hole, 120], [-10, 104 - 20 * hole], [30 * hole, 112], [44 * hole, 140], [10, 160 + 10 * hole], [-36 * hole, 150]]), { fill: '#a67c52', lw: 4 }); }
  pop();
}
// ———— the erasers of each era ————
export function breadBall(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-26, 0], [-20, -22], [6, -28], [26, -12], [24, 14], [0, 24], [-20, 18]]), { fill: '#f6e6c4', lw: 5, shade: () => fillOnly(ell(8, 6, 10, 8, 8), '#e8d0a0', { boil: .1 }) }); pop(); }
export function loaf(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-120, 0], [-110, -60], [-40, -84], [60, -80], [120, -50], [124, 0]]), { fill: '#c98e4a', lw: 6, shade: () => { for (let k = 0; k < 3; k++) stroke([[-60 + k * 50, -70], [-36 + k * 50, -40]], 5, { line: '#a8703a' }); } }); fillOnly(ell(110, -30, 20, 30, 10), '#f6e6c4', { boil: .1 }); pop(); }
export function cube(x, y, s = 1, a = 0, col = '#8a5a34') { push(); translate(x, y); rotate(a); scale(s); shape([[-30, -10], [-10, -30], [34, -30], [34, 14], [14, 34], [-30, 34]], { fill: col, lw: 5 }); stroke([[-30, -10], [14, -10], [14, 34]], 4); stroke([[14, -10], [34, -30]], 4); pop(); }
export function pencil(x, y, s = 1, a = 0, { eraser = 1 } = {}) {   // a yellow pencil; Lipman's: a rubber at the end
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-140, -16, 230, 32, 4), { fill: '#ffcf3a', lw: 6, shade: () => fillOnly(rect(-140, 4, 230, 10), '#e0a820', { boil: .1 }) });
  shape([[90, -16], [140, 0], [90, 16]], { fill: '#f1d2a8', lw: 5 }); shape([[124, -6], [142, 0], [124, 6]], { fill: '#3a3340', lw: 3 });
  if (eraser) { shape(rr(-176, -17, 40, 34, 4), { fill: '#c0c4cc', lw: 5 }); shape(rr(-212, -16, 40, 32, 10), { fill: '#ff8aa0', lw: 5 }); }
  pop();
}
export function goo(x0, y0, x1, y1, t, k = 1) {   // sticky raw rubber stretching between the fingers and the lump
  for (let i = 0; i < 3; i++) { const sx = x0 + (i - 1) * 16, ex = x1 + (i - 1) * 10, my = (y0 + y1) / 2 + 30 * k; stroke(spline([[sx, y0], [lerp(sx, ex, .5), my + i * 6], [ex, y1]], false), 7 - i * 2, { line: '#b07a3a' }); }
}
export function dog(x, y, s = 1, t = 0, { run = 0, face = 1, bread = 0, chew = 0 } = {}) {   // a small scruffy dog
  push(); translate(x, y); scale(s * face, s);
  const r = run ? Math.sin(t * 22) : 0;
  for (const [lx, ph] of [[-60, 0], [-36, 1], [50, 1], [74, 0]]) shape(rr(lx - 10, -70 + (ph ? r : -r) * 8, 20, 70, 8), { fill: '#c98e4a', lw: 5 });
  shape(spline([[-100, -90], [-80, -140], [20, -150], [90, -130], [100, -80], [40, -60], [-60, -60]]), { fill: '#d8a060', lw: 6, shade: () => fillOnly(ell(-20, -130, 40, 14, 10), 'rgba(255,255,255,.25)', { boil: .2 }) });
  stroke(spline([[-100, -110], [-140, -150 - 20 * Math.sin(t * 14)], [-150, -180]], false), 12, { line: '#c98e4a' });   // the tail wags
  push(); translate(110, -150); rotate(run ? -.1 : 0);
  shape(spline([[-40, 30], [-46, -20], [-10, -50], [40, -40], [70, -10], [70, 16], [30, 34]]), { fill: '#d8a060', lw: 6 });
  shape(spline([[-30, -30], [-56, 10], [-36, 24], [-20, -10]]), { fill: '#8a5a34', lw: 5 });   // ear
  dot(22, -16, 7); shape(ell(70, 0, 12, 10, 10), { fill: INK, lw: 3 });
  const mo = chew ? .5 + .5 * Math.sin(t * 30) : 0; stroke([[40, 22], [66, 18 + 6 * mo]], 4);
  if (bread) breadBall(56, 30, .8);
  pop();
  pop();
}

// ———— home: Papy's living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: an 18th-century artist rubbing his drawing with a ball of bread ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8d8b8', { boil: 0 });
  push(); translate(540, 1100); scale(lerp(1, 1.06, u));
  fillOnly(rect(-1000, 280, 2000, 900), '#8a5a34', { boil: 0 }); stroke([[-1000, 280], [1000, 280]], 6);
  figure(-180, 290, .92, t, { era: 'georgian', hat: null, wig: null, hairC: '#5a3a24', face: 1, arms: -.7, skin: '#f2c9a0', sm: .5 });
  box(-420, 90, 840, 190, '#6e4426', 10);
  push(); translate(120, 40); rotate(-.06); shape(rr(-200, -40, 400, 120, 6), { fill: '#fbfaf6', lw: 5 }); stroke(spline([[-160, 30], [-100, -10], [-20, 20], [60, -14], [140, 24]], false), 4, { line: '#4a4a52' });
  const rub = Math.sin(t * 16) * 40; fillOnly(rr(-20 + rub - 50, -20, 100, 60, 20), 'rgba(251,250,246,.9)', { boil: 0 }); breadBall(rub, 10, 1.4); pop();
  for (let k = 0; k < 8; k++) fillOnly(ell(-60 + hash(k) * 360, 80 + hash(k + 9) * 30, 6, 5, 6), '#e8d0a0', { boil: .1 });
  loaf(-300, 90, .9);
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('EFFACER…', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('AVEC DU PAIN ?', 0, 100, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: England, around 1760 — a drawing room: easels, plaster busts, a table with a loaf of bread; the artist's dog ————
export function w1(t, { breadOut = 0 } = {}) {
  wall('#c8d8c0'); for (let x = -800; x < X1; x += 400) shape(rr(x + 60, 260, 260, 340, 10), { fill: '#f1e3c2', lw: 6, shade: () => stroke(spline([[x + 100, 520], [x + 160, 380], [x + 220, 460], [x + 290, 340]], false), 4, { line: '#7a7a82' }) });   // framed drawings
  shape(rect(X0, FLOOR - 110, X1 - X0, 70), { fill: '#8a5a34', lw: 6 });
  plank('#a87a4a', '#8a5a34');
  // an easel with a drawing, the artist
  stroke([[1560, FLOOR - 40], [1640, FLOOR - 760]], 12); stroke([[1720, FLOOR - 40], [1640, FLOOR - 760]], 12); stroke([[1640, FLOOR - 40], [1640, FLOOR - 700]], 10);
  shape(rr(1500, FLOOR - 700, 280, 340, 6), { fill: '#fbfaf6', lw: 6, shade: () => stroke(spline([[1540, FLOOR - 420], [1600, FLOOR - 600], [1680, FLOOR - 520], [1740, FLOOR - 640]], false), 4, { line: '#4a4a52' }) });
  if (!VIEW.ins) figure(1880, FLOOR - 30, .8, t, { era: 'georgian', hat: null, face: -1, arms: -1, skin: '#f2c9a0', sm: .4 });
  // the table: paper, the loaf
  box(860, FLOOR - 230, 440, 34, '#6e4426', 8); for (const lx of [890, 1270]) stroke([[lx, FLOOR - 196], [lx, FLOOR - 40]], 12);
  loaf(1200, FLOOR - 232, .7);
  shape(ell(1300, 380, 60, 70, 24), { fill: '#f4f1ea', lw: 6 }); shape(rr(1260, 440, 80, 60, 8), { fill: '#e8e4dc', lw: 5 });   // a plaster bust on a shelf
}
export function breadIns(t, u) {   // insert: a ball of bread rolled on the drawing: the grey powder sticks to it
  fillOnly(rect(-2000, -2000, 5000, 6000), '#6e4426', { boil: 0 });
  shape(rr(120, 520, 840, 1000, 10), { fill: '#fbfaf6', lw: 8 });
  const clean = clamp(u * 1.3), rub = Math.sin(t * 14) * 120;
  for (let k = 0; k < 6; k++) stroke(spline([[200, 700 + k * 90], [400, 660 + k * 90], [600, 720 + k * 90], [880, 680 + k * 90]], false), 14, { line: `rgba(90,90,100,${k > 2 ? .8 : .8 * (1 - clean)})` });
  push(); translate(540 + rub, 860); scale(4); breadBall(0, 0, 1); for (let k = 0; k < 5; k++) fillOnly(ell(-14 + k * 7, -4 + (k % 2) * 8, 2.5, 2, 6), `rgba(90,90,100,${clean})`, { boil: .1 }); pop();
  text('MIE DE PAIN', 540, 420, { font: '400 66px Bungee', fill: '#fff', outlineW: 12 });
  if (u > .4) text('LA POUDRE DU CRAYON COLLE !', 540, 1340, { font: '400 40px Bungee', fill: '#ffe24a', outlineW: 10 });
}

// ———— w2: London 1770 — an instrument maker's shop: a globe, a telescope, a barometer; cubes of rubber in a box ————
export function w2(t, { spin = 0 } = {}) {
  wall('#2f4a5a'); shape(rect(X0, 760, X1 - X0, 580), { fill: '#6e4426', lw: 6 }); for (let x = -800; x < X1; x += 200) stroke(rr(x + 20, 800, 160, 500, 8), 4, { line: '#5a361e' });
  plank('#5a361e', '#4a2a16');
  shape(rr(-200, 200, 700, 80, 10), { fill: '#e9b949', lw: 6, shade: () => text('E. NAIRNE · INSTRUMENTS', 150, 240, { font: '400 36px Bungee', fill: '#2a2430' }) });
  // the counter, a box of cubes
  if (!VIEW.ins) figure(1500, FLOOR - 120, .76, t, { era: 'georgian', hat: null, top: '#3a3a6a', topS: '#2a2a50', face: -1, arms: -.6, skin: '#f2c9a0', sm: .5 });   // Nairne, behind the counter
  box(1100, FLOOR - 330, 800, 50, '#3a2418', 10); box(1120, FLOOR - 280, 760, 240, '#4a2a16', 10);
  box(1460, FLOOR - 400, 200, 70, '#c9a46a', 8); for (let k = 0; k < 4; k++) cube(1490 + k * 44, FLOOR - 410, .5);
  // the globe on a stand (it spins when hit)
  push(); translate(1800, FLOOR - 520); stroke([[0, 120], [0, 380]], 12); shape(ell(0, 0, 120, 120, 40), { fill: '#7ac0f0', lw: 7 });
  for (let k = 0; k < 3; k++) { const ph = (t * (1 + 8 * spin) + k * 1.2) % (2 * Math.PI); const cx = Math.cos(ph) * 80; if (Math.sin(ph) > -.2) fillOnly(ell(cx, -30 + k * 30, 30 * Math.abs(Math.sin(ph)) + 8, 24, 12), '#4f9a3a', { boil: .2 }); }
  stroke(arc(0, 0, 140, 140, -2.4, .8, 20), 8, { line: '#e9b949' }); pop();
  // a telescope on a tripod
  push(); translate(500, FLOOR - 560); rotate(-.35); shape(rr(-200, -30, 400, 60, 20), { fill: '#e9b949', lw: 6 }); shape(rr(180, -40, 60, 80, 10), { fill: '#c98e4a', lw: 5 }); pop();
  for (const lx of [420, 500, 580]) stroke([[500, FLOOR - 540], [lx, FLOOR - 40]], 8);
}
export function swapIns(t, u) {   // insert: the hand reaches for the bread… and takes a cube of rubber instead
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a2418', { boil: 0 });
  push(); translate(340, 1100); scale(2.4); breadBall(0, 0, 1.4); pop();
  push(); translate(740, 1100); scale(2.4); cube(0, 0, 1.4); pop();
  text('PAIN ?', 340, 860, { font: '400 54px Bungee', fill: '#f6e6c4', outlineW: 10 });
  text('CAOUTCHOUC !', 740, 860, { font: '400 54px Bungee', fill: '#ffb060', outlineW: 10 });
  const k = ss(clamp((u - .2) / .4)); stroke(spline([[540, 1700], [lerp(380, 760, k), 1400], [lerp(340, 740, k), 1200]], false), 60, { line: '#f2c9a0' });
  if (u > .6) stroke(ell(740, 1100, 160, 160, 30), 10, { line: '#7affc8' });
}

// ———— w3: USA 1839 — Goodyear's kitchen: a hot iron stove, pots, a jar of sulphur; a rubber raincoat melting on its hook ————
export function w3(t, { melt = 1 } = {}) {
  wall('#e8d0a0', '#d8c090', 140);
  plank('#8a5a34', '#6e4426');
  shape(rr(140, 300, 360, 400, 10), { fill: '#ffe8a8', lw: 8, shade: () => { fillOnly(ell(320, 420, 60, 60, 20), '#ffb02e', { boil: .2 }); } }); stroke([[320, 300], [320, 700]], 6);   // a window: a hot summer sun
  // the raincoat, melting
  push(); translate(240, 0); stroke([[760, 340], [760, 380]], 8); const d = 60 * melt * (.8 + .2 * Math.sin(t * 2));
  shape(spline([[700, 380], [820, 380], [860, 600 + d], [820, 820 + d * 1.6], [760, 760 + d * 2], [700, 840 + d * 1.4], [660, 600 + d]]), { fill: '#8a6a2a', lw: 6, shade: () => fillOnly(ell(740, 520, 30, 80, 12), 'rgba(255,255,255,.2)', { boil: .2 }) });
  for (let k = 0; k < 3; k++) { const v = ((t * .7 + k / 3) % 1); fillOnly(ell(700 + k * 50, 860 + d * 1.5 + v * 400, 10, 16, 8), `rgba(138,106,42,${1 - v})`, { boil: .1 }); } pop();
  // the stove
  box(1300, FLOOR - 520, 440, 480, '#2a2430', 16); shape(rr(1340, FLOOR - 380, 160, 120, 10), { fill: '#3a3340', lw: 5 }); fillOnly(rr(1360, FLOOR - 360, 120, 80, 8), `rgba(255,${120 + 40 * Math.sin(t * 9)},40,.9)`, { boil: .3 });
  stroke([[1660, FLOOR - 520], [1660, -200]], 40); shape(ell(1420, FLOOR - 540, 90, 24, 16), { fill: '#3a3340', lw: 5 });
  box(1880, FLOOR - 330, 300, 40, '#8a5a34', 8); shape(rr(1920, FLOOR - 440, 90, 110, 14), { fill: '#ffe24a', lw: 5, shade: () => text('S', 1965, FLOOR - 385, { font: '400 44px Bungee', fill: '#2a2430' }) });   // sulphur
  if (!VIEW.ins) figure(1920, FLOOR - 30, .78, t, { era: 'victorian', hat: null, top: '#5a4a3a', topS: '#4a3a2c', hairC: '#3a2416', skin: '#f2c9a0', face: -1, arms: -.8, sm: .4 });   // Goodyear
}
export function stoveIns(t, u) {   // insert: a sticky lump falls on the hot stove: it sizzles, and comes out solid
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1a1420', { boil: 0 });
  shape(rr(40, 800, 1000, 400, 20), { fill: '#2a2430', lw: 8 }); fillOnly(rr(120, 840, 840, 60, 10), `rgba(255,${120 + 40 * Math.sin(t * 9)},40,.7)`, { boil: .3 });
  const fall = clamp(u / .25), ck = clamp((u - .3) / .4), y = lerp(300, 760, fall * fall);
  const col = `rgb(${lerp(176, 50, ck)},${lerp(122, 44, ck)},${lerp(58, 56, ck)})`;
  shape(spline([[460, y], [500, y - 70 + 30 * ck], [580, y - 80 + 30 * ck], [630, y - 20], [600, y + 10], [480, y + 10]]), { fill: col, lw: 7 });
  if (ck < 1) for (let k = 0; k < 3; k++) stroke(spline([[480 + k * 50, y + 10], [490 + k * 50, y + 60 * (1 - ck)], [470 + k * 50, y + 100 * (1 - ck)]], false), 8, { line: col });
  if (fall >= 1) for (let k = 0; k < 6; k++) { const v = ((t * 1.4 + k / 6) % 1); fillOnly(ell(420 + k * 50 + Math.sin(v * 6 + k) * 20, 700 - v * 400, 24 + 30 * v, 18 + 20 * v, 10), `rgba(220,220,230,${.6 * (1 - v)})`, { boil: .4 }); }
  text(ck < .5 ? 'COLLANT…' : 'SOLIDE !', 540, 220, { font: '400 76px Bungee', fill: ck < .5 ? '#ffb060' : '#7affc8', outlineW: 14 });
  text('+ SOUFRE + CHALEUR', 540, 1250, { font: '400 46px Bungee', fill: '#ffe24a', outlineW: 10 });
}

// ———— w4: Philadelphia 1858 — a stationer's shop: drawers of pencils, rolls of paper, a counter ————
export function w4(t) {
  wall('#e8e0c8'); for (let x = -800; x < X1; x += 160) for (let y = 260; y < FLOOR - 200; y += 120) shape(rr(x + 10, y, 140, 100, 6), { fill: '#a8703a', lw: 4, shade: () => shape(ell(x + 80, y + 50, 10, 10, 8), { fill: '#e9b949', lw: 3 }) });
  plank('#6e4426', '#5a361e');
  if (!VIEW.ins) figure(1700, FLOOR - 120, .76, t, { era: 'victorian', hat: null, hairC: '#2a1810', skin: '#f2c9a0', face: -1, arms: -.7, sm: .6 });   // Lipman, behind the counter
  box(1200, FLOOR - 330, 700, 50, '#5a361e', 10); box(1220, FLOOR - 280, 660, 240, '#6e4426', 10);
  for (let k = 0; k < 6; k++) pencil(1300 + k * 40, FLOOR - 380, .5, -1.5);
  shape(rr(-100, 140, 620, 90, 10), { fill: '#2a2430', lw: 6, shade: () => text('PAPETERIE · 1858', 210, 185, { font: '400 40px Bungee', fill: '#e9b949' }) });
}
export function titleProp(t) { pencil(0, 0, .55, t * 2); }
