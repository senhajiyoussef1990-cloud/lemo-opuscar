// scenes.js — « L'histoire du fer à repasser » (formule DÉFI) : Malik doit repasser son T-shirt préféré pour la photo de classe,
// à chaque époque, sans le brûler. Un événement par époque (la braise qui tombe, les bras qui lâchent, la marque du fer, la fumée),
// des plans variés (cour chinoise, maison longue viking dans la pénombre, vue du dessus, gros plan de la goutte d'eau, atelier éclairé
// aux ampoules), un gag récurrent (chaque erreur reste sur le T-shirt ; à la fin il les porte toutes, « c'est mon style »).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground } from './worlds.js';
import { malik, papy } from './chars.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const SUN = { on: false };
export const ACT = { id: '', u: 0 };
export const DMG = { spot: 0, mark: 0, hole: 0, wr: 1 };   // the T-shirt's state, set by main.js
const X0 = -900, X1 = 2400;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += 160) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const plank = (c, l) => { ground(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const on = (id, a = 0) => ACT.id === id && ACT.u >= a;

// ———— the T-shirt: yellow, a star on the front; wrinkles, the ember spot on the sleeve, the iron-shaped mark, the little hole ————
export function tee(x, y, s = 1, { a = 0, sy = 1, d = DMG } = {}) {
  push(); translate(x, y); rotate(a); scale(s, s * sy);
  shape([[-80, -120], [-30, -130], [0, -110], [30, -130], [80, -120], [150, -60], [116, -10], [80, -40], [84, 130], [-84, 130], [-80, -40], [-116, -10], [-150, -60]], { fill: '#ffd84a', lw: 6, shade: () => fillOnly(rect(40, -120, 50, 250), 'rgba(0,0,0,.07)', { boil: .2 }) });
  stroke(arc(0, -120, 30, 16, 0, Math.PI, 10), 5);
  shape([[0, -40], [14, -6], [50, -4], [22, 18], [32, 54], [0, 34], [-32, 54], [-22, 18], [-50, -4], [-14, -6]], { fill: '#3f5bd6', lw: 4 });
  if (d.wr > 0) for (let k = 0; k < 5; k++) stroke(spline([[-70 + k * 30, -80 + k * 36], [-40 + k * 30, -90 + k * 36 + 20 * d.wr], [-10 + k * 30, -70 + k * 36]], false), 3, { line: `rgba(140,100,0,${.6 * d.wr})` });
  if (d.spot > 0) { fillOnly(ell(-120, -50, 16, 12, 10), '#2a2020', { boil: .2 }); fillOnly(ell(-110, -44, 6, 5, 8), '#5a4a40', { boil: .2 }); }
  if (d.mark > 0) shape([[-60, 120], [-60, 50], [-30, 10], [10, 10], [10, 120]], { fill: 'rgba(150,90,20,.75)', lw: 3 });
  if (d.hole > 0) { shape(ell(50, 70, 16, 12, 10), { fill: '#2a2430', lw: 4 }); fillOnly(ell(50, 70, 26, 20, 12), 'rgba(90,60,20,.4)', { boil: .2 }); }
  pop();
}
// ———— the irons of each era ————
export function panIron(x, y, s = 1, t = 0) {   // a bronze pan full of glowing embers, a long handle
  push(); translate(x, y); scale(s);
  stroke([[50, -30], [190, -90]], 14, { line: '#6e4426' });
  shape([[-70, -50], [70, -50], [56, 0], [-56, 0]], { fill: '#a8743f', lw: 6 });
  for (let k = 0; k < 6; k++) fillOnly(ell(-46 + k * 18, -54 - 6 * hash(k), 14, 10, 8), Math.sin(t * 8 + k) > 0 ? '#ff7a3c' : '#e8452f', { boil: .4 });
  pop();
}
export function glassBall(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-60, 0], [-56, -50], [-24, -80], [24, -80], [56, -50], [60, 0]]).concat([[60, 0], [-60, 0]]), { fill: '#2f5a4a', lw: 6, shade: () => fillOnly(ell(-20, -50, 16, 22, 10), 'rgba(255,255,255,.35)', { boil: .2 }) }); pop(); }
export function sadiron(x, y, s = 1, hot = 0) { push(); translate(x, y); scale(s);
  shape([[-80, 0], [70, 0], [90, -10], [40, -60], [-80, -60]], { fill: hot ? '#4a2a2a' : '#2a2430', lw: 6 }); stroke(spline([[-50, -60], [-40, -120], [30, -120], [30, -60]], false), 12, { line: '#2a2430' });
  if (hot) fillOnly(ell(0, -10, 90, 24, 14), `rgba(255,120,40,${.25 * hot})`, { boil: .4 }); pop(); }
export function seelyIron(x, y, s = 1, t = 0, smoke = 0) { push(); translate(x, y); scale(s);
  shape([[-90, 0], [80, 0], [100, -14], [50, -70], [-90, -70]], { fill: '#8a8f98', lw: 6 }); stroke(spline([[-60, -70], [-50, -140], [40, -140], [40, -70]], false), 12, { line: '#5b341d' });
  stroke(spline([[-90, -40], [-200, -20], [-260, -120], [-340, -200]], false), 6, { line: '#3a3340' });
  pop();
  if (smoke > 0) for (let k = 0; k < 5; k++) { const a = ((t * 1.4 + k / 5) % 1); fillOnly(ell(x + 20 * Math.sin(k * 2 + a * 4), y - 60 - a * 360 * s, (30 + 50 * a) * s, (24 + 40 * a) * s, 12), `rgba(120,120,130,${.6 * (1 - a) * smoke})`, { boil: .5 }); }
}
export function steamIron(x, y, s = 1, t = 0, puff = 0) { push(); translate(x, y); scale(s);
  shape(spline([[-90, 0], [90, 0], [110, -20], [60, -80], [-80, -80], [-96, -40]]), { fill: '#3fb6e8', lw: 6 }); shape(rr(-70, -150, 130, 70, 30), { fill: '#f6f6f2', lw: 6 }); fillOnly(rr(-60, -60, 110, 30, 10), 'rgba(255,255,255,.4)', { boil: .2 });
  pop();
  if (puff > 0) for (let k = 0; k < 5; k++) { const a = ((t * 1.6 + k / 5) % 1); fillOnly(ell(x + 120 * s + 60 * a * s, y - 20 - 120 * a * s, (30 + 40 * a) * s, (24 + 30 * a) * s, 12), `rgba(255,255,255,${.75 * (1 - a) * puff})`, { boil: .5 }); }
}
export function board(x, y, s = 1, c = '#f1ece2', legs = true) {   // a tilted ironing surface (seen a little from above) with its cover
  push(); translate(x, y); scale(s);
  if (legs) { stroke([[-120, 10], [120, 300]], 10, { line: '#8a8f98' }); stroke([[120, 10], [-120, 300]], 10, { line: '#8a8f98' }); }
  shape([[-300, 30], [300, 30], [250, -90], [-250, -90]], { fill: c, lw: 6 });
  pop();
}
export function home(t, { glow = 0, clockT = 0 } = {}) {
  wall('#efe0c2', '#e2cfab');
  shape(rect(X0, FLOOR - 120, X1 - X0, 80), { fill: '#c9a978', lw: 6 });
  plank('#a67c52', '#8c6440');
  shape(rr(-80, 420, 360, 440, 14), { fill: '#f6efe0', lw: 7 }); stroke([[100, 420], [100, 860]], 6); stroke([[-80, 640], [280, 640]], 6);
  shape(ell(560, 330, 60, 60, 30), { fill: '#fff8e8', lw: 7 }); const ma = clockT * .9 - 1.2; stroke([[560, 330], [560 + Math.cos(ma) * 40, 330 + Math.sin(ma) * 40]], 6); stroke([[560, 330], [586, 320]], 7);
  for (let i = 0; i < 4; i++) shape(rr(470 + i * 46, 600 - (i % 2) * 20, 38, 120 + (i % 2) * 20, 6), { fill: ['#c22f3a', '#3f5bd6', '#e9b949', '#2fbf9b'][i], lw: 4 });
  shape(rect(450, 720, 220, 16), { fill: '#8f6436', lw: 4 });
  board(1120, FLOOR - 330, 1, '#bfe0f4');
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}

// ———— the hook: a Viking woman smoothing linen with a glass ball ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a1d18', { boil: 0 });
  push(); translate(540, 1000); scale(lerp(1.0, 1.1, u));
  fillOnly(ell(0, -100, 700, 600, 30), 'rgba(255,170,90,.18)', { boil: .3 });
  shape(rr(-360, 0, 720, 60, 10), { fill: '#e8dcc4', lw: 7 }); shape(rr(-300, -30, 600, 40, 10), { fill: '#f6efe0', lw: 5 });   // the whalebone board, the linen
  const sx = 120 * Math.sin(t * 3);
  figure(-20, 330, .9, t, { era: 'medieval', top: '#3f7f9a', hat: 'coif', hatC: '#e9d7a8', skin: '#f2c9a0', face: 1, arms: -1.5 });
  glassBall(sx, -20, 1.3);
  pop();
  push(); translate(540, 320); scale(.95 + .05 * Math.sin(t * 6));
  text('REPASSER AVEC', 0, 0, { font: '400 76px Bungee', fill: '#fff', outlineW: 14 });
  text('UNE BOULE DE VERRE ?', 0, 100, { font: '400 64px Bungee', fill: '#7affc8', outlineW: 14 });
  pop();
}

// ———— w1: China, about 2 000 years ago — a courtyard, red columns, silk stretched between two women, a pan of embers ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#f4e0c0', { boil: 0 });
  shape([[X0, 380], [X1, 380], [X1 + 100, 520], [X0 - 100, 520]], { fill: '#3a4a5a', lw: 7, shade: () => { for (let x = -800; x < X1; x += 70) stroke([[x, 390], [x - 20, 510]], 4, { line: '#2a3a4a' }); } });   // the tiled roof
  for (let k = 0; k < 8; k++) { const cx = -700 + k * 420; shape(rect(cx - 30, 520, 60, FLOOR - 560), { fill: '#c22f3a', lw: 6 }); }
  for (const lx of [-280, 560, 1400]) { stroke([[lx, 520], [lx, 600]], 4); shape(ell(lx, 660, 50, 60, 16), { fill: '#e8452f', lw: 5, shade: () => fillOnly(ell(lx, 660, 30, 44, 12), 'rgba(255,220,120,.5)', { boil: .3 }) }); }
  ground('#c8b898'); for (let x = -800; x < X1; x += 200) stroke([[x, FLOOR - 40], [x + 60, 2400]], 3, { line: 'rgba(90,70,50,.3)' });
  // two women hold the silk, a third slides the pan
  fillOnly([[1360, FLOOR - 330], [1760, FLOOR - 330], [1760, FLOOR - 290], [1360, FLOOR - 290]], '#f6f0ff', { boil: .2 }); stroke([[1360, FLOOR - 330], [1760, FLOOR - 330]], 5);
  figure(1330, FLOOR - 30, .66, t, { era: 'chinese', top: '#2f8a6a', skin: '#f0c8a0', face: 1, arms: -1.2 });
  figure(1800, FLOOR - 30, .66, t, { era: 'chinese', top: '#7b4fd1', skin: '#f0c8a0', face: -1, arms: -1.2 });
  if (!VIEW.ins) { figure(1560, FLOOR - 10, .6, t, { era: 'chinese', top: '#e9b949', skin: '#f0c8a0', face: -1, arms: -1 }); panIron(1560 + 100 * Math.sin(t * 2), FLOOR - 330, .8, t); }
  board(1000, FLOOR - 300, .9, '#efe0c8');   // the low table where Malik will iron
}
export function silkClose(t, u) {   // insert: from above, the pan glides over the silk, the creases vanish behind it
  fillOnly(rect(-2000, -2000, 5000, 6000), '#7a4a24', { boil: 0 });
  fillOnly(rect(80, 300, 920, 1300), '#f6f0ff', { boil: 0 }); stroke(rect(80, 300, 920, 1300), 6);
  const px = lerp(260, 820, ss(clamp(u * 1.2)));
  for (let k = 0; k < 9; k++) { const x = 160 + k * 100; if (x > px - 80) stroke(spline([[x, 340], [x + 30, 700], [x - 20, 1100], [x + 20, 1560]], false), 4, { line: 'rgba(150,130,180,.6)' }); }
  push(); translate(px, 950); scale(2); panIron(0, 0, 1, t); pop();
  for (let k = 0; k < 4; k++) { const a = ((t * 1.3 + k / 4) % 1); fillOnly(ell(px - 40 + 30 * k, 850 - 200 * a, 20 + 20 * a, 16 + 14 * a, 10), `rgba(255,255,255,${.4 * (1 - a)})`, { boil: .4 }); }
}

// ———— w2: the Viking age — inside a longhouse, dark, a hearth in the middle, shields; a woman with her glass smoother ————
export function w2(t) {
  wall('#2a1a12'); for (let x = -800; x < X1; x += 90) stroke([[x, -200], [x, FLOOR - 40]], 6, { line: '#3a2418' });
  for (const [x, c] of [[-400, '#c22f3a'], [300, '#e9b949'], [1500, '#3f7f9a']]) { shape(ell(x, 700, 110, 110, 24), { fill: c, lw: 7 }); shape(ell(x, 700, 30, 30, 12), { fill: '#8a8f98', lw: 5 }); }
  plank('#3a2a1e', '#2e2016');
  // the hearth: stones, flames, its warm light
  fillOnly(ell(620, FLOOR + 40, 700, 300, 30), 'rgba(255,150,60,.16)', { boil: .3 });
  for (let k = 0; k < 7; k++) shape(ell(480 + k * 46, FLOOR + 40, 30, 20, 10), { fill: '#6a6a6a', lw: 4 });
  for (let k = 0; k < 4; k++) { const h = 90 + 40 * Math.sin(t * 9 + k); shape(spline([[520 + k * 50, FLOOR + 30], [540 + k * 50, FLOOR + 30 - h * .6], [550 + k * 50, FLOOR + 30 - h], [565 + k * 50, FLOOR + 30 - h * .5], [580 + k * 50, FLOOR + 30]]), { fill: k % 2 ? '#ffb43c' : '#ff7a3c', lw: 4 }); }
  // the Viking woman at her board
  shape(rr(1500, FLOOR - 300, 360, 40, 10), { fill: '#e8dcc4', lw: 6 }); box(1520, FLOOR - 260, 30, 230, '#5b341d', 4); box(1810, FLOOR - 260, 30, 230, '#5b341d', 4);
  figure(1960, FLOOR - 30, .7, t, { era: 'medieval', top: '#7a2a2a', hat: 'coif', hatC: '#e9d7a8', skin: '#f2c9a0', face: -1, arms: -1.4 + .3 * Math.sin(t * 5) });
  glassBall(1680 + 80 * Math.sin(t * 5), FLOOR - 300, .8);
  board(1000, FLOOR - 300, .9, '#e8dcc4', false); box(780, FLOOR - 270, 30, 240, '#5b341d', 4); box(1190, FLOOR - 270, 30, 240, '#5b341d', 4);
}
export function topBoard(t, u) {   // top view: the whalebone plaque, the linen, the glass ball going round and round
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a2418', { boil: 0 });
  shape(rr(140, 380, 800, 1180, 60), { fill: '#e8dcc4', lw: 8, shade: () => { for (let k = 0; k < 6; k++) stroke(arc(540, 500, 300 - k * 40, 60, 0, Math.PI, 12), 3, { line: 'rgba(120,100,70,.3)' }); } });
  for (let k = 0; k < 4; k++) { push(); translate(280 + k * 170, 470); shape(ell(0, 0, 40, 30, 12), { fill: '#d8c8a8', lw: 5 }); pop(); }   // carved horse heads on the plaque
  fillOnly(rect(220, 640, 640, 820), '#f6efe0', { boil: 0 }); stroke(rect(220, 640, 640, 820), 5);
  const a = t * 3, bx = 540 + 200 * Math.cos(a), by = 1050 + 300 * Math.sin(a * 1.3);
  for (let k = 0; k < 8; k++) { const y = 700 + k * 100; stroke(spline([[240, y], [400, y + 20 * (1 - u)], [560, y - 20 * (1 - u)], [840, y]], false), 3, { line: `rgba(140,120,90,${.6 * (1 - u)})` }); }
  shape(ell(bx, by, 110, 110, 30), { fill: '#2f5a4a', lw: 7, shade: () => fillOnly(ell(bx - 30, by - 30, 30, 22, 12), 'rgba(255,255,255,.35)', { boil: .2 }) });
  text('LISSOIR EN VERRE', 540, 1680, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w3: France, 19th century — a kitchen, the cast-iron stove with two irons on it, a laundress ————
export function stove(x, y, s, t) {
  push(); translate(x, y); scale(s);
  box(-220, -420, 440, 400, '#2a2430', 10); for (const lx of [-200, 180]) box(lx, -30, 24, 30, '#2a2430', 4);
  shape(rr(-160, -300, 140, 120, 8), { fill: '#3a3340', lw: 5 }); fillOnly(rr(-150, -290, 120, 100, 6), Math.sin(t * 6) > 0 ? '#ff7a3c' : '#e8452f', { boil: .4 });
  stroke([[120, -420], [120, -900]], 30, { line: '#2a2430' });
  pop();
}
export function w3(t) {
  wall('#e8d8b8', '#dccaa4'); shape(rect(X0, 860, X1 - X0, 480), { fill: '#a8c8d8', lw: 6, shade: () => { for (let x = -800; x < X1; x += 70) stroke([[x, 860], [x, 1340]], 3, { line: '#8ab0c4' }); } });   // tiles
  plank('#8a6a4a', '#7a5a3a');
  shape(rr(-300, 460, 300, 300, 8), { fill: '#bfe0f4', lw: 7 }); stroke([[-150, 460], [-150, 760]], 5);
  for (let k = 0; k < 5; k++) { stroke([[200 + k * 70, 400], [200 + k * 70, 500]], 3); shape(ell(200 + k * 70, 520, 24, 24, 10), { fill: ['#c98e4a', '#8a8f98', '#c98e4a', '#a8743f', '#8a8f98'][k], lw: 4 }); }   // pans on hooks
  stove(1620, FLOOR - 30, 1, t); sadiron(1560, FLOOR - 450, .7, 1); sadiron(1700, FLOOR - 450, .7, 1);
  if (!VIEW.ins) figure(1900, FLOOR - 30, .7, t, { era: 'vlady', top: '#3f7f9a', hat: 'bonnet', hatC: '#f6efe0', skin: '#f2c9a0', face: -1, arms: -.6 });
  shape(rr(760, FLOOR - 330, 520, 40, 8), { fill: '#e8e0d0', lw: 6 }); fillOnly(rr(770, FLOOR - 336, 500, 16, 6), '#c8d8e8', { boil: .2 }); for (const lx of [790, 1230]) box(lx, FLOOR - 290, 26, 260, '#6e4426', 4);   // the kitchen table with its blanket
}
export function drop(t, u) {   // insert: a drop of water falls on the hot iron — PSSST
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2430', { boil: 0 });
  fillOnly(ell(540, 1200, 600, 300, 30), 'rgba(255,120,40,.12)', { boil: .3 });
  push(); translate(540, 1280); scale(3.4); sadiron(0, 0, 1, 1); pop();
  const f = clamp(u * 2.2);
  if (f < 1) shape(spline([[540, 400 + 600 * f], [556, 440 + 600 * f], [540, 466 + 600 * f], [524, 440 + 600 * f]]), { fill: '#7ac0f0', lw: 5 });
  else { for (let k = 0; k < 8; k++) dot(540 + Math.cos(k * .8) * 90 * (u - .45) * 3, 1030 - Math.abs(Math.sin(k * .8)) * 140 * (u - .45) * 3, 9, '#7ac0f0'); for (let k = 0; k < 4; k++) { const a = ((t * 1.5 + k / 4) % 1); fillOnly(ell(540 + 40 * Math.sin(k * 2), 1000 - 300 * a, 40 + 50 * a, 30 + 40 * a, 12), `rgba(255,255,255,${.6 * (1 - a)})`, { boil: .5 }); }
    text('PSSST !', 540, 560, { font: '400 100px Bungee', fill: '#fff', outlineW: 14 }); }
}

// ———— w4: New York 1882 — a workshop lit by the new electric bulbs, Henry Seely's iron on its cord ————
export function w4(t) {
  wall('#4a3a4a'); for (let x = -800; x < X1; x += 200) stroke([[x, -200], [x, FLOOR - 40]], 4, { line: '#3a2a3a' });
  for (const bx of [100, 700, 1300, 1900]) { stroke([[bx, -200], [bx, 380]], 4); shape(spline([[bx - 30, 380], [bx + 30, 380], [bx + 40, 440], [bx, 480], [bx - 40, 440]]), { fill: '#fff2a8', lw: 5 }); fillOnly(ell(bx, 440, 200, 200, 20), 'rgba(255,240,170,.12)', { boil: .3 }); }
  plank('#5a4a3a', '#4a3a2a');
  shape(rr(1300, 900, 500, 300, 10), { fill: '#5b341d', lw: 6 }); for (let k = 0; k < 6; k++) shape(ell(1360 + k * 76, 960, 20, 20, 10), { fill: ['#c9a46a', '#8a8f98'][k % 2], lw: 4 }); stroke(spline([[1350, 1050], [1500, 1000], [1700, 1080]], false), 5, { line: '#c22f3a' });   // a switchboard
  shape(rr(760, FLOOR - 330, 520, 40, 8), { fill: '#e8e0d0', lw: 6 }); for (const lx of [790, 1230]) box(lx, FLOOR - 290, 26, 260, '#6e4426', 4);
  figure(1900, FLOOR - 30, .7, t, { era: 'victorian', hat: 'tophat', hatC: '#2a2430', top: '#2a2430', vest: '#7a2a2a', skin: '#f2c9a0', hairC: '#3a2416', beardC: '#3a2416', face: -1, arms: -.5 });   // Henry Seely
}
export function dial(t, u) {   // insert: a modern iron seen close — the thermostat dial turning, the steam holes puffing
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  push(); translate(540, 1000); scale(3.2); steamIron(0, 0, 1, t, u > .55 ? 1 : 0); pop();
  push(); translate(500, 640); shape(ell(0, 0, 120, 120, 30), { fill: '#fff', lw: 7 }); const a = lerp(-2.2, .6, ss(clamp(u * 1.6))); stroke([[0, 0], [Math.cos(a) * 90, Math.sin(a) * 90]], 10, { line: '#c22f3a' });
  for (const [k, lab] of [[-2.2, '•'], [-1.2, '••'], [-.2, '•••']]) text(lab, Math.cos(k) * 150, Math.sin(k) * 150, { font: '800 36px "Baloo 2"', fill: '#2a2420' }); pop();
  text('THERMOSTAT', 540, 380, { font: '400 60px Bungee', fill: '#c22f3a', outlineW: 10 });
  if (u > .55) text('+ VAPEUR', 540, 1460, { font: '400 60px Bungee', fill: '#3fb6e8', outlineW: 10 });
}

// ———— the damage card: the T-shirt seen close, the new damage circled ————
export function photoCard(kind, x, y, s, a, t) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-170, -200, 340, 400, 10), { fill: '#fbf7ee', lw: 7 });
  const d = { spot: kind === 'spot' || kind === 'all' ? 1 : 0, mark: kind === 'mark' || kind === 'all' ? 1 : 0, hole: kind === 'hole' || kind === 'all' ? 1 : 0, wr: kind === 'all' ? 0 : .6 };
  tee(0, -20, .95, { d });
  const C = { spot: [-114, -67], mark: [-24, 57], hole: [48, 47] }[kind];
  if (C) stroke(ell(C[0], C[1], 44, 40, 16), 6, { line: '#e8452f' });
  text({ spot: 'BRAISE', mark: 'MARQUE', hole: 'TROU', all: 'MON STYLE' }[kind], 0, 160, { font: '800 40px "Baloo 2"', fill: '#2a2420' });
  pop();
}
export const SCORE = [['a4', .5, 0, 1], ['b4', .7, 1, 2], ['c4', .5, 1, 3], ['e4', .75, 1, 4], ['z1', .85, 2, 5]];
export const CARDS = { a3: ['spot', .7], c3: ['mark', .75], e2: ['hole', .8] };
export function titleProp(t) { steamIron(0, 30, .35, t); }
