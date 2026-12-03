// scenes.js — « L'histoire de l'aspirateur » (formule COURSE-POURSUITE) : le robot aspirateur avale la chaussette de Malik
// et saute dans le livre ; on le poursuit de 1869 (l'aspirateur à manivelle) à 1901 (la machine de Booth tirée par un cheval)
// et à 1908 (le concierge Spangler et sa taie d'oreiller). Un événement par époque (la chaussette ressort par derrière,
// le cheval qui a peur du bruit, le sac qui explose en poussière), des plans variés (salon, schéma, rue, travelling le long du tuyau,
// magasin la nuit), un gag récurrent qui monte (le robot vole la chaussette, de plus en plus effronté, jusqu'à la maison).
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground } from './worlds.js';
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
export function sock(x, y, s = 1, a = 0) {   // Malik's red sock
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-16, -60], [16, -60], [18, 20], [50, 34], [54, 56], [10, 60], [-14, 40]]), { fill: '#e8352a', lw: 5, shade: () => { stroke([[-16, -44], [16, -44]], 4, { line: '#fff' }); stroke([[-16, -32], [16, -32]], 4, { line: '#fff' }); } });
  pop();
}
// the robot vacuum: a round puck seen a little from above, a bumper, a blue light; the sock dangling from its mouth when it has it
export function robot(x, y, s = 1, t = 0, { sockIn = false, face = 1, eyes = 1 } = {}) {
  push(); translate(x, y); scale(s * face, s);
  fillOnly(ell(0, 6, 150, 26, 20), 'rgba(20,10,30,.2)', { boil: .3 });
  shape([[-140, -10], [-140, -50], [140, -50], [140, -10]], { fill: '#3a3a44', lw: 6 });
  shape(ell(0, -50, 140, 40, 30), { fill: '#e8eaee', lw: 6, shade: () => fillOnly(ell(-40, -60, 50, 12, 14), 'rgba(255,255,255,.6)', { boil: .2 }) });
  shape(ell(20, -54, 40, 14, 14), { fill: '#c8ccd4', lw: 4 }); dot(80, -56, 8, Math.sin(t * 8) > 0 ? '#5ef2ff' : '#2a8aa0');
  if (eyes) for (const ex of [90, 120]) { shape(ell(ex, -30, 10, 12, 10), { fill: '#fff', lw: 3 }); dot(ex + 3, -30, 4); }   // two little mischievous eyes on the bumper
  pop();
  if (sockIn) sock(x + 150 * s * face, y - 20 * s, .5 * s, (face > 0 ? 1.4 : -1.4) + .2 * Math.sin(t * 12));
}
function rug(x, y, w, c1, c2) { shape(ell(x, y, w, w * .16, 30), { fill: c1, lw: 6, shade: () => stroke(ell(x, y, w * .8, w * .12, 30), 6, { line: c2 }) }); }
export function home(t, { glow = 0, clockT = 0 } = {}) {
  wall('#efe0c2', '#e2cfab');
  shape(rect(X0, FLOOR - 120, X1 - X0, 80), { fill: '#c9a978', lw: 6 });
  plank('#a67c52', '#8c6440');
  shape(rr(-80, 420, 360, 440, 14), { fill: '#f6efe0', lw: 7 }); stroke([[100, 420], [100, 860]], 6); stroke([[-80, 640], [280, 640]], 6);
  shape(ell(560, 330, 60, 60, 30), { fill: '#fff8e8', lw: 7 }); const ma = clockT * .9 - 1.2; stroke([[560, 330], [560 + Math.cos(ma) * 40, 330 + Math.sin(ma) * 40]], 6); stroke([[560, 330], [586, 320]], 7);
  for (let i = 0; i < 4; i++) shape(rr(470 + i * 46, 600 - (i % 2) * 20, 38, 120 + (i % 2) * 20, 6), { fill: ['#c22f3a', '#3f5bd6', '#e9b949', '#2fbf9b'][i], lw: 4 });
  shape(rect(450, 720, 220, 16), { fill: '#8f6436', lw: 4 });
  box(940, 1060, 420, 120, '#8f6436', 10); for (const lx of [960, 1320]) box(lx, 1180, 22, 150, '#6e4a26', 4);   // a low table
  shape(rr(1240, 1290, 160, 50, 12), { fill: '#3a3a44', lw: 5 }); dot(1320, 1300, 6, '#7aff8a');   // the robot's dock
  rug(560, FLOOR + 90, 520, '#3f7f9a', '#e9b949');
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}

// ———— London 1901: Booth's machine — a big red box on a horse-drawn cart, a petrol engine puffing, hoses up through the windows ————
export function booth(x, y, s, t, { bang = 0 } = {}) {
  push(); translate(x, y); scale(s);
  for (const wx of [-220, 220]) { shape(ell(wx, -70, 70, 70, 20), { fill: '#6e4426', lw: 6 }); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + t * .2; stroke([[wx, -70], [wx + Math.cos(a) * 64, -70 + Math.sin(a) * 64]], 4); } }
  box(-300, -200, 600, 60, '#5b341d', 6);
  box(-280, -520, 560, 320, '#c22f3a', 14); text('VACUUM CLEANER', 0, -430, { font: '800 40px "Baloo 2"', fill: '#f6efe0' }); for (let k = 0; k < 3; k++) shape(ell(-150 + k * 150, -300, 40, 40, 14), { fill: '#e9b949', lw: 5 });
  box(160, -640, 60, 120, '#3a3340', 6);   // the exhaust stack
  for (let k = 0; k < 4; k++) { const a = ((t * 1.2 + k / 4) % 1), r = 30 + 70 * a + 60 * bang; fillOnly(ell(190 + 40 * a, -660 - 220 * a, r, r * .8, 14), `rgba(${bang ? 80 : 160},${bang ? 80 : 160},${bang ? 90 : 170},${.6 * (1 - a)})`, { boil: .5 }); }
  pop();
}
export function horse(x, y, s, t, { rear = 0, face = -1 } = {}) {
  push(); translate(x, y); scale(s * face, s); rotate(-.5 * rear);
  for (const lx of [-150, -100, 110, 160]) { const k = lx > 0 ? rear : 0; stroke([[lx, -280], [lx + 10 - 60 * k, -20 - 140 * k]], 22, { line: '#7a4a24' }); }
  shape(ell(0, -330, 210, 90, 30), { fill: '#8a5a34', lw: 6 });
  shape(spline([[160, -380], [230, -520], [300, -560], [340, -520], [280, -440], [210, -330]]), { fill: '#8a5a34', lw: 6 });
  shape(ell(310, -540, 60, 34, 16, -.5), { fill: '#8a5a34', lw: 6 }); dot(300, -560, 7);
  shape(spline([[180, -480], [230, -580], [260, -540], [220, -440]]), { fill: '#3a2416', lw: 5 });   // the mane
  shape(spline([[-200, -360], [-280, -300], [-260, -200], [-220, -310]]), { fill: '#3a2416', lw: 5 });
  pop();
}
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#c8d0d8', { boil: 0 });
  push(); translate(540, 1000); scale(lerp(.82, .9, u));
  for (let i = 0; i < 4; i++) { const bx = -700 + i * 380; shape(rect(bx, -1100, 370, 1100), { fill: ['#a85a3a', '#c8a888', '#9a6a4a', '#c0b098'][i], lw: 6 }); for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) shape(rr(bx + 60 + k * 170, -1040 + r * 230, 100, 150, 6), { fill: '#e8e0c8', lw: 4 }); }
  ground('#8a8278');
  stroke(spline([[200, -620], [320, -800], [360, -900]], false), 26, { line: '#3a3340' }); stroke(spline([[-40, -560], [-160, -760], [-200, -900]], false), 26, { line: '#3a3340' });
  booth(60, 120, .9, t); horse(-560, 120, .8, t, { face: -1 });
  pop();
  push(); translate(540, 300); scale(.95 + .05 * Math.sin(t * 6));
  text('UN ASPIRATEUR', 0, 0, { font: '400 80px Bungee', fill: '#fff', outlineW: 14 });
  text('TIRÉ PAR UN CHEVAL ?!', 0, 100, { font: '400 64px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: Chicago 1869 — a Victorian parlour, a big patterned carpet, McGaffey's « Whirlwind » with its hand crank ————
export function whirlwind(x, y, s, t, { crank = 0 } = {}) {
  push(); translate(x, y); scale(s);
  shape([[-90, 0], [90, 0], [70, -40], [-70, -40]], { fill: '#3a3340', lw: 5 });   // the nozzle on the floor
  box(-90, -300, 180, 260, '#a8743f', 12); for (let k = 0; k < 4; k++) stroke([[-80, -270 + k * 60], [80, -270 + k * 60]], 3, { line: '#7a4a24' });
  stroke([[0, -300], [0, -620]], 14, { line: '#6e4426' }); shape(rr(-50, -650, 100, 40, 14), { fill: '#6e4426', lw: 5 });   // the handle
  push(); translate(0, -360); shape(ell(0, 0, 50, 50, 16), { fill: '#8a8f98', lw: 5 }); const a = crank; stroke([[0, 0], [Math.cos(a) * 70, Math.sin(a) * 70]], 10, { line: '#3a3340' }); shape(ell(Math.cos(a) * 70, Math.sin(a) * 70, 16, 16, 10), { fill: '#e9b949', lw: 4 }); pop();
  shape(rr(-150, -160, 60, 50, 10), { fill: '#3a3340', lw: 5 });   // the exhaust at the back
  pop();
}
export function w1(t) {
  wall('#7a3a4a'); for (let x = -800; x < X1; x += 120) for (let y = 300; y < FLOOR; y += 120) fillOnly(ell(x + 60, y + 60, 14, 22, 10), '#8a4a5a', { boil: .2 });   // damask wallpaper
  shape(rect(X0, 900, X1 - X0, 40), { fill: '#5b341d', lw: 6 }); shape(rect(X0, 940, X1 - X0, 400), { fill: '#6e4426', lw: 6 });   // wainscot
  plank('#5b341d', '#4a2a16');
  shape(rr(-500, FLOOR - 20, 2400, 300, 20), { fill: '#8a2a3a', lw: 6, shade: () => { for (let k = 0; k < 10; k++) stroke(ell(-300 + k * 240, FLOOR + 110, 80, 40, 16), 5, { line: '#e9b949' }); } });   // the carpet
  shape(rr(1300, 440, 300, 380, 10), { fill: '#e9b949', lw: 8 }); fillOnly(rect(1320, 460, 260, 340), '#c9a46a', { boil: .2 }); fillOnly(ell(1450, 600, 60, 70, 14), 'rgba(60,30,10,.3)', { boil: .2 });   // a portrait
  box(1650, 1000, 300, 340, '#5b341d', 10); shape(ell(1800, 960, 60, 40, 14), { fill: '#e9d7a8', lw: 5 });   // a sideboard, a lamp
  if (!VIEW.ins) whirlwind(1060, FLOOR + 20, 1, t, { crank: on('a3') ? ACT.u * 30 : 0 });
  figure(1460, FLOOR - 20, .7, t, { era: 'victorian', hat: null, top: '#2a2430', vest: '#7a2a2a', skin: '#f2c9a0', hairC: '#5a3a24', beardC: '#5a3a24', face: -1, arms: -.6 });   // Ives McGaffey
}
export function fan(t, u) {   // insert: the box opened like a diagram — the crank turns a fan, the air goes in at the bottom with the dust and out at the back
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 }); for (let k = 0; k < 30; k++) stroke([[0, k * 70], [1080, k * 70]], 2, { line: 'rgba(90,120,160,.12)' });
  push(); translate(540, 960); scale(1.6);
  shape(rr(-200, -260, 400, 440, 20), { fill: '#d8a868', lw: 7 }); fillOnly(rr(-170, -230, 340, 380, 14), '#fff8e8', { boil: 0 });
  push(); translate(0, -40); rotate(t * 10); for (let k = 0; k < 6; k++) { push(); rotate(k * Math.PI / 3); shape(spline([[0, -10], [90, -30], [110, 0], [60, 20], [0, 10]]), { fill: '#8a8f98', lw: 4 }); pop(); } pop();
  shape(ell(0, -40, 20, 20, 10), { fill: '#3a3340', lw: 4 });
  const k = clamp(u * 1.4);
  for (let i = 0; i < 5; i++) { const a = ((t * 1.5 + i / 5) % 1); dot(-120 + 100 * a, 220 - 240 * a, 7, '#8a7a6a'); }   // dust going in
  for (let i = 0; i < 4; i++) { const a = ((t * 1.5 + i / 4) % 1); stroke([[-200 - 90 * a, 100], [-240 - 90 * a, 100]], 5, { line: '#3f8fe0' }); }
  pop();
  if (k > .3) text('VENTILATEUR', 540, 520, { font: '400 54px Bungee', fill: '#2a2420', outlineW: 0 });
  if (k > .6) text('AIR + POUSSIÈRE', 540, 1380, { font: '400 50px Bungee', fill: '#3f8fe0', outlineW: 10 });
}

// ———— w2: London 1901 — the street, the red machine on its cart, the horse, hoses up into the windows ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#c8d0d8', { boil: 0 });
  for (let i = 0; i < 8; i++) { const bx = -900 + i * 400, c = ['#a85a3a', '#c8a888', '#9a6a4a', '#c0b098'][i % 4]; shape(rect(bx, -800, 390, FLOOR - 40 + 800), { fill: c, lw: 6 });
    for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) { const wy = -700 + r * 300; if (wy > FLOOR - 380) continue; shape(rr(bx + 70 + k * 180, wy, 100, 160, 6), { fill: '#e8e0c8', lw: 4 }); stroke([[bx + 120 + k * 180, wy], [bx + 120 + k * 180, wy + 160]], 3); }
    shape(rr(bx + 140, FLOOR - 300, 110, 260, 6), { fill: '#2a2430', lw: 5 }); }
  ground('#8a8278'); for (let r = 0; r < 6; r++) for (let x = -900; x < X1; x += 60) stroke(arc(x + (r % 2) * 30, FLOOR + r * 60, 26, 10, Math.PI, TAU, 6), 2, { line: '#6a6258' });
  const bang = on('b3', .45) ? clamp((ACT.u - .45) / .2) * (1 - clamp((ACT.u - .8) / .2)) : 0, rear = on('b3', .5) ? Math.sin(clamp((ACT.u - .5) / .4) * Math.PI) : 0;
  // two hoses up the facade into first-floor windows
  stroke(spline([[1380, FLOOR - 420], [1300, 500], [1240, 100], [1220, -80]], false), 24, { line: '#3a3340' }); stroke(spline([[1520, FLOOR - 420], [1640, 600], [1700, 200], [1720, -80]], false), 24, { line: '#3a3340' });
  booth(1450, FLOOR - 20, 1, t, { bang }); horse(1800, FLOOR - 20, .9, t, { rear, face: 1 });
  figure(1100, FLOOR - 30, .7, t, { era: 'thirties', hat: 'bowler', hatC: '#2a2430', top: '#3a3340', skin: '#f2c9a0', hairC: '#3a2416', beardC: '#3a2416', face: -1, arms: -.5 });   // Hubert Booth
  if (bang > 0) text('BANG !', 1650, 500, { font: '400 80px Bungee', fill: '#ffe24a', outlineW: 14 });
}
export function hoseTrack(t, u) {   // the camera climbs the facade along the hose, up to the window where the carpet is being cleaned
  w2(t);
}
export function vignette(t, u) {   // insert: Booth's test, as an old sepia photo — he sucks the plush of a chair through a handkerchief, and coughs
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a1d18', { boil: 0 });
  push(); translate(540, 900); rotate(-.04);
  shape(rr(-420, -420, 840, 840, 20), { fill: '#f1e3c2', lw: 8 }); fillOnly(rect(-380, -380, 760, 700), '#c9a87a', { boil: 0 });
  fillOnly(rect(-380, 120, 760, 200), '#a8865a', { boil: .2 });
  // the plush chair, the man bent over it with the handkerchief
  shape(rr(-60, -60, 300, 220, 30), { fill: '#7a2a2a', lw: 6 }); shape(rr(-40, -260, 260, 220, 30), { fill: '#7a2a2a', lw: 6 });
  shape(rr(-100, -40, 120, 40, 8), { fill: '#f6efe0', lw: 4 });
  // Booth, bent over the seat: his back, his head in profile, the bowler hat, the handkerchief pressed between his mouth and the plush
  shape(spline([[-380, 300], [-330, 60], [-230, -40], [-140, -60], [-120, 40], [-200, 120], [-250, 300]]), { fill: '#3a3340', lw: 6 });
  shape(ell(-90, -70, 70, 64, 18), { fill: '#f2c9a0', lw: 6 }); shape(rr(-160, -170, 130, 40, 10), { fill: '#2a2430', lw: 5 }); shape(ell(-96, -170, 56, 40, 14), { fill: '#2a2430', lw: 5 });
  dot(-70, -84, 7); stroke(spline([[-60, -50], [-30, -40], [-10, -46]], false), 6, { line: '#5a3a24' });
  shape([[-20, -60], [40, -70], [50, -20], [-10, -10]], { fill: '#fbfaf4', lw: 4 });
  const cough = Math.sin(t * 9) > .3;
  if (u > .55) for (let k = 0; k < 4; k++) fillOnly(ell(-60 + k * 30, -110 - k * 40 - (t * 40 % 40), 30, 24, 12), 'rgba(110,90,70,.5)', { boil: .5 });
  fillOnly(rect(-380, -380, 760, 700), 'rgba(120,80,40,.18)', { boil: 0 });
  text('VERS 1901', 0, 370, { font: '800 44px "Baloo 2"', fill: '#5a3a24' });
  pop();
  if (u > .55) text(cough ? 'KOF ! KOF !' : 'KOF !', 760, 560, { font: '400 64px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w3: Ohio 1908 — a department store at night: the janitor's home-made machine, a broom handle, a pillowcase ————
export function spangler(x, y, s, t, { bag = 1, burst = 0 } = {}) {
  push(); translate(x, y); scale(s);
  box(-110, -110, 220, 110, '#8a8f98', 10); for (const wx of [-80, 80]) shape(ell(wx, 0, 20, 20, 10), { fill: '#3a3340', lw: 4 });   // the tin box, a fan motor inside
  stroke([[0, -110], [-60, -760]], 14, { line: '#c9a46a' });   // the broom handle
  if (bag > 0) shape(spline([[-30, -170], [30, -160], [80, -300], [60, -520], [-20, -560], [-90, -460], [-70, -260]]), { fill: '#f1ece2', lw: 6, shade: () => { stroke([[-60, -480], [50, -470]], 3, { line: 'rgba(0,0,0,.15)' }); fillOnly(ell(0, -360, 40, 60, 12), 'rgba(120,110,100,.25)', { boil: .3 }); } });   // the pillowcase
  pop();
  if (burst > 0) for (let k = 0; k < 12; k++) { const a = k * .52 + .3, r = 60 + 520 * burst * (.6 + .4 * hash(k)); fillOnly(ell(x + Math.cos(a) * r * .8, y - 360 * s + Math.sin(a) * r * .6, 70 + 90 * burst, 60 + 70 * burst, 14), `rgba(150,140,130,${.75 * (1 - .5 * burst)})`, { boil: .5 }); }
}
export function w3(t) {
  wall('#2a2a3a'); for (let x = -800; x < X1; x += 300) { shape(rect(x, 400, 260, 600), { fill: '#3a3a4a', lw: 5 }); for (let k = 0; k < 4; k++) shape(rect(x + 20, 440 + k * 140, 220, 20), { fill: '#4a4a5a', lw: 3 }); }   // empty shelves in the dark
  plank('#3a3036', '#2e262c');
  fillOnly([[700, -200], [900, -200], [1500, FLOOR + 200], [300, FLOOR + 200]], 'rgba(255,240,180,.12)', { boil: .3 });   // the light of one lamp
  stroke([[800, -200], [800, 300]], 5); shape(ell(800, 330, 50, 40, 14), { fill: '#ffe9a8', lw: 5 });
  shape(rr(-500, 1100, 600, 240, 10), { fill: '#5a4a3a', lw: 6 }); shape(rr(-480, 1060, 560, 60, 10), { fill: '#7a6a5a', lw: 5 });   // a counter
  const bu = on('c3', .55) ? clamp((ACT.u - .55) / .3) : ACT.id === 'c4' ? 1 : 0;
  if (!VIEW.ins) spangler(1080, FLOOR - 20, 1, t, { bag: bu > 0 ? 0 : 1, burst: ACT.id === 'c4' ? .25 : bu });
  figure(1500, FLOOR - 30, .7, t, { era: 'thirties', hat: 'cap', hatC: '#3a3340', top: '#5a4a3a', pants: '#3a3340', skin: '#f2c9a0', hairC: '#8a8a8a', beardC: '#8a8a8a', face: -1, arms: -.4 });   // James Spangler, the janitor
}
export function bagShot(t, u) {   // insert: the pillowcase full, bulging, the sock poking out at the top
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2a3a', { boil: 0 });
  fillOnly(ell(540, 1000, 600, 700, 30), 'rgba(255,240,180,.12)', { boil: .3 });
  push(); translate(560, 1380); scale(1.5); spangler(0, 0, 1, t); pop();
  sock(540 + 10 * Math.sin(t * 6), 520, 1.1, .3);
  text('UNE TAIE D’OREILLER', 540, 330, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
}

export function titleProp(t) { robot(0, 30, .3, t, { eyes: 0 }); }
