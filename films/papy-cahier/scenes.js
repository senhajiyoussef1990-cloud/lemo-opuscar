// scenes.js — « L'histoire du cahier » (formule TÉMOIN) : le cahier de Malik est plein ; trois témoins se passent le relais :
// un maître d'école romain (la tablette de cire), une institutrice de 1882 (le cahier de papier, la plume, l'encrier), le papetier
// Jean-Alexandre Seyès (1892, la réglure des grands carreaux). Un événement par époque (la cire qui fond au soleil, l'encrier renversé,
// la pile de cahiers qui s'écroule), un gag récurrent (la « dictée » de Malik : le même mot écrit à chaque époque, de mieux en mieux).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0 };
export const WX = 1040;   // where the witness stands
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };

// ———— the objects ————
export function tablet(x, y, s = 1, a = 0, { melt = 0, word = 0 } = {}) {   // a wooden frame, yellow wax; letters scratched in it
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-150, -100, 300, 200, 12), { fill: '#8a5a34', lw: 6 });
  const d = 40 * melt; shape([[-128, -80], [128, -80], [128, 80 - d * .2], [60, 80 + d], [0, 80 + d * .4], [-70, 80 + d * 1.2], [-128, 80]], { fill: '#e8b840', lw: 4 });
  if (melt > 0) for (let k = 0; k < 3; k++) fillOnly(ell(-70 + k * 65, 96 + d * (1.1 - k * .3), 10, 16 * melt, 8), '#e8b840', { boil: .2 });
  if (word > 0) { const W = 'PAPY'; for (let i = 0; i < Math.min(4, Math.ceil(word * 4)); i++) text(W[i], -72 + i * 48, -8 + melt * (i * 6), { font: `400 ${56 - 20 * melt}px Bungee`, fill: `rgba(90,60,20,${1 - melt * .6})` }); }
  pop();
}
export function stylus(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape([[-120, -6], [100, -4], [140, 0], [100, 4], [-120, 6]], { fill: '#c0a060', lw: 4 }); shape(rr(-150, -14, 36, 28, 4), { fill: '#c0a060', lw: 4 }); pop(); }
export function notebook(x, y, s = 1, a = 0, { full = 0, fresh = 0, open = 0 } = {}) {   // a school notebook: a coloured cover, a white label
  push(); translate(x, y); rotate(a); scale(s);
  if (full) for (let k = 0; k < 4; k++) shape(rr(-96 + k * 3, -126 + k * 4, 196, 250, 8), { fill: '#fbfaf6', lw: 3 });
  shape(rr(-100, -130, 200, 260, 10), { fill: fresh ? '#ff7a6b' : '#3f7aff', lw: 6 });
  shape(rr(-70, -80, 140, 70, 6), { fill: '#fbfaf6', lw: 4 }); stroke([[-54, -54], [54, -54]], 3, { line: '#7ac0f0' }); stroke([[-54, -34], [30, -34]], 3, { line: '#7ac0f0' });
  if (full) { stroke([[60, -130], [100, -96]], 4); text('PLEIN !', 0, 60, { font: '400 32px Bungee', fill: '#fff' }); }
  pop();
}
export function seyesPage(x, y, w, h, s = 1, { lines = 1, small = 1, margin = 1, vert = 1 } = {}) {   // the Seyès ruling: big lines, three small lines between, vertical lines, a red margin
  push(); translate(x, y); scale(s);
  fillOnly(rect(0, 0, w, h), '#fbfaf6', { boil: 0 });
  const st = 64, n = Math.floor(h / st);
  for (let k = 1; k <= n; k++) { const yy = k * st; if (k / n <= lines) stroke([[0, yy], [w, yy]], 3, { line: '#5a8ad8', boil: 0 }); for (let j = 1; j < 4; j++) if ((k - 1 + j / 4) / n <= small) stroke([[0, yy - st + j * st / 4], [w, yy - st + j * st / 4]], 1.5, { line: '#9ab8e8', boil: 0 }); }
  for (let x = 0; x < w; x += st) if (x / w <= vert) stroke([[x, 0], [x, h]], 1.5, { line: '#c8a8d8', boil: 0 });
  if (margin > 0) stroke([[w * .18, 0], [w * .18, h * margin]], 4, { line: '#e8452f', boil: 0 });
  pop();
}
export function inkwell(x, y, s = 1, tip = 0) { push(); translate(x, y); rotate(tip * 1.4); scale(s); shape(spline([[-34, 0], [-38, -36], [-14, -50], [14, -50], [38, -36], [34, 0]]), { fill: '#d8dce4', lw: 5 }); fillOnly(ell(0, -44, 14, 5, 8), '#1f2a6a', { boil: 0 }); pop(); }
export function nibPen(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(rr(-150, -9, 200, 18, 8), { fill: '#7a2a2a', lw: 4 }); shape([[50, -8], [110, 0], [50, 8]], { fill: '#c0c4cc', lw: 4 }); pop(); }

// ———— home: Papy's living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a Roman schoolboy scratching letters into the wax of his tablet ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4dca0', { boil: 0 });
  fillOnly(ell(820, 260, 130, 130, 30), '#ffe24a', { boil: .2 });
  push(); translate(540, 1100); scale(lerp(1, 1.06, u));
  fillOnly(rect(-1000, 280, 2000, 900), '#d8b880', { boil: 0 }); stroke([[-1000, 280], [1000, 280]], 6);
  for (const cx of [-420, 420]) { shape(rr(cx - 50, -620, 100, 900, 10), { fill: '#f4f1ea', lw: 7 }); for (let k = 0; k < 3; k++) stroke([[cx - 20 + k * 20, -590], [cx - 20 + k * 20, 250]], 3, { line: '#d8d4cc' }); }
  figure(-60, 290, .7, t, { era: 'antique', hat: null, hairC: '#2a1810', skin: '#d8a070', face: 1, arms: -.9, sm: .4 });
  tablet(140, 60, 1.2, -.1, { word: clamp(u * 1.5) });
  stylus(120 + 30 * Math.sin(t * 10), -20, 1, -.8);
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('ÉCRIRE…', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('SUR DE LA CIRE ?', 0, 100, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Rome, 2000 years ago — a school under a portico in the sun: columns, a bench, pupils with tablets ————
export function w1(t, { mo = 0, arms = -.4 } = {}) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(ell(300, 200, 120, 120, 30), '#ffe24a', { boil: .2 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + t * .3; stroke([[300 + Math.cos(a) * 150, 200 + Math.sin(a) * 150], [300 + Math.cos(a) * 200, 200 + Math.sin(a) * 200]], 8, { line: '#ffcf3a' }); }
  shape(rect(X0, 380, X1 - X0, 120), { fill: '#f4f1ea', lw: 7 }); shape(rect(X0, 500, X1 - X0, 40), { fill: '#e0dcd0', lw: 6 });
  for (let x = -600; x < X1; x += 520) { shape(rr(x - 50, 540, 100, FLOOR - 580, 6), { fill: '#f4f1ea', lw: 7 }); for (let k = 0; k < 3; k++) stroke([[x - 22 + k * 22, 560], [x - 22 + k * 22, FLOOR - 60]], 3, { line: '#d8d4cc' }); }
  gnd('#e0c890'); for (let x = -800; x < X1; x += 200) for (let y = FLOOR; y < FLOOR + 900; y += 100) stroke(rect(x + ((y / 100) % 2) * 100, y, 200, 100), 3, { line: '#c8b078' });
  box(1350, FLOOR - 160, 600, 40, '#8a5a34', 8); for (const lx of [1380, 1920]) stroke([[lx, FLOOR - 120], [lx, FLOOR - 40]], 14);   // a bench
  if (!VIEW.ins) { for (const [px, sk] of [[1480, '#d8a070'], [1780, '#a8714a']]) { figure(px, FLOOR - 120, .55, t, { era: 'antique', hat: null, hairC: '#2a1810', skin: sk, face: -1, arms: -1.2, sm: .3 }); tablet(px - 70, FLOOR - 330, .4, .2); }
    figure(WX, FLOOR - 30, .78, t, { era: 'antique', hat: null, top: '#fbfaf6', topS: '#d8d4cc', belt: '#c22f3a', hairC: '#c8c4bc', skin: '#d8a070', face: -1, arms, mo, mw: 1.2 }); }   // the master
}
export function tabletIns(t, u) {   // insert: the stylus writes in the wax… is turned round… and its flat end smooths the wax
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a3a1e', { boil: 0 });
  const wr = clamp(u / .45), fl = clamp((u - .5) / .12), sm = clamp((u - .62) / .3);
  push(); translate(540, 860); scale(3);
  shape(rr(-150, -100, 300, 200, 12), { fill: '#8a5a34', lw: 3 }); shape(rr(-128, -80, 256, 160, 4), { fill: '#e8b840', lw: 2 });
  const W = 'PAPY'; for (let i = 0; i < Math.min(4, Math.ceil(wr * 4)); i++) { const gone = (-72 + i * 48 + 30) / 256 + .5 < sm * 1.2; if (!gone) text(W[i], -72 + i * 48, 0, { font: '400 56px Bungee', fill: 'rgba(90,60,20,.85)' }); }
  pop();
  const sx = wr < 1 ? 330 + 600 * wr : lerp(930, 330, sm), a = lerp(-2.4, -2.4 + Math.PI, fl);
  stylus(sx + 60, 760, 2.4, a + .4);
  text(sm > 0 ? 'LE BOUT PLAT EFFACE' : 'LE BOUT POINTU ÉCRIT', 540, 400, { font: '400 52px Bungee', fill: sm > 0 ? '#7affc8' : '#ffe24a', outlineW: 10 });
}

// ———— w2: France, 1882 — a village classroom: a blackboard, a map, rows of desks with inkwells, a stove ————
export function w2(t, { mo = 0, arms = -.4 } = {}) {
  wall('#e8dcc0'); shape(rect(X0, 900, X1 - X0, 440), { fill: '#8a6a4a', lw: 6 });
  plank('#8a5a34', '#6e4426');
  shape(rr(-200, 260, 900, 480, 10), { fill: '#2f4a3a', lw: 9, shade: () => { text('Lundi 4 décembre 1882', 250, 340, { font: '700 44px "Baloo 2"', fill: '#f4f1ea' }); text('Dictée', 250, 420, { font: '700 52px "Baloo 2"', fill: '#f4f1ea' }); stroke([[0, 450], [500, 450]], 3, { line: '#f4f1ea' }); } });
  shape(rr(1300, 260, 420, 360, 8), { fill: '#f1e3c2', lw: 6, shade: () => { fillOnly(spline([[1420, 320], [1560, 300], [1640, 420], [1600, 560], [1460, 580], [1380, 460]]), '#9ad08a', { boil: .1 }); text('FRANCE', 1510, 450, { font: '400 30px Bungee', fill: '#2a2430' }); } });
  box(1850, FLOOR - 380, 160, 340, '#3a3340', 20); stroke([[1930, FLOOR - 380], [1930, 200]], 24);   // the stove
  for (const dx of [1300, 1650]) { box(dx, FLOOR - 230, 280, 30, '#8a5a34', 6); for (const lx of [dx + 20, dx + 250]) stroke([[lx, FLOOR - 200], [lx, FLOOR - 40]], 12); inkwell(dx + 220, FLOOR - 230, .5); }
  if (!VIEW.ins) { for (const [px, sk] of [[1430, '#f2c9a0'], [1780, '#c98e6a']]) figure(px, FLOOR - 40, .55, t, { era: 'thirties', hat: null, top: '#3a3a5a', topS: '#2a2a4a', pants: '#3a3a5a', hairC: '#5a3a24', skin: sk, face: -1, arms: -1.2, sm: .3 });
    figure(WX, FLOOR - 30, .76, t, { era: 'vlady', hat: null, hair: 'bun', hairC: '#3a2416', top: '#3a3a4a', topS: '#2a2a3a', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 }); }   // the schoolmistress
}
// seen from above: Malik's page, his line sliding down, a blot; the inkwell tips over
export function deskTop(t, u, { line = 0, blot = 0, spill = 0 } = {}) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8a5a34', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#6e4426' });
  push(); translate(180, 340); rotate(-.04); shape(rr(0, 0, 720, 900, 6), { fill: '#fbfaf6', lw: 6 }); stroke([[600, 0], [600, 900]], 3, { line: 'rgba(232,69,47,.3)' });
  const P = []; for (let i = 0; i <= 30; i++) { const f = i / 30; if (f > line) break; P.push([60 + f * 560, 140 + f * f * 360 + Math.sin(f * 40) * 6]); } if (P.length > 1) stroke(P, 6, { line: '#1f2a6a' });
  if (blot > 0) { const r = 50 * blot; shape(spline(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [400 + Math.cos(a) * r * (.8 + .4 * hash(i)), 400 + Math.sin(a) * r * (.8 + .4 * hash(i + 4))]; })), { fill: '#1f2a6a', lw: 3 }); }
  pop();
  if (spill > 0) { shape(spline([[900, 300], [900 - 260 * spill, 340], [900 - 340 * spill, 500 * spill + 300], [900 - 200 * spill, 600 * spill + 300], [960, 420]]), { fill: '#1f2a6a', lw: 4 }); }
  push(); translate(960, 300); rotate(spill * 1.5); scale(1.4); shape(ell(0, 0, 50, 50, 20), { fill: '#d8dce4', lw: 5 }); fillOnly(ell(0, 0, 26, 26, 12), '#1f2a6a', { boil: 0 }); pop();
}

// ———— w3: Paris, 1892 — Seyès's stationer's shop: shelves of notebooks, a tall pile, a ruling machine with pens ————
export function w3(t, { mo = 0, arms = -.4, fall = 0 } = {}) {
  wall('#3a5a4a'); for (let y = 240; y < FLOOR - 300; y += 160) { box(-600, y + 120, 1500, 20, '#6e4426', 4); for (let x = -580; x < 880; x += 46) shape(rr(x, y + 10, 40, 110, 4), { fill: ['#ff7a6b', '#3f7aff', '#ffcf3a', '#2fbf9b'][Math.floor(hash(x + y) * 4)], lw: 3 }); }
  plank('#6e4426', '#5a361e');
  shape(rr(1300, 160, 620, 110, 10), { fill: '#e9b949', lw: 6, shade: () => text('PAPETERIE · ÉCOLES', 1610, 215, { font: '400 40px Bungee', fill: '#2a2430' }) });
  // the ruling machine: a table, a roller, a row of little pens over a sheet
  box(1500, FLOOR - 360, 520, 40, '#5a361e', 8); for (const lx of [1520, 2000]) stroke([[lx, FLOOR - 320], [lx, FLOOR - 40]], 14);
  shape(rr(1560, FLOOR - 380, 400, 22, 4), { fill: '#fbfaf6', lw: 3 }); for (let k = 0; k < 6; k++) stroke([[1580, FLOOR - 375 + k * 3], [1940, FLOOR - 375 + k * 3]], 1.5, { line: '#7ac0f0' });
  shape(rr(1540, FLOOR - 470, 440, 50, 20), { fill: '#8a8f98', lw: 6 }); for (let k = 0; k < 8; k++) stroke([[1570 + k * 52, FLOOR - 420], [1570 + k * 52, FLOOR - 384]], 5, { line: '#2a2430' });
  // the tall pile of new notebooks (it topples)
  for (let k = 0; k < 14; k++) { const f = clamp(fall * 1.4 - k * .03), ang = -f * (1.2 + .1 * hash(k)), dx = -f * (k * 30 + 60), dy = f * (k * 30 - 40) * .9;
    push(); translate(1200 + dx, FLOOR - 50 - k * 34 + dy); rotate(ang * (k % 2 ? 1 : -.5)); shape(rr(-90, -16, 180, 32, 4), { fill: ['#ff7a6b', '#3f7aff', '#ffcf3a', '#2fbf9b'][k % 4], lw: 4 }); pop(); }
  if (!VIEW.ins) figure(WX, FLOOR - 30, .78, t, { era: 'victorian', hat: null, hairC: '#5a3a24', top: '#3a3340', topS: '#2a2430', vest: '#7a2a2a', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 });   // Seyès
}
export function rulingIns(t, u) {   // insert: the ruling appears line by line: big lines, small lines, the margin, the vertical lines
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a5a4a', { boil: 0 });
  const k = clamp(u / .25), sm = clamp((u - .25) / .25), mg = clamp((u - .5) / .15), vt = clamp((u - .62) / .25);
  shape(rr(96, 336, 888, 1000, 6), { fill: '#fbfaf6', lw: 7 });
  seyesPage(100, 340, 880, 990, 1, { lines: k, small: sm, margin: mg, vert: vt });
  text(sm < .1 ? 'GRANDES LIGNES' : mg < .1 ? '+ PETITES LIGNES' : vt < .1 ? '+ UNE MARGE' : 'LES GRANDS CARREAUX !', 540, 230, { font: '400 54px Bungee', fill: '#ffe24a', outlineW: 12 });
}
export function titleProp(t) { notebook(0, 0, .3, t * 2); }
