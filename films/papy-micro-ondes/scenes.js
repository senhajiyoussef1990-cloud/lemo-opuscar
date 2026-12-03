// scenes.js — « L'histoire du micro-ondes » (formule TÉMOIN) : la barre de chocolat de Malik est toute dure. À chaque époque, un témoin
// les reçoit (Percy Spencer et son magnétron, un chef de 1947 et son four géant, une voisine de 1967 et le premier micro-ondes de maison),
// montre son geste, puis passe le relais au suivant. Un événement par époque (le pop-corn, l'œuf qui explose, les étincelles du papier brillant),
// un gag récurrent (la barre de chocolat de Malik : dure, puis… fondue dans sa poche, comme celle de Percy).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, ground } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0 };
export const WX = 1040;   // where the witness stands
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const tiles = (c, l, y0 = 700, y1 = FLOOR - 40) => { fillOnly(rect(X0, y0, X1 - X0, y1 - y0), c, { boil: 0 }); for (let x = -800; x < X1; x += 80) stroke([[x, y0], [x, y1]], 2, { line: l }); for (let y = y0; y < y1; y += 80) stroke([[X0, y], [X1, y]], 2, { line: l }); };
const plank = (c, l) => { ground(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const BIG = (s, x, y, c = '#fff', sz = 64, a = 0) => { push(); translate(x, y); rotate(a); text(s, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };

// ———— the chocolate bar: in its shiny wrapper (foil), or bare; melt makes it droop and drip ————
export function choco(x, y, s = 1, { melt = 0, foil = 1, a = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  const d = 40 * melt;
  shape([[-90, -26], [90, -26 + d * .3], [94, 26 + d], [40, 30 + d * 1.4], [-20, 28 + d * .6], [-94, 26]], { fill: '#6b3a1e', lw: 6, shade: () => { for (let k = -2; k <= 2; k++) stroke([[k * 34, -20], [k * 34, 20 + d * .5]], 3, { line: '#4a2614' }); } });
  if (melt > .3) for (const [dx, l] of [[30, 50], [70, 80]]) shape(spline([[dx - 10, 20 + d], [dx + 10, 20 + d], [dx + 8, 20 + d + l * melt], [dx, 30 + d + l * melt], [dx - 8, 20 + d + l * melt]]), { fill: '#6b3a1e', lw: 4 });
  if (foil) shape([[-96, -30], [-20, -30], [-30, 32], [-98, 30]], { fill: '#c0c4cc', lw: 5, shade: () => { stroke([[-80, -20], [-60, 20]], 4, { line: 'rgba(255,255,255,.7)' }); stroke([[-50, -24], [-40, 0]], 4, { line: 'rgba(255,255,255,.6)' }); } });
  pop();
}
// ———— the machines ————
export function magnetron(x, y, s = 1, t = 0, on = 1) {   // a copper cylinder with cooling fins, a red glow when on
  push(); translate(x, y); scale(s);
  for (let k = 0; k < 7; k++) shape(rr(-90, -180 + k * 24, 180, 12, 4), { fill: '#c0c4cc', lw: 3 });
  shape(rr(-50, -200, 100, 200, 16), { fill: '#c98e4a', lw: 6, shade: () => fillOnly(rect(10, -200, 30, 200), 'rgba(0,0,0,.12)', { boil: .2 }) });
  stroke([[0, -200], [0, -260]], 10, { line: '#8a8f98' });
  if (on) for (let k = 0; k < 3; k++) { const r = ((t * 1.6 + k / 3) % 1); stroke(arc(60, -100, 40 + 200 * r, 60 + 260 * r, -.9, .9, 12), 5, { line: `rgba(255,120,90,${.7 * (1 - r)})` }); }
  pop();
}
export function radarDish(x, y, s = 1, t = 0) { push(); translate(x, y); scale(s); stroke([[0, 0], [0, -200]], 12); push(); translate(0, -220); rotate(Math.sin(t * .8) * .3); shape(arc(0, 0, 160, 60, Math.PI * 1.1, Math.PI * 1.9, 16).concat([[0, 30]]), { fill: '#a8b0b8', lw: 6 }); stroke([[0, 0], [0, -90]], 6); dot(0, -94, 10, '#e8452f'); pop(); pop(); }
export function corn(x, y, s = 1, eaten = 0) { push(); translate(x, y); scale(s); shape(spline([[-24, -90], [24, -90], [30, 40], [0, 70], [-30, 40]]), { fill: '#ffd84a', lw: 5, shade: () => { for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (hash(r * 3 + c) > eaten) fillOnly(ell(-14 + c * 14, -70 + r * 22, 6, 8, 6), '#e9b949', { boil: .1 }); } }); shape(spline([[-30, 40], [-50, -20], [-20, 70], [0, 80]]), { fill: '#6ac05a', lw: 4 }); pop(); }
export function popcorn(x, y, s = 1) { push(); translate(x, y); scale(s); for (const [dx, dy, r] of [[0, 0, 14], [12, -8, 12], [-10, -10, 11], [4, -18, 10]]) shape(ell(dx, dy, r, r * .9, 10), { fill: '#fff6dc', lw: 3 }); pop(); }
export function radarange47(x, y, s = 1, t = 0, { on = 0, open = 0 } = {}) {   // 1947: a steel cabinet taller than Papy, water pipes on the side
  push(); translate(x, y); scale(s);
  box(-190, -800, 380, 790, '#a8b0b8', 16);
  for (let k = 0; k < 6; k++) stroke([[-170, -760 + k * 16], [-60, -760 + k * 16]], 3, { line: '#6a7078' });   // vents
  shape(rr(-150, -560, 300, 260, 12), { fill: '#3a4048', lw: 6 }); fillOnly(rr(-130, -540, 260, 220, 10), on ? `rgba(255,200,120,${.5 + .2 * Math.sin(t * 8)})` : '#4a5058', { boil: .2 });
  for (let k = 0; k < 3; k++) shape(ell(-110 + k * 60, -660, 18, 18, 10), { fill: ['#e8452f', '#ffe24a', '#2fbf9b'][k], lw: 4 });
  shape(rr(80, -690, 60, 60, 10), { fill: '#e9d7a8', lw: 4 });
  stroke(spline([[190, -400], [260, -380], [270, -100], [400, -60]], false), 16, { line: '#5a8ab0' }); stroke(spline([[190, -300], [240, -280], [250, -60], [400, -20]], false), 16, { line: '#5a8ab0' });   // the cooling water
  pop();
}
export function egg(x, y, s = 1, swell = 0, boom = 0) {
  push(); translate(x, y); scale(s);
  if (boom <= 0) { const k = 1 + .5 * swell + .06 * swell * Math.sin(Date.now ? 0 : 0); shape(spline([[0, -60 * k], [40 * k, -20 * k], [36 * k, 30], [0, 44], [-36 * k, 30], [-40 * k, -20 * k]]), { fill: '#fbf3e2', lw: 5 }); if (swell > .6) for (const a of [-.6, .3, 1]) stroke([[Math.cos(a) * 30, -30 + Math.sin(a) * 20], [Math.cos(a) * 42, -40 + Math.sin(a) * 30]], 3); }
  else { for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, r = 60 + 220 * boom; shape(spline([[Math.cos(a) * r - 14, Math.sin(a) * r], [Math.cos(a) * r, Math.sin(a) * r - 14], [Math.cos(a) * r + 14, Math.sin(a) * r], [Math.cos(a) * r, Math.sin(a) * r + 10]]), { fill: k % 3 ? '#fbf3e2' : '#ffd84a', lw: 3 }); } }
  pop();
}
export function amana67(x, y, s = 1, t = 0, { on = 0, sparks = 0 } = {}) {   // 1967: a countertop box with a wood-grain trim and two dials
  push(); translate(x, y); scale(s);
  box(-200, -260, 400, 260, '#d8d0c0', 14); fillOnly(rect(-200, -260, 400, 22), '#8a5a34', { boil: 0 });
  shape(rr(-170, -220, 250, 190, 10), { fill: '#3a4048', lw: 5 }); fillOnly(rr(-155, -205, 220, 160, 8), on ? `rgba(255,200,120,${.45 + .2 * Math.sin(t * 8)})` : '#4a5058', { boil: .2 });
  for (const ky of [-190, -110]) { shape(ell(140, ky, 26, 26, 14), { fill: '#e9d7a8', lw: 4 }); stroke([[140, ky], [150, ky - 18]], 4); }
  pop();
  if (sparks > 0) for (let k = 0; k < 9; k++) { const f = Math.floor(t * 24), a = hash(k + f * 13) * TAU, r = 30 + 70 * hash(k * 7 + f); stroke([[x - 40 * s + Math.cos(a) * 10, y - 120 * s + Math.sin(a) * 10], [x - 40 * s + Math.cos(a) * r, y - 120 * s + Math.sin(a) * r]], 5, { line: k % 2 ? '#ffe24a' : '#7af4ff' }); }
}
export function modernMicro(x, y, s = 1, t = 0, { on = 0 } = {}) {
  push(); translate(x, y); scale(s);
  box(-220, -260, 440, 260, '#f4f4f2', 16);
  shape(rr(-190, -230, 290, 200, 12), { fill: '#2a2430', lw: 5 });
  fillOnly(rr(-176, -216, 262, 172, 10), on ? `rgba(255,220,150,${.5 + .15 * Math.sin(t * 6)})` : '#3a3440', { boil: .2 });
  const a = t * 1.5; fillOnly(ell(-45, -70, 110, 22, 20), 'rgba(255,255,255,.5)', { boil: .1 }); if (on) { push(); translate(-45, -100); scale(Math.cos(a), 1); fillOnly(rr(-30, -20, 60, 40, 8), '#e8452f', { boil: .1 }); pop(); }
  shape(rr(120, -230, 80, 50, 8), { fill: '#2a2430', lw: 3 }); text(on ? '0:10' : '12:00', 160, -205, { font: '400 26px VT323', fill: '#7affc8' });
  for (let k = 0; k < 6; k++) fillOnly(rr(126 + (k % 2) * 36, -160 + Math.floor(k / 2) * 34, 28, 22, 6), '#c0c4cc', { boil: .1 });
  pop();
}
const counter = (x0, x1, top, col, front) => { box(x0, top, x1 - x0, FLOOR - 40 - top, front, 6); shape(rect(x0 - 20, top - 24, x1 - x0 + 40, 30), { fill: col, lw: 6 }); for (let x = x0 + 30; x < x1 - 140; x += 220) { shape(rr(x, top + 50, 180, FLOOR - 140 - top, 8), { fill: front, lw: 4 }); shape(rr(x + 70, top + 70, 40, 12, 5), { fill: '#c0c4cc', lw: 3 }); } };

// ———— home: Papy's kitchen, today's microwave on the counter ————
export function home(t, { glow = 0, on = 0 } = {}) {
  wall('#efe0c2', '#e2cfab', 180);
  tiles('#f6efe0', '#e2d6bc', 800, FLOOR - 340);
  plank('#a67c52', '#8c6440');
  shape(rr(-120, 380, 300, 260, 12), { fill: '#bfe0f4', lw: 7 }); stroke([[30, 380], [30, 640]], 5);
  shape(ell(560, 330, 60, 60, 30), { fill: '#fff8e8', lw: 7 }); const ma = t * .9 - 1.2; stroke([[560, 330], [560 + Math.cos(ma) * 40, 330 + Math.sin(ma) * 40]], 6); stroke([[560, 330], [586, 320]], 7);
  counter(840, 1700, FLOOR - 340, '#c9a978', '#e8d8b8');
  modernMicro(1180, FLOOR - 364, .9, t, { on });
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}
// ———— the hook: a pocket seen close — the chocolate bar melting, the glow of a radar tube behind ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#3a4a3a', { boil: 0 });
  push(); translate(540, 1050);
  for (let k = 0; k < 3; k++) { const r = ((t * 1.2 + k / 3) % 1); stroke(arc(-380, 0, 100 + 600 * r, 160 + 700 * r, -.7, .7, 14), 8, { line: `rgba(255,120,90,${.6 * (1 - r)})` }); }
  shape(rr(-320, -260, 640, 600, 40), { fill: '#8a8f98', lw: 8 });   // the jacket
  shape(rr(-200, -120, 400, 380, 30), { fill: '#7a8088', lw: 7 }); stroke([[-200, -60], [200, -60]], 5);   // the pocket
  choco(0, -150 + 40 * u, 2, { melt: clamp(u * 1.4), foil: 1, a: .1 });
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('UN CHOCOLAT', 0, 0, { font: '400 80px Bungee', fill: '#fff', outlineW: 14 });
  text('QUI FOND TOUT SEUL ?', 0, 100, { font: '400 62px Bungee', fill: '#ffb46a', outlineW: 14 });
  pop();
}

// ———— w1: USA 1945 — a radar lab: grey-green walls, a radar dish, a workbench with the magnetron, Percy Spencer ————
export function w1(t, { mo = 0, arms = -.4, melt = 0, pop: pc = 0 } = {}) {
  wall('#a8b8a0', '#98a890', 220);
  shape(rect(X0, 860, X1 - X0, 20), { fill: '#6a7a60', lw: 4 });
  plank('#5a6a5a', '#4a5a4a');
  shape(rr(-300, 420, 500, 300, 10), { fill: '#2a3a2a', lw: 7, shade: () => { for (let k = 0; k < 4; k++) stroke(arc(-50, 570, 40 + k * 45, 40 + k * 45, 0, TAU, 20), 3, { line: '#7affc8' }); stroke([[-50, 570], [-50 + Math.cos(t * 2) * 180, 570 + Math.sin(t * 2) * 130]], 4, { line: '#7affc8' }); } });   // a radar scope on the wall
  radarDish(1900, FLOOR - 40, 1.4, t);
  shape(rect(1250, FLOOR - 330, 520, 30), { fill: '#8a5a34', lw: 6 }); for (const lx of [1270, 1720]) shape(rect(lx, FLOOR - 300, 26, 260), { fill: '#6e4426', lw: 5 });
  magnetron(1400, FLOOR - 334, .9, t, 1);
  stroke(spline([[1460, FLOOR - 530], [1560, FLOOR - 600], [1700, FLOOR - 560]], false), 6, { line: '#c22f3a' });
  for (let k = 0; k < pc; k++) popcorn(1500 + 60 * Math.cos(k * 2.1), FLOOR - 360 - 20 * (k % 3), .8);
  if (!VIEW.ins) figure(WX, FLOOR - 30, .76, t, { era: 'lab', top: '#5a6a7a', topS: '#4a5a6a', pants: '#3a3340', shirt: '#f4f1ea', tie: '#7a2a2a', hair: 'short', hairC: '#8a8a8a', glasses: 1, skin: '#f2c9a0', face: -1, arms, mo, mw: 1.2,
    hold: melt ? (x, y) => choco(x - 10, y + 10, .45, { melt, foil: 1, a: -.3 }) : null });   // Percy Spencer
}

export function pocketClose(t, u) {   // insert: Percy's hand pulls the melted bar from his pocket, the magnetron humming behind
  fillOnly(rect(-2000, -2000, 5000, 6000), '#a8b8a0', { boil: 0 });
  push(); translate(800, 1300); scale(2.2); magnetron(0, 0, 1, t, 1); pop();
  shape(rr(-100, 700, 700, 1300, 60), { fill: '#5a6a7a', lw: 8 }); shape(rr(80, 980, 380, 340, 30), { fill: '#4a5a6a', lw: 7 });
  const out = ss(clamp(u * 2));
  choco(270, lerp(1080, 760, out), 2.4, { melt: .3 + .7 * clamp(u * 1.4), foil: 1, a: -.2 });
  shape(ell(200, lerp(1130, 810, out), 70, 60, 16), { fill: '#f2c9a0', lw: 6 });
  text('MAGNÉTRON', 800, 520, { font: '400 56px Bungee', fill: '#c22f3a', outlineW: 10 });
}

// ———— w2: 1947 — a restaurant kitchen: white tiles, copper pans, the giant first microwave oven, the chef ————
export function w2(t, { mo = 0, arms = -.4, on = 0 } = {}) {
  wall('#f4f1ea'); tiles('#fbfaf6', '#d8d4cc', 300, FLOOR - 40);
  plank('#8a8f98', '#6a7078');
  for (let k = 0; k < 5; k++) { stroke([[-300 + k * 110, 300], [-300 + k * 110, 380]], 3); shape(ell(-300 + k * 110, 420, 40, 40, 14), { fill: '#c98e4a', lw: 4 }); }
  box(-500, FLOOR - 360, 700, 320, '#5a5a62', 8); for (let k = 0; k < 3; k++) { shape(ell(-400 + k * 220, FLOOR - 370, 70, 18, 14), { fill: '#2a2430', lw: 4 }); }   // the old stove
  radarange47(1420, FLOOR - 30, 1, t, { on });
  if (!VIEW.ins) figure(WX, FLOOR - 30, .76, t, { era: 'lab', top: '#fbfaf6', topS: '#d8d4cc', pants: '#3a3340', shirt: '#fbfaf6', hat: 'toque', hatC: '#fff', skin: '#e7b48c', face: -1, arms, mo, mw: 1.2 });   // the chef
}


// ———— w3: 1967 — a home kitchen in orange and avocado green; the first countertop microwave; the neighbour ————
export function w3(t, { mo = 0, arms = -.4, on = 0, sparks = 0 } = {}) {
  wall('#f4d89a'); for (let x = -800; x < X1; x += 200) fillOnly(ell(x, 500, 50, 50, 16), '#e9a84a', { boil: .1 });
  plank('#c9a46a', '#a8844a');
  shape(rr(-200, 380, 360, 300, 10), { fill: '#bfe0f4', lw: 7 }); stroke([[-20, 380], [-20, 680]], 5);
  counter(860, 1900, FLOOR - 340, '#8ab04a', '#e8c07a');
  amana67(1450, FLOOR - 364, 1, t, { on, sparks });
  shape(rr(1720, FLOOR - 420, 80, 56, 10), { fill: '#e8452f', lw: 5 }); stroke(arc(1820, FLOOR - 392, 20, 16, -1.4, 1.4, 6), 5);   // a red mug
  if (!VIEW.ins) figure(WX, FLOOR - 30, .74, t, { era: 'f_lady', top: '#2fbf9b', topS: '#24997c', hair: 'bun', hairC: '#6a3a1e', skin: '#c98e6a', face: -1, arms, mo, mw: 1.2 });   // the neighbour
}


// ———— today: the microwave seen close, the plate turning, ten seconds ————
export function microClose(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#efe0c2', { boil: 0 });
  push(); translate(540, 1300); scale(2.2); modernMicro(0, 0, 1, t, { on: 1 }); pop();
  text('UN PLATEAU QUI TOURNE', 540, 520, { font: '400 52px Bungee', fill: '#2a2430', outlineW: 0 });
}
export function titleProp(t) { choco(0, 20, .5, { melt: .5 + .3 * Math.sin(t * 2), foil: 1 }); }
