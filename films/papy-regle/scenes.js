// scenes.js — « L'histoire de la règle » (formule CLASSEMENT) : la règle de Malik est cassée en deux ; il essaie les mesures d'autrefois
// et leur met une note : la coudée égyptienne, l'aune des marchés du Moyen Âge, le mètre de platine de 1799, le mètre pliant de 1886.
// Un événement par époque (la pierre taillée trop courte, le tissu déchiré par deux marchands, la barre de platine qui glisse, le mètre
// pliant qui se referme sur les doigts), un gag récurrent (« Papy mesure… » : sa taille dans l'unité de chaque époque).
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
const ticks = (x0, y, len, n, h = 14, col = INK) => { for (let k = 0; k <= n; k++) stroke([[x0 + k * len / n, y], [x0 + k * len / n, y + (k % 5 ? h : h * 1.8)]], 2.5, { line: col }); };

// ———— the rulers ————
export function ruler(x, y, s = 1, a = 0, { broken = 0, half = 0 } = {}) {   // Malik's clear plastic 30 cm ruler — or one of its halves
  push(); translate(x, y); rotate(a); scale(s);
  const x0 = half === 2 ? -100 : -150, x1 = half === 1 ? -100 : 150;
  shape([[x0, -24], [x1, -24], ...(broken ? [[x1 + (half === 1 ? 8 : 0), -8], [x1 - 6, 6]] : []), [x1, 24], [x0, 24], ...(broken && half === 2 ? [[x0 + 6, 8], [x0 - 6, -6]] : [])], { fill: 'rgba(190,230,255,.85)', lw: 5 });
  for (let k = 0; k <= 30; k++) { const xx = -150 + k * 10; if (xx < x0 || xx > x1) continue; stroke([[xx, -24], [xx, -24 + (k % 5 ? 10 : 18)]], 2); if (k % 5 === 0) text(String(k), xx, 6, { font: '800 13px "Baloo 2"', fill: INK }); }
  pop();
}
export function cubitRod(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(rr(-260, -20, 520, 40, 6), { fill: '#c98e4a', lw: 5 }); for (let k = 0; k <= 28; k++) stroke([[-260 + k * 520 / 28, -20], [-260 + k * 520 / 28, k % 4 ? -10 : 0]], 2.5); pop(); }
export function aune(x, y, s = 1, a = 0, col = '#8a5a34') { push(); translate(x, y); rotate(a); scale(s); shape(rr(-300, -14, 600, 28, 8), { fill: col, lw: 5 }); for (let k = 1; k < 4; k++) stroke([[-300 + k * 150, -14], [-300 + k * 150, 14]], 3); pop(); }
export function metreBar(x, y, s = 1, a = 0) {   // the platinum metre: a flat bar with a sheen
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-300, -18, 600, 36, 6), { fill: '#d8dce4', lw: 5, shade: () => { fillOnly(rect(-290, -14, 580, 8), 'rgba(255,255,255,.7)', { boil: 0 }); fillOnly(rect(-290, 6, 580, 8), 'rgba(140,150,170,.4)', { boil: 0 }); } });
  pop();
}
export function folding(x, y, s = 1, open = 1, a = 0) {   // the folding rule: six yellow wooden segments with spring joints; open 0 = folded shut
  push(); translate(x, y); rotate(a); scale(s);
  const L = 120, ang = (1 - open) * Math.PI * .97; let px = 0, py = 0, dir = 0;
  for (let k = 0; k < 6; k++) {
    push(); translate(px, py); rotate(dir); shape(rr(0, -14, L, 28, 4), { fill: '#ffcf3a', lw: 4 }); for (let j = 1; j < 10; j++) stroke([[j * L / 10, -14], [j * L / 10, j % 5 ? -6 : 0]], 2); shape(ell(L, 0, 7, 7, 8), { fill: '#c0c4cc', lw: 3 }); pop();
    px += Math.cos(dir) * L; py += Math.sin(dir) * L; dir += (k % 2 ? -1 : 1) * ang;
  }
  pop();
}
export function stone(x, y, w = 260, h = 150, s = 1) { push(); translate(x, y); scale(s); shape(rr(-w / 2, -h, w, h, 6), { fill: '#e0c890', lw: 6, shade: () => { fillOnly(rect(-w / 2, -h, w, 16), 'rgba(255,255,255,.2)', { boil: .2 }); for (let k = 0; k < 3; k++) stroke([[-w / 2 + 20 + k * 70, -h + 30], [-w / 2 + 40 + k * 70, -h + 50]], 3, { line: '#c8b078' }); } }); pop(); }

// ———— home: Papy's living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: an Egyptian builder measures a stone block with his forearm; a pyramid behind ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#9ad0f0', { boil: 0 });
  push(); translate(540, 1100); scale(lerp(1, 1.06, u));
  shape([[-700, 280], [-100, -700], [500, 280]], { fill: '#e8c870', lw: 7, shade: () => fillOnly([[-100, -700], [500, 280], [-40, 280]], 'rgba(160,110,40,.25)', { boil: 0 }) });
  fillOnly(rect(-1000, 280, 2000, 900), '#e8c890', { boil: 0 }); stroke([[-1000, 280], [1000, 280]], 6);
  stone(140, 290, 380, 200);
  figure(-170, 290, .9, t, { era: 'antique', hat: 'wrap', hatC: '#f1e3c2', top: '#f1e3c2', topS: '#d6c3a0', skin: '#a8714a', face: 1, arms: -1.5, sm: .5 });
  push(); translate(-40, 40); rotate(.05 * Math.sin(t * 3)); stroke([[0, 0], [250, 0]], 22, { line: '#a8714a' }); stroke(arc(125, -30, 125, 26, Math.PI, TAU, 12), 4, { line: '#ff7a3c' }); text('1 COUDÉE', 125, -80, { font: '400 36px Bungee', fill: '#ff7a3c', outlineW: 8 }); pop();
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('MESURER…', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('AVEC SON BRAS ?', 0, 100, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Egypt, 4 500 years ago — a building site: a pyramid going up, blocks, ramps, builders with cubit rods ————
export function w1(t, { noWall = 0 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(ell(1900, 200, 110, 110, 30), '#ffe680', { boil: .2 });
  shape([[-500, FLOOR - 40], [600, 100], [1700, FLOOR - 40]], { fill: '#e8c870', lw: 7, shade: () => { fillOnly([[600, 100], [1700, FLOOR - 40], [700, FLOOR - 40]], 'rgba(160,110,40,.22)', { boil: 0 }); for (let k = 1; k < 9; k++) stroke([[-500 + k * 122, FLOOR - 40 - k * 120], [1700 - k * 122, FLOOR - 40 - k * 120]], 3, { line: '#c8a850' }); } });
  gnd('#e8c890');
  // the wall Malik builds: two blocks and his (too short)
  if (!noWall) { stone(1180, FLOOR - 40, 260, 150); stone(1440, FLOOR - 40, 260, 150); }
  if (!VIEW.ins) { figure(1900, FLOOR - 30, .78, t, { era: 'antique', hat: 'wrap', hatC: '#f1e3c2', top: '#f1e3c2', topS: '#d6c3a0', skin: '#a8714a', face: -1, arms: -.8, sm: .5, hold: (hx, hy) => cubitRod(hx, hy - 20, .5, -1.3) });
    figure(-300, FLOOR - 30, .74, t, { era: 'antique', hat: 'wrap', hatC: '#e9d7a8', top: '#e9d7a8', topS: '#c9b78a', skin: '#8a5a34', face: 1, arms: -.4, sm: .3 }); }
}
export function cubitIns(t, u) {   // insert: elbow to fingertips = one cubit; the royal rod copied from it
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8c890', { boil: 0 });
  const k = ss(clamp(u / .35));
  push(); translate(160, 760); shape(noodleArm(), { fill: '#a8714a', lw: 7 }); pop();
  stroke([[160, 640], [160 + 760 * k, 640]], 8, { line: '#ff7a3c' }); stroke([[160, 610], [160, 670]], 8, { line: '#ff7a3c' }); if (k >= 1) stroke([[920, 610], [920, 670]], 8, { line: '#ff7a3c' });
  if (k >= 1) text('1 COUDÉE ≈ 52 CM', 540, 540, { font: '400 54px Bungee', fill: '#ff7a3c', outlineW: 10 });
  if (u > .45) { const r = ss(clamp((u - .45) / .3)); cubitRod(540, lerp(1500, 1080, r), 1.46, 0); text('LA RÈGLE DU PHARAON', 540, 1200, { font: '400 44px Bungee', fill: '#5a3a1e', outlineW: 0 }); }
  text('DU COUDE…', 230, 420, { font: '400 44px Bungee', fill: '#fff', outlineW: 10 }); text('…AU BOUT DES DOIGTS', 760, 420, { font: '400 40px Bungee', fill: '#fff', outlineW: 10 });
}
function noodleArm() { return spline([[0, -60], [300, -70], [560, -60], [640, -80], [720, -76], [780, -60], [760, -40], [700, -30], [600, -20], [300, 30], [0, 40], [-40, -10]]); }

// ———— w2: France, the Middle Ages — a market: stalls with awnings, bolts of cloth, two cloth merchants with their own aunes ————
export function w2(t, { rip = 0 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f4', { boil: 0 });
  for (let k = 0; k < 5; k++) { const x = -700 + k * 460; shape([[x, 300], [x + 140, 120], [x + 280, 300]], { fill: '#c98e6a', lw: 6 }); shape(rect(x, 300, 280, 520), { fill: '#f1e3c2', lw: 6 }); for (let j = 0; j < 2; j++) shape(rect(x + 40 + j * 120, 400, 70, 90), { fill: '#7a5a3a', lw: 4 }); }   // half-timbered houses
  gnd('#a8a098'); for (let x = -800; x < X1; x += 90) for (let y = FLOOR; y < FLOOR + 900; y += 70) stroke(ell(x + ((y / 70) % 2) * 45, y, 40, 28, 10), 2, { line: '#8a8078' });
  for (const [sx, c1, c2] of [[900, '#c22f3a', '#f4f1ea'], [1650, '#2f6a8a', '#f4f1ea']]) {   // two stalls with striped awnings
    for (let k = 0; k < 6; k++) shape([[sx + k * 80, FLOOR - 620], [sx + (k + 1) * 80, FLOOR - 620], [sx + (k + 1) * 80, FLOOR - 560], [sx + k * 80, FLOOR - 560]], { fill: k % 2 ? c2 : c1, lw: 4 });
    stroke([[sx, FLOOR - 620], [sx, FLOOR - 40]], 10); stroke([[sx + 480, FLOOR - 620], [sx + 480, FLOOR - 40]], 10);
    box(sx + 20, FLOOR - 260, 440, 40, '#8a5a34', 6);
    for (let k = 0; k < 3; k++) shape(rr(sx + 40 + k * 130, FLOOR - 330, 110, 70, 30), { fill: ['#7b4fd1', '#e9b949', '#2fbf9b'][k], lw: 4 }); }
}
// the cloth between the two merchants (it tears when they pull)
export function cloth(x0, x1, y, rip = 0, t = 0) {
  if (rip < .5) { shape(spline([[x0, y - 30], [(x0 + x1) / 2, y - 10 + 20 * Math.sin(t * 6)], [x1, y - 30], [x1, y + 40], [(x0 + x1) / 2, y + 60], [x0, y + 40]]), { fill: '#7b4fd1', lw: 5 }); return; }
  const m = (x0 + x1) / 2, d = 60 * (rip - .5);
  shape([[x0, y - 30], [m - d, y - 20], [m - 10 - d, y], [m - d, y + 20], [m - 14 - d, y + 50], [x0, y + 40]], { fill: '#7b4fd1', lw: 5 });
  shape([[x1, y - 30], [m + d, y - 20], [m + 10 + d, y], [m + d, y + 20], [m + 14 + d, y + 50], [x1, y + 40]], { fill: '#7b4fd1', lw: 5 });
}

// ———— w3: Paris, 1799 — the Archives: tall shelves of records, a glass case, a savant with a powdered wig ————
export function w3(t, { inCase = 1 } = {}) {
  wall('#e8dcc0'); for (let x = -800; x < X1; x += 360) { box(x, 200, 300, FLOOR - 260, '#8a5a34', 6); for (let y = 240; y < FLOOR - 120; y += 120) for (let k = 0; k < 6; k++) shape(rr(x + 20 + k * 44, y, 38, 96, 3), { fill: ['#c9a46a', '#e9d7a8', '#a8703a'][Math.floor(hash(x + y + k) * 3)], lw: 3 }); }
  plank('#c98e4a', '#a8703a');
  box(1340, FLOOR - 300, 560, 260, '#5a361e', 10); shape(rr(1360, FLOOR - 420, 520, 120, 8), { fill: 'rgba(200,230,255,.35)', lw: 5 }); shape(rr(1380, FLOOR - 330, 480, 30, 4), { fill: '#7a2a2a', lw: 3 });   // the case, red velvet
  if (inCase) metreBar(1620, FLOOR - 340, .75);
  shape(rr(1380, 160, 480, 100, 10), { fill: '#2a2430', lw: 6, shade: () => text('ARCHIVES · AN VII', 1620, 210, { font: '400 40px Bungee', fill: '#e9b949' }) });
  if (!VIEW.ins) figure(2060, FLOOR - 30, .78, t, { era: 'georgian', hat: null, top: '#2a2430', topS: '#1d1820', skin: '#f2c9a0', face: -1, arms: -.6, sm: .4 });
}
export function earthIns(t, u) {   // insert: the Earth, a quarter of a meridian from the pole to the equator; ÷ 10 000 000 = 1 metre
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1a2040', { boil: 0 }); for (let k = 0; k < 30; k++) dot(hash(k) * 1080, hash(k + 50) * 1900, 2, '#fff');
  push(); translate(540, 860); rotate(t * .05);
  shape(ell(0, 0, 360, 360, 40), { fill: '#3f7aff', lw: 8 }); for (const [a, r] of [[0, 120], [2, 160], [4, 140]]) fillOnly(ell(Math.cos(a) * 160, Math.sin(a) * 120, r, r * .6, 16), '#4f9a3a', { boil: .2 });
  pop();
  const k = ss(clamp(u / .4)); stroke(arc(540, 860, 380, 380, -Math.PI / 2, -Math.PI / 2 + k * Math.PI / 2, 24), 12, { line: '#ffe24a' });
  text('PÔLE', 540, 440, { font: '400 40px Bungee', fill: '#fff', outlineW: 8 }); if (k >= 1) text('ÉQUATEUR', 960, 860, { font: '400 36px Bungee', fill: '#fff', outlineW: 8 });
  if (u > .45) { text('÷ 10 000 000', 540, 280, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 12 }); metreBar(540, 1320, 1.4); text('= 1 MÈTRE', 540, 1250, { font: '400 52px Bungee', fill: '#d8dce4', outlineW: 10 }); }
}

// ———— w4: Germany, 1886 — a carpenter's workshop: a workbench, planks, tools on the wall ————
export function w4(t) {
  wall('#c8a878', '#b89868', 140);
  for (let k = 0; k < 6; k++) { const x = -400 + k * 300; stroke([[x, 300], [x, 330]], 6); shape([[x - 30, 330], [x + 30, 330], [x + 20, 500], [x - 20, 500]], { fill: ['#8a8f98', '#8a5a34'][k % 2], lw: 5 }); }   // tools on the wall
  plank('#a87a4a', '#8a5a34');
  box(1100, FLOOR - 300, 800, 50, '#8a5a34', 8); for (const lx of [1140, 1860]) stroke([[lx, FLOOR - 250], [lx, FLOOR - 40]], 16);
  for (let k = 0; k < 5; k++) folding(1200 + k * 120, FLOOR - 320 - k * 6, .5, 0, -.02);
  for (let k = 0; k < 6; k++) shape(rr(1900 + k * 26, FLOOR - 700, 22, 660, 4), { fill: '#e8c890', lw: 3 });   // planks against the wall
  if (!VIEW.ins) figure(2060, FLOOR - 30, .78, t, { era: 'victorian', hat: null, top: '#5a4a3a', topS: '#4a3a2c', vest: '#8a5a34', hairC: '#8a6a4a', skin: '#f2c9a0', face: -1, arms: -.7, sm: .5 });   // Ullrich
}
// close on the hands: the folding rule unfolds… and snaps shut on his fingers
export function foldHands(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#a87a4a', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#8a5a34' });
  const op = u < .45 ? ss(clamp(u / .4)) : 1 - ss(clamp((u - .5) / .08));
  folding(180, 800, 1.1, op, -.05);
}
// ———— home: the broken ruler measuring from 5 instead of 0 ————
export function brokenIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#fbfaf6', { boil: 0 }); for (let k = 0; k < 20; k++) stroke([[0, 200 + k * 80], [1080, 200 + k * 80]], 2, { line: '#bfe0f4' });
  push(); translate(860, 900); scale(3.2); ruler(0, 0, 1, 0, { broken: 1, half: 2 }); pop();
  const k = ss(clamp((u - .2) / .4)); stroke([[540, 1020], [540 + 320 * k, 1020]], 10, { line: '#3157d6' });
  for (const [x, l] of [[540, '5'], [860, '15']]) if (x === 540 || k >= 1) { stroke(ell(x, 900 - 60, 36, 36, 12), 6, { line: '#e8452f' }); }
  text('ON COMMENCE AU 5 !', 540, 560, { font: '400 60px Bungee', fill: '#e8452f', outlineW: 0 });
  if (k >= 1) text('15 − 5 = 10 CM', 540, 1200, { font: '400 56px Bungee', fill: '#3157d6', outlineW: 0 });
}
export function titleProp(t) { ruler(0, 0, .5, t * 2); }
