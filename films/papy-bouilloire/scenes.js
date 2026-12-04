// scenes.js — « L'histoire de la bouilloire » (formule CLASSEMENT) : la bouilloire de Papy s'arrête toute seule ; Malik
// classe ses ancêtres de la pire à la meilleure : le chaudron sur le feu (Moyen Âge), une des premières bouilloires
// électriques (Chicago, 1891 : douze minutes !), la bouilloire à sifflet (années 1920), la bouilloire qui s'arrête toute
// seule (Angleterre, 1955). La « panne » : elle était vide. Gag récurrent : Papy n'arrive jamais à boire son thé.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, on: 0, tilt: 0, lid: 0, noCup: 0, smoke: 0, clock: 0, whistle: 0, mad: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
const C = Math.cos, Sn = Math.sin;
export const steam = (x, y, t, n = 3, a = 1, s = 1) => { for (let k = 0; k < n; k++) { const ph = (t * .9 + k / n) % 1; fillOnly(ell(x + 14 * Sn(t * 3 + k * 2) * s, y - ph * 220 * s, (18 + ph * 30) * s, (14 + ph * 22) * s, 10), `rgba(255,255,255,${a * .75 * (1 - ph)})`, { boil: .3 }); } };
export function cup(x, y, s = 1, { tea = 1, hot = 0, ice = 0, t = 0 } = {}) {
  push(); translate(x, y); scale(s);
  shape(ell(0, 6, 60, 12, 10), { fill: '#f4f1ea', lw: 4 });
  shape(spline([[-42, -60], [-38, -10], [-20, 4], [20, 4], [38, -10], [42, -60]]), { fill: '#f4f1ea', lw: 5 });
  stroke(arc(46, -36, 18, 16, -1.6, 1.6, 10), 6, {});
  if (tea) fillOnly(ell(0, -58, 38, 8, 8), '#a8602a', { boil: .2 });
  if (ice) shape(rr(-14, -76, 26, 24, 5), { fill: 'rgba(210,240,255,.9)', lw: 3 });
  pop(); if (hot) steam(x, y - 70 * s, t, 3, .8, s * .8);
}
export function cauldron(x, y, s = 1, t = 0, fire = 1) {   // three poles, a chain, a black pot over a wood fire
  push(); translate(x, y); scale(s);
  for (const d of [-1, 0, 1]) stroke([[d * 200, 0], [0, -560]], 10, { line: '#6e4426' });
  stroke([[0, -560], [0, -330]], 5, { line: '#3a3340' });
  if (fire) for (let k = 0; k < 5; k++) { const h = 90 + 50 * Sn(t * 9 + k * 2); shape(spline([[-100 + k * 50, -20], [-110 + k * 50 + 14 * Sn(t * 7 + k), -20 - h * .6], [-90 + k * 50, -20 - h], [-76 + k * 50, -20]]), { fill: k % 2 ? '#ffb43a' : '#ff7a3a', lw: 4 }); }
  for (const d of [-1, 1]) shape(rr(-110 + d * 20, -30, 220, 30, 14), { fill: '#6e4426', lw: 5 });
  shape(spline([[-130, -330], [-140, -230], [-90, -160], [90, -160], [140, -230], [130, -330]]), { fill: '#2a2430', lw: 6, shade: () => fillOnly(ell(-60, -280, 20, 40, 12), 'rgba(255,255,255,.12)', { boil: .2 }) });
  shape(ell(0, -330, 132, 22, 16), { fill: '#3a3340', lw: 5 });
  pop(); }
export function smoke(x, y, t, n = 5, a = .7, s = 1) { for (let k = 0; k < n; k++) { const ph = (t * .5 + k / n) % 1; fillOnly(ell(x + 60 * Sn(t + k * 1.7) * ph, y - ph * 500 * s, (40 + ph * 80) * s, (30 + ph * 60) * s, 14), `rgba(110,110,120,${a * (1 - ph)})`, { boil: .3 }); } }
export function kettle1891(x, y, s = 1, t = 0) {   // 1891: a copper pot on a separate heating box, a thick cord
  push(); translate(x, y); scale(s);
  shape(rr(-100, -90, 200, 90, 10), { fill: '#3a3340', lw: 5, shade: () => fillOnly(rect(-90, -50, 180, 10), '#e8452f', { boil: .1 }) });
  shape(spline([[-90, -90], [-100, -200], [-60, -260], [60, -260], [100, -200], [90, -90]]), { fill: '#c9733a', lw: 6, shade: () => fillOnly(ell(-50, -190, 16, 40, 10), 'rgba(255,255,255,.2)', { boil: .2 }) });
  shape([[90, -170], [170, -220], [160, -236], [88, -200]], { fill: '#c9733a', lw: 5 }); stroke(spline([[-60, -260], [0, -320], [60, -260]]), 10, { line: '#3a3340' });
  stroke(spline([[-100, -40], [-200, -20], [-260, -200]]), 8, { line: '#2a2430' });
  pop(); }
export function wallClock(x, y, s = 1, a = 0) { push(); translate(x, y); scale(s); shape(ell(0, 0, 90, 90, 30), { fill: '#fbf6e8', lw: 7 }); for (let k = 0; k < 12; k++) fillOnly(ell(C(k * TAU / 12) * 72, Sn(k * TAU / 12) * 72, 5, 5, 6), INK, { boil: 0 }); stroke([[0, 0], [C(a / 12 - Math.PI / 2) * 44, Sn(a / 12 - Math.PI / 2) * 44]], 8, {}); stroke([[0, 0], [C(a - Math.PI / 2) * 66, Sn(a - Math.PI / 2) * 66]], 5, {}); pop(); }
export function whistleKettle(x, y, s = 1, t = 0, wh = 0) {   // 1920s: an enamel kettle with a whistle on its spout
  push(); translate(x + (wh ? 4 * Sn(t * 70) : 0), y); scale(s);
  shape(spline([[-110, 0], [-120, -110], [-70, -170], [70, -170], [120, -110], [110, 0]]), { fill: '#3fb6a8', lw: 6, shade: () => fillOnly(ell(-60, -110, 18, 36, 10), 'rgba(255,255,255,.3)', { boil: .2 }) });
  shape([[100, -90], [190, -170], [200, -150], [110, -60]], { fill: '#3fb6a8', lw: 5 }); shape(rr(182, -196, 34, 30, 8), { fill: '#c8ccd4', lw: 4 });
  stroke(spline([[-70, -170], [0, -260], [70, -170]]), 12, { line: '#2a2430' });
  pop(); if (wh) { steam(x + 200 * s, y - 200 * s, t * 3, 4, 1, s); } }
export function gasStove(x, y, s = 1, flame = 1, t = 0) { push(); translate(x, y); scale(s); shape(rr(-200, -340, 400, 340, 14), { fill: '#f4f1ea', lw: 6, shade: () => { shape(rr(-150, -230, 300, 170, 10), { fill: '#3a3340', lw: 5 }); } }); shape(rr(-220, -360, 440, 30, 8), { fill: '#2a2430', lw: 5 }); if (flame) for (let k = 0; k < 5; k++) fillOnly(ell(-60 + k * 30, -372 - 4 * Sn(t * 20 + k), 8, 14, 6), '#3f7fe8', { boil: .2 }); pop(); }
export function kettle1955(x, y, s = 1, t = 0, on = 0) {   // 1955: a chrome jug kettle; a switch that clicks off by itself
  push(); translate(x, y); scale(s);
  shape(spline([[-90, 0], [-100, -220], [-70, -260], [80, -260], [100, -220], [90, 0]]), { fill: '#c8ccd4', lw: 6, shade: () => { fillOnly(rect(-70, -240, 30, 230), 'rgba(255,255,255,.45)', { boil: .1 }); } });
  shape([[90, -210], [170, -240], [160, -256], [86, -244]], { fill: '#c8ccd4', lw: 5 });
  stroke(spline([[-100, -220], [-170, -200], [-170, -60], [-100, -40]]), 16, { line: '#2a2430' });
  shape(rr(-176, -120, 30, 40, 6), { fill: on ? '#e8452f' : '#5a5a62', lw: 4 });
  pop(); }
export function jugKettle(x, y, s = 1, t = 0, { on = 0, tilt = 0, lid = 0 } = {}) {   // today: a white jug on its base, a blue light
  push(); translate(x, y); scale(s);
  shape(ell(0, 0, 100, 18, 10), { fill: '#3a3340', lw: 5 });
  push(); rotate(tilt);
  shape(spline([[-80, -10], [-90, -200], [-60, -240], [70, -240], [90, -200], [80, -10]]), { fill: '#f4f1ea', lw: 6, shade: () => fillOnly(rr(-70, -200, 22, 170, 10), on ? 'rgba(80,170,255,.9)' : 'rgba(120,130,150,.5)', { boil: .1 }) });
  shape([[80, -200], [150, -230], [140, -244], [76, -232]], { fill: '#f4f1ea', lw: 5 });
  stroke(spline([[-90, -200], [-150, -180], [-150, -60], [-90, -40]]), 16, { line: '#3a3340' });
  push(); translate(-10, -246); rotate(-lid * 1.2); shape(rr(-60, -12, 130, 20, 8), { fill: '#d8d0c0', lw: 4 }); pop();
  pop(); pop(); if (on) steam(x + 150 * s, y - 250 * s, t, 3, .8, s); }

// ———— home: the kitchen table, Papy's jug kettle, his empty cup ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); jugKettle(560, 1196, .55, t, { on: ACT.on, tilt: ACT.tilt, lid: ACT.lid }); if (!ACT.noCup) cup(690, 1196, .7, { tea: 0 }); }
// ———— the hook: Chicago, 1891 — the first electric kettle; a clock runs through twelve whole minutes ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e9d7b0', { boil: 0 }); fillOnly(rect(-2000, 1250, 5000, 3000), '#8a5a34', { boil: 0 });
  push(); translate(600, 1250); scale(1.6); kettle1891(0, 0, 1, t); pop();
  wallClock(290, 640, 1.2, u * 12 * TAU);
  if (u > .55) { push(); translate(720, 650); scale(back(clamp((u - .55) / .1), 2.4)); text('12 MINUTES !', 0, 0, { font: '400 54px Bungee', fill: '#e8452f', outlineW: 12 }); pop(); }
  push(); translate(540, 260); scale(.95 + .05 * Sn(t * 6));
  text('1891 : LA PREMIÈRE', 0, 0, { font: '400 62px Bungee', fill: '#fff', outlineW: 14 });
  text('BOUILLOIRE ÉLECTRIQUE', 0, 96, { font: '400 62px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}
const desk = (x = 1100, w = 500, c = '#6e4426') => { box(x, FLOOR - 200, w, 40, c, 6); for (const lx of [x + 20, x + w - 40]) shape(rect(lx, FLOOR - 160, 20, 130), { fill: '#5a3a1e', lw: 5 }); };
// ———— w1: the Middle Ages — a farm courtyard: a timber house, the tripod over the fire, the black pot; the cook ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#a8d0e8', { boil: 0 });
  shape(rect(-700, 100, 1500, FLOOR - 140), { fill: '#efe2c0', lw: 8, shade: () => { for (const [a, b] of [[[-700, 100], [800, FLOOR - 40]], [[800, 100], [-700, FLOOR - 40]]]) stroke([a, b], 18, { line: '#6e4426' }); for (let k = 0; k < 4; k++) stroke([[-700 + k * 500, 100], [-700 + k * 500, FLOOR - 40]], 18, { line: '#6e4426' }); } });
  shape([[-760, 110], [50, -300], [860, 110]], { fill: '#c9a44a', lw: 8 });
  gnd('#a8905a'); for (let k = 0; k < 20; k++) stroke([[-700 + k * 170, FLOOR + 10 + (k % 3) * 40], [-680 + k * 170, FLOOR - 10 + (k % 3) * 40]], 4, { line: '#6a8a3a' });
  cauldron(1400, FLOOR - 20, 1, t, 1); smoke(1400, FLOOR - 400, t, 5, ACT.smoke ? .8 : .45, ACT.smoke ? 1.3 : 1);
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'medieval', hat: 'coif', hatC: '#7a2a2a', top: '#5a7a4a', topS: '#4a6a3a', skin: '#f2c9a0', hairC: '#5a3a1e', beardC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the cook
}
// ———— w2: Chicago, 1891 — an electricity shop: bulbs on a wire, shelves, the counter with the new kettle, a big wall clock ————
export function w2(t) {
  wall('#d8c8a0', '#c8b890', 200);
  for (let k = 0; k < 7; k++) { const x = -400 + k * 300; stroke([[x, -200], [x, 200]], 4, { line: '#2a2430' }); shape(ell(x, 240, 36, 44, 14), { fill: '#ffe9a0', lw: 5 }); fillOnly(ell(x, 240, 80, 80, 20), 'rgba(255,240,160,.15)', { boil: 0 }); }
  for (let r = 0; r < 2; r++) { shape(rr(-600, 520 + r * 200, 900, 20, 4), { fill: '#6e4426', lw: 5 }); for (let j = 0; j < 5; j++) shape(rr(-560 + j * 170, 440 + r * 200, 90, 80, 8), { fill: ['#c9733a', '#c8ccd4', '#3a3340'][j % 3], lw: 4 }); }
  wallClock(1250, 420, 1, ACT.clock);
  plank('#6e4426', '#5a3a1e'); desk(1180, 520, '#5a3a1e');
  kettle1891(1450, FLOOR - 200, .8, t);
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', vest: '#c9a44a', skin: '#f2c9a0', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the electrician
}
// ———— w3: the 1920s — a kitchen: checkered floor, a gas stove, the whistling kettle; the neighbour ————
export function w3(t) {
  wall('#f4ecd0', null); fillOnly(rect(X0, FLOOR - 560, X1 - X0, 520), '#cfe8e0', { boil: 0 }); stroke([[X0, FLOOR - 560], [X1, FLOOR - 560]], 6, {});
  shape(rr(-500, 220, 500, 380, 8), { fill: '#bfe0f4', lw: 8 }); stroke([[-250, 220], [-250, 600]], 6, {});
  shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: '#f4f1ea', lw: 6 }); for (let r = 0; r < 8; r++) for (let c = 0; c < 30; c++) if ((r + c) % 2) fillOnly(rect(-800 + c * 120, FLOOR - 40 + r * 120, 120, 120), '#2a2430', { boil: 0 });
  gasStove(1420, FLOOR - 40, 1, 1, t); whistleKettle(1400, FLOOR - 400, .8, t, ACT.whistle);
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 't_lady', hat: null, top: '#c22f3a', topS: '#9a1f2a', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the neighbour
}
export function whistleIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#cfe8e0', { boil: 0 });
  const wh = u > .45 ? 1 : 0;
  push(); translate(540, 1300); scale(1.5); gasStove(0, 0, 1, 1, t); pop(); whistleKettle(520, 1300 - 360 * 1.5 + 6, 1.6, t, wh);
  if (wh) { push(); translate(760, 560); scale(back(clamp((u - .45) / .1), 2.4)); rotate(-.08); text('FIIIIIT !', 0, 0, { font: '400 80px Bungee', fill: '#fff', outlineW: 14 }); pop(); }
  text('LA BOUILLOIRE À SIFFLET', 540, 330, { font: '400 52px Bungee', fill: '#2a2430', outlineW: 0 });
}
// ———— w4: England, 1955 — a pastel kitchen: mint cupboards, a counter, the chrome kettle that switches itself off; the inventor ————
export function w4(t) {
  wall('#fde4e4', null); for (let k = 0; k < 6; k++) shape(rr(-600 + k * 260, 200, 230, 260, 14), { fill: '#a8e0c8', lw: 6 });
  shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: '#e9d7b0', lw: 6 }); for (let x = -800; x < X1; x += 160) stroke([[x, FLOOR - 40], [x - 30, 2400]], 3, { line: '#d4c09a' });
  box(1000, FLOOR - 240, 800, 60, '#f4f1ea', 8); shape(rect(1020, FLOOR - 180, 760, 140), { fill: '#a8e0c8', lw: 5 });
  kettle1955(1420, FLOOR - 240, .9, t, ACT.on); if (ACT.on) steam(1570, FLOOR - 470, t, 3, .8, 1);
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'fifties', hat: null, top: '#3a3340', topS: '#2a2430', shirt: '#f4f1ea', skin: '#f2c9a0', hairC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6, glasses: 1 });   // the inventor
}
// ———— the ranking: four kettles on steps, N°1 on top ————
export function rankIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#fff3d6', { boil: 0 });
  const steps = [[540, 950, 4, 'N°1', 1], [260, 1050, 3, 'N°2', 2], [820, 1100, 2, 'N°3', 3]];
  for (const [x, y, n, lab, i] of steps.slice(0, 3)) { shape(rr(x - 130, y, 260, 1260 - y, 8), { fill: ['#e9b949', '#c8ccd4', '#c9733a'][i - 1], lw: 6 }); text(lab, x, y + 60, { font: '400 46px Bungee', fill: '#fff', outlineW: 10 }); }
  const k = i => back(clamp((u - .1 * i) / .15), 2.2);
  push(); translate(540, 950); scale(k(0)); kettle1955(0, 0, .8, t, 0); pop();
  push(); translate(260, 1050); scale(k(1)); whistleKettle(0, 0, .6, t, 0); pop();
  push(); translate(820, 1100); scale(k(2)); kettle1891(0, 0, .6, t); pop();
  text('LE CLASSEMENT', 540, 330, { font: '400 64px Bungee', fill: '#2a2430', outlineW: 0 });
  if (u > .35) { push(); translate(540, 520); scale(back(clamp((u - .35) / .15), 2)); text('★★★★★', 0, 0, { font: '400 64px Bungee', fill: '#e9b949', outlineW: 10 }); pop(); }
}
export function titleProp(t) { cup(0, 80, .5, { tea: 1 }); }
