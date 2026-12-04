// scenes.js — « L'histoire de l'ampoule » (formule PANNE) : l'ampoule du salon grille ; Papy emmène Malik voir comment on
// s'éclairait autrefois : la lampe à graisse de la préhistoire (elle fume), la lampe à huile romaine (un courant d'air), la
// chandelle de suif du Moyen Âge (une souris la mange), l'ampoule d'Edison (1879, elle grille). À chaque panne, la tête chauve
// de Papy brille dans le noir ; à la fin, une ampoule LED… et sa tête brille encore.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, tx, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
// the room in the dark once the bulb has blown (the portal lights it a little)
export const darkness = (light, portalOn) => light ? 0 : portalOn ? .35 : .75;
export const ACT = { id: '', u: 0, wmo: 0, bulb: 0, lamp: 1 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const glowAt = (x0, y0, r0, a, c = '255,220,120') => { const [x, y] = tx(x0, y0), r = r0 * Math.hypot(tx(x0 + 1, y0)[0] - x, tx(x0 + 1, y0)[1] - y); g.save(); const gr = g.createRadialGradient(x, y, r * .1, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
export { glowAt };
export const flame = (x, y, s = 1, t = 0) => { const f = .85 + .2 * Math.sin(t * 13) * Math.sin(t * 7); push(); translate(x, y); scale(s); fillOnly(ell(0, -30 * f, 18, 36 * f, 10), '#ffb43a', { boil: .4 }); fillOnly(ell(0, -22 * f, 9, 20 * f, 8), '#fff2a0', { boil: .4 }); pop(); };
// the dark: a deep blue veil over the scene, with holes of light (lights: [[x, y, r], …])
export function night(a, lights = []) {
  if (a <= 0) return;
  g.save(); g.fillStyle = `rgba(14,12,34,${.78 * a})`; g.fillRect(-2000, -2000, 6000, 6000); g.restore();
  for (const [x, y, r, c] of lights) glowAt(x, y, r, .55 * a, c);
}

// ———— the props ————
export function bulb(x, y, s = 1, { on = 1, blown = 0, led = 0, t = 0 } = {}) {   // a bulb: classic glass pear, or a LED
  push(); translate(x, y); scale(s);
  shape(rr(-26, -60, 52, 60, 6), { fill: '#9aa4b8', lw: 5, shade: () => { for (let k = 0; k < 3; k++) stroke([[-26, -48 + k * 16], [26, -44 + k * 16]], 3, { line: '#6a7488' }); } });
  if (led) shape(spline([[-60, 0], [-70, 70], [-40, 130], [40, 130], [70, 70], [60, 0]]), { fill: on ? '#fffbe8' : '#e8e8e8', lw: 6 });
  else { shape(spline([[-30, 0], [-80, 60], [-90, 120], [-50, 180], [0, 196], [50, 180], [90, 120], [80, 60], [30, 0]]), { fill: on ? 'rgba(255,240,170,.95)' : blown ? 'rgba(200,200,210,.6)' : 'rgba(230,230,240,.6)', lw: 6 });
    if (!led) { stroke([[-14, 0], [-14, 90]], 3); stroke([[14, 0], [14, 90]], 3); stroke(blown ? [[-14, 90], [-4, 110]] : spline([[-14, 90], [-6, 104], [0, 92], [6, 104], [14, 90]]), 4, { line: on ? '#ff8a2a' : '#3a3340' }); if (blown) stroke([[14, 90], [6, 110]], 4, { line: '#3a3340' }); } }
  pop();
}
export function stoneLamp(x, y, s = 1, t = 0, { lit = 1, smoke = 0 } = {}) {   // a hollowed stone with fat and a wick
  push(); translate(x, y); scale(s);
  shape(spline([[-90, 0], [-100, -50], [-60, -70], [60, -70], [100, -50], [90, 0]]), { fill: '#a8a098', lw: 6 }); fillOnly(ell(0, -62, 56, 12, 10), '#e8dcb0', { boil: .2 });
  shape(rr(70, -40, 90, 26, 12), { fill: '#a8a098', lw: 5 });
  if (lit) flame(20, -66, 1, t);
  if (smoke) for (let k = 0; k < 4; k++) { const ph = (t * .6 + k / 4) % 1; fillOnly(ell(20 + Math.sin(t * 2 + k) * 30, -120 - ph * 300, 30 + ph * 50, 24 + ph * 40, 12), `rgba(60,60,70,${.5 * (1 - ph) * smoke})`, { boil: .3 }); }
  pop();
}
export function oilLamp(x, y, s = 1, t = 0, { lit = 1 } = {}) {   // a terracotta oil lamp, spout to the right
  push(); translate(x, y); scale(s);
  shape(spline([[-90, 0], [-100, -40], [-40, -70], [60, -60], [130, -40], [140, -20], [60, 0]]), { fill: '#c46a3a', lw: 6, shade: () => fillOnly(ell(-10, -56, 24, 8, 8), '#5a2a1a', { boil: 0 }) });
  stroke(arc(-110, -40, 30, 26, 1.6, 4.6, 10), 8, { line: '#c46a3a' });
  if (lit) flame(136, -36, .9, t);
  pop();
}
export function candle(x, y, s = 1, t = 0, { lit = 1, eaten = 0 } = {}) {   // a tallow candle in a holder; eaten = 0–1 (a mouse bites)
  push(); translate(x, y); scale(s);
  shape(ell(0, 0, 70, 18, 12), { fill: '#7a6a5a', lw: 5 });
  const h = 220 * (1 - eaten * .8);
  shape([[-24, -10], [-24, -h], [24, -h], [24, -10]], { fill: '#f0e0b0', lw: 5, shade: () => { for (let k = 0; k < 3; k++) fillOnly(rr(-20 + k * 16, -h, 8, 30 + 20 * hash(k), 4), '#e0c890', { boil: .1 }); } });
  if (eaten > 0) for (let k = 0; k < 3; k++) fillOnly(ell(24, -h + 20 + k * 26, 10, 12, 8), '#1d1820', { boil: .1 });
  stroke([[0, -h], [0, -h - 16]], 4);
  if (lit) flame(0, -h - 12, 1, t);
  pop();
}
export function mouse(x, y, s = 1, t = 0, face = -1) {
  push(); translate(x, y); scale(s * face, s);
  shape(ell(0, -30, 60, 34, 14), { fill: '#8a8f98', lw: 5 }); shape(ell(56, -40, 30, 24, 12), { fill: '#8a8f98', lw: 5 }); shape(ell(46, -70, 18, 18, 10), { fill: '#c8ccd4', lw: 4 });
  fillOnly(ell(70, -46, 5, 5, 4), '#1d1820', { boil: 0 }); fillOnly(ell(86, -38, 6, 5, 4), '#f08aa0', { boil: 0 });
  const ch = Math.sin(t * 20) * 4; stroke([[80, -30 + ch], [92, -28 + ch]], 3);
  stroke(spline([[-60, -26], [-110, -10], [-130, -40]]), 4);
  pop();
}

// ———— home: the living room, with the ceiling lamp ————
export function home(t, { glow = 0 } = {}) {
  livingRoom(t, { glow });
  stroke([[560, -400], [560, 120]], 5); shape([...arc(560, 200, 120, 70, Math.PI, TAU, 16), [680, 200], [440, 200]], { fill: '#3fb6e8', lw: 6 });
  const b = ACT.bulb; bulb(560, 200, .7, { on: b === 0 || b === 2, blown: b === 1, led: b === 2, t });
  if (b === 0 || b === 2) glowAt(560, 300, 500, .35);
}
// ———— the hook: in a cave, a stone lamp with a flame; painted animals around ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a1d18', { boil: 0 });
  glowAt(540, 1100, 900, .5, '255,170,80');
  stroke(spline([[200, 700], [260, 640], [400, 630], [460, 660], [470, 710], [230, 720], [200, 700]]), 8, { line: '#c46a2a' });
  stoneLamp(540, 1240, 2.4, t);
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('DANS LES GROTTES…', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('UNE LAMPE À GRAISSE !', 0, 100, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: prehistory — a rock shelter: stone walls, painted aurochs, a stone lamp on a ledge ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#6a4a34', { boil: 0 });
  for (let k = 0; k < 7; k++) fillOnly(ell(-600 + k * 480, 300 + (k % 3) * 140, 200, 90, 20, k), 'rgba(140,90,60,.35)', { boil: .2 });
  push(); translate(900, 520); scale(1.3); stroke(spline([[-160, 0], [-100, -70], [60, -80], [150, -40], [170, 20], [-140, 30], [-160, 0]]), 10, { line: '#2a1a14' }); fillOnly(spline([[-150, 0], [-100, -60], [60, -70], [140, -30], [160, 20], [-130, 26]]), 'rgba(196,106,42,.6)', { boil: .2 }); pop();
  gnd('#4a3020');
  shape(rr(1150, FLOOR - 300, 260, 260, 20), { fill: '#7a6a5a', lw: 6 });
  stoneLamp(1280, FLOOR - 300, 1, t, { lit: ACT.lamp, smoke: ACT.smoke || 0 });
  if (ACT.lamp) glowAt(1300, FLOOR - 380, 700, .3, '255,180,90');
}
export function lampIns(t, u) {   // insert: a hollow stone + fat + a wick = a lamp
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a3020', { boil: 0 });
  const k = ss(clamp(u / .6));
  glowAt(540, 1000, 600, .4 * k, '255,180,90');
  stoneLamp(540, 1150, 2.6, t, { lit: k > .8 });
  text(k > .8 ? 'UNE LAMPE !' : 'PIERRE + GRAISSE + MÈCHE', 540, 440, { font: `400 ${k > .8 ? 70 : 50}px Bungee`, fill: '#fff', outlineW: 10 });
}

// ———— w2: Rome, 2 000 years ago — a room with a painted wall, a window, an oil lamp on a stand ————
export function w2(t) {
  wall('#c8584a'); fillOnly(rect(X0, 300, X1 - X0, 500), '#e8c88a', { boil: 0 }); for (let k = 0; k < 8; k++) shape(rr(-800 + k * 450, 360, 300, 380, 6), { fill: 'rgba(255,255,255,.12)', lw: 4, line: '#8a3a2a' });
  shape(rr(1700, 300, 300, 400, 8), { fill: '#1d2850', lw: 7, shade: () => { for (let k = 0; k < 6; k++) fillOnly(ell(1740 + k * 44, 360 + (k % 3) * 90, 4, 4, 4), '#fff', { boil: 0 }); } });
  gnd('#b8a080'); for (let k = 0; k < 20; k++) stroke(rect(-900 + k * 180, FLOOR - 40, 180, 90), 2, { line: '#a08868' });
  push(); translate(1250, FLOOR - 40); stroke([[0, 0], [0, -460]], 10, { line: '#8a6a3a' }); shape(ell(0, 0, 70, 16, 10), { fill: '#8a6a3a', lw: 5 }); shape(ell(0, -470, 80, 14, 10), { fill: '#8a6a3a', lw: 5 }); pop();
  oilLamp(1250, FLOOR - 484, .9, t, { lit: ACT.lamp });
  if (ACT.lamp) glowAt(1370, FLOOR - 540, 700, .3);
}

// ———— w3: Middle Ages — a cottage at night: timber, a hearth gone cold, a table with a book and a tallow candle; a mouse hole ————
export function w3(t) {
  wall('#a8906a', '#8a7454', 200);
  for (let k = 0; k < 4; k++) stroke([[-800 + k * 900, -400], [-400 + k * 900, 900]], 18, { line: '#5a3a24' });
  plank('#7a5a3e', '#5e442e');
  shape(arc(2000, FLOOR - 40, 70, 60, Math.PI, TAU, 12), { fill: '#1d1820', lw: 6 });   // the mouse hole
  box(950, FLOOR - 320, 600, 40, '#6e4426', 6); for (const x of [980, 1500]) shape(rr(x, FLOOR - 280, 30, 240, 6), { fill: '#5a3a24', lw: 5 });
  shape(rr(1050, FLOOR - 350, 220, 30, 6), { fill: '#7a2a2a', lw: 5 });
  candle(1380, FLOOR - 322, .9, t, { lit: ACT.lamp, eaten: ACT.eaten || 0 });
  if (ACT.lamp) glowAt(1380, FLOOR - 560, 700, .3);
}
export function suifIns(t, u) {   // insert: mutton fat (tallow) poured round a wick → a candle that drips and smokes
  fillOnly(rect(-2000, -2000, 5000, 6000), '#a8906a', { boil: 0 });
  const k = ss(clamp(u / .6));
  candle(540, 1350, 2.2, t, { lit: k > .7 });
  for (let j = 0; j < 3; j++) fillOnly(rr(500 + j * 30, 1350 - 480, 14, 60 + 80 * k * hash(j), 7), '#e0c890', { boil: .1 });
  text('LE SUIF : DE LA GRAISSE DE MOUTON', 540, 440, { font: '400 40px Bungee', fill: '#fff', outlineW: 10 });
  if (k > .7) text('ÇA COULE… ÇA SENT !', 540, 540, { font: '400 48px Bungee', fill: '#ffe24a', outlineW: 10 });
}

// ———— w4: Menlo Park, 1879 — Edison's laboratory: shelves of jars, a dynamo, a bench of glass bulbs ————
export function w4(t) {
  wall('#d8c8a8', '#c8b898', 200);
  for (let r = 0; r < 3; r++) { shape(rect(-700, 320 + r * 180, 900, 22), { fill: '#6e4426', lw: 5 }); for (let k = 0; k < 8; k++) shape(rr(-660 + k * 110, 250 + r * 180, 60, 70, 10), { fill: ['#7ac0f0', '#e0b04a', '#c22f3a', '#7ac85a'][(k + r) % 4], lw: 4 }); }
  plank('#8a6a44', '#6e5034');
  push(); translate(300, FLOOR - 40); shape(rr(-140, -260, 280, 260, 20), { fill: '#3a3340', lw: 6 }); push(); translate(0, -150); rotate(t * 4); for (let k = 0; k < 6; k++) { rotate(TAU / 6); stroke([[0, 0], [90, 0]], 8, { line: '#c9a44a' }); } pop(); pop();
  box(900, FLOOR - 320, 700, 40, '#6e4426', 6); for (const x of [930, 1560]) shape(rr(x, FLOOR - 280, 30, 240, 6), { fill: '#5a3a24', lw: 5 });
  for (let k = 0; k < 4; k++) bulb(1000 + k * 150, FLOOR - 520, .5, { on: k === 3 && ACT.lamp, blown: k < 3, t });
  stroke(spline([[300, FLOOR - 300], [700, FLOOR - 500], [1450, FLOOR - 560]]), 4, { line: '#3a3340' });
  if (ACT.lamp) glowAt(1450, FLOOR - 470, 700, .35);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', vest: '#8a8f98', skin: '#f2c9a0', hairC: '#8a8a8a', face: -1, arms: -.8, sm: .4 });   // Edison, at work
}
export function filamentIns(t, u) {   // insert: a cotton thread turned to carbon glows… 13 hours on the clock
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1d1820', { boil: 0 });
  glowAt(540, 1000, 600, .5);
  bulb(540, 760, 2.4, { on: 1, t });
  const hh = Math.floor(ss(clamp(u / .9)) * 13);
  push(); translate(540, 610); shape(rr(-170, -60, 340, 120, 20), { fill: '#2a2430', lw: 6, boil: 0 }); text(`${hh} H`, 0, 24, { font: '400 72px Bungee', fill: '#ffe24a', outlineW: 0 }); pop();
  text('UN FIL DE CARBONE', 540, 440, { font: '400 60px Bungee', fill: '#fff', outlineW: 10 });
}
// ———— home again: the LED ————
export function ledIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a3f6a', { boil: 0 });
  const k = ss(clamp(u / .4));
  glowAt(540, 1000, 600, .4 * k);
  bulb(540, 760, 2.4, { on: k > .5, led: 1, t });
  push(); translate(540, 1180); shape(rr(-260, -60, 520, 120, 20), { fill: '#2a2430', lw: 6, boil: 0 }); text('25 000 H', 0, 24, { font: '400 72px Bungee', fill: '#7affc8', outlineW: 0 }); pop();
  text('UNE AMPOULE LED', 540, 440, { font: '400 64px Bungee', fill: '#fff', outlineW: 10 });
}
export function titleProp(t) { bulb(0, -60, .5, { on: 1, t }); }
