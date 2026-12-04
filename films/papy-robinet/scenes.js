// scenes.js — « L'histoire du robinet » (formule PANNE) : le robinet de la cuisine fuit ; pour trouver la panne, Malik et
// Papy remontent l'histoire : le robinet de bronze des fontaines de Rome, la pompe du village (vers 1800), le robinet à vis
// et son joint en cuir (Angleterre, vers 1845), le mitigeur (1937). La panne : le joint, usé.
// Gag récurrent : Papy finit trempé, chaque fois un peu plus.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, drip: 1, flow: 0, cab: 0, valve: 0, pump: 0, pumping: 0, full: 0, open: 0, jet: 0, lev: 0, mad: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
const C = Math.cos, Sn = Math.sin;
const WATER = '#5ab8f0', WATER_L = 'rgba(160,220,255,.8)';
export const stream = (x0, y0, x1, y1, w = 14, t = 0) => { stroke(spline([[x0, y0], [lerp(x0, x1, .5) + 6 * Sn(t * 20), lerp(y0, y1, .5)], [x1, y1]]), w, { line: WATER }); stroke(spline([[x0 + 3, y0], [lerp(x0, x1, .5) + 3, lerp(y0, y1, .5)], [x1 + 3, y1]]), w * .35, { line: 'rgba(255,255,255,.6)' }); };
export const drops = (x, y, t, n = 6, spread = 120, a = 1, rise = 0) => { for (let k = 0; k < n; k++) { const ph = (t * 1.8 + hash(k)) % 1, dx = (hash(k + 9) - .5) * spread * 2; const yy = rise ? y - Math.sin(Math.PI * ph) * rise : y + ph * 200; fillOnly(ell(x + dx * (rise ? ph : 1), yy, 9, 13, 8), `rgba(90,184,240,${a * (1 - ph * .5)})`, { boil: .1 }); } };
export const puddle = (x, y, s = 1) => { fillOnly(ell(x, y, 120 * s, 18 * s, 14), 'rgba(90,184,240,.6)', { boil: .2 }); fillOnly(ell(x - 30 * s, y - 4 * s, 40 * s, 5 * s, 8), 'rgba(255,255,255,.5)', { boil: .2 }); };
export function drip(x, y, t, rate = 1.2) { const ph = (t * rate) % 1; fillOnly(ell(x, y + ph * ph * 300, 8, 12, 6), WATER, { boil: 0 }); if (ph > .9) fillOnly(ell(x, y + 300, 22, 5, 6), WATER_L, { boil: 0 }); }
export function stopcock(x, y, s = 1, open = 1) {   // Rome: a bronze cylinder on the lead pipe, a T handle turned a quarter
  push(); translate(x, y); scale(s);
  shape(rr(-200, -18, 400, 36, 14), { fill: '#7a7a82', lw: 5 });
  shape(rr(-50, -60, 100, 120, 20), { fill: '#b8862e', lw: 6, shade: () => fillOnly(rect(-40, -50, 20, 100), 'rgba(255,255,255,.25)', { boil: .1 }) });
  push(); translate(0, -60); rotate(open ? 0 : Math.PI / 2); stroke([[0, 0], [0, -50]], 12, { line: '#8a6a2a' }); shape(rr(-50, -64, 100, 22, 8), { fill: '#b8862e', lw: 5 }); pop();
  pop(); }
export function fountain(x, y, s = 1, t = 0, flow = 1) {   // Rome: a stone basin, a lion-head spout on a pillar
  push(); translate(x, y); scale(s);
  shape(rr(-60, -520, 120, 520, 10), { fill: '#d8cdb0', lw: 6 }); shape(ell(0, -400, 54, 54, 16), { fill: '#c9a44a', lw: 5, shade: () => { fillOnly(ell(-16, -410, 7, 7, 6), INK, { boil: 0 }); fillOnly(ell(16, -410, 7, 7, 6), INK, { boil: 0 }); fillOnly(ell(0, -376, 16, 10, 8), INK, { boil: 0 }); } });
  shape(rr(-260, -180, 520, 180, 16), { fill: '#e3d8bc', lw: 7, shade: () => fillOnly(rect(-240, -170, 480, 40), WATER, { boil: .2 }) });
  pop();
  if (flow) stream(x, y - 376 * s, x + 40 * s, y - 160 * s, 14 * s, t);
}
export function pump(x, y, s = 1, t = 0, ph = 0) {   // a village pump: a cast-iron column, a long handle, a spout over a bucket
  push(); translate(x, y); scale(s);
  shape(rr(-50, -560, 100, 560, 20), { fill: '#3f6a5a', lw: 6, shade: () => fillOnly(rect(-40, -540, 18, 520), 'rgba(255,255,255,.15)', { boil: .1 }) });
  shape(ell(0, -580, 64, 30, 14), { fill: '#3f6a5a', lw: 5 });
  shape([[40, -380], [150, -400], [150, -370], [40, -350]], { fill: '#3f6a5a', lw: 5 });
  push(); translate(-40, -500); rotate(-.5 + .5 * ph); stroke([[0, 0], [-300, 0]], 14, { line: '#2a3a34' }); pop();
  pop(); }
export function bucket(x, y, s = 1, full = 0, t = 0) { push(); translate(x, y); scale(s); shape([[-70, -120], [70, -120], [55, 0], [-55, 0]], { fill: '#a8703a', lw: 5, shade: () => { for (const yy of [-90, -30]) stroke([[-66, yy], [66, yy]], 4, { line: '#5a5a62' }); } }); if (full) fillOnly(ell(0, -118, 66, 10, 8), WATER, { boil: .2 }); stroke(arc(0, -120, 70, 60, Math.PI, TAU, 12), 4, {}); pop(); }
export function screwTap(x, y, s = 1, open = 0) {   // 1845: a brass tap with a cross head on a wall pipe
  push(); translate(x, y); scale(s);
  shape(rr(-150, -20, 150, 40, 10), { fill: '#8a8f98', lw: 5 });
  shape(spline([[-10, -40], [60, -44], [90, -10], [100, 60], [80, 70], [70, 20], [40, 30], [-10, 40]]), { fill: '#c9a44a', lw: 6 });
  stroke([[40, -44], [40, -80 - 10 * open]], 12, { line: '#a8862e' }); push(); translate(40, -90 - 10 * open); rotate(open * 1.2); shape(rr(-50, -10, 100, 20, 8), { fill: '#c9a44a', lw: 5 }); shape(rr(-10, -50, 20, 100, 8), { fill: '#c9a44a', lw: 5 }); pop();
  pop(); }
export function mixer(x, y, s = 1, lev = 0) {   // 1937: one lever for hot and cold
  push(); translate(x, y); scale(s);
  shape(rr(-50, -140, 100, 140, 30), { fill: '#c8ccd4', lw: 6, shade: () => fillOnly(rect(-40, -130, 20, 120), 'rgba(255,255,255,.5)', { boil: .1 }) });
  shape(spline([[-10, -120], [120, -150], [180, -110], [170, -80], [120, -110], [10, -90]]), { fill: '#c8ccd4', lw: 5 });
  fillOnly(ell(-30, -40, 10, 10, 6), '#e8452f', { boil: 0 }); fillOnly(ell(30, -40, 10, 10, 6), '#3f7fe8', { boil: 0 });
  push(); translate(0, -140); rotate(lev * .5); stroke([[0, 0], [0, -110]], 14, { line: '#8a8f98' }); shape(ell(0, -116, 18, 18, 8), { fill: '#c8ccd4', lw: 4 }); pop();
  pop(); }
export function sink(x, y, w = 380, col = '#f4f1ea') { shape(rr(x - w / 2, y - 40, w, 60, 14), { fill: col, lw: 6, shade: () => fillOnly(rr(x - w / 2 + 30, y - 34, w - 60, 20, 8), 'rgba(0,0,0,.12)', { boil: .1 }) }); }
// home: a kitchen sink unit with a tap that drips; under it, the cupboard and the stop valve
export function kitchenTap(x, y, s = 1, { on = 0, t = 0 } = {}) { push(); translate(x, y); scale(s); shape(rr(-24, -150, 48, 150, 12), { fill: '#c8ccd4', lw: 5 }); shape(spline([[-10, -150], [0, -210], [110, -210], [120, -170], [100, -170], [90, -190], [10, -180]]), { fill: '#c8ccd4', lw: 5 }); for (const d of [-1, 1]) shape(rr(d * 50 - 18, -70, 36, 30, 8), { fill: d < 0 ? '#e8452f' : '#3f7fe8', lw: 4 }); pop(); }
export function sinkUnit(x, t) {
  shape(rr(x - 200, FLOOR - 420, 400, 380, 10), { fill: '#e9dcb8', lw: 7, shade: () => { stroke([[x, FLOOR - 410], [x, FLOOR - 50]], 5, {}); for (const d of [-1, 1]) fillOnly(ell(x + d * 30, FLOOR - 250, 8, 8, 6), INK, { boil: 0 }); } });
  if (ACT.cab) { fillOnly(rr(x - 190, FLOOR - 410, 380, 360, 8), '#3a3340', { boil: 0 }); stroke([[x - 60, FLOOR - 410], [x - 60, FLOOR - 140], [x + 60, FLOOR - 140], [x + 60, FLOOR - 410]], 14, { line: '#8a8f98' }); shape(ell(x - 60, FLOOR - 220, 26, 26, 10), { fill: ACT.valve ? '#3f9a6a' : '#e8452f', lw: 5 }); }
  sink(x, FLOOR - 420, 440); kitchenTap(x - 40, FLOOR - 460, 1);
  const sx = x + 66, sy = FLOOR - 640;
  if (ACT.flow === 2) { stream(sx, sy, sx + 160, FLOOR - 800, 26, t); drops(sx + 200, FLOOR - 820, t, 10, 160, 1, 200); }
  else if (ACT.flow === 1) stream(sx, sy, sx + 4, FLOOR - 460, 18, t);
  else if (ACT.drip) drip(sx, sy, t, 1.4);
}
// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); sinkUnit(600, t); }
// ———— the hook: Rome — a bronze stopcock on a lead pipe; a quarter-turn: water / no water ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e3d8bc', { boil: 0 }); for (let k = 0; k < 6; k++) stroke(arc(-60 + k * 240, 1700, 100, 260, Math.PI, TAU, 16), 30, { line: '#c9b890' });
  const open = Math.floor(u * 4) % 2 === 0 ? 1 : 0;
  push(); translate(540, 1000); scale(2.2); stopcock(0, 0, 1, open); pop();
  stroke([[-100, 1000], [100, 1000]], 0, {});
  if (open) { stream(980, 1000, 1080, 1260, 30, t); text('L’EAU PASSE', 540, 1240, { font: '400 54px Bungee', fill: WATER, outlineW: 12 }); }
  else text('PLUS D’EAU', 540, 1240, { font: '400 54px Bungee', fill: '#e8452f', outlineW: 12 });
  push(); translate(540, 330); scale(.95 + .05 * Sn(t * 6));
  text('ROME : UN ROBINET', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('EN BRONZE !', 0, 100, { font: '400 66px Bungee', fill: '#e9b949', outlineW: 14 });
  pop();
}
// ———— w1: Rome — a sunny square, aqueduct arches behind, the fountain with its stopcock; the fountain keeper ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 });
  for (let k = 0; k < 9; k++) shape([[-700 + k * 300, 120], [-700 + k * 300, 520], [-640 + k * 300, 520], [-640 + k * 300 + 10, 300], [-460 + k * 300 - 10, 300], [-460 + k * 300, 520], [-400 + k * 300, 520], [-400 + k * 300, 120]], { fill: '#d8c8a0', lw: 6 });
  shape(rect(-720, 60, 2800, 70), { fill: '#c9b890', lw: 6 });
  shape(rect(X0, 520, X1 - X0, FLOOR - 560), { fill: '#efe2c0', lw: 0 }); for (let k = 0; k < 5; k++) shape(rr(-600 + k * 300, 640, 120, 200, 60), { fill: '#8a5a34', lw: 6 });
  gnd('#d8c8a0'); for (let x = -800; x < X1; x += 180) stroke([[x, FLOOR - 40], [x - 50, 2400]], 4, { line: '#c4b48c' });
  fountain(1420, FLOOR - 40, 1, t, 1); stopcock(1080, FLOOR - 120, .7, 1); stroke([[1220, FLOOR - 120], [1360, FLOOR - 120]], 14, { line: '#7a7a82' });
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'antique', top: '#f1e3c2', topS: '#d6c3a0', belt: '#c22f3a', hat: null, skin: '#d8a070', hairC: '#2a1e14', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the fountain keeper
}
// ———— w2: a village around 1800 — half-timbered houses, the pump on the square, a bucket; the washerwoman ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#bfe0f4', { boil: 0 });
  for (let k = 0; k < 4; k++) { const x = -700 + k * 620; shape(rect(x, 200, 520, FLOOR - 240), { fill: '#efe2c0', lw: 7, shade: () => { for (let j = 0; j < 4; j++) stroke([[x + j * 170, 200], [x + j * 170, FLOOR - 40]], 12, { line: '#6e4426' }); stroke([[x, 520], [x + 520, 520]], 12, { line: '#6e4426' }); } }); shape([[x - 40, 210], [x + 260, -80], [x + 560, 210]], { fill: '#a8503a', lw: 7 }); }
  gnd('#b8a888'); for (let k = 0; k < 30; k++) shape(ell(-700 + (k * 137) % 3000, FLOOR + 40 + (k % 4) * 60, 36, 14, 8), { fill: '#a89878', lw: 3 });
  pump(1350, FLOOR - 40, 1, t, ACT.pump); bucket(1520, FLOOR - 40, 1, ACT.full, t);
  if (ACT.pumping) { stream(1500, FLOOR - 410, 1520, FLOOR - 160, 16, t); }
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'vlady', hat: 'bonnet', hatC: '#f4f1ea', top: '#5a7a4a', topS: '#4a6a3a', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the washerwoman
}
// ———— w3: England, around 1845 — a brass foundry's showroom: brick, shelves of taps, a stone sink with the screw-down tap; the founder ————
export function w3(t) {
  wall('#a8603a', null); for (let r = 0; r < 26; r++) for (let c = 0; c < 18; c++) stroke([[-800 + c * 180 + (r % 2) * 90, -200 + r * 60], [-800 + c * 180 + (r % 2) * 90 + 170, -200 + r * 60]], 3, { line: '#8a4a2c' });
  for (let r = 0; r < 2; r++) { shape(rr(-600, 420 + r * 220, 900, 20, 4), { fill: '#6e4426', lw: 5 }); for (let j = 0; j < 5; j++) screwTap(-540 + j * 180, 400 + r * 220, .5, 0); }
  plank('#5a4a3a', '#4a3a2c');
  shape(rr(1150, FLOOR - 340, 420, 300, 10), { fill: '#a8a090', lw: 7 }); sink(1360, FLOOR - 340, 460, '#c8c0b0');
  stroke([[1700, FLOOR - 640], [1460, FLOOR - 640]], 16, { line: '#8a8f98' }); screwTap(1460, FLOOR - 640, 1, ACT.open);
  if (ACT.jet) { stream(1555, FLOOR - 570, 1100, FLOOR - 760, 22, t); drops(1080, FLOOR - 760, t, 10, 80, 1, 160); } else if (ACT.open) stream(1555, FLOOR - 570, 1560, FLOOR - 360, 16, t); else drip(1555, FLOOR - 575, t, .8);
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#5a4a3a', topS: '#4a3a2c', vest: '#c9a44a', skin: '#f2c9a0', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the founder
}
// the screw-down tap, cut in half: the spindle, the leather washer on its seat; water stops — or seeps
export function tapCutIns(t, u, worn = 0) {
  fillOnly(rect(-2000, -2000, 5000, 6000), worn ? '#e9dcb8' : '#f4e6d0', { boil: 0 });
  push(); translate(540, 980); scale(1.6);
  shape(rr(-300, -40, 600, 160, 20), { fill: '#c9a44a', lw: 8 });   // the body
  fillOnly(rect(-300, 0, 230, 80), WATER, { boil: .2 }); fillOnly(rect(70, 0, 230, 80), worn ? WATER : 'rgba(90,184,240,.15)', { boil: .2 });
  shape(rr(-40, -10, 80, 90, 6), { fill: '#a8862e', lw: 5 });   // the seat wall
  const dn = worn ? 0 : ss(clamp(u / .4)) * 30;
  shape(rr(-20, -330, 40, 260 + dn, 8), { fill: '#a8862e', lw: 5 });   // the spindle
  shape(rr(-70, -80 + dn, 140, 26, 8), { fill: worn ? '#8a5a34' : '#6e4426', lw: 5, shade: () => { if (worn) for (let k = 0; k < 4; k++) stroke([[-60 + k * 36, -78 + dn], [-50 + k * 36, -58 + dn]], 4, { line: '#e9dcb8' }); } });   // the washer
  shape(rr(-120, -360, 240, 30, 10), { fill: '#c9a44a', lw: 6 });
  if (worn) drops(60, -30, t, 4, 30, 1);
  pop();
  text(worn ? 'LE JOINT EST USÉ' : 'LE JOINT EN CUIR', 540, 380, { font: '400 58px Bungee', fill: worn ? '#e8452f' : '#2a2430', outlineW: 0 });
  push(); translate(790, 870); rotate(-.06); text('← LE JOINT', 0, 0, { font: '400 44px Bungee', fill: '#e8452f', outlineW: 0 }); pop();
}
export const tapIns = (t, u) => tapCutIns(t, u, 0);
export const wornIns = (t, u) => tapCutIns(t, u, 1);
// ———— w4: 1937 — a bathroom: tiles, a round mirror, a basin with the new mixer; the student ————
export function w4(t) {
  wall('#e0f0ec', null); for (let r = 0; r < 20; r++) for (let c = 0; c < 26; c++) stroke(rect(-800 + c * 120, -300 + r * 120, 120, 120), 2, { line: '#c8dcd8' });
  shape(ell(1380, 520, 160, 190, 30), { fill: '#c8e0f0', lw: 8 });
  shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: '#f4f1ea', lw: 6 });
  shape(rr(1300, FLOOR - 360, 160, 320, 10), { fill: '#f4f1ea', lw: 6 }); sink(1380, FLOOR - 360, 420);
  mixer(1330, FLOOR - 400, 1, ACT.lev);
  if (ACT.flow) stream(1500, FLOOR - 520, 1510, FLOOR - 380, 16, t);
  if (!VIEW.ins) figure(WIT_X + 60, FLOOR - 30, .8, t, { era: 'thirties', hat: null, top: '#6a5a8a', topS: '#5a4a7a', skin: '#f2c9a0', hairC: '#2a1e14', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the student
}
export function titleProp(t) { push(); scale(.4); kitchenTap(0, 120, 1); pop(); drip(26, 40, t); }
