// scenes.js — « L'histoire du ruban adhésif » (formule TÉMOIN) : Malik a déchiré une page du livre de Papy. Trois témoins se
// passent le relais : le docteur Horace Day (1845, le sparadrap), Richard Drew (Minnesota 1925, le ruban de masquage des peintres),
// Vesta Stoudt (1943, le gros ruban gris imperméable). Un événement par époque (le malade emballé en momie, la peinture sur le
// visage de Papy, le seau d'eau) ; gag récurrent : la collection de bouts de ruban de Malik… et la bande blanche sur le front de Papy.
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
const ticks = (x0, y, len, n, h = 14, col = INK) => { for (let k = 0; k <= n; k++) stroke([[x0 + k * len / n, y], [x0 + k * len / n, y + (k % 5 ? h : h * 1.8)]], 2.5, { line: col }); };

// ———— the rulers ————
import { hand, PAL } from './chars.js';
export const WX = 1040;   // where the witness stands

// ———— the objects ————
export const TAPES = [['SPARADRAP', '#f4f1ea', '#d8d4cc'], ['PAPIER', '#e8d8a8', '#c8b888'], ['GRIS', '#9aa0aa', '#7a808a'], ['TRANSPARENT', 'rgba(220,240,255,.55)', 'rgba(160,190,220,.8)']];
export function tapeStrip(x, y, w, h, a = 0, k = 0) { const [, c, e] = TAPES[k]; push(); translate(x, y); rotate(a);
  shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 - 8, -h / 4], [w / 2, 0], [w / 2 - 8, h / 4], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2 + 8, h / 4], [-w / 2, 0], [-w / 2 + 8, -h / 4]], { fill: c, lw: 4, line: e });
  if (k === 0 || k === 2) for (let i = 0; i < w / 14; i++) stroke([[-w / 2 + i * 14, -h / 2 + 3], [-w / 2 + i * 14, h / 2 - 3]], 1.5, { line: e }); pop(); }
export function roll(x, y, s = 1, k = 0, a = 0) { const [, c, e] = TAPES[k]; push(); translate(x, y); rotate(a); scale(s); shape(ell(0, 0, 60, 60, 24), { fill: c, lw: 6 }); shape(ell(0, 0, 30, 30, 16), { fill: '#c9a46a', lw: 5 }); fillOnly(ell(0, 0, 20, 20, 12), '#fff6dc', { boil: 0 }); pop(); }
// a torn page of Papy's book (tear: 0..1 how open the rip is)
export function tornPage(x, y, s = 1, a = 0, tear = 1) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-150, -200, 300, 400, 6), { fill: '#f6efe0', lw: 6 }); for (let j = 0; j < 9; j++) stroke([[-110, -150 + j * 36], [110, -150 + j * 36]], 3, { line: 'rgba(90,70,50,.3)' });
  if (tear > 0) stroke([[-150, -40], [-80, -10], [-30, -50], [20, 0], [70, -30], [110, 10]], 6 + 4 * tear, { line: '#3a2a1e' }); pop(); }
// a 1920s two-tone car (cream body, red lower half once painted)
export function car(x, y, s = 1, red = 0) { push(); translate(x, y); scale(s);
  shape(spline([[-300, -60], [-290, -150], [-140, -170], [-90, -270], [120, -270], [170, -170], [300, -150], [310, -60]]), { fill: '#f1e3c2', lw: 7 });
  if (red > 0) fillOnly(rect(-300, -130, 610 * red, 70), '#c22f3a', { boil: .1 });
  stroke([[-300, -130], [310, -130]], 5); shape(rr(-70, -250, 170, 80, 8), { fill: '#bfe0f4', lw: 5 });
  for (const wx of [-180, 190]) { shape(ell(wx, -50, 62, 62, 24), { fill: '#2a2430', lw: 6 }); shape(ell(wx, -50, 26, 26, 12), { fill: '#c0c4cc', lw: 4 }); } pop(); }
// a green metal box for the factory, with its grey tape seal
export function crate(x, y, s = 1, tape = 0) { push(); translate(x, y); scale(s); shape(rr(-120, -140, 240, 140, 8), { fill: '#4a6a3a', lw: 6, shade: () => fillOnly(rect(-120, -140, 240, 20), 'rgba(255,255,255,.15)', { boil: 0 }) });
  shape(rr(-130, -150, 260, 30, 6), { fill: '#3a5a2a', lw: 5 }); if (tape) tapeStrip(0, -135, 260, 30, 0, 2); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: 1943, a factory — a woman seals a green box with a strip of grey tape ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8a9a8a', { boil: 0 }); for (let x = -100; x < 1200; x += 200) stroke([[x, -100], [x, 1250]], 4, { line: '#7a8a7a' });
  fillOnly(rect(-2000, 1250, 5000, 2000), '#5a5a5a', { boil: 0 }); stroke([[-100, 1250], [1200, 1250]], 6);
  push(); translate(540, 1150); scale(lerp(1, 1.06, u));
  figure(-200, 100, .9, t, { era: 'm_lady', hat: null, hair: 'bun', hairC: '#3a2416', top: '#3f5bd6', topS: '#2f4bb6', pants: '#2a3a6a', shoe: '#5a3a24', skin: '#f2c9a0', face: 1, arms: -1.5, sm: .6 });
  crate(180, 100, 1.4, 0);
  const k = ss(clamp(u / .6)); if (k > 0) tapeStrip(180 - 182 + 182 * k, -110, 364 * k, 42, 0, 2);
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('LE RUBAN GRIS…', 0, 0, { font: '400 70px Bungee', fill: '#fff', outlineW: 14 });
  text('INVENTÉ PAR UNE MAMAN ?', 0, 100, { font: '400 56px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: the United States, 1845 — a doctor's surgery: a cabinet of jars, an examination couch, a patient with a sore arm ————
export function w1(t, { mo = 0, arms = -.4, mummy = 0 } = {}) {
  wall('#e8e0c8', '#d8d0b8', 200); plank('#8a5a34', '#6e4426');
  box(-500, 200, 500, 700, '#6e4426', 10); for (let y = 260; y < 850; y += 150) { box(-480, y + 100, 460, 14, '#4a2e18', 3); for (let k = 0; k < 5; k++) shape(rr(-460 + k * 88, y + 20, 60, 80, 10), { fill: ['#7ac0f0', '#c98e6a', '#9ad08a'][k % 3], lw: 4 }); }
  shape(rr(1300, 160, 620, 110, 10), { fill: '#2a2430', lw: 6, shade: () => text('DOCTEUR · 1845', 1610, 215, { font: '400 40px Bungee', fill: '#e9b949' }) });
  box(1350, FLOOR - 260, 600, 50, '#e8e0d0', 10); for (const lx of [1380, 1920]) stroke([[lx, FLOOR - 210], [lx, FLOOR - 40]], 14);   // the couch
  if (!VIEW.ins) { figure(WX, FLOOR - 30, .78, t, { era: 'victorian', hat: null, top: '#2a2430', topS: '#1d1820', vest: '#f4f1ea', hairC: '#8a8070', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 });   // Dr Day
    patient(1650, FLOOR - 30, t, mummy); }
}
export function patient(x, y, t, mummy = 0) {
  figure(x, y, .74, t, { era: 'victorian', hat: null, top: '#7a5a3a', topS: '#5a4028', vest: '#c98e6a', hairC: '#3a2416', skin: '#c98e6a', face: -1, arms: -.2, sm: mummy > .5 ? -.6 : .2 });
  const n = Math.floor(mummy * 14); for (let k = 0; k < n; k++) { const yy = y - 30 - k * 46; stroke(arc(x, yy, 80 - (k > 10 ? (k - 10) * 12 : 0), 18, -.1, Math.PI + .1, 10), 26, { line: '#f4f1ea' }); stroke(arc(x, yy, 80 - (k > 10 ? (k - 10) * 12 : 0), 18, -.1, Math.PI + .1, 10), 2, { line: '#c8c4bc' }); }
  if (mummy >= 1) { fillOnly(ell(x - 24, y - 600, 8, 8, 8), '#2a2430'); fillOnly(ell(x + 10, y - 600, 8, 8, 8), '#2a2430'); }
}

// ———— w2: Minnesota, 1925 — a body shop: a two-tone car, spray guns, paint tins ————
export function w2(t, { mo = 0, arms = -.4, red = 0 } = {}) {
  wall('#b8b0a0', '#a8a090', 200); for (const wx of [-500, 200]) { shape(rr(wx, 200, 500, 420, 8), { fill: '#d8e8f0', lw: 7 }); for (let k = 1; k < 4; k++) stroke([[wx + k * 125, 200], [wx + k * 125, 620]], 4); }
  plank('#6a6a6a', '#5a5a5a');
  shape(rr(1300, 160, 620, 110, 10), { fill: '#c22f3a', lw: 6, shade: () => text('CARROSSERIE', 1610, 215, { font: '400 40px Bungee', fill: '#fff6dc' }) });
  for (let k = 0; k < 4; k++) shape(rr(-300 + k * 90, FLOOR - 140, 70, 100, 8), { fill: ['#c22f3a', '#2f6a8a', '#e9b949', '#2a2430'][k], lw: 5 });
  car(1620, FLOOR - 40, 1, red);
  if (!VIEW.ins) figure(WX, FLOOR - 30, .78, t, { era: 'lab', hat: null, top: '#3f5bd6', topS: '#2f4bb6', pants: '#3a3340', hairC: '#3a2416', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 });   // Richard Drew
}

// ———— w3: the United States, 1943 — a factory: girders, stacks of green boxes, a conveyor; Vesta Stoudt ————
export function w3(t, { mo = 0, arms = -.4 } = {}) {
  wall('#8a9a8a', '#7a8a7a', 200); for (let k = 0; k < 6; k++) stroke([[-800 + k * 600, 100], [-500 + k * 600, 400], [-200 + k * 600, 100]], 12, { line: '#5a6a5a' });
  plank('#5a5a5a', '#4a4a4a');
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) crate(-500 + k * 250 + r * 125, FLOOR - 40 - r * 160, 1, 1);
  shape(rr(1300, 160, 620, 110, 10), { fill: '#2a2430', lw: 6, shade: () => text('USINE · 1943', 1610, 215, { font: '400 40px Bungee', fill: '#e9b949' }) });
  box(1350, FLOOR - 300, 640, 40, '#6e6e6e', 8); for (const lx of [1380, 1960]) stroke([[lx, FLOOR - 260], [lx, FLOOR - 40]], 16);
  if (!VIEW.ins) figure(WX, FLOOR - 30, .76, t, { era: 'm_lady', hat: null, hair: 'bun', hairC: '#3a2416', top: '#3f5bd6', topS: '#2f4bb6', pants: '#2a3a6a', shoe: '#5a3a24', skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2 });   // Vesta Stoudt
}

// ———— home: the four pieces of tape Malik kept, seen from above; the page mended ————
export function tapesIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8874f', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#a0743e' });
  TAPES.forEach(([name], k) => { const d = clamp((u - k * .15) / .15); if (d <= 0) return; push(); translate(540, 520 + k * 270); scale(back(d, 1.6)); tapeStrip(0, 0, 520, 90, (hash(k) - .5) * .1, k); text(name, 0, 4, { font: '400 44px Bungee', fill: k === 2 ? '#fff' : '#2a2430', outlineW: k === 2 ? 8 : 0 }); pop(); });
}
export function repairTop(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8874f', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#a0743e' });
  tornPage(540, 900, 2.4, -.03, 1);
  const n = Math.floor(clamp(u / .7) * 4.99); for (let k = 0; k < n; k++) tapeStrip(260 + k * 180, 840 + (k % 2 ? -40 : 30), 200, 70, .4 * (k % 2 ? -1 : 1), k);
  if (n >= 4) text('RÉPARÉE !', 540, 1500, { font: '400 76px Bungee', fill: '#7affc8', outlineW: 12 });
}
export function titleProp(t) { roll(0, 0, .6, 2, t * 2); }
