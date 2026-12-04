// scenes.js — « L'histoire du verre » (formule PANNE) : Malik a cassé son verre et il a soif ; dans chaque époque il récupère un
// ingrédient de la recette : sable + cendres (Mésopotamie, les premières perles), le souffle (Rome, le verre soufflé), la transparence
// (Venise, le cristallo de Barovier), le moule (États-Unis, années 1820, le verre pressé). Un événement par époque (boire dans une perle,
// la boule géante, l'eau versée dans un verre invisible… sur Papy, la pile de verres qui penche), un gag récurrent (la jauge de soif).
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

// ———— the props ————
export function glass(x, y, s = 1, a = 0, { water = 0, clear = 1, col = 'rgba(200,235,255,.45)', kind = 'tumbler' } = {}) {   // origin at the base
  push(); translate(x, y); rotate(a); scale(s);
  const lw = clear < .5 ? 2 : 5, line = clear < .5 ? 'rgba(27,20,34,.18)' : INK;
  if (kind === 'goblet') {
    shape([[-60, -260], [60, -260], [46, -150], [0, -120], [-46, -150]], { fill: col, lw, line, shade: () => { if (water) fillOnly(rect(-70, -260 + 140 * (1 - water), 140, 140), 'rgba(90,170,255,.55)', { boil: .2 }); } });
    stroke([[0, -120], [0, -20]], lw + 2, { line }); shape(ell(0, -10, 50, 12, 14), { fill: col, lw, line });
  } else {
    shape([[-60, -200], [60, -200], [48, 0], [-48, 0]], { fill: col, lw, line, shade: () => { if (water) fillOnly(rect(-70, -200 + 200 * (1 - water), 140, 210), 'rgba(90,170,255,.55)', { boil: .2 }); fillOnly(rect(-50, -190, 14, 170), 'rgba(255,255,255,.6)', { boil: .1 }); if (kind === 'pressed') for (let k = 0; k < 5; k++) stroke([[-44 + k * 22, -60], [-40 + k * 20, -4]], 3, { line: 'rgba(255,255,255,.7)' }); } });
  }
  pop();
}
export function shards(x, y, s = 1) { push(); translate(x, y); scale(s); for (const [px, py, a] of [[-90, 0, .3], [-20, 10, -.5], [60, -4, 1.1], [120, 8, -.2], [10, -20, 2]]) { push(); translate(px, py); rotate(a); shape([[-30, 0], [10, -26], [34, 6], [0, 14]], { fill: 'rgba(200,235,255,.6)', lw: 4 }); pop(); } fillOnly(ell(20, 20, 200, 30, 20), 'rgba(90,170,255,.4)', { boil: .2 }); pop(); }
export function fire(x, y, t, s = 1) {
  push(); translate(x, y); scale(s);
  const f = Math.floor(t * 12) % 3;
  shape(spline([[-60, -10], [-50, -80 - f * 10], [-14, -60], [0, -150 + f * 8], [24, -70], [50, -100 - f * 6], [60, -10]]), { fill: '#ff9a3c', lw: 5 });
  shape(spline([[-30, -10], [-20, -60], [0, -90 + f * 6], [20, -60], [30, -10]]), { fill: '#ffe24a', lw: 0, stroke: false });
  pop();
}
export function furnace(x, y, t, s = 1) {   // a domed clay furnace with a glowing mouth
  push(); translate(x, y); scale(s);
  shape(spline([[-200, 0], [-190, -220], [-100, -330], [100, -330], [190, -220], [200, 0]]), { fill: '#b8603a', lw: 7, shade: () => { for (let k = 0; k < 4; k++) stroke([[-180, -60 - k * 60], [180, -60 - k * 60]], 3, { line: '#9a4a2a' }); } });
  const f = .8 + .2 * Math.sin(t * 9);
  shape(rr(-70, -170, 140, 120, 60), { fill: `rgba(255,${140 + 60 * f},60,1)`, lw: 6 }); fillOnly(ell(0, -110, 40 * f, 34 * f, 14), '#ffe680', { boil: .2 });
  pop();
}
export function bubble(x, y, r, t) { shape(ell(x, y, r, r * .92, 30), { fill: '#ffb050', lw: 6, shade: () => { fillOnly(ell(x - r * .3, y - r * .35, r * .25, r * .18, 12), 'rgba(255,255,220,.8)', { boil: .2 }); fillOnly(ell(x + r * .2, y + r * .3, r * .7, r * .5, 16), 'rgba(255,120,40,.35)', { boil: .2 }); } }); }
export function pipe(x0, y0, x1, y1) { stroke([[x0, y0], [x1, y1]], 12, { line: '#5a5f6a' }); }
export function bead(x, y, r = 20, col = '#3fb6e8') { shape(ell(x, y, r, r, 14), { fill: col, lw: 4, shade: () => fillOnly(ell(x - r * .3, y - r * .3, r * .3, r * .25, 8), 'rgba(255,255,255,.7)', { boil: .1 }) }); fillOnly(ell(x, y, r * .25, r * .25, 8), '#1d1820', { boil: .1 }); }
export function press(x, y, t, s = 1, k = 0) {   // a cast-iron press: a lever, a plunger, a mould
  push(); translate(x, y); scale(s);
  box(-160, -60, 320, 60, '#3a3340', 6); shape(rr(-90, -170, 180, 110, 10), { fill: '#5a5f6a', lw: 6 });
  for (const lx of [-140, 120]) shape(rr(lx, -520, 20, 470, 4), { fill: '#3a3340', lw: 5 });
  const py = -380 + 160 * k; shape(rr(-50, py, 100, 120, 8), { fill: '#8a8f98', lw: 5 }); shape(rr(-150, -540, 300, 40, 8), { fill: '#3a3340', lw: 6 });
  stroke([[0, -520], [0, py]], 14, { line: '#5a5f6a' }); stroke([[130, -530], [360, -640 + 200 * k]], 16, { line: '#3a3340' }); shape(ell(360, -640 + 200 * k, 24, 24, 12), { fill: '#e8452f', lw: 5 });
  pop();
}

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: sand + fire = a glowing drop of glass ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2450', { boil: 0 });
  push(); translate(540, 1150); scale(lerp(1, 1.08, u));
  fillOnly(rect(-1000, 100, 2000, 900), '#e8c890', { boil: 0 }); stroke([[-1000, 100], [1000, 100]], 6);
  shape(spline([[-300, 100], [-200, -10], [-60, -40], [60, -20], [160, 100]]), { fill: '#f0d8a0', lw: 6, shade: () => { for (let k = 0; k < 30; k++) dot(-260 + hash(k) * 400, 70 - hash(k + 4) * 90, 3, '#c8a860'); } });
  fillOnly(ell(0, 60, 360, 120, 30), 'rgba(255,170,80,.25)', { boil: .2 });
  fire(-60, 110, t, 1.4); fire(80, 110, t + .3, 1.1);
  const k = ss(clamp((u - .3) / .4)); if (k > 0) { fillOnly(ell(0, -260, 140 * k, 140 * k, 20), 'rgba(255,200,90,.35)', { boil: .3 }); shape(ell(0, -260, 60 * k, 70 * k, 20), { fill: '#ffb050', lw: 6 }); }
  pop();
  push(); translate(540, 340); scale(.95 + .05 * Math.sin(t * 6));
  text('SABLE + FEU', 0, 0, { font: '400 80px Bungee', fill: '#fff', outlineW: 14 });
  text('= VERRE ?', 0, 110, { font: '400 84px Bungee', fill: '#7ac0f0', outlineW: 14 });
  pop();
}
export function brokenIns(t, u) {   // home: the glass on the floor, in pieces, a puddle
  fillOnly(rect(-2000, -2000, 5000, 6000), '#a67c52', { boil: 0 }); for (let k = 0; k < 6; k++) stroke([[-100, 300 + k * 260], [1200, 320 + k * 260]], 4, { line: '#8c6440' });
  const k = ss(clamp(u / .25));
  if (k < 1) glass(540, lerp(500, 1050, k * k), 2.4, k * 2, { water: .7 });
  else shards(540, 1050, 2.4);
  if (k >= 1 && u < .7) text('CRAC !', 540, 520, { font: '400 110px Bungee', fill: '#ff7a6b', outlineW: 16 });
  if (u >= .7) text('J’AI SOIF !', 540, 520, { font: '400 90px Bungee', fill: '#fff', outlineW: 16 });
}

// ———— w1: Mesopotamia, 4 500 years ago — a mud-brick workshop by the river; palms; a furnace; bowls of sand and ash ————
export function palm(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-16, 0], [-10, -300], [10, -560], [26, -560], [20, -300], [16, 0]]), { fill: '#a8703a', lw: 6 }); for (const a of [-2.6, -2.1, -1.5, -1, -.5]) { push(); translate(18, -560); rotate(a); shape(spline([[0, 0], [100, -40], [220, -10], [100, 10]]), { fill: '#4f9a3a', lw: 5 }); pop(); } pop(); }
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(ell(300, 200, 110, 110, 30), '#ffe680', { boil: .2 });
  for (const [x, s] of [[-500, 1], [-150, .85], [2350, 1]]) palm(x, FLOOR - 40, s);
  shape(rr(400, 200, 1100, FLOOR - 240, 10), { fill: '#d8a868', lw: 7, shade: () => { for (let y = 260; y < FLOOR - 60; y += 70) for (let x = 400 + ((y / 70) % 2) * 60; x < 1500; x += 120) stroke(rr(x, y, 110, 60, 4), 2, { line: '#c0904e' }); } });
  gnd('#e0c088');
  furnace(1800, FLOOR - 40, t, 1);
  for (const [x, c] of [[1150, '#f0d8a0'], [1350, '#8a8f98']]) { shape([[x - 80, FLOOR - 140], [x + 80, FLOOR - 140], [x + 60, FLOOR - 50], [x - 60, FLOOR - 50]], { fill: '#b8603a', lw: 5 }); fillOnly(ell(x, FLOOR - 140, 76, 18, 14), c, { boil: .3 }); }
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'antique', hat: 'wrap', hatC: '#e9d7a8', top: '#e9d7a8', topS: '#c9b78a', skin: '#a8714a', face: -1, arms: -.6, sm: .5 });
}
export function beadIns(t, u) {   // insert: sand + plant ash → into the fire → a glowing paste → beads
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a3a2a', { boil: 0 });
  const k1 = ss(clamp(u / .25)), k2 = ss(clamp((u - .3) / .25)), k3 = ss(clamp((u - .6) / .3));
  if (k2 < 1) { shape(ell(lerp(300, 480, k1), 700, 120, 60, 20), { fill: '#f0d8a0', lw: 5 }); shape(ell(lerp(780, 600, k1), 700, 110, 56, 20), { fill: '#8a8f98', lw: 5 });
    text('SABLE', 300, 560, { font: '400 50px Bungee', fill: '#fff', outlineW: 10 }); text('+ CENDRES', 780, 560, { font: '400 50px Bungee', fill: '#fff', outlineW: 10 }); }
  if (k2 > 0) { fire(540, 1150, t, 2.4 * k2); if (k3 <= 0) shape(ell(540, 900, 140 * k2, 90 * k2, 20), { fill: '#ffb050', lw: 6 }); }
  if (k3 > 0) { const cols = ['#3fb6e8', '#2fbf9b', '#ffcf3a', '#e8452f', '#3157d6']; for (let i = 0; i < 5; i++) bead(lerp(540, 260 + i * 140, k3), 880 + Math.sin(i * 1.3) * 40, 46, cols[i]); text('DES PERLES !', 540, 560, { font: '400 70px Bungee', fill: '#ffe24a', outlineW: 14 }); }
}

// ———— w2: Rome, 2 000 years ago — a glassblower's workshop: brick arches, a furnace, shelves of blown bottles ————
export function w2(t, { blower = 1 } = {}) {
  wall('#d8a878'); for (let k = 0; k < 4; k++) { const x = -600 + k * 700; shape(spline([[x, 900], [x, 400], [x + 200, 250], [x + 400, 400], [x + 400, 900]], false), { fill: '#c08858', lw: 6 }); }
  for (let r = 0; r < 2; r++) { shape(rect(-700, 520 + r * 220, 1000, 16), { fill: '#7a4a24', lw: 4 }); for (let k = 0; k < 7; k++) shape(spline([[-640 + k * 140, 520 + r * 220], [-660 + k * 140, 450 + r * 220], [-630 + k * 140, 400 + r * 220], [-610 + k * 140, 450 + r * 220], [-620 + k * 140, 520 + r * 220]]), { fill: ['rgba(120,200,190,.7)', 'rgba(90,150,230,.7)', 'rgba(180,220,140,.7)'][k % 3], lw: 4 }); }
  plank('#a87a4a', '#8a5a34');
  furnace(1900, FLOOR - 40, t, 1.2);
  if (blower && !VIEW.ins) { figure(1450, FLOOR - 30, .78, t, { era: 'antique', hat: null, top: '#c22f3a', topS: '#9a1f2a', skin: '#d8a070', hairC: '#2a1a10', face: 1, arms: -1.4, sm: .4 }); pipe(1500, FLOOR - 590, 1720, FLOOR - 560); bubble(1760, FLOOR - 555, 46 + 6 * Math.sin(t * 2), t); }
}
export function blowIns(t, u) {   // close: the canne, the puffed cheeks, the bubble swelling
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a2430', { boil: 0 }); fillOnly(ell(900, 900, 500, 500, 30), 'rgba(255,140,60,.18)', { boil: .2 });
  const k = ss(clamp(u / .8));
  pipe(80, 900, 640, 900); bubble(640 + 90 + 150 * k, 900, 90 + 150 * k, t);
  shape(ell(40, 900, 110 + 20 * Math.sin(t * 8), 90, 20), { fill: '#d8a070', lw: 6 });
  text('FFFF…', 300, 640, { font: '400 70px Bungee', fill: '#fff', outlineW: 12 });
  if (k > .5) text('VERRE SOUFFLÉ', 540, 1180, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 12 });
}

// ———— w3: Venice, about 1450 — Murano: a canal, a Venetian arch, a showroom table with clear goblets ————
export function w3(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#f4e0c8', { boil: 0 });
  for (let k = 0; k < 5; k++) { const x = -700 + k * 620; shape(rr(x, 260, 260, 520, 130), { fill: '#7ac0ee', lw: 7, shade: () => { fillOnly(rect(x, 620, 260, 160), '#3f8ab8', { boil: .2 }); for (let j = 0; j < 3; j++) stroke([[x + 20, 660 + j * 40], [x + 120, 660 + j * 40]], 3, { line: '#bfe0f4' }); } }); stroke([[x + 130, 260], [x + 130, 780]], 5); }
  plank('#c98e8a', '#a87068');
  box(1200, FLOOR - 340, 800, 40, '#7a2a2a', 6); for (const lx of [1230, 1960]) stroke([[lx, FLOOR - 300], [lx, FLOOR - 40]], 16, { line: '#5a1e1e' });
  for (let k = 0; k < 4; k++) glass(1320 + k * 180, FLOOR - 340, .55, 0, { kind: 'goblet', clear: .3, col: 'rgba(255,255,255,.08)' });
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'medieval', top: '#2f4a6a', topS: '#203a58', hatC: '#7a2a2a', skin: '#f2c9a0', face: -1, arms: -.6, sm: .5 });   // Barovier
}
export function crystalIns(t, u) {   // insert: a goblet you can barely see; a sparkle runs along it
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3f8ab8', { boil: 0 }); for (let k = 0; k < 6; k++) stroke([[-100, 300 + k * 260 + 40 * Math.sin(t + k)], [1200, 280 + k * 260]], 6, { line: 'rgba(255,255,255,.25)' });
  glass(540, 1300, 3, 0, { kind: 'goblet', clear: .3, col: 'rgba(255,255,255,.08)' });
  const k = (u * 1.6) % 1, sx = 540 - 170 + 340 * k; for (let j = 0; j < 4; j++) { const a = j / 4 * TAU + t * 4; stroke([[sx, 560], [sx + Math.cos(a) * 40, 560 + Math.sin(a) * 40]], 6, { line: '#fff' }); }
  text('CRISTALLO', 540, 380, { font: '400 76px Bungee', fill: '#fff', outlineW: 14 });
  if (u > .4) text('…OÙ EST-IL ?', 540, 1380, { font: '400 52px Bungee', fill: '#ffe24a', outlineW: 10 });
}

// ———— w4: USA, the 1820s — a glass factory: brick walls, a big chimney through the window, the press, crates of glasses ————
export function w4(t) {
  wall('#b8604a', '#a04e3a', 120); for (let y = -900; y < FLOOR - 40; y += 60) stroke([[X0, y], [X1, y]], 2, { line: '#a04e3a' });
  shape(rr(-500, 240, 500, 420, 10), { fill: '#d8e0e8', lw: 7, shade: () => { shape(rr(-300, 300, 80, 360, 4), { fill: '#5a4a4a', lw: 4 }); fillOnly(ell(-260, 280, 60, 40, 14), 'rgba(120,110,120,.5)', { boil: .3 }); } });
  plank('#8a7a6a', '#6e5e50');
  press(1550, FLOOR - 40, t, 1, .5 + .5 * Math.sin(t * 3));
  for (let k = 0; k < 3; k++) box(1900 + k * 40, FLOOR - 200 - k * 30, 260, 160, '#a87a4a', 6);
  if (!VIEW.ins) figure(2250, FLOOR - 30, .78, t, { era: 'victorian', hat: null, top: '#4a4250', topS: '#3a3340', vest: '#8a5a34', skin: '#f2c9a0', hairC: '#6a4a2c', face: -1, arms: -.5, sm: .5 });
}

// ———— home again: the recycling bin ————
export function recycleIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe0f4', { boil: 0 });
  shape(rr(300, 700, 480, 600, 30), { fill: '#2f9a5a', lw: 8 }); shape(rr(270, 660, 540, 70, 20), { fill: '#24804a', lw: 7 });
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + t; push(); translate(540, 960); rotate(a); stroke(arc(0, 0, 120, 120, 0, 1.5, 12), 14, { line: '#fff' }); shape([[130, 20], [150, -30], [100, -10]], { fill: '#fff', lw: 0, stroke: false }); pop(); }
  const k = ss(clamp(u / .4)); if (k < 1) shards(540, lerp(200, 650, k * k), 1.4);
  text('VERRE', 540, 1200, { font: '400 70px Bungee', fill: '#fff', outlineW: 12 });
  if (u > .45) text('→ UN VERRE NEUF !', 540, 480, { font: '400 66px Bungee', fill: '#2f6a4a', outlineW: 0 });
}
export function titleProp(t) { glass(0, 50, .35, t * 2, { water: .6 }); }
