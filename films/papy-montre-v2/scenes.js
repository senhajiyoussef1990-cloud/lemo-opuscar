// scenes.js — « L'histoire de la montre » (formule PANNE) : la montre de Malik est en panne et son match commence à cinq heures ;
// Papy l'emmène voir comment on lisait l'heure autrefois : l'horloge d'ombre égyptienne (un nuage !), la clepsydre d'Athènes
// (Malik bouche le trou : l'orateur ne s'arrête plus), l'horloge mécanique à une aiguille (DONG !), la montre de poche de
// Peter Henlein (elle roule). À chaque fois, l'heure est « en panne » ; à la fin, une pile neuve dans sa montre à quartz.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, cloud: 0, plug: 0, dong: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const hand = (a, len, lw, col = '#2a2430') => stroke([[0, 0], [Math.sin(a) * len, -Math.cos(a) * len]], lw, { line: col });

// ———— the props ————
// a clock face: hours h (0–12, fractional), minutes m (null = one hand only), with ticks
export function face(x, y, r, h, m = null, { fill = '#fbf6e8', rim = '#c9a44a', crack = 0, roman = 0 } = {}) {
  push(); translate(x, y);
  shape(ell(0, 0, r, r, 30), { fill: rim, lw: Math.max(4, r * .05) }); shape(ell(0, 0, r * .86, r * .86, 30), { fill, lw: Math.max(3, r * .03) });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; stroke([[Math.sin(a) * r * .72, -Math.cos(a) * r * .72], [Math.sin(a) * r * .8, -Math.cos(a) * r * .8]], Math.max(2, r * (k % 3 ? .02 : .04))); }
  if (roman) for (let k = 1; k <= 12; k++) { const a = k / 12 * TAU; text(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][k - 1], Math.sin(a) * r * .58, -Math.cos(a) * r * .58 + r * .05, { font: `800 ${Math.round(r * .14)}px "Baloo 2"`, fill: '#2a2430' }); }
  hand(h / 12 * TAU, r * (m == null ? .62 : .45), Math.max(3, r * .06));
  if (m != null) hand(m / 60 * TAU, r * .68, Math.max(2, r * .035));
  fillOnly(ell(0, 0, r * .07, r * .07, 10), '#2a2430', { boil: 0 });
  if (crack) stroke([[-r * .6, -r * .5], [-r * .1, -r * .1], [-r * .2, r * .2], [r * .5, r * .6]], Math.max(2, r * .03), { line: 'rgba(40,30,50,.8)' });
  pop();
}
// Malik's wristwatch (strap + face); broken: stopped hands and a crack
export function watch(x, y, s = 1, a = 0, { h = 10, m = 10, crack = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-34, -120, 68, 240, 18), { fill: '#3157d6', lw: 5 }); face(0, 0, 70, h, m, { rim: '#9aa4b8', crack });
  pop();
}
// Henlein's pocket clock: a little brass drum, one hand
export function pocket(x, y, s = 1, a = 0, h = 4) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(ell(0, 0, 80, 80, 26), { fill: '#a8782a', lw: 6 }); face(0, 0, 66, h, null, { rim: '#e0b04a', fill: '#f4e8c8' });
  shape(ell(0, -92, 16, 16, 10), { fill: '#e0b04a', lw: 4 });
  pop();
}
export function cloud(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-200, 60], [-230, -10], [-150, -60], [-90, -120], [10, -110], [80, -150], [170, -90], [230, -20], [200, 60]]), { fill: '#f4f6fa', lw: 7, shade: () => fillOnly(rect(-240, 20, 480, 60), 'rgba(120,130,160,.2)', { boil: .2 }) }); pop(); }
// Egyptian shadow clock: a bar with hour marks and a raised crosspiece casting a shadow along it
export function shadowClock(x, y, s = 1, sh = 1, len = .5) {
  push(); translate(x, y); scale(s);
  if (sh > 0) fillOnly([[-60, -36], [-60 + 600 * len, -36], [-60 + 600 * len, -16], [-60, -16]], `rgba(40,30,40,${.45 * sh})`, { boil: .1 });
  shape(rr(-80, -40, 620, 30, 6), { fill: '#c9a46a', lw: 6 });
  for (let k = 0; k < 5; k++) stroke([[40 + k * 110, -40], [40 + k * 110, -10]], 4, { line: '#6e4426' });
  shape(rr(-110, -150, 50, 140, 6), { fill: '#b88a4a', lw: 6 }); shape(rr(-150, -170, 130, 30, 6), { fill: '#b88a4a', lw: 6 });
  pop();
}
// the clepsydra: an upper pot with a spout at the bottom, a lower pot; flow 0 = plugged
export function clepsydra(x, y, t, { level = .7, flow = 1 } = {}) {
  push(); translate(x, y);
  shape(rr(-30, -330, 60, 330, 6), { fill: '#e8dcc8', lw: 5 });   // the stand
  shape(rr(-170, -330, 160, 24, 6), { fill: '#e8dcc8', lw: 5 });
  push(); translate(-90, -330);
  shape([[-110, -230], [110, -230], [90, -20], [40, 0], [-40, 0], [-90, -20]], { fill: '#c46a3a', lw: 7, shade: () => { fillOnly(rect(-110, -230 + 230 * (1 - level), 220, 230 * level), 'rgba(80,140,200,.35)', { boil: .2 }); for (let k = 0; k < 3; k++) stroke([[-60 + k * 60, -180], [-40 + k * 60, -60]], 3, { line: '#2a2430' }); } });
  shape(rr(70, -40, 70, 20, 6), { fill: '#c46a3a', lw: 5 });   // the spout
  pop();
  if (flow) { const ph = (t * 8) % 1; stroke([[60, -362], [64, -40]], 8, { line: 'rgba(110,170,230,.9)' }); for (let k = 0; k < 3; k++) fillOnly(ell(62, -340 + ((ph + k / 3) % 1) * 300, 6, 10, 8), '#bfe0f4', { boil: 0 }); }
  shape([[-40, -120], [160, -120], [140, 0], [-20, 0]], { fill: '#a8582e', lw: 7, shade: () => fillOnly(rect(-40, -60, 200, 60), 'rgba(80,140,200,.35)', { boil: .2 }) });
  pop();
}
// a church bell (swing in radians)
export function bell(x, y, s = 1, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  stroke([[0, -60], [0, 0]], 8, { line: '#5a4a3a' });
  shape(spline([[-60, 20], [-70, 100], [-120, 230], [120, 230], [70, 100], [60, 20], [0, 0]]), { fill: '#c9a44a', lw: 7, shade: () => fillOnly(rect(-130, 190, 260, 40), 'rgba(80,50,10,.25)', { boil: .2 }) });
  fillOnly(ell(0, 240, 22, 22, 10), '#5a4a3a', { boil: 0 });
  pop();
}

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: before watches, the sun: a stick, its shadow turning round it ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f0c878', { boil: 0 });
  const a = lerp(-1.1, 1.1, ss(u));
  push(); translate(540 - Math.sin(a) * 340, 760 - Math.cos(a) * 160); fillOnly(ell(0, 0, 90, 90, 30), '#fff2a0', { boil: .2 }); for (let k = 0; k < 10; k++) { const b = k / 10 * TAU + t; stroke([[Math.cos(b) * 110, Math.sin(b) * 110], [Math.cos(b) * 150, Math.sin(b) * 150]], 7, { line: '#fff2a0' }); } pop();
  fillOnly(ell(540, 1200, 440, 90, 40), '#d8a860', { boil: .1 });
  push(); translate(540, 1200); fillOnly([[-14, 0], [14, 0], [14 + Math.sin(a) * 420, Math.abs(Math.cos(a)) * 60 + 30], [-14 + Math.sin(a) * 420, Math.abs(Math.cos(a)) * 60 + 30]], 'rgba(60,40,30,.5)', { boil: .1 }); pop();
  shape(rr(526, 900, 28, 300, 6), { fill: '#8a5a34', lw: 6 });
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('AVANT LES MONTRES…', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('LE SOLEIL !', 0, 104, { font: '400 72px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Egypt, 3 500 years ago — desert, a far pyramid, the shadow clock on a stone slab; a cloud comes over the sun ————
export function w1(t) {
  const c = ACT.cloud || 0;
  fillOnly(rect(X0, -1200, X1 - X0, 2700), c > .5 ? '#b8c8d8' : '#9ad0f0', { boil: 0 });
  fillOnly(ell(1500, 400, 110, 110, 30), '#ffe680', { boil: .2 });
  cloud(lerp(2700, 1500, c), 420, 1.2);
  shape([[-500, 1000], [-150, 520], [200, 1000]], { fill: '#e8c070', lw: 6, shade: () => fillOnly([[-150, 520], [200, 1000], [-20, 1000]], 'rgba(120,70,20,.2)', { boil: .2 }) });
  fillOnly(spline([[X0, 1000], [200, 900], [900, 980], [1600, 880], [X1, 980], [X1, 1400], [X0, 1400]]), '#f0cc84', { boil: .1 });
  gnd('#e8c47a');
  shape(rr(1080, FLOOR - 90, 700, 60, 10), { fill: '#bca888', lw: 6 });
  shadowClock(1200, FLOOR - 90, 1, 1 - c, .55);
}
export function shadowIns(t, u) {   // insert: the shadow of the crosspiece along the marks — the shorter, the nearer noon
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f0cc84', { boil: 0 });
  const c = ACT.cloud || 0;
  push(); translate(260, 1050); scale(1.2); shadowClock(0, 0, 1, 1 - c, lerp(.95, .35, ss(u))); pop();
  text('L’OMBRE = L’HEURE', 540, 520, { font: '400 64px Bungee', fill: '#2a2430', outlineW: 0 });
}

// ———— w2: Athens, 2 400 years ago — a law court: white columns, a stone bench; the clepsydra; the orator ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 });
  shape(rect(X0, 120, X1 - X0, 80), { fill: '#f4f1ea', lw: 6 });
  for (let k = 0; k < 7; k++) shape(rr(-700 + k * 480, 200, 110, FLOOR - 240, 6), { fill: '#f4f1ea', lw: 6, shade: () => { for (let j = 0; j < 3; j++) stroke([[-670 + k * 480 + j * 28, 220], [-670 + k * 480 + j * 28, FLOOR - 60]], 3, { line: '#d8d0c0' }); } });
  gnd('#d8ccb4');
  box(-500, FLOOR - 170, 900, 60, '#e8e0d0', 6);
  clepsydra(1250, FLOOR - 40, t, { level: .7, flow: ACT.plug ? 0 : 1 });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#d8d0c0', belt: '#2f6a8a', skin: '#d8a070', hairC: '#6a6a6a', face: -1, arms: mo() > .1 ? -2.2 + .4 * Math.sin(t * 7) : -.8, mo: mo(), sm: .5 });   // the orator
}
export function clepsIns(t, u) {   // insert: the water runs out of the pot; when it's empty: STOP!
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8ccb4', { boil: 0 });
  const lv = lerp(.9, 0, ss(clamp(u / .85)));
  push(); translate(560, 1450); scale(1.6); clepsydra(0, 0, t, { level: lv, flow: lv > 0 ? 1 : 0 }); pop();
  text(lv > 0 ? 'L’EAU COULE…' : 'VIDE = STOP !', 540, 420, { font: '400 64px Bungee', fill: lv > 0 ? '#2a2430' : '#c22f3a', outlineW: 0 });
}

// ———— w3: about 1300 — inside a clock tower: stone, a big face with ONE hand, weights on ropes, the bell ————
export function w3(t) {
  wall('#b8b0a0'); for (let r = 0; r < 12; r++) for (let k = 0; k < 14; k++) stroke(rect(-900 + k * 260 + (r % 2) * 130, -200 + r * 120, 260, 120), 2, { line: '#a09888' });
  shape(rr(700, 60, 800, 260, 10), { fill: '#6e5034', lw: 6 });   // the beam with the bell
  bell(1950, 120, 1.3, (ACT.dong || 0) * .5 * Math.sin(t * 9));
  face(1100, 560, 280, 1, null, { roman: 1, fill: '#f4ecd8', rim: '#5a4a3a' });
  for (const [x, l] of [[1500, 520], [1600, 700]]) { stroke([[x, 300], [x, 300 + l]], 4, { line: '#5a4a3a' }); shape(rr(x - 34, 300 + l, 68, 120, 8), { fill: '#6a6258', lw: 6 }); }
  plank('#7a5a3e', '#5e442e');
}
export function clockIns(t, u) {   // insert: the face up close — one single hand, on the hours
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8b0a0', { boil: 0 });
  face(540, 1000, 400, lerp(.6, 1, ss(u)), null, { roman: 1, fill: '#f4ecd8', rim: '#5a4a3a' });
  text('UNE SEULE AIGUILLE', 540, 430, { font: '400 60px Bungee', fill: '#2a2430', outlineW: 0 });
}

// ———— w4: Nuremberg, about 1510 — Henlein's workshop: half-timbered window, a bench of tools and little drums, Henlein ————
export function w4(t) {
  wall('#c8a878', '#b89868', 170);
  shape(rr(-600, 220, 560, 460, 10), { fill: '#9ad0f0', lw: 7, shade: () => { for (let k = 0; k < 3; k++) { shape(rect(-560 + k * 180, 420, 150, 260), { fill: '#f4ecd8', lw: 4 }); shape([[-575 + k * 180, 420], [-485 + k * 180, 330], [-395 + k * 180, 420]], { fill: '#b8302a', lw: 4 }); stroke([[-560 + k * 180, 420], [-410 + k * 180, 680]], 4, { line: '#5a3a24' }); } } });
  for (let k = 0; k < 3; k++) face(200 + k * 250, 380, 80, 2 + k * 3, null, { rim: '#8a5a34' });
  plank('#8a6a44', '#6e5034');
  box(950, FLOOR - 330, 560, 50, '#6e4426', 6); for (const x of [990, 1430]) shape(rr(x, FLOOR - 280, 40, 240, 6), { fill: '#5a3a24', lw: 5 });
  for (let k = 0; k < 3; k++) { push(); translate(1040 + k * 110, FLOOR - 360); shape(ell(0, 0, 40, 30, 14), { fill: '#a8782a', lw: 5 }); pop(); }
  stroke(spline([[1350, FLOOR - 340], [1390, FLOOR - 380], [1420, FLOOR - 350], [1400, FLOOR - 335]]), 4, { line: '#5a4a3a' });
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'medieval', top: '#5a3a24', topS: '#3e2818', hat: 'coif', hatC: '#2a2430', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#8a6a4a', face: -1, arms: -.8, mo: mo(), sm: .5 });   // Peter Henlein
}
export function springIns(t, u) {   // insert: a coiled spring unwinds and turns the wheels — no weights, so it fits in a pocket
  fillOnly(rect(-2000, -2000, 5000, 6000), '#c8a878', { boil: 0 });
  const a = u * 4;
  push(); translate(380, 1000); rotate(-a * .4); const pts = []; for (let k = 0; k < 120; k++) { const b = k / 120 * 6 * TAU, r = 20 + k * 1.5 * lerp(1, 1.1, u); pts.push([Math.cos(b) * r, Math.sin(b) * r]); } stroke(pts, 7, { line: '#5a5a6a' }); pop();
  push(); translate(720, 900); rotate(a); shape(ell(0, 0, 160, 160, 40), { fill: '#e0b04a', lw: 7 }); for (let k = 0; k < 16; k++) { rotate(TAU / 16); shape(rect(150, -12, 30, 24), { fill: '#e0b04a', lw: 4 }); } fillOnly(ell(0, 0, 30, 30, 10), '#5a4a3a', { boil: 0 }); pop();
  text('UN RESSORT', 540, 440, { font: '400 66px Bungee', fill: '#2a2430', outlineW: 0 });
  if (u > .5) text('= UNE HORLOGE DE POCHE', 540, 1150, { font: '400 46px Bungee', fill: '#fff', outlineW: 10 });
}
// ———— home again: the quartz watch — a battery, a crystal that vibrates 32 768 times a second ————
export function quartzIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a3f6a', { boil: 0 });
  const k = ss(clamp(u / .4));
  push(); translate(540, 1000); face(0, 0, 330, 4.98, k < 1 ? 10 : 59 + 2 * (u - .4), { rim: '#9aa4b8' }); pop();
  push(); translate(lerp(1200, 540, k), lerp(600, 1000, k)); shape(ell(0, 0, 90, 90, 30), { fill: '#c0c4cc', lw: 7 }); text('+', 0, 22, { font: '400 70px Bungee', fill: '#2a2430', outlineW: 0 }); pop();
  if (k >= 1) { const v = Math.sin(t * 60) * 6; push(); translate(540 + v, 1480 - 120); shape(rr(-60, -24, 120, 48, 10), { fill: '#e0e8f0', lw: 5 }); pop(); text('32 768 VIBRATIONS / SECONDE', 540, 1480 - 220, { font: '400 40px Bungee', fill: '#ffe24a', outlineW: 10 }); }
  text(k < 1 ? 'UNE PILE NEUVE…' : 'LE QUARTZ VIBRE', 540, 440, { font: '400 64px Bungee', fill: '#fff', outlineW: 10 });
}
export function titleProp(t) { watch(0, 0, .5, Math.sin(t * 2) * .3, { h: 4.9, m: 55 }); }
