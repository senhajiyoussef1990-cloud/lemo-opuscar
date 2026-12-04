// scenes.js — « L'histoire du micro » (formule TÉMOIN) : le micro de Malik ne marche plus, et Papy a le hoquet ; ils vont
// voir ceux qui ont fait le micro : David Hughes (Londres, 1878, la mouche qui marche comme un cheval), une spectatrice du
// théâtrophone de Clément Ader (Paris, 1881), un animateur de radio (1935), un ingénieur du son (concert, 1965).
// Gag récurrent : le hoquet de Papy, chaque fois plus fort dans un micro plus puissant.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, ok: 0, live: 0, larsen: 0, fly: 1 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
export function fly(x, y, t, s = 1) { push(); translate(x, y); scale(s); const f = Math.abs(Math.sin(t * 30)); for (const d of [-1, 1]) shape(ell(d * 14, -14 - 6 * f, 14, 8, 8), { fill: 'rgba(220,235,255,.8)', lw: 3 }); shape(ell(0, 0, 12, 16, 8), { fill: '#2a2430', lw: 3 }); fillOnly(ell(-5, -10, 4, 4, 4), '#c22f3a', { boil: 0 }); fillOnly(ell(5, -10, 4, 4, 4), '#c22f3a', { boil: 0 }); pop(); }
export function hughesMic(x, y, s = 1, t = 0) {   // 1878: a little wooden board, two nails, a carbon rod lying across them
  push(); translate(x, y); scale(s);
  shape(rr(-110, -30, 220, 30, 6), { fill: '#a8703a', lw: 5 });
  for (const d of [-1, 1]) { stroke([[d * 50, -30], [d * 50, -90]], 6, { line: '#8a8f98' }); fillOnly(ell(d * 50, -92, 9, 5, 4), '#8a8f98', { boil: 0 }); }
  shape(rr(-80, -110, 160, 18, 8), { fill: '#2a2430', lw: 4 });
  stroke(spline([[100, -15], [160, 0], [220, -30]]), 4, { line: '#c22f3a' });
  pop(); }
export function headset(x, y, s = 1) { push(); translate(x, y); scale(s); stroke(arc(0, 0, 90, 90, Math.PI, TAU, 20), 10, { line: '#3a3340' }); for (const d of [-1, 1]) shape(ell(d * 90, 10, 30, 42, 16), { fill: '#3a3340', lw: 5 }); pop(); }
export function earpiece(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-12, 0, 24, 90, 8), { fill: '#2a2430', lw: 4 }); shape(ell(0, 0, 30, 22, 12), { fill: '#2a2430', lw: 4 }); pop(); }
export function radioMic(x, y, s = 1, t = 0, { live = 0 } = {}) {   // 1935: a big chrome studio microphone on a stand
  push(); translate(x, y); scale(s);
  stroke([[0, 0], [0, -380]], 10, { line: '#5a5a62' }); shape(ell(0, 0, 90, 18, 10), { fill: '#3a3340', lw: 5 });
  shape(rr(-60, -560, 120, 180, 50), { fill: '#c8ccd4', lw: 6, shade: () => { for (let k = 0; k < 7; k++) stroke([[-50, -540 + k * 24], [50, -540 + k * 24]], 3, { line: '#8a8f98' }); } });
  pop(); }
export function standMic(x, y, s = 1) {   // 1965: a slim mic on a tall stand
  push(); translate(x, y); scale(s); stroke([[0, 0], [0, -560]], 8, { line: '#3a3340' }); for (const d of [-1, 1]) stroke([[0, 0], [d * 60, 20]], 6, { line: '#3a3340' });
  shape(rr(-18, -640, 36, 90, 16), { fill: '#3a3340', lw: 4, shade: () => fillOnly(ell(0, -620, 18, 24, 10), '#8a8f98', { boil: .1 }) }); pop(); }
export function speakerStack(x, y, s = 1, t = 0, buzz = 0) {
  push(); translate(x + (buzz ? 6 * Math.sin(t * 60) : 0), y); scale(s);
  for (let r = 0; r < 2; r++) shape(rr(-110, -240 - r * 230, 220, 220, 10), { fill: '#2a2430', lw: 6, shade: () => { shape(ell(0, -130 - r * 230, 70 * (1 + .1 * buzz * Math.sin(t * 50)), 70, 20), { fill: '#4a4250', lw: 4 }); } });
  pop(); }
export const waves = (x, y, t, n = 3, a = 1, col = '255,90,90', dir = 1) => { for (let k = 0; k < n; k++) { const ph = (t * 2 + k / n) % 1; stroke(arc(x, y, 40 + ph * 160, 60 + ph * 220, dir > 0 ? -.8 : Math.PI - .8, dir > 0 ? .8 : Math.PI + .8, 10), 6, { line: `rgba(${col},${a * (1 - ph)})` }); } };
export function deskMic(x, y, s = 1, ok = 0) { push(); translate(x, y); scale(s); shape(ell(0, 0, 50, 12, 8), { fill: '#3a3340', lw: 4 }); stroke([[0, 0], [0, -70]], 6, { line: '#3a3340' }); shape(rr(-22, -140, 44, 80, 20), { fill: ok ? '#3fb6a8' : '#8a8f98', lw: 4 }); if (ok) fillOnly(ell(30, -130, 7, 7, 6), '#c22f3a', { boil: 0 }); pop(); }
export function laptop(x, y, s = 1) { push(); translate(x, y); scale(s); shape([[-150, 0], [150, 0], [130, -24], [-130, -24]], { fill: '#b8b0a0', lw: 5 }); shape(rr(-120, -200, 240, 176, 10), { fill: '#3a3340', lw: 6, shade: () => fillOnly(rr(-104, -186, 208, 148, 6), '#7ac0f0', { boil: 0 }) }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); laptop(520, 1196, .7); deskMic(660, 1196, .8, ACT.ok); }
// ———— the hook: 1878 — a fly walks on the little carbon microphone; in the earphone… CLOP CLOP CLOP ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a3a2a', { boil: 0 });
  push(); translate(540, 1200); scale(3); hughesMic(0, 0, 1, t); pop();
  fly(lerp(380, 700, u), 1200 - 110 * 3 - 20, t, 1.6);
  if (u > .4) for (let k = 0; k < 3; k++) { const ph = (t * 2 + k / 3) % 1; text('CLOP', 300 + k * 240, 800 - ph * 80, { font: '400 64px Bungee', fill: `rgba(255,226,74,${1 - ph})`, outlineW: 0 }); }
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('1878 : UNE MOUCHE', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('QUI MARCHE…', 0, 100, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}
const desk = (x = 1100, w = 500, c = '#6e4426') => { box(x, FLOOR - 200, w, 40, c, 6); for (const lx of [x + 20, x + w - 40]) shape(rect(lx, FLOOR - 160, 20, 130), { fill: '#5a3a1e', lw: 5 }); };
// ———— w1: London, 1878 — a Victorian lab: dark green, jars and wires, a bench with the carbon microphone ————
export function w1(t) {
  wall('#4f6a54', '#46604a', 180);
  for (let k = 0; k < 6; k++) shape(rr(-500 + k * 110, 400, 70, 120, 14), { fill: ['#9ad0f0', '#e8c860', '#c8ccd4'][k % 3], lw: 5 });
  shape(rr(-560, 520, 700, 24, 4), { fill: '#6e4426', lw: 5 });
  plank('#6e5034', '#5a4028'); desk(1100, 500);
  hughesMic(1300, FLOOR - 200, .9, t); if (ACT.fly) fly(1300 + 60 * Math.sin(t * .8), FLOOR - 310, t, .8);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', vest: '#8a3a3a', skin: '#f2c9a0', hairC: '#5a3a1e', beardC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.mad ? -.6 : .4 });   // Hughes
}
// ———— w2: Paris, 1881 — the Exhibition: a velvet booth, a wall of earpieces; through an arch, a stage far away ————
export function w2(t) {
  wall('#7a2a3a', '#6a2232', 220);
  shape(rr(-500, 260, 620, 420, 10), { fill: '#2a2430', lw: 8, shade: () => { fillOnly(rect(-480, 560, 580, 100), '#c9a44a', { boil: .1 }); fillOnly(ell(-320, 520, 30, 50, 12), '#e8e0d0', { boil: .2 }); fillOnly(ell(-120, 520, 30, 50, 12), '#e8e0d0', { boil: .2 }); for (const d of [-1, 1]) fillOnly(rect(-190 + d * 280, 260, 60, 420), '#a8303a', { boil: .1 }); } });   // the stage, far away
  plank('#8a5a34', '#6e4426');
  for (let k = 0; k < 4; k++) { const x = 1150 + k * 140; earpiece(x - 30, FLOOR - 640, .9); earpiece(x + 30, FLOOR - 640, .9); stroke([[x - 30, FLOOR - 550], [x - 30, FLOOR - 40]], 3, { line: '#2a2430' }); }
  if (!VIEW.ins) figure(WIT_X + 40, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#3f5bd6', topS: '#2f4ab0', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.mad ? -.6 : .5 });   // the spectator
}
// ———— w3: 1935 — a radio studio: padded walls, a clock, the big microphone, a red « EN DIRECT » lamp ————
export function w3(t) {
  wall('#a8b8b0', null); for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) shape(rr(-700 + c * 260, -200 + r * 230, 240, 210, 20), { fill: '#b8c8c0', lw: 3 });
  shape(rr(1050, 260, 360, 90, 14), { fill: ACT.live ? '#e8452f' : '#6a3a3a', lw: 6 }); text('EN DIRECT', 1230, 322, { font: '400 50px Bungee', fill: ACT.live ? '#fff' : '#a88888', outlineW: 0 });
  plank('#6a645a', '#5a544a');
  radioMic(1450, FLOOR - 40, .9, t, { live: ACT.live });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'thirties', hat: null, top: '#5a4a3a', topS: '#4a3a2c', skin: '#f2c9a0', hairC: '#2a1e14', face: -1, arms: ACT.wa, mo: mo(), sm: ACT.mad ? -.4 : .6 });   // the announcer
}
// ———— w4: 1965 — a concert stage: dark purple, spotlights, speaker stacks, the mic on its stand; the crowd's heads below ————
export function w4(t) {
  wall('#2a1e3a', null); for (let k = 0; k < 4; k++) fillOnly([[200 + k * 450, -400], [80 + k * 450, FLOOR], [380 + k * 450, FLOOR]], `rgba(255,240,180,${.10 + .05 * Math.sin(t * 2 + k)})`, { boil: 0 });
  shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: '#3a2a20', lw: 6 });
  speakerStack(1180, FLOOR - 40, 1, t, ACT.larsen); speakerStack(-200, FLOOR - 40, 1, t, ACT.larsen);
  standMic(1450, FLOOR - 40, 1);
  for (let k = 0; k < 14; k++) fillOnly(ell(-600 + k * 220, FLOOR + 220 + (k % 2) * 30, 80, 70, 20), '#1d1428', { boil: .1 });
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'fifties', hat: null, top: '#2a2430', topS: '#1d1820', pants: '#3a3340', skin: '#e8b890', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .4 });   // the sound engineer
  if (!VIEW.ins) headset(WIT_X + 60, FLOOR - 30 - 560, .5);
}
export function phoneIns(t, u) {   // insert: a phone; zoom on the bottom edge — a tiny mic hole, a grain of rice beside it
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe0f4', { boil: 0 });
  const k = ss(clamp(u / .5)); push(); translate(540, lerp(980, 830, k)); scale(lerp(1, 1.5, k));
  shape(rr(-120, -240, 240, 480, 30), { fill: '#2a2430', lw: 6, shade: () => fillOnly(rr(-104, -222, 208, 420, 20), '#3fb6e8', { boil: 0 }) }); fillOnly(ell(-30, 226, 5, 3, 4), '#8a8f98', { boil: 0 }); pop();
  if (k > .8) { shape(ell(700, 1230, 52, 22, 14), { fill: '#fbf6e8', lw: 5 }); text('UN GRAIN DE RIZ', 700, 1290, { font: '400 32px Bungee', fill: '#2a2430', outlineW: 0 }); stroke([[505, 1185], [640, 1225]], 4, { line: '#c22f3a' }); shape(ell(495, 1169, 14, 14, 6), { fill: null, lw: 5, line: '#c22f3a' }); }
  text('UN MICRO MINUSCULE', 540, 420, { font: '400 58px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { deskMic(0, 60, .7, 1); }
