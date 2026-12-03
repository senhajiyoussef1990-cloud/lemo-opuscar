// scenes.js — « L'histoire de la télécommande » (formule CLASSEMENT) : Malik a encore perdu la télécommande et son dessin animé commence.
// Papy l'emmène voir les télécommandes d'avant ; Malik note chacune. Un événement par époque (le bateau de Tesla qui tourne, Papy qui se prend
// les pieds dans le fil, le soleil qui change de chaîne, les clés de Papy qui zappent), des plans variés (salle d'exposition, vue du dessus du
// salon, gros plan de l'écran et de ses capteurs, coupe du « clicker »), un gag récurrent (le dessin animé que Malik n'arrive jamais à voir ;
// la télécommande était sous Papy depuis le début).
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
const plank = (c, l) => { ground(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const BIG = (s, x, y, c = '#fff', sz = 64, a = 0) => { push(); translate(x, y); rotate(a); text(s, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };

// ———— what's on the screen: off, static, colour bars, a western, the news, Malik's cartoon; the channel number pops in the corner ————
export function screen(x, y, w, h, kind, t, ch = 0) {
  const R = rr(x, y, w, h, Math.min(w, h) * .12);
  if (kind === 'off') { shape(R, { fill: '#3a4048', lw: 5, shade: () => fillOnly(ell(x + w * .3, y + h * .3, w * .18, h * .14, 12), 'rgba(255,255,255,.12)', { boil: .2 }) }); return; }
  shape(R, { fill: kind === 'cartoon' ? '#8fe0ff' : '#c8d0c8', lw: 5, shade: () => {
    if (kind === 'static') for (let k = 0; k < 90; k++) { const f = Math.floor(t * 12); fillOnly(rect(x + hash(k + f * 91) * (w - 12), y + hash(k * 3 + f) * (h - 8), 12, 6), hash(k + f) > .5 ? '#f4f4f4' : '#6a6a6a', { boil: 0 }); }
    if (kind === 'bars') ['#f4f4f4', '#ffe24a', '#5ee0e0', '#5ec05e', '#e05ee0', '#e8452f', '#3f5bd6'].forEach((c, i) => fillOnly(rect(x + i * w / 7, y, w / 7 + 1, h), c, { boil: 0 }));
    if (kind === 'western') { fillOnly(rect(x, y, w, h), '#e8c890', { boil: 0 }); fillOnly(ell(x + w * .7, y + h * .35, w * .08, w * .08, 14), '#fff4c0', { boil: .2 }); fillOnly(rect(x, y + h * .65, w, h * .35), '#b89060', { boil: 0 });
      push(); translate(x + w * .3, y + h * .8); scale(w / 400); shape(rr(-12, -110, 24, 110, 10), { fill: '#5a8a4a', lw: 4 }); shape(rr(-44, -80, 18, 50, 8), { fill: '#5a8a4a', lw: 4 }); shape(rr(26, -96, 18, 50, 8), { fill: '#5a8a4a', lw: 4 }); pop(); }
    if (kind === 'news') { fillOnly(rect(x, y, w, h), '#5a6a8a', { boil: 0 }); push(); translate(x + w * .5, y + h * .95); scale(w / 360); shape(rr(-110, -40, 220, 40, 6), { fill: '#3a2a1e', lw: 4 }); shape(ell(0, -110, 40, 44, 16), { fill: '#e7b48c', lw: 4 }); shape(rr(-60, -70, 120, 40, 14), { fill: '#2a2430', lw: 4 }); pop(); }
    if (kind === 'cartoon') {   // Malik's cartoon: a round orange creature bouncing on a green hill (original)
      fillOnly(rect(x, y + h * .7, w, h * .3), '#6ac05a', { boil: 0 });
      const b = Math.abs(Math.sin(t * 6)), cx = x + w * (.5 + .25 * Math.sin(t * 1.5)), cy = y + h * .7 - b * h * .3;
      push(); translate(cx, cy); scale(w / 360, (w / 360) * (1 - .15 * (1 - b)));
      shape(ell(0, -40, 46, 42, 20), { fill: '#ff9a3c', lw: 4 }); fillOnly(ell(-14, -50, 9, 11, 8), '#fff', { boil: 0 }); fillOnly(ell(14, -50, 9, 11, 8), '#fff', { boil: 0 }); dot(-12, -48, 4); dot(16, -48, 4); stroke(arc(0, -30, 16, 10, .3, Math.PI - .3, 8), 4); pop(); }
  } });
  for (let k = 0; k < h; k += 8) fillOnly(rect(x + 4, y + k, w - 8, 2), 'rgba(0,0,0,.06)', { boil: 0 });   // scanlines
  if (ch) { push(); translate(x + w - 50, y + 46); text(String(ch), 0, 0, { font: `400 ${Math.round(h * .16)}px VT323`, fill: '#7affc8', outlineW: 6 }); pop(); }
}
// a 1950s wooden TV cabinet (feet on the floor at y), screen inside; sensors = the Flash-Matic's four corner eyes
export function tv50(x, y, s, t, { scr = 'static', ch = 0, sensors = 0, glow = 0 } = {}) {
  push(); translate(x, y); scale(s);
  for (const lx of [-170, 150]) shape([[lx, -90], [lx + 20, -90], [lx + 30, 0], [lx + 6, 0]], { fill: '#5b341d', lw: 5 });
  box(-220, -560, 440, 470, '#8a5a34', 24);
  screen(-180, -520, 300, 250, scr, t, ch);
  for (let k = 0; k < 4; k++) stroke([[-170, -230 + k * 22], [110, -230 + k * 22]], 4, { line: '#5b341d' });   // the speaker grille
  for (const [kx, ky] of [[160, -470], [160, -380]]) { shape(ell(kx, ky, 24, 24, 14), { fill: '#e9d7a8', lw: 4 }); stroke([[kx, ky], [kx + 14, ky - 14]], 4); }
  if (sensors) for (const [cx, cy] of [[-180, -520], [120, -520], [-180, -270], [120, -270]]) { shape(ell(cx, cy, 16, 16, 10), { fill: '#2a2430', lw: 3 }); fillOnly(ell(cx, cy, 8, 8, 8), `rgba(122,255,200,${.4 + .6 * sensors})`, { boil: .2 }); }
  pop();
  if (glow) fillOnly(ell(x - 30 * s, y - 380 * s, 600 * s, 420 * s, 24), `rgba(150,200,255,${.12 * glow})`, { boil: .3 });
}
// today's flat TV on a low unit
export function tvFlat(x, y, s, t, { scr = 'off', ch = 0 } = {}) {
  push(); translate(x, y); scale(s);
  box(-260, -120, 520, 120, '#c9a978', 10); for (const k of [-130, 130]) shape(ell(k, -60, 14, 14, 10), { fill: '#8f6436', lw: 4 });
  shape(rr(-30, -160, 60, 40, 6), { fill: '#2a2430', lw: 5 });
  shape(rr(-300, -560, 600, 400, 14), { fill: '#2a2430', lw: 7 }); screen(-280, -540, 560, 360, scr, t, ch);
  pop();
}
// ———— the remotes ————
export function teslaBox(x, y, s = 1, lever = 0) {   // Tesla's control box: a wooden case, a lever, an antenna
  push(); translate(x, y); scale(s);
  box(-80, -60, 160, 90, '#8a5a34', 10); stroke([[50, -60], [70, -200]], 5); dot(70, -204, 8, '#e8452f');
  push(); translate(-20, -60); rotate(-.6 + 1.2 * lever); shape(rr(-6, -70, 12, 70, 5), { fill: '#c9a46a', lw: 4 }); shape(ell(0, -74, 14, 14, 10), { fill: '#2a2430', lw: 4 }); pop();
  pop();
}
export function teslaBoat(x, y, s = 1, t = 0, a = 0) {   // the small iron boat: a long hull, a mast with antenna, two little lamps
  push(); translate(x, y); rotate(Math.sin(a) * .08); scale(s * (Math.abs(Math.cos(a)) < .08 ? .08 * Math.sign(Math.cos(a) || 1) : Math.cos(a)), s);
  shape([[-180, -40], [180, -40], [140, 20], [-150, 20]], { fill: '#5a6a7a', lw: 6, shade: () => fillOnly(rect(-180, -40, 360, 12), 'rgba(255,255,255,.2)', { boil: .2 }) });
  shape(rr(-80, -90, 140, 50, 10), { fill: '#8a8f98', lw: 5 }); stroke([[0, -90], [0, -230]], 6); stroke([[-40, -200], [40, -200]], 4);
  for (const lx of [-60, 40]) { stroke([[lx, -90], [lx, -130]], 4); fillOnly(ell(lx, -140, 12, 12, 10), Math.sin(t * 8 + lx) > 0 ? '#ffe24a' : '#ff9a3c', { boil: .3 }); stroke(ell(lx, -140, 12, 12, 10), 4); }
  pop();
}
export function lazyBones(x, y, s = 1, press = 0) {   // 1950: a brown box with two buttons, its cable trailing behind
  push(); translate(x, y); scale(s);
  shape(rr(-50, -40, 100, 80, 14), { fill: '#7a4a24', lw: 5 }); for (const k of [-20, 20]) shape(ell(k, press && k < 0 ? -6 : -10, 14, 12, 10), { fill: '#f1e3c2', lw: 4 });
  pop();
}
export function flashGun(x, y, s = 1, a = 0) {   // 1955: the green ray-gun remote
  push(); translate(x, y); rotate(a); scale(s);
  shape([[-40, -30], [110, -30], [130, -16], [130, 4], [110, 14], [10, 14], [0, 70], [-40, 70], [-30, 14], [-50, 0]], { fill: '#2fbf9b', lw: 6, shade: () => fillOnly(rect(-40, -30, 160, 10), 'rgba(255,255,255,.25)', { boil: .2 }) });
  shape(ell(130, -6, 10, 16, 10), { fill: '#ffe24a', lw: 4 }); shape(rr(-6, 14, 14, 26, 6), { fill: '#e9b949', lw: 3 });
  pop();
}
export function beam(x0, y0, x1, y1, k = 1, col = '120,255,160') {   // a light beam that grows from (x0,y0) toward (x1,y1)
  if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), dx = y - y0, dy = -(x - x0), L = Math.hypot(dx, dy) || 1, w = 14;
  fillOnly([[x0 + dx / L * 4, y0 + dy / L * 4], [x + dx / L * w, y + dy / L * w], [x - dx / L * w, y - dy / L * w], [x0 - dx / L * 4, y0 - dy / L * 4]], `rgba(${col},.55)`, { boil: .3 });
  fillOnly(ell(x, y, 26, 26, 12), `rgba(${col},.8)`, { boil: .3 });
}
export function clicker(x, y, s = 1, press = 0) {   // 1956: a box with four big buttons, no wire, no battery
  push(); translate(x, y); scale(s);
  shape(rr(-50, -90, 100, 180, 16), { fill: '#c9a46a', lw: 5 }); shape(rr(-40, -80, 80, 30, 8), { fill: '#e9d7a8', lw: 3 });
  for (let k = 0; k < 4; k++) shape(rr(-30, -40 + k * 30 + (press && k === 1 ? 4 : 0), 60, 20, 8), { fill: '#3a3340', lw: 3 });
  pop();
}
export function modernRemote(x, y, s = 1, a = 0) {   // today: black, many little buttons, a red power key
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-36, -120, 72, 240, 30), { fill: '#2a2430', lw: 5 }); shape(ell(0, -88, 12, 12, 10), { fill: '#e8452f', lw: 3 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) fillOnly(ell(-20 + c * 20, -50 + r * 26, 7, 7, 8), '#8a8f98', { boil: .1 });
  shape(ell(0, 70, 22, 22, 14), { fill: '#4a4250', lw: 3 }); fillOnly(ell(0, -122, 10, 5, 8), '#7a2a2a', { boil: .1 });
  pop();
}
export function keys(x, y, s = 1, t = 0, jig = 0) {   // Papy's key ring
  push(); translate(x, y); rotate(jig * Math.sin(t * 30) * .4); scale(s);
  stroke(ell(0, 0, 22, 22, 14), 6, { line: '#8a8f98' });
  for (const [a, c] of [[.6, '#e9b949'], [1.2, '#c0c4cc'], [1.9, '#e9b949']]) { push(); rotate(a + jig * Math.sin(t * 40 + a) * .5); shape([[16, -6], [70, -6], [70, -2], [80, -2], [80, 6], [16, 6]], { fill: c, lw: 3 }); shape(ell(14, 0, 14, 14, 10), { fill: c, lw: 3 }); pop(); }
  pop();
}
export function sofa(x, y, w = 560, col = '#c25a4a') {   // a sofa against the wall (x = left end, y = the floor)
  box(x, y - 440, w, 240, col, 30); box(x - 40, y - 280, 80, 240, col, 30); box(x + w - 40, y - 280, 80, 240, col, 30);
  box(x + 30, y - 250, w - 60, 110, col, 20); stroke([[x + w / 2, y - 250], [x + w / 2, y - 140]], 4);
  box(x + 10, y - 140, w - 20, 100, col, 14);
}

// ———— home: the living room — the sofa, today's TV (static: the cartoon has started, no remote) ————
export function home(t, { glow = 0, scr = 'static', ch = 0, remote = 0 } = {}) {
  wall('#efe0c2', '#e2cfab', 180);
  shape(rect(X0, FLOOR - 120, X1 - X0, 80), { fill: '#c9a978', lw: 6 });
  plank('#a67c52', '#8c6440');
  shape(rr(-120, 380, 300, 260, 12), { fill: '#bfe0f4', lw: 7 }); stroke([[30, 380], [30, 640]], 5);
  for (let i = 0; i < 4; i++) shape(rr(-60 + i * 46, 760 - (i % 2) * 20, 38, 120 + (i % 2) * 20, 6), { fill: ['#c22f3a', '#3f5bd6', '#e9b949', '#2fbf9b'][i], lw: 4 });
  shape(rect(-80, 880, 220, 16), { fill: '#8f6436', lw: 4 });
  sofa(380, FLOOR - 20, 640);
  if (remote) { modernRemote(720, FLOOR - 190, .85, 1.45); fillOnly(ell(720, FLOOR - 190, 150, 60, 20), 'rgba(255,240,160,.3)', { boil: .3 }); }   // where Papy sat
  tvFlat(1340, FLOOR - 20, 1, t, { scr, ch });
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}

// ———— the hook: 1955, a sunny living room; the sun comes through the window, hits the corner of the TV — and the channel changes by itself ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe8e0', { boil: 0 });
  push(); translate(540, 1000);
  shape(rr(-500, -620, 380, 460, 10), { fill: '#fff6c8', lw: 8 }); stroke([[-310, -620], [-310, -160]], 6); stroke([[-500, -390], [-120, -390]], 6);
  fillOnly(ell(-380, -520, 60, 60, 20), '#ffe24a', { boil: .3 });
  fillOnly(rect(-1000, 340, 2000, 800), '#c9a978', { boil: 0 }); stroke([[-1000, 340], [1000, 340]], 6);
  const hit = clamp((u - .25) / .2);
  fillOnly([[-420, -480], [-260, -520], [60 * hit + 20, -80 * (1 - hit) + 10], [20, 40]], `rgba(255,240,160,${.35 + .3 * hit})`, { boil: .3 });
  const chs = [2, 4, 5, 7, 9], k = u < .45 ? 0 : Math.min(4, 1 + Math.floor((u - .45) * 10));
  tv50(240, 380, 1.15, t, { scr: ['news', 'western', 'bars', 'static', 'western'][k], ch: chs[k], sensors: hit });
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('LE SOLEIL CHANGE', 0, 0, { font: '400 72px Bungee', fill: '#fff', outlineW: 14 });
  text('DE CHAÎNE ?', 0, 100, { font: '400 84px Bungee', fill: '#ffe24a', outlineW: 14 });
  pop();
}

// ———— w1: New York 1898 — the electrical exhibition: a big hall, bunting, a balcony full of people, a water tank, Tesla and his boat ————
export const TANK = [820, 1620];
export function w1(t, { boat = null } = {}) {
  wall('#4a3a4a');
  for (let k = 0; k < 6; k++) { const cx = -500 + k * 560; shape([...arc(cx, 300, 250, 300, Math.PI, TAU, 20), [cx + 250, 300], [cx - 250, 300]], { fill: '#5a4a5a', lw: 6 }); }
  for (let x = -800; x < X1; x += 140) { shape([[x, 120], [x + 140, 120], [x + 70, 200]], { fill: ['#c22f3a', '#f4f1ea', '#3f5bd6'][((x + 800) / 140) % 3], lw: 4 }); }
  for (let x = -760; x < X1; x += 120) { dot(x, 240, 10, (Math.floor(t * 4) + x / 120) % 2 ? '#fff2a8' : '#ffd84a'); }
  // the balcony and its crowd
  shape(rect(X0, 760, X1 - X0, 40), { fill: '#8a5a34', lw: 6 }); for (let x = -880; x < X1; x += 60) stroke([[x, 800], [x, 900]], 5, { line: '#6e4426' }); shape(rect(X0, 890, X1 - X0, 20), { fill: '#8a5a34', lw: 5 });
  if (!VIEW.ins) for (let i = 0; i < 36; i++) { const x = -860 + i * 96 + 20 * hash(i), y = 740 + 8 * Math.sin(t * 3 + i); shape(ell(x, y - 30, 26, 30, 12), { fill: ['#f2c9a0', '#e7b48c', '#c98e6a'][i % 3], lw: 4 }); if (i % 3 === 0) { shape(rr(x - 22, y - 92, 44, 40, 4), { fill: '#2a2430', lw: 3 }); shape(rr(x - 34, y - 56, 68, 8, 3), { fill: '#2a2430', lw: 3 }); } else if (i % 3 === 1) shape(spline([[x - 40, y - 46], [x, y - 70], [x + 40, y - 46], [x, y - 52]]), { fill: ['#c22f3a', '#7b4fd1', '#e9b949'][i % 3], lw: 3 }); }
  plank('#5a4232', '#4a3424');
  // the tank
  const [a, b] = TANK;
  shape(rect(a, FLOOR - 330, b - a, 300), { fill: '#6a8aa8', lw: 7, shade: () => { for (let k = 0; k < 6; k++) stroke(spline([[a + 20, FLOOR - 300 + k * 40], [a + 300, FLOOR - 310 + k * 40 + 10 * Math.sin(t * 3 + k)], [b - 20, FLOOR - 300 + k * 40]], false), 3, { line: 'rgba(255,255,255,.25)' }); } });
  shape(rect(a - 20, FLOOR - 340, b - a + 40, 24), { fill: '#8a5a34', lw: 6 });
  const bt = boat || { x: lerp(a + 300, b - 300, .5 + .5 * Math.sin(t * .8)), a: 0 };
  teslaBoat(bt.x, FLOOR - 344, .8, t, bt.a);
  if (!VIEW.ins && !(boat && boat.noTesla)) figure(1760, FLOOR - 30, .78, t, { era: 'victorian', hat: null, hair: 'short', hairC: '#1d1820', beardC: null, top: '#1d1820', vest: '#3a3340', skin: '#f2c9a0', face: -1, arms: -.9, hold: (x, y) => teslaBox(x - 30, y + 30, .45, .5 + .5 * Math.sin(t * 2)) });   // Nikola Tesla
}
export function boatClose(t, u) {   // insert: radio waves from the box to the boat — and a spectator's thought bubble: a monkey inside?
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a3a4a', { boil: 0 });
  fillOnly(rect(-100, 1240, 1300, 800), '#4a6a88', { boil: 0 }); for (let k = 0; k < 5; k++) stroke(spline([[-100, 1280 + k * 60], [540, 1270 + k * 60 + 14 * Math.sin(t * 3 + k)], [1200, 1280 + k * 60]], false), 4, { line: 'rgba(255,255,255,.25)' });
  push(); translate(160, 1360); scale(2.2); teslaBox(0, 0, 1, .5 + .5 * Math.sin(t * 3)); pop();
  for (let k = 0; k < 4; k++) { const r = ((t * 1.5 + k / 4) % 1); stroke(arc(310, 920, 120 + 600 * r, 120 + 600 * r, -.7, .3, 16), 6, { line: `rgba(122,255,200,${1 - r})` }); }
  push(); translate(lerp(820, 700, u), 1250); scale(1.7); teslaBoat(0, 0, 1, t, .2 * Math.sin(t * 2)); pop();
  text('ONDES RADIO', 540, 470, { font: '400 64px Bungee', fill: '#7affc8', outlineW: 12 });
  const k = clamp((u - .45) / .15);
  if (k > 0) { push(); translate(760, 760); scale(k);
    for (const [cx, cy, r] of [[-170, 190, 14], [-130, 140, 22]]) shape(ell(cx, cy, r, r, 10), { fill: '#fff', lw: 5 });
    shape(spline([[-170, 40], [-150, -80], [-40, -130], [100, -110], [180, -20], [160, 80], [40, 120], [-100, 110]]), { fill: '#fff', lw: 6 });
    shape(ell(0, -10, 56, 52, 18), { fill: '#8a5a34', lw: 5 }); for (const sx of [-1, 1]) shape(ell(sx * 58, -18, 18, 22, 10), { fill: '#c9a46a', lw: 4 }); shape(ell(0, 6, 36, 30, 14), { fill: '#e9c79a', lw: 4 }); dot(-16, -22, 6); dot(16, -22, 6); stroke(arc(0, 14, 14, 8, .3, Math.PI - .3, 6), 4);
    text('UN SINGE ?', 0, 84, { font: '400 36px Bungee', fill: '#c22f3a' }); pop(); }
}

// ———— w2: Chicago 1950 — a living room with wallpaper, an armchair, the wooden TV, and a very long cable across the rug ————
export function w2(t, { scr = 'news', ch = 3 } = {}) {
  wall('#e8d0a0'); for (let x = -800; x < X1; x += 120) for (let y = -200; y < FLOOR - 60; y += 120) fillOnly(spline([[x, y - 18], [x + 14, y], [x, y + 18], [x - 14, y]]), '#d4b47a', { boil: .1 });
  shape(rect(X0, FLOOR - 110, X1 - X0, 70), { fill: '#8a5a34', lw: 6 });
  ground('#6e8a5a'); fillOnly(ell(800, FLOOR + 120, 900, 150, 30), '#b84a3a', { boil: .2 }); stroke(ell(800, FLOOR + 120, 860, 130, 30), 5, { line: '#e9b949' });
  shape(rr(1700, 380, 320, 400, 10), { fill: '#3a4a6a', lw: 7 }); stroke([[1860, 380], [1860, 780]], 5);   // night window
  // the armchair, left
  box(-120, FLOOR - 460, 300, 260, '#3f7f9a', 40); box(-160, FLOOR - 270, 80, 240, '#3f7f9a', 30); box(140, FLOOR - 270, 80, 240, '#3f7f9a', 30); box(-100, FLOOR - 200, 260, 160, '#3f7f9a', 20);
  tv50(1450, FLOOR - 20, 1, t, { scr, ch });
  // the long cable: from the back of the TV, across the rug, to the armchair
  stroke(spline([[1300, FLOOR - 120], [1200, FLOOR + 10], [900, FLOOR + 60], [600, FLOOR + 30], [300, FLOOR + 70], [120, FLOOR - 60]], false), 7, { line: '#2a2430' });
  shape(rr(1560, 520, 50, 70, 6), { fill: '#e9d7a8', lw: 4 });   // a family photo on the wall
}
export function topRoom(t, u) {   // top view: TV at the top, the armchair at the bottom, the cable snaking all the way across the room
  fillOnly(rect(-2000, -2000, 5000, 6000), '#6e8a5a', { boil: 0 });
  fillOnly(ell(540, 960, 460, 360, 30), '#b84a3a', { boil: .2 }); stroke(ell(540, 960, 430, 330, 30), 5, { line: '#e9b949' });
  box(330, 200, 420, 180, '#8a5a34', 20); fillOnly(rr(380, 330, 320, 40, 8), '#2a2430', { boil: 0 });   // the TV from above
  box(150, 1500, 360, 300, '#3f7f9a', 50); box(200, 1540, 260, 200, '#2f6a80', 30);   // armchair
  box(640, 860, 240, 160, '#c9a46a', 16);   // coffee table
  const P = [[540, 380], [860, 520], [920, 760], [600, 1100], [260, 1060], [180, 1260], [420, 1400], [330, 1560]];
  const n = Math.max(2, Math.ceil(P.length * clamp(u * 1.6)));
  stroke(spline(P.slice(0, n), false), 10, { line: '#2a2430' });
  if (u > .55) { const k = clamp((u - .55) / .2); for (const [x, y, a] of [[860, 1400, 0], [960, 1520, 1]]) { push(); translate(x, y); rotate(a); shape(ell(0, 0, 40, 70, 14), { fill: '#3a2a20', lw: 5 }); pop(); } BIG('ATTENTION AU FIL !', 540, 1760, '#ffe24a', 56); }
  text('LE « FLEMMARD » · 1950', 540, 110, { font: '400 54px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w3: 1955 — a bright pastel living room, a big window with the sun pouring in, a plant ————
export function w3(t, { scr = 'western', ch = 4, sensors = 1, sun = 0 } = {}) {
  wall('#bfe8e0', '#a8d8cc', 200);
  shape(rect(X0, FLOOR - 110, X1 - X0, 70), { fill: '#f4f1ea', lw: 6 });
  ground('#e8b87a'); for (let x = -800; x < X1; x += 200) stroke([[x, FLOOR - 40], [x + 80, 2400]], 3, { line: 'rgba(120,80,40,.3)' });
  shape(rr(1760, 320, 520, 640, 10), { fill: '#fff6c8', lw: 8 }); stroke([[2020, 320], [2020, 960]], 6); stroke([[1760, 640], [2280, 640]], 6);
  fillOnly(ell(1900, 450, 70, 70, 20), '#ffe24a', { boil: .3 });
  fillOnly([[1760, 380], [1760, 940], [1180 + 200 * (1 - sun), FLOOR - 200], [1100, FLOOR - 560]], `rgba(255,240,160,${.18 + .35 * sun})`, { boil: .3 });
  box(-200, FLOOR - 300, 120, 260, '#e9b949', 10); for (let k = 0; k < 5; k++) shape(spline([[-140, FLOOR - 300], [-200 + k * 30, FLOOR - 420 - 30 * (k % 2)], [-120 + k * 20, FLOOR - 520 + 20 * k], [-150, FLOOR - 300]], false), { fill: '#4f9a3a', lw: 4 });
  tv50(1250, FLOOR - 20, 1, t, { scr, ch, sensors });
  shape(rr(1500, FLOOR - 330, 180, 30, 8), { fill: '#ff7a9a', lw: 5 }); for (const lx of [1510, 1650]) stroke([[lx, FLOOR - 300], [lx - 10, FLOOR - 30]], 6);   // a side table
}
export function corners(t, u) {   // insert: the TV face on; the gun's beam hits a corner, the channel changes; then the sun hits a corner too
  fillOnly(rect(-2000, -2000, 5000, 6000), '#bfe8e0', { boil: 0 });
  push(); translate(540, 1500); scale(2); tv50(0, 0, 1, t, { scr: u < .4 ? 'western' : u < .75 ? 'news' : 'bars', ch: u < .4 ? 4 : u < .75 ? 5 : 6, sensors: 1 }); pop();
  for (const [cx, cy] of [[180, 460], [780, 460], [180, 960], [780, 960]]) stroke(ell(cx, cy, 60, 60, 16), 6, { line: '#e8452f' });
  if (u > .2 && u < .45) beam(540, 1900, 780, 460, clamp((u - .2) / .12));
  if (u > .6) beam(1200, -200, 780, 460, clamp((u - .6) / .12), '255,230,120');
  text('CAPTEURS DE LUMIÈRE', 540, 300, { font: '400 54px Bungee', fill: '#2a2430', outlineW: 0 });
}

// ———— w4: 1956 — evening, a cosy den: a floor lamp, the TV's blue glow, Robert Adler in the corner with his clicker ————
export function w4(t, { scr = 'bars', ch = 2 } = {}) {
  wall('#3a3a5a'); for (let x = -800; x < X1; x += 240) shape(rect(x, -200, 120, FLOOR - 160), { fill: '#34344f', lw: 0, stroke: false });
  shape(rect(X0, FLOOR - 110, X1 - X0, 70), { fill: '#5a4232', lw: 6 });
  ground('#7a5a3a'); fillOnly(ell(900, FLOOR + 140, 800, 140, 30), '#2f6a80', { boil: .2 });
  // floor lamp and its pool of light
  stroke([[-60, FLOOR - 40], [-60, FLOOR - 820]], 10); shape([[-160, FLOOR - 820], [40, FLOOR - 820], [0, FLOOR - 960], [-120, FLOOR - 960]], { fill: '#e9b949', lw: 6 });
  fillOnly(ell(-60, FLOOR - 500, 420, 500, 24), 'rgba(255,220,140,.14)', { boil: .3 });
  tv50(1250, FLOOR - 20, 1, t, { scr, ch, glow: 1 });
  if (!VIEW.ins) figure(1900, FLOOR - 30, .72, t, { era: 'lab', top: '#5a4a3a', topS: '#4a3a2c', shirt: '#f4f1ea', tie: '#3f5bd6', hair: 'short', hairC: '#3a2416', glasses: 1, skin: '#f2c9a0', face: -1, arms: -.7, hold: (x, y) => clicker(x - 10, y + 20, .4) });   // Robert Adler
}
export function inside(t, u) {   // insert: the clicker cut open — a little hammer hits an aluminium rod; the sound is too high for us, the TV hears it
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a2440', { boil: 0 });
  push(); translate(330, 980); scale(2.2);
  shape(rr(-110, -200, 220, 400, 24), { fill: '#c9a46a', lw: 6 }); fillOnly(rr(-90, -180, 180, 360, 14), '#3a3340', { boil: 0 });
  for (let k = 0; k < 4; k++) { shape(rr(-70, -150 + k * 80, 140, 18, 6), { fill: '#c0c4cc', lw: 3 }); }
  const hit = Math.max(0, Math.sin(t * 9)), k = 1;
  push(); translate(70, -110 + k * 80); rotate(-.9 * hit); stroke([[0, 0], [0, 50]], 6); shape(ell(0, 56, 14, 12, 10), { fill: '#e8452f', lw: 3 }); pop();
  pop();
  for (let j = 0; j < 5; j++) { const r = ((t * 2 + j / 5) % 1); stroke(arc(520, 900, 60 + 420 * r, 60 + 420 * r, -.5, .5, 12), 6, { line: `rgba(181,108,255,${1 - r})` }); }
  // us: an ear, crossed out; the TV: happy
  push(); translate(820, 560); shape(spline([[-30, -60], [30, -70], [50, 0], [10, 60], [-20, 40], [0, 0], [-30, -20]]), { fill: '#e7b48c', lw: 5 }); stroke([[-70, -80], [70, 80]], 10, { line: '#e8452f' }); pop();
  text('TROP AIGU', 820, 720, { font: '400 44px Bungee', fill: '#fff', outlineW: 10 });
  push(); translate(860, 1380); scale(.55); tv50(0, 0, 1, t, { scr: 'bars', ch: 3 + Math.floor(t * 2) % 3 }); pop();
  text('CLIC !', 330, 380, { font: '400 90px Bungee', fill: '#ffe24a', outlineW: 14 });
}

// ———— today: the infrared remote, its invisible beam ————
export function infrared(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#efe0c2', { boil: 0 });
  push(); translate(540, 1120); scale(2.2); modernRemote(0, 0, 1, 0); pop();
  const k = clamp(u * 1.5);
  for (let j = 0; j < 10; j++) { const y = 840 - j * 50 * k; if (j * 70 * k > 0) fillOnly(ell(540, y, 22 - j, 12, 10), `rgba(200,60,60,${.35 - j * .03})`, { boil: .3 }); }
  push(); translate(540, 640); scale(.6); tvFlat(0, 0, 1, t, { scr: u > .6 ? 'bars' : 'off' }); pop();
  text('INFRAROUGE', 540, 200, { font: '400 64px Bungee', fill: '#c22f3a', outlineW: 10 });
  text('(invisible pour nos yeux)', 540, 720, { font: '800 40px "Baloo 2"', fill: '#2a2430' });
}
export function titleProp(t) { push(); rotate(-.4); modernRemote(0, 20, .45, 0); pop(); }
