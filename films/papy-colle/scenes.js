// scenes.js — « L'histoire de la colle » (formule CLASSEMENT) : le pot de colle de Malik est tout sec ; il essaie les colles d'autrefois
// et leur met une note : le goudron d'écorce de bouleau des Néandertaliens, la colle d'os des menuisiers d'Égypte, la super-glu de 1951,
// le bâton de colle de 1967. Un événement par époque (la plume collée sur Papy, les mouches, la main collée sur la tête de Papy,
// le rouge à lèvres dans l'avion), un gag récurrent (« Sur la tête de Papy » : plume, puis mouche, puis la main de Malik).
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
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
export function gluePot(x, y, s = 1, { dry = 0, cap = 1 } = {}) {   // Malik's school glue pot: a squat jar, white paste, a blue cap with a brush
  push(); translate(x, y); scale(s);
  shape(rr(-70, -130, 140, 130, 22), { fill: 'rgba(230,240,250,.9)', lw: 6, shade: () => { fillOnly(rect(-70, dry ? -60 : -100, 140, 140), dry ? '#d9cfae' : '#fbfaf2', { boil: .2 }); if (dry) for (let k = 0; k < 4; k++) stroke([[-50 + k * 30, -55], [-40 + k * 30, -20]], 3, { line: '#b8a978' }); } });
  shape(rr(-50, -100, 100, 40, 8), { fill: '#ffe24a', lw: 4 }); text('COLLE', 0, -80, { font: '800 22px "Baloo 2"', fill: INK });
  if (cap) shape(rr(-74, -160, 148, 36, 10), { fill: '#3f7aff', lw: 6 });
  pop();
}
export function capOff(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-74, -36, 148, 36, 10), { fill: '#3f7aff', lw: 6 }); stroke([[0, -36], [0, -110]], 8, { line: '#c98e4a' }); pop(); }
export function feather(x, y, s = 1, a = 0) {   // a big white feather with a grey tip
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[0, 0], [-26, -60], [-30, -140], [-6, -220], [10, -230], [26, -150], [20, -60]]), { fill: '#fbfaf6', lw: 5, shade: () => { fillOnly(rect(-40, -240, 80, 70), '#8a8f98', { boil: .2 }); for (let k = 0; k < 6; k++) stroke([[2, -40 - k * 30], [-22, -60 - k * 30]], 2, { line: '#c0c4cc' }); } });
  stroke(spline([[4, 20], [2, -80], [0, -210]], false), 3, { line: '#8a8f98' });
  pop();
}
export function fly(x, y, t, s = 1, ph = 0) {   // a fat cartoon fly, wings buzzing at 12 fps
  push(); translate(x, y); scale(s);
  const fl = Math.floor(t * 24 + ph) % 2;
  for (const k of [-1, 1]) shape(ell(k * 12, -16 - fl * 4, 14, 22, 10, k * .4), { fill: 'rgba(220,240,255,.8)', lw: 3 });
  shape(ell(0, 0, 18, 14, 12), { fill: '#2a3a2a', lw: 4 }); fillOnly(ell(-12, -4, 6, 6, 8), '#c22f3a', { boil: .1 });
  pop();
}
export function tube(x, y, s = 1, a = 0, open = 1) {   // a small silver tube of glue, a nozzle (no label, no brand)
  push(); translate(x, y); rotate(a); scale(s);
  shape([[-70, -30], [60, -24], [60, 24], [-70, 30], [-80, 0]], { fill: '#d8dce4', lw: 5, shade: () => fillOnly(rect(-80, -30, 140, 14), 'rgba(255,255,255,.6)', { boil: 0 }) });
  shape(rr(-20, -16, 50, 32, 6), { fill: '#e8452f', lw: 3 });
  shape([[60, -14], [100, -6], [100, 6], [60, 14]], { fill: open ? '#fbfaf6' : '#e8452f', lw: 4 });
  pop();
}
export function stick(x, y, s = 1, a = 0, out = .5, { lip = 0 } = {}) {   // the glue stick (or the lipstick): a tube; a twist ring; what pops out
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-34, -10, 68, 150, 10), { fill: lip ? '#c9a440' : '#ffcf3a', lw: 5, shade: () => fillOnly(rect(-34, -10, 18, 160), 'rgba(255,255,255,.3)', { boil: 0 }) });
  shape(rr(-38, 110, 76, 36, 8), { fill: lip ? '#8a6a20' : '#3f7aff', lw: 5 });
  const h = 20 + 80 * out;
  shape(lip ? [[-26, -10], [-26, -h], [20, -h - 30], [26, -h - 18], [26, -10]] : rr(-28, -h, 56, h, 14), { fill: lip ? '#d6283a' : '#fbfaf6', lw: 5 });
  pop();
}
const birch = (x, y, s = 1) => { push(); translate(x, y); scale(s); shape(rr(-22, -700, 44, 700, 10), { fill: '#f4f1ea', lw: 6, shade: () => { for (let k = 0; k < 9; k++) fillOnly(rr(k % 2 ? -22 : 0, -660 + k * 72, 24, 10, 4), '#2a2430', { boil: .2 }); } }); shape(spline([[-180, -640], [-140, -780], [0, -840], [140, -780], [180, -640], [0, -600]]), { fill: '#8ab84a', lw: 6 }); pop(); };
export function fire(x, y, t, s = 1) {
  push(); translate(x, y); scale(s);
  for (const a of [-.4, .4]) stroke([[-70 * Math.cos(a) * 1.4, 0], [70 * Math.cos(a) * 1.4, -30 * Math.sin(a)]], 18, { line: '#6e4426' });
  const f = Math.floor(t * 12) % 3;
  shape(spline([[-60, -10], [-50, -80 - f * 10], [-14, -60], [0, -150 + f * 8], [24, -70], [50, -100 - f * 6], [60, -10]]), { fill: '#ff9a3c', lw: 5 });
  shape(spline([[-30, -10], [-20, -60], [0, -90 + f * 6], [20, -60], [30, -10]]), { fill: '#ffe24a', lw: 0, stroke: false });
  pop();
}
export function smoke(x, y, t, n = 5, col = 'rgba(120,110,120,.55)') { for (let k = 0; k < n; k++) { const v = (t * .5 + k / n) % 1; fillOnly(ell(x + Math.sin(v * 6 + k) * 40 + v * 60, y - v * 600, 40 + v * 90, 34 + v * 70, 14), col.replace(/[\d.]+\)$/, `${(1 - v) * .6})`), { boil: .4 }); } }
export function bark(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(rr(-60, -24, 120, 48, 22), { fill: '#f4f1ea', lw: 5, shade: () => { for (let k = 0; k < 3; k++) fillOnly(rr(-40 + k * 34, -10, 18, 7, 3), '#2a2430', { boil: .2 }); } }); pop(); }
export function spear(x, y, s = 1, a = 0, tar = 1) {   // a wooden shaft; a flint point fixed with black birch tar
  push(); translate(x, y); rotate(a); scale(s);
  stroke([[-300, 0], [120, 0]], 16, { line: '#8a5a34' }); stroke([[-300, 0], [120, 0]], 6, { line: '#a87a4a' });
  shape([[110, -26], [230, 0], [110, 26], [96, 0]], { fill: '#8a8f98', lw: 5 });
  if (tar) shape(rr(70, -20, 60, 40, 12), { fill: '#1d1820', lw: 4 });
  pop();
}

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: night in the Stone Age; a Neanderthal heats rolls of birch bark in the embers; a black drip ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2450', { boil: 0 }); for (let k = 0; k < 40; k++) dot(hash(k) * 1080, hash(k + 9) * 900, 2.5, '#fff6dc');
  push(); translate(540, 1100); scale(lerp(1, 1.08, u));
  fillOnly(rect(-1000, 280, 2000, 900), '#5a4a3a', { boil: 0 }); stroke([[-1000, 280], [1000, 280]], 6);
  birch(-420, 290, .9); birch(430, 290, .8);
  fillOnly(ell(60, 260, 360, 140, 30), 'rgba(255,170,80,.25)', { boil: .2 });
  fire(80, 280, t, 1.2); bark(40, 200, .9, -.2); bark(140, 210, .8, .3);
  figure(-200, 290, .9, t, { era: 'antique', hat: null, top: '#8a5a34', topS: '#6e4426', belt: '#5a361e', skin: '#c98e6a', hairC: '#5a3a1e', face: 1, arms: -.3, sm: .5 });
  spear(260, 120, .7, -.6, 1);
  const d = (t * .9) % 1; fillOnly(ell(140, 150 + d * 120, 12, 18, 10), '#1d1820', { boil: .1 });
  smoke(80, 120, t, 4);
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('DE LA COLLE…', 0, 0, { font: '400 76px Bungee', fill: '#fff', outlineW: 14 });
  text('EN ÉCORCE ?', 0, 100, { font: '400 80px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}
// home: Malik turns his pot upside down: a dry lump drops out — TOC
export function dryIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8874f', { boil: 0 }); for (let k = 0; k < 6; k++) stroke([[-100, 300 + k * 260], [1200, 320 + k * 260]], 4, { line: '#a0703e' });
  const k = ss(clamp(u / .3));
  push(); translate(540, 900); rotate(Math.PI * k); gluePot(0, 60, 3, { dry: 1, cap: 0 }); pop();
  if (u > .35) { const f = clamp((u - .35) / .15); shape(rr(460, lerp(860, 1300, f * f), 160, 110, 30), { fill: '#d9cfae', lw: 6 }); }
  if (u > .5) { text('TOC !', 760, 1260, { font: '400 90px Bungee', fill: '#ff7a6b', outlineW: 14 }); text('TOUT SEC !', 540, 420, { font: '400 76px Bungee', fill: '#fff', outlineW: 14 }); }
}

// ———— w1: the Stone Age, 200 000 years ago — a birch wood at dusk, a rock shelter, a fire, Neanderthals ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#f0a870', { boil: 0 }); fillOnly(rect(X0, -1200, X1 - X0, 1100), '#e88a60', { boil: 0 }); fillOnly(ell(300, 260, 120, 120, 30), '#ffe680', { boil: .2 });
  shape([[1500, FLOOR - 40], [1560, 100], [1900, -100], [2600, -100], [2600, FLOOR - 40]], { fill: '#8a7a6a', lw: 7, shade: () => fillOnly(ell(2000, FLOOR - 200, 260, 300, 20), '#3a3036', { boil: .2 }) });
  for (const [x, s] of [[-500, .9], [-120, 1.05], [250, .85], [2300, .9]]) birch(x, FLOOR - 40, s);
  gnd('#7a6a48'); for (let k = 0; k < 14; k++) stroke([[-800 + k * 240, FLOOR + 20], [-780 + k * 240, FLOOR - 10]], 4, { line: '#5a4a30' });
  fire(1250, FLOOR - 40, t, 1); for (let k = 0; k < 3; k++) bark(1080 + k * 50, FLOOR - 60, .7, k * .5);
  for (let k = 0; k < 7; k++) feather(-260 + k * 30, FLOOR - 40, .35, -1.4 + k * .3);   // a heap of feathers (they will matter)
  if (!VIEW.ins) { figure(2000, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#8a5a34', topS: '#6e4426', belt: '#5a361e', skin: '#c98e6a', hairC: '#5a3a1e', face: -1, arms: -.5, sm: .5 }); spear(1880, FLOOR - 520, .7, -1.25); }
}
export function barkIns(t, u) {   // insert: bark rolls → heat, no air → a black tar → it fixes the flint point
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a4a3a', { boil: 0 });
  const k1 = ss(clamp(u / .3)), k2 = ss(clamp((u - .35) / .25)), k3 = ss(clamp((u - .65) / .25));
  for (let k = 0; k < 3; k++) bark(300 + k * 240, lerp(500, 760, k1), 1.4, k * .3);
  if (k1 >= 1) { fillOnly(ell(540, 900, 380, 120, 30), 'rgba(255,140,60,.4)', { boil: .2 }); fire(540, 960, t, 1.8); text('+ FEU', 540, 420, { font: '400 64px Bungee', fill: '#ffe24a', outlineW: 12 }); }
  else text('ÉCORCE DE BOULEAU', 540, 420, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
  if (k2 > 0) { const y = lerp(1000, 1100, k2); fillOnly(ell(540, y, 30, 40, 12), '#1d1820', { boil: .1 }); text('= GOUDRON', 540, 1230, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 }); }
  if (k3 > 0) { fillOnly(rect(-2000, -2000, 5000, 6000), `rgba(90,74,58,${k3})`, { boil: 0 }); if (k3 > .5) { spear(500, 900, 2.2, -.1); text('LA LANCE TIENT !', 540, 1230, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 12 }); } }
}

// ———— w2: Egypt, 3 000+ years ago — a carpenter's workshop: a sandstone wall, a chair and a chest being glued, a pot boiling bones ————
export function bonePot(x, y, t, s = 1, stink = 1) {
  push(); translate(x, y); scale(s);
  fire(0, 0, t, .8);
  shape([[-120, -200], [120, -200], [100, -40], [-100, -40]], { fill: '#b8603a', lw: 6, shade: () => fillOnly(rect(-120, -200, 240, 30), '#8a4a2a', { boil: .2 }) });
  fillOnly(ell(0, -200, 116, 20, 20), '#c8b890', { boil: .3 });
  for (const [bx, a] of [[-40, -.5], [30, .4]]) { push(); translate(bx, -210); rotate(a); shape(rr(-10, -90, 20, 90, 8), { fill: '#f4f1ea', lw: 4 }); shape(ell(-10, -90, 14, 14, 8), { fill: '#f4f1ea', lw: 4 }); shape(ell(10, -90, 14, 14, 8), { fill: '#f4f1ea', lw: 4 }); pop(); }
  const b = Math.floor(t * 12) % 4; fillOnly(ell(-50 + b * 30, -206, 14, 8, 8), '#e8dcc0', { boil: .2 });
  if (stink) for (let k = 0; k < 3; k++) { const v = (t * .6 + k / 3) % 1, xx = -60 + k * 60; stroke(spline([[xx, -240 - v * 300], [xx + 30, -280 - v * 300], [xx - 10, -330 - v * 300], [xx + 20, -380 - v * 300]], false), 7, { line: `rgba(120,190,80,${1 - v})` }); }
  pop();
}
export function chest(x, y, s = 1) {   // a pharaoh's wooden chest: gold edges, blue and gold squares (no writing)
  push(); translate(x, y); scale(s);
  box(-200, -220, 400, 220, '#a8703a', 10); shape(rr(-210, -260, 420, 50, 10), { fill: '#e9b949', lw: 6 });
  for (let k = 0; k < 4; k++) shape(rr(-170 + k * 90, -180, 70, 70, 6), { fill: k % 2 ? '#e9b949' : '#2f6a8a', lw: 4 });
  for (const lx of [-190, 170]) shape(rr(lx, -2, 20, 40, 4), { fill: '#a8703a', lw: 4 });
  pop();
}
export function w2(t, { flies = 0 } = {}) {
  wall('#e8c890'); for (let k = 0; k < 6; k++) fillOnly(rect(-800 + k * 520, 200, 300, 18), '#c8a060', { boil: 0 });
  for (let k = 0; k < 4; k++) { const x = -500 + k * 700; shape(rr(x, 300, 120, 160, 10), { fill: '#d0a868', lw: 5 }); fillOnly(ell(x + 60, 360, 22, 22, 12), '#2f6a8a', { boil: .2 }); fillOnly(rect(x + 30, 410, 60, 14), '#c22f3a', { boil: .2 }); }   // painted panels: simple shapes, no writing
  shape(rr(400, 120, 240, 380, 120), { fill: '#9ad0f0', lw: 7 }); stroke([[520, 120], [520, 500]], 6);   // a window onto the sky
  gnd('#d0b080');
  chest(1700, FLOOR - 40, .9);
  // a half-built chair, clamped with a cord
  push(); translate(-300, FLOOR - 40); for (const lx of [-80, 80]) shape(rr(lx - 10, -260, 20, 260, 4), { fill: '#a8703a', lw: 4 }); shape(rr(-100, -150, 200, 26, 4), { fill: '#c98e4a', lw: 4 }); shape(rr(-100, -380, 20, 230, 4), { fill: '#a8703a', lw: 4 }); stroke([[-90, -300], [90, -150]], 4, { line: '#e8dcc0' }); pop();
  bonePot(1250, FLOOR - 40, t, 1, 1);
  if (!VIEW.ins) figure(2150, FLOOR - 30, .78, t, { era: 'antique', hat: 'wrap', hatC: '#f1e3c2', top: '#f1e3c2', topS: '#d6c3a0', skin: '#a8714a', face: -1, arms: -.7, sm: .5 });
  for (let k = 0; k < flies; k++) { const a = t * (2 + k * .3) + k * 1.7; fly(1250 + Math.cos(a) * (140 + k * 20), FLOOR - 420 + Math.sin(a * 1.3) * 80, t, 1.2, k); }
}

// ———— w3: USA, 1951 — a chemistry lab: tiles, benches, glassware, a window on a car park ————
export function flask(x, y, s = 1, col = '#7affc8') { push(); translate(x, y); scale(s); shape([[-16, -120], [16, -120], [16, -70], [60, -10], [60, 0], [-60, 0], [-60, -10], [-16, -70]], { fill: 'rgba(220,240,255,.7)', lw: 4, shade: () => fillOnly(rect(-60, -40, 120, 40), col, { boil: .2 }) }); pop(); }
export function w3(t) {
  wall('#d8ecea'); for (let y = -1000; y < FLOOR - 40; y += 90) stroke([[X0, y], [X1, y]], 2, { line: '#bcd8d4' });
  shape(rr(-500, 260, 600, 420, 10), { fill: '#bfe0f4', lw: 7, shade: () => { for (const [cx, c] of [[-380, '#e8452f'], [-120, '#3fb6e8']]) shape(rr(cx, 560, 160, 70, 20), { fill: c, lw: 4 }); } }); stroke([[-200, 260], [-200, 680]], 6);
  shape(rr(300, 160, 1400, 40, 6), { fill: '#e9e4d6', lw: 5 }); for (let k = 0; k < 9; k++) flask(380 + k * 150, 160, .6, ['#7affc8', '#ffcf3a', '#ff7a9a'][k % 3]);
  plank('#c8c0b0', '#b0a898');
  box(1000, FLOOR - 360, 900, 50, '#5a6a7a', 6); box(1020, FLOOR - 310, 860, 270, '#8a9aaa', 6);
  for (let k = 0; k < 3; k++) flask(1120 + k * 180, FLOOR - 360, .8, ['#7affc8', '#ffcf3a', '#ff7a9a'][k]);
  tube(1700, FLOOR - 390, .9, 0);
  if (!VIEW.ins) figure(2150, FLOOR - 30, .78, t, { era: 'lab', hat: null, skin: '#f2c9a0', hairC: '#4a3a2c', face: -1, arms: -.6, sm: .5 });   // Coover
}
export function dropIns(t, u) {   // insert: one drop between two pieces… press… stuck, in seconds
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8a9aaa', { boil: 0 });
  tube(300, 560, 3, .55, 1);
  const d = clamp((u - .15) / .2), j = ss(clamp((u - .4) / .15));
  if (d > 0 && d < 1) fillOnly(ell(480, lerp(720, 1020, d * d), 18, 26, 12), 'rgba(240,250,255,.95)', { boil: .1 });
  shape(rr(200, 1060, 320, 120, 12), { fill: '#e8452f', lw: 7 }); shape(rr(lerp(820, 520, j), 1060, 320, 120, 12), { fill: '#3fb6e8', lw: 7 });
  text('1 GOUTTE', 540, 420, { font: '400 72px Bungee', fill: '#fff', outlineW: 14 });
  if (j >= 1) { const s = clamp((u - .55) / .4); text(`${Math.ceil(10 - s * 9)} s…`, 540, 560, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 }); if (s >= 1) text('COLLÉ !', 540, 1280, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 }); }
}

// ———— w4: West Germany, 1967 — inside a propeller airliner: a curved cabin, round windows, rows of seats ————
export function seat(x, y, s = 1, col = '#3f5bd6') { push(); translate(x, y); scale(s); shape(rr(-60, -360, 120, 240, 30), { fill: col, lw: 6 }); shape(rr(-80, -140, 180, 60, 20), { fill: col, lw: 6 }); shape(rr(-50, -400, 100, 50, 16), { fill: '#f4f1ea', lw: 4 }); stroke([[0, -80], [0, 0]], 10); pop(); }
export function w4(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#e9e4d6', { boil: 0 });
  shape(spline([[X0, -200], [800, -60], [X1, -200], [X1, 180], [800, 260], [X0, 180]]), { fill: '#d3ccb9', lw: 6 });   // the luggage racks
  for (let k = 0; k < 7; k++) { const x = -600 + k * 460; shape(ell(x, 560, 80, 110, 24), { fill: '#7ac0ee', lw: 8, shade: () => { const cx = ((t * 120 + k * 90) % 260) - 130; fillOnly(ell(x + cx, 600, 60, 26, 14), '#fff', { boil: .2 }); } }); }
  gnd('#7a2a3a'); for (let k = 0; k < 20; k++) stroke([[-800 + k * 180, FLOOR - 40], [-760 + k * 180, 2400]], 3, { line: '#6a1e2e' });
  for (const x of [-500, 2200]) seat(x, FLOOR - 40);
  seat(1500, FLOOR - 40, 1, '#3f5bd6'); seat(1800, FLOOR - 40, 1, '#3f5bd6');
  if (!VIEW.ins) {
    figure(1500, FLOOR - 140, .72, t, { era: 'f_lady', top: '#ff7a9a', skin: '#f2c9a0', hairC: '#c9a440', face: -1, arms: -1.1, sm: .6 });   // the lady with her lipstick
    stick(1418, FLOOR - 660, .45, -.9, .6, { lip: 1 });
    figure(1800, FLOOR - 140, .74, t, { era: 'fifties', top: '#5a4a3a', topS: '#4a3a2c', skin: '#f2c9a0', hairC: '#8a6a4a', face: -1, arms: -.4, sm: .5 });   // Dierichs, watching
    seat(1530, FLOOR - 40, .7, '#2f4ab0'); seat(1830, FLOOR - 40, .7, '#2f4ab0');
  }
}
export function stickIns(t, u) {   // insert: the lipstick twists up… idea!… the same tube, with glue inside
  fillOnly(rect(-2000, -2000, 5000, 6000), '#7ac0ee', { boil: 0 });
  const tw = u < .4 ? ss(clamp(u / .3)) : 1, sw = ss(clamp((u - .45) / .15));
  const lip = sw < .5;
  push(); translate(540, 1000); scale(sw < .5 ? 1 - sw * 2 : (sw - .5) * 2, 1); stick(0, 0, 3.2, 0, lip ? tw : ss(clamp((u - .6) / .3)), { lip: lip ? 1 : 0 }); pop();
  if (u < .1 || lip) { const r = Math.floor(t * 12) % 4; stroke(arc(540, 1440, 160, 40, Math.PI * .2 + r * .2, Math.PI * .8 + r * .2, 12), 8, { line: '#fff' }); }
  text(lip ? 'ROUGE À LÈVRES…' : '…COLLE EN BÂTON !', 540, 420, { font: '400 64px Bungee', fill: lip ? '#fff' : '#ffe24a', outlineW: 14 });
  if (u > .2 && lip) text('ÇA TOURNE !', 540, 560, { font: '400 52px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— home again: the pot was dry because its cap was off ————
export function capIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8874f', { boil: 0 }); for (let k = 0; k < 6; k++) stroke([[-100, 300 + k * 260], [1200, 320 + k * 260]], 4, { line: '#a0703e' });
  gluePot(380, 1200, 2.4, { dry: 1, cap: 0 });
  const k = ss(clamp((u - .2) / .3)); capOff(lerp(1400, 820, k), 1210, 2);
  if (k >= 1) { stroke(ell(820, 1160, 200, 110, 20), 8, { line: '#e8452f' }); text('LE BOUCHON !', 540, 520, { font: '400 76px Bungee', fill: '#e8452f', outlineW: 14 }); }
}
// home: Malik's notebook: dinosaur pictures glued in, one by one
export function notebook(x, y, s = 1, n = 0, t = 0) {
  push(); translate(x, y); scale(s);
  shape(rr(-260, -170, 520, 340, 12), { fill: '#fbfaf6', lw: 6 }); stroke([[0, -170], [0, 170]], 5);
  for (let k = 0; k < 6; k++) stroke([[-240, -110 + k * 50], [240, -110 + k * 50]], 2, { line: '#bfe0f4' });
  const P = [[-130, -60, '#5cbf4a', -.08], [130, -60, '#ff7a3c', .06], [-130, 80, '#3fb6e8', .05], [130, 80, '#ffcf3a', -.05]];
  P.slice(0, n).forEach(([px, py, c, a]) => { push(); translate(px, py); rotate(a); shape(rr(-90, -60, 180, 120, 6), { fill: c, lw: 4 }); shape(spline([[-50, 30], [-40, -10], [0, -20], [30, -40], [50, -30], [30, 0], [40, 30]]), { fill: 'rgba(255,255,255,.75)', lw: 3 }); pop(); });
  pop();
}
export function titleProp(t) { gluePot(0, 60, .45, {}); }
