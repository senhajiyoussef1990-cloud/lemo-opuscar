// scenes.js — « L'histoire de l'interrupteur » (formule DÉFI) : Papy parie que Malik ne saura pas allumer la lumière à l'ancienne.
// Les réverbères à gaz (Londres, 1807), l'interrupteur qui claque (Newcastle, 1884), la poire électrique (vers 1900), le détecteur de mouvement (aujourd'hui).
// Gag récurrent : à chaque fois que la lumière s'allume, Papy est pris sur le fait (gâteau, bonnet de nuit, danse, sieste) ; à la maison, tout à la fois.
import { clamp, lerp, hash, TAU, ss, back } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = (light, portalOn) => light ? 0 : portalOn ? .3 : .55;
export const ACT = { id: '', u: 0, wmo: 0, wa: -.6, wdx: 0, mad: 0, lit: 1, hide: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;
const C = Math.cos, Sn = Math.sin;



// ———— the props ————
export const DX = 1300;
export function cross(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); for (const a of [.785, -.785]) { push(); rotate(a); shape(rr(-80, -18, 160, 36, 14), { fill: '#e8452f', lw: 7, boil: 0 }); pop(); } pop(); }
export function check(x, y, k = 1) { push(); translate(x, y); scale(back(clamp(k), 2.4)); stroke([[-70, 0], [-20, 50], [80, -60]], 34, { line: INK }); stroke([[-70, 0], [-20, 50], [80, -60]], 22, { line: '#3fd06a' }); pop(); }

export function cake(x, y, s = 1, bite = 0) { push(); translate(x, y); scale(s); shape(rr(-50, -44, 100, 44, 8), { fill: '#f4d8e0', lw: 5 }); shape(rr(-54, -56, 108, 18, 8), { fill: '#fff', lw: 4 }); fillOnly(ell(0, -64, 10, 10, 8), '#e8452f', { boil: 0 }); if (bite) fillOnly(ell(48, -40, 22, 22, 10), 'rgba(0,0,0,0)', { boil: 0 }); pop(); }
// Papy's nightcap: a long striped cone with a pompom, on his head (x, y: top of the head)
export function nightcap(x, y, f = 1, t = 0) { push(); translate(x, y); scale(f, 1);
  shape([[-62, 18], [-40, -30], [20, -70], [110, -40 + 10 * Sn(t * 3)], [60, -10], [56, 22]], { fill: '#3f7fd6', lw: 6, shade: () => { for (let k = 0; k < 4; k++) stroke([[-40 + k * 30, 14], [-10 + k * 30, -50]], 8, { line: '#f4f1ea' }); } });
  shape(ell(116, -36 + 10 * Sn(t * 3), 18, 18, 10), { fill: '#f4f1ea', lw: 5 }); pop(); }
// a darkness helper is in act.js (it works in screen space)
export function bulb(x, y, on = 1, len = 160) { stroke([[x, y - len], [x, y]], 5, { line: '#2a2430' }); shape(rr(x - 22, y - 6, 44, 24, 6), { fill: '#8a8a94', lw: 4 }); shape(ell(x, y + 50, 36, 40, 16), { fill: on ? '#fff4a0' : '#d8d4cc', lw: 5 }); if (on) fillOnly(ell(x, y + 50, 70, 74, 20), 'rgba(255,240,150,.25)', { boil: 0 }); }
export function gasLamp(x, y, on = 1, t = 0) { shape(rect(x - 14, y - 760, 28, 760), { fill: '#2a2430', lw: 5 }); shape(rr(x - 70, y - 780, 140, 20, 6), { fill: '#2a2430', lw: 4 });
  shape([[x - 60, y - 900], [x + 60, y - 900], [x + 44, y - 780], [x - 44, y - 780]], { fill: on ? '#ffe680' : '#5a5a6a', lw: 6 }); shape([[x - 76, y - 900], [x, y - 960], [x + 76, y - 900]], { fill: '#2a2430', lw: 5 });
  if (on) { fillOnly(ell(x, y - 845, 26 + 3 * Sn(t * 13), 30, 12), '#fff', { boil: .3 }); fillOnly(ell(x, y - 845, 200, 200, 30), 'rgba(255,220,120,.18)', { boil: 0 }); } }
export const LAMP = [DX + 180, FLOOR - 40];
// ———— home: the living room (dark while the bet goes on) ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); shape(rr(980, FLOOR - 520, 50, 80, 8), { fill: '#f4f1ea', lw: 5 }); shape(rr(995, FLOOR - 500, 20, 40, 4), { fill: '#d8d4cc', lw: 3 }); }
// ———— the hook: a night street; the lamplighter's pole lights the lamps one by one ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#1d2a4a', { boil: 0 }); for (let k = 0; k < 30; k++) fillOnly(ell((k * 173) % 1080, (k * 97) % 700, 3, 3, 4), '#fff', { boil: 0 });
  for (let k = 0; k < 5; k++) shape(rect(-60 + k * 240, 700 + (k % 2) * 80, 220, 900), { fill: '#3a3048', lw: 7 });
  fillOnly(rect(-2000, 1500, 5000, 3000), '#4a4a5a', { boil: 0 });
  const n = Math.floor(u * 5); for (let k = 0; k < 3; k++) gasLamp(200 + k * 340, 1520, k < n ? 1 : 0, t);
  const lx = 200 + Math.min(2, n) * 340; stroke([[lx + 240, 1500], [lx + 20, 640]], 8, { line: '#a8743a' }); fillOnly(ell(lx + 20, 640, 8, 8, 6), '#ffb03a', { boil: .3 });
  const k = ss(clamp((u - .08) / .25)); push(); translate(540, 200); scale(lerp(.7, 1, k) + .03 * Sn(t * 6));
  text('AVANT L’INTERRUPTEUR…', 0, 0, { font: '400 50px Bungee', fill: '#fff', outlineW: 12 });
  text('UNE PERCHE !', 0, 86, { font: '400 64px Bungee', fill: '#ffe24a', outlineW: 12 }); pop();
}
// ———— w1: London, 1807 — a night street, brick fronts, a bench, the gas lamp ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#1d2a4a', { boil: 0 }); for (let k = 0; k < 40; k++) fillOnly(ell(-800 + (k * 173) % 3300, -100 + (k * 97) % 500, 3, 3, 4), '#fff', { boil: 0 });
  for (let k = 0; k < 9; k++) { const x = -800 + k * 380; shape(rect(x, 200 + (k % 3) * 60, 360, FLOOR), { fill: k % 2 ? '#5a3a3a' : '#4a3040', lw: 7 }); for (let r = 0; r < 3; r++) shape(rect(x + 60, 330 + (k % 3) * 60 + r * 220, 90, 130), { fill: '#2a2438', lw: 4 }); }
  gnd('#4a4a5a'); for (let x = -800; x < X1; x += 90) stroke(ell(x, FLOOR + 20, 40, 14, 8), 3, { line: '#3a3a4a' });
  for (const x of [-200, 2300]) gasLamp(x, FLOOR - 40, 1, t);
  gasLamp(LAMP[0], LAMP[1], ACT.lit, t);
  shape(rr(DX - 420, FLOOR - 200, 300, 26, 6), { fill: '#6e4426', lw: 5 }); for (const d of [-1, 1]) shape(rect(DX - 270 + d * 120 - 8, FLOOR - 180, 16, 140), { fill: '#2a2430', lw: 4 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'georgian', hat: 'tricorn', top: '#4a4a5a', topS: '#3a3a4a', vest: '#a8743a', skin: '#f2c9a0', hairC: '#5a3a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .5 });   // the lamplighter
}
// ———— w2: Newcastle, 1884 — a room with dark wallpaper, the new switch on the wall, a bulb ————
export const SW = [DX + 120, FLOOR - 470];
export function w2(t) {
  wall('#5a3a4a', null); for (let k = 0; k < 24; k++) for (let r = 0; r < 10; r++) fillOnly(ell(-800 + k * 150 + (r % 2) * 75, 160 + r * 130, 10, 16, 6), '#7a4a5a', { boil: 0 });
  fillOnly(rect(X0, FLOOR - 300, X1 - X0, 260), '#4a2a34', { boil: 0 }); plank('#6e4426', '#5a3a1e');
  shape(rr(SW[0] - 60, SW[1] - 90, 120, 180, 12), { fill: '#3a2418', lw: 6 }); shape(ell(SW[0], SW[1], 44, 44, 16), { fill: '#e8dcc0', lw: 5 });
  push(); translate(SW[0], SW[1]); rotate(ACT.lit ? .7 : -.7); shape(rr(-10, -60, 20, 60, 8), { fill: '#2a2430', lw: 4 }); shape(ell(0, -60, 14, 14, 8), { fill: '#2a2430', lw: 4 }); pop();
  bulb(DX - 150, 320, ACT.lit, 260);
  shape(rr(DX - 520, FLOOR - 340, 260, 300, 10), { fill: '#6e4426', lw: 6 }); shape(rr(DX - 500, FLOOR - 400, 220, 70, 30), { fill: '#a83a3a', lw: 5 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'victorian', hat: null, top: '#7a5a2a', topS: '#5a4020', vest: '#e9d7a8', skin: '#f2c9a0', hairC: '#3a2a1e', beardC: '#3a2a1e', face: -1, arms: ACT.wa, mo: mo(), sm: .6 });   // the electrician
}
// ———— w3: around 1900 — a bedroom: the brass bed, the pear switch on its cord ————
export const PEAR = [DX - 20, FLOOR - 470];
export function w3(t) {
  wall('#e8c8c8', null); for (let k = 0; k < 24; k++) stroke([[-800 + k * 150, -1200], [-800 + k * 150, FLOOR - 40]], 10, { line: '#dcb8b8' });
  plank('#8a5a34', '#6e4426');
  shape(rr(DX - 40, FLOOR - 300, 560, 140, 20), { fill: '#f4f1ea', lw: 6 }); shape(rr(DX - 40, FLOOR - 240, 560, 120, 12), { fill: '#7a9ad6', lw: 6 });
  for (const x of [DX - 60, DX + 540]) { stroke([[x, FLOOR - 40], [x, FLOOR - 480]], 10, { line: '#c9a44a' }); fillOnly(ell(x, FLOOR - 490, 16, 16, 8), '#c9a44a', { boil: 0 }); }
  bulb(DX + 250, 300, ACT.lit, 200);
  stroke(spline([[DX + 250, 140], [PEAR[0] + 60, 400], [PEAR[0], PEAR[1] - 40]]), 4, { line: '#2a2430' }); shape(spline([[PEAR[0] - 22, PEAR[1] - 30], [PEAR[0] - 26, PEAR[1] + 20], [PEAR[0], PEAR[1] + 40], [PEAR[0] + 26, PEAR[1] + 20], [PEAR[0] + 22, PEAR[1] - 30], [PEAR[0], PEAR[1] - 44]]), { fill: '#f4ecd8', lw: 4 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'vlady', hat: null, top: '#8a3a6a', topS: '#6e2a52', skin: '#f2c9a0', hairC: '#7a4a24', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the lady
}
// ———— w4: today — a white corridor, the ceiling light, the motion sensor ————
export function w4(t) {
  wall('#eef0f2', null); for (let k = 0; k < 14; k++) stroke([[-800 + k * 260, 140], [-800 + k * 260, FLOOR - 40]], 3, { line: '#dde0e4' });
  plank('#9aa0a8', '#8a9098');
  for (const x of [DX - 400, DX + 100]) { shape(rr(x - 120, 120, 240, 30, 8), { fill: ACT.lit ? '#fffbe0' : '#c8ccd0', lw: 5 }); if (ACT.lit) fillOnly([[x - 120, 150], [x + 120, 150], [x + 300, FLOOR - 40], [x - 300, FLOOR - 40]], 'rgba(255,250,210,.18)', { boil: 0 }); }
  shape(ell(DX + 260, 420, 40, 26, 12), { fill: '#f4f4f4', lw: 5 }); fillOnly(ell(DX + 260, 428, 6, 6, 4), ACT.lit ? '#e8452f' : '#6a6a74', { boil: 0 });
  shape(rr(DX - 140, FLOOR - 720, 260, 680, 8), { fill: '#7a9ab8', lw: 6 }); fillOnly(ell(DX + 90, FLOOR - 380, 12, 12, 6), '#c9a44a', { boil: 0 });
  if (!VIEW.ins) figure(WIT_X + 100 + ACT.wdx, FLOOR - 30, .8, t, { era: 'modern', top: '#2f6a5a', topS: '#245a4a', skin: '#b8784a', hairC: '#1d1820', face: -1, arms: ACT.wa, mo: mo(), sm: .7 });   // the caretaker
}
// ———— the insert: inside a switch: the lever, the spring, the contact that snaps shut ————
export function clicIns(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  text('LE « CLIC »', 540, 210, { font: '400 72px Bungee', fill: '#c8642a', outlineW: 0 }); text('C’EST UN RESSORT !', 540, 290, { font: '400 46px Bungee', fill: '#2a2430', outlineW: 0 });
  const snap = u > .5 ? 1 : 0, pre = ss(clamp(u / .5)) * .4;
  push(); translate(540, 860); shape(rr(-320, -260, 640, 520, 30), { fill: '#f4f1ea', lw: 8 });
  shape(rr(-220, 140, 120, 40, 8), { fill: '#c9a44a', lw: 5 }); shape(rr(100, 140, 120, 40, 8), { fill: '#c9a44a', lw: 5 });
  push(); translate(-160, 140); rotate(snap ? -.02 : -.5 + pre * .2); shape(rr(0, -16, 300, 24, 8), { fill: '#b8bcc4', lw: 5 }); pop();
  const sp = []; for (let k = 0; k <= 12; k++) sp.push([-40 + k * 10, -120 + (k % 2 ? 18 : -18) - (snap ? 0 : pre * 40)]); stroke(sp, 6, { line: '#7a7a84' });
  push(); translate(0, -180); rotate(snap ? .5 : -.5 + pre); shape(rr(-20, -160, 40, 170, 14), { fill: '#3a3340', lw: 5 }); pop();
  pop();
  if (snap) { fillOnly(ell(540, 500, 120, 120, 30), 'rgba(255,240,150,.6)', { boil: 0 }); push(); translate(540, 1300); scale(back(clamp((u - .5) / .1), 2.4)); text('CLIC !', 0, 0, { font: '400 90px Bungee', fill: '#ffd23a', outlineW: 12 }); pop(); }
}
export function titleProp(t) { shape(rr(-50, 90, 100, 150, 14), { fill: '#f4f1ea', lw: 6 }); shape(rr(-18, 120, 36, 70, 8), { fill: '#d8d4cc', lw: 4 }); }
