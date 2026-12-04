// scenes.js — « L'histoire du clavier » (formule DÉFI) : le clavier de Malik est en panne le jour de l'An ; défi : écrire
// « BONNE ANNÉE » avec les claviers d'autrefois — la machine de Turri (1808, le papier carbone), la boule à écrire de
// Malling-Hansen (1870), le QWERTY de Sholes (1874, les tiges qui se coincent), l'AZERTY (France, vers 1900).
// Gag récurrent : Papy souhaite la bonne année à tout le monde… avec la bise.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, typed: '', smudge: 0, jam: 0, kiss: 0, ok: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
export function page(x, y, s = 1, str = '', { smudge = 0, col = '#2a2430', w = 300 } = {}) {   // a sheet of paper with typed text
  push(); translate(x, y); scale(s);
  shape(rr(-w / 2, -200, w, 240, 4), { fill: '#fbf6e8', lw: 5 });
  if (str) text(str, 0, -130, { font: `400 ${Math.min(40, 520 / Math.max(6, str.length))}px "Courier New", monospace`, fill: col });
  if (smudge > 0) for (let k = 0; k < 9; k++) fillOnly(ell(-110 + hash(k) * 220, -170 + hash(k + 9) * 180, 26 + 20 * hash(k + 3), 18 + 14 * hash(k + 5), 10), `rgba(30,26,40,${.75 * smudge})`, { boil: .2 });
  pop(); }
const keyRow = (x0, y0, n, sz, col = '#f4f1ea', lab = '') => { for (let k = 0; k < n; k++) { shape(ell(x0 + k * sz * 1.25, y0, sz / 2, sz / 2, 10), { fill: col, lw: 3 }); if (lab[k]) text(lab[k], x0 + k * sz * 1.25, y0 + 6, { font: `800 ${sz * .55}px "Baloo 2"`, fill: '#2a2430' }); } };
export function turri(x, y, s = 1, t = 0) {   // 1808: a wooden box with brass keys and a sheet with carbon
  push(); translate(x, y); scale(s);
  shape(rr(-170, -150, 340, 150, 10), { fill: '#8a5a34', lw: 6 }); keyRow(-140, -100, 8, 28, '#e8c860'); keyRow(-124, -56, 7, 28, '#e8c860');
  pop(); }
export function ball(x, y, s = 1, t = 0, spin = 0) {   // 1870: the writing ball — a brass dome bristling with keys
  push(); translate(x, y); scale(s);
  shape(rr(-150, -60, 300, 60, 8), { fill: '#6e4426', lw: 6 });
  shape(spline([[-120, -60], [-110, -160], [-50, -220], [50, -220], [110, -160], [120, -60]]), { fill: '#c9a44a', lw: 6 });
  for (let r = 0; r < 4; r++) { const n = 7 - r, yy = -90 - r * 34; for (let k = 0; k < n; k++) { const xx = (k - (n - 1) / 2) * (200 - r * 40) / n + 8 * Math.sin(spin + r); shape(ell(xx, yy, 11, 11, 8), { fill: '#f4f1ea', lw: 3 }); stroke([[xx, yy + 10], [xx * .8, yy + 24]], 3, { line: '#7a5a1a' }); } }
  pop(); }
export function qwerty(x, y, s = 1, t = 0, { jam = 0, lab = 'QWERTYUIOP', lab2 = 'ASDFGHJKL', body = '#2a2430' } = {}) {   // a black typewriter, typebars fanned behind the platen
  push(); translate(x, y); scale(s);
  shape(rr(-170, -150, 340, 40, 16), { fill: '#3a3340', lw: 6 });   // platen
  for (let k = 0; k < 9; k++) { const a = -1.1 + k * .275; if (jam > 0 && k > 2 && k < 7) { stroke([[0, -60], [Math.sin(a * .2) * 40, -170 - k * 4]], 4, { line: '#8a8f98' }); } else stroke([[Math.sin(a) * 100, -60], [Math.sin(a) * 120, -110]], 4, { line: '#8a8f98' }); }
  if (jam > 0) fillOnly(ell(0, -190, 22, 14, 8), '#8a8f98', { boil: .2 });
  shape([[-200, 0], [200, 0], [170, -110], [-170, -110]], { fill: body, lw: 6 });
  keyRow(-160, -76, 10, 26, '#f4f1ea', lab); keyRow(-146, -38, 9, 26, '#f4f1ea', lab2);
  pop(); }
export function laptop(x, y, s = 1, t = 0, { ok = 0 } = {}) {
  push(); translate(x, y); scale(s);
  shape([[-150, 0], [150, 0], [130, -24], [-130, -24]], { fill: '#b8b0a0', lw: 5, shade: () => { for (let k = 0; k < 8; k++) fillOnly(rr(-118 + k * 30, -20, 22, 12, 3), ok ? '#e8e4d8' : '#8a8478', { boil: 0 }); } });
  shape(rr(-120, -200, 240, 176, 10), { fill: '#3a3340', lw: 6, shade: () => { fillOnly(rr(-104, -186, 208, 148, 6), '#7ac0f0', { boil: 0 }); if (ok) text('BONNE ANNÉE !', 0, -104, { font: '400 26px Bungee', fill: '#fff' }); } });
  pop(); }
export function kissFx(x, y, t, k) {   // « SMACK » — a pink heart puffs from the cheek
  if (k <= 0 || k > 1) return; push(); translate(x, y - k * 120); scale(.6 + .6 * Math.sin(k * Math.PI)); shape(spline([[0, 30], [-40, -6], [-30, -36], [0, -20], [30, -36], [40, -6]]), { fill: `rgba(255,120,160,${1 - k * .6})`, lw: 4 }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); laptop(570, 1196, .8, t, { ok: ACT.ok }); }
// ———— the hook: 1874 — a typewriter close up; the top row lights up letter by letter: Q W E R T Y ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a3340', { boil: 0 });
  push(); translate(540, 1300); scale(2.4); qwerty(0, 0, 1, t); pop();
  const n = Math.floor(clamp((u - .3) / .5) * 6.99);
  for (let k = 0; k < n; k++) { const x = 540 - 160 * 2.4 + k * 26 * 1.25 * 2.4, y = 1300 - 76 * 2.4; fillOnly(ell(x, y, 34, 34, 12), 'rgba(255,226,74,.6)', { boil: .1 }); }
  if (n > 0) text('QWERTY'.slice(0, n), 540, 820, { font: '400 120px Bungee', fill: '#ffe24a', outlineW: 14 });
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('1874 : UN DRÔLE', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('DE CLAVIER…', 0, 100, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}

// ———— w1: Italy, 1808 — a villa salon: pale yellow wall, a tall window on cypresses, a writing table with Turri's machine ————
export function w1(t) {
  wall('#f1dca0', '#e8d090', 200);
  shape(rr(-500, 220, 420, 700, 10), { fill: '#bfe0f4', lw: 8, shade: () => { for (const [cx, h] of [[-420, 380], [-300, 460], [-180, 340]]) shape(spline([[cx - 30, 920], [cx, 920 - h], [cx + 30, 920]]), { fill: '#2f6b4a', lw: 4 }); } });
  plank('#a87a4a', '#8a5a34');
  box(1100, FLOOR - 160, 500, 40, '#8a5a34', 6); for (const lx of [1120, 1580]) shape(rect(lx, FLOOR - 120, 20, 90), { fill: '#6e4426', lw: 5 });
  turri(1330, FLOOR - 160, .9, t); page(1330, FLOOR - 300, .6, ACT.typed, { smudge: ACT.smudge });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'georgian', hat: null, top: '#2f6a4a', topS: '#245a3e', wig: null, hairC: '#3a2a1e', skin: '#e8b890', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.kiss ? -.3 : .4 });   // Turri
}
export function carbonIns(t, u) {   // insert: a white sheet, a black carbon sheet slid under: the keys press — letters appear
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8d090', { boil: 0 });
  const k = ss(clamp(u / .35)); shape(rr(240, 640, 600, 700, 6), { fill: '#fbf6e8', lw: 6 }); shape(rr(240 + 40 * (1 - k), lerp(1500, 680, k), 600, 700, 6), { fill: '#2a2430', lw: 6 });
  shape(rr(220, 600, 640, 700, 6), { fill: 'rgba(251,246,232,.9)', lw: 6 }); if (u > .5) text('A B C', 540, 900, { font: '400 90px "Courier New", monospace', fill: '#2a2430' });
  text('LE PAPIER CARBONE', 540, 420, { font: '400 64px Bungee', fill: '#2a2430', outlineW: 0 });
}
// ———— w2: Copenhagen, 1870 — a school room: blue-grey wall, a map, a desk; the pastor and his writing ball ————
export function w2(t) {
  wall('#a8b8c8', '#98a8b8', 180);
  shape(rr(-400, 260, 560, 400, 6), { fill: '#e8dcc0', lw: 7, shade: () => { shape(spline([[-300, 520], [-200, 360], [-60, 400], [40, 560], [-100, 600]]), { fill: '#9ac08a', lw: 4 }); } });
  plank('#8a6a44', '#6e5034');
  box(1100, FLOOR - 160, 500, 40, '#6e4426', 6); for (const lx of [1120, 1580]) shape(rect(lx, FLOOR - 120, 20, 90), { fill: '#5a3a1e', lw: 5 });
  ball(1330, FLOOR - 160, .85, t, ACT.spin || 0); page(1520, FLOOR - 182, .4, ACT.typed, {});
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#1d1820', topS: '#141018', vest: '#1d1820', tie: '#f4f1ea', skin: '#f2c9a0', hairC: '#c8c0b0', beardC: '#c8c0b0', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.kiss ? -.3 : .4 });   // the pastor
}
// ———— w3: USA, 1874 — a workshop: brick wall, shelves of parts; Sholes at the bench with his typewriter ————
export function w3(t) {
  wall('#b8644a', null); for (let r = 0; r < 18; r++) for (let c = 0; c < 22; c++) stroke([[-800 + c * 160 + (r % 2) * 80, -400 + r * 80], [-680 + c * 160 + (r % 2) * 80, -400 + r * 80]], 3, { line: '#9a4a34' });
  for (let k = 0; k < 3; k++) { shape(rr(-500, 300 + k * 200, 600, 24, 4), { fill: '#8a5a34', lw: 5 }); for (let j = 0; j < 5; j++) shape(ell(-450 + j * 110, 280 + k * 200, 26, 26, 10), { fill: '#8a8f98', lw: 4 }); }
  plank('#8a6a44', '#6e5034');
  box(1100, FLOOR - 160, 500, 40, '#6e4426', 6); for (const lx of [1120, 1580]) shape(rect(lx, FLOOR - 120, 20, 90), { fill: '#5a3a1e', lw: 5 });
  qwerty(1330, FLOOR - 160, .9, t, { jam: ACT.jam });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#4a4250', topS: '#3a3340', vest: '#8a3a3a', skin: '#f2c9a0', hairC: '#8a8478', beardC: '#8a8478', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.kiss ? -.3 : .4 });   // Sholes
}
export function qwertyIns(t, u) {   // insert: the keyboard — QWERTY lights up on the top row
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8644a', { boil: 0 });
  push(); translate(540, 1250); scale(2.4); qwerty(0, 0, 1, t, { jam: u > .7 ? 1 : 0 }); pop();
  for (let k = 0; k < 6; k++) fillOnly(ell(540 - 160 * 2.4 + k * 26 * 1.25 * 2.4, 1250 - 76 * 2.4, 34, 34, 12), 'rgba(255,226,74,.55)', { boil: .1 });
  text('Q W E R T Y', 540, 420, { font: '400 80px Bungee', fill: '#fff', outlineW: 12 });
  text(u > .7 ? 'POUR QUE LES TIGES SE COINCENT MOINS' : 'LES LETTRES MÉLANGÉES…', 540, 520, { font: '400 34px Bungee', fill: '#ffe24a', outlineW: 8 });
}
// ———— w4: France, about 1900 — an office: green wall, a big clock, filing cabinets; a secretary at an AZERTY typewriter ————
export function w4(t) {
  wall('#9ab89a', '#8aa88a', 200);
  shape(ell(-100, 420, 110, 110, 30), { fill: '#fff6dc', lw: 7 }); stroke([[-100, 420], [-100, 340]], 6); stroke([[-100, 420], [-40, 440]], 6);
  for (let k = 0; k < 3; k++) shape(rr(-600 + k * 170, FLOOR - 520, 150, 480, 6), { fill: '#8a8f98', lw: 6, shade: () => { for (let r = 0; r < 4; r++) shape(rr(-580 + k * 170, FLOOR - 500 + r * 116, 110, 90, 4), { fill: '#a8acb4', lw: 3 }); } });
  plank('#8a5a34', '#6e4426');
  box(1100, FLOOR - 160, 500, 40, '#6e4426', 6); for (const lx of [1120, 1580]) shape(rect(lx, FLOOR - 120, 20, 90), { fill: '#5a3a1e', lw: 5 });
  qwerty(1330, FLOOR - 160, .9, t, { lab: 'AZERTYUIOP', lab2: 'QSDFGHJKL' }); page(1330, FLOOR - 300, .6, ACT.typed);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 't_lady', hat: null, top: '#3f5bd6', topS: '#2f4ab0', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.kiss ? -.4 : .5 });   // the secretary
}
export function azertyIns(t, u) {   // insert: QWERTY → the A and Q swap, the Z and W swap: AZERTY
  fillOnly(rect(-2000, -2000, 5000, 6000), '#9ab89a', { boil: 0 });
  const k = ss(clamp((u - .25) / .4)), top = k < .5 ? 'QWERTY' : 'AZERTY';
  for (let i = 0; i < 6; i++) { const ch = top[i], up = (i === 0 || i === 1) ? Math.sin(k * Math.PI) * 120 : 0; push(); translate(190 + i * 140, 900 - up); shape(rr(-60, -60, 120, 120, 18), { fill: '#f4f1ea', lw: 6 }); text(ch, 0, 26, { font: '400 76px Bungee', fill: '#2a2430' }); pop(); }
  text(k < .5 ? 'QWERTY…' : '… AZERTY !', 540, 420, { font: '400 80px Bungee', fill: '#fff', outlineW: 12 });
}
export function titleProp(t) { qwerty(0, 60, .35, t); }
