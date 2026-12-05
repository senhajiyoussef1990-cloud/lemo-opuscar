// scenes.js — « L'histoire du téléphone » (formule DÉFI) : Papy parie que Malik ne saura pas se servir des vieux téléphones.
// Le cornet de 1876 (« Monsieur Watson, venez ici ! »), le standard et ses demoiselles du téléphone (Paris, vers 1900),
// le téléphone à cadran (France, 1965), le premier portable de Martin Cooper (New York, 1973).
// Gag récurrent : à chaque époque, le téléphone de l'époque sonne : c'est Mamie, qui ajoute un article à sa liste de courses.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, ring: 0, off: 0, plug: 0, dial: 0, held: 0, mad: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;

// ———— the props ————
export const ringFx = (x, y, t, a = 1, s = 1) => { if (a <= 0) return; for (let k = 0; k < 3; k++) { const ph = (t * 2 + k / 3) % 1, r = (30 + ph * 90) * s; for (const d of [-1, 1]) stroke(spline([[x + d * r * .6, y - r * .8], [x + d * r, y], [x + d * r * .6, y + r * .8]]), 6, { line: `rgba(255,226,74,${a * (1 - ph)})` }); } };
export function cone1876(x, y, s = 1, a = 0) {   // 1876: the mouthpiece — a brass funnel on a little wooden stand
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-70, -20, 140, 40, 8), { fill: '#8a5a34', lw: 5 }); stroke([[0, -20], [0, -110]], 12, { line: '#6e4426' });
  shape([[-10, -140], [-90, -190], [-90, -60], [-10, -110]], { fill: '#e0a83a', lw: 5 }); shape(rr(-12, -146, 40, 44, 8), { fill: '#3a3340', lw: 5 });
  pop(); }
export function earpiece(x, y, s = 1, a = 0) {   // a small black receiver tube
  push(); translate(x, y); rotate(a); scale(s); shape(rr(-14, -60, 28, 100, 10), { fill: '#2a2430', lw: 4 }); shape(ell(0, -64, 26, 14, 12), { fill: '#3a3340', lw: 4 }); pop(); }
export function handset(x, y, s = 1, a = 0, col = '#f1e7cf') {   // the handset of the dial phone
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-90, -10], [-60, -30], [60, -30], [90, -10], [60, 0], [-60, 0]]), { fill: col, lw: 5 });
  shape(rr(-110, -14, 50, 40, 14), { fill: col, lw: 5 }); shape(rr(60, -14, 50, 40, 14), { fill: col, lw: 5 }); pop(); }
export function rotary(x, y, s = 1, t = 0, { ring = 0, off = 0, dial = 0, col = '#f1e7cf' } = {}) {   // 1965: the dial phone
  const jig = ring ? Sn(t * 60) * 4 : 0;
  push(); translate(x + jig, y); scale(s);
  shape(spline([[-120, 0], [-100, -110], [100, -110], [120, 0]]), { fill: col, lw: 6 });
  shape(ell(0, -60, 64, 44, 24), { fill: '#fffaf0', lw: 5 });
  push(); translate(0, -60); rotate(dial); for (let k = 0; k < 10; k++) { const an = -2.4 + k * .48; fillOnly(ell(C(an) * 44, Sn(an) * 30, 8, 7, 8), '#2a2430', { boil: .1 }); } pop();
  fillOnly(ell(0, -60, 18, 12, 10), col, { boil: 0 });
  if (!off) handset(0, -126 - (ring ? Math.abs(Sn(t * 30)) * 10 : 0), 1, 0, col);
  stroke(spline([[120, -20], [170, 0], [150, 40], [200, 60]]), 4, { line: '#2a2430' });
  pop(); }
export function switchboard(x, y, s = 1, t = 0, { plug = -1, lamp = -1 } = {}) {   // c. 1900: the board of holes, little lamps, cords with plugs
  push(); translate(x, y); scale(s);
  shape(rr(-260, -620, 520, 620, 14), { fill: '#7a4a24', lw: 7 });
  shape(rr(-230, -590, 460, 380, 8), { fill: '#3a2a1e', lw: 5 });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const hx = -200 + c * 57, hy = -560 + r * 60, n = r * 8 + c;
    fillOnly(ell(hx, hy, 9, 9, 8), '#c9a44a', { boil: 0 }); fillOnly(ell(hx, hy, 4, 4, 6), '#1d1820', { boil: 0 });
    if (n === lamp && Sn(t * 14) > 0) fillOnly(ell(hx, hy - 22, 9, 6, 8), '#ffe24a', { boil: 0 }); }
  shape(rr(-280, -200, 560, 60, 10), { fill: '#8a5a34', lw: 6 });
  for (let k = 0; k < 6; k++) { const px = -200 + k * 80; stroke(spline([[px, -170], [px + 10, -110], [px - 6, -60]]), 5, { line: '#2a2430' }); shape(rr(px - 8, -196, 16, 30, 4), { fill: '#c9a44a', lw: 3 }); }
  pop(); }
export function plugCord(x0, y0, x1, y1) { stroke(spline([[x0, y0], [(x0 + x1) / 2, Math.max(y0, y1) + 120], [x1, y1]]), 5, { line: '#2a2430' }); shape(rr(x1 - 8, y1 - 14, 16, 30, 4), { fill: '#c9a44a', lw: 3 }); }
export function brick(x, y, s = 1, a = 0, t = 0, ring = 0) {   // 1973: the first portable — a big beige brick with an antenna and keys
  push(); translate(x + (ring ? Sn(t * 60) * 3 : 0), y); rotate(a); scale(s);
  shape(rr(-34, -120, 68, 240, 14), { fill: '#d8c8a8', lw: 5 }); stroke([[16, -120], [16, -190]], 7, { line: '#2a2430' }); fillOnly(ell(16, -194, 8, 8, 8), '#2a2430', { boil: 0 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) fillOnly(rr(-22 + c * 16, -40 + r * 22, 12, 14, 3), '#5a5a62', { boil: 0 });
  fillOnly(rr(-22, -96, 44, 30, 4), '#7a7a82', { boil: 0 });
  pop(); }
export function smartphone(x, y, s = 1, a = 0, t = 0, { ring = 0, col = '#7ad0ff' } = {}) {   // today: a plain dark slab (no logo)
  push(); translate(x + (ring ? Sn(t * 60) * 3 : 0), y); rotate(a); scale(s);
  shape(rr(-34, -66, 68, 132, 12), { fill: '#2a2430', lw: 5 }); fillOnly(rr(-28, -58, 56, 112, 8), ring ? (Sn(t * 10) > 0 ? '#7affc8' : col) : col, { boil: 0 });
  if (ring) { fillOnly(ell(0, -10, 14, 14, 10), '#fff', { boil: 0 }); fillOnly(rr(-18, 30, 36, 12, 6), '#2f9a6a', { boil: 0 }); }
  pop(); }
const fish = (x, y, s = 1) => { push(); translate(x, y); scale(s); shape(spline([[-60, 0], [-20, -30], [40, -20], [60, 0], [40, 20], [-20, 30]]), { fill: '#7ac0e0', lw: 5 }); shape([[60, 0], [100, -30], [100, 30]], { fill: '#7ac0e0', lw: 5 }); fillOnly(ell(-34, -6, 6, 6, 6), INK, { boil: 0 }); pop(); };
export function fishBubble(x, y, k = 1) { if (k <= 0) return; push(); translate(x, y); scale(back(clamp(k), 2.4)); shape(ell(0, 0, 150, 100, 30), { fill: '#fff', lw: 6 }); fish(-10, 0, 1); pop(); }

// ———— home: the living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: « MONSIEUR WATSON, VENEZ ICI ! » — the 1876 mouthpiece, the voice running along a wire ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a3a5a', { boil: 0 }); fillOnly(rect(-2000, 1250, 5000, 3000), '#6e4426', { boil: 0 });
  push(); translate(300, 1250); scale(2.2); cone1876(0, 0, 1); pop();
  stroke(spline([[300, 1240], [600, 1180], [900, 1220], [1200, 1150]]), 6, { line: '#e0a83a' });
  for (let k = 0; k < 4; k++) { const ph = (t * .7 + k / 4) % 1, px = lerp(330, 1100, ph); fillOnly(ell(px, 1200 - 20 * Sn(ph * 9), 16, 16, 10), '#ffe24a', { boil: .1 }); }
  const k = ss(clamp((u - .15) / .25)); push(); translate(540, 420); scale(lerp(.6, 1, k) + .03 * Sn(t * 6));
  text('1876', 0, -150, { font: '400 64px Bungee', fill: '#ffe24a', outlineW: 12 });
  text('« MONSIEUR WATSON,', 0, 0, { font: '400 58px Bungee', fill: '#fff', outlineW: 14 });
  text('VENEZ ICI ! »', 0, 90, { font: '400 72px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}
// ———— w1: 1876 — a workshop: jars of batteries, coils of wire, the mouthpiece on the bench; the wire goes through the wall to the next room ————
export function w1(t) {
  wall('#8a6a4a', '#7a5a3a', 150);
  shape(rr(-500, 260, 800, 30, 6), { fill: '#6e4426', lw: 6 }); for (let k = 0; k < 6; k++) shape(rr(-460 + k * 120, 150, 70, 110, 10), { fill: 'rgba(160,210,220,.8)', lw: 5 });
  for (let k = 0; k < 3; k++) shape(ell(-300 + k * 200, 520, 50, 50, 16), { fill: '#c97a3a', lw: 5, shade: () => fillOnly(ell(-300 + k * 200, 520, 22, 22, 10), '#8a4a24', { boil: .1 }) });
  plank('#7a5a3a', '#5a3a1e');
  shape(rr(1580, 300, 300, FLOOR - 340, 10), { fill: '#5a3a1e', lw: 8 }); fillOnly(ell(1620, 800, 14, 14, 8), '#e0a83a', { boil: 0 });
  shape(rr(1260, FLOOR - 260, 340, 30, 6), { fill: '#8a5a34', lw: 6 }); for (const d of [1280, 1560]) stroke([[d, FLOOR - 230], [d, FLOOR - 40]], 14, { line: '#6e4426' });
  if (!ACT.held) cone1876(1420, FLOOR - 260, 1);
  stroke(spline([[1480, FLOOR - 270], [1540, FLOOR - 400], [1580, FLOOR - 500]]), 5, { line: '#e0a83a' });
  if (!VIEW.ins) figure(WIT_X + 80 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', vest: '#8a6a3a', skin: '#f2c9a0', hairC: '#5a3a1e', beardC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the assistant
}
export function coneIns(t, u) {   // close on the mouthpiece; a voice wave runs along the wire
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e9d7b0', { boil: 0 }); fillOnly(rect(-2000, 1150, 5000, 3000), '#8a5a34', { boil: 0 });
  push(); translate(lerp(420, 400, u), 1150); scale(3); cone1876(0, 0, 1); pop();
  stroke(spline([[480, 1120], [700, 1000], [860, 1060], [1100, 900]]), 8, { line: '#e0a83a' });
  for (let k = 0; k < 4; k++) { const ph = (t * .8 + k / 4) % 1; fillOnly(ell(lerp(500, 1050, ph), lerp(1100, 930, ph), 18, 18, 10), '#ffe24a', { boil: .1 }); }
  text('LA VOIX DANS UN FIL', 540, 300, { font: '400 54px Bungee', fill: '#2a2430', outlineW: 0 });
}
// ———— w2: Paris, c. 1900 — the exchange: a long row of switchboards, the operators in their chairs ————
export function w2(t) {
  wall('#e9d7b0', '#d8c4a0', 200); for (let k = 0; k < 4; k++) shape(rr(-500 + k * 300, 120, 180, 260, 90), { fill: '#bfe0f4', lw: 6 });
  plank('#8a5a34', '#6e4426');
  for (let k = 0; k < 2; k++) switchboard(-300 + k * 560, FLOOR - 40, .9, t + k, { lamp: (k * 7 + ((t * 2) | 0)) % 48 });
  switchboard(1450, FLOOR - 40, 1, t, { plug: ACT.plug, lamp: ACT.ring ? 19 : -1 });
  if (!VIEW.ins) { figure(WIT_X + 80, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#3a3340', topS: '#2a2430', skin: '#f2c9a0', hairC: '#5a3a1e', hair: 'bun', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the operator
    stroke(spline([[WIT_X + 52, FLOOR - 560], [WIT_X + 80, FLOOR - 610], [WIT_X + 108, FLOOR - 560]]), 6, { line: '#2a2430' }); }
}
// ———— w3: France, 1965 — an apartment hall: flowered wallpaper, a little table, the dial phone ————
export function w3(t) {
  wall('#e8c890', null); for (let r = 0; r < 12; r++) for (let c = 0; c < 14; c++) fillOnly(ell(-700 + c * 180 + (r % 2) * 90, -200 + r * 150, 22, 22, 8), r % 2 ? '#e0954a' : '#d8a060', { boil: .1 });
  plank('#a87a4a', '#8a5a34'); shape(rr(-500, 300, 300, FLOOR - 340, 10), { fill: '#7a4a24', lw: 8 });
  shape(rr(1300, FLOOR - 230, 260, 24, 6), { fill: '#3fb6e8', lw: 6 }); for (const d of [1320, 1540]) stroke([[d, FLOOR - 206], [d - (d - 1430) * .1, FLOOR - 40]], 8, { line: '#2a2430' });
  rotary(1430, FLOOR - 230, 1, t, { ring: ACT.ring, off: ACT.off, dial: ACT.dial });
  if (!VIEW.ins) figure(WIT_X + 80, FLOOR - 30, .8, t, { era: 'fifties', top: '#8a6a3a', topS: '#6a4a2a', skin: '#e7b48c', hairC: '#2a1d14', face: -1, arms: ACT.wa, mo: mo(), sm: .6, glasses: 1 });   // the neighbour
}
// ———— w4: New York, 1973 — a street: tall buildings, a taxi, the brick phone ————
export function w4(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f4', { boil: 0 });
  for (let k = 0; k < 8; k++) { const x = -700 + k * 360, h = 900 + 300 * Sn(k * 2.3); shape(rect(x, FLOOR - 40 - h, 300, h), { fill: ['#c9a080', '#a8a090', '#8a8a98', '#b08870'][k % 4], lw: 7, shade: () => { for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) fillOnly(rect(x + 30 + c * 90, FLOOR - h + r * 100, 50, 60), '#e8f4f8', { boil: 0 }); } }); }
  shape(rect(X0, FLOOR - 40, X1 - X0, 1000), { fill: '#7a7a82', lw: 6 }); for (let k = 0; k < 14; k++) fillOnly(rect(-800 + k * 240, FLOOR + 80, 120, 14), '#f4f1ea', { boil: 0 });
  push(); translate(-200, FLOOR + 10); shape(rr(-200, -120, 400, 110, 30), { fill: '#ffd23a', lw: 6 }); shape(rr(-110, -190, 220, 80, 20), { fill: '#ffd23a', lw: 6 }); for (const d of [-1, 1]) shape(ell(d * 120, -10, 40, 40, 14), { fill: '#2a2430', lw: 5 }); pop();
  if (!VIEW.ins) { figure(WIT_X + 80, FLOOR - 30, .8, t, { era: 'thirties', hat: null, top: '#5a5a62', topS: '#4a4a52', pants: '#4a4a52', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.held ? ACT.wa : -1.6, mo: mo(), sm: .6, glasses: 1 });   // Martin Cooper
    if (!ACT.held) brick(WIT_X + 10, FLOOR - 520, .9, -.1, t); }
}
export function phoneIns(t, u) {   // today: the phone in the pocket — and what it does besides calling
  fillOnly(rect(-2000, -2000, 5000, 6000), '#fff3d6', { boil: 0 });
  push(); translate(540, 800); scale(lerp(4.6, 4.8, u)); smartphone(0, 0, 1, 0, t, { col: '#cfeaff' }); pop();
  const ic = ['PHOTO', 'CARTE', 'RÉVEIL'], cols = ['#e8452f', '#2f9a6a', '#3157d6'];
  ic.forEach((n, i) => { const k = back(clamp((u - .25 - i * .15) / .12), 2.4); if (k <= 0) return; const y = 640 + i * 150;
    push(); translate(470, y); scale(k); shape(rr(-50, -50, 100, 100, 22), { fill: cols[i], lw: 5 });
    if (i === 0) { shape(rr(-30, -16, 60, 40, 6), { fill: '#fff', lw: 3 }); fillOnly(ell(0, 4, 12, 12, 10), cols[0], { boil: 0 }); }
    if (i === 1) { shape(ell(0, -12, 20, 20, 12), { fill: '#fff', lw: 3 }); shape([[-14, -2], [14, -2], [0, 30]], { fill: '#fff', lw: 3 }); }
    if (i === 2) { shape(ell(0, 0, 28, 28, 14), { fill: '#fff', lw: 3 }); stroke([[0, 0], [0, -18]], 4, {}); stroke([[0, 0], [14, 6]], 4, {}); }
    pop(); text(n, 590, y, { font: '400 24px Bungee', fill: '#2a2430' }); });
  text('DANS LA POCHE', 540, 300, { font: '400 58px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { rotary(0, 150, .9, t, { ring: 1 }); }
