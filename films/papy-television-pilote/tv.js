// tv.js — « L'histoire de la télévision » (pilot, chase format): home + four worlds, each with ONE action Malik takes part in.
// ACT = { id, u } is set by main.js for the line being spoken (u = progress 0..1), so the props move with the story.
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text, bands } from './toon.js';
import { eye, mouth } from './chars.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground, groundBits } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const SUN = { on: false };
export const ACT = { id: '', u: 0 };
const X0 = -900, X1 = 2000;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < 2000; x += 160) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const plank = (c, l) => { ground(c); for (let x = -800; x < 2000; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };

// ———— Malik's modern remote: black, rounded, rubber buttons, a red power button ————
export function remote(x, y, s = 1, a = 0, t = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-34, -120, 68, 240, 30), { fill: '#2a2430', lw: 6, shade: () => { fillOnly(rr(-26, -110, 14, 220, 7), 'rgba(255,255,255,.18)', { boil: .2 }); } });
  shape(ell(0, -88, 13, 13, 12), { fill: '#e8452f', lw: 4 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) shape(rr(-24 + c * 18, -52 + r * 22, 12, 14, 4), { fill: '#6a6470', lw: 2.5 });
  shape(ell(0, 64, 20, 20, 16), { fill: '#4a4450', lw: 4 }); dot(0, 64, 5, '#8a8490');
  pop();
}
export function titleProp(t) { remote(0, 20, .3, .6, t); }
export const heldRemote = (x, y) => remote(x + 8, y - 40, .42, -.2);

// ———— televisions, by kind ————
function mire(x, y, w, h, t) {   // a 1967 colour test card
  const cols = ['#ffffff', '#ffe24a', '#4ae0e8', '#4ae24a', '#e84ae0', '#e8452f', '#3f5bd6', '#1d1820'];
  cols.forEach((c, i) => fillOnly(rect(x + i * w / 8, y, w / 8 + 1, h * .7), c, { boil: 0 }));
  fillOnly(rect(x, y + h * .7, w, h * .3), '#1d1820', { boil: 0 }); fillOnly(ell(x + w / 2, y + h * .42, h * .22, h * .22, 20), 'rgba(255,255,255,.85)', { boil: .2 });
  text('2e CHAÎNE · COULEUR', x + w / 2, y + h * .86, { font: `800 ${h * .1}px "Baloo 2"`, fill: '#fff' });
}
export function tv(x, y, s, t, kind = 'flat', on = true) {
  push(); translate(x, y); scale(s);
  if (kind === 'flat') {   // today: a thin black frame on a foot
    shape(rr(-240, -300, 480, 280, 10), { fill: '#1d1820', lw: 6 });
    if (on) { shape(rr(-226, -288, 452, 256, 4), { fill: '#3f8ad8', lw: 2, shade: () => { fillOnly(rect(-226, -140, 452, 108), '#4ab06a', { boil: .3 }); fillOnly(ell(120, -230, 40, 40, 16), '#ffe24a', { boil: .3 }); } }); }
    shape(rr(-60, -20, 120, 20, 6), { fill: '#2a2430', lw: 5 });
  }
  if (kind === 'fifties') {   // a big wooden console, a small rounded grey screen, knobs, a fabric speaker, rabbit ears
    stroke([[0, -440], [-120, -560]], 5); stroke([[0, -440], [110, -570]], 5); dot(-120, -560, 8, '#c9ced6'); dot(110, -570, 8, '#c9ced6');
    box(-220, -440, 440, 440, '#8a5a34', 20);
    shape(rr(-170, -400, 250, 200, 50), { fill: '#3a3a40', lw: 7, shade: () => { if (on) { fillOnly(rr(-160, -390, 230, 180, 46), `rgba(220,225,230,${.75 + .1 * Math.sin(t * 30)})`, { boil: .3 }); text('RTF', -45, -320, { font: '800 44px "Baloo 2"', fill: '#2a2a30' }); for (let k = 0; k < 9; k++) stroke([[-150, -380 + k * 20], [60, -380 + k * 20]], 1, { line: 'rgba(0,0,0,.15)' }); } fillOnly(ell(-80, -360, 40, 16, 12), 'rgba(255,255,255,.5)', { boil: .2 }); } });
    for (let k = 0; k < 2; k++) { shape(ell(150, -360 + k * 80, 26, 26, 14), { fill: '#e9d7a8', lw: 5 }); stroke([[150, -360 + k * 80], [150 + 18 * Math.cos(k * 2 + 1), -360 + k * 80 + 18 * Math.sin(k * 2 + 1)]], 4); }
    shape(rr(-170, -170, 340, 130, 10), { fill: '#c9b28a', lw: 5, shade: () => { for (let k = 0; k < 8; k++) stroke([[-170, -160 + k * 16], [170, -160 + k * 16]], 2, { line: '#a8946e' }); } });
    for (const lx of [-190, 170]) box(lx, 0, 20, 70, '#6e4426', 4);
  }
  if (kind === 'sixties') {   // a rounder colour set on thin legs, wood and cream
    box(-230, -380, 460, 360, '#c97a3a', 40);
    shape(rr(-190, -350, 300, 230, 60), { fill: '#2a2430', lw: 7, shade: () => { if (on) mire(-180, -340, 280, 210, t); } });
    for (let k = 0; k < 3; k++) shape(ell(160, -310 + k * 70, 20, 20, 12), { fill: '#f1e3c2', lw: 4 });
    for (const lx of [-180, 170]) stroke([[lx, -20], [lx + (lx < 0 ? -20 : 20), 80]], 8, { line: '#3a2a20' });
  }
  pop();
}

// ———— home: a beige living room with a flat TV and a sofa ————
export function home(t, { glow = 0, clockT = 0 } = {}) {
  wall('#efe0c2', '#e2cfab');
  shape(rect(X0, FLOOR - 120, X1 - X0, 80), { fill: '#c9a978', lw: 6 });
  plank('#a67c52', '#8c6440');
  shape(rr(-80, 420, 360, 440, 14), { fill: '#f6efe0', lw: 7 }); stroke([[100, 420], [100, 860]], 6); stroke([[-80, 640], [280, 640]], 6);
  shape(ell(860, 440, 70, 70, 36), { fill: '#fff8e8', lw: 7 }); const ma = clockT * .9 - 1.2; stroke([[860, 440], [860 + Math.cos(ma) * 48, 440 + Math.sin(ma) * 48]], 6); stroke([[860, 440], [890, 428]], 7);
  box(940, 1060, 420, 120, '#8f6436', 10); for (const lx of [960, 1320]) box(lx, 1180, 22, 150, '#6e4a26', 4);
  tv(1150, 1060, .8, t, 'flat', true);
  for (let i = 0; i < 4; i++) shape(rr(470 + i * 46, 600 - (i % 2) * 20, 38, 120 + (i % 2) * 20, 6), { fill: ['#c22f3a', '#3f5bd6', '#e9b949', '#2fbf9b'][i], lw: 4 });   // a few books on a shelf
  shape(rect(450, 720, 220, 16), { fill: '#8f6436', lw: 4 });
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}

// ———— the hook: an extreme close-up of the puppet on Baird's tiny orange screen ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1a1210', { boil: 0 });
  const fl = .85 + .15 * Math.sin(t * 40) * (hash(Math.floor(t * 24)) > .3 ? 1 : .4);
  push(); translate(540, 900); scale(lerp(1.0, 1.15, u));
  fillOnly(ell(0, 0, 420, 360, 40), 'rgba(255,120,40,.18)', { boil: .4 });
  shape(rr(-300, -260, 600, 520, 30), { fill: '#3a2414', lw: 10 });
  shape(rr(-260, -220, 520, 440, 16), { fill: `rgba(255,110,40,${fl})`, lw: 6, shade: () => {
    for (let k = 0; k < 30; k++) fillOnly(rect(-260, -220 + k * (440 / 30), 520, 5), 'rgba(80,20,0,.35)', { boil: 0 });   // 30 lines, like Baird's image
    // the puppet's face, blurry, in dark orange
    fillOnly(ell(0, 20, 150, 180, 30), 'rgba(120,30,0,.55)', { boil: .5 }); fillOnly(ell(-55, -20, 26, 20, 12), 'rgba(40,0,0,.8)', { boil: .5 }); fillOnly(ell(55, -20, 26, 20, 12), 'rgba(40,0,0,.8)', { boil: .5 });
    fillOnly(rr(-60, 80, 120, 26, 12), 'rgba(40,0,0,.7)', { boil: .5 }); fillOnly(ell(0, -160, 170, 60, 20), 'rgba(80,10,0,.6)', { boil: .5 }); } });
  pop();
  push(); translate(540, 340); scale(.95 + .05 * Math.sin(t * 6));
  text('LA PREMIÈRE STAR', 0, 0, { font: '400 78px Bungee', fill: '#ffe24a', outlineW: 14 });
  text('DE LA TÉLÉ ?', 0, 96, { font: '400 92px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}

// ———— w1: Germany 1884 — Nipkow's student room on Christmas Eve, the spinning disc ————
function nipkowDisc(x, y, s, t, spin = 0) {
  push(); translate(x, y); scale(s);
  box(-20, 0, 40, 160, '#6e4426', 4); box(-120, 150, 240, 30, '#5b341d', 6);
  push(); rotate(spin);
  shape(ell(0, 0, 200, 200, 48), { fill: '#c9a46a', lw: 7, shade: () => { fillOnly(ell(-40, -50, 120, 120, 30), 'rgba(255,255,255,.16)', { boil: .2 }); for (let k = 0; k < 3; k++) stroke(ell(0, 0, 60 + k * 50, 60 + k * 50, 30), 2, { line: 'rgba(90,60,20,.25)' }); } });
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, r = 175 - k * 4.2; dot(Math.cos(a) * r, Math.sin(a) * r, 7, '#2a1a10'); }   // the spiral of holes
  shape(ell(0, 0, 22, 22, 14), { fill: '#6e6878', lw: 5 });
  pop();
  stroke([[0, 0], [70 * Math.cos(spin * 3), 70 * Math.sin(spin * 3)]], 8, { line: '#4a4250' }); shape(ell(70 * Math.cos(spin * 3), 70 * Math.sin(spin * 3), 14, 14, 10), { fill: '#c22f3a', lw: 4 });   // the crank
  pop();
}
export function w1(t) {
  wall('#2f5a4a'); for (let r = 0; r < 14; r++) for (let c = 0; c < 12; c++) dot(-700 + c * 180 + (r % 2) * 90, -100 + r * 110, 6, '#3f6a5a');   // patterned wallpaper
  shape(rr(-240, 440, 340, 420, 10), { fill: '#1d2a4a', lw: 7, shade: () => { for (let i = 0; i < 18; i++) dot(-220 + hash(i) * 300, 460 + hash(i + 3) * 380, 3 + 3 * hash(i + 5), '#fff6dc'); fillOnly(rect(-240, 760, 340, 100), '#e9ecef', { boil: .2 }); } });   // a snowy night outside
  stroke([[-70, 440], [-70, 860]], 6); stroke([[-240, 650], [100, 650]], 6);
  // a Christmas tree with candles (he had the idea on Christmas Eve 1883)
  push(); translate(260, FLOOR - 40); for (const [w, yy] of [[170, -40], [130, -200], [90, -340]]) shape([[-w, yy], [0, yy - 190], [w, yy]], { fill: '#2f6b4a', lw: 6 }); shape(rect(-20, -40, 40, 40), { fill: '#6b3a1e', lw: 5 });
  for (let i = 0; i < 7; i++) { const cx = -120 + hash(i) * 240, cy = -100 - hash(i + 7) * 380; if (Math.abs(cx) < 140 - (-(cy) / 4)) { shape(rr(cx - 4, cy - 20, 8, 20, 2), { fill: '#f6efe0', lw: 2 }); dot(cx, cy - 28, 6 + Math.sin(t * 9 + i), '#ffb23f'); } } shape([[0, -560], [12, -530], [-12, -530]], { fill: '#e9b949', lw: 3 }); pop();
  plank('#5a3a24', '#4a2e1c');
  // the student's desk: papers with sketches of the disc, an oil lamp, books
  box(760, 1150, 460, 30, '#6e4426', 6); for (const lx of [780, 1190]) box(lx, 1178, 18, 160, '#5b341d', 4);
  for (let i = 0; i < 3; i++) { push(); translate(820 + i * 70, 1140); rotate(-.1 + i * .1); shape(rr(-40, -50, 80, 56, 3), { fill: '#f6efe0', lw: 3, shade: () => stroke(ell(0, -22, 18, 18, 14), 2) }); pop(); }
  shape(rr(1110, 1040, 40, 110, 10), { fill: '#e9b949', lw: 4 }); fillOnly(ell(1130, 1020, 60, 60, 20), 'rgba(255,200,90,.25)', { boil: .4 }); shape(spline([[1130, 990], [1142, 1024], [1130, 1040], [1118, 1024]]), { fill: '#ffb23f', lw: 3 });
  // the disc on the floor stand, in front (the insert, and Malik spins it)
  const spin = ACT.id === 'a2' ? ACT.u * 40 : t * .4;
  nipkowDisc(960, 1000, .9, t, spin);
  figure(1260, FLOOR - 30, .7, t, { era: 'victorian', hat: null, top: '#3a3340', topS: '#2a2430', skin: '#f2c9a0', hairC: '#3a2416', beardC: '#3a2416', face: -1, arms: -.8 });   // Paul Nipkow, a 23-year-old student
}

// ———— w2: London 1926 — Baird's attic in Soho, the puppet under the hot lamps ————
export function stookyBill(x, y, s, t, holds = false) {
  push(); translate(x, y); scale(s);
  box(-80, -20, 160, 26, '#7a4a24', 6); for (const lx of [-70, 54]) box(lx, 0, 16, 110, '#5b341d', 4); box(-80, -180, 20, 170, '#7a4a24', 4);   // a chair
  shape(spline([[-60, -20], [60, -20], [50, -170], [-50, -170]]), { fill: '#3a3a5a', lw: 5 });   // a little jacket
  shape(ell(0, -240, 62, 72, 24), { fill: '#e9c49a', lw: 6, shade: () => fillOnly(ell(30, -220, 30, 50, 12), 'rgba(120,60,30,.18)', { boil: .2 }) });
  shape([...arc(0, -270, 66, 50, Math.PI, TAU, 14), [66, -266], [-66, -266]], { fill: '#2a1a10', lw: 5 });   // painted hair
  for (const ex of [-22, 22]) { shape(ell(ex, -250, 13, 10, 10), { fill: '#fff', lw: 3 }); dot(ex + 3, -248, 4); }
  fillOnly(ell(-34, -214, 12, 8, 10), 'rgba(230,110,100,.6)', { boil: .2 }); fillOnly(ell(34, -214, 12, 8, 10), 'rgba(230,110,100,.6)', { boil: .2 });
  shape(rr(-24, -210, 48, 12, 4), { fill: '#7a2a2a', lw: 3 }); stroke([[-24, -198], [-24, -170]], 3); stroke([[24, -198], [24, -170]], 3);   // a ventriloquist's hinged jaw
  shape(noodle([40, -150], [80, -80], -10, 22, 18), { fill: '#3a3a5a', lw: 4 }); shape(ell(84, -74, 14, 12, 10), { fill: '#e9c49a', lw: 3 });
  if (holds) remote(96, -96, .32, .4, t);
  pop();
}
export function w2(t) {
  wall('#8a6a52'); for (let r = 0; r < 20; r++) for (let c = 0; c < 12; c++) stroke(rr(-800 + c * 230 + (r % 2) * 115, -200 + r * 80, 220, 72, 6), 3, { line: '#7a5a44' });
  shape([[X0, 300], [X1, 300], [X1, 360], [X0, 360]], { fill: '#5b341d', lw: 6 }); for (const x of [-300, 300, 900, 1500]) shape([[x - 30, 360], [x + 30, 360], [x + 20, 900], [x - 20, 900]], { fill: '#6e4426', lw: 5 });   // roof beams of the attic
  shape(rr(-200, 440, 300, 240, 10), { fill: '#8a9aaa', lw: 7, shade: () => { for (const [x, h] of [[-180, 120], [-90, 180], [10, 140]]) fillOnly(rect(x, 680 - h, 70, h), '#5a6a7a', { boil: .2 }); for (const x of [-170, -70, 30]) fillOnly(rect(x, 680 - 220, 16, 60), '#4a5a6a', { boil: .2 }); } });   // London chimneys
  plank('#5a3a24', '#4a2e1c');
  // the hot lamps, the cardboard scanning disc, bicycle lenses, a tea chest, wires
  for (const lx of [700, 1240]) { stroke([[lx, FLOOR - 40], [lx, 760]], 8); shape(rr(lx - 50, 700, 100, 70, 10), { fill: '#e9ecef', lw: 5 }); fillOnly([[lx - 40, 770], [lx + 40, 770], [lx + 160 * (lx < 1000 ? 1 : -1), 1200], [lx - 120 * (lx < 1000 ? -1 : 1), 1200]], 'rgba(255,240,180,.16)', { boil: .3 }); }
  box(-260, 1120, 360, 220, '#b8874f', 8); text('TEA', -80, 1240, { font: '800 40px "Baloo 2"', fill: '#5b341d' });
  push(); translate(-80, 1000); rotate(t * 3); shape(ell(0, 0, 110, 110, 30), { fill: '#d8c8a8', lw: 5 }); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = 95 - k * 3; dot(Math.cos(a) * r, Math.sin(a) * r, 6, '#3a2414'); } pop();
  stroke(spline([[100, 1100], [300, 1180], [500, 1080], [700, 1160]], false), 4, { line: '#c22f3a' });
  // the receiver: a tiny orange screen in a wooden box (insert), the puppet on its chair
  box(860, 1060, 200, 120, '#6e4426', 8); const fl = .8 + .2 * Math.sin(t * 40);
  shape(rr(890, 1080, 100, 70, 6), { fill: `rgba(255,110,40,${fl})`, lw: 4, shade: () => { for (let k = 0; k < 10; k++) fillOnly(rect(890, 1080 + k * 7, 100, 2), 'rgba(80,20,0,.4)', { boil: 0 }); fillOnly(ell(940, 1116, 18, 24, 10), 'rgba(80,10,0,.6)', { boil: .3 }); } });
  const holds = ACT.id !== 'b3' || ACT.u < .55, fly = ACT.id === 'b3' ? clamp((ACT.u - .55) / .45) : 0;
  stookyBill(1150, FLOOR - 120, .95, t, holds);
  if (fly > 0) { remote(1240 + fly * 400, 1120 - Math.sin(fly * Math.PI) * 300, .32, fly * 8, t); for (let k = 1; k < 4; k++) stroke([[1240 + fly * 400 - k * 30, 1120 - Math.sin(fly * Math.PI) * 300], [1240 + fly * 400 - k * 30 - 20, 1120 - Math.sin(fly * Math.PI) * 300]], 3, { line: '#fff' }); }
  figure(560, FLOOR - 30, .7, t, { era: 'thirties', hat: null, top: '#5a4a3a', skin: '#f2c9a0', hairC: '#c98a4a', glasses: 1, face: 1, arms: -.9 });   // John Logie Baird
  figure(1350, FLOOR - 50, .64, t, { era: 'thirties', skin: '#f2c9a0', face: -1 });   // a visitor of January 1926
}

// ———— w3: France, the 1950s — the TV becomes the family's evening ————
export function w3(t) {
  wall('#d8c8a8'); for (let r = 0; r < 18; r++) for (let c = 0; c < 12; c++) { const x = -700 + c * 180 + (r % 2) * 90, y = -100 + r * 100; shape([[x, y - 20], [x + 14, y], [x, y + 20], [x - 14, y]], { fill: '#c9a46a', lw: 0, stroke: false }); }   // diamond wallpaper
  shape(rr(-240, 440, 320, 400, 10), { fill: '#5a6a8a', lw: 7, shade: () => fillOnly(ell(-60, 520, 50, 50, 16), '#f6efe0', { boil: .2 }) }); for (const x of [-250, 80]) shape(rr(x - 30, 420, 60, 460, 20), { fill: '#c22f3a', lw: 5 });   // night window, curtains
  plank('#8a5a34', '#6e4426'); shape(ell(540, FLOOR + 100, 520, 110, 30), { fill: '#a83a2a', lw: 6, shade: () => stroke(ell(540, FLOOR + 100, 440, 80, 30), 3, { line: '#e9b949' }) });   // a round rug
  // the TV console (insert) on the right, the family on a sofa on the left watching it
  tv(1050, FLOOR - 70, .9, t, 'fifties', true);
  // the wired remote: a box on a cable running across the floor to the TV
  const rx = 820, ry = FLOOR - 30;
  stroke(spline([[rx + 30, ry], [900, ry + 40], [980, ry + 10], [1000, FLOOR - 120]], false), 5);
  shape(rr(rx - 40, ry - 40, 80, 50, 8), { fill: '#e9d7a8', lw: 5 }); for (let k = 0; k < 2; k++) shape(ell(rx - 14 + k * 28, ry - 16, 10, 10, 10), { fill: '#3a3340', lw: 3 }); text('ZOOM', rx, ry + 2, { font: '800 14px "Baloo 2"', fill: '#5b341d' });
  box(-260, 1180, 520, 110, '#3f7f6a', 30); box(-280, 1080, 560, 130, '#357060', 30);   // sofa
  const sh = ACT.id === 'c2' ? 1 : 0;
  figure(-170, FLOOR - 60, .66, t, { era: 'fifties', skin: '#f2c9a0', hairC: '#5a3a24', face: 1, arms: sh ? -2.4 : 0 });
  figure(-40, FLOOR - 60, .64, t, { era: 'f_lady', top: '#e8a0b0', skin: '#f2c9a0', hairC: '#c9862a', face: sh ? -1 : 1, arms: sh ? -2.4 : 0 });
  figure(90, FLOOR - 60, .6, t, { era: 'vlady', top: '#5a4a6a', hat: null, skin: '#f2c9a0', hairC: '#d8d8d8', face: 1 });
  if (sh) for (const [fx, fy] of [[-70, -780], [40, -690]]) { push(); translate(fx, FLOOR + fy); text('CHUT !', 0, 0, { font: '400 40px Bungee', fill: '#fff', outlineW: 8 }); pop(); }
}

// ———— w4: France 1967 — colour arrives (orange, brown, the test card) ————
export function w4(t) {
  wall('#e8a04a'); for (let r = 0; r < 12; r++) for (let c = 0; c < 10; c++) { const x = -700 + c * 220 + (r % 2) * 110, y = -100 + r * 150; shape(ell(x, y, 46, 46, 16), { fill: '#d98a3a', lw: 0, stroke: false }); shape(ell(x, y, 22, 22, 12), { fill: '#c86a2a', lw: 0, stroke: false }); }   // round 60s pattern
  shape(rr(260, 520, 260, 220, 10), { fill: '#fff', lw: 6 }); text('OCTOBRE 1967', 390, 580, { font: '800 30px "Baloo 2"', fill: '#c22f3a' }); text('1', 390, 670, { font: '400 90px Bungee', fill: '#2a2430' });   // the calendar: 1 October 1967
  plank('#7a4a24', '#5b341d'); shape(rr(-200, FLOOR + 40, 900, 200, 30), { fill: '#e9c46a', lw: 6, shade: () => { for (let k = 0; k < 8; k++) stroke([[-180 + k * 110, FLOOR + 50], [-180 + k * 110, FLOOR + 230]], 3, { line: '#c9a44a' }); } });   // a shag rug
  // the colour TV on its thin legs, the remote on top of it (insert / Malik catches it)
  tv(1050, FLOOR - 110, .9, t, 'sixties', true);
  const got = ACT.id === 'd2' && ACT.u > .5;
  if (!got) remote(1080, FLOOR - 110 - 380 * .9 - 30, .3, Math.PI / 2, t);
  // a lamp, an armchair, a couple of 1967
  stroke([[-150, FLOOR - 40], [-150, 800]], 6); shape([[-220, 800], [-80, 800], [-110, 700], [-190, 700]], { fill: '#f1e3c2', lw: 5 }); fillOnly(ell(-150, 840, 140, 80, 20), 'rgba(255,230,160,.25)', { boil: .3 });
  box(-60, 1120, 300, 200, '#8a3a2a', 40);
  figure(40, FLOOR - 60, .66, t, { era: 'fifties', top: '#c86a2a', topS: '#a85a1a', pants: '#5b341d', skin: '#f2c9a0', hairC: '#3a2416', face: 1 });
  figure(1330, FLOOR - 40, .64, t, { era: 'f_lady', top: '#3fb6a0', skin: '#e7b48c', hairC: '#1d1410', face: -1 });
}
