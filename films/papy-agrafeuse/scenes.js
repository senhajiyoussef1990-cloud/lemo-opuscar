// scenes.js — « L'histoire de l'agrafeuse » (formule DÉFI) : l'exposé de Malik s'envole, plus d'agrafes. Papy le met au défi
// d'attacher ses feuilles comme autrefois : le ruban rouge (Londres, XVIIe s.), l'épingle (Paris, XIXe s.), la presse à agrafes
// de George McGill (1879), les agrafes en barrettes (années 1920). À la maison : la petite plaque sous l'agrafeuse était tournée.
// Gag récurrent : la couverture de l'exposé (un dinosaure) prend chaque attache de plein fouet.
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
import { hand, PAL } from './chars.js';
export const WX = 1040;

// ———— the objects ————
// the cover of Malik's talk: « LES DINOSAURES », a green dino; marks: 1 the ribbon, 2 a pinhole in the eye, 3 a staple on the tail,
// 4 staples across the head, 5 (home) one neat staple in the corner
export function cover(x, y, s = 1, a = 0, marks = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  for (let k = 2; k >= 0; k--) shape(rr(-150 + k * 8, -200 + k * 8, 300, 400, 6), { fill: k ? '#f1ede4' : '#fbfaf6', lw: 6 });
  text('LES', 0, -160, { font: '400 30px Bungee', fill: '#2f6a4a', outlineW: 0 }); text('DINOSAURES', 0, -122, { font: '400 36px Bungee', fill: '#2f6a4a', outlineW: 0 });
  shape(spline([[-100, 120], [-60, 30], [0, 10], [50, -30], [60, -80], [110, -90], [120, -60], [80, -40], [70, 20], [60, 120], [20, 100], [-20, 120], [-40, 80]]), { fill: '#7acf5a', lw: 5 });
  shape(spline([[-100, 120], [-160, 90], [-150, 70], [-90, 90]]), { fill: '#7acf5a', lw: 5 });
  fillOnly(ell(98, -74, 8, 8, 8), '#2a2430', { boil: 0 });
  if (marks >= 1) { fillOnly(rect(-150, -14, 300, 26), 'rgba(194,47,58,.55)', { boil: .1 }); }
  if (marks >= 2) { fillOnly(ell(98, -74, 13, 13, 10), '#fbfaf6', { boil: 0 }); stroke(ell(98, -74, 13, 13, 10), 3); fillOnly(ell(98, -74, 3, 3, 6), '#2a2430'); }
  if (marks >= 3) staple(-130, 82, .8, .4);
  if (marks >= 4) for (let k = 0; k < 3; k++) staple(70 + k * 18, -100 + k * 26, .7, -.5 + k * .3);
  if (marks >= 5) staple(-118, -176, .8, -.78);
  pop();
}
export function staple(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); stroke([[-26, 0], [26, 0]], 6, { line: '#5a5f68' }); stroke([[-26, 0], [26, 0]], 3, { line: '#d8dce4' }); pop(); }
// loose pages
export function pages(x, y, s = 1, a = 0, n = 6, fly = 0, t = 0) {
  for (let k = 0; k < n; k++) { const f = clamp(fly * 1.4 - k * .08), px = x + f * (k % 2 ? 1 : -1) * (300 + 80 * k), py = y - f * (400 + 60 * k) + Math.sin(t * 3 + k) * 30 * f;
    push(); translate(px, py); rotate(a + f * (k - 2.5) * .7 + Math.sin(t * 4 + k) * .2 * f); scale(s); shape(rr(-150, -200, 300, 400, 6), { fill: '#fbfaf6', lw: 6 }); for (let j = 0; j < 8; j++) stroke([[-110, -140 + j * 40], [100 - hash(k + j) * 60, -140 + j * 40]], 4, { line: '#9aa0aa' }); pop(); }
}
export function pin(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); stroke([[-60, 0], [60, 0]], 4, { line: '#8a8f98' }); shape(ell(-64, 0, 10, 10, 10), { fill: '#e8452f', lw: 3 }); pop(); }
export function bow(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[0, 0], [-50, -30], [-60, 10], [0, 0], [50, -30], [60, 10]]), { fill: '#c22f3a', lw: 4 }); stroke([[0, 0], [-20, 50]], 8, { line: '#c22f3a' }); stroke([[0, 0], [24, 50]], 8, { line: '#c22f3a' }); pop(); }
// George McGill's staple press (1879): a cast-iron frame, a plunger with a round knob
export function press(x, y, s = 1, down = 0) { push(); translate(x, y); scale(s);
  shape(rr(-110, -30, 220, 30, 6), { fill: '#2a2430', lw: 5 }); shape(spline([[-90, -30], [-90, -230], [-40, -260], [60, -250], [60, -200], [-40, -210], [-40, -30]]), { fill: '#3a3340', lw: 5 });
  shape(rr(30, -220 + down * 50, 24, 140, 4), { fill: '#8a8f98', lw: 4 }); shape(ell(42, -230 + down * 50, 34, 20, 14), { fill: '#c22f3a', lw: 5 });
  fillOnly(rect(-80, -200, 10, 160), 'rgba(255,255,255,.12)', { boil: 0 }); pop(); }
// a 1920s stapler: a long black body, staples glued in a strip
export function stapler20(x, y, s = 1, down = 0, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-140, -24, 280, 24, 6), { fill: '#2a2430', lw: 5 }); push(); translate(-130, -24); rotate(-.18 + down * .14); shape(rr(0, -36, 270, 36, 12), { fill: '#3a3340', lw: 5, shade: () => fillOnly(rect(10, -34, 250, 8), 'rgba(255,255,255,.15)', { boil: 0 }) }); pop(); pop(); }
// Malik's stapler today: a blue plastic stapler; flip shows the little anvil plate underneath
export function stapler(x, y, s = 1, down = 0, a = 0) { push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-130, -20, 260, 20, 8), { fill: '#3f7aff', lw: 5 }); push(); translate(-120, -20); rotate(-.15 + down * .12); shape(rr(0, -30, 250, 30, 14), { fill: '#3f7aff', lw: 5, shade: () => fillOnly(rect(10, -28, 230, 8), 'rgba(255,255,255,.25)', { boil: 0 }) }); pop(); pop(); }
// a pile of pages tied with red ribbon
function bundle(x, y, s = 1) { push(); translate(x, y); scale(s); for (let k = 0; k < 4; k++) shape(rr(-90, -16 - k * 14, 180, 16, 3), { fill: ['#f1e3c2', '#e9d7a8'][k % 2], lw: 3 }); stroke([[-10, 0], [-10, -72]], 8, { line: '#c22f3a' }); stroke([[-90, -36], [90, -36]], 8, { line: '#c22f3a' }); pop(); }
const desk = (x, y, w, c = '#6e4426') => { box(x, y - 300, w, 40, c, 8); for (const lx of [x + 30, x + w - 30]) stroke([[lx, y - 260], [lx, y]], 16); };

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: a London clerk ties up a pile of documents with red ribbon ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#a8875a', { boil: 0 }); for (let x = -100; x < 1200; x += 180) stroke([[x, -100], [x, 1250]], 4, { line: '#8a6a44' });
  fillOnly(rect(-2000, 1250, 5000, 2000), '#5a361e', { boil: 0 }); stroke([[-100, 1250], [1200, 1250]], 6);
  for (let k = 0; k < 4; k++) bundle(780 + (k % 2) * 60, 1000 - k * 80, 1);
  push(); translate(540, 1150); scale(lerp(1, 1.06, u));
  figure(-200, 100, .9, t, { era: 'georgian', hat: null, wig: null, top: '#2a2430', topS: '#1d1820', hairC: '#5a3a24', skin: '#f2c9a0', face: 1, arms: -1.5, sm: .5 });
  pop();
  const k = ss(clamp(u / .7)); push(); translate(560, 1020); for (let j = 0; j < 4; j++) shape(rr(-110, -20 - j * 18, 220, 20, 3), { fill: '#fbfaf6', lw: 4 });
  stroke([[-110, -40], [-110 + 220 * k, -40]], 10, { line: '#c22f3a' }); if (k >= 1) bow(0, -50, .8); pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('ATTACHER SES PAPIERS…', 0, 0, { font: '400 58px Bungee', fill: '#fff', outlineW: 14 });
  text('AVEC UN RUBAN ?', 0, 100, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: London, the 1600s — a record office: dark panelling, shelves of bundles tied in red ribbon ————
export function w1(t) {
  wall('#7a5a3a', '#6a4a2c', 180); for (let y = 240; y < FLOOR - 300; y += 170) { box(-600, y + 130, 1600, 20, '#4a2e18', 4); for (let x = -560; x < 980; x += 200) bundle(x + 60, y + 128, .9); }
  plank('#5a361e', '#4a2c18');
  desk(1350, FLOOR - 40, 640, '#4a2e18'); for (let k = 0; k < 3; k++) bundle(1500 + k * 180, FLOOR - 340, .9);
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'georgian', hat: null, wig: null, top: '#2a2430', topS: '#1d1820', hairC: '#3a2416', skin: '#f2c9a0', face: -1, arms: -.6, sm: .4 });
}
export function tapeIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#4a2e18', { boil: 0 });
  for (let k = 0; k < 5; k++) bundle(540 + (k % 2 ? 90 : -90), 1300 - k * 110, 2.4);
  text('« RED TAPE »', 540, 440, { font: '400 80px Bungee', fill: '#ff6a6a', outlineW: 14 });
  if (u > .45) text('= TROP DE PAPERASSE !', 540, 1620, { font: '400 54px Bungee', fill: '#ffe24a', outlineW: 12 });
}

// ———— w2: Paris, the 19th century — an office: green walls, a clock, desks, a chair; pincushions ————
export function w2(t) {
  wall('#4a6a5a', '#3a5a4a', 200); shape(rect(X0, 900, X1 - X0, 440), { fill: '#3a5a4a', lw: 6 });
  plank('#8a5a34', '#6e4426');
  shape(ell(300, 400, 80, 80, 30), { fill: '#fff8e8', lw: 7 }); stroke([[300, 400], [300, 340]], 6); stroke([[300, 400], [340, 400]], 6);
  shape(rr(1300, 160, 620, 110, 10), { fill: '#e9b949', lw: 6, shade: () => text('BUREAU · PARIS', 1610, 215, { font: '400 40px Bungee', fill: '#2a2430' }) });
  if (!VIEW.ins) figure(2200, FLOOR - 30, .76, t, { era: 'victorian', hat: null, hairC: '#3a2416', top: '#2a2430', topS: '#1d1820', vest: '#8a3a3a', skin: '#c98e6a', face: -1, arms: -.4, sm: .4 });
}
// the chair (behind) and the desk (in front) Papy sits at
export function chair(x, y) { shape(rr(x - 80, y - 330, 20, 290, 4), { fill: '#6e4426', lw: 5 }); shape(rr(x - 80, y - 200, 170, 26, 6), { fill: '#8a5a34', lw: 5 }); for (const lx of [x - 70, x + 80]) stroke([[lx, y - 175], [lx, y]], 12); }
export function frontDesk(x, y, w = 560) { box(x, y - 330, w, 40, '#6e4426', 8); shape(rect(x + 20, y - 290, w - 40, 250), { fill: '#8a5a34', lw: 6 }); for (let k = 0; k < 2; k++) shape(rr(x + 60 + k * (w - 200), y - 250, 120, 70, 6), { fill: '#6e4426', lw: 4 }); }

// ———— w3: the United States, 1879 — an office: tall windows, a desk with McGill's staple press ————
export function w3(t, { down = 0 } = {}) {
  wall('#d8c8a0', '#c8b890', 200); for (const wx of [-500, 300]) { shape(rr(wx, 200, 460, 640, 8), { fill: '#bfe0f4', lw: 8 }); stroke([[wx + 230, 200], [wx + 230, 840]], 6); stroke([[wx, 520], [wx + 460, 520]], 6); }
  plank('#8a5a34', '#6e4426');
  shape(rr(1300, 160, 620, 110, 10), { fill: '#2a2430', lw: 6, shade: () => text('BUREAU · 1879', 1610, 215, { font: '400 40px Bungee', fill: '#e9b949' }) });
  desk(1350, FLOOR - 40, 640); press(1700, FLOOR - 340, .9, down);
  if (!VIEW.ins) figure(2200, FLOOR - 30, .78, t, { era: 'victorian', hat: null, hairC: '#3a2416', top: '#3a3340', topS: '#2a2430', vest: '#7a2a2a', skin: '#f2c9a0', face: -1, arms: -.5, sm: .4 });
}
// insert: a staple goes through the pages and its two legs fold under
export function pressIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8dcc0', { boil: 0 });
  const dn = ss(clamp(u / .35)), fold = ss(clamp((u - .35) / .25));
  for (let k = 0; k < 5; k++) shape(rr(140, 1000 + k * 22, 800, 22, 3), { fill: k % 2 ? '#f1ede4' : '#fbfaf6', lw: 4 });   // the pages, edge on
  shape(rr(100, 1112, 880, 40, 6), { fill: '#3a3340', lw: 6 });   // the anvil
  const y0 = lerp(700, 1000, dn), leg = 130;
  stroke([[440, y0], [640, y0]], 14, { line: '#8a8f98' });
  for (const sx of [440, 640]) { const d = sx < 540 ? 1 : -1, end = y0 + leg; const fy = Math.min(end, 1112);
    stroke([[sx, y0], [sx, fy]], 14, { line: '#8a8f98' }); if (end > 1112) stroke([[sx, 1112], [sx + d * (end - 1112) * fold, 1112 + (end - 1112) * (1 - fold)]], 14, { line: '#8a8f98' }); }
  shape(rr(400, y0 - 220, 280, 200, 10), { fill: '#3a3340', lw: 6 });   // the plunger
  text('ON APPUIE…', 540, 420, { font: '400 64px Bungee', fill: '#2a2430', outlineW: 0 });
  if (fold > .5) text('LES PATTES SE REPLIENT', 540, 560, { font: '400 50px Bungee', fill: '#c22f3a', outlineW: 0 });
}

// ———— w4: an office, the 1920s — panelled walls, a filing cabinet, a desk with a stapler and its strips ————
export function w4(t) {
  wall('#c8a878', '#b89868', 160); for (const wx of [-500, 300]) { shape(rr(wx, 260, 460, 500, 8), { fill: '#e8f0e0', lw: 8 }); stroke([[wx + 230, 260], [wx + 230, 760]], 6); }
  plank('#6e4426', '#5a361e');
  desk(1350, FLOOR - 40, 640, '#5a361e');
  box(2060, FLOOR - 540, 260, 500, '#5a4a3a', 10); for (let k = 0; k < 3; k++) shape(rr(2090, FLOOR - 510 + k * 160, 200, 130, 8), { fill: '#6e5a48', lw: 4 });
  if (!VIEW.ins) figure(-300, FLOOR - 30, .76, t, { era: 't_lady', skin: '#f2c9a0', face: 1, arms: -.3, sm: .4 });
}

// ———— home: close on the stapler — top view: the staple comes out with its legs folded OUTWARD ————
export function legsHands(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#b8874f', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[-100, 160 + k * 240], [1200, 140 + k * 240]], 3, { line: '#a0743e' });
  // the pages seen from below (flipped over): the staple's legs pointing out
  push(); translate(540, 1000); shape(rr(-300, -400, 600, 800, 8), { fill: '#fbfaf6', lw: 7 });
  const k = ss(clamp((u - .1) / .2));
  stroke([[-60, -260], [60, -260]], 12, { line: '#8a8f98' }); if (k > 0) { stroke([[-60, -260], [-60 - 110 * k, -260]], 12, { line: '#8a8f98' }); stroke([[60, -260], [60 + 110 * k, -260]], 12, { line: '#8a8f98' }); }
  if (k > .5) { stroke([[-170, -300], [-230, -260], [-170, -220]], 8, { line: '#e8452f' }); stroke([[170, -300], [230, -260], [170, -220]], 8, { line: '#e8452f' }); }
  pop();
  if (u > .55) { const f = ss(clamp((u - .55) / .2)); push(); translate(540, 740); rotate(f * .4); shape(rr(-300, 0, 600, 40, 6), { fill: '#fbfaf6', lw: 5 }); pop(); text('ÇA SE DÉTACHE !', 540, 560, { font: '400 60px Bungee', fill: '#e8452f', outlineW: 12 }); }
  else text('VERS L’EXTÉRIEUR…', 540, 560, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 });
}
// insert: the little anvil plate under the stapler: two grooves; turn it round
export function anvilIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8dcc0', { boil: 0 });
  const r = ss(clamp((u - .3) / .25));
  push(); translate(540, 900); rotate(r * Math.PI); shape(rr(-260, -120, 520, 240, 30), { fill: '#c0c4cc', lw: 8 });
  // inward grooves on one half (arrows pointing in), outward on the other
  for (const [sx, d] of [[-130, 1], [130, -1]]) { shape(rr(sx - 60, -30, 120, 60, 26), { fill: '#8a8f98', lw: 5 }); }
  stroke([[-180, 0], [-90, 0]], 7, { line: '#2fbf9b' }); stroke([[-110, -20], [-90, 0], [-110, 20]], 7, { line: '#2fbf9b' });
  stroke([[180, 0], [90, 0]], 7, { line: '#2fbf9b' }); stroke([[110, -20], [90, 0], [110, 20]], 7, { line: '#2fbf9b' });
  pop();
  text('LA PETITE PLAQUE', 540, 500, { font: '400 60px Bungee', fill: '#2a2430', outlineW: 0 });
  text(r < .5 ? 'VERS L’EXTÉRIEUR' : 'VERS L’INTÉRIEUR', 540, 1170, { font: '400 54px Bungee', fill: r < .5 ? '#e8452f' : '#2fbf9b', outlineW: 0 });
  if (r > 0 && r < 1) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; stroke(arc(540, 900, 330, 330, a, a + .4, 6), 6, { line: '#ff7a3c' }); }
}
export function titleProp(t) { stapler(0, 0, .5, (Math.sin(t * 8) + 1) / 2, t * 2); }
