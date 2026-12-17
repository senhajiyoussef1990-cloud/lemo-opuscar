// scenes.js — « L'histoire de la serrure » (formule DÉFI) : Papy parie que Malik ne saura pas ouvrir les serrures d'autrefois.
// La serrure en bois (Égypte, il y a 4 000 ans), la clé-bague (Rome), la serrure « imprenable » en vitrine (Londres, 1790), la carte-clé d'hôtel (Norvège, 1975).
// Gag récurrent : Papy garde chaque clé en souvenir, et son trousseau grossit… jusqu'à la porte de la maison, qui n'était pas fermée.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, open: 0, hand: 0, light: 0, hide: 0 };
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
// keys: the long wooden key of Egypt (pegs at the end), the Roman ring key, the little brass key, the punched hotel card
export function woodKey(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-30, -16, 300, 32, 14), { fill: '#a8743a', lw: 5, shade: () => stroke([[-10, -4], [250, -4]], 3, { line: 'rgba(255,255,255,.2)' }) });
  shape(ell(-40, 0, 34, 30, 14), { fill: '#8a5a2a', lw: 5 }); fillOnly(ell(-40, 0, 12, 11, 8), '#3a2418', { boil: 0 });
  for (let k = 0; k < 3; k++) shape(rr(200 + k * 24, -46, 14, 32, 4), { fill: '#c99a5a', lw: 4 }); pop(); }
export function ringKey(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  stroke(ell(0, 0, 18, 18, 12), 8, { line: '#c9a44a' }); shape(rr(14, -6, 30, 12, 4), { fill: '#c9a44a', lw: 3 }); shape(rr(34, -6, 12, 22, 3), { fill: '#c9a44a', lw: 3 }); pop(); }
export function smallKey(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(ell(0, 0, 20, 20, 12), { fill: '#d8b04a', lw: 4 }); fillOnly(ell(0, 0, 7, 7, 6), '#5a4020', { boil: 0 });
  shape(rr(16, -6, 64, 12, 4), { fill: '#d8b04a', lw: 4 }); shape([[56, 4], [80, 4], [80, 22], [72, 16], [64, 22], [56, 14]], { fill: '#d8b04a', lw: 3 }); pop(); }
export function card(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-50, -32, 100, 64, 8), { fill: '#f4f1ea', lw: 4 }); fillOnly(rect(-50, -32, 100, 16), '#e07a2a', { boil: 0 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if ((r * 7 + c * 3) % 4) fillOnly(ell(-34 + c * 13, -2 + r * 12, 3.5, 3.5, 4), '#3a3340', { boil: 0 }); pop(); }
// Papy's key ring: the iron ring in his hand, and what hangs from it (n things: wood key, ring key, small key, card)
export function bunch(x, y, n, t = 0) { if (!n) return; push(); translate(x, y); rotate(.08 * Sn(t * 2.3));
  stroke(ell(0, 14, 20, 20, 12), 6, { line: '#7a7a84' });
  if (n >= 1) woodKey(-6, 30, .8, Math.PI / 2 + .06);
  if (n >= 2) ringKey(18, 44, 1.1, 1.2);
  if (n >= 3) smallKey(-22, 40, 1.1, 1.9);
  if (n >= 4) card(30, 80, .8, .3);
  pop(); }
// a door; lock: 'wood' (the Egyptian wooden lock box, with its bolt), 'card' (the hotel slot, with its light), 'home' (a brass knob)
export function door(x, y, s = 1, { col = '#8a5a34', o = 0, lock = 'wood', h = 0, frame = '#5a3a1e', light = 0, num = '' } = {}) {
  push(); translate(x, y); scale(s);
  shape(rect(-150, -640, 300, 640), { fill: '#2a2018', lw: 8 }); shape(rect(-170, -660, 340, 24), { fill: frame, lw: 6 });
  const w = 300 * (1 - .75 * o); shape(rect(-150, -640, w, 640), { fill: col, lw: 7, shade: () => { for (let k = 1; k < 4; k++) stroke([[-150 + w * k / 4, -630], [-150 + w * k / 4, -10]], 3, { line: 'rgba(0,0,0,.18)' }); } });
  if (num) text(num, -150 + w / 2, -540, { font: '400 44px Bungee', fill: '#f4e0a0' });
  const hx = -150 + w - 50;
  if (lock === 'wood' && o < .1) { shape(rr(-170 + 60 * h, -400, 260, 34, 8), { fill: '#c99a5a', lw: 5 }); shape(rr(hx - 70, -440, 120, 110, 8), { fill: '#8a5a2a', lw: 6 });
    for (let k = 0; k < 3; k++) shape(rr(hx - 50 + k * 30, -470 - 26 * h, 14, 50, 4), { fill: '#e0c08a', lw: 3 }); }
  if (lock === 'card') { shape(rr(hx - 30, -420, 60, 120, 8), { fill: '#3a3340', lw: 5 }); fillOnly(rr(hx - 18, -400, 36, 8, 3), '#111', { boil: 0 });
    fillOnly(ell(hx, -330, 11, 11, 8), light === 1 ? '#ff3b30' : light === 2 ? '#3bff6a' : '#6a6a74', { boil: 0 }); if (light) fillOnly(ell(hx, -330, 26, 26, 12), light === 1 ? 'rgba(255,60,48,.35)' : 'rgba(60,255,106,.35)', { boil: 0 }); }
  if (lock === 'home') { fillOnly(ell(hx, -330, 16, 16, 8), '#c9a44a', { boil: 0 }); shape(ell(hx, -330, 26, 26, 14), { fill: '#d8b04a', lw: 5 }); shape(rr(hx - 14, -290, 28, 40, 6), { fill: '#d8b04a', lw: 4 }); fillOnly(rr(hx - 4, -282, 8, 22, 3), INK, { boil: 0 }); }
  pop(); }
// the Roman jewel box, on a little table; o: the lid opens
export function coffret(x, y, s = 1, o = 0) { push(); translate(x, y); scale(s);
  shape(rect(-120, -20, 240, 20), { fill: '#6e4426', lw: 6 }); for (const d of [-1, 1]) shape(rect(d * 100 - 10, 0, 20, 260), { fill: '#6e4426', lw: 5 });
  shape(rr(-110, -170, 220, 150, 10), { fill: '#a8642a', lw: 6, shade: () => { stroke([[-110, -120], [110, -120]], 5, { line: '#d8b04a' }); } });
  if (o > 0) { shape([[-110, -170], [110, -170], [100 - 20 * o, -170 - 120 * o], [-100 + 20 * o, -170 - 120 * o]], { fill: '#8a5020', lw: 6 }); fillOnly(ell(-30, -176, 22, 10, 8), '#e8c84a', { boil: 0 }); fillOnly(ell(30, -178, 16, 10, 8), '#3fb6e8', { boil: 0 }); }
  else shape(rr(-116, -196, 232, 34, 10), { fill: '#8a5020', lw: 6 });
  shape(rr(-20, -130, 40, 46, 6), { fill: '#d8b04a', lw: 4 }); fillOnly(rr(-4, -120, 8, 24, 3), INK, { boil: 0 }); pop(); }
// the London lock, on its velvet stand, under the shop sign
export function vaultLock(x, y, s = 1, h = 0) { push(); translate(x, y); scale(s);
  shape([[-70, 0], [70, 0], [50, -300], [-50, -300]], { fill: '#5a2a3a', lw: 6 }); shape(rr(-90, -320, 180, 30, 8), { fill: '#3a1a28', lw: 5 });
  shape(rr(-80, -500, 160, 180, 16), { fill: '#d8b04a', lw: 6, shade: () => fillOnly(rect(-80, -500, 160, 20), 'rgba(255,255,255,.25)', { boil: 0 }) });
  shape(ell(0, -410, 36, 36, 18), { fill: '#b88a2a', lw: 5 }); fillOnly(ell(0, -410, 10, 10, 8), INK, { boil: 0 }); for (let k = 0; k < 8; k++) fillOnly(ell(Math.cos(k * .785 + h) * 24, -410 + Math.sin(k * .785 + h) * 24, 3, 3, 4), INK, { boil: 0 });
  pop(); }
export function cross(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); for (const a of [.785, -.785]) { push(); rotate(a); shape(rr(-80, -18, 160, 36, 14), { fill: '#e8452f', lw: 7, boil: 0 }); pop(); } pop(); }
export function check(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); stroke([[-70, 0], [-20, 50], [80, -60]], 34, { line: INK }); stroke([[-70, 0], [-20, 50], [80, -60]], 22, { line: '#3fd06a' }); pop(); }

// ———— home: the living room ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: the sand, the long wooden key… and today's little key ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4d89a', { boil: 0 }); shape([[-200, 1250], [300, 900], [700, 1250]], { fill: '#e0b860', lw: 8 }); shape([[500, 1250], [900, 980], [1300, 1250]], { fill: '#d8a850', lw: 8 });
  fillOnly(rect(-2000, 1250, 5000, 3000), '#e8c47a', { boil: 0 }); fillOnly(ell(880, 420, 80, 80, 30), '#fff0b0', { boil: 0 });
  const k = ss(clamp((u - .05) / .3)); woodKey(lerp(-400, 220, k), 820, 1.9, 0);
  const k2 = ss(clamp((u - .45) / .2)); if (k2 > 0) { push(); translate(540, 1080); scale(back(k2, 2)); smallKey(-60, 0, 1.6, 0); pop(); text('AUJOURD’HUI', 540, 1180, { font: '400 36px Bungee', fill: '#7a4a2c', outlineW: 0 }); }
  const k3 = ss(clamp((u - .15) / .25)); push(); translate(540, 280); scale(lerp(.7, 1, k3) + .03 * Sn(t * 6));
  text('UNE CLÉ…', 0, 0, { font: '400 64px Bungee', fill: '#fff', outlineW: 12 });
  text('LONGUE COMME UN BRAS !', 0, 90, { font: '400 50px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: Egypt — sandstone, painted bands, a palm; the door with its wooden lock ————
export function w1(t) {
  wall('#e8cc96', null); for (let k = 0; k < 3; k++) fillOnly(rect(X0, 140 + k * 60, X1 - X0, 14), ['#3f8aa8', '#c8642a', '#3f8a4a'][k], { boil: 0 });
  for (let c = 0; c < 6; c++) { shape(rect(-600 + c * 520, 260, 90, FLOOR - 300), { fill: '#dcbc80', lw: 6 }); shape(rr(-620 + c * 520, 220, 130, 50, 8), { fill: '#3f8aa8', lw: 5 }); }
  for (let k = 0; k < 10; k++) { const x = -500 + k * 260; stroke(ell(x, 520, 20, 14, 8), 4, { line: '#8a5a2a' }); stroke([[x + 40, 500], [x + 40, 560]], 4, { line: '#8a5a2a' }); stroke(spline([[x + 70, 560], [x + 90, 500], [x + 110, 560]]), 4, { line: '#8a5a2a' }); }
  gnd('#d8b070');
  door(DX, FLOOR - 40, 1, { col: '#8a5a2a', frame: '#6e4426', lock: 'wood', o: ACT.open, h: ACT.hand });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#e0dccc', skin: '#b8784a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the guard
}
// ———— w2: Rome — Pompeian red wall, a column, the jewel box on its table ————
export function w2(t) {
  wall('#b8422e', null); fillOnly(rect(X0, FLOOR - 340, X1 - X0, 300), '#2a2430', { boil: 0 }); for (let k = 0; k < 8; k++) stroke(rect(-700 + k * 420, 180, 320, 560), 6, { line: '#e8c07a' });
  for (const x of [-200, 900, 2100]) { shape(rect(x, 120, 110, FLOOR - 160), { fill: '#f4ecd8', lw: 6, shade: () => { for (let k = 1; k < 4; k++) stroke([[x + k * 27, 140], [x + k * 27, FLOOR - 60]], 3, { line: 'rgba(0,0,0,.12)' }); } }); shape(rr(x - 20, 100, 150, 40, 6), { fill: '#f4ecd8', lw: 5 }); }
  plank('#c8b090', '#b09878');
  coffret(DX + 60, FLOOR - 300, 1, ACT.open);
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#8a3a7a', topS: '#6e2a62', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the Roman lady
}
// ———— w3: London, 1790 — the locksmith's shop: panelled wood, the shop window, the lock on its stand ————
export function w3(t) {
  wall('#7a5034', null); for (let k = 0; k < 10; k++) stroke(rr(-800 + k * 300, 760, 240, 440, 10), 5, { line: '#5a3a22' });
  shape(rr(-500, 160, 1100, 520, 12), { fill: '#cfe4ec', lw: 8, shade: () => { for (let k = 1; k < 4; k++) stroke([[-500 + k * 275, 170], [-500 + k * 275, 670]], 6, { line: '#5a3a22' }); stroke([[-500, 420], [600, 420]], 6, { line: '#5a3a22' }); } });
  plank('#6e4426', '#5a3a1e');
  shape(rr(DX - 180, 470, 520, 150, 14), { fill: '#2a2430', lw: 7 }); text('200 GUINÉES', DX + 80, 528, { font: '400 52px Bungee', fill: '#ffd23a' }); text('À QUI L’OUVRIRA !', DX + 80, 584, { font: '400 30px Bungee', fill: '#fff' });
  vaultLock(DX + 80, FLOOR - 40, 1, ACT.hand);
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'georgian', hat: null, top: '#4a5a3a', topS: '#3a4a2c', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#e8e4dc', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the locksmith
}
// ———— w4: Norway, 1975 — a hotel corridor: orange wallpaper, brown carpet, room 12 ————
export function w4(t) {
  wall('#e8a050', null); for (let k = 0; k < 30; k++) for (let r = 0; r < 8; r++) stroke(ell(-800 + k * 120 + (r % 2) * 60, 150 + r * 130, 40, 40, 16), 5, { line: '#d07a2a' });
  fillOnly(rect(X0, FLOOR - 200, X1 - X0, 160), '#7a4a24', { boil: 0 }); gnd('#5a3424');
  for (const x of [400, 2100]) { stroke([[x, 300], [x, 380]], 4, {}); shape([[x - 70, 380], [x + 70, 380], [x + 40, 300], [x - 40, 300]], { fill: '#f4e0a0', lw: 5 }); }
  door(DX, FLOOR - 40, 1, { col: '#6e4426', frame: '#3a2418', lock: 'card', o: ACT.open, light: ACT.light, num: '12' });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'f_lady', hat: null, top: '#c8642a', topS: '#a8501e', skin: '#f2c9a0', hairC: '#e8c46a', face: -1, arms: ACT.wa, mo: mo(), sm: .8 });   // the receptionist
}
// ———— the insert: inside today's lock: the key lifts the little pins, and the cylinder turns ————
export function pinIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  text('LES GOUPILLES', 540, 220, { font: '400 64px Bungee', fill: '#c8642a', outlineW: 0 }); text('COMME EN ÉGYPTE !', 540, 292, { font: '400 44px Bungee', fill: '#2a2430', outlineW: 0 });
  push(); translate(540, 820);
  shape(rr(-420, -300, 840, 520, 30), { fill: '#c9a44a', lw: 8 }); const turn = ss(clamp((u - .7) / .15));
  shape(rr(-400, -40, 800, 150, 20), { fill: turn > 0 ? '#e0c060' : '#d8b04a', lw: 6 });
  const kx = lerp(-900, -380, ss(clamp((u - .1) / .4)));
  for (let k = 0; k < 5; k++) { const x = -260 + k * 130, cut = [40, 10, 55, 25, 45][k], under = kx + 760 > x + 20;
    const lift = under ? 40 + cut : 0, yb = 60 - lift;
    stroke(spline([[x, -280], [x + 16, -250], [x - 16, -220], [x + 16, -190], [x, -160 - lift]]), 5, { line: '#7a7a84' });
    shape(rr(x - 22, -160 - lift, 44, 120, 10), { fill: '#3f8aa8', lw: 5 }); shape(rr(x - 22, -40 - lift, 44, Math.max(30, 100 - cut), 10), { fill: '#e8452f', lw: 5 }); }
  stroke([[-420, -40], [420, -40]], 4, { line: turn > 0 ? '#3fd06a' : 'rgba(0,0,0,.3)' });
  push(); translate(kx, 110); shape([[0, -40], [760, -40], [800, 0], [760, 40], [0, 40]], { fill: '#b8bcc4', lw: 6 }); shape(ell(-80, 0, 90, 80, 24), { fill: '#b8bcc4', lw: 6 }); pop();
  pop();
  if (turn > 0) { push(); translate(540, 1250); scale(back(turn, 2.4)); text('CLIC !', 0, 0, { font: '400 90px Bungee', fill: '#3fd06a', outlineW: 12 }); pop(); }
}
export function titleProp(t) { smallKey(-80, 170, 2, -.2); }
