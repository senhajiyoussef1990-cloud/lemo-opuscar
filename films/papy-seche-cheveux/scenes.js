// scenes.js — « L'histoire du sèche-cheveux » (formule PANNE) : le sèche-cheveux de Papy ne marche plus, et Malik a les cheveux trempés.
// À chaque époque, Malik comprend une pièce de l'appareil (l'air chaud, le ventilateur, la sécurité, la grille) ; le schéma se remplit.
// À la maison, il trouve la panne : la grille bouchée par la poussière. Un événement par époque (le casque relié au poêle, l'aspirateur
// qui souffle les trois cheveux de Papy, le sèche-cheveux de 1920 qui fume, le bonnet qui gonfle), un gag récurrent (Papy, chauve :
// « moi, je n'en ai pas besoin » ; les cheveux de Malik qui sèchent un peu plus à chaque époque).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0 };
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const tiles = (c, l, y0 = 700, y1 = FLOOR - 40) => { fillOnly(rect(X0, y0, X1 - X0, y1 - y0), c, { boil: 0 }); for (let x = -800; x < X1; x += 80) stroke([[x, y0], [x, y1]], 2, { line: l }); for (let y = y0; y < y1; y += 80) stroke([[X0, y], [X1, y]], 2, { line: l }); };
const plank = (c, l) => { ground(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const arrowsAlong = (P, t, col = '#ff7a3c', n = 5) => { for (let k = 0; k < n; k++) { const u = ((t * .6 + k / n) % 1), i = Math.min(P.length - 2, Math.floor(u * (P.length - 1))), f = u * (P.length - 1) - i, x = lerp(P[i][0], P[i + 1][0], f), y = lerp(P[i][1], P[i + 1][1], f); fillOnly(ell(x, y, 16, 16, 10), col, { boil: .3 }); } };

// ———— the dryers ————
export function dryer(x, y, s = 1, t = 0, { on = 0, dust = 0, a = 0 } = {}) {   // today's: teal, a nozzle, a round air intake grille at the back
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-40, 40], [10, 40], [30, 200], [0, 220], [-40, 210], [-30, 60]]), { fill: '#2fbf9b', lw: 6 });   // handle
  shape(spline([[-120, -60], [80, -70], [150, -50], [170, 0], [150, 50], [80, 60], [-120, 60], [-150, 0]]), { fill: '#2fbf9b', lw: 7, shade: () => fillOnly(rect(-120, -60, 280, 20), 'rgba(255,255,255,.25)', { boil: .2 }) });
  shape(rr(150, -40, 50, 80, 12), { fill: '#24997c', lw: 6 });
  shape(ell(-130, 0, 30, 56, 16), { fill: '#3a3340', lw: 5 }); for (let k = -2; k <= 2; k++) stroke([[-140, k * 18], [-118, k * 18]], 3, { line: '#8a8f98' });
  if (dust > 0) shape(spline([[-150, -50], [-120, -60], [-104, -20], [-110, 30], [-130, 56], [-160, 30]]), { fill: `rgba(150,140,130,${dust})`, lw: 3 });
  shape(rr(-10, 80, 20, 36, 6), { fill: on ? '#ffe24a' : '#8a8f98', lw: 3 });
  pop();
  if (on) for (let k = 0; k < 5; k++) { const u = ((t * 2.4 + k / 5) % 1); stroke([[x + (200 + 200 * u) * s * Math.cos(a), y + (-30 + k * 15) * s + (200 + 200 * u) * s * Math.sin(a)], [x + (250 + 200 * u) * s * Math.cos(a), y + (-30 + k * 15) * s + (250 + 200 * u) * s * Math.sin(a)]], 5, { line: `rgba(255,255,255,${.8 * (1 - u)})` }); }
}
export function hood(x, y, s = 1, t = 0, on = 1) {   // Godefroy's hood: a metal dome over a chair, a flexible pipe to the gas stove
  push(); translate(x, y); scale(s);
  shape(spline([[-170, 0], [-160, -120], [-80, -190], [80, -190], [160, -120], [170, 0], [0, -30]]), { fill: '#c0c4cc', lw: 7, shade: () => fillOnly(ell(-60, -130, 40, 30, 12), 'rgba(255,255,255,.4)', { boil: .2 }) });
  if (on) for (let k = 0; k < 4; k++) { const u = ((t * 1.2 + k / 4) % 1); stroke(spline([[-60 + k * 40, 20 + 80 * u], [-50 + k * 40, 40 + 80 * u], [-60 + k * 40, 60 + 80 * u]], false), 4, { line: `rgba(255,140,80,${.7 * (1 - u)})` }); }
  pop();
}
export function gasStove(x, y, s = 1, t = 0) { push(); translate(x, y); scale(s); box(-120, -360, 240, 340, '#3a3340', 14); shape(rr(-80, -280, 160, 110, 10), { fill: '#2a2430', lw: 5 }); for (let k = 0; k < 5; k++) fillOnly(ell(-50 + k * 25, -200 - 8 * Math.sin(t * 9 + k), 10, 18, 8), k % 2 ? '#5ec8ff' : '#3f7aff', { boil: .4 }); stroke([[0, -360], [0, -560]], 26, { line: '#2a2430' }); pop(); }
export function vacuum10(x, y, s = 1, t = 0, { blow = 0 } = {}) {   // a 1910 canister on wheels, its hose plugged into the exhaust
  push(); translate(x, y); scale(s);
  for (const k of [-70, 70]) shape(ell(k, -20, 28, 28, 14), { fill: '#2a2430', lw: 5 });
  box(-120, -260, 240, 230, '#7a2a2a', 30); shape(rr(-60, -300, 120, 50, 12), { fill: '#c9a46a', lw: 5 }); shape(ell(110, -150, 30, 30, 14), { fill: '#c9a46a', lw: 5 });
  pop();
}
export function hose(P, col = '#3a3340') { stroke(spline(P, false), 26); stroke(spline(P, false), 16, { line: col }); }
export function dryer20(x, y, s = 1, t = 0, { smoke = 0, a = 0 } = {}) {   // 1920: a heavy nickel-plated body, a wooden handle, a cloth cord
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-30, 30], [20, 30], [30, 190], [-20, 200], [-34, 50]]), { fill: '#8a5a34', lw: 6 });
  shape(spline([[-130, -70], [60, -70], [140, -40], [150, 0], [140, 40], [60, 60], [-130, 60], [-160, 0]]), { fill: '#c0c4cc', lw: 7, shade: () => fillOnly(rect(-130, -70, 270, 22), 'rgba(255,255,255,.4)', { boil: .2 }) });
  for (let k = 0; k < 4; k++) stroke([[-110 + k * 30, -50], [-110 + k * 30, 40]], 4, { line: '#8a8f98' });
  stroke(spline([[0, 200], [-40, 280], [-140, 300]], false), 6, { line: '#5a4232' });
  pop();
  if (smoke > 0) for (let k = 0; k < 5; k++) { const u = ((t * 1.3 + k / 5) % 1); fillOnly(ell(x + 30 * Math.sin(k * 2 + u * 4), y - 80 * s - u * 300 * s, (30 + 50 * u) * s, (24 + 40 * u) * s, 12), `rgba(110,110,120,${.6 * (1 - u) * smoke})`, { boil: .5 }); }
}
export function bonnetCase(x, y, s = 1, t = 0, on = 1) {   // 1950s: a little case with a motor, an air grille, a hose to the bonnet
  push(); translate(x, y); scale(s);
  box(-130, -180, 260, 170, '#ff9ab0', 20); shape(rr(-100, -150, 120, 110, 14), { fill: '#3a3340', lw: 4 }); for (let k = 0; k < 5; k++) stroke([[-90, -138 + k * 22], [10, -138 + k * 22]], 3, { line: '#c0c4cc' });
  shape(ell(70, -90, 26, 26, 14), { fill: '#f4f1ea', lw: 4 }); stroke([[70, -90], [70 + 16 * Math.cos(t * (on ? 9 : 0)), -90 + 16 * Math.sin(t * (on ? 9 : 0))]], 4);
  pop();
  if (on) for (let k = 0; k < 4; k++) { const u = ((t * 1.5 + k / 4) % 1); fillOnly(ell(x - 40 * s - 140 * s * (1 - u), y - 95 * s, 8, 8, 8), `rgba(255,255,255,${u})`, { boil: .2 }); }   // air sucked in
}
export function bonnet(x, y, s = 1, puff = 0) {   // the plastic bonnet on Malik's head: it puffs up
  const r = 130 + 70 * puff;
  push(); translate(x, y); scale(s);
  shape(spline([[-r, 40], [-r * 1.05, -80], [-r * .7, -r * 1.05], [0, -r * 1.25], [r * .7, -r * 1.05], [r * 1.05, -80], [r, 40], [0, 70]]), { fill: 'rgba(255,170,200,.78)', lw: 6, shade: () => fillOnly(ell(-r * .4, -r * .7, r * .2, r * .14, 12), 'rgba(255,255,255,.55)', { boil: .2 }) });
  pop();
}
export function hairs(x, y, s = 1, fly = 0, t = 0) {   // Papy's three hairs, flying away
  for (let k = 0; k < 3; k++) { const f = clamp(fly * 1.3 - k * .15), xx = x + (k - 1) * 22 + f * (220 + 80 * k), yy = y - f * (260 + 60 * k) + 20 * Math.sin(t * 6 + k);
    stroke(spline([[xx, yy], [xx + 10, yy - 18], [xx - 4, yy - 34], [xx + 8, yy - 50]], false), 5 * s, { line: '#f4f1ea' }); }
}
export function drops(x, y, wet, t) {   // water dripping from wet hair
  if (wet <= 0) return;
  for (let k = 0; k < Math.ceil(5 * wet); k++) { const u = ((t * 1.4 + hash(k) ) % 1), xx = x + (hash(k + 3) - .5) * 200; shape(spline([[xx, y + u * 220 - 14], [xx + 8, y + u * 220 + 4], [xx, y + u * 220 + 12], [xx - 8, y + u * 220 + 4]]), { fill: `rgba(120,200,255,${(1 - u) * .9})`, lw: 3 }); }
}

// ———— home: Papy's bathroom: tiles, the mirror, a towel, the dryer on the shelf ————
export function home(t, { glow = 0 } = {}) {
  wall('#e8f0f0'); tiles('#f6fbfb', '#cfe0e0', 500, FLOOR - 40);
  plank('#8aa0a8', '#6a8088');
  shape(rr(860, 360, 380, 460, 40), { fill: '#bfe0f4', lw: 8, shade: () => { stroke([[920, 420], [1000, 500]], 6, { line: 'rgba(255,255,255,.7)' }); stroke([[950, 470], [1020, 540]], 5, { line: 'rgba(255,255,255,.6)' }); } });   // mirror
  shape(rect(820, 860, 460, 24), { fill: '#f4f1ea', lw: 5 });   // shelf
  box(1350, FLOOR - 400, 360, 360, '#f4f1ea', 16); shape(ell(1530, FLOOR - 410, 150, 30, 20), { fill: '#e8f0f0', lw: 5 });   // sink
  stroke([[-200, 600], [80, 600]], 8); shape(rr(-170, 600, 200, 360, 10), { fill: '#ff9ab0', lw: 6 });   // towel
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}
// ———— the hook: 1910 — a lady drying her hair with the exhaust of her vacuum cleaner ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8c8a0', { boil: 0 });
  push(); translate(540, 1080); scale(lerp(1, 1.08, u));
  fillOnly(rect(-1000, 300, 2000, 900), '#a8744a', { boil: 0 }); stroke([[-1000, 300], [1000, 300]], 6);
  vacuum10(-260, 300, 1.2, t);
  hose([[-130, 120], [-60, 40], [40, 60], [100, -40], [150, -160]]);
  figure(300, 300, .9, t, { era: 'vlady', hat: null, hair: 'pony', hairC: '#7a3a1e', skin: '#f2c9a0', face: -1, arms: -1.6 });
  for (let k = 0; k < 5; k++) { const v = ((t * 2.2 + k / 5) % 1); stroke([[150 + 60 * v, -180 - 30 * v + k * 10], [190 + 60 * v, -200 - 30 * v + k * 10]], 6, { line: `rgba(255,255,255,${1 - v})` }); }
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('SE SÉCHER LES CHEVEUX', 0, 0, { font: '400 60px Bungee', fill: '#fff', outlineW: 14 });
  text('À L’ASPIRATEUR ?', 0, 96, { font: '400 76px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Paris 1890 — Godefroy's salon: mirrors, gilded frames, a gas stove, a pipe to a hood over the chair ————
export function w1(t, { on = 1 } = {}) {
  wall('#7a2a3a'); for (let x = -800; x < X1; x += 300) shape(rr(x, 300, 220, 420, 20), { fill: '#e9b949', lw: 6, shade: () => fillOnly(rr(x + 20, 320, 180, 380, 14), '#bfe0f4', { boil: 0 }) });
  shape(rect(X0, FLOOR - 140, X1 - X0, 100), { fill: '#5a1e2a', lw: 6 });
  ground('#e8d8b8'); for (let x = -800; x < X1; x += 120) for (let y = FLOOR; y < FLOOR + 900; y += 120) fillOnly(rect(x + ((y / 120) % 2) * 60, y, 60, 60), '#2a2430', { boil: 0 });   // checkerboard floor
  gasStove(1850, FLOOR - 20, 1, t);
  hose([[1800, FLOOR - 250], [1650, FLOOR - 120], [1400, FLOOR - 340], [1240, FLOOR - 640]], '#8a8f98');
  box(1120, FLOOR - 300, 240, 40, '#8a5a34', 10); box(1120, FLOOR - 560, 40, 300, '#8a5a34', 10); for (const lx of [1130, 1330]) stroke([[lx, FLOOR - 260], [lx, FLOOR - 40]], 10);   // the chair
  hood(1240, FLOOR - 640, .8, t, on);
  if (!VIEW.ins) figure(1520, FLOOR - 30, .76, t, { era: 'victorian', hat: null, top: '#f4f1ea', topS: '#d8d4cc', vest: '#2a2430', pants: '#2a2430', hairC: '#2a1810', skin: '#f2c9a0', face: -1, arms: -.8 });   // the hairdresser, Godefroy
}
export function heatPipe(t, u) {   // insert: the flame → the pipe → the hood, hot air flowing
  fillOnly(rect(-2000, -2000, 5000, 6000), '#5a1e2a', { boil: 0 });
  push(); translate(800, 1600); scale(1.6); gasStove(0, 0, 1, t); pop();
  const P = [[760, 1100], [600, 1250], [380, 1050], [300, 700]];
  hose(P, '#8a8f98'); arrowsAlong(P, t, '#ff7a3c', 6);
  push(); translate(300, 640); scale(1.6); hood(0, 0, 1, t, 1); pop();
  text('AIR CHAUD', 540, 300, { font: '400 72px Bungee', fill: '#ff9a3c', outlineW: 12 });
}

// ———— w2: around 1910 — an American parlour: patterned wallpaper, a piano, the vacuum cleaner on wheels ————
export function w2(t) {
  wall('#e8d0a0'); for (let x = -800; x < X1; x += 120) for (let y = -200; y < FLOOR - 60; y += 140) fillOnly(ell(x, y, 14, 22, 10), '#c98e4a', { boil: .1 });
  shape(rect(X0, FLOOR - 110, X1 - X0, 70), { fill: '#8a5a34', lw: 6 });
  plank('#8a5a34', '#6e4426'); fillOnly(ell(800, FLOOR + 140, 900, 140, 30), '#3f7f9a', { boil: .2 });
  box(1500, FLOOR - 560, 520, 520, '#3a2418', 14); shape(rect(1520, FLOOR - 360, 480, 50), { fill: '#f4f1ea', lw: 5 }); for (let k = 0; k < 12; k++) shape(rect(1530 + k * 40, FLOOR - 360, 18, 30), { fill: '#2a2430', lw: 2 });   // a piano
  shape(rr(1560, 300, 280, 360, 10), { fill: '#e9d7a8', lw: 6, shade: () => { text('SÈCHE', 1700, 400, { font: '400 44px Bungee', fill: '#7a2a2a' }); text('VOS CHEVEUX !', 1700, 460, { font: '400 30px Bungee', fill: '#7a2a2a' }); } });   // an advert on the wall
  vacuum10(1250, FLOOR - 20, 1, t);
}
export function advert(t, u) {   // insert: the advert — a smiling lady, the hose, "DRY YOUR HAIR" in French
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a2418', { boil: 0 });
  shape(rr(110, 260, 860, 1340, 20), { fill: '#f1e3c2', lw: 9, shade: () => { for (let k = 0; k < 4; k++) stroke(rect(130 + k * 6, 280 + k * 6, 820 - k * 12, 1300 - k * 12), 2, { line: 'rgba(120,60,40,.4)' }); } });
  text('NOUVEAU !', 540, 380, { font: '400 70px Bungee', fill: '#c22f3a', outlineW: 0 });
  const v_ = VIEW.ins; VIEW.ins = false;
  push(); translate(540, 1240); scale(1.1); vacuum10(-240, 120, .9, t); hose([[-140, -40], [-60, -120], [40, -100], [110, -240]], '#3a3340'); figure(200, 140, .75, t, { era: 'vlady', hat: null, hair: 'pony', hairC: '#7a3a1e', skin: '#f2c9a0', face: -1, arms: -1.5, sm: .9 }); pop(); VIEW.ins = v_;
  text('IL NETTOIE…', 540, 520, { font: '400 52px Bungee', fill: '#2a2430', outlineW: 0 });
  if (u > .35) text('ET IL SÈCHE VOS CHEVEUX !', 540, 620, { font: '400 44px Bungee', fill: '#c22f3a', outlineW: 0 });
}

// ———— w3: 1920 — a bathroom with black-and-white tiles, a pedestal sink, the first hand-held dryer ————
export function w3(t) {
  wall('#f4f1ea'); tiles('#fbfaf6', '#c8c4bc', 600, FLOOR - 40); for (let x = -800; x < X1; x += 160) fillOnly(rect(x, 560, 80, 40), '#2a2430', { boil: 0 });
  ground('#2a2430'); for (let x = -800; x < X1; x += 120) for (let y = FLOOR; y < FLOOR + 900; y += 120) fillOnly(rect(x + ((y / 120) % 2) * 60, y, 60, 60), '#f4f1ea', { boil: 0 });
  shape(ell(1350, 560, 180, 220, 24), { fill: '#bfe0f4', lw: 8 });   // an oval mirror
  shape(rr(1300, FLOOR - 400, 100, 360, 20), { fill: '#fbfaf6', lw: 6 }); shape(ell(1350, FLOOR - 420, 170, 50, 20), { fill: '#fbfaf6', lw: 6 });   // pedestal sink
  stroke(spline([[1900, 300], [1880, 600], [1820, FLOOR - 200]], false), 6, { line: '#5a4232' }); shape(rr(1860, 260, 60, 60, 8), { fill: '#e9d7a8', lw: 4 });   // a cord from the wall socket
}
export function cutaway(t, u) {   // insert: the 1920 dryer opened — the motor, the fan, the hot coil; arrows of air
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2430', { boil: 0 });
  push(); translate(540, 1000); scale(3.2);
  shape(spline([[-130, -70], [60, -70], [140, -40], [150, 0], [140, 40], [60, 60], [-130, 60], [-160, 0]]), { fill: '#c0c4cc', lw: 3 });
  fillOnly(spline([[-120, -60], [60, -60], [130, -34], [140, 0], [130, 34], [60, 50], [-120, 50], [-150, 0]]), '#3a3340', { boil: 0 });
  shape(rr(-130, -30, 50, 60, 6), { fill: '#c98e4a', lw: 2.5 });   // motor
  push(); translate(-60, 0); rotate(t * 14); for (let k = 0; k < 4; k++) { rotate(TAU / 4); shape([[0, 0], [8, -36], [-8, -36]], { fill: '#f4f1ea', lw: 2 }); } pop();   // fan
  const hot = clamp(u * 1.4); stroke(spline([[-10, -30], [10, 30], [30, -30], [50, 30], [70, -30], [90, 30]], false), 4, { line: `rgb(${lerp(140, 255, hot)},${lerp(140, 80, hot)},${lerp(150, 40, hot)})` });   // the heating coil
  pop();
  for (let k = 0; k < 5; k++) { const a = ((t * 1.2 + k / 5) % 1); fillOnly(ell(140 + 860 * a, 1000 + 60 * Math.sin(k * 2), 14, 10, 8), a > .5 ? '#ff7a3c' : '#ffffff', { boil: .2 }); }
  text('MOTEUR', 160, 760, { font: '400 40px Bungee', fill: '#c98e4a', outlineW: 8 }); text('VENTILATEUR', 380, 1240, { font: '400 40px Bungee', fill: '#fff', outlineW: 8 }); text('FIL QUI CHAUFFE', 760, 760, { font: '400 40px Bungee', fill: '#ff7a3c', outlineW: 8 });
}

// ———— w4: the 1950s — a pink bedroom, a dressing table, the bonnet dryer case on a stool ————
export function w4(t, { on = 0 } = {}) {
  wall('#ffd8e0'); for (let x = -800; x < X1; x += 100) stroke([[x, -200], [x, FLOOR - 40]], 10, { line: '#ffc8d4' });
  shape(rect(X0, FLOOR - 110, X1 - X0, 70), { fill: '#f4f1ea', lw: 6 });
  ground('#c9e8e0'); fillOnly(ell(800, FLOOR + 140, 800, 140, 30), '#fff6dc', { boil: .2 });
  box(1500, FLOOR - 380, 460, 340, '#f4f1ea', 16); shape(ell(1730, FLOOR - 640, 160, 200, 24), { fill: '#bfe0f4', lw: 7 }); for (let k = 0; k < 3; k++) shape(rr(1560 + k * 60, FLOOR - 450, 36, 70, 8), { fill: ['#ff7a9a', '#7affc8', '#ffe24a'][k], lw: 4 });   // dressing table
  box(1080, FLOOR - 260, 200, 220, '#8a5a34', 14);   // the stool
  bonnetCase(1180, FLOOR - 260, 1, t, on);
}

// ———— today, the fault: the grille seen close, full of dust; then clean ————
export function grille(t, u, clean = 0) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8f0f0', { boil: 0 });
  push(); translate(540, 1050); shape(ell(0, 0, 340, 340, 40), { fill: '#3a3340', lw: 10 }); for (let k = -6; k <= 6; k++) stroke([[-Math.sqrt(Math.max(0, 300 * 300 - (k * 46) ** 2)), k * 46], [Math.sqrt(Math.max(0, 300 * 300 - (k * 46) ** 2)), k * 46]], 12, { line: '#8a8f98' });
  const d = 1 - clean; if (d > 0) for (let k = 0; k < 14; k++) { const a = hash(k) * TAU, r = 260 * Math.sqrt(hash(k + 5)); fillOnly(ell(Math.cos(a) * r, Math.sin(a) * r, 70 + 40 * hash(k + 9), 50 + 30 * hash(k + 2), 14), `rgba(160,150,140,${.85 * d})`, { boil: .4 }); }
  pop();
  text(clean ? 'GRILLE PROPRE !' : 'GRILLE BOUCHÉE', 540, 560, { font: '400 64px Bungee', fill: clean ? '#2fbf9b' : '#c22f3a', outlineW: 12 });
}
export function titleProp(t) { dryer(0, 0, .3, t, { on: 1 }); }
