// scenes.js — « L'histoire de la calculatrice » (formule DÉFI) : la calculatrice de Malik est « morte » ; Papy le défie :
// Malik calcule avec les machines d'autrefois, Papy de tête. L'abaque et les cailloux de Rome, le boulier chinois, la pascaline de 1642,
// la calculatrice de poche de 1971. Un événement par époque (le pigeon voleur de caillou, les boules qui s'envolent, les roues qui
// tintent, Papy plus rapide que la machine), un gag récurrent (la tête de Papy fume de plus en plus à chaque calcul de tête).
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
const LCD = '#b8c8a0';

// ———— the props ————
export function calc(x, y, s = 1, a = 0, { on = 1, str = '0.', solar = 1 } = {}) {   // a pocket calculator, no brand: grey body, a solar strip, a green LCD
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-110, -170, 220, 340, 24), { fill: '#4a4652', lw: 6, shade: () => fillOnly(rect(-110, -170, 40, 340), 'rgba(255,255,255,.1)', { boil: 0 }) });
  if (solar) shape(rr(-60, -156, 120, 26, 4), { fill: '#3a2a3a', lw: 3, shade: () => { for (let k = 1; k < 4; k++) stroke([[-60 + k * 30, -156], [-60 + k * 30, -130]], 2, { line: '#6a4a5a' }); } });
  shape(rr(-90, -120, 180, 70, 8), { fill: on ? LCD : '#8a9480', lw: 4 });
  if (on) text(str, 80, -84, { font: '400 46px VT323', fill: '#1d2418', align: 'right' });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) shape(rr(-88 + c * 46, -30 + r * 46, 38, 36, 8), { fill: c === 3 ? '#ff9a3c' : '#e9e4d6', lw: 3 });
  pop();
}
export function pebble(x, y, s = 1, c = '#d8d0c0') { shape(ell(x, y, 16 * s, 12 * s, 10), { fill: c, lw: 3 }); }
export function abaqueTable(x, y, s = 1, n = 0, gap = -1) {   // a Roman counting table: lines carved in the stone, pebbles in rows
  push(); translate(x, y); scale(s);
  box(-260, -40, 520, 40, '#d8cfb8', 6); for (const lx of [-230, 210]) shape(rr(lx, 0, 20, 240, 4), { fill: '#c8bfa8', lw: 5 });
  for (let k = 0; k < 4; k++) stroke([[-240, -36 + k * 0], [240, -36]], 0);
  for (let i = 0; i < n; i++) { if (i === gap) continue; const col = i % 10, row = Math.floor(i / 10); pebble(-200 + col * 44, -52 - row * 26, 1, i >= 12 ? '#e8b080' : '#d8d0c0'); }
  pop();
}
export function abacus(x, y, s = 1, a = 0, { beads = 1, t = 0, shake = 0, val = [3, 5] } = {}) {   // a Chinese abacus: wooden frame, 7 rods, a bar; 2 beads above, 5 below
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-200, -120, 400, 240, 10), { fill: 'rgba(0,0,0,0)', lw: 14, line: '#6e4426' }); stroke([[-196, -50], [196, -50]], 10, { line: '#6e4426' });
  for (let r = 0; r < 7; r++) { const rx = -150 + r * 50; stroke([[rx, -116], [rx, 116]], 3, { line: '#c0a070' });
    if (!beads) continue;
    const j = shake ? Math.sin(t * 30 + r) * 10 : 0;
    for (let k = 0; k < 2; k++) shape(ell(rx, -100 + k * 26 + j, 22, 11, 12), { fill: '#a83a2a', lw: 3 });
    for (let k = 0; k < 5; k++) shape(ell(rx, -26 + k * 26 + (k < (r === 5 ? val[0] : r === 6 ? val[1] : 0) ? -10 : 14) + j, 22, 11, 12), { fill: '#a83a2a', lw: 3 }); }
  pop();
}
export function bead(x, y, s = 1) { shape(ell(x, y, 22 * s, 11 * s, 12), { fill: '#a83a2a', lw: 3 }); }
export function pascaline(x, y, s = 1, str = '000125', spin = 0, t = 0) {   // Pascal's machine: a brass box, six toothed wheels, six windows
  push(); translate(x, y); scale(s);
  shape(rr(-330, -150, 660, 300, 16), { fill: '#c99a3a', lw: 7, shade: () => { fillOnly(rect(-330, -150, 660, 30), 'rgba(255,255,255,.25)', { boil: 0 }); fillOnly(rect(-330, 110, 660, 40), 'rgba(80,50,10,.2)', { boil: 0 }); } });
  for (let k = 0; k < 6; k++) { const cx = -275 + k * 110;
    shape(rr(cx - 34, -126, 68, 56, 6), { fill: '#fbf2dc', lw: 4 }); text(str[k] || '0', cx, -96, { font: '400 44px VT323', fill: INK });
    push(); translate(cx, 34); rotate((k >= 3 ? spin : 0) * (1 + k * .3) + k); shape(ell(0, 0, 46, 46, 20), { fill: '#e0b24a', lw: 4 }); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU; dot(Math.cos(a) * 32, Math.sin(a) * 32, 5, '#6e4426'); } shape(ell(0, 0, 10, 10, 8), { fill: '#6e4426', lw: 3 }); pop(); }
  pop();
}
export function steam(x, y, t, n = 1, s = 1) {   // Papy's head is thinking hard: puffs from the top of his head
  for (let k = 0; k < n * 2; k++) { const v = (t * .9 + k / (n * 2)) % 1, sx = (hash(k) - .5) * 80 * s; fillOnly(ell(x + sx + Math.sin(v * 8 + k) * 14 * s, y - v * 220 * s, (16 + v * 36) * s, (14 + v * 30) * s, 12), `rgba(250,250,255,${(1 - v) * .85})`, { boil: .3 }); }
}

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a Roman hand pushes pebbles across a counting table ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8dcc0', { boil: 0 });
  push(); translate(540, 1050); scale(lerp(1, 1.08, u));
  shape(rr(-460, -200, 920, 400, 20), { fill: '#d8cfb8', lw: 8 }); for (let k = 0; k < 5; k++) stroke([[-420, -150 + k * 75], [420, -150 + k * 75]], 4, { line: '#b8ae98' });
  const n = 3 + Math.floor(clamp(u * 1.4) * 6);
  for (let i = 0; i < n; i++) pebble(-360 + (i % 6) * 70, -110 + Math.floor(i / 6) * 75 + 75, 1.6);
  const hx = -360 + (n % 6) * 70, hy = -110 + Math.floor(n / 6) * 75 + 75 - 20;
  shape(spline([[hx - 30, hy], [hx - 10, hy - 50], [hx + 40, hy - 60], [hx + 300, hy - 140], [hx + 360, hy - 60], [hx + 60, hy + 30]]), { fill: '#a8714a', lw: 6 });
  shape(rr(hx + 280, hy - 200, 300, 200, 40), { fill: '#f1e3c2', lw: 6 });
  pebble(hx, hy + 10, 1.6);
  pop();
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('CALCULUS', 0, 0, { font: '400 92px Bungee', fill: '#fff', outlineW: 14 });
  text('= UN CAILLOU !', 0, 110, { font: '400 70px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Rome, 2 000 years ago — a forum: columns, a red-roofed portico, merchants' tables, pigeons ————
export function pigeon(x, y, t, s = 1, f = 1, flyK = 0) {
  push(); translate(x, y); scale(s * f, s);
  shape(ell(0, -30, 46, 30, 16), { fill: '#8a8f98', lw: 4 }); shape(ell(36, -62, 20, 18, 12), { fill: '#8a8f98', lw: 4 }); fillOnly(ell(40, -64, 4, 4, 6), INK);
  shape([[54, -60], [70, -56], [54, -52]], { fill: '#e8a04a', lw: 3 });
  const w = flyK ? Math.sin(t * 40) * 40 : 0; shape([[-10, -40], [-60, -70 - w], [-20, -26]], { fill: '#6a6f78', lw: 4 });
  if (!flyK) for (const lx of [-8, 8]) stroke([[lx, -4], [lx, 4]], 4, { line: '#e8a04a' });
  pop();
}
export function w1(t, { table = 1 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(ell(2000, 150, 110, 110, 30), '#ffe680', { boil: .2 });
  shape([[-700, 140], [400, -40], [1500, 140]], { fill: '#c8503a', lw: 7 }); shape(rect(-640, 140, 2080, 60), { fill: '#f1e3c2', lw: 6 });
  for (let k = 0; k < 7; k++) { const x = -560 + k * 320; shape(rr(x, 200, 60, FLOOR - 240, 6), { fill: '#f4f1ea', lw: 6, shade: () => { for (let j = 1; j < 4; j++) stroke([[x + j * 15, 210], [x + j * 15, FLOOR - 60]], 2, { line: '#d8d0c0' }); } }); }
  gnd('#d8cfb8'); for (let x = -800; x < X1; x += 180) stroke([[x, FLOOR - 40], [x + 60, 2400]], 3, { line: '#c0b8a0' });
  if (table) abaqueTable(1400, FLOOR - 280, 1, 14);
  pigeon(2050, FLOOR - 40, t, 1, -1); pigeon(-200, FLOOR - 40, t, .9, 1);
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#d8d0c0', belt: '#c22f3a', skin: '#d8a070', hairC: '#2a1a10', face: -1, arms: -.6, sm: .5 });
}

// ———— w2: China, 500 years ago — a merchant's shop: red pillars, lanterns, a counter, rolls of silk ————
export function lantern(x, y, t, s = 1) { push(); translate(x, y); rotate(.05 * Math.sin(t * 2 + x)); scale(s); stroke([[0, -120], [0, -60]], 3); shape(ell(0, 0, 54, 64, 20), { fill: '#e8452f', lw: 5 }); shape(rr(-30, -70, 60, 14, 4), { fill: '#e9b949', lw: 3 }); shape(rr(-30, 56, 60, 14, 4), { fill: '#e9b949', lw: 3 }); stroke([[0, 70], [0, 120]], 4, { line: '#e9b949' }); pop(); }
export function w2(t, { counter = 1 } = {}) {
  wall('#f1d8a8'); fillOnly(rect(X0, -1200, X1 - X0, 600), '#3a2a2a', { boil: 0 });
  shape([[X0, -600], [X1, -600], [X1, -520], [X0, -520]], { fill: '#2f6a4a', lw: 6 });
  for (let k = 0; k < 6; k++) shape(rr(-700 + k * 560, -560, 70, FLOOR - 480 + 560, 8), { fill: '#b8302a', lw: 6 });
  for (let k = 0; k < 6; k++) lantern(-380 + k * 560, 180, t);
  for (let k = 0; k < 5; k++) shape(rr(-500 + k * 90, 700, 80, 240, 30), { fill: ['#e9b949', '#2fbf9b', '#7b4fd1', '#ff7a9a', '#3fb6e8'][k], lw: 4 });   // rolls of silk
  plank('#8a5a34', '#6e4426');
  if (counter) { box(1150, FLOOR - 340, 900, 300, '#8a4a2a', 8); if (counter === 1) abacus(1600, FLOOR - 440, .5); }
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'chinese', skin: '#e0b088', hairC: '#1d1820', face: -1, arms: -.7, sm: .5 });
}

// ———— w3: France, 1642 — Rouen: a panelled study; a desk with ledgers and coins; Pascal and his father ————
export function w3(t, { machine = 1 } = {}) {
  wall('#8a5a34', '#7a4a24', 220); for (let k = 0; k < 6; k++) shape(rr(-700 + k * 440, 300, 340, 600, 8), { fill: '#9a6a40', lw: 4 });
  shape(rr(400, 140, 300, 420, 150), { fill: '#bfe0f4', lw: 7 }); stroke([[550, 140], [550, 560]], 6); stroke([[400, 360], [700, 360]], 6);
  plank('#6e4426', '#5a361e');
  box(1100, FLOOR - 320, 900, 40, '#5a361e', 6); for (const lx of [1130, 1960]) stroke([[lx, FLOOR - 280], [lx, FLOOR - 40]], 18, { line: '#5a361e' });
  for (let k = 0; k < 3; k++) shape(rr(1700 + k * 12, FLOOR - 400 + k * 26, 200, 30, 4), { fill: ['#7a2a2a', '#2f4a6a', '#5a4a2a'][k], lw: 4 });
  for (let k = 0; k < 6; k++) shape(ell(1200 + k * 30, FLOOR - 330, 18, 8, 10), { fill: '#e9b949', lw: 3 });
  if (machine) pascaline(1450, FLOOR - 400, .42, '000125');
  if (!VIEW.ins) { figure(2200, FLOOR - 30, .78, t, { era: 'georgian', hat: null, wig: '#5a3a1e', top: '#2a2430', topS: '#1d1820', vest: '#f4f1ea', skin: '#f2c9a0', face: -1, arms: -.5, sm: .5 });   // Pascal, 19
    figure(-500, FLOOR - 30, .8, t, { era: 'georgian', hat: 'tricorn', wig: '#d8d0c0', top: '#5a2a2a', topS: '#4a1e1e', skin: '#f2c9a0', face: 1, arms: -.3, sm: .2 }); }   // his father
}
export function pascalIns(t, u) {   // insert: the last wheel goes 9 → 0 and pushes the next one: the carry, done by the machine
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a361e', { boil: 0 });
  const k = ss(clamp((u - .25) / .3)), str = k < .5 ? '000129' : '000130';
  pascaline(540, 900, 1.5, str, k * 3, t);
  text('PASCALINE · 1642', 540, 420, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 12 });
  if (k >= 1) text('9 → 0, ET +1 À CÔTÉ !', 540, 1230, { font: '400 50px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— w4: Japan, 1971 — an electronics shop: bright shelves of the new pocket calculators, a glass counter ————
export function w4(t) {
  wall('#f4f1ea'); fillOnly(rect(X0, -1200, X1 - X0, 500), '#ff7a9a', { boil: 0 });
  for (let r = 0; r < 3; r++) { shape(rect(-700, 260 + r * 260, 2000, 20), { fill: '#c0c4cc', lw: 4 }); for (let k = 0; k < 9; k++) calc(-600 + k * 220, 190 + r * 260, .38, 0, { on: (k + r) % 3 === 0, str: ['8888', '3.14', '42'][(k + r) % 3], solar: 0 }); }
  plank('#e9e4d6', '#d3ccb9');
  shape(rr(1200, FLOOR - 340, 900, 300, 10), { fill: 'rgba(190,230,255,.7)', lw: 6 }); for (let k = 0; k < 3; k++) calc(1350 + k * 260, FLOOR - 210, .4, -1.45, { on: 0, solar: 0 });
  if (!VIEW.ins) figure(2250, FLOOR - 30, .78, t, { era: 'fifties', top: '#3f5bd6', topS: '#2f4ab0', skin: '#e0b088', hairC: '#1d1820', face: -1, arms: -.6, sm: .6 });
}

// ———— home: at the window, the solar calculator wakes up ————
export function solarIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe0f4', { boil: 0 }); fillOnly(ell(880, 300, 160, 160, 30), '#ffe680', { boil: .2 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t * .3; stroke([[880 + Math.cos(a) * 190, 300 + Math.sin(a) * 190], [880 + Math.cos(a) * 250, 300 + Math.sin(a) * 250]], 8, { line: '#ffe24a' }); }
  shape(rect(-100, 1300, 1300, 700), { fill: '#f6efe0', lw: 8 });
  const on = u > .35; calc(540, 1050, 2.2, -.05, { on, str: on ? (u > .6 ? '108' : '0.') : '' });
  if (on) text('ELLE MARCHE !', 540, 560, { font: '400 76px Bungee', fill: '#3157d6', outlineW: 0 });
}
export function titleProp(t) { calc(0, 0, .3, t * 2, { str: '108' }); }
