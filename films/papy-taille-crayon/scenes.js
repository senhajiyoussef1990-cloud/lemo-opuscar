// scenes.js — « L'histoire du taille-crayon » (formule PANNE) : le taille-crayon de Papy casse la mine à chaque tour. Malik comprend
// une pièce par époque : la lame (le canif, début des années 1800), le cône (Thierry des Estivaux, Paris 1847), la boîte à copeaux
// (John Lee Love, 1897), la vis qui serre la lame (le taille-crayon électrique, années 1950). À la maison : la vis était desserrée.
// Gag récurrent : le crayon de Malik raccourcit à chaque époque.
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
import { hand, PAL } from './chars.js';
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
export const WX = 1040;

// ———— the objects ————
// a yellow pencil; len 1 = 18 cm; tip: 1 sharp, 0 blunt (flat end), broken: the lead snapped
export function pencil(x, y, s = 1, a = 0, { len = 1, tip = 1, broken = 0, raw = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  const L = 40 + 250 * len;
  shape(rr(-L, -16, L, 32, 4), { fill: '#ffcf3a', lw: 6, shade: () => fillOnly(rect(-L, 4, L, 10), '#e0a820', { boil: .1 }) });
  if (raw) { fillOnly(ell(0, 0, 8, 10, 8), '#3a3340', { boil: 0 }); pop(); return; }
  if (tip > 0) { const tl = 54 * tip; shape([[0, -16], [tl, -16 + 16 * (tip > .5 ? .9 : .4)], [tl, 16 - 16 * (tip > .5 ? .9 : .4)], [0, 16]], { fill: '#f1d2a8', lw: 5 });
    if (!broken) shape([[tl - 18, -5], [tl + 4, 0], [tl - 18, 5]], { fill: '#3a3340', lw: 3 }); else { fillOnly(ell(tl - 2, 0, 4, 6, 8), '#3a3340', { boil: 0 }); } }
  pop();
}
// a curly wood shaving with its yellow painted edge
export function shaving(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-30, 0], [-10, -24], [20, -22], [30, 0], [14, 16], [-14, 14]]), { fill: '#f1d2a8', lw: 4 }); stroke(spline([[-28, 2], [-8, -20], [18, -18], [28, 0]], false), 5, { line: '#ffcf3a' }); pop(); }
// a folding penknife: a horn handle, a steel blade
export function knife(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-150, -18, 150, 36, 16), { fill: '#6e4426', lw: 5 }); fillOnly(ell(-120, 0, 6, 6, 8), '#e9d7a8');
  shape([[0, -14], [120, -10], [150, 4], [0, 14]], { fill: '#d8dce4', lw: 5 }); pop(); }
// Thierry des Estivaux's little cone sharpener (1847): a metal cone with a blade along one side
export function cone(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape([[-60, -40], [60, -10], [60, 10], [-60, 40]], { fill: '#c0c4cc', lw: 5, shade: () => fillOnly([[-60, 20], [60, 6], [60, 10], [-60, 40]], 'rgba(0,0,0,.15)', { boil: 0 }) });
  shape(rr(-40, -34, 70, 10, 3), { fill: '#8a8f98', lw: 3 }); pop(); }
// John Lee Love's sharpener (1897): a cone on top of a little round box that catches the shavings
export function loveBox(x, y, s = 1, a = 0, { open = 0 } = {}) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-70, -100, 140, 100, 16), { fill: '#3a3340', lw: 6, shade: () => fillOnly(rect(-70, -100, 140, 14), 'rgba(255,255,255,.15)', { boil: 0 }) });
  push(); translate(0, -100); rotate(-open * 1.8); shape([[-50, 0], [-20, -60], [20, -60], [50, 0]], { fill: '#c0c4cc', lw: 5 }); fillOnly(ell(0, -60, 10, 6, 8), '#2a2430'); pop();
  pop(); }
// the 1950s electric sharpener: a rounded cream box, a hole, a little screw on the side, a cord
export function electric(x, y, s = 1, { shake = 0, t = 0, screw = 1 } = {}) { push(); translate(x + shake * 6 * Math.sin(t * 70), y); rotate(shake * .03 * Math.sin(t * 53)); scale(s);
  shape(rr(-130, -170, 260, 170, 40), { fill: '#e9e0c8', lw: 6, shade: () => fillOnly(rect(-130, -40, 260, 40), 'rgba(0,0,0,.1)', { boil: 0 }) });
  shape(ell(-80, -100, 26, 26, 14), { fill: '#3a3340', lw: 5 }); fillOnly(ell(-80, -100, 10, 10, 10), '#1a1420', { boil: 0 });
  shape(rr(-20, -150, 120, 30, 10), { fill: '#c22f3a', lw: 4 });
  if (screw > 0) { shape(ell(90, -80, 16, 16, 10), { fill: '#c0c4cc', lw: 4 }); stroke([[80, -80 - 6 * (1 - screw)], [100, -80 + 6 * (1 - screw)]], 4); }
  stroke(spline([[130, -30], [200, -20], [260, 10]], false), 8, { line: '#2a2430' }); pop(); }
// Papy's plastic sharpener (today): a red block, a steel blade held by one little screw
export function papySharp(x, y, s = 1, a = 0, { wob = 0, screwOut = 0, t = 0 } = {}) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-90, -60, 180, 120, 18), { fill: '#e8452f', lw: 6, shade: () => fillOnly(rect(-90, 30, 180, 30), 'rgba(0,0,0,.12)', { boil: 0 }) });
  shape(ell(-50, 0, 30, 30, 14), { fill: '#3a1a1a', lw: 5 });
  push(); translate(10, -40); rotate(wob * .12 * Math.sin(t * 40)); shape([[0, 0], [70, -4], [70, 80], [0, 84]], { fill: '#d8dce4', lw: 5 }); pop();
  shape(ell(44 + screwOut * 30, -14 - screwOut * 20, 14, 14, 10), { fill: '#c0c4cc', lw: 4 }); stroke([[36 + screwOut * 30, -14 - screwOut * 20], [52 + screwOut * 30, -14 - screwOut * 20]], 4);
  pop(); }
export function screwdriver(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-200, -26, 120, 52, 20), { fill: '#3f7aff', lw: 5 }); shape(rr(-80, -7, 150, 14, 3), { fill: '#c0c4cc', lw: 4 }); shape(rr(70, -9, 12, 18, 2), { fill: '#8a8f98', lw: 3 }); pop(); }

// ———— home (the living room of the series) ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a schoolboy of the early 1800s whittles his pencil with a penknife; shavings fly ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8dcc0', { boil: 0 }); fillOnly(rect(-2000, 1250, 5000, 2000), '#8a5a34', { boil: 0 }); stroke([[-100, 1250], [1200, 1250]], 6);
  shape(rr(-100, 300, 700, 420, 10), { fill: '#2f4a3a', lw: 9 });
  push(); translate(540, 1150); scale(lerp(1, 1.06, u));
  figure(-200, 100, .9, t, { era: 'georgian', hat: null, wig: null, top: '#3a4a7a', topS: '#2a3a5a', hairC: '#5a3a24', skin: '#f2c9a0', face: 1, arms: -1.5, sm: .5 });
  const sw = Math.sin(t * 9);
  pencil(150, -330, 1.3, -.2, { len: 1, tip: .4 }); knife(260 + 30 * sw, -340, 1.1, 2.8);
  for (let k = 0; k < 6; k++) { const v = ((t * 1.4 + k / 6) % 1); shaving(200 + k * 30 + v * 120, -300 + v * 420, .8, v * 6 + k); }
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('TAILLER SON CRAYON…', 0, 0, { font: '400 64px Bungee', fill: '#fff', outlineW: 14 });
  text('AU COUTEAU ?', 0, 100, { font: '400 84px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: a village school, early 1800s — a slate board, benches, a schoolmaster with a cane ————
export function w1(t, { mo = 0, arms = -.4 } = {}) {
  wall('#e8dcc0', '#d8ccb0', 200); shape(rect(X0, 900, X1 - X0, 440), { fill: '#a8875a', lw: 6 });
  plank('#8a5a34', '#6e4426');
  shape(rr(-200, 260, 900, 480, 10), { fill: '#2f4a3a', lw: 9, shade: () => { text('Leçon d’écriture', 250, 360, { font: '700 52px "Baloo 2"', fill: '#f4f1ea' }); stroke([[0, 400], [500, 400]], 3, { line: '#f4f1ea' }); text('a b c d e', 250, 480, { font: '700 44px "Baloo 2"', fill: '#f4f1ea' }); } });
  box(1850, FLOOR - 380, 160, 340, '#3a3340', 20); stroke([[1930, FLOOR - 380], [1930, 200]], 24);   // the stove
  for (const dx of [1300, 1650]) { box(dx, FLOOR - 230, 280, 30, '#8a5a34', 6); for (const lx of [dx + 20, dx + 250]) stroke([[lx, FLOOR - 200], [lx, FLOOR - 40]], 12); }
  if (!VIEW.ins) { for (const [px, sk] of [[1430, '#f2c9a0'], [1780, '#c98e6a']]) figure(px, FLOOR - 40, .55, t, { era: 'georgian', hat: null, wig: null, top: '#3a4a7a', topS: '#2a3a5a', breeches: '#5a4a3a', hairC: '#5a3a24', skin: sk, face: -1, arms: -1.2, sm: .3 });
    figure(2200, FLOOR - 30, .78, t, { era: 'georgian', hat: null, wig: null, top: '#2a2430', topS: '#1d1820', hairC: '#8a8070', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 }); }   // the schoolmaster
}
// insert: the penknife takes a shaving off the wood, one stroke after another; the lead comes out
export function knifeIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8a5a34', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#6e4426' });
  const k = ss(clamp(u / .8)), sw = (u * 5) % 1;
  pencil(760, 900, 3, 0, { len: .9, tip: .2 + .8 * k });
  push(); translate(760 + 60 + 140 * sw, 860 - 30 * sw); rotate(2.9); knife(0, 0, 2.2, 0); pop();
  for (let i = 0; i < Math.floor(k * 8); i++) shaving(300 + hash(i) * 600, 1250 + hash(i + 3) * 300, 2, hash(i + 7) * 6);
  text('LA LAME COUPE LE BOIS', 540, 520, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
  if (k > .9) text('…ET LA MINE APPARAÎT', 540, 1660, { font: '400 50px Bungee', fill: '#ffe24a', outlineW: 12 });
}

// ———— w2: Paris, 1847 — a stationer's shop: shelves, pens and pencils in pots, a counter; M. des Estivaux behind it ————
export function w2(t, { mo = 0, arms = -.4 } = {}) {
  wall('#7a2a3a'); for (let y = 240; y < FLOOR - 400; y += 170) { box(-600, y + 130, 1500, 20, '#6e4426', 4); for (let x = -560; x < 880; x += 90) { shape(rr(x, y + 60, 50, 70, 6), { fill: '#c0a060', lw: 3 }); for (let j = 0; j < 3; j++) stroke([[x + 14 + j * 11, y + 60], [x + 10 + j * 13, y + 20]], 5, { line: ['#ffcf3a', '#3a3340', '#7a2a2a'][j] }); } }
  plank('#a8703a', '#8a5a34');
  shape(rr(1300, 160, 620, 110, 10), { fill: '#e9b949', lw: 6, shade: () => text('PAPETERIE · PARIS', 1610, 215, { font: '400 40px Bungee', fill: '#2a2430' }) });
  if (!VIEW.ins) figure(WX + 900, FLOOR - 30, .78, t, { era: 'victorian', hat: null, hairC: '#3a2416', top: '#2a2430', topS: '#1d1820', vest: '#e9b949', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 });   // Thierry des Estivaux
  box(1450, FLOOR - 300, 700, 260, '#6e4426', 10); for (let k = 0; k < 5; k++) cone(1530 + k * 110, FLOOR - 320, .6, -.3);
}
// close on the hands: the pencil turns in the cone; one long curly shaving unrolls out of it
export function coneHands(t, u, { len = .7 } = {}) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#a8703a', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#8a5a34' });
  const k = ss(clamp(u / .85)), rot = Math.sin(t * 8);
  // the shaving: a long spiral ribbon from the cone mouth down to the bottom of the screen
  const P = []; for (let i = 0; i <= 40 * k; i++) { const f = i / 40; P.push([620 + Math.sin(f * 22) * 60 * f + f * 80, 900 + f * 900]); }
  if (P.length > 1) { stroke(P, 34, { line: INK }); stroke(P, 26, { line: '#f1d2a8' }); stroke(P.map(([x, y]) => [x - 10, y]), 6, { line: '#ffcf3a' }); }
  pencil(620, 760 + 60 * k, 2.6, Math.PI / 2 + .02 * rot, { len, tip: .4 + .6 * k });
  cone(620, 860, 2.6, Math.PI / 2);
  hand(620, 760 + 60 * k - (40 + 250 * len) * 2.6 * .6, Math.PI / 2 + .3 * rot, 70, PAL.skinM, { fist: true }); hand(760, 880, Math.PI, 70, PAL.skinM, { fist: true });
  text('ON TOURNE…', 540, 380, { font: '400 64px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w3: the United States, 1897 — an office: tall windows, a roll-top desk, a clerk in shirtsleeves ————
export function w3(t, { mo = 0, arms = -.4 } = {}) {
  wall('#d8c8a0', '#c8b890', 200); for (const wx of [-500, 300]) { shape(rr(wx, 200, 460, 640, 8), { fill: '#bfe0f4', lw: 8 }); stroke([[wx + 230, 200], [wx + 230, 840]], 6); stroke([[wx, 520], [wx + 460, 520]], 6); }
  plank('#8a5a34', '#6e4426');
  shape(rr(1300, 160, 620, 110, 10), { fill: '#2a2430', lw: 6, shade: () => text('BUREAU · 1897', 1610, 215, { font: '400 40px Bungee', fill: '#e9b949' }) });
  box(1350, FLOOR - 340, 640, 40, '#6e4426', 8); for (const lx of [1380, 1960]) stroke([[lx, FLOOR - 300], [lx, FLOOR - 40]], 18); box(1350, FLOOR - 560, 640, 220, '#8a5a34', 8);
  for (let k = 0; k < 3; k++) shape(rr(1400 + k * 60, FLOOR - 380, 40, 40, 4), { fill: '#fbfaf6', lw: 3 });
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'thirties', hat: null, top: '#f4f1ea', topS: '#d8d4cc', pants: '#3a3340', tie: '#2a2430', hairC: '#3a2416', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 });   // a clerk
}
// insert: a cut-away of Love's sharpener: turn the pencil in the cone, the shavings fall into the box under it
export function boxIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8c8a0', { boil: 0 });
  push(); translate(540, 1300); scale(4);
  shape(rr(-70, -100, 140, 100, 16), { fill: '#3a3340', lw: 2 }); fillOnly(rr(-60, -90, 120, 82, 12), '#5a5060', { boil: 0 });
  shape([[-50, -100], [-20, -160], [20, -160], [50, -100]], { fill: '#c0c4cc', lw: 2 });
  pop();
  const n = Math.floor(clamp(u / .8) * 16);
  for (let i = 0; i < n; i++) { const f = clamp(((t * 1.3 + hash(i)) % 1)); shaving(440 + hash(i + 1) * 200, 1300 - 330 + 280 * (i < n - 3 ? 1 : f) + hash(i) * 20 - (i < n - 3 ? hash(i + 2) * 40 : 0), 1.4, hash(i) * 6); }
  pencil(540, 560 + 40 * Math.sin(t * 2), 2.6, Math.PI / 2, { len: .5, tip: .9 });
  text('LES COPEAUX TOMBENT', 540, 330, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
  if (u > .5) text('DANS LA BOÎTE !', 540, 1500, { font: '400 64px Bungee', fill: '#ffe24a', outlineW: 12 });
}

// ———— w4: an office, the 1950s — pastel walls, desks, a filing cabinet; the electric sharpener on a desk ————
export function w4(t, { shake = 0, screw = 1 } = {}) {
  wall('#a8d8c8', '#98c8b8', 220); for (const wx of [-500, 300]) { shape(rr(wx, 260, 460, 500, 8), { fill: '#e8f4fb', lw: 8 }); for (let k = 1; k < 6; k++) stroke([[wx, 260 + k * 84], [wx + 460, 260 + k * 84]], 4, { line: '#c8d4dc' }); }   // venetian blinds
  plank('#c8b08a', '#b09a74');
  box(1350, FLOOR - 340, 640, 40, '#e9e0c8', 12); for (const lx of [1380, 1960]) stroke([[lx, FLOOR - 300], [lx, FLOOR - 40]], 14);
  box(2060, FLOOR - 540, 260, 500, '#8a8f98', 10); for (let k = 0; k < 3; k++) shape(rr(2090, FLOOR - 510 + k * 160, 200, 130, 8), { fill: '#a0a6b0', lw: 4 });
  electric(1600, FLOOR - 340, .9, { shake, t, screw });
  if (!VIEW.ins) figure(-300, FLOOR - 30, .76, t, { era: 'f_lady', hair: 'bun', top: '#ff9ab0', topS: '#e07a90', skin: '#c98e6a', face: 1, arms: -.3, sm: .4 });
}
// ———— home: close on Papy's sharpener — the blade wobbles; the little screw is loose ————
export function sharpIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8874f', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#a0743e' });
  papySharp(540, 960, 3.4, 0, { wob: 1, screwOut: .25, t });
  const k = ss(clamp((u - .35) / .2)); if (k > 0) { stroke(ell(540 + 44 * 3.4 + 25, 960 - 14 * 3.4 - 17, 80 * k, 80 * k, 24), 10, { line: '#e8452f' }); text('LA VIS !', 760, 600, { font: '400 64px Bungee', fill: '#e8452f', outlineW: 12 }); }
  text('ÇA BOUGE…', 540, 460, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 });
}
// close on the hands at home: the screwdriver tightens the screw… then the pencil turns: a perfect point
export function screwHands(t, u, { len = .12 } = {}) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8874f', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#a0743e' });
  const tight = clamp(u / .45), sharp = clamp((u - .5) / .35);
  papySharp(460, 980, 3, 0, { wob: 1 - tight, screwOut: .25 * (1 - tight), t });
  if (u < .5) { const sx = 460 + 44 * 3 + 25 * (1 - tight), sy = 980 - 42 - 17 * (1 - tight); push(); translate(sx, sy); rotate(-2.4 + Math.sin(t * 12) * .25); screwdriver(-90, 0, 1.6, 0); pop(); hand(sx + 231, sy + 212, .74, 64, PAL.skinM, { fist: true }); }
  else { pencil(310, 980, 2.4, 0, { len, tip: sharp }); hand(160, 1000, Math.PI, 64, PAL.skinM, { fist: true });
    if (sharp >= 1) { text('PARFAITE !', 540, 700, { font: '400 76px Bungee', fill: '#7affc8', outlineW: 12 }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * 2; stroke([[220 + Math.cos(a) * 90, 980 + Math.sin(a) * 90], [220 + Math.cos(a) * 130, 980 + Math.sin(a) * 130]], 8, { line: '#ffe24a' }); } } }
  text('JE RESSERRE…', 540, 560, { font: '400 56px Bungee', fill: '#fff', outlineW: 12 });
}
export function titleProp(t) { pencil(130, 0, .5, t * 2, { len: .7 }); }
