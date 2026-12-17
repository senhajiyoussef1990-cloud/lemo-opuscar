// scenes.js — « L'histoire de l'ascenseur » (formule PANNE) : l'ascenseur de l'immeuble ne bouge plus ; on cherche comment il marchait avant.
// Les monte-charges du Colisée (Rome), la chaise volante de Louis XV (Versailles, 1743), le frein de sécurité (New York, 1854), l'ascenseur à boutons (vers 1950).
// Gag récurrent : Papy reste bloqué à chaque époque. La panne : sa canne, coincée dans la porte.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, lift: 0, cut: 0, lit: 0, door: 0, floor: 0, front: 0, hide: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;



// ———— the props ————
export const DX = 1300;
export function cross(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); for (const a of [.785, -.785]) { push(); rotate(a); shape(rr(-80, -18, 160, 36, 14), { fill: '#e8452f', lw: 7, boil: 0 }); pop(); } pop(); }
export function check(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); stroke([[-70, 0], [-20, 50], [80, -60]], 34, { line: INK }); stroke([[-70, 0], [-20, 50], [80, -60]], 22, { line: '#3fd06a' }); pop(); }
export function cane(x, y, a = 0) { push(); translate(x, y); rotate(a); stroke([[0, -60], [0, 260]], 12, { line: '#6e4426' }); stroke(spline([[0, -60], [10, -95], [45, -95], [55, -60]]), 12, { line: '#6e4426' }); pop(); }
export function lion(x, y, s = 1, t = 0, roar = 0) { push(); translate(x, y); scale(s);
  shape(ell(0, -110, 110, 66, 20), { fill: '#e0a040', lw: 6 }); for (const d of [-70, 60]) shape(rr(d, -60, 26, 60, 8), { fill: '#e0a040', lw: 5 });
  push(); translate(-100, -170); shape(ell(0, 0, 80, 80, 26), { fill: '#a8642a', lw: 6 }); shape(ell(0, 6, 52, 50, 20), { fill: '#f0b850', lw: 5 });
  fillOnly(ell(-18, -6, 7, 8, 5), INK, { boil: 0 }); fillOnly(ell(18, -6, 7, 8, 5), INK, { boil: 0 }); fillOnly(ell(0, 14, 9, 6, 5), '#5a3020', { boil: 0 });
  shape(ell(0, 34, 18, 6 + 18 * roar, 8), { fill: '#7a2020', lw: 4 }); pop(); pop(); }
// a modern lift: dark cabin behind, two sliding panels (open 0..1), the floor dial above
export function liftDoors(x, y, open = 0, { floor = 0, panels = true, sign = 0 } = {}) {
  shape(rect(x - 170, y - 740, 340, 740), { fill: '#3a3340', lw: 8 }); fillOnly(rect(x - 150, y - 720, 300, 720), '#5a5464', { boil: 0 });
  shape(rr(x - 90, y - 840, 180, 80, 40), { fill: '#d8b04a', lw: 6 }); push(); translate(x, y - 770); rotate(-Math.PI / 2 - 1.2 + floor * .4); stroke([[0, 0], [52, 0]], 6, { line: '#e8452f' }); pop();
  if (panels) liftPanels(x, y, open, sign); }
export function liftPanels(x, y, open = 0, sign = 0) { const w = 150 * (1 - open);
  for (const d of [-1, 1]) shape(rect(d < 0 ? x - 150 : x + 150 - w, y - 720, w, 720), { fill: '#b8bcc4', lw: 6, shade: () => stroke([[d < 0 ? x - 150 + w - 14 : x + 164 - w, y - 700], [d < 0 ? x - 150 + w - 14 : x + 164 - w, y - 20]], 3, { line: 'rgba(0,0,0,.2)' }) });
  if (sign) { push(); translate(x, y - 330); rotate(-.06); shape(rect(-110, -50, 220, 100), { fill: '#fff', lw: 4 }); text('EN PANNE', 0, 10, { font: '400 34px Bungee', fill: '#e8452f' }); pop(); } }
export function callPanel(x, y, lit = 0) { shape(rr(x - 26, y - 420, 52, 110, 10), { fill: '#d8d4cc', lw: 5 }); for (const k of [0, 1]) shape(ell(x, y - 390 + k * 50, 14, 14, 8), { fill: lit ? '#ffd23a' : '#f4f1ea', lw: 4 }); }

// ———— home: the landing of the building, sixth floor ————
export function home(t, { glow = 0 } = {}) {
  wall('#e8dcc4', null); for (let k = 0; k < 20; k++) stroke([[-800 + k * 160, FLOOR - 340], [-800 + k * 160, FLOOR - 40]], 3, { line: '#d0c0a0' }); stroke([[X0, FLOOR - 340], [X1, FLOOR - 340]], 6, { line: '#b8a888' });
  plank('#a8805a', '#8a6a48');
  shape(rr(140, 580, 200, 130, 10), { fill: '#3157d6', lw: 6 }); text('6', 240, 670, { font: '400 90px Bungee', fill: '#fff' });
  liftDoors(760, FLOOR - 40, ACT.front ? 0 : ACT.door, { floor: ACT.floor, panels: !ACT.front, sign: ACT.door < .2 && !ACT.cut ? 1 : 0 });
  if (!ACT.cut) cane(760, FLOOR - 300, .04);
  callPanel(1000, FLOOR - 40, ACT.lit);
  shape(rr(-60, FLOOR - 200, 120, 160, 14), { fill: '#a8643a', lw: 6 }); for (let k = 0; k < 5; k++) shape(ell(-40 + k * 20, FLOOR - 230 - (k % 2) * 30, 30, 60, 12), { fill: '#3f8a4a', lw: 4 });
}
// ———— the hook: a cabin on its rope… the inventor cuts it: it stops ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#cfe4f4', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100 + k * 180, 0], [-100 + k * 180, 1920]], 4, { line: '#a8c4d8' });
  for (const d of [-1, 1]) { stroke([[540 + d * 220, 300], [540 + d * 220, 1700]], 14, { line: '#4a4a5a' }); for (let y = 320; y < 1700; y += 40) stroke([[540 + d * 210, y], [540 + d * 230, y + 20]], 5, { line: '#4a4a5a' }); }
  const cut = u > .45, drop = cut ? Math.min(90, (u - .45) * 1200) : 0, cy = 900 + drop;
  stroke([[540, 300], [540, cut ? 640 : cy - 260]], 8, { line: '#8a6a48' }); if (cut) stroke([[540, cy - 260], [540, cy - 330 + drop * .2]], 8, { line: '#8a6a48' });
  shape(rect(330, cy - 260, 420, 30), { fill: '#6e4426', lw: 6 }); shape(rect(330, cy + 140, 420, 40), { fill: '#6e4426', lw: 6 }); for (const d of [-1, 1]) stroke([[540 + d * 200, cy - 240], [540 + d * 200, cy + 150]], 10, { line: '#6e4426' });
  for (let k = 0; k < 3; k++) shape(rr(380 + k * 110, cy + 40, 100, 100, 6), { fill: '#c99a5a', lw: 5 });
  if (u > .3 && u < .5) { push(); translate(600, 660); rotate(.3 - (u > .42 ? .3 : 0)); stroke([[0, 0], [90, -30]], 10, { line: '#8a8a94' }); stroke([[0, 0], [90, 30]], 10, { line: '#8a8a94' }); shape(ell(-20, -14, 16, 16, 8), { fill: '#e8452f', lw: 4 }); shape(ell(-20, 14, 16, 16, 8), { fill: '#e8452f', lw: 4 }); pop(); }
  const k = ss(clamp((u - .08) / .25)); push(); translate(540, 200); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('IL COUPE LE CÂBLE…', 0, 0, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 }); pop();
  if (u > .6) { push(); translate(540, 1420); scale(back(clamp((u - .6) / .1), 2.4)); text('ET TOUT VA BIEN !', 0, 0, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 12 }); pop(); }
}
// ———— w1: Rome — under the Colosseum: arches, the shaft up to the arena, the cage and its winch ————
export const CAP = 1000;
export const cageY = () => FLOOR - 40 - ACT.lift * 450;
export function cageFront(x, y) { for (let k = 0; k < 6; k++) stroke([[x - 170 + k * 68, y - 680], [x - 170 + k * 68, y]], 9, { line: '#6e4426' }); shape(rect(x - 180, y - 700, 360, 26), { fill: '#6e4426', lw: 5 }); shape(rect(x - 180, y - 10, 360, 24), { fill: '#6e4426', lw: 5 }); }
export function w1(t) {
  wall('#b89068', null); for (let r = 0; r < 14; r++) for (let c = 0; c < 18; c++) stroke(rr(-890 + c * 160 + (r % 2) * 80, -200 + r * 110, 150, 100, 10), 3, { line: '#a07a58' });
  for (const x of [-300, 300]) shape([[x - 160, FLOOR - 40], [x - 160, 600], ...Array.from({ length: 9 }, (_, k) => [x - 160 * C(k * Math.PI / 8), 600 - 160 * Sn(k * Math.PI / 8)]), [x + 160, 600], [x + 160, FLOOR - 40]], { fill: '#4a3424', lw: 7 });
  fillOnly(rect(DX - 200, -400, 400, 520), '#fff4c8', { boil: 0 }); shape(rect(DX - 220, 100, 440, 40), { fill: '#6e4426', lw: 6 });
  for (const d of [-1, 1]) shape(rect(DX + d * 200 - 14, 120, 28, FLOOR - 160), { fill: '#7a5034', lw: 5 });
  plank('#8a6a48', '#6e5038');
  const cy = cageY(); fillOnly(rect(DX - 170, cy - 680, 340, 680), 'rgba(40,24,14,.35)', { boil: 0 });
  stroke([[DX, cy - 690], [DX, 150]], 7, { line: '#c9a060' }); fillOnly(ell(DX, 150, 30, 30, 10), '#5a3a22', { boil: 0 }); stroke([[DX, 150], [CAP, 150], [CAP, FLOOR - 240]], 7, { line: '#c9a060' });
  shape(rect(CAP - 30, FLOOR - 320, 60, 280), { fill: '#7a5034', lw: 6 }); shape(ell(CAP, FLOOR - 240, 50, 22, 12), { fill: '#8a6040', lw: 5 });
  const a = ACT.lift * 9; for (const d of [0, Math.PI / 2]) stroke([[CAP - 130 * C(a + d), FLOOR - 300 + 14 * Sn(a + d)], [CAP + 130 * C(a + d), FLOOR - 300 - 14 * Sn(a + d)]], 10, { line: '#6e4426' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#8a5a3a', topS: '#6e4426', skin: '#c8885a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the gladiator
}
// ———— w2: Versailles — gilded panels; the flying chair in its shaft, the counterweight on its rope ————
export const chairY = () => FLOOR - 40 - ACT.lift * 500;
export function w2(t) {
  wall('#f4ecd8', null); for (let k = 0; k < 10; k++) { stroke(rr(-800 + k * 340, 200, 280, 900, 16), 7, { line: '#d8b04a' }); stroke(rr(-780 + k * 340, 220, 240, 860, 12), 3, { line: '#e8c870' }); }
  plank('#a8743a', '#8a5a2a');
  shape(rect(DX - 200, 60, 460, 60), { fill: '#d8b04a', lw: 6 }); for (const x of [DX - 190, DX + 160]) shape(rect(x, 110, 24, FLOOR - 150), { fill: '#c9a044', lw: 5 });
  const cy = chairY(), wy = FLOOR - 600 + ACT.lift * 440;
  fillOnly(ell(DX + 100, 150, 34, 34, 10), '#8a6a30', { boil: 0 }); stroke([[DX, cy - 520], [DX, 150], [DX + 220, 150], [DX + 220, wy - 120]], 6, { line: '#8a6a48' });
  shape(rr(DX + 180, wy - 120, 80, 120, 8), { fill: '#5a5a64', lw: 5 });
  shape(rect(DX - 150, cy - 20, 300, 26), { fill: '#a8743a', lw: 5 }); shape(rr(DX - 120, cy - 520, 240, 300, 30), { fill: '#3a5aa8', lw: 6 }); shape(rect(DX - 130, cy - 230, 260, 40), { fill: '#d8b04a', lw: 5 });
  for (const d of [-1, 1]) stroke([[DX + d * 140, cy - 20], [DX + d * 140, cy - 520]], 6, { line: '#d8b04a' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'georgian', hat: null, top: '#3a5aa8', topS: '#2a4a8a', vest: '#d8b04a', skin: '#f2c9a0', hairC: '#f4f1ea', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the king's valet
}
// ———— w3: New York, 1854 — the exhibition hall of iron and glass: the open platform between its toothed rails ————
export const platY = () => FLOOR - 40 - ACT.lift * 480 + ACT.cut * 50;
export function w3(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#d8e8f0', { boil: 0 }); for (let k = 0; k < 14; k++) stroke(spline([[-800 + k * 260, FLOOR - 40], [-800 + k * 260, 300], [-670 + k * 260, 120], [-540 + k * 260, 300]]), 6, { line: '#7a8a98' });
  gnd('#a8a090');
  for (const d of [-1, 1]) { const x = DX + d * 200; shape(rect(x - 16, 60, 32, FLOOR - 100), { fill: '#4a4a5a', lw: 5 }); for (let y = 80; y < FLOOR - 60; y += 36) stroke([[x - d * 16, y], [x - d * 32, y + 18], [x - d * 16, y + 36]], 4, { line: '#4a4a5a' }); }
  shape(rect(DX - 230, 40, 460, 40), { fill: '#4a4a5a', lw: 6 });
  const py = platY();
  if (!ACT.cut) stroke([[DX, py - 420], [DX, 80]], 8, { line: '#8a6a48' }); else { stroke([[DX, 80], [DX, 300]], 8, { line: '#8a6a48' }); stroke(spline([[DX, py - 420], [DX + 20, py - 470], [DX - 10, py - 520]]), 8, { line: '#8a6a48' }); }
  for (const d of [-1, 1]) stroke([[DX + d * 180, py], [DX, py - 420]], 5, { line: '#6e4426' });
  shape(rect(DX - 190, py, 380, 30), { fill: '#6e4426', lw: 6 }); for (const d of [-1, 1]) shape([[DX + d * 180, py], [DX + d * 205, py - 20], [DX + d * 205, py + 20]], { fill: '#c9a44a', lw: 4 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: 'tophat', top: '#4a4a5a', topS: '#3a3a4a', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#5a3a1e', beardC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the inventor
}
export function crates(x, y) { for (let k = 0; k < 3; k++) shape(rr(x - 150 + k * 100, y - 90, 90, 90, 6), { fill: '#c99a5a', lw: 5 }); shape(rr(x - 100, y - 180, 90, 90, 6), { fill: '#b8884a', lw: 5 }); }
// ———— w4: around 1950 — a marble lobby: the lift, its dial, the button panel ————
export function w4(t) {
  wall('#ece4d8', null); for (let k = 0; k < 12; k++) stroke(spline([[-800 + k * 300, 200], [-700 + k * 300, 500], [-760 + k * 300, 900]]), 3, { line: '#d8ccc0' });
  plank('#3a3340', '#2a2430'); fillOnly(rect(X0, FLOOR - 70, X1 - X0, 30), '#c9a44a', { boil: 0 });
  liftDoors(DX, FLOOR - 40, ACT.door, { floor: ACT.floor });
  shape(rr(DX + 200, FLOOR - 560, 80, 300, 10), { fill: '#d8b04a', lw: 6 }); for (let k = 0; k < 6; k++) shape(ell(DX + 240, FLOOR - 290 - k * 44, 14, 14, 8), { fill: k < ACT.lit ? '#ffd23a' : '#f4f1ea', lw: 4 });
  for (let k = 0; k < 6; k++) text(String(k + 1), DX + 214, FLOOR - 282 - k * 44, { font: '400 16px Bungee', fill: '#2a2430' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'f_lady', hat: 'cloche', hatC: '#a8322a', top: '#a8322a', topS: '#8a2a22', skin: '#b8784a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .8 });   // the lift operator
}
// ———— the insert: the fastest lifts: a tower, a cabin shooting up, the speed dial ————
export function speedIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1d2a4a', { boil: 0 }); for (let k = 0; k < 40; k++) fillOnly(ell((k * 137) % 1080, (k * 251) % 1900, 3, 3, 4), '#fff', { boil: 0 });
  shape([[420, 1900], [470, 380], [540, 300], [610, 380], [660, 1900]], { fill: '#8aa0c0', lw: 8 }); for (let y = 500; y < 1900; y += 80) stroke([[440, y], [640, y]], 3, { line: 'rgba(255,255,255,.3)' });
  const k = ss(clamp(u * 1.3)); shape(rr(510, lerp(1750, 480, k), 60, 80, 8), { fill: '#ffd23a', lw: 5 });
  push(); translate(850, 1300); shape(arc(0, 0, 150, 150, Math.PI, TAU), { fill: '#f4f1ea', lw: 6 }); push(); rotate(Math.PI + k * Math.PI * .85); stroke([[0, 0], [130, 0]], 8, { line: '#e8452f' }); pop(); pop();
  text('PLUS DE 70 KM/H', 540, 200, { font: '400 64px Bungee', fill: '#ffd23a', outlineW: 0 }); text('VERS LE HAUT !', 540, 280, { font: '400 44px Bungee', fill: '#fff', outlineW: 0 });
  text(`${Math.round(74 * k)} KM/H`, 850, 1360, { font: '400 40px Bungee', fill: '#fff', outlineW: 0 });
}
export function titleProp(t) { push(); translate(0, 230); scale(.18); liftDoors(0, 0, .3 + .3 * Sn(t * 2), { floor: 3 }); pop(); }
