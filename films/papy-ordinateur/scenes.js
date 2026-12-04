// scenes.js — « L'histoire de l'ordinateur » (formule COURSE-POURSUITE) : un papillon de nuit — un « bug » — sort de l'ordinateur
// et file dans le livre ; Papy et Malik le poursuivent à travers les machines à calculer : la machine d'Anticythère (Grèce),
// la pascaline (1642), le programme d'Ada Lovelace (1843), l'ordinateur à relais de 1947, où il est enfin pris (et collé
// dans le cahier). Gag récurrent : le filet de Papy attrape tout… sauf le papillon (un casque, une perruque, le chat, sa tête).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, helmet: 1, wig: 1, cat: 1, stuck: 0, bugOut: 0, spin: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
export function moth(x, y, t, s = 1, still = 0) {   // the bug: a little grey-brown moth, wings flapping
  push(); translate(x, y); scale(s); const f = still ? .9 : .5 + .5 * Math.abs(Math.sin(t * 22));
  for (const d of [-1, 1]) { push(); scale(d, 1); shape(spline([[0, 0], [40 * f, -40], [70 * f, -20], [60 * f, 20], [20 * f, 26]]), { fill: '#b8a088', lw: 4, shade: () => fillOnly(ell(40 * f, -10, 10 * f, 8, 8), '#8a7058', { boil: .1 }) }); pop(); }
  shape(ell(0, 4, 10, 26, 10), { fill: '#6e5a44', lw: 4 }); for (const d of [-1, 1]) stroke([[d * 4, -20], [d * 18, -44]], 3, { line: '#4a3a2a' });
  pop(); }
export function net(x, y, s = 1, a = 0, inside = null) {   // Papy's butterfly net: a handle, a hoop, a mesh bag (and what it caught)
  push(); translate(x, y); rotate(a); scale(s);
  stroke([[0, 0], [0, -300]], 9, { line: '#8a5a34' });
  if (inside) { push(); translate(0, -360); inside(); pop(); }
  shape(spline([[-70, -380], [-60, -300], [-20, -250], [20, -250], [60, -300], [70, -380]]), { fill: 'rgba(255,255,255,.35)', lw: 4, boil: .2, shade: () => { for (let k = -2; k <= 2; k++) stroke([[k * 26, -380], [k * 14, -260]], 2, { line: 'rgba(80,80,90,.5)' }); } });
  stroke(arc(0, -380, 72, 18, 0, TAU, 20), 6, { line: '#5a5a62' });
  pop(); }
export const helmet = (x = 0, y = 0, s = 1) => { push(); translate(x, y); scale(s); shape(spline([[-50, 40], [-56, -20], [-30, -60], [30, -60], [56, -20], [50, 40], [20, 40], [16, 0], [-16, 0], [-20, 40]]), { fill: '#c9863a', lw: 5 }); shape(spline([[-40, -60], [0, -110], [40, -60]]), { fill: '#c22f3a', lw: 4 }); pop(); };
export const wigP = (x = 0, y = 0, s = 1) => { push(); translate(x, y); scale(s); shape(spline([[-60, 40], [-56, -30], [0, -60], [56, -30], [60, 40], [40, 60], [0, 30], [-40, 60]]), { fill: '#f4f1ea', lw: 5 }); for (const d of [-1, 1]) fillOnly(ell(d * 40, 20, 14, 20, 10), '#e0dcd0', { boil: .1 }); pop(); };
export function cat(x, y, s = 1, t = 0, face = 1, mad = 0) {   // a grey cat
  push(); translate(x, y); scale(s * face, s);
  stroke(spline([[-60, -20], [-100, -60], [-90, -110]]), 12, { line: '#6a6370' });
  shape(ell(0, -40, 70, 44, 20), { fill: '#8a8f98', lw: 5 });
  shape(ell(60, -90, 40, 36, 18), { fill: '#8a8f98', lw: 5, shade: () => { for (const d of [-1, 1]) shape([[60 + d * 30, -110], [60 + d * 34, -140], [60 + d * 10, -120]], { fill: '#8a8f98', lw: 4 }); fillOnly(ell(52, -94, 5, mad ? 2 : 6, 6), '#2a2430', { boil: 0 }); fillOnly(ell(74, -94, 5, mad ? 2 : 6, 6), '#2a2430', { boil: 0 }); } });
  pop(); }
export function gears(x, y, s = 1, t = 0, col = '#b8862a') {   // a cluster of bronze gears, turning
  push(); translate(x, y); scale(s);
  for (const [gx, gy, r, sp] of [[0, 0, 90, 1], [140, -40, 60, -1.5], [60, 120, 50, -1.8], [-120, 70, 44, 2]]) { push(); translate(gx, gy); rotate(t * sp * .6);
    const pts = []; const n = Math.round(r / 7); for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * TAU, rr_ = k % 2 ? r : r * .86; pts.push([Math.cos(a) * rr_, Math.sin(a) * rr_]); }
    shape(pts, { fill: col, lw: 4, boil: .1 }); fillOnly(ell(0, 0, r * .25, r * .25, 10), '#6e4a1a', { boil: 0 }); pop(); }
  pop(); }
export function computer(x, y, s = 1, t = 0, { frozen = 0, ok = 0 } = {}) {   // a plain laptop on the table
  push(); translate(x, y); scale(s);
  shape([[-150, 0], [150, 0], [130, -20], [-130, -20]], { fill: '#b8b0a0', lw: 5 });
  shape(rr(-120, -200, 240, 180, 10), { fill: '#3a3340', lw: 6, shade: () => { fillOnly(rr(-104, -186, 208, 152, 6), ok ? '#7ac0f0' : frozen ? '#2f4ab0' : '#7ac0f0', { boil: 0 });
    if (frozen && !ok) { text(':(', 0, -100, { font: '400 50px Bungee', fill: '#fff' }); } if (ok) { for (let k = 0; k < 3; k++) fillOnly(rr(-80, -160 + k * 36, 100 + 40 * (k % 2), 20, 6), '#fff6dc', { boil: 0 }); } } });
  pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); computer(570, 1196, .8, t, { frozen: ACT.bugOut || 1, ok: ACT.fixed }); if (ACT.homeMoth) moth(570 + 120 * Math.sin(t * 2.1), 1000 + 60 * Math.sin(t * 3.3), t, .9); }
// ———— the hook: 1947 — a logbook page; a moth taped on it; « premier vrai bug » ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a4250', { boil: 0 });
  push(); translate(540, 1080); rotate(-.04); scale(lerp(1, 1.06, u));
  shape(rr(-360, -420, 720, 840, 12), { fill: '#f4ecd8', lw: 7, shade: () => { for (let k = 0; k < 12; k++) stroke([[-330, -340 + k * 64], [330, -340 + k * 64]], 2, { line: '#b8c8e0' }); stroke([[-260, -420], [-260, 420]], 3, { line: '#e09090' }); } });
  for (let k = 0; k < 4; k++) stroke([[-220, -290 + k * 64], [-220 + 300 + 100 * hash(k), -290 + k * 64]], 4, { line: '#5a5a70' });
  if (u > .3) { push(); translate(20, 60); rotate(.2); fillOnly(rr(-130, -18, 260, 36, 4), 'rgba(255,250,220,.85)', { boil: 0 }); moth(0, 0, t, 1.6, 1); pop(); }
  if (u > .55) text('« PREMIER VRAI BUG »', 0, 260, { font: '400 48px Bungee', fill: '#c22f3a', outlineW: 0 });
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('1947 : UN PAPILLON', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('DANS L’ORDINATEUR !', 0, 100, { font: '400 62px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Greece, about 2 000 years ago — a white terrace by the sea; the bronze mechanism in a wooden case; a soldier in a helmet ————
export function antik(x, y, s = 1, t = 0) { push(); translate(x, y); scale(s); shape(rr(-150, -260, 300, 260, 10), { fill: '#a8703a', lw: 7 }); gears(-10, -140, .7, t); shape(ell(90, -210, 28, 28, 10), { fill: '#e8d8a0', lw: 4 }); pop(); }
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 }); fillOnly(rect(X0, 760, X1 - X0, 260), '#3f8ab8', { boil: 0 });
  for (const x of [-500, 300, 1800, 2400]) { shape(rr(x - 50, 200, 100, FLOOR - 240, 6), { fill: '#f4f1ea', lw: 6, shade: () => { for (let k = -1; k <= 1; k++) stroke([[x + k * 24, 220], [x + k * 24, FLOOR - 60]], 3, { line: '#d8d0c0' }); } }); shape(rr(x - 80, 170, 160, 40, 6), { fill: '#f4f1ea', lw: 6 }); }
  gnd('#e8dcc0');
  box(1150, FLOOR - 220, 420, 40, '#8a5a34', 6); for (const lx of [1170, 1530]) shape(rect(lx, FLOOR - 180, 20, 150), { fill: '#6e4426', lw: 5 });
  antik(1360, FLOOR - 220, .8, t);
  if (!VIEW.ins) { figure(WIT_X, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: '#f4f1ea', topS: '#d8d0c0', belt: '#c22f3a', skin: '#e0a878', hairC: '#2a1e14', face: -1, arms: ACT.mad ? -2.2 : -.3, sm: ACT.mad ? -.6 : .3 });   // the soldier
    if (ACT.helmet) helmet(WIT_X - 4, FLOOR - 30 - 700 * .8 + 30, .8); }
}
export function gearsIns(t, u) {   // insert: bronze gears turning; a Moon, a Sun on the dial; the moth darts between the teeth
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a3a1e', { boil: 0 });
  gears(520, 1000, 2.4, t);
  fillOnly(ell(250, 560, 60, 60, 20), '#ffe680', { boil: .2 }); fillOnly(ell(830, 560, 50, 50, 20), '#e8e8f0', { boil: .2 }); fillOnly(ell(850, 550, 44, 44, 20), '#5a3a1e', { boil: .2 });
  if (u > .4) moth(lerp(300, 760, ss(clamp((u - .4) / .5))), 900 + 80 * Math.sin(t * 5), t, 1.3);
  text('LA MACHINE D’ANTICYTHÈRE', 540, 400, { font: '400 50px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— w2: Rouen, 1642 — a tax office: panelled wall, papers piled high, a desk, the brass pascaline; young Pascal in a wig ————
export function pascaline(x, y, s = 1, t = 0) { push(); translate(x, y); scale(s); shape(rr(-200, -110, 400, 110, 10), { fill: '#c9a44a', lw: 6 }); for (let k = 0; k < 6; k++) { push(); translate(-160 + k * 64, -60); rotate(t * (k % 2 ? 1 : -1) * .5); shape(ell(0, 0, 26, 26, 12), { fill: '#e8c860', lw: 4 }); for (let j = 0; j < 6; j++) { rotate(TAU / 6); fillOnly(ell(16, 0, 4, 4, 6), '#7a5a1a', { boil: 0 }); } pop(); shape(rr(-176 + k * 64, -104, 32, 22, 4), { fill: '#fff6dc', lw: 3 }); } pop(); }
export function w2(t) {
  wall('#c8a878', '#b8986a', 220);
  for (let k = 0; k < 5; k++) shape(rr(-600 + k * 50, FLOOR - 140 - k * 60, 300, 60, 4), { fill: '#f4ecd8', lw: 4 });
  plank('#8a5a34', '#6e4426');
  box(1100, FLOOR - 240, 500, 40, '#6e4426', 6); for (const lx of [1120, 1580]) shape(rect(lx, FLOOR - 200, 20, 170), { fill: '#5a3a1e', lw: 5 });
  pascaline(1350, FLOOR - 240, .9, t);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'georgian', hat: null, wig: ACT.wig ? '#f4f1ea' : null, hairC: '#3a2a1e', top: '#2a2430', topS: '#1d1820', vest: '#f4f1ea', skin: '#f2c9a0', face: -1, arms: ACT.mad ? -2.2 : -.6, sm: ACT.mad ? -.6 : .4 });   // Pascal
}
// ———— w3: London, 1843 — a parlour: green wallpaper, Babbage's column of gears, a tea table with a teapot, a grey cat ————
export function w3(t) {
  wall('#5a8a6a', '#4f7a5e', 140);
  shape(rr(-500, 300, 400, 500, 10), { fill: '#f4ecd8', lw: 7, shade: () => { for (let k = 0; k < 7; k++) stroke([[-460, 360 + k * 60], [-140 - 80 * hash(k), 360 + k * 60]], 4, { line: '#5a5a70' }); } });   // Ada's notes pinned
  plank('#8a5a34', '#6e4426');
  push(); translate(300, FLOOR - 40); shape(rr(-120, -760, 240, 760, 8), { fill: '#6e4426', lw: 7 }); for (let k = 0; k < 6; k++) gears(0, -680 + k * 120, .38, t * (k % 2 ? 1 : -1), '#c9a44a'); pop();   // Babbage's engine
  box(1200, FLOOR - 220, 380, 40, '#8a5a34', 6); for (const lx of [1220, 1560]) shape(rect(lx, FLOOR - 180, 20, 150), { fill: '#6e4426', lw: 5 });
  push(); translate(1400, FLOOR - 220); shape(ell(0, -60, 70, 60, 20), { fill: '#f4f1ea', lw: 6, shade: () => stroke(arc(0, -60, 50, 30, .3, 2.8, 10), 4, { line: '#3f5bd6' }) }); stroke(spline([[60, -70], [110, -110], [120, -130]]), 8, { line: '#f4f1ea' }); shape(ell(0, -126, 16, 10, 8), { fill: '#f4f1ea', lw: 4 }); pop();
  if (ACT.cat && !VIEW.ins) cat(1750, FLOOR - 30, 1, t, -1, ACT.mad);
}
export function adaIns(t, u) {   // insert: Ada's notes — a table of numbers, then musical notes come out of the gears
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) text(String((r * 7 + c * 13) % 97), 250 + c * 190, 640 + r * 70, { font: '800 40px "Baloo 2"', fill: '#3a3340' });
  text('LE PREMIER PROGRAMME', 540, 420, { font: '400 56px Bungee', fill: '#2a2430', outlineW: 0 });
  text('ADA LOVELACE · 1843', 540, 510, { font: '400 36px Bungee', fill: '#3f5bd6', outlineW: 0 });
  if (u > .5) moth(lerp(900, 200, ss(clamp((u - .5) / .5))), 800 - 100 * Math.sin(u * 9), t, 1.2);
}
// ———— w4: USA, 1947 — the computer room: tall grey panels of relays, blinking lights; a desk with the logbook ————
export function w4(t) {
  wall('#d8d8d0', '#c8c8c0', 200); plank('#8a8f98', '#6a6f78');
  for (let k = 0; k < 6; k++) { const x = -500 + k * 420; shape(rr(x, 200, 360, FLOOR - 240, 10), { fill: '#8a8f98', lw: 7, shade: () => { for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) { const on = hash(k * 100 + r * 10 + c + Math.floor(t * 3)) > .6; fillOnly(rr(x + 24 + c * 54, 240 + r * 90, 36, 50, 4), on ? '#ffcf6a' : '#5a5f68', { boil: 0 }); } } }); }
  if (ACT.stuck && !VIEW.ins) moth(1340, 520, t, .9, 1);
  if (!VIEW.ins) figure(WIT_X + 300, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#f4f1ea', topS: '#d8d0c0', vest: '#3f5bd6', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: -1.2, sm: .6 });   // an engineer with tweezers
}
export function logIns(t, u) {   // insert: the logbook page — the tweezers bring the moth, tape, the note
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a4250', { boil: 0 });
  push(); translate(540, 1000); rotate(-.03);
  shape(rr(-380, -440, 760, 880, 12), { fill: '#f4ecd8', lw: 7, shade: () => { for (let k = 0; k < 13; k++) stroke([[-350, -360 + k * 64], [350, -360 + k * 64]], 2, { line: '#b8c8e0' }); } });
  const k = ss(clamp(u / .4)); moth(lerp(300, 0, k), lerp(-500, 0, k), t, 1.5, k >= 1);
  if (k >= 1) fillOnly(rr(-150, -20, 300, 40, 4), 'rgba(255,250,220,.8)', { boil: 0 });
  if (u > .55) text('« PREMIER VRAI BUG TROUVÉ »', 0, 200, { font: '400 40px Bungee', fill: '#c22f3a', outlineW: 0 });
  if (u > .55) text('9 SEPTEMBRE 1947', 0, 270, { font: '800 36px "Baloo 2"', fill: '#3a3340' });
  pop();
}
export function phoneIns(t, u) {   // insert: a phone in a pocket — a giant room of relays shrinks into it
  fillOnly(rect(-2000, -2000, 5000, 6000), '#7ac0f0', { boil: 0 });
  const k = ss(clamp(u / .5)); push(); translate(540, 1000); scale(lerp(2.2, .3, k)); for (let c = 0; c < 4; c++) shape(rr(-400 + c * 200, -300, 180, 600, 8), { fill: '#8a8f98', lw: 6 }); pop();
  if (k > .6) { shape(rr(390, 760, 300, 560, 40), { fill: '#2a2430', lw: 7, shade: () => fillOnly(rr(410, 790, 260, 480, 26), '#3fb6e8', { boil: 0 }) }); }
  text('AUJOURD’HUI', 540, 420, { font: '400 64px Bungee', fill: '#fff', outlineW: 12 });
  if (k > .6) text('DES MILLIONS DE FOIS PLUS RAPIDE', 540, 520, { font: '400 36px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { moth(0, 0, t, .8); }
