// scenes.js — « L'histoire de la souris » (formule CLASSEMENT) : la souris de Malik ne marche plus ; Papy et Malik classent
// ses ancêtres du pire au meilleur : la boule de pointage en boule de bowling (Canada, 1952), le crayon lumineux (vers 1955),
// la boîte en bois d'Engelbart et English (1964), la souris à boule (1972). Gag récurrent : une vraie petite souris les suit,
// et chaque fois quelqu'un saute sur une chaise.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wy: 0, ok: 0, glow: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
export function critter(x, y, s = 1, t = 0, face = -1) {   // the little grey mouse that follows them everywhere
  push(); translate(x, y); scale(s * face, s);
  shape(ell(0, -30, 60, 34, 14), { fill: '#8a8f98', lw: 5 }); shape(ell(56, -40, 30, 24, 12), { fill: '#8a8f98', lw: 5 }); shape(ell(46, -70, 18, 18, 10), { fill: '#c8ccd4', lw: 4 });
  fillOnly(ell(70, -46, 5, 5, 4), '#1d1820', { boil: 0 }); fillOnly(ell(86, -38, 6, 5, 4), '#f08aa0', { boil: 0 });
  const ch = Math.sin(t * 20) * 4; stroke([[80, -30 + ch], [92, -28 + ch]], 3); stroke(spline([[-60, -26], [-110, -10], [-130, -40]]), 4);
  pop(); }
export function stars(x, y, n, s = 1, col = '#ffcf3a', tot = 5) {   // a row of stars (n filled out of tot)
  for (let k = 0; k < tot; k++) { const cx = x + (k - (tot - 1) / 2) * 46 * s, pts = []; for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = (j % 2 ? 9 : 21) * s; pts.push([cx + Math.cos(a) * r, y + Math.sin(a) * r]); }
    shape(pts, { fill: k < n ? col : 'rgba(255,255,255,.15)', lw: 3, boil: 0 }); } }
export function chair(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-70, -170, 140, 24, 6), { fill: '#8a5a34', lw: 5 }); for (const dx of [-60, 50]) shape(rect(dx, -150, 14, 150), { fill: '#6e4426', lw: 4 }); shape(rr(-70, -360, 20, 200, 6), { fill: '#8a5a34', lw: 5 }); pop(); }
export function trackball(x, y, s = 1, t = 0, roll = 0) {   // 1952: a box with a five-pin bowling ball sitting in it
  push(); translate(x, y); scale(s);
  shape(rr(-150, -120, 300, 120, 10), { fill: '#8a8f98', lw: 6 }); for (let k = 0; k < 4; k++) fillOnly(ell(-110 + k * 30, -60, 7, 7, 6), k % 2 ? '#ffcf6a' : '#c22f3a', { boil: 0 });
  push(); translate(40, -150); rotate(roll); shape(ell(0, 0, 70, 70, 26), { fill: '#2a2430', lw: 6 }); for (const [dx, dy] of [[-16, -24], [8, -32], [-2, -8]]) fillOnly(ell(dx, dy, 8, 8, 6), '#5a5060', { boil: 0 }); pop();
  pop(); }
export function console_(x, y, s = 1, t = 0, { dot = null } = {}) {   // 1955: a round green radar screen in a grey console
  push(); translate(x, y); scale(s);
  shape(rr(-200, -420, 400, 420, 14), { fill: '#8a8f98', lw: 7 });
  shape(ell(0, -260, 130, 130, 30), { fill: '#103a20', lw: 8, shade: () => { stroke(arc(0, -260, 80, 80, 0, TAU, 30), 2, { line: '#2f8a4a' }); const a = t * 2; stroke([[0, -260], [Math.cos(a) * 120, -260 + Math.sin(a) * 120]], 3, { line: '#7aff9a' }); for (let k = 0; k < 4; k++) fillOnly(ell(-70 + hash(k) * 140, -330 + hash(k + 4) * 140, 6, 6, 6), '#7aff9a', { boil: 0 }); } });
  if (dot) fillOnly(ell(dot[0], dot[1] - 260, 12, 12, 8), '#fff', { boil: 0 });
  pop(); }
export const pen = (x, y, s = 1, a = 0, glow = 0) => { push(); translate(x, y); rotate(a); scale(s); stroke([[0, 0], [0, 110]], 14, { line: '#3a3340' }); fillOnly(ell(0, 0, glow ? 12 : 8, glow ? 12 : 8, 6), glow ? '#fff6a0' : '#8a8f98', { boil: 0 }); stroke(spline([[0, 110], [30, 200], [-20, 300]]), 4, { line: '#2a2430' }); pop(); };
export function woodMouse(x, y, s = 1, t = 0) {   // 1964: a wooden block, a red button, two wheels underneath, the cord as a tail
  push(); translate(x, y); scale(s);
  stroke(spline([[-70, -40], [-140, -30], [-190, -60], [-260, -20]]), 6, { line: '#2a2430' });
  shape(rr(-70, -90, 140, 90, 12), { fill: '#b8864a', lw: 6, shade: () => { for (let k = 0; k < 3; k++) stroke([[-60, -70 + k * 22], [60, -64 + k * 22]], 3, { line: '#9a6a34' }); } });
  shape(rr(-20, -110, 40, 24, 6), { fill: '#c22f3a', lw: 4 }); for (const dx of [-40, 40]) shape(ell(dx, 4, 16, 10, 8), { fill: '#6e4426', lw: 4 });
  pop(); }
export function ballMouse(x, y, s = 1, t = 0) {   // 1972: a beige mouse, a ball underneath
  push(); translate(x, y); scale(s);
  stroke(spline([[-60, -30], [-130, -20], [-200, -50]]), 6, { line: '#5a5a62' });
  shape(spline([[-70, 0], [-70, -50], [-30, -80], [40, -80], [70, -40], [70, 0]]), { fill: '#e8dcc0', lw: 6 }); stroke([[0, -80], [0, -40]], 4, { line: '#a89c80' });
  shape(ell(0, 6, 20, 12, 8), { fill: '#8a8f98', lw: 4 });
  pop(); }
export function laptop(x, y, s = 1, t = 0, { ok = 0 } = {}) {
  push(); translate(x, y); scale(s);
  shape([[-150, 0], [150, 0], [130, -24], [-130, -24]], { fill: '#b8b0a0', lw: 5 });
  shape(rr(-120, -200, 240, 176, 10), { fill: '#3a3340', lw: 6, shade: () => { fillOnly(rr(-104, -186, 208, 148, 6), '#7ac0f0', { boil: 0 }); const cx = ok ? 20 * Math.sin(t * 2) : 0; shape([[cx - 10, -130], [cx - 10, -90], [cx, -100], [cx + 10, -84], [cx + 16, -88], [cx + 6, -104], [cx + 18, -106]], { fill: '#fff', lw: 3 }); } });
  pop();
  push(); translate(x + 180 * s, y); scale(s * .7); shape(spline([[-60, 0], [-60, -40], [-20, -70], [30, -70], [60, -30], [60, 0]]), { fill: '#e9e4d6', lw: 5 }); if (ok) fillOnly(ell(0, 4, 20, 6, 6), 'rgba(255,60,60,.8)', { boil: 0 }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); laptop(540, 1196, .8, t, { ok: ACT.ok }); }
// ———— the hook: 1964 — the wooden block on a desk; the cord curls out; « LA SOURIS » ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a3340', { boil: 0 });
  push(); translate(540, 1250); scale(3); woodMouse(0, 0, 1, t); pop();
  if (u > .55) { push(); translate(820, 1040); critter(0, 0, 1.6, t, -1); pop(); }
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('1964 : UNE BOÎTE', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('EN BOIS…', 0, 100, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  if (u > .55) text('« LA SOURIS » !', 0, 220, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}
const desk = (x = 1100, w = 500) => { box(x, FLOOR - 200, w, 40, '#6e4426', 6); for (const lx of [x + 20, x + w - 40]) shape(rect(lx, FLOOR - 160, 20, 130), { fill: '#5a3a1e', lw: 5 }); };
// ———— w1: Canada, 1952 — a navy computer room: grey-blue walls, a porthole, cabinets with lights; the trackball on a desk ————
export function w1(t) {
  wall('#7a8aa0', '#6a7a90', 200);
  shape(ell(-300, 500, 120, 120, 30), { fill: '#9ad0f0', lw: 12 });
  for (let k = 0; k < 3; k++) shape(rr(-100 + k * 260, 240, 220, FLOOR - 280, 8), { fill: '#a8acb4', lw: 6, shade: () => { for (let r = 0; r < 6; r++) fillOnly(ell(-40 + k * 260, 300 + r * 120, 10, 10, 6), r % 2 ? '#ffcf6a' : '#7aff9a', { boil: 0 }); } });
  plank('#5a6a80', '#4a5a70'); desk();
  trackball(1350, FLOOR - 200, .9, t, ACT.roll || 0);
  chair(780, FLOOR - 30, 1);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'thirties', hat: 'cap', hatC: '#1d2a4a', top: '#1d2a4a', topS: '#141e38', pants: '#1d2a4a', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, sm: .4 });   // a navy engineer
}
export function bowlIns(t, u) {   // insert: a bowling ball rolls in… and drops into the box: a trackball
  fillOnly(rect(-2000, -2000, 5000, 6000), '#7a8aa0', { boil: 0 });
  const k = ss(clamp(u / .45)); push(); translate(540, 1300); scale(2.4); shape(rr(-150, -120, 300, 120, 10), { fill: '#8a8f98', lw: 6 }); pop();
  push(); translate(lerp(-200, 636, k), lerp(900, 1300 - 150 * 2.4, k)); rotate(k * 8); scale(2.4); shape(ell(0, 0, 70, 70, 26), { fill: '#2a2430', lw: 6 }); for (const [dx, dy] of [[-16, -24], [8, -32], [-2, -8]]) fillOnly(ell(dx, dy, 8, 8, 6), '#5a5060', { boil: 0 }); pop();
  text('UNE BOULE DE BOWLING', 540, 420, { font: '400 56px Bungee', fill: '#fff', outlineW: 12 });
  if (k >= 1) text('= UNE BOULE DE POINTAGE !', 540, 520, { font: '400 42px Bungee', fill: '#ffe24a', outlineW: 10 });
}
// ———— w2: USA, about 1955 — a dark radar room: blue night light, consoles with round green screens; an operator ————
export function w2(t) {
  wall('#2a3a5a', '#24344e', 200);
  for (let k = 0; k < 2; k++) console_(-300 + k * 500, FLOOR - 40, .9, t + k);
  plank('#3a4a6a', '#2a3a5a');
  console_(1350, FLOOR - 40, 1, t, { dot: ACT.dot });
  if (!VIEW.ins) figure(WIT_X - 60, FLOOR - 30 - (ACT.wy || 0), .8, t, { era: 't_lady', hat: null, top: '#5a6a8a', topS: '#4a5a7a', skin: '#e8b890', hairC: '#3a2a1e', face: -1, arms: ACT.wa, sm: ACT.wy ? -.6 : .4 });   // the operator
  if (ACT.wy) desk(WIT_X - 260, 400);
}
// ———— w3: California, 1964 — a lab: white walls, a big screen on a desk, papers; Engelbart at his desk ————
export function w3(t) {
  wall('#e8e4d8', '#d8d4c8', 200);
  for (let k = 0; k < 3; k++) shape(rr(-500 + k * 200, 300, 160, 220, 4), { fill: '#fff6dc', lw: 5 });
  plank('#8a8478', '#6a645a'); desk();
  shape(rr(1180, FLOOR - 480, 260, 240, 14), { fill: '#3a3340', lw: 7, shade: () => fillOnly(rr(1200, FLOOR - 464, 220, 200, 8), '#7ac0f0', { boil: 0 }) });
  woodMouse(1500, FLOOR - 200, .7, t);
  chair(WIT_X - 40, FLOOR - 30, 1);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30 - (ACT.wy || 0), .8, t, { era: 'fifties', hat: null, top: '#f4f1ea', topS: '#d8d0c0', pants: '#4a4250', tie: '#2f4ab0', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.wy ? -.6 : .4 });   // Engelbart
}
export function woodIns(t, u) {   // insert: the wooden block; underneath, two wheels at right angles; the cord = a tail
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8e4d8', { boil: 0 });
  push(); translate(540, 1200); scale(3); woodMouse(0, 0, 1, t); pop();
  if (u > .4) { stroke(spline([[150, 1100], [200, 1000], [280, 980]]), 6, { line: '#c22f3a' }); text('UNE QUEUE !', 300, 940, { font: '400 40px Bungee', fill: '#c22f3a', outlineW: 0 }); }
  text('DEUX ROUES, UN FIL', 540, 420, { font: '400 60px Bungee', fill: '#2a2430', outlineW: 0 });
}
// ———— w4: 1972 — an office: orange and brown, a beige terminal; the ball mouse on a pad ————
export function w4(t) {
  wall('#e89a4a', '#d88a3a', 160); fillOnly(rect(X0, 600, X1 - X0, 60), '#8a5a34', { boil: 0 });
  plank('#8a5a34', '#6e4426'); desk();
  shape(rr(1180, FLOOR - 480, 260, 240, 30), { fill: '#e8dcc0', lw: 7, shade: () => fillOnly(rr(1204, FLOOR - 460, 210, 180, 20), '#2f4a3a', { boil: 0 }) });
  shape(rr(1440, FLOOR - 212, 180, 12, 4), { fill: '#3f5bd6', lw: 4 }); ballMouse(1530, FLOOR - 212, .7, t);
}
export function dustIns(t, u) {   // insert: the mouse flipped over — the ball pops out, all dust and fluff
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e89a4a', { boil: 0 });
  push(); translate(540, 1100); scale(3); rotate(Math.PI); ballMouse(0, 40, 1, t); pop();
  const k = ss(clamp((u - .3) / .3)); shape(ell(540 + 260 * k, 1000 - 80 * k, 60, 60, 20), { fill: '#8a8f98', lw: 6 });
  if (k > .5) for (let j = 0; j < 8; j++) fillOnly(ell(760 + hash(j) * 120, 900 + hash(j + 9) * 160, 18, 12, 10), '#b8b0a0', { boil: .4 });
  text('LA BOULE…', 540, 420, { font: '400 64px Bungee', fill: '#fff', outlineW: 12 });
  if (k > .5) text('… PLEINE DE POUSSIÈRE !', 540, 520, { font: '400 44px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { critter(0, 40, .5, t, -1); }
