// scenes.js — « L'histoire de l'appareil photo » (formule DÉFI) : Papy parie que Malik ne saura pas prendre une photo à chaque époque.
// Un événement par époque (la porte s'ouvre, un éternuement, la poudre éclair, la bande qui se déroule), des plans variés (intérieur sombre,
// travelling dans la rue, vue du dessus), un gag récurrent (les photos que Malik garde dans sa poche ressortent à la fin), des transitions variées.
// ACT = { id, u } is set by main.js for the line being spoken (u = progress 0..1), so the props move with the story.
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground } from './worlds.js';
import { malik, papy } from './chars.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const SUN = { on: false };
export const ACT = { id: '', u: 0 };
const X0 = -900, X1 = 2400;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += 160) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const plank = (c, l) => { ground(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const on = (id, a = 0) => ACT.id === id && ACT.u >= a;

// ———— props ————
export function phone(x, y, s = 1, a = 0) {   // Malik's smartphone, camera side visible
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-50, -96, 100, 192, 18), { fill: '#2a2430', lw: 6, shade: () => fillOnly(rr(-42, -88, 22, 176, 10), 'rgba(255,255,255,.16)', { boil: .2 }) });
  shape(rr(-34, -80, 44, 44, 12), { fill: '#3a3440', lw: 4 }); shape(ell(-20, -66, 9, 9, 10), { fill: '#1d1820', lw: 3 }); shape(ell(-2, -50, 9, 9, 10), { fill: '#1d1820', lw: 3 }); dot(22, -70, 5, '#ffe9a8');
  pop();
}
export const heldPhone = (x, y) => phone(x + 6, y - 50, .5, -.15);
export function kodak(x, y, s = 1, a = 0) {   // the 1888 box camera: black leather box, a round lens, the winding key, the string to cock the shutter
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-90, -70, 180, 140, 10), { fill: '#2a2420', lw: 6, shade: () => { for (let k = 0; k < 6; k++) stroke([[-86, -60 + k * 24], [86, -60 + k * 24]], 1.5, { line: 'rgba(255,255,255,.08)' }); fillOnly(rr(-84, -64, 40, 128, 8), 'rgba(255,255,255,.1)', { boil: .2 }); } });
  shape(ell(0, 0, 34, 34, 18), { fill: '#6e6878', lw: 5 }); shape(ell(0, 0, 18, 18, 14), { fill: '#1d1820', lw: 4 }); dot(-6, -6, 4, 'rgba(255,255,255,.6)');
  shape(ell(96, -40, 12, 12, 10), { fill: '#c9a46a', lw: 4 }); stroke([[60, -70], [60, -94]], 3, { line: '#c9a46a' }); shape(rr(52, -104, 16, 12, 4), { fill: '#c9a46a', lw: 3 });
  pop();
}
export const heldKodak = (x, y) => kodak(x + 10, y - 40, .45, -.1);
function boxCamera(x, y, s, t, { cloth = true, face = 1 } = {}) {   // a wooden daguerreotype camera on a tripod, the black cloth
  push(); translate(x, y); scale(s * face, s);
  for (const a of [-.32, 0, .32]) stroke([[0, -260], [Math.sin(a) * 200, 0]], 10, { line: '#6e4426' });
  box(-140, -400, 220, 150, '#a8743f', 10); box(80, -390, 80, 130, '#8a5a34', 8);   // two sliding boxes
  shape(rr(160, -360, 40, 70, 8), { fill: '#c9a46a', lw: 5 }); shape(ell(204, -325, 16, 26, 12), { fill: '#1d1820', lw: 4 });   // brass lens
  if (cloth) shape(spline([[-150, -410], [-60, -420], [-40, -300], [-80, -200], [-170, -220], [-180, -330]]), { fill: '#1d1820', lw: 5 });
  pop();
}
function sasson(x, y, s, t) {   // the 1975 prototype: a box with a movie-camera lens, circuit boards, a cassette recorder on the side
  push(); translate(x, y); scale(s);
  box(-130, -150, 230, 150, '#8a8f98', 10);
  shape(rr(100, -120, 60, 70, 8), { fill: '#3a3a40', lw: 5 }); shape(ell(170, -85, 18, 30, 12), { fill: '#1d1820', lw: 4 }); dot(166, -94, 5, 'rgba(160,200,255,.7)');
  for (let k = 0; k < 4; k++) shape(rr(-120 + k * 52, -142, 40, 50, 3), { fill: '#3f7f4a', lw: 3, shade: () => { for (let j = 0; j < 3; j++) dot(-110 + k * 52 + j * 10, -126, 3, '#e9b949'); } });
  box(-130, -40, 160, 40, '#2a2430', 6); shape(ell(-90, -20, 12, 12, 10), { fill: '#c9ced6', lw: 3 }); shape(ell(-30, -20, 12, 12, 10), { fill: '#c9ced6', lw: 3 });   // the cassette
  stroke(spline([[30, -20], [80, 30], [140, 10], [200, 60]], false), 4, { line: '#2a2430' });
  pop();
}

// ———— the bet's score + the photos (screen space, drawn by main.js after the plaque) ————
// [time line id, u, result]: the badge counts tries and photos taken; a photo card pops when a picture comes out
export const SCORE = [['a3', .75, 0, 1], ['b3', .7, 0, 2], ['c2', .6, 1, 3], ['e4', .1, 2, 4], ['z1', .8, 3, 5]];
export const CARDS = { b3: ['blur', .7], c2: ['round', .6], e4: ['pix', .05], z1: ['selfie', .8] };

// ———— home: the living room, a wall of framed photos ————
export function home(t, { glow = 0, clockT = 0 } = {}) {
  wall('#efe0c2', '#e2cfab');
  shape(rect(X0, FLOOR - 120, X1 - X0, 80), { fill: '#c9a978', lw: 6 });
  plank('#a67c52', '#8c6440');
  shape(rr(-80, 420, 360, 440, 14), { fill: '#f6efe0', lw: 7 }); stroke([[100, 420], [100, 860]], 6); stroke([[-80, 640], [280, 640]], 6);
  shape(ell(860, 440, 70, 70, 36), { fill: '#fff8e8', lw: 7 }); const ma = clockT * .9 - 1.2; stroke([[860, 440], [860 + Math.cos(ma) * 48, 440 + Math.sin(ma) * 48]], 6); stroke([[860, 440], [890, 428]], 7);
  // framed family photos (sepia, black & white, colour)
  for (const [x, y, w, h, c] of [[980, 560, 140, 170, '#c9a46a'], [1150, 600, 120, 100, '#9aa0a8'], [1010, 760, 110, 90, '#7ab0d8'], [1160, 730, 150, 120, '#e9b949']]) {
    shape(rr(x, y, w, h, 6), { fill: '#6e4426', lw: 6 }); fillOnly(rect(x + 12, y + 12, w - 24, h - 24), c, { boil: .2 }); fillOnly(ell(x + w / 2, y + h * .45, w * .16, h * .16, 12), 'rgba(40,20,10,.35)', { boil: .2 }); fillOnly(rr(x + w * .3, y + h * .6, w * .4, h * .3, 10), 'rgba(40,20,10,.3)', { boil: .2 }); }
  box(940, 1060, 420, 120, '#8f6436', 10); for (const lx of [960, 1320]) box(lx, 1180, 22, 150, '#6e4a26', 4);
  for (let i = 0; i < 4; i++) shape(rr(470 + i * 46, 600 - (i % 2) * 20, 38, 120 + (i % 2) * 20, 6), { fill: ['#c22f3a', '#3f5bd6', '#e9b949', '#2fbf9b'][i], lw: 4 });
  shape(rect(450, 720, 220, 16), { fill: '#8f6436', lw: 4 });
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}

// ———— the hook: Daguerre's boulevard, empty, one man having his boots shined ————
function boulevard(x0, y0, w, h, t, { sepia = true, people = true } = {}) {   // the 1838 view from above, as on the plate
  const c = sepia ? ['#e9d7b0', '#c9a87a', '#a8865a', '#7a5a3a'] : ['#c8d8e8', '#e8d8c0', '#b89a7a', '#6a5a4a'];
  fillOnly(rect(x0, y0, w, h), c[0], { boil: 0 });
  for (let i = 0; i < 6; i++) { const bx = x0 + i * w / 6, bh = h * (.42 + .1 * hash(i)); fillOnly(rect(bx, y0, w / 6 - 6, bh), c[1], { boil: .2 }); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) fillOnly(rect(bx + 14 + k * w / 22, y0 + 20 + r * bh / 4.5, w / 40, bh / 9), c[3], { boil: .2 }); }
  fillOnly([[x0, y0 + h * .55], [x0 + w, y0 + h * .45], [x0 + w, y0 + h], [x0, y0 + h]], c[2], { boil: .2 });   // the boulevard, seen from a high window
  for (let i = 0; i < 7; i++) { const tx = x0 + 40 + i * w / 7, ty = y0 + h * .5 - i * h * .012; fillOnly(ell(tx, ty, w * .04, h * .07, 12), c[3], { boil: .3 }); }
  if (people) { const mx = x0 + w * .3, my = y0 + h * .78; fillOnly(rr(mx - 8, my - 50, 16, 50, 6), '#3a2818', { boil: .2 }); fillOnly(ell(mx, my - 58, 9, 9, 10), '#3a2818', { boil: .2 }); stroke([[mx + 6, my - 10], [mx + 26, my - 2]], 5, { line: '#3a2818' }); fillOnly(rr(mx + 20, my - 22, 16, 22, 5), '#5a4028', { boil: .2 }); }   // the man and the shoeshine boy
}
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1a1210', { boil: 0 });
  push(); translate(540, 940); scale(lerp(1.0, 1.12, u));
  shape(rr(-420, -340, 840, 680, 20), { fill: '#6e5a3a', lw: 12 });   // a daguerreotype case, brass mat
  shape(ell(0, 0, 360, 300, 40), { fill: '#c9a46a', lw: 8 });
  push(); g.save(); boulevard(-330, -270, 660, 540, t); g.restore(); pop();
  fillOnly(ell(-140, 120, 50, 50, 20), 'rgba(255,230,120,.25)', { boil: .5 });   // circle the man
  stroke(ell(-132, 140, 60, 70, 20), 6, { line: '#ffe24a' });
  pop();
  push(); translate(540, 300); scale(.95 + .05 * Math.sin(t * 6));
  text('LA PREMIÈRE PHOTO', 0, 0, { font: '400 74px Bungee', fill: '#ffe24a', outlineW: 14 });
  text("D'UN HUMAIN ?", 0, 96, { font: '400 92px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}

// ———— w1: Cairo around 1020 — a dark room, a pinhole, the street upside down on the wall ————
export function w1(t) {
  const open = on('a3', .55) ? clamp((ACT.u - .55) / .15) : 0;
  wall('#2a1d18'); for (let r = 0; r < 14; r++) for (let c = 0; c < 16; c++) stroke(rr(-800 + c * 200 + (r % 2) * 100, -200 + r * 110, 190, 100, 6), 2, { line: '#33241d' });
  plank('#3a2a20', '#2e2018');
  // the pinhole in the left wall, a beam of light across the room
  shape(ell(260, 760, 14, 14, 10), { fill: '#fff6c8', lw: 4 });
  fillOnly([[260, 752], [260, 768], [1300, 1060], [1300, 450]], `rgba(255,240,190,${.1 * (1 - open)})`, { boil: .3 });
  // the street outside, projected upside down on the far wall: houses, a minaret, palm trees, a donkey and a man walking
  const a = 1 - open;
  if (a > 0) { push(); translate(1000, 760); rotate(Math.PI); g.save(); g.globalAlpha = a;
    fillOnly(rr(-300, -260, 600, 520, 20), 'rgba(255,220,150,.28)', { boil: .2 });
    fillOnly(rect(-290, 120, 580, 130), 'rgba(220,170,110,.55)', { boil: .2 });
    for (let i = 0; i < 4; i++) fillOnly(rect(-280 + i * 120, -40 - 30 * hash(i), 100, 160 + 30 * hash(i)), 'rgba(240,200,140,.55)', { boil: .2 });
    fillOnly(rect(140, -220, 40, 340), 'rgba(250,210,150,.6)', { boil: .2 }); fillOnly(ell(160, -230, 34, 34, 14), 'rgba(250,210,150,.6)', { boil: .2 });   // minaret
    for (const px of [-250, 250]) { stroke([[px, 120], [px + 10, -60]], 10, { line: 'rgba(160,110,60,.6)' }); for (let k = 0; k < 5; k++) fillOnly(ell(px + 10 + Math.cos(k * 1.3) * 50, -70 + Math.sin(k * 1.3) * 16, 50, 14, 10), 'rgba(110,160,80,.55)', { boil: .3 }); }
    const wx = -150 + ((t * 30) % 300); fillOnly(ell(wx, 70, 50, 26, 12), 'rgba(120,90,70,.6)', { boil: .3 }); fillOnly(rr(wx + 50, 20, 18, 60, 6), 'rgba(80,60,50,.6)', { boil: .3 });   // a donkey and its driver
    g.restore(); pop(); }
  // the door on the left: it opens and daylight floods in
  shape(rr(-220, 560, 260, 520, 10), { fill: open > 0 ? '#fff6dc' : '#5b341d', lw: 7 });
  if (open > 0) { shape([[40, 560], [40 + 140 * open, 600], [40 + 140 * open, 1040], [40, 1080]], { fill: '#6e4426', lw: 6 }); fillOnly([[-220, 1080], [40, 1080], [900 * open, 1500], [-500, 1500]], `rgba(255,246,220,${.5 * open})`, { boil: .3 }); }
  // books, a lamp, a writing desk
  box(1380, 1080, 380, 26, '#6e4426', 6); for (const lx of [1400, 1730]) box(lx, 1104, 18, 230, '#5b341d', 4);
  for (let i = 0; i < 4; i++) shape(rr(1420 + i * 60, 1000, 50, 80, 4), { fill: ['#7a2a2a', '#2f5a4a', '#a8743f', '#3a3a5a'][i], lw: 4 });
  figure(1560, FLOOR - 30, .7, t, { era: 'antique', top: '#2f5a4a', topS: '#224a3a', hatC: '#f1e3c2', skin: '#c98e5a', beardC: '#d8d8d8', face: -1, arms: -1.6 });   // Ibn al-Haytham, pointing at the image
  if (open > 0) figure(-60, FLOOR - 30, .66, t, { era: 'antique', top: '#e9d7a8', skin: '#a8714a', face: 1, arms: -.6 });   // a servant opens the door
}

// ———— w2: Paris 1838 — the boulevard, Daguerre's camera on its tripod, ghost passers-by ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#c8dcec', { boil: 0 });
  for (let i = 0; i < 9; i++) {   // four- and five-storey houses, shutters, shop signs
    const bx = -900 + i * 380, bh = 760 + 120 * hash(i + 3), c = ['#e8d8b8', '#e0c8a0', '#efe0c8', '#d8c0a0'][i % 4];
    shape(rect(bx, FLOOR - 40 - bh, 370, bh), { fill: c, lw: 6 });
    shape([[bx - 10, FLOOR - 40 - bh], [bx + 185, FLOOR - 40 - bh - 90], [bx + 380, FLOOR - 40 - bh]], { fill: '#6a7a8a', lw: 6 });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const wx = bx + 40 + k * 110, wy = FLOOR - bh + 30 + r * 150; if (wy > FLOOR - 300) continue; shape(rr(wx, wy, 60, 96, 4), { fill: '#5a6a8a', lw: 4 }); fillOnly(rect(wx - 18, wy, 14, 96), '#3f7f6a', { boil: .2 }); fillOnly(rect(wx + 64, wy, 14, 96), '#3f7f6a', { boil: .2 }); }
    shape(rr(bx + 30, FLOOR - 260, 310, 60, 6), { fill: ['#7a2a2a', '#2f5a4a', '#3a3a5a'][i % 3], lw: 5 }); text(['CHAPELIER', 'BOULANGERIE', 'LIBRAIRIE', 'MERCERIE'][i % 4], bx + 185, FLOOR - 228, { font: '800 30px "Baloo 2"', fill: '#f6efe0' });
    shape(rr(bx + 120, FLOOR - 190, 130, 150, 4), { fill: '#5b341d', lw: 5 }); }
  ground('#a8a09a'); for (let r = 0; r < 6; r++) for (let x = -900; x < X1; x += 60) stroke(arc(x + (r % 2) * 30, FLOOR + r * 60, 26, 10, Math.PI, TAU, 6), 2, { line: '#8a827a' });   // cobblestones
  for (const lx of [-300, 700, 1700]) { stroke([[lx, FLOOR - 40], [lx, 760]], 8); shape([[lx - 24, 760], [lx + 24, 760], [lx + 16, 700], [lx - 16, 700]], { fill: '#f6efc8', lw: 4 }); }   // gas lamps
  for (const tx of [100, 1200, 2100]) { stroke([[tx, FLOOR - 40], [tx, 700]], 14, { line: '#6e4426' }); fillOnly(ell(tx, 640, 130, 110, 20), '#5a8a4a', { boil: .3 }); }
  // the boots man and the shoeshine boy (the only ones who stay still), ghost passers-by
  figure(380, FLOOR - 20, .66, t, { era: 'georgian', hat: 'tophat', hatC: '#2a2430', top: '#3a3340', skin: '#f2c9a0', face: 1, sm: .5 });
  figure(470, FLOOR - 10, .42, t, { era: 'medieval', hat: 'cap', hatC: '#5a4a3a', top: '#7a5a3a', skin: '#f2c9a0', face: -1, arms: -1 });
  if (!VIEW.ins) for (let k = 0; k < 3; k++) { g.save(); g.globalAlpha = .35; figure(((t * 160 + k * 900) % 2800) - 600, FLOOR - 30, .64, t, { era: k % 2 ? 'vlady' : 'georgian', walk: 1, skin: '#f2c9a0', face: 1 }); g.restore(); }
  // Daguerre and his camera
  boxCamera(1550, FLOOR - 30, 1, t, { face: -1 });
  figure(1760, FLOOR - 30, .7, t, { era: 'georgian', hat: null, wig: null, top: '#2a2430', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#5a3a24', face: -1, arms: on('b3', .7) ? -2.2 : -.6 });   // Louis Daguerre
}
export function plate(x, y, s, t, { blurMalik = 0 } = {}) {   // the daguerreotype plate (insert): silver mirror in a brass mat
  push(); translate(x, y); scale(s);
  shape(rr(-170, -140, 340, 280, 16), { fill: '#8a6a3a', lw: 7 }); shape(ell(0, 0, 150, 120, 30), { fill: '#c9b48a', lw: 5 });
  g.save(); boulevard(-140, -110, 280, 220, t); g.restore();
  fillOnly(ell(-60, -60, 60, 40, 20), 'rgba(255,255,255,.25)', { boil: .3 });
  pop();
}

// ———— w3: USA 1888 — the shop of the new box camera, the night shot with flash powder ————
export function w3(t) {
  wall('#7a3a2a'); for (let x = -800; x < X1; x += 200) { stroke([[x, -1200], [x, FLOOR - 40]], 4, { line: '#6a2e20' }); }
  shape(rect(X0, FLOOR - 340, X1 - X0, 300), { fill: '#5b341d', lw: 6 }); plank('#6e4426', '#5b341d');
  // shelves of black box cameras, a counter, a poster with the slogan
  for (let r = 0; r < 3; r++) { shape(rect(1050, 520 + r * 150, 620, 18), { fill: '#8a5a34', lw: 5 }); for (let k = 0; k < 5; k++) kodak(1110 + k * 120, 470 + r * 150, .4); }
  shape(rr(-260, 420, 520, 380, 10), { fill: '#f1e3c2', lw: 7 }); text('YOU PRESS', 0, 520, { font: '400 60px Bungee', fill: '#7a2a2a' }); text('THE BUTTON,', 0, 600, { font: '400 52px Bungee', fill: '#7a2a2a' }); text('WE DO THE REST', 0, 690, { font: '800 44px "Baloo 2"', fill: '#2a2420' }); text('1888', 0, 760, { font: '800 36px "Baloo 2"', fill: '#7a2a2a' });
  box(820, 1100, 700, 40, '#8a5a34', 6); box(840, 1140, 660, 200, '#6e4426', 6);
  if (!on('c2')) kodak(1000, 1050, .5);
  // a tray of round prints on the counter
  for (let k = 0; k < 4; k++) { shape(ell(1200 + k * 70, 1090, 30, 10, 14), { fill: '#e9d7b0', lw: 3 }); }
  figure(1400, FLOOR - 30, .7, t, { era: 'victorian', hat: null, top: '#3a3340', vest: '#7a2a2a', skin: '#f2c9a0', hairC: '#3a2416', beardC: '#3a2416', face: -1, arms: -.5 });   // the clerk
  figure(1700, FLOOR - 40, .66, t, { era: 'vlady', top: '#2f5a4a', skin: '#f2c9a0', face: -1 });
  // flash powder: Papy lifts the pan, POUF, a white flash and a cloud of smoke
  const f = on('c5', .62) ? clamp((ACT.u - .62) / .1) : 0;
  if (ACT.id === 'c5' || ACT.id === 'c4') { const k = ACT.id === 'c4' ? 1 : f; if (k > 0) for (let i = 0; i < 7; i++) fillOnly(ell(760 + Math.cos(i * 1.7) * 90 * k, 520 - i * 40 * k, 60 + 30 * k, 50 + 20 * k, 16), `rgba(220,220,225,${.55 * (1 - .3 * (ACT.id === 'c4' ? ACT.u : 0))})`, { boil: .5 }); }
}
export const flashT = () => (ACT.id === 'c5' && ACT.u > .62 && ACT.u < .74) ? 1 - (ACT.u - .62) / .12 : 0;
export function flashPan(x, y, s) { push(); translate(x, y); scale(s); stroke([[0, 0], [0, -180]], 8, { line: '#6e4426' }); shape(rr(-80, -200, 160, 26, 6), { fill: '#8a8f98', lw: 5 }); fillOnly(ell(0, -206, 60, 12, 12), '#e9ecef', { boil: .3 }); pop(); }
export function topTable(t, u) {   // top view of the counter: the opened camera, the roll of film, round prints
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8a5a34', { boil: 0 }); for (let k = 0; k < 14; k++) stroke([[-200, k * 150], [1300, k * 150 + 20]], 4, { line: '#6e4426' });
  push(); translate(540, 760); rotate(-.08); scale(1.6);
  shape(rr(-150, -110, 300, 220, 12), { fill: '#2a2420', lw: 7 }); shape(rr(-120, -80, 240, 160, 8), { fill: '#3a3430', lw: 4 });
  for (const sx of [-80, 80]) { shape(ell(sx, 0, 46, 46, 18), { fill: '#d8c8a8', lw: 5 }); shape(ell(sx, 0, 14, 14, 10), { fill: '#6e6878', lw: 3 }); }
  stroke([[-80, -46], [80, -46]], 5, { line: '#c9b48a' }); stroke([[-80, 46], [80, 46]], 5, { line: '#c9b48a' });
  text('100', 0, 0, { font: '400 44px Bungee', fill: '#ffe24a', outlineW: 8 });
  pop();
  const n = Math.floor(lerp(3, 9, clamp(u * 1.4)));
  for (let k = 0; k < n; k++) { const a = k * 1.1, r = 300 + 40 * (k % 3), x = 540 + Math.cos(a) * r, y = 760 + Math.sin(a) * r * 1.1;
    push(); translate(x, y); rotate(k * .7); shape(rr(-90, -90, 180, 180, 10), { fill: '#1d1820', lw: 5 }); shape(ell(0, 0, 76, 76, 24), { fill: '#d8c098', lw: 4, shade: () => { fillOnly(ell(0, 30, 70, 30, 14), '#a8865a', { boil: .2 }); fillOnly(ell(-20 + k * 6 % 30, -10, 16, 16, 10), '#5a4028', { boil: .2 }); fillOnly(rr(-30 + k * 6 % 30, 4, 22, 40, 8), '#5a4028', { boil: .2 }); } }); pop(); }
  text('DES PHOTOS RONDES', 540, 1300, { font: '400 56px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w4: USA 1975 — an engineering lab, the first digital camera, its cassette ————
export function w4(t) {
  wall('#c9c48a'); for (let r = 0; r < 12; r++) for (let c = 0; c < 20; c++) dot(-800 + c * 40, 460 + r * 40, 3, '#a8a46a');   // pegboard
  for (const [x, y] of [[-600, 500], [-480, 560], [-200, 520]]) shape(rr(x, y, 30, 120, 6), { fill: '#c22f3a', lw: 4 });
  plank('#8a8a7a', '#7a7a6a');
  box(500, 1080, 1100, 30, '#8a6a4a', 6); for (const lx of [520, 1570]) box(lx, 1108, 20, 230, '#5a4a3a', 4);
  box(1180, 900, 260, 180, '#3a3a40', 16); shape(rr(1200, 920, 200, 140, 20), { fill: '#1d2a20', lw: 5, shade: () => { if (ACT.id === 'e3' || ACT.id === 'e4') { const k = ACT.id === 'e4' ? 1 : clamp(ACT.u * 1.3); for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) if (r < k * 10) fillOnly(rect(1240 + c * 12, 930 + r * 12, 12, 12), hash(r * 10 + c) > .45 + .1 * Math.abs(c - 5) / 5 ? '#d8e8d0' : '#3a4a3a', { boil: 0 }); }
    else text(ACT.id === 'e2' ? `${Math.min(23, Math.floor(ACT.u * 40))} s` : 'READY', 1300, 990, { font: '400 36px VT323', fill: '#7aff8a' }); } });   // a TV monitor shows the 100 × 100 picture
  box(700, 940, 220, 140, '#d8d0b8', 10); for (let k = 0; k < 6; k++) shape(ell(730 + k * 30, 990, 9, 9, 8), { fill: ['#c22f3a', '#e9b949', '#3f7f4a'][k % 3], lw: 2 }); stroke(spline([[700, 1000], [600, 960], [560, 1080]], false), 4);   // an oscilloscope
  if (!on('e2')) sasson(960, 1080, .8, t);
  figure(1720, FLOOR - 30, .7, t, { era: 'modern', top: '#e8d8b8', topS: '#c8b898', pants: '#6a4a2a', shoe: '#3a2a20', hood: null, skin: '#f2c9a0', hairC: '#5a3a24', glasses: 1, beardC: null, face: -1, arms: -.4 });   // Steven Sasson
}
export function tape(x, y, k, t, head = false) {   // the cassette tape: one brown ribbon unspooling in lazy loops (or draped over Malik's head)
  const pts = [];
  if (head) { for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * Math.PI * 3.2; pts.push([x - 170 + u * 340 + 60 * Math.cos(a), y - 40 + 70 * Math.sin(a) + 160 * u * u]); } }
  else { const n = Math.max(2, Math.round(60 * k)); for (let i = 0; i <= n; i++) { const u = i / 60, a = u * Math.PI * 7; pts.push([x + 40 * Math.sin(a) - 30 * u, y + 20 + u * 520 + 50 * Math.cos(a)]); } }
  stroke(spline(pts, false), 13, { line: '#4a2e1c' }); stroke(spline(pts, false), 4, { line: 'rgba(200,150,90,.6)', boil: 0 });
}
export { sasson, boxCamera };

// ———— the photo card that pops on screen when Malik gets a picture ————
export function photoCard(kind, x, y, s, a, t) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-170, -200, 340, 400, 10), { fill: '#fbf7ee', lw: 7 });
  g.save();
  if (kind === 'blur') { fillOnly(rect(-140, -170, 280, 280), '#c9a87a', { boil: 0 }); boulevard(-140, -170, 280, 280, t, { people: false }); for (const [dx, al] of [[-14, .35], [0, .5], [16, .35]]) { g.globalAlpha = al; push(); translate(dx, 0); malik({ x: 0, y: 100, s: .32, face: 1, t, mouth: { o: .6, sm: -.4 }, look: [0, 0], lid: .6 }); pop(); } g.globalAlpha = 1; fillOnly(rect(-140, -170, 280, 280), 'rgba(160,110,50,.25)', { boil: 0 }); }
  if (kind === 'round') { fillOnly(rect(-140, -170, 280, 280), '#1d1820', { boil: 0 }); fillOnly(ell(0, -30, 130, 130, 30), '#d8c098', { boil: .2 }); push(); translate(0, 0); malik({ x: 0, y: 90, s: .3, face: 1, t, mouth: { o: .2, sm: .9 }, look: [0, 0] }); pop(); fillOnly(ell(0, -30, 130, 130, 30), 'rgba(140,90,40,.3)', { boil: 0 }); }
  if (kind === 'pix') { for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const dx = c - 4.5, dy = r - 4; const face = dx * dx / 10 + dy * dy / 14 < 1.4; const eye = (r === 3 && (c === 3 || c === 6)) || (r === 6 && c > 2 && c < 7); fillOnly(rect(-140 + c * 28, -170 + r * 28, 28, 28), eye ? '#202820' : face ? '#c8d8c0' : r < 3 ? '#3a4a3a' : '#7a8a7a', { boil: 0 }); } }
  if (kind === 'selfie') { fillOnly(rect(-140, -170, 280, 280), '#efe0c2', { boil: 0 }); push(); papy({ x: 60, y: 160, s: .36, face: -1, lid: .2, mouth: { o: 0, sm: .2 }, look: [-.2, 0], brow: .2 }); malik({ x: -60, y: 150, s: .34, face: 1, t, mouth: { o: .3, sm: .9 }, look: [.2, 0], armF: { h: [60, -160], bend: 20 } }); pop(); }
  g.restore();
  stroke(rect(-140, -170, 280, 280), 4);
  text({ blur: 'FLOU', round: '1888', pix: '100 × 100', selfie: 'AUJOURD’HUI' }[kind], 0, 160, { font: '800 40px "Baloo 2"', fill: '#2a2420' });
  pop();
}
export function titleProp(t) { kodak(0, 20, .35, .2); }
