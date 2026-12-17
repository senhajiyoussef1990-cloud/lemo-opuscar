// scenes.js — « L'histoire de la porte » (formule COURSE-POURSUITE) : Moustache, le chat de Malik, file de porte en porte.
// La fausse porte des tombeaux égyptiens, la herse du château, la porte tambour (Philadelphie, 1888), la porte automatique (1954), la chatière.
// Gag récurrent : Papy frappe poliment « toc toc » à chaque porte.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, herse: 0, spin: 0, open: 0, hideDoor: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;

// ———— the props ————
export const GX = 1000, SDX = 1150;   // the door Papy knocks at, in every era
export function cat(x, y, s = 1, t = 0, { run = 0, look = -1, scared = 0, stuck = 0 } = {}) {   // Moustache: a round orange cat
  push(); translate(x, y); scale(s * look, s);
  const ph = t * 16, b = run ? Math.abs(Sn(ph)) * 10 : 0;
  if (!stuck) { for (const [dx, o] of [[-40, 0], [-20, Math.PI], [30, .5], [48, Math.PI + .5]]) { const sw = run ? Sn(ph + o) * 18 : 0; stroke([[dx, -30 - b], [dx + sw, -2]], 12, { line: '#e8902a' }); }
    stroke(spline([[-60, -50 - b], [-100, -80 - b], [-96 + 8 * Sn(t * 4), -130 - b]]), 12, { line: '#e8902a' }); }
  shape(ell(0, -50 - b, 64, 34, 24), { fill: '#f0a040', lw: 5, shade: () => { for (let k = 0; k < 3; k++) stroke([[-30 + k * 20, -80 - b], [-24 + k * 20, -60 - b]], 4, { line: '#c87020' }); } });
  push(); translate(58, -78 - b); shape(ell(0, 0, 38, 32, 20), { fill: '#f0a040', lw: 5 });
  for (const d of [-1, 1]) shape([[d * 26, -16], [d * 32, -44], [d * 8, -28]], { fill: '#f0a040', lw: 4 });
  const ey = scared ? 6 : 4; for (const d of [-1, 1]) { fillOnly(ell(d * 13 + 6, -4, ey + 3, ey + 4, 8), '#fff', { boil: 0 }); fillOnly(ell(d * 13 + 8, -3, 3, 4, 6), INK, { boil: 0 }); }
  fillOnly(ell(18, 8, 5, 4, 6), '#e86a7a', { boil: 0 }); for (const d of [-1, 1]) for (const k of [0, 1]) stroke([[22, 10 + k * 6], [54, 4 + k * 12 + d * 0]], 2, { line: INK });
  pop(); pop(); }
export function knockFx(x, y, t, t0) { for (const [k, dt] of [[0, 0], [1, .35]]) { const d = t - t0 - dt; if (d < 0 || d > .7) continue; push(); translate(x + k * 40, y - k * 50); scale(back(clamp(d / .15), 2.4) * (1 - clamp((d - .5) / .2))); rotate(-.1 + k * .2); text('TOC !', 0, 0, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 }); pop(); } }
export function falseDoor(x, y, s = 1) {   // Egypt: a stepped stone niche, carved, that never opens
  push(); translate(x, y); scale(s);
  shape(rect(-170, -620, 340, 620), { fill: '#d8b878', lw: 7 }); shape(rect(-120, -560, 240, 560), { fill: '#c8a868', lw: 6 }); shape(rect(-70, -500, 140, 500), { fill: '#b8985a', lw: 6 });
  for (let k = 0; k < 4; k++) { fillOnly(ell(-130, -500 + k * 110, 10, 14, 8), '#3157d6', { boil: .1 }); fillOnly(rr(122, -520 + k * 110, 20, 30, 4), '#a83a2a', { boil: .1 }); }
  pop(); }
export function doorway(x, y, h = 560, w = 200) { shape(rect(x - w / 2, y - h, w, h), { fill: '#2a2018', lw: 7 }); }
export function portcullis(x, y, s = 1, down = 0) {   // the castle gate: the arch, and the iron grid that drops
  push(); translate(x, y); scale(s);
  shape([[-190, 0], [-190, -420], [-150, -520], [0, -580], [150, -520], [190, -420], [190, 0]], { fill: '#3a2a1e', lw: 8 });
  const yy = lerp(-560, 0, down); for (let k = 0; k < 6; k++) stroke([[-160 + k * 64, yy - 560], [-160 + k * 64, yy]], 12, { line: '#5a5a62' });
  for (let k = 0; k < 6; k++) stroke([[-180, yy - 40 - k * 90], [180, yy - 40 - k * 90]], 10, { line: '#5a5a62' });
  for (let k = 0; k < 6; k++) shape([[-170 + k * 64, yy], [-160 + k * 64, yy + 26], [-150 + k * 64, yy]], { fill: '#5a5a62', lw: 3 });
  pop(); }
export function woodDoor(x, y, s = 1, knocker = 1) { push(); translate(x, y); scale(s); shape(rr(-130, -620, 260, 620, 10), { fill: '#8a5a34', lw: 7 }); for (let k = 0; k < 4; k++) stroke([[-130 + k * 65, -620], [-130 + k * 65, 0]], 4, { line: '#6e4426' });
  for (const yy of [-520, -120]) stroke([[-130, yy], [130, yy]], 14, { line: '#3a3340' }); if (knocker) { stroke(ell(60, -330, 30, 30, 16), 8, { line: '#c9a44a' }); } pop(); }
export function revolving(x, y, s = 1, a = 0) {   // the revolving door: a glass drum, four wings turning (seen from the front)
  push(); translate(x, y); scale(s);
  shape(rr(-170, -660, 340, 60, 10), { fill: '#7a2a3a', lw: 6 }); fillOnly(rect(-160, -600, 320, 600), 'rgba(200,235,255,.25)', { boil: 0 });
  for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2, px = Math.sin(an) * 150, dep = Math.cos(an); if (dep < -.2) continue;
    stroke([[0, -600], [0, 0]], 8, { line: '#c9a44a' }); shape(rect(Math.min(0, px), -590, Math.abs(px), 580), { fill: `rgba(190,230,250,${.3 + .3 * dep})`, lw: 5 }); }
  stroke([[-160, -600], [-160, 0]], 8, {}); stroke([[160, -600], [160, 0]], 8, {}); pop(); }
export function slideDoor(x, y, s = 1, open = 0) {   // 1954: two glass panes that slide apart
  push(); translate(x, y); scale(s); shape(rect(-260, -640, 520, 40), { fill: '#5a5a62', lw: 6 });
  const o = open * 180; for (const d of [-1, 1]) { const cx = d * (65 + o); shape(rect(cx - 125, -600, 250, 600), { fill: 'rgba(200,235,255,.35)', lw: 6 }); stroke([[cx - 80, -560], [cx - 40, -600]], 5, { line: 'rgba(255,255,255,.9)' }); }
  fillOnly(rect(-30, 0, 60, 14), '#2a2430', { boil: 0 }); pop(); }
export function frontDoor(x, y, s = 1, flap = 0) {   // home: the front door with a cat flap at the bottom
  push(); translate(x, y); scale(s); shape(rr(-140, -700, 280, 700, 10), { fill: '#3f7f9a', lw: 7 }); shape(rr(-100, -640, 200, 200, 8), { fill: '#4f8faa', lw: 5 }); fillOnly(ell(100, -340, 12, 12, 8), '#c9a44a', { boil: 0 });
  shape(rr(-60, -140, 120, 120, 14), { fill: '#2a3a4a', lw: 5 }); push(); translate(0, -140); rotate(flap); shape(rr(-56, 0, 112, 116, 12), { fill: 'rgba(200,220,230,.8)', lw: 4 }); pop(); pop(); }

// ———— home: the living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: an Egyptian false door, gold light: « UNE PORTE QUI NE S'OUVRE JAMAIS » ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e0b870', { boil: 0 }); fillOnly(rect(-2000, 1300, 5000, 3000), '#a8804a', { boil: 0 });
  push(); translate(540, 1300); scale(1.3); falseDoor(0, 0, 1); pop();
  const k = ss(clamp((u - .15) / .25)); push(); translate(540, 300); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('UNE PORTE', 0, 0, { font: '400 76px Bungee', fill: '#fff', outlineW: 14 });
  text('QUI NE S’OUVRE JAMAIS', 0, 96, { font: '400 50px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: Egypt — inside a tomb: painted walls, the false door, the real way out ————
export function w1(t) {
  wall('#e0c088', null); fillOnly(rect(X0, 260, X1 - X0, 60), '#3157d6', { boil: 0 }); fillOnly(rect(X0, 330, X1 - X0, 24), '#a83a2a', { boil: 0 });
  for (let k = 0; k < 14; k++) { const x = -700 + k * 220; fillOnly(ell(x, 450, 16, 22, 8), '#2a2430', { boil: .1 }); stroke([[x + 40, 420], [x + 40, 490]], 6, { line: '#2a2430' }); stroke(ell(x + 90, 450, 20, 20, 10), 5, { line: '#a83a2a' }); }
  plank('#b89868', '#a08050');
  falseDoor(GX, FLOOR - 40, 1); doorway(1650, FLOOR - 40, 600, 220);
  if (!VIEW.ins) figure(WIT_X + 80 + ACT.wdx, FLOOR - 30, .8, t, { era: 'antique', hat: 'wrap', hatC: '#f1e3c2', top: '#f4f1ea', topS: '#d8d0c0', skin: '#b8784a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the scribe
}
// ———— w2: a castle — the curtain wall, the gate and its portcullis, a side door with a knocker ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfd8ec', { boil: 0 });
  shape(rect(700, -100, 1400, FLOOR - 60), { fill: '#a8a090', lw: 8, shade: () => { for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) stroke(rr(710 + c * 160 + (r % 2) * 80, -90 + r * 120, 150, 110, 10), 3, { line: '#948c7c' }); } });
  for (let k = 0; k < 7; k++) shape(rect(700 + k * 200, -180, 120, 100), { fill: '#a8a090', lw: 7 });
  woodDoor(GX, FLOOR - 40, 1); portcullis(1450, FLOOR - 40, 1, ACT.herse);
  shape(rect(X0, FLOOR - 40, X1 - X0, 1000), { fill: '#8a9a5a', lw: 6 });
  if (!VIEW.ins) figure(WIT_X + 120 + ACT.wdx, FLOOR - 30, .8, t, { era: 'medieval', hat: 'coif', hatC: '#8a8f98', top: '#5a5a62', topS: '#4a4a52', skin: '#f2c9a0', hairC: '#5a3a1e', beardC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .3 });   // the guard
}
// ———— w3: Philadelphia, 1888 — a hotel lobby: marble, palms, the revolving door ————
export function w3(t) {
  wall('#e9dcc0', '#d8c8a8', 200); fillOnly(rect(X0, 700, X1 - X0, 30), '#a8803a', { boil: 0 });
  woodDoor(GX - 600, FLOOR - 40, 1, 0);
  revolving(1350, FLOOR - 40, 1, ACT.spin);
  plank('#6e4426', '#5a3a1e'); fillOnly(rr(1100, FLOOR - 40, 500, 60, 10), '#a83a3a', { boil: 0 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: 'cap', hatC: '#7a2a3a', top: '#7a2a3a', topS: '#5a1e2a', skin: '#e7b48c', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the doorman
}
// ———— w4: United States, 1954 — a shop front: the sliding glass doors, a striped awning ————
export function w4(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f4', { boil: 0 });
  shape(rect(500, 100, 1700, FLOOR - 140), { fill: '#f4e8d0', lw: 8 }); for (let k = 0; k < 14; k++) shape([[500 + k * 122, 260], [622 + k * 122, 260], [600 + k * 122, 360], [520 + k * 122, 360]], { fill: k % 2 ? '#e8452f' : '#fff', lw: 5 });
  if (!ACT.hideDoor) slideDoor(SDX, FLOOR - 40, .8, ACT.open);
  shape(rr(1300, 600, 600, 400, 10), { fill: '#bfe0f4', lw: 7, shade: () => { for (let k = 0; k < 4; k++) shape(rr(1330 + k * 140, 860, 110, 120, 10), { fill: ['#ffd23a', '#e8452f', '#2f9a6a', '#3fb6e8'][k], lw: 4 }); } });
  shape(rect(X0, FLOOR - 40, X1 - X0, 1000), { fill: '#9a9488', lw: 6 });
  if (!VIEW.ins) figure(WIT_X + 80 + ACT.wdx, FLOOR - 30, .8, t, { era: 'f_lady', top: '#2f8a9a', topS: '#226a7a', skin: '#f2c9a0', hairC: '#a85a2a', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the shop assistant
}
export function flapIns(t, u) {   // the cat flap: it swings — « NEWTON ? UNE LÉGENDE ! »
  fillOnly(rect(-2000, -2000, 5000, 6000), '#fff3d6', { boil: 0 });
  push(); translate(540, 1250); scale(1.2); frontDoor(0, 0, 1, Sn(t * 4) * .5 * (1 - u)); pop();
  push(); translate(lerp(760, 820, u), 620); fillOnly(ell(0, 0, 50, 50, 20), '#e8452f', { boil: .1 }); stroke([[0, -50], [6, -80]], 6, { line: '#6e4426' }); fillOnly(ell(24, -70, 22, 10, 10), '#2f9a6a', { boil: .1 }); pop();
  text('NEWTON ?', 540, 240, { font: '400 64px Bungee', fill: '#2a2430', outlineW: 0 }); text('SÛREMENT UNE LÉGENDE !', 540, 320, { font: '400 40px Bungee', fill: '#e8452f', outlineW: 0 });
}
export function titleProp(t) { cat(0, 150, .9, t, { look: 1 }); }
