// scenes.js — « L'histoire du stylo » (formule COURSE-POURSUITE) : le stylo préféré de Malik tombe dans le livre et file d'époque en époque.
// Malik le voit, le poursuit, le rate de peu (le scriptorium, le bureau de Waterman, la rédaction de Bíró, l'usine de 1950), le rattrape à la fin.
// Un événement par époque (la tache sur le manuscrit, le contrat taché, le stylo qui roule dans la presse, la montagne de stylos),
// un gag récurrent (le visage de Malik se couvre de taches d'encre, une de plus à chaque époque ; le compteur « RATÉ »).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground, home as livingRoom } from './worlds.js';
import { book } from './chars.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0 };
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };

// ———— the pens ————
export function pen(x, y, s = 1, a = 0) {   // Malik's favourite: a blue click pen with a yellow star sticker
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-110, -16, 190, 32, 14), { fill: '#3157d6', lw: 6, shade: () => fillOnly(rect(-104, -14, 180, 8), 'rgba(255,255,255,.3)', { boil: .1 }) });
  shape([[80, -14], [120, -4], [128, 0], [120, 4], [80, 14]], { fill: '#c0c4cc', lw: 5 });
  shape(rr(-136, -9, 30, 18, 6), { fill: '#e8452f', lw: 5 });
  stroke([[-90, -22], [-20, -22]], 7, { line: '#c0c4cc' });
  shape([[-50, -12], [-44, -2], [-34, 0], [-42, 6], [-40, 16], [-50, 10], [-60, 16], [-58, 6], [-66, 0], [-56, -2]], { fill: '#ffe24a', lw: 3 });
  pop();
}
export function flyingPen(x, y, s, a, t, trail = 1) {   // in flight: a little ink doodle trails behind it
  if (trail > 0) for (let k = 1; k < 9; k++) { const d = k * 26 * s; fillOnly(ell(x - Math.cos(a) * d + Math.sin(t * 20 + k) * 8, y - Math.sin(a) * d + Math.cos(t * 17 + k) * 8, 9 * s * (1 - k / 10), 9 * s * (1 - k / 10), 8), `rgba(49,87,214,${.7 * trail * (1 - k / 9)})`, { boil: .2 }); }
  for (let k = 0; k < 3; k++) { const u = ((t * 3 + k / 3) % 1); stroke([[x - Math.cos(a) * (150 + 60 * u) * s, y - Math.sin(a) * (150 + 60 * u) * s + (k - 1) * 22 * s], [x - Math.cos(a) * (190 + 60 * u) * s, y - Math.sin(a) * (190 + 60 * u) * s + (k - 1) * 22 * s]], 5, { line: `rgba(255,255,255,${.8 * (1 - u)})` }); }
  pen(x, y, s, a);
}
export function quill(x, y, s = 1, a = 0) {   // a goose quill: a white feather, a cut nib
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-200, 0], [-150, -40], [-40, -46], [40, -20], [70, -4], [40, 6], [-60, 22], [-170, 20]]), { fill: '#fbfaf6', lw: 5, shade: () => { for (let k = 0; k < 7; k++) stroke([[-170 + k * 30, -30], [-150 + k * 30, 0]], 2, { line: '#c8c4bc' }); } });
  stroke([[-200, 4], [120, 2]], 5, { line: '#e9d7a8' });
  shape([[110, -4], [150, 0], [110, 6]], { fill: '#2a2430', lw: 3 });
  pop();
}
export function inkpot(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-50, 0], [-56, -50], [-30, -70], [30, -70], [56, -50], [50, 0]]), { fill: '#2a2430', lw: 6, shade: () => fillOnly(ell(-22, -46, 10, 14, 8), 'rgba(255,255,255,.3)', { boil: .1 }) }); shape(rr(-24, -92, 48, 26, 6), { fill: '#3a3340', lw: 5 }); pop(); }
export function canif(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape(rr(-110, -16, 120, 32, 12), { fill: '#8a5a34', lw: 5 }); shape([[10, -12], [130, -4], [140, 6], [10, 12]], { fill: '#d8dce4', lw: 5 }); pop(); }
export function fountain(x, y, s = 1, a = 0) {   // Waterman's: black hard rubber, a gold nib
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-130, -18, 190, 36, 16), { fill: '#2a2430', lw: 6, shade: () => fillOnly(rect(-120, -14, 170, 8), 'rgba(255,255,255,.25)', { boil: .1 }) });
  shape(rr(-40, -20, 14, 40, 4), { fill: '#e9b949', lw: 3 });
  shape([[60, -14], [130, -2], [140, 0], [130, 2], [60, 14]], { fill: '#e9b949', lw: 5 }); stroke([[80, 0], [134, 0]], 2);
  pop();
}
export function bicPen(x, y, s = 1, a = 0, cap = '#3157d6') {   // 1950: clear hexagonal barrel, the ink tube inside, a blue cap
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-120, -15, 200, 30, 6), { fill: 'rgba(230,240,250,.85)', lw: 5 }); stroke([[-110, 0], [70, 0]], 6, { line: cap });
  shape(rr(-150, -12, 44, 24, 8), { fill: cap, lw: 4 });
  shape([[80, -10], [114, -2], [118, 0], [114, 2], [80, 10]], { fill: '#e9d7a8', lw: 4 });
  pop();
}
export function blot(x, y, r, seed = 0, col = '#1f2a6a') {   // an ink splotch: a round body and droplets
  const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr_ = r * (.75 + .5 * hash(seed + i)); P.push([x + Math.cos(a) * rr_, y + Math.sin(a) * rr_ * .85]); }
  shape(spline(P), { fill: col, lw: Math.max(2, r * .08) });
  for (let i = 0; i < 4; i++) { const a = hash(seed + 30 + i) * TAU, d = r * (1.4 + .5 * hash(seed + 40 + i)); fillOnly(ell(x + Math.cos(a) * d, y + Math.sin(a) * d * .85, r * .16, r * .16, 8), col, { boil: .1 }); }
}
// ink stains on Malik's face (drawn in his head's frame by malik's faceProp hook): one more at each era
export const inkFace = n => (x, y) => { const S = [[-58, 40, 16], [62, 34, 14], [-8, -38, 12], [30, 66, 11], [4, 50, 20]]; for (let i = 0; i < Math.min(n, S.length); i++) blot(S[i][0], S[i][1], S[i][2], i * 7, '#24307a'); };

// ———— home: Papy's living room; Malik's homework on the low table ————
export function home(t, { glow = 0 } = {}) {
  livingRoom(t, { glow });
  shape([[470, 1196], [600, 1186], [610, 1198], [480, 1206]], { fill: '#fbfaf6', lw: 4 }); for (let k = 0; k < 3; k++) stroke([[490 + k * 6, 1194 + k * 3], [590, 1190 + k * 3]], 2, { line: '#7ac0f0' });
}
// ———— the hook: Budapest 1938 — a journalist covered in ink, his fountain pen leaking all over the page ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8c8a8', { boil: 0 });
  push(); translate(540, 1100); scale(lerp(1, 1.08, u));
  fillOnly(rect(-1000, 280, 2000, 900), '#6e4426', { boil: 0 }); stroke([[-1000, 280], [1000, 280]], 6);
  figure(100, 290, .92, t, { era: 'thirties', hat: null, top: '#f4f1ea', topS: '#d8d4cc', hairC: '#2a1810', skin: '#f2c9a0', face: -1, arms: -.9, sm: -.6, mo: .5,
    hold: (hx, hy) => { push(); translate(hx, hy); rotate(.9); fountain(0, 0, .5, 0); pop(); } });
  for (const [bx, by, r] of [[40, -400, 22], [140, -340, 16], [80, -180, 28], [150, -130, 20]]) blot(bx, by, r, bx);
  box(-460, 100, 920, 180, '#8a5a34', 10);
  shape([[-300, 96], [120, 86], [140, 116], [-280, 126]], { fill: '#fbfaf6', lw: 5 });
  for (let k = 0; k < 4; k++) stroke([[-260, 98 + k * 6], [100, 92 + k * 6]], 2, { line: '#8a8f98' });
  blot(-60, 104, 60, 3); blot(80, 96, 34, 9);
  for (let k = 0; k < 4; k++) { const v = ((t * 1.6 + k / 4) % 1); fillOnly(ell(-60 + k * 20, 110 + v * 170, 10, 14, 8), '#1f2a6a', { boil: .1 }); }
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('INVENTÉ PAR', 0, 0, { font: '400 64px Bungee', fill: '#fff', outlineW: 14 });
  text('UN JOURNALISTE ?', 0, 96, { font: '400 72px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: the Middle Ages — a scriptorium: stone, an arched window of light, slanted desks, a monk copying ————
export function w1(t, { blotK = 0 } = {}) {
  wall('#5a4a5a'); for (let y = -400; y < FLOOR - 40; y += 90) for (let x = -800 + ((y / 90) % 2) * 80; x < X1; x += 160) stroke(rr(x, y, 150, 82, 10), 3, { line: '#4a3a4a' });
  shape([[300, 840], [300, 360], ...arc(380, 360, 80, 120, Math.PI, TAU, 16).slice(1, -1), [460, 360], [460, 840]], { fill: '#ffe8a8', lw: 8 }); stroke([[380, 240], [380, 840]], 6); fillOnly(spline([[300, 840], [460, 840], [700, 1400], [160, 1400]]), 'rgba(255,232,168,.18)', { boil: 0 });
  gnd('#7a6a5a'); for (let x = -800; x < X1; x += 200) stroke([[x, FLOOR - 40], [x - 60, 2400]], 4, { line: '#6a5a4a' });
  box(1580, 300, 560, 40, '#6e4426', 8); for (let k = 0; k < 8; k++) shape(rr(1600 + k * 64, 180, 52, 120, 6), { fill: ['#7a2a2a', '#2f5a4a', '#8a5a34', '#3a3a6a'][k % 4], lw: 4 });   // a shelf of books
  // the monk's slanted desk
  for (const lx of [1420, 1620]) stroke([[lx, FLOOR - 340], [lx, FLOOR - 40]], 12);
  shape([[1360, FLOOR - 380], [1680, FLOOR - 460], [1690, FLOOR - 430], [1370, FLOOR - 350]], { fill: '#8a5a34', lw: 6 });
  shape([[1400, FLOOR - 392], [1640, FLOOR - 450], [1644, FLOOR - 430], [1404, FLOOR - 372]], { fill: '#f1e3c2', lw: 4 });
  inkpot(1640, FLOOR - 470, .6);
  if (!VIEW.ins) figure(1760, FLOOR - 30, .8, t, { era: 'monk', face: -1, arms: -1.1, skin: '#f2c9a0', mo: blotK > 0 ? .9 : 0, mw: blotK > 0 ? 1.4 : 1, sm: blotK > 0 ? -.8 : .2 });
  // Malik's copy desk (left, in front of the window)
  box(900, FLOOR - 200, 340, 30, '#8a5a34', 8); for (const lx of [930, 1210]) stroke([[lx, FLOOR - 170], [lx, FLOOR - 40]], 12);
  shape([[990, FLOOR - 206], [1220, FLOOR - 212], [1224, FLOOR - 200], [994, FLOOR - 196]], { fill: '#f1e3c2', lw: 4 });
  inkpot(950, FLOOR - 200, .5);
  if (blotK > 0) blot(1040, FLOOR - 205, 30 * blotK, 5);
  for (let k = 0; k < 2; k++) { const fl = 1 + .12 * Math.sin(t * 13 + k); shape(rr(1000 + k * 700 - 14, FLOOR - 400 - k * 120, 28, 70, 6), { fill: '#f4f1ea', lw: 4 }); fillOnly(ell(1000 + k * 700, FLOOR - 418 - k * 120, 10 * fl, 18 * fl, 10), '#ffb02e', { boil: .4 }); }   // candles
}
export function quillIns(t, u) {   // insert: dip, write, and trim with the penknife
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a2c3a', { boil: 0 });
  shape([[80, 1500], [1000, 1460], [1020, 1640], [60, 1680]], { fill: '#f1e3c2', lw: 8 });
  for (let k = 0; k < 3; k++) stroke(spline([[160, 1540 + k * 40], [260, 1520 + k * 40], [380, 1546 + k * 40], [500, 1526 + k * 40]], false), 6, { line: '#2a2430' });
  push(); translate(780, 1360); scale(2.2); inkpot(0, 0, 1); pop();
  const dip = Math.sin(clamp(u / .5) * Math.PI);
  quill(700 - 40 * dip, 880 + 260 * dip, 2.4, 1.2);
  if (u > .5) { const k = clamp((u - .5) / .4); canif(430 + 120 * Math.sin(k * 12), 1040, 2.2, -.3); for (let i = 0; i < 4; i++) fillOnly(ell(520 + i * 40 - 60 * k, 1100 + i * 20, 12, 6, 6), '#e9d7a8', { boil: .2 }); }
  text('PLUME D’OIE', 300, 560, { font: '400 60px Bungee', fill: '#fff', outlineW: 12 });
  if (u > .45) text('CANIF', 300, 1280, { font: '400 60px Bungee', fill: '#ffe24a', outlineW: 12 });
}

// ———— w2: New York 1884 — an insurance office: green walls, a big desk, a window on the street ————
export function w2(t, { blotK = 0 } = {}) {
  wall('#4a6a5a'); shape(rect(X0, 800, X1 - X0, 540), { fill: '#6e4426', lw: 6 }); for (let x = -800; x < X1; x += 220) stroke(rr(x + 20, 840, 180, 460, 8), 4, { line: '#5a361e' });
  gnd('#5a361e'); fillOnly(ell(900, FLOOR + 160, 1000, 160, 30), '#7a2a2a', { boil: .2 });
  // window on the street: brick fronts, a horse tram
  shape(rr(180, 200, 520, 560, 10), { fill: '#bfe0f4', lw: 8, shade: () => { fillOnly(rect(180, 470, 520, 290), '#a8573a', { boil: .1 }); for (let k = 0; k < 4; k++) fillOnly(rect(210 + k * 120, 520, 60, 90), '#2a2430', { boil: 0 }); } });
  stroke([[440, 200], [440, 760]], 7); stroke([[180, 480], [700, 480]], 7);
  shape(rr(1460, 260, 320, 200, 8), { fill: '#f1e3c2', lw: 6, shade: () => { text('ASSURANCES', 1620, 330, { font: '400 34px Bungee', fill: '#2a2430' }); text('VIE · INCENDIE', 1620, 390, { font: '800 30px "Baloo 2"', fill: '#7a2a2a' }); } });
  // the desk, the contract, Waterman and his client
  box(1180, FLOOR - 330, 760, 50, '#3a2418', 10); box(1220, FLOOR - 280, 120, 240, '#3a2418', 10); box(1780, FLOOR - 280, 120, 240, '#3a2418', 10);
  shape([[1500, FLOOR - 334], [1740, FLOOR - 340], [1750, FLOOR - 328], [1506, FLOOR - 324]], { fill: '#fbfaf6', lw: 4 });
  if (blotK > 0) blot(1630, FLOOR - 334, 44 * blotK, 11);
  if (!VIEW.ins) { figure(1860, FLOOR - 30, .8, t, { era: 'victorian', hat: null, hairC: '#5a3a24', skin: '#f2c9a0', face: -1, arms: -.9, mo: blotK > 0 ? .7 : 0, sm: blotK > 0 ? -.7 : .3 });
    figure(1120, FLOOR - 30, .78, t, { era: 'victorian', hatC: '#3a2f28', top: '#5a4a3a', topS: '#4a3a2c', skin: '#e7b48c', face: 1, arms: -.4, sm: blotK > 0 ? -.8 : .2, mo: blotK > 0 ? .6 : 0 }); }
}
export function feedIns(t, u) {   // insert: inside the fountain pen — the ink tank, the feed with tiny grooves, a drop going down slowly
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a3a34', { boil: 0 });
  push(); translate(540, 1000); rotate(.5); scale(4);
  shape(rr(-150, -26, 200, 52, 20), { fill: '#3a3340', lw: 3 });
  fillOnly(rr(-140, -18, 150, 36, 14), '#3157d6', { boil: 0 });
  shape([[40, -22], [150, -3], [160, 0], [150, 3], [40, 22]], { fill: '#e9b949', lw: 3 });
  shape(rr(10, 6, 120, 10, 4), { fill: '#2a2430', lw: 2 }); for (let k = 0; k < 6; k++) stroke([[20 + k * 18, 8], [26 + k * 18, 14]], 1.5, { line: '#8a8f98' });
  const d = (t * .35) % 1; fillOnly(ell(10 + 140 * d, 11, 5, 4, 8), '#7ac0f0', { boil: .1 });
  pop();
  text('RÉSERVOIR', 260, 640, { font: '400 52px Bungee', fill: '#7ac0f0', outlineW: 10 });
  if (u > .3) text('PETITES RAINURES', 600, 1260, { font: '400 50px Bungee', fill: '#ffe24a', outlineW: 10 });
}
// the outside of the building: brick front, a row of windows; Malik and Papy lean out of one
export function facade(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2900), '#bfe0f4', { boil: 0 });
  for (let k = 0; k < 4; k++) shape(rr(-300 + k * 700, 200 - 80 * hash(k), 560, 1800, 6), { fill: ['#c98e6a', '#a8573a', '#b8765a', '#8a4a3a'][k], lw: 6 });
  fillOnly(rect(X0, 1500, X1 - X0, 800), '#5a5560', { boil: 0 }); stroke([[X0, 1500], [X1, 1500]], 6);
  for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) { const wx = -200 + k * 300, wy = 380 + j * 360; if (j === 1 && wx >= 400 && wx <= 700) continue; shape(rr(wx, wy, 140, 220, 8), { fill: '#2a3a4a', lw: 5 }); }
  shape(rr(380, 700, 280, 260, 8), { fill: '#3a2418', lw: 6 });   // the open window
  for (let k = 0; k < 3; k++) { const x = ((t * 80 + k * 700) % 2400) - 600; shape(rr(x, 1460, 180, 30, 8), { fill: '#7a2a2a', lw: 4 }); }
}

// ———— w3: Budapest 1938 — a newsroom: typewriters, piles of newspapers, the Danube through the window ————
export function w3(t, { press = 0 } = {}) {
  wall('#d8c8a8', '#c8b898', 200);
  shape(rr(140, 260, 620, 500, 10), { fill: '#bfe0f4', lw: 8, shade: () => { fillOnly(rect(140, 600, 620, 160), '#5a8ab0', { boil: .1 }); fillOnly(rect(220, 520, 460, 80), '#c9c4bc', { boil: 0 }); fillOnly([[360, 520], ...arc(450, 520, 90, 100, Math.PI, TAU, 16), [540, 520]], '#8a8f98', { boil: 0 }); stroke([[450, 420], [450, 370]], 6, { line: '#8a8f98' }); for (const sx of [250, 640]) stroke([[sx, 520], [sx, 470]], 8, { line: '#8a8f98' }); } });   // the Danube, the parliament dome
  stroke([[450, 260], [450, 760]], 7);
  plank('#6e4426', '#5a361e');
  box(1080, FLOOR - 380, 640, 50, '#8a5a34', 10); for (const lx of [1110, 1690]) stroke([[lx, FLOOR - 330], [lx, FLOOR - 40]], 14);
  box(1200, FLOOR - 470, 200, 90, '#2a2430', 16); for (let k = 0; k < 6; k++) fillOnly(ell(1220 + k * 32, FLOOR - 430, 10, 8, 8), '#f4f1ea', { boil: 0 });   // a typewriter
  for (let k = 0; k < 4; k++) shape(rr(1480, FLOOR - 400 - k * 16, 200, 16, 3), { fill: '#f1ece0', lw: 3 });
  shape(rr(1880, 340, 340, 440, 8), { fill: '#f1ece0', lw: 6, shade: () => { text('HÍRLAP', 2050, 440, { font: '400 48px Bungee', fill: '#2a2430' }); for (let k = 0; k < 5; k++) stroke([[1910, 530 + k * 40], [2190, 530 + k * 40]], 4, { line: '#8a8f98' }); } });
  if (!VIEW.ins) figure(1840, FLOOR - 30, .8, t, { era: 'thirties', hat: null, top: '#f4f1ea', topS: '#d8d4cc', hairC: '#2a1810', skin: '#f2c9a0', face: -1, arms: -.7, sm: .5 });
  if (press > 0) pressMachine(-300, FLOOR - 20, 1, t);
}
export function pressMachine(x, y, s = 1, t = 0, { gulp = 0 } = {}) {   // a printing press: two big rollers, sheets coming out
  push(); translate(x, y); scale(s);
  box(-300, -560, 600, 520, '#3a3340', 20);
  for (const [ry, dir] of [[-380, 1], [-250, -1]]) { shape(ell(0, ry, 230, 64, 30), { fill: '#8a8f98', lw: 6 }); for (let k = 0; k < 6; k++) { const a = t * 6 * dir + k; stroke([[Math.cos(a) * 220, ry + Math.sin(a) * 50], [Math.cos(a) * 200, ry + Math.sin(a) * 40]], 4, { line: '#5a5560' }); } }
  const sh = (t * 1.5) % 1; shape(rr(-150, -150 + sh * 60, 300, 20, 3), { fill: '#f1ece0', lw: 3 });
  for (const k of [-1, 1]) shape(ell(k * 220, -40, 50, 50, 20), { fill: '#2a2430', lw: 6 });
  pop();
}
export function ballIns(t, u) {   // insert: the tip of a ballpoint — the ball turns, picks up ink, leaves a line
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f1ece0', { boil: 0 });
  for (let k = 0; k < 9; k++) stroke([[0, 1400 + k * 60], [1080, 1400 + k * 60]], 3, { line: '#c8c4bc' });
  const x = lerp(160, 900, ss(u));
  stroke([[80, 1340], [x, 1340]], 14, { line: '#3157d6' });
  push(); translate(x, 1230); rotate(-1.1);
  shape([[-50, -400], [50, -400], [40, -60], [0, 0], [-40, -60]], { fill: '#c0c4cc', lw: 7 });
  fillOnly(rect(-24, -400, 48, 330), '#3157d6', { boil: 0 }); stroke([[-24, -400], [-24, -70]], 4); stroke([[24, -400], [24, -70]], 4);
  pop();
  push(); translate(x, 1290); rotate(t * 8); shape(ell(0, 0, 50, 50, 20), { fill: '#d8dce4', lw: 7 }); stroke([[-40, 0], [40, 0]], 4, { line: '#8a8f98' }); pop();
  text('UNE PETITE BILLE', 540, 420, { font: '400 62px Bungee', fill: '#3157d6', outlineW: 0 });
  text('QUI ROULE', 540, 510, { font: '400 62px Bungee', fill: '#2a2430', outlineW: 0 });
}
// the desk seen from above: newspapers, a typewriter, the pen rolling; Malik's two hands reach in from below
export function deskTop(t, u, { penX = 540, penA = 0 } = {}) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8a5a34', { boil: 0 });
  for (let k = 0; k < 9; k++) stroke([[-100, 140 + k * 220], [1200, 120 + k * 220]], 3, { line: '#6e4426' });
  for (const [x, y, a] of [[220, 520, -.2], [760, 420, .15], [300, 1300, .1]]) { push(); translate(x, y); rotate(a); shape(rr(-200, -260, 400, 520, 6), { fill: '#f1ece0', lw: 6 }); text('HÍRLAP', 0, -200, { font: '400 36px Bungee', fill: '#2a2430' }); for (let k = 0; k < 8; k++) stroke([[-170, -140 + k * 46], [170, -140 + k * 46]], 4, { line: '#a8a4a0' }); pop(); }
  box(700, 980, 340, 280, '#2a2430', 30); for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) fillOnly(ell(740 + k * 50, 1040 + j * 60, 18, 18, 10), '#f4f1ea', { boil: 0 });
}

// ———— w4: France 1950 — a factory: a conveyor belt of clear pens, big bins, workers in blue ————
export function w4(t, { mound = 1 } = {}) {
  wall('#d8e0e8'); for (let x = -800; x < X1; x += 400) shape(rr(x, 200, 300, 300, 10), { fill: '#bfe0f4', lw: 6 });
  shape(rect(X0, 640, X1 - X0, 30), { fill: '#3fb6e8', lw: 5 });
  text('USINE DE STYLOS · 1950', 800, 600, { font: '400 50px Bungee', fill: '#3a3340' });
  gnd('#9aa0a8'); for (let x = -800; x < X1; x += 240) stroke([[x, FLOOR - 40], [x - 40, 2400]], 3, { line: '#8a9098' });
  if (!VIEW.ins) for (const [fx, ff] of [[-300, 1], [500, -1], [1100, 1], [2300, -1]]) figure(fx, FLOOR - 200, .66, t, { era: 'fifties', top: '#3157d6', topS: '#2440a8', skin: fx % 2 ? '#c98e6a' : '#f2c9a0', face: ff, arms: -.9, hat: 'cap', hatC: '#2440a8' });
  conveyor(-800, FLOOR - 300, 3400, t);
  if (mound > 0) penMound(1700, FLOOR + 40, mound, t);
}
export function conveyor(x0, y, len, t) {
  shape(rect(x0, y, len, 70), { fill: '#3a3340', lw: 6 }); for (let x = x0 + 40; x < x0 + len; x += 300) stroke([[x, y + 70], [x, FLOOR - 40]], 14);
  const off = (t * 220) % 120;
  for (let x = x0 + off; x < x0 + len; x += 120) bicPen(x, y - 18, .55, 0, ['#3157d6', '#e8452f', '#2a2430', '#2fbf9b'][Math.floor((x - off - x0) / 120) % 4 < 0 ? 0 : Math.floor((x - off - x0) / 120) % 4]);
}
export function penMound(x, y, s = 1, t = 0) {   // a mountain of finished pens in a giant bin
  push(); translate(x, y); scale(s);
  box(-420, -360, 840, 360, '#8a8f98', 20);
  const caps = ['#3157d6', '#e8452f', '#2a2430', '#2fbf9b'];
  for (let i = 0; i < 70; i++) { const a = hash(i) * Math.PI, r = 380 * Math.sqrt(hash(i + 100)), px = Math.cos(a) * r, py = -360 - Math.sin(a) * r * .55; bicPen(px, py, .45, hash(i + 3) * 3, caps[i % 4]); }
  pop();
}
export function track(t, u) { }   // (unused)
export function titleProp(t) { pen(0, 0, .55, t * 2); }
