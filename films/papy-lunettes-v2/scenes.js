// scenes.js — « L'histoire des lunettes » (formule CLASSEMENT) : Papy a perdu ses lunettes (elles sont sur sa tête depuis le
// début) ; Malik teste les lunettes d'autrefois et leur met une note : l'émeraude de Néron (Rome), la pierre de lecture des moines
// (vers l'an 1000), les premières lunettes à clou (Italie, vers 1286), les branches d'Edward Scarlett (Londres, vers 1730).
// Gag récurrent : sans lunettes, Papy dit bonjour à tout ce qu'il croise (un portemanteau, une statue, un âne, un tonneau).
import { clamp, lerp, hash, TAU, ss } from '/core/lib.js';
import { INK, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text } from './toon.js';
import { figure, VIEW } from './people.js';
import { FLOOR, portal, GLOW, home as livingRoom } from './worlds.js';
export { FLOOR, portal, GLOW, VIEW };
export const darkness = () => 0;
export const ACT = { id: '', u: 0, wmo: 0 };
export const WIT_X = 1700;
const X0 = -900, X1 = 2600;
const box = (x, y, w, h, c, r = 8, lw = 6) => shape(rr(x, y, w, h, r), { fill: c, lw, shade: () => { fillOnly(rect(x, y, w, Math.max(4, h * .12)), 'rgba(255,255,255,.18)', { boil: .2 }); fillOnly(rect(x, y + h * .82, w, h * .18 + 2), 'rgba(20,10,0,.16)', { boil: .2 }); } });
const wall = (c, line, step = 160) => { fillOnly(rect(X0, -1200, X1 - X0, 2700), c, { boil: 0 }); if (line) for (let x = -800; x < X1; x += step) stroke([[x, -1200], [x, FLOOR - 40]], 3, { line }); };
const gnd = col => shape(rect(X0, FLOOR - 40, X1 - X0, 1200), { fill: col, lw: 6 });
const plank = (c, l) => { gnd(c); for (let x = -800; x < X1; x += 130) stroke([[x, FLOOR - 40], [x + 40, 2400]], 4, { line: l }); };
const mo = () => ACT.wmo || 0;

// ———— the props ————
// a pair of round glasses centred on (x, y): kind 'papy' (Papy's own), 'rivet' (two lenses on a nail, no arms), 'temple' (with arms)
export function specs(x, y, s = 1, kind = 'papy', a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  const fr = kind === 'rivet' ? '#8a5a34' : kind === 'temple' ? '#c9a44a' : '#2a2430';
  for (const ex of [-38, 38]) shape(ell(ex, 0, 30, 28, 18), { fill: 'rgba(200,230,255,.35)', lw: 6, line: fr, shade: () => fillOnly(ell(ex - 10, -10, 8, 5, 6, -.5), 'rgba(255,255,255,.8)', { boil: 0 }) });
  if (kind === 'rivet') { stroke([[-10, -20], [0, -40], [10, -20]], 7, { line: fr }); fillOnly(ell(0, -40, 7, 7, 6), '#c9a44a', { boil: 0 }); }
  else stroke(arc(0, -2, 10, 8, Math.PI, TAU, 8), 5, { line: fr });
  if (kind === 'temple') for (const k of [-1, 1]) stroke([[k * 68, -4], [k * 96, 0]], 6, { line: fr });
  pop();
}
export function emerald(x, y, s = 1, a = 0) { push(); translate(x, y); rotate(a); scale(s); shape([[-40, -20], [-20, -46], [20, -46], [40, -20], [30, 30], [-30, 30]], { fill: '#2fbf6a', lw: 5, shade: () => { fillOnly([[-20, -40], [0, -20], [-30, -18]], 'rgba(255,255,255,.6)', { boil: 0 }); fillOnly(rect(-40, 10, 80, 22), 'rgba(0,80,40,.3)', { boil: 0 }); } }); pop(); }
export function readStone(x, y, s = 1) { push(); translate(x, y); scale(s); shape(arc(0, 0, 90, 70, Math.PI, TAU, 24), { fill: 'rgba(220,240,255,.55)', lw: 6, shade: () => fillOnly(ell(-30, -40, 18, 10, 8, -.4), 'rgba(255,255,255,.85)', { boil: 0 }) }); pop(); }
export function bookOpen(x, y, s = 1, { big = 0 } = {}) {
  push(); translate(x, y); scale(s);
  shape([[-220, -140], [0, -120], [0, 40], [-220, 20]], { fill: '#f4ecd8', lw: 6 }); shape([[220, -140], [0, -120], [0, 40], [220, 20]], { fill: '#f4ecd8', lw: 6 });
  for (let r = 0; r < 6; r++) for (const sx of [-1, 1]) stroke([[sx * 30, -96 + r * 22], [sx * 190, -100 + r * 22]], 4, { line: '#8a7a6a' });
  fillOnly(rect(-200, -120, 40, 40), '#c22f3a', { boil: 0 });
  if (big) { push(); translate(110, -70); text('ABC', 0, 20, { font: '400 64px Bungee', fill: '#3a3340', outlineW: 0 }); pop(); }
  pop();
}
export function coatRack(x, y, s = 1) { push(); translate(x, y); scale(s); stroke([[0, 0], [0, -900]], 16, { line: '#6e4426' }); shape(ell(0, 0, 90, 20, 10), { fill: '#6e4426', lw: 6 }); for (const k of [-1, 1]) stroke([[0, -860], [k * 70, -900]], 10, { line: '#6e4426' }); shape(spline([[-60, -860], [-120, -600], [-90, -380], [60, -380], [110, -600], [60, -860]]), { fill: '#b8302a', lw: 6 }); shape(ell(0, -900, 70, 30, 12), { fill: '#3a3340', lw: 6 }); pop(); }
export function statue(x, y, s = 1) { push(); translate(x, y); scale(s); shape(rr(-110, -200, 220, 200, 6), { fill: '#e8e0d0', lw: 6 }); shape(spline([[-70, -200], [-80, -520], [-40, -640], [40, -640], [80, -520], [70, -200]]), { fill: '#f4f1ea', lw: 6, shade: () => fillOnly(rect(20, -640, 60, 440), 'rgba(120,110,100,.18)', { boil: .2 }) }); shape(ell(0, -720, 70, 80, 20), { fill: '#f4f1ea', lw: 6 }); stroke([[60, -560], [140, -680]], 22, { line: '#e8e0d0' }); pop(); }
export function donkey(x, y, s = 1, t = 0, face = -1) {
  push(); translate(x, y); scale(s * face, s);
  for (const lx of [-90, -50, 50, 90]) stroke([[lx, -100], [lx, 0]], 18, { line: '#7a6a5a' });
  shape(ell(0, -170, 150, 90, 24), { fill: '#9a8a7a', lw: 6 });
  push(); translate(150, -250); rotate(-.4 + .05 * Math.sin(t * 3)); shape(ell(40, 0, 80, 44, 16), { fill: '#9a8a7a', lw: 6 }); fillOnly(ell(96, 6, 26, 26, 10), '#c8b8a8', { boil: .1 }); fillOnly(ell(20, -14, 9, 9, 6), '#2a2430', { boil: 0 }); for (const k of [0, 1]) shape(ell(-10 + k * 26, -70, 14, 50, 10, -.2 + k * .2), { fill: '#9a8a7a', lw: 5 }); pop();
  stroke([[-150, -180], [-200, -100]], 8, { line: '#5a4a3a' });
  pop();
}
export function barrel(x, y, s = 1) { push(); translate(x, y); scale(s); shape(spline([[-110, 0], [-140, -170], [-110, -340], [110, -340], [140, -170], [110, 0]]), { fill: '#a8703a', lw: 6, shade: () => { for (const yy of [-60, -280]) fillOnly(rect(-150, yy - 10, 300, 22), '#5a4a3a', { boil: 0 }); for (let k = 0; k < 4; k++) stroke([[-70 + k * 46, -330], [-74 + k * 48, -10]], 3, { line: '#8a5a2a' }); } }); pop(); }

// ———— home ————
export function home(t, { glow = 0 } = {}) { livingRoom(t, { glow }); }
// ———— the hook: an emerald held up to the eye, the arena all green behind it ————
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8c88a', { boil: 0 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 16; k++) fillOnly(ell(-40 + k * 76 + (r % 2) * 38, 640 + r * 90, 26, 30, 10), ['#c22f3a', '#3157d6', '#e9b949', '#2f8a4a'][(k + r) % 4], { boil: .2 });
  const k = ss(clamp((u - .2) / .4));
  push(); translate(lerp(900, 540, k), lerp(1400, 1050, k)); emerald(0, 0, 5, -.1); pop();
  if (k > .9) { g.save(); g.fillStyle = 'rgba(40,200,100,.25)'; g.fillRect(-2000, -2000, 5000, 6000); g.restore(); }
  push(); translate(540, 360); scale(.95 + .05 * Math.sin(t * 6));
  text('L’EMPEREUR NÉRON', 0, 0, { font: '400 66px Bungee', fill: '#fff', outlineW: 14 });
  text('ET SON ÉMERAUDE', 0, 100, { font: '400 66px Bungee', fill: '#7affc8', outlineW: 14 });
  pop();
}

// ———— w1: Rome, 2 000 years ago — the arena: tiers of spectators, sand, two gladiators; a statue on a plinth ————
export function w1(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#9ad0f0', { boil: 0 });
  for (let r = 0; r < 6; r++) { shape(rect(X0, 260 + r * 110, X1 - X0, 110), { fill: r % 2 ? '#d8c8a8' : '#e8d8b8', lw: 4 }); for (let k = 0; k < 40; k++) fillOnly(ell(-880 + k * 90 + (r % 2) * 45, 300 + r * 110 + 8 * Math.sin(t * 6 + k + r), 22, 26, 8), ['#c22f3a', '#3157d6', '#e9b949', '#f4f1ea', '#2f8a4a'][(k * 7 + r) % 5], { boil: .2 }); }
  shape(rect(X0, 920, X1 - X0, 60), { fill: '#b8a888', lw: 6 });
  gnd('#e8c88a');
  statue(300, FLOOR - 40, .8);
  if (!VIEW.ins) for (const [x, f, c] of [[1550, 1, '#8a8f98'], [1850, -1, '#c9a44a']]) figure(x, FLOOR - 30, .8, t, { era: 'antique', hat: null, top: c, topS: '#5a5a62', belt: '#5a3a24', skin: '#d8a070', hairC: '#2a1d14', face: f, arms: -1.6 + .6 * Math.sin(t * 6 + x), sm: -.2 });
}
export function emeraldIns(t, u) {   // insert: the emerald in front of the eye — everything turns green
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8c8a8', { boil: 0 });
  const k = ss(clamp(u / .5));
  push(); translate(540, 1000); emerald(0, 0, 7, 0); pop();
  if (k > 0) { g.save(); g.fillStyle = `rgba(40,200,100,${.35 * k})`; g.fillRect(-2000, -2000, 5000, 6000); g.restore(); }
  text('UNE PIERRE VERTE…', 540, 440, { font: '400 60px Bungee', fill: '#2a2430', outlineW: 0 });
}

// ———— w2: about the year 1000 — a monastery scriptorium: arches, a lectern with a big book, a candle, the monk; a donkey at the door ————
export function w2(t) {
  wall('#c8c0b0'); for (let k = 0; k < 4; k++) shape(arc(-500 + k * 700, 700, 200, 360, Math.PI, TAU, 20).concat([[-300 + k * 700, FLOOR - 40], [-700 + k * 700, FLOOR - 40]]), { fill: '#8a8270', lw: 6 });
  plank('#8a6a44', '#6e5034');
  push(); translate(1150, FLOOR - 40); stroke([[0, 0], [0, -400]], 18, { line: '#6e4426' }); shape([[-260, -380], [260, -440], [260, -400], [-260, -340]], { fill: '#6e4426', lw: 6 }); pop();
  bookOpen(1150, FLOOR - 470, .9);
  push(); translate(1460, FLOOR - 480); shape(rr(-16, -80, 32, 80, 6), { fill: '#f4ecd8', lw: 5 }); fillOnly(ell(0, -100, 12, 22 + 4 * Math.sin(t * 9), 8), '#ffb43a', { boil: .4 }); pop();
  donkey(2150, FLOOR - 40, .9, t);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'monk', face: -1, arms: -1.2, mo: mo(), sm: .4 });
}
export function stoneIns(t, u) {   // insert: the dome of glass on the page — the letters swell
  fillOnly(rect(-2000, -2000, 5000, 6000), '#8a6a44', { boil: 0 });
  const k = ss(clamp(u / .5));
  bookOpen(540, 1080, 2, { big: k > .6 });
  readStone(lerp(900, 760, k), lerp(820, 980, k), 1.5);
  text('LA PIERRE DE LECTURE', 540, 440, { font: '400 54px Bungee', fill: '#fff', outlineW: 10 });
  if (k > .6) text('ÇA GROSSIT !', 540, 540, { font: '400 50px Bungee', fill: '#ffe24a', outlineW: 10 });
}

// ———— w3: Italy, about 1286 — a glass-worker's shop: a furnace glow, lenses laid on a table, a barrel ————
export function w3(t) {
  wall('#e8c8a0', '#d8b890', 180);
  shape(rr(-600, 300, 500, 400, 10), { fill: '#9ad0f0', lw: 7, shade: () => { shape([[-560, 700], [-480, 420], [-400, 700]], { fill: '#c8a878', lw: 4 }); shape(rect(-360, 480, 120, 220), { fill: '#e8dcc8', lw: 4 }); } });
  plank('#a87a4a', '#8a5a34');
  push(); translate(300, FLOOR - 40); shape(arc(0, 0, 220, 300, Math.PI, TAU, 20), { fill: '#b8584a', lw: 7 }); fillOnly(ell(0, -80, 90, 70, 20), `rgba(255,${150 + 40 * Math.sin(t * 9)},60,.95)`, { boil: .4 }); pop();
  box(1350, FLOOR - 320, 520, 40, '#6e4426', 6); for (const x of [1380, 1820]) shape(rr(x, FLOOR - 280, 30, 240, 6), { fill: '#5a3a24', lw: 5 });
  for (let k = 0; k < 4; k++) shape(ell(1440 + k * 110, FLOOR - 336, 34, 14, 10), { fill: 'rgba(200,230,255,.6)', lw: 4 });
  barrel(1150, FLOOR - 40, .9);
}
export function rivetIns(t, u) {   // insert: two lenses in frames, joined by a nail — no arms
  fillOnly(rect(-2000, -2000, 5000, 6000), '#e8c8a0', { boil: 0 });
  const k = ss(clamp(u / .5));
  push(); translate(lerp(240, 540, k), 1000); push(); translate(-110, 0); shape(ell(0, 0, 100, 96, 20), { fill: 'rgba(200,230,255,.45)', lw: 12, line: '#8a5a34' }); pop(); pop();
  push(); translate(lerp(840, 540, k), 1000); push(); translate(110, 0); shape(ell(0, 0, 100, 96, 20), { fill: 'rgba(200,230,255,.45)', lw: 12, line: '#8a5a34' }); pop(); pop();
  if (k >= 1) { stroke([[-40 + 540, -60 + 1000], [540, -140 + 1000], [40 + 540, -60 + 1000]], 14, { line: '#8a5a34' }); fillOnly(ell(540, 860, 18, 18, 8), '#c9a44a', { boil: 0 }); }
  text('DEUX VERRES + UN CLOU', 540, 440, { font: '400 54px Bungee', fill: '#2a2430', outlineW: 0 });
  if (k >= 1) text('= LES PREMIÈRES LUNETTES', 540, 1250, { font: '400 44px Bungee', fill: '#fff', outlineW: 10 });
}

// ———— w4: London, about 1730 — an optician's shop: shelves of spectacles, a counter, a hanging sign; Edward Scarlett ————
export function w4(t) {
  wall('#d8ccb8', '#c8bca8', 200);
  for (let r = 0; r < 3; r++) { shape(rect(-700, 300 + r * 180, 900, 24), { fill: '#6e4426', lw: 5 }); for (let k = 0; k < 6; k++) specs(-620 + k * 150, 270 + r * 180, .7, 'temple'); }
  shape(rr(1400, 160, 420, 220, 10), { fill: '#2a2430', lw: 6, shade: () => specs(1610, 270, 1.4, 'temple') });
  plank('#8a6a44', '#6e5034');
  box(900, FLOOR - 300, 600, 260, '#6e4426', 6);
  if (!VIEW.ins) figure(WIT_X, FLOOR - 30, .8, t, { era: 'georgian', face: -1, arms: -1, sm: .5 });
}
export function templeIns(t, u) {   // insert: arms that rest on the ears
  fillOnly(rect(-2000, -2000, 5000, 6000), '#d8ccb8', { boil: 0 });
  const k = ss(clamp(u / .5));
  specs(540, 1000, 3, 'rivet');
  if (k > 0) for (const sx of [-1, 1]) stroke([[540 + sx * 200, 990], [540 + sx * lerp(200, 330, k), 1000], [540 + sx * lerp(200, 340, k), lerp(1000, 1080, k)]], 14, { line: '#c9a44a' });
  text('DES BRANCHES', 540, 440, { font: '400 64px Bungee', fill: '#2a2430', outlineW: 0 }); if (k > .8) text('SUR LES OREILLES !', 540, 540, { font: '400 50px Bungee', fill: '#3157d6', outlineW: 0 });
}
export function titleProp(t) { specs(0, 0, .8, 'temple', Math.sin(t * 2) * .3); }
