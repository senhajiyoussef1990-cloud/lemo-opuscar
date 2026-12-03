// scenes.js — « L'histoire de la machine à laver » (formule CLASSEMENT) : Malik a taché de ketchup la chemise préférée de Papy ;
// ils la lavent à chaque époque et Malik donne une note (la meilleure n'est pas celle qu'on croit).
// Un événement par époque (« de l'urine ?! » et le saut hors du bassin, la chemise emportée par l'eau, la chemise aplatie par les rouleaux,
// la chaussette rouge qui rend tout rose), des plans variés (cour romaine, vue du dessus des bassins, travelling le long du lavoir,
// schéma du cuvier, gros plan des rouleaux), un gag récurrent (la chaussette rouge qui dépasse de la poche de Malik… jusqu'à la machine).
// ACT = { id, u } is set by main.js for the line being spoken (u = progress 0..1); beats set id to the beat name.
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const SUN = { on: false };
export const ACT = { id: '', u: 0 };
const X0 = -900, X1 = 2400;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += 160) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const plank = (c, l) => { ground(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const on = (id, a = 0) => ACT.id === id && ACT.u >= a;
const water = (x, y, w, h, t, c = '#7ac0e8') => { shape(rr(x, y, w, h, 10), { fill: c, lw: 5 }); for (let k = 0; k < 4; k++) { const yy = y + 14 + k * (h - 20) / 4; stroke(spline([[x + 16, yy], [x + w * .3, yy - 6 * Math.sin(t * 4 + k)], [x + w * .6, yy + 6 * Math.sin(t * 4 + k)], [x + w - 16, yy]], false), 3, { line: 'rgba(255,255,255,.6)', boil: .4 }); } };

// ———— props ————
// Papy's favourite shirt: white, a collar, buttons; the ketchup stain; pink at the end; flat after the wringer; dripping when wet
export function shirt(x, y, s = 1, { a = 0, stain = 1, pink = 0, flat = 0, wet = 0, t = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s, s * (1 - .82 * flat));
  const c = pink ? '#ffb0c8' : '#fbfaf4';
  shape([[-70, -110], [-30, -124], [0, -104], [30, -124], [70, -110], [130, -60], [104, -20], [70, -46], [70, 120], [-70, 120], [-70, -46], [-104, -20], [-130, -60]], { fill: c, lw: 6, shade: () => fillOnly(rect(30, -110, 40, 230), 'rgba(0,0,0,.06)', { boil: .2 }) });
  shape([[-30, -124], [0, -84], [30, -124], [14, -128], [0, -104], [-14, -128]], { fill: c, lw: 4 });
  for (let k = 0; k < 4; k++) dot(0, -70 + k * 46, 5, '#a8a8b8');
  if (stain > 0) { g.save(); g.globalAlpha = stain; shape(spline([[-50, -30], [-30, -50], [-6, -40], [6, -60], [16, -30], [-4, -6], [-20, 6], [-44, -4]]), { fill: '#d8322a', lw: 4 }); dot(14, 4, 7, '#d8322a'); dot(-58, 10, 5, '#d8322a'); g.restore(); }
  pop();
  if (wet > 0) for (let k = 0; k < 4; k++) { const yy = y + 130 * s + ((t * 300 + k * 50) % 120); dot(x - 50 * s + k * 34 * s, yy, 6, '#7ac0f0'); }
}
export function sock(x, y, s = 1, a = 0) {   // Malik's red sock
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-16, -60], [16, -60], [18, 20], [50, 34], [54, 56], [10, 60], [-14, 40]]), { fill: '#e8352a', lw: 5, shade: () => { stroke([[-16, -44], [16, -44]], 4, { line: '#fff' }); stroke([[-16, -32], [16, -32]], 4, { line: '#fff' }); } });
  pop();
}
// the washing machine of today: a white cube, the round glass door, the dial
export function washer(x, y, { spin = 0, pink = 0, open = 0, t = 0 } = {}) {
  box(x, y - 560, 440, 540, '#f2f4f6', 22, 7);
  shape(rr(x + 20, y - 540, 400, 90, 12), { fill: '#e2e6ea', lw: 5 }); shape(ell(x + 340, y - 495, 30, 30, 14), { fill: '#c8ced4', lw: 4 }); stroke([[x + 340, y - 495], [x + 340 + 22 * Math.cos(t * 2), y - 495 + 22 * Math.sin(t * 2)]], 4);
  for (let k = 0; k < 3; k++) shape(rr(x + 50 + k * 60, y - 510, 40, 30, 6), { fill: ['#7ac0e8', '#ffe24a', '#ff8fb1'][k], lw: 3 });
  shape(ell(x + 220, y - 250, 150, 150, 36), { fill: '#c8ced4', lw: 7 });
  shape(ell(x + 220, y - 250, 116, 116, 30), { fill: pink ? `rgba(255,150,190,${.5 + .3 * pink})` : '#9fd0ee', lw: 6, shade: () => { if (spin) for (let k = 0; k < 3; k++) { const a = t * 9 + k * 2.1; fillOnly(ell(x + 220 + Math.cos(a) * 60, y - 250 + Math.sin(a) * 60, 30, 20, 10, a), pink ? '#e8352a' : '#fbfaf4', { boil: .3 }); } fillOnly(ell(x + 180, y - 300, 30, 18, 10), 'rgba(255,255,255,.6)', { boil: .2 }); } });
}
export function home(t, { glow = 0, clockT = 0, spin = 0, pink = 0 } = {}) {
  wall('#efe0c2', '#e2cfab');
  shape(rect(X0, FLOOR - 120, X1 - X0, 80), { fill: '#c9a978', lw: 6 });
  plank('#a67c52', '#8c6440');
  shape(rr(-80, 420, 360, 440, 14), { fill: '#f6efe0', lw: 7 }); stroke([[100, 420], [100, 860]], 6); stroke([[-80, 640], [280, 640]], 6);
  shape(ell(560, 330, 60, 60, 30), { fill: '#fff8e8', lw: 7 }); const ma = clockT * .9 - 1.2; stroke([[560, 330], [560 + Math.cos(ma) * 40, 330 + Math.sin(ma) * 40]], 6); stroke([[560, 330], [586, 320]], 7);
  for (let i = 0; i < 4; i++) shape(rr(470 + i * 46, 600 - (i % 2) * 20, 38, 120 + (i % 2) * 20, 6), { fill: ['#c22f3a', '#3f5bd6', '#e9b949', '#2fbf9b'][i], lw: 4 });
  shape(rect(450, 720, 220, 16), { fill: '#8f6436', lw: 4 });
  // a laundry basket and the washing machine
  shape([[880, 1180], [1000, 1180], [990, 1340], [890, 1340]], { fill: '#d8b878', lw: 6, shade: () => { for (let k = 0; k < 4; k++) stroke([[884, 1210 + k * 34], [996, 1210 + k * 34]], 3, { line: 'rgba(120,80,30,.4)' }); } });
  washer(1040, FLOOR - 30, { spin, pink, t });
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}

// ———— the hook: a Roman fuller stamping in a tub; the jars by the street ————
function amphora(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-20, -200], [20, -200], [24, -170], [70, -110], [60, -30], [0, 0], [-60, -30], [-70, -110], [-24, -170]]), { fill: '#c9733f', lw: 6, shade: () => fillOnly(rect(20, -170, 40, 160), 'rgba(0,0,0,.12)', { boil: .2 }) }); stroke(arc(-30, -175, 24, 30, Math.PI * .5, Math.PI * 1.5, 8), 6); stroke(arc(30, -175, 24, 30, -Math.PI * .5, Math.PI * .5, 8), 6); pop(); }
function tub(x, y, w, t, { foam = 1, col = '#d8c090' } = {}) {   // a stone basin
  shape([[x, y - 150], [x + w, y - 150], [x + w - 20, y], [x + 20, y]], { fill: '#c8c0b0', lw: 6 });
  water(x + 14, y - 166, w - 28, 40, t, col);
  if (foam) for (let k = 0; k < 6; k++) fillOnly(ell(x + 30 + k * (w - 60) / 5, y - 160 + 6 * Math.sin(t * 5 + k), 22, 12, 10), 'rgba(255,255,240,.8)', { boil: .4 });
}
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4d8a8', { boil: 0 });
  push(); translate(540, 980); scale(lerp(1.0, 1.1, u));
  for (const cx of [-420, 420]) { shape(rect(cx - 50, -700, 100, 700), { fill: '#efe6d4', lw: 7 }); shape(rect(cx - 70, -740, 140, 40), { fill: '#efe6d4', lw: 6 }); }
  shape(rect(-520, -790, 1040, 60), { fill: '#d8cbb0', lw: 7 });
  amphora(-300, 120, .9); amphora(330, 120, .8);
  tub(-220, 260, 440, t);
  const st = Math.sin(t * 10);
  figure(0, 160 - 10 * Math.abs(st), .8, t, { era: 'antique', top: '#e9d7a8', topS: '#d6c3a0', skin: '#c98e5a', beardC: '#3a2416', face: 1, arms: -.4 + .2 * st, walk: 1 });
  tub(-220, 260, 440, t, { foam: 1 });   // the front lip over his legs
  pop();
  push(); translate(540, 320); scale(.95 + .05 * Math.sin(t * 6));
  text('LAVER SON LINGE', 0, 0, { font: '400 74px Bungee', fill: '#fff', outlineW: 14 });
  text('AVEC… DU PIPI ?!', 0, 100, { font: '400 80px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Rome, 1st century — the fuller's workshop: a courtyard, columns, a row of basins, jars of urine ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9fd0ee', { boil: 0 });
  shape(rect(X0, 200, X1 - X0, 1160), { fill: '#efe0c8', lw: 7 }); for (let k = 0; k < 10; k++) fillOnly(rect(-800 + k * 330, 300, 6, 760), 'rgba(160,120,80,.25)', { boil: .2 });
  for (let k = 0; k < 9; k++) { const cx = -700 + k * 360; shape(rect(cx - 36, 420, 72, 680), { fill: '#f6efe0', lw: 6 }); for (let j = 0; j < 3; j++) stroke([[cx - 20 + j * 20, 440], [cx - 20 + j * 20, 1080]], 2, { line: 'rgba(120,100,80,.3)' }); shape(rect(cx - 52, 390, 104, 30), { fill: '#e8dcc4', lw: 5 }); }
  shape(rect(X0, 340, X1 - X0, 60), { fill: '#c9733f', lw: 6 });   // red roof tiles
  for (const [x, y] of [[-200, 1060], [1000, 1060], [1700, 1060]]) for (let k = 0; k < 3; k++) { push(); translate(x + k * 80, y); scale(.7); shape([[-60, -40], [60, -40], [40, 0], [-40, 0]], { fill: '#e8e0d0', lw: 5 }); pop(); }   // drying racks
  ground('#d8c8a8'); for (let x = -800; x < X1; x += 160) stroke([[x, FLOOR - 40], [x + 30, 2400]], 3, { line: 'rgba(120,100,80,.35)' });
  for (const [x, s] of [[1550, .9], [1650, .8], [1740, .85]]) amphora(x, FLOOR - 30, s);
  for (const [x, c] of [[-500, '#e9d7a8'], [1150, '#d6c3a0']]) { tub(x - 160, FLOOR + 20, 320, t, { col: '#d8c090' }); const st = Math.sin(t * 9 + x);
    figure(x, FLOOR - 110 - 10 * Math.abs(st), .66, t, { era: 'antique', top: c, topS: '#c8b390', skin: '#c98e5a', beardC: '#3a2416', face: x < 0 ? 1 : -1, walk: 1 }); tub(x - 160, FLOOR + 20, 320, t, { col: '#d8c090' }); }
  if (ACT.id === 'a3' || ACT.id === 'a4') tub(530, FLOOR + 20, 340, t, { col: '#d8c090' });   // Malik's basin
}
export function tubFront(x, y, w, t) { tub(x, y, w, t, { col: '#d8c090' }); }
export function topTubs(t, u) {   // top view: three basins, feet stamping, the clothes swirling
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8c8a8', { boil: 0 }); for (let k = 0; k < 12; k++) stroke([[k * 110 - 100, -100], [k * 110 - 60, 2100]], 3, { line: 'rgba(120,100,80,.3)' });
  for (let r = 0; r < 3; r++) { const cy = 420 + r * 520; shape(rr(160, cy - 200, 760, 400, 40), { fill: '#c8c0b0', lw: 7 }); shape(rr(200, cy - 160, 680, 320, 30), { fill: '#d8c090', lw: 5 });
    for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1 + r; shape(spline([[540 + Math.cos(a) * 200, cy + Math.sin(a) * 80], [540 + Math.cos(a + .5) * 180, cy + Math.sin(a + .5) * 100], [540 + Math.cos(a + .9) * 120, cy + Math.sin(a + .9) * 60], [540 + Math.cos(a + .4) * 110, cy + Math.sin(a + .4) * 40]]), { fill: ['#f6efe0', '#c22f3a', '#e9d7a8'][k], lw: 4 }); }
    for (let k = 0; k < 3; k++) { const ph = ((t * 1.6 + k / 3 + r * .2) % 1); stroke(ell(380 + k * 160 + 30 * Math.sin(r + k), cy - 40 + 60 * (k % 2), 30 + 90 * ph, 14 + 40 * ph, 18), 4, { line: `rgba(255,255,255,${.8 * (1 - ph)})` }); }   // splashes where the feet stamp
    fillOnly(ell(540, cy, 330, 140, 30), `rgba(255,255,240,${.15 + .1 * Math.sin(t * 3 + r)})`, { boil: .5 }); }
  const k = clamp(u * 1.4);
  if (k > .5) { push(); translate(540, 1620); text('+ URINE = AMMONIAQUE', 0, 0, { font: '400 52px Bungee', fill: '#ffe24a', outlineW: 12 }); pop(); }
}

// ———— w2: France, 19th century — the village wash-house on the river: a roof on posts, the stone edge, washerwomen with their paddles ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f4', { boil: 0 });
  for (let k = 0; k < 6; k++) { const x = -800 + k * 560; shape(ell(x, 820, 260, 200, 20), { fill: '#6aa84a', lw: 6 }); stroke([[x, 1000], [x, 820]], 14, { line: '#6e4426' }); }
  shape(rect(X0, 960, X1 - X0, 140), { fill: '#8ac06a', lw: 6 });
  // the wash-house roof on wooden posts
  shape([[-300, 380], [1900, 380], [2000, 560], [-400, 560]], { fill: '#a85a3a', lw: 7, shade: () => { for (let k = 0; k < 12; k++) stroke([[-300 + k * 200, 390], [-380 + k * 210, 550]], 3, { line: 'rgba(60,20,10,.35)' }); } });
  for (let k = 0; k < 6; k++) shape(rect(-260 + k * 420, 560, 40, 640), { fill: '#7a4a24', lw: 5 });
  // the stone floor where they stand, then the water channel in front
  ground('#c8c0b0'); shape(rect(X0, FLOOR + 60, X1 - X0, 40), { fill: '#a8a090', lw: 5 });
  shape(rect(X0, FLOOR + 100, X1 - X0, 900), { fill: '#6ab0e0', lw: 6 }); for (let k = 0; k < 14; k++) { const x = ((k * 260 + t * 120) % 3300) - 900; stroke(spline([[x, FLOOR + 180 + 40 * (k % 3)], [x + 60, FLOOR + 172 + 40 * (k % 3)], [x + 120, FLOOR + 180 + 40 * (k % 3)]], false), 4, { line: 'rgba(255,255,255,.6)' }); }
  // the lye tub (cuvier) steaming, and the washerwomen
  box(1450, 1060, 260, 280, '#8a5a34', 12); for (let k = 0; k < 4; k++) fillOnly(ell(1580 + 20 * Math.sin(t * 2 + k), 1010 - k * 60 - ((t * 40) % 60), 50 + k * 10, 24, 12), 'rgba(255,255,255,.5)', { boil: .5 });
  for (const [x, c] of [[-350, '#7b4fd1'], [1050, '#c22f3a'], [1900, '#3f7f9a']]) { const hit = Math.max(0, Math.sin(t * 6 + x));
    figure(x, FLOOR - 20, .66, t, { era: 'vlady', top: c, hat: 'bonnet', skin: '#f2c9a0', face: x > 1000 ? -1 : 1, arms: -1.8 + 1.2 * hit });
    shape(rr(x - 140, FLOOR + 40, 200, 40, 6), { fill: '#f6efe0', lw: 4 }); }
}
export function cuvier(t, u) {   // insert: the « grande lessive » as a diagram — linen in the tub, a cloth of wood ash on top, boiling water poured again and again
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  for (let k = 0; k < 30; k++) stroke([[0, k * 70], [1080, k * 70]], 2, { line: 'rgba(90,120,160,.12)' });
  push(); translate(540, 1000);
  shape([[-300, -380], [300, -380], [260, 300], [-260, 300]], { fill: '#8a5a34', lw: 8, shade: () => { for (let k = 0; k < 5; k++) stroke([[-300 + k * 10, -300 + k * 140], [300 - k * 10, -300 + k * 140]], 8, { line: '#5b341d' }); } });
  fillOnly([[-270, -340], [270, -340], [236, 270], [-236, 270]], '#5a3a24', { boil: 0 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) shape(rr(-220 + c * 112, 160 - r * 120, 100, 100, 18), { fill: ['#fbfaf4', '#f1e3c2', '#e8e8f0'][(r + c) % 3], lw: 4 });
  shape(rr(-270, -380, 540, 50, 10), { fill: '#9a9090', lw: 5 }); for (let k = 0; k < 18; k++) dot(-240 + k * 28, -360 + 8 * Math.sin(k), 6, '#5a5a5a');   // the ash in its cloth
  const k = clamp(u * 1.3);
  push(); translate(340, -560); rotate(-.5 - .3 * Math.sin(t * 2)); shape(rr(-80, -60, 160, 120, 16), { fill: '#b8b0a8', lw: 6 }); pop();   // the pot of boiling water
  for (let i = 0; i < 6; i++) { const yy = -480 + ((t * 300 + i * 40) % 140); dot(250 - (yy + 480) * .6, yy, 9, '#7ac0f0'); }
  if (k > .3) text('CENDRE', -420, -360, { font: '400 46px Bungee', fill: '#5a5a5a', outlineW: 8 });
  if (k > .55) text('LINGE', -420, 60, { font: '400 46px Bungee', fill: '#2a2420', outlineW: 8 });
  if (k > .75) text('2 FOIS PAR AN', 0, 440, { font: '400 60px Bungee', fill: '#c22f3a', outlineW: 10 });
  pop();
}

// ———— w3: Chicago 1908 — a basement laundry, an early electric washer: a tub on legs, a motor and belt underneath, a wringer on top ————
export function machine1908(x, y, s, t, { run = 1, roll = 0 } = {}) {
  push(); translate(x, y); scale(s);
  for (const lx of [-170, 150]) box(lx, -380, 20, 380, '#3a3340', 4);
  shape([[-200, -760], [200, -760], [180, -380], [-180, -380]], { fill: '#a8743f', lw: 7, shade: () => { for (let k = 0; k < 6; k++) stroke([[-190 + k * 76, -756], [-170 + k * 68, -384]], 4, { line: '#7a4a24' }); stroke([[-196, -650], [196, -650]], 8, { line: '#8a8f98' }); stroke([[-186, -470], [186, -470]], 8, { line: '#8a8f98' }); } });
  box(-110, -300, 200, 140, '#3a5a3a', 14); shape(ell(110, -230, 40, 40, 14), { fill: '#8a8f98', lw: 5 }); stroke([[110, -230], [110 + 34 * Math.cos(t * 12 * run), -230 + 34 * Math.sin(t * 12 * run)]], 5);   // the electric motor and its pulley
  stroke([[110, -270], [150, -640]], 5, { line: '#3a2a20' }); stroke([[110, -190], [170, -640]], 5, { line: '#3a2a20' });
  // the wringer: two rollers on a frame, a crank
  box(-170, -880, 20, 120, '#8a8f98', 4); box(150, -880, 20, 120, '#8a8f98', 4);
  for (const ry of [-860, -808]) { shape(rr(-150, ry - 24, 300, 48, 24), { fill: '#f1ece2', lw: 6 }); for (let k = 0; k < 6; k++) { const xx = -140 + ((k * 50 + roll * 300) % 280); stroke([[xx, ry - 20], [xx, ry + 20]], 2, { line: 'rgba(0,0,0,.15)' }); } }
  stroke([[170, -840], [230, -840], [230 + 40 * Math.cos(roll * 8), -840 + 40 * Math.sin(roll * 8)]], 8, { line: '#3a3340' });
  if (run) for (let k = 0; k < 3; k++) { const r = 30 + k * 22; stroke(arc(-210, -560, r, r, Math.PI * .7, Math.PI * 1.3, 8), 4, { line: 'rgba(60,60,80,.5)' }); }
  pop();
}
export function w3(t) {
  wall('#c8c0b0'); for (let r = 0; r < 18; r++) for (let c = 0; c < 16; c++) stroke(rr(-800 + c * 200 + (r % 2) * 100, -200 + r * 90, 190, 80, 4), 2, { line: '#b0a898' });
  shape(rr(1300, 380, 360, 200, 8), { fill: '#e8f0e0', lw: 7 }); stroke([[1480, 380], [1480, 580]], 5);   // a high basement window
  for (let k = 0; k < 2; k++) stroke([[-800, 700 + k * 40], [2400, 700 + k * 40]], 6, { line: '#8a8f98' });   // pipes
  stroke([[-400, 560], [1100, 520]], 4, { line: '#5a4a3a' }); for (let k = 0; k < 5; k++) { const x = -300 + k * 260; shape([[x, 540 - k * 8], [x + 160, 536 - k * 8], [x + 150, 760 - k * 8], [x + 10, 760 - k * 8]], { fill: ['#fbfaf4', '#9fd0ee', '#ffe9a8', '#fbfaf4', '#e8c8f0'][k], lw: 4 }); }   // a washing line
  plank('#9a9088', '#8a8078');
  box(1500, 1180, 360, 160, '#8a5a34', 10); shape(rr(1520, 1120, 320, 70, 20), { fill: '#e8e0d0', lw: 5 });   // a basket of clothes
  const roll = ACT.id === 'c3' ? ACT.u * 4 : 0;
  if (!VIEW.ins) machine1908(1080, FLOOR - 30, 1, t, { roll });
  figure(1760, FLOOR - 30, .7, t, { era: 't_lady', hat: null, top: '#3f7f9a', skin: '#f2c9a0', hairC: '#3a2416', face: -1, arms: -.5 });   // the lady of the house
}

export function titleProp(t) { shirt(0, 0, .3, { a: t * 2 }); }
