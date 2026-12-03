// scenes.js — « L'histoire du réfrigérateur » (formule PANNE) : le frigo de Papy tombe en panne, la glace de Malik fond ;
// à chaque époque une leçon sur le froid (une boîte qui garde le froid, isoler, fabriquer le froid avec une pompe, le compresseur),
// un événement par époque (glissade sur la glace, la glace du lac qui craque, le jet de givre, la gelée qui tombe du frigo),
// des plans variés (désert, intérieur sombre, travelling sur le lac, vue du dessus de la cale, schéma), un gag récurrent
// (les souvenirs que Malik met dans sa poche ressortent à la fin, avec sa glace fondue).
// ACT = { id, u } is set by main.js for the line being spoken (u = progress 0..1); beats set id to the beat name.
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
const iceBlock = (x, y, w, h, a = 1) => shape(rr(x, y, w, h, 10), { fill: `rgba(200,236,255,${a})`, lw: 5, shade: () => { fillOnly(rect(x + 8, y + 8, w * .3, h - 16), 'rgba(255,255,255,.45)', { boil: .2 }); stroke([[x + w * .6, y + 10], [x + w * .75, y + h * .5]], 3, { line: 'rgba(255,255,255,.7)' }); } });

// ———— props ————
// Malik's ice cream: a wafer cone, a pink scoop that droops as it melts, drips; frozen = locked in a block of frost
export function cone(x, y, s = 1, melt = 0, frozen = 0, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape([[-38, -10], [38, -10], [0, 110]], { fill: '#e2a95a', lw: 5, shade: () => { for (let k = -3; k < 4; k++) { stroke([[-40 + k * 18, -10], [k * 10, 110]], 2, { line: 'rgba(140,80,30,.5)' }); stroke([[40 + k * 18, -10], [k * 10 - 30, 110]], 2, { line: 'rgba(140,80,30,.5)' }); } } });
  const m = clamp(melt), r = 46 * (1 - .35 * m), sq = 1 - .45 * m;
  shape(spline([[-48 - 10 * m, -6], [-r, -10 - 40 * sq], [0, -14 - 70 * sq], [r, -10 - 40 * sq], [48 + 10 * m, -6], [26, 4 + 14 * m], [10, -2], [-12, 6 + 22 * m], [-30, -2]]), { fill: '#ff8fb1', lw: 5, shade: () => fillOnly(ell(-14, -10 - 50 * sq, 12, 8, 10), 'rgba(255,255,255,.5)', { boil: .2 }) });
  if (m > .15) for (const [dx, k] of [[-22, 1], [18, .7], [34, .4]]) { const L = 30 + 70 * m * k; shape(spline([[dx - 6, 0], [dx + 6, 0], [dx + 5, L - 6], [dx, L + 6], [dx - 5, L - 6]]), { fill: '#ff8fb1', lw: 4 }); }
  if (frozen > 0) shape(rr(-70, -100, 140, 230, 18), { fill: `rgba(210,240,255,${.6 * frozen})`, lw: 5, shade: () => fillOnly(rect(-56, -86, 30, 200), 'rgba(255,255,255,.4)', { boil: .2 }) });
  pop();
}
export function phone(x, y, s = 1, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-50, -96, 100, 192, 18), { fill: '#2a2430', lw: 6 }); shape(rr(-40, -84, 80, 168, 10), { fill: '#3f6fd6', lw: 3 });
  pop();
}
// the souvenirs Malik keeps: a chip of Persian ice, a handful of sawdust, a frost flake, a bit of jelly
export function souvenir(kind, x, y, s = 1, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(ell(0, 0, 120, 120, 30), { fill: '#fbf7ee', lw: 7 });
  if (kind === 'ice') { iceBlock(-50, -46, 100, 80); }
  if (kind === 'sawdust') { for (let k = 0; k < 26; k++) fillOnly(ell(Math.cos(k * 2.4) * 60 * hash(k), Math.sin(k * 2.4) * 46 * hash(k + 9) + 4, 9, 5, 8, k), ['#c98e4a', '#a8743f', '#e2b070'][k % 3], { boil: .2 }); }
  if (kind === 'frost') { for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3; stroke([[0, 0], [Math.cos(an) * 64, Math.sin(an) * 64]], 8, { line: '#6ab8e8' }); stroke([[Math.cos(an) * 36, Math.sin(an) * 36], [Math.cos(an + .4) * 50, Math.sin(an + .4) * 50]], 6, { line: '#6ab8e8' }); } }
  if (kind === 'jelly') { shape(spline([[-56, 30], [-50, -20], [-20, -50], [20, -50], [50, -20], [56, 30]]), { fill: '#4ac06a', lw: 5, shade: () => fillOnly(ell(-20, -24, 14, 10, 10), 'rgba(255,255,255,.5)', { boil: .2 }) }); }
  text({ ice: 'PERSE', sawdust: 'BOSTON', frost: 'LONDRES', jelly: '1927' }[kind], 0, 84, { font: '800 30px "Baloo 2"', fill: '#2a2420' });
  pop();
}
// the modern fridge (home): two doors, a handle, magnets, a plug and its socket at the side
export function fridgeModern(x, y, { on = 0, open = 0 } = {}) {
  box(x, y - 900, 380, 880, '#e8edf0', 22, 7);
  stroke([[x + 6, y - 600], [x + 374, y - 600]], 6);
  shape(rr(x + 320, y - 820, 22, 160, 10), { fill: '#a8b4bc', lw: 5 }); shape(rr(x + 320, y - 560, 22, 220, 10), { fill: '#a8b4bc', lw: 5 });
  for (const [mx, my, c] of [[x + 70, y - 780, '#ff7a6b'], [x + 150, y - 720, '#3f5bd6'], [x + 90, y - 480, '#e9b949']]) shape(ell(mx, my, 22, 22, 12), { fill: c, lw: 4 });
  shape(rr(x + 60, y - 440, 140, 180, 6), { fill: '#fff', lw: 4 }); for (let k = 0; k < 4; k++) stroke([[x + 80, y - 410 + k * 36], [x + 180, y - 410 + k * 36]], 3, { line: '#7aa' });   // a drawing on the door
  if (!on) { fillOnly(ell(x + 190, y + 10, 240, 30, 20), 'rgba(120,190,240,.45)', { boil: .3 }); }   // a puddle under the dead fridge
  if (on) for (let k = 0; k < 3; k++) { const r = 30 + k * 26 + 10 * Math.sin(on * 20 + k); stroke(arc(x + 400, y - 120, r, r, -.7, .7, 8), 4, { line: 'rgba(60,60,80,.5)' }); }
}
export function socket(x, y, { phone: ph = true, plugged = 0 } = {}) {   // a wall socket: the phone charger in it, or the fridge plug
  shape(rr(x - 40, y - 40, 80, 80, 12), { fill: '#f6f6f2', lw: 5 }); dot(x - 12, y, 5); dot(x + 12, y, 5);
  if (ph) { shape(rr(x - 24, y - 30, 48, 56, 8), { fill: '#fff', lw: 4 }); stroke(spline([[x, y + 26], [x + 10, y + 90], [x - 60, y + 130]], false), 5, { line: '#fff' }); stroke(spline([[x, y + 26], [x + 10, y + 90], [x - 60, y + 130]], false), 2, { line: INK }); }
  if (plugged > 0) { const px = lerp(x + 220, x, plugged); shape(rr(px - 22, y - 26, 44, 52, 8), { fill: '#3a3a40', lw: 4 }); stroke(spline([[px + 20, y], [px + 120, y + 40], [x + 260, y + 200]], false), 7, { line: '#3a3a40' }); }
}
export function home(t, { glow = 0, clockT = 0, fridgeOn = 0, plugged = 0, phoneIn = true } = {}) {
  wall('#efe0c2', '#e2cfab');
  shape(rect(X0, FLOOR - 120, X1 - X0, 80), { fill: '#c9a978', lw: 6 });
  plank('#a67c52', '#8c6440');
  shape(rr(-80, 420, 360, 440, 14), { fill: '#f6efe0', lw: 7 }); stroke([[100, 420], [100, 860]], 6); stroke([[-80, 640], [280, 640]], 6);
  shape(ell(560, 330, 60, 60, 30), { fill: '#fff8e8', lw: 7 }); const ma = clockT * .9 - 1.2; stroke([[560, 330], [560 + Math.cos(ma) * 40, 330 + Math.sin(ma) * 40]], 6); stroke([[560, 330], [586, 320]], 7);
  for (let i = 0; i < 4; i++) shape(rr(470 + i * 46, 600 - (i % 2) * 20, 38, 120 + (i % 2) * 20, 6), { fill: ['#c22f3a', '#3f5bd6', '#e9b949', '#2fbf9b'][i], lw: 4 });
  shape(rect(450, 720, 220, 16), { fill: '#8f6436', lw: 4 });
  socket(880, 1180, { phone: phoneIn, plugged });
  fridgeModern(960, FLOOR - 30, { on: fridgeOn });
  if (glow > 0) fillOnly(rect(X0, -1200, X1 - X0, 3000), `rgba(94,242,255,${.12 * glow})`, { boil: 0 });
}

// ———— the hook: ice in the middle of the desert ————
function yakhchal(x, y, s = 1) {   // the Persian ice house: a tall stepped mud-brick cone over a deep pit, a long shade wall
  push(); translate(x, y); scale(s);
  const DOME = [[-340, 0], [-330, -150], [-280, -330], [-190, -500], [-80, -620], [0, -650], [80, -620], [190, -500], [280, -330], [330, -150], [340, 0]];
  shape(spline(DOME, false).concat([[340, 0], [-340, 0]]), { fill: '#d8a868', lw: 7, shade: () => { for (let k = 1; k < 6; k++) { const y = -k * 105, hw = 340 * Math.sqrt(1 - Math.pow(k * 105 / 650, 2)); stroke(arc(0, y + 30, hw, 30, Math.PI * .05, Math.PI * .95, 12), 3, { line: 'rgba(120,70,30,.4)' }); } fillOnly([[60, -630], [190, -500], [280, -330], [330, -150], [340, 0], [150, 0]], 'rgba(120,70,30,.16)', { boil: .2 }); } });
  shape(rr(-50, -150, 100, 150, 46), { fill: '#3a2418', lw: 6 });
  pop();
}
export function hookScene(t, u) {
  fillOnly(rect(-2000, -2000, 5000, 6000), '#ffb46a', { boil: 0 });
  fillOnly(rect(-2000, 1100, 5000, 2000), '#f0c27a', { boil: 0 });
  push(); translate(540, 960); scale(lerp(1.0, 1.1, u));
  shape(ell(260, -620, 110, 110, 30), { fill: '#fff2a8', lw: 7 });
  for (let k = 0; k < 3; k++) shape(spline([[-700 + k * 500, 180], [-450 + k * 500, 90], [-200 + k * 500, 180]], false), { fill: '#e8b46a', lw: 6 });
  yakhchal(0, 160, 1.05);
  for (let k = 0; k < 4; k++) { const yy = -40 - k * 120, ph = t * 3 + k; stroke(spline([[-500, yy], [-300, yy - 14 * Math.sin(ph)], [-100, yy], [100, yy + 14 * Math.sin(ph)], [300, yy]], false), 4, { line: 'rgba(255,255,255,.35)', boil: .5 }); }   // heat haze
  iceBlock(-60, 60, 120, 90); for (let k = 0; k < 3; k++) { const a = t * 4 + k * 2; dot(-40 + k * 40, 50 + 10 * Math.sin(a), 6 + 3 * Math.sin(a), '#fff'); }
  pop();
  push(); translate(540, 330); scale(.95 + .05 * Math.sin(t * 6));
  text('DE LA GLACE', 0, 0, { font: '400 84px Bungee', fill: '#cdeeff', outlineW: 14 });
  text('EN PLEIN DÉSERT ?', 0, 100, { font: '400 72px Bungee', fill: '#fff', outlineW: 14 });
  pop();
}

// ———— w1: Persia, about 400 BC — the ice house (outside: the pools and the dome; inside: the dark pit full of ice) ————
const W1IN = () => ['a3', 'a4', 'RUSH'].includes(ACT.id);
export function w1(t) {
  if (W1IN()) {   // inside the dome: almost dark, a shaft of light from the top, ice blocks stacked in the pit
    wall('#2a1a14'); for (let k = 0; k < 9; k++) stroke(arc(540, 1500, 900 - k * 90, 1300 - k * 140, Math.PI, TAU, 24), 4, { line: '#3a2418' });
    fillOnly([[480, -200], [600, -200], [900, FLOOR], [180, FLOOR]], 'rgba(255,230,170,.13)', { boil: .3 });
    ground('#3a4a58'); for (let x = -800; x < X1; x += 90) stroke([[x, FLOOR - 30], [x + 60, FLOOR + 400]], 3, { line: 'rgba(200,236,255,.25)' });
    for (const [x, y, w, h] of [[-300, 1080, 260, 160], [-20, 1120, 220, 120], [1020, 1060, 280, 180], [1300, 1100, 240, 140], [1100, 900, 220, 160], [-200, 920, 220, 160]]) iceBlock(x, y, w, h);
    shape(rr(600, 1220, 260, 130, 10), { fill: 'rgba(200,236,255,1)', lw: 6 });   // the slippery slab in the middle
    shape(rr(-160, 560, 200, 300, 90), { fill: '#fff2c8', lw: 7 });   // the door, bright desert outside
    figure(1500, FLOOR - 30, .7, t, { era: 'antique', top: '#c98e4a', topS: '#a8743f', hatC: '#f1e3c2', skin: '#b8804a', beardC: '#3a2416', face: -1, arms: -.4 });   // the ice keeper
    return;
  }
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#ffcf8a', { boil: 0 }); fillOnly(rect(X0, 400, X1 - X0, 700), '#ffdca0', { boil: 0 });
  shape(ell(1700, 300, 90, 90, 30), { fill: '#fff2a8', lw: 6 });
  ground('#e8b46a');
  shape(rect(-900, 520, 1500, 520), { fill: '#c98e4a', lw: 7, shade: () => { for (let k = 0; k < 6; k++) stroke([[-900, 600 + k * 80], [600, 600 + k * 80]], 3, { line: 'rgba(90,50,20,.3)' }); } });   // the tall shade wall
  yakhchal(1250, FLOOR - 40, 1.05);
  for (let k = 0; k < 3; k++) { const x = -500 + k * 420; shape(rr(x, FLOOR + 20, 380, 60, 10), { fill: '#bfe6ff', lw: 5, shade: () => fillOnly(rect(x + 20, FLOOR + 30, 120, 20), 'rgba(255,255,255,.6)', { boil: .2 }) }); }   // the shallow freezing pools (in the shade)
  for (const [x, c] of [[-200, '#c98e4a'], [1750, '#7a4a24']]) figure(x, FLOOR - 30, .66, t, { era: 'antique', top: c, topS: '#7a4a24', hatC: '#f1e3c2', skin: '#b8804a', beardC: '#3a2416', face: x < 0 ? 1 : -1, arms: -.9 });   // ice workers with their tools
  iceBlock(1600, FLOOR - 140, 140, 100);
}
export function cutaway(t, u) {   // insert: the ice house cut in half, like a diagram
  fillOnly(rect(-2000, -2000, 5000, 6000), '#2a1d18', { boil: 0 });
  push(); translate(540, 1020); scale(1.0);
  fillOnly(rect(-420, 0, 840, 420), '#8a5a34', { boil: 0 });
  const OUT = [[-340, 0], [-330, -150], [-280, -330], [-190, -500], [-80, -620], [0, -650], [80, -620], [190, -500], [280, -330], [330, -150], [340, 0]];
  shape(spline(OUT, false).concat([[340, 0], [-340, 0]]), { fill: '#d8a868', lw: 6 });   // the thick walls
  shape(spline(OUT.map(([x, y]) => [x * .74, y * .84]), false).concat([[250, 0], [-250, 0]]), { fill: '#3a2418', lw: 5 });
  shape([[-250, 0], [250, 0], [200, 320], [-200, 320]], { fill: '#2a1a14', lw: 6 });   // the pit
  const n = Math.floor(lerp(2, 12, clamp(u * 1.4))); for (let k = 0; k < n; k++) { const r = Math.floor(k / 4), c = k % 4; iceBlock(-180 + c * 90, 240 - r * 80, 84, 70); }
  for (const [sx, a] of [[-1, 0], [1, 0]]) { push(); translate(sx * 460, -260); text('☀', 0, 0, { font: '400 70px "Baloo 2"', fill: '#ffcf3a' }); pop(); }
  text('MURS TRÈS ÉPAIS', 0, -720, { font: '400 46px Bungee', fill: '#fff', outlineW: 10 });
  stroke([[-170, -680], [-200, -420]], 6, { line: '#fff' }); stroke([[170, -680], [200, -420]], 6, { line: '#fff' });
  pop();
}

// ———— w2: Boston 1806 — the frozen lake, ice cutters with long saws, blocks stacked for the ship ————
export function w2(t) {
  fillOnly(rect(X0, -1200, X1 - X0, 2700), '#cfe0ee', { boil: 0 });
  for (let k = 0; k < 9; k++) { const x = -800 + k * 380; shape([[x - 120, 960], [x, 600 - 60 * hash(k)], [x + 120, 960]], { fill: '#2f6b4a', lw: 6 }); shape([[x - 70, 760], [x, 640 - 60 * hash(k)], [x + 70, 760]], { fill: '#f6fbff', lw: 0, stroke: false }); }
  shape(rect(X0, 960, X1 - X0, 80), { fill: '#f6fbff', lw: 5 });
  ground('#d8eefa'); for (let k = 0; k < 9; k++) stroke(spline([[-800 + k * 360, FLOOR + 30 + 40 * hash(k)], [-600 + k * 360, FLOOR + 80], [-500 + k * 360, FLOOR + 160]], false), 3, { line: 'rgba(120,170,210,.5)' });
  // the icehouse and the ship's mast far away
  box(1700, 720, 420, 260, '#8a5a34', 6); shape([[1680, 720], [1910, 600], [2140, 720]], { fill: '#6e4426', lw: 6 });
  stroke([[-500, 960], [-500, 380]], 10, { line: '#6e4426' }); stroke([[-620, 520], [-380, 520]], 8, { line: '#6e4426' });
  // cut blocks, in a grid, and the workers with their saws
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) iceBlock(1180 + c * 130, FLOOR - 140 - r * 110, 120, 100);
  for (const [x, c] of [[-150, '#7a2a2a'], [1500, '#3a3340']]) { figure(x, FLOOR - 20, .66, t, { era: 'georgian', hat: 'tricorn', hatC: '#2a2430', top: c, skin: '#f2c9a0', face: x < 0 ? 1 : -1, arms: -.8 + .3 * Math.sin(t * 6 + x) });
    stroke([[x + (x < 0 ? 60 : -60), FLOOR - 200], [x + (x < 0 ? 220 : -220), FLOOR - 40 + 20 * Math.sin(t * 6 + x)]], 8, { line: '#8a8f98' }); }
  // the crack under Papy (b3) and the hole
  if (ACT.id === 'b3' || ACT.id === 'b4' || ACT.id === 'RUSH') { const k = ACT.id === 'b3' ? clamp(ACT.u * 1.6) : 1;
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, L = 260 * k * (.6 + .4 * hash(i)); stroke([[730, FLOOR + 20], [730 + Math.cos(a) * L * .6, FLOOR + 20 + Math.sin(a) * L * .25], [730 + Math.cos(a + .2) * L, FLOOR + 20 + Math.sin(a + .2) * L * .4]], 5, { line: '#5a8ab0' }); } }
}
export const W2HOLE = () => ACT.id === 'RUSH' || on('b3', .6) || ACT.id === 'b4';
export function hole(x, y, s = 1) { shape(ell(x, y, 150 * s, 40 * s, 20), { fill: '#2a5a8a', lw: 6 }); fillOnly(ell(x - 30 * s, y - 6 * s, 60 * s, 12 * s, 12), 'rgba(255,255,255,.25)', { boil: .3 }); }
export function iceFront(x, y, s = 1) { fillOnly([[x - 200 * s, y], [x + 200 * s, y], [x + 260 * s, y + 300], [x - 260 * s, y + 300]], '#d8eefa', { boil: .2 }); stroke(arc(x, y, 150 * s, 40 * s, 0, Math.PI, 16), 6); }
export function hold(t, u) {   // top view of the ship's hold: blocks of ice packed in sawdust
  fillOnly(rect(-2000, -2000, 5000, 6000), '#c98e4a', { boil: 0 });
  for (let k = 0; k < 200; k++) fillOnly(ell(hash(k) * 1080, hash(k + 300) * 1920, 9, 5, 8, k), ['#a8743f', '#e2b070', '#b8804a'][k % 3], { boil: .3 });
  for (let k = 0; k < 9; k++) stroke([[-100, k * 240 - 60], [1200, k * 240 - 40]], 14, { line: '#6e4426' });
  const n = Math.floor(lerp(4, 15, clamp(u * 1.3)));
  for (let k = 0; k < n; k++) { const r = Math.floor(k / 3), c = k % 3; push(); translate(250 + c * 290, 420 + r * 230); rotate((hash(k) - .5) * .1); iceBlock(-120, -90, 240, 180); pop(); }
  // sawdust being shovelled in from above
  for (let k = 0; k < 30; k++) { const yy = ((t * 600 + k * 70) % 900) + 200; fillOnly(ell(900 + 40 * Math.sin(k), yy, 8, 5, 8), '#e2b070', { boil: .3 }); }
  text('SCIURE = ISOLANT', 540, 1300, { font: '400 56px Bungee', fill: '#fff', outlineW: 12 });
}

// ———— w3: London 1834 — Jacob Perkins's workshop, the hand-cranked machine that makes cold ————
export function perkins(x, y, s, t, { crank = 0, burst = 0 } = {}) {
  push(); translate(x, y); scale(s);
  box(-420, -120, 840, 120, '#5b341d', 8);   // the bench
  // the crank wheel and the pump
  push(); translate(-300, -330); shape(ell(0, 0, 120, 120, 30), { fill: '#6e6878', lw: 7 }); for (let k = 0; k < 6; k++) { const a = crank + k * Math.PI / 3; stroke([[0, 0], [Math.cos(a) * 110, Math.sin(a) * 110]], 6); }
  const ha = crank; stroke([[Math.cos(ha) * 110, Math.sin(ha) * 110], [Math.cos(ha) * 110 + 40, Math.sin(ha) * 110]], 14, { line: '#8a5a34' }); pop();
  box(-200, -420, 120, 300, '#a8743f', 10); stroke([[-300, -330], [-140, -380]], 10, { line: '#8a8f98' });
  // the coil (the cold side) in a tub of water, the hot coil, pipes, a gauge
  box(0, -340, 220, 220, '#3a5a7a', 10); for (let k = 0; k < 5; k++) stroke(arc(110, -280 + k * 34, 80, 14, 0, Math.PI, 10), 6, { line: '#b8c8d8' });
  stroke([[-80, -400], [40, -400], [40, -340]], 10, { line: '#c9a46a' }); stroke([[220, -230], [300, -230], [300, -450], [-80, -450], [-80, -400]], 10, { line: '#c9a46a' });
  shape(ell(300, -500, 44, 44, 20), { fill: '#f6efe0', lw: 6 }); stroke([[300, -500], [300 + 30 * Math.cos(-1 + crank * .2), -500 + 30 * Math.sin(-1 + crank * .2)]], 4, { line: '#c22f3a' });
  if (burst > 0) for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .25, r = 120 + 380 * burst; fillOnly(ell(300 + Math.cos(a) * r * .5 - 200 * burst, -460 + Math.sin(a) * r * .4, 50 + 60 * burst, 40 + 40 * burst, 14), `rgba(235,248,255,${.8 * (1 - burst * .4)})`, { boil: .5 }); }
  pop();
}
export function w3(t) {
  wall('#5a3a30'); for (let r = 0; r < 18; r++) for (let c = 0; c < 16; c++) stroke(rr(-800 + c * 200 + (r % 2) * 100, -200 + r * 90, 190, 80, 4), 2, { line: '#4a2e26' });
  for (const wx of [-400, 1500]) { shape(rr(wx, 420, 300, 380, 8), { fill: '#a8b0b8', lw: 7 }); stroke([[wx + 150, 420], [wx + 150, 800]], 5); stroke([[wx, 610], [wx + 300, 610]], 5); fillOnly(rr(wx + 10, 430, 280, 360, 6), 'rgba(255,255,255,.25)', { boil: .5 }); }   // foggy windows
  plank('#4a3226', '#3a261c');
  for (const lx of [200, 1300]) { stroke([[lx, 300], [lx, 460]], 5); shape(ell(lx, 490, 30, 36, 12), { fill: '#ffe9a8', lw: 5 }); fillOnly(ell(lx, 500, 160, 160, 20), 'rgba(255,220,140,.12)', { boil: .3 }); }
  const cr = on('c3') ? ACT.u * 18 : 0, bu = on('c3', .6) ? clamp((ACT.u - .6) / .25) : (ACT.id === 'c4' ? 1 : 0);
  if (!VIEW.ins) perkins(1060, FLOOR - 40, 1, t, { crank: cr, burst: ACT.id === 'c4' ? .6 : bu });
  figure(1620, FLOOR - 30, .7, t, { era: 'victorian', hat: null, top: '#2a2430', vest: '#5a4a3a', skin: '#f2c9a0', hairC: '#e8e8e8', beardC: null, glasses: 1, face: -1, arms: -.7 });   // Jacob Perkins
}
export function cycle(t, u) {   // insert: the machine as a diagram — the fluid goes round: it boils in the cold coil (takes the heat), the pump squeezes it, it gives the heat away
  fillOnly(rect(-2000, -2000, 5000, 6000), '#f4ecd8', { boil: 0 });
  for (let k = 0; k < 30; k++) stroke([[0, k * 70], [1080, k * 70]], 2, { line: 'rgba(90,120,160,.15)' });
  push(); translate(540, 880);
  const P = [[-300, -300], [300, -300], [300, 300], [-300, 300]];
  stroke([...arc(0, 0, 330, 330, -Math.PI, 0, 30)], 16, { line: '#e8452f' }); stroke([...arc(0, 0, 330, 330, 0, Math.PI, 30)], 16, { line: '#3f8fe0' });
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + t * 1.2, c = Math.sin(a) < 0 ? '#e8452f' : '#3f8fe0'; push(); translate(Math.cos(a) * 330, Math.sin(a) * 330); rotate(a + Math.PI / 2); shape([[-24, -18], [24, 0], [-24, 18]], { fill: c, lw: 4 }); pop(); }
  box(-120, -420, 240, 140, '#8a8f98', 12); text('POMPE', 0, -350, { font: '400 40px Bungee', fill: '#fff', outlineW: 8 });
  const k = clamp(u * 1.5);
  if (k > .2) { text('CHAUD', 0, -170, { font: '400 54px Bungee', fill: '#e8452f', outlineW: 10 }); text('dehors', 0, -110, { font: '800 40px "Baloo 2"', fill: '#2a2420' }); }
  if (k > .6) { text('FROID', 0, 160, { font: '400 54px Bungee', fill: '#3f8fe0', outlineW: 10 }); text('dedans', 0, 220, { font: '800 40px "Baloo 2"', fill: '#2a2420' }); for (let i = 0; i < 4; i++) { const yy = 420 + ((t * 80 + i * 40) % 160); stroke([[-200 + i * 130, yy], [-200 + i * 130, yy + 40]], 6, { line: '#e8452f' }); } }
  pop();
}

// ———— w4: USA 1927 — a kitchen, the fridge with the round pump on top ————
export function monitorTop(x, y, s, t, { open = 0, hum = 0 } = {}) {
  push(); translate(x, y); scale(s);
  for (const lx of [-150, 130]) box(lx, -120, 22, 120, '#3a3340', 4);
  box(-170, -820, 340, 700, '#f4f1ea', 16, 7);
  if (open > 0) { const w = 340 * (1 - open * .85); fillOnly(rr(-160, -810, 320, 680, 10), '#dfe9ef', { boil: 0 }); for (const yy of [-620, -420]) stroke([[-150, yy], [150, yy]], 6, { line: '#a8b4bc' }); fillOnly(rr(-150, -800, 300, 660, 10), 'rgba(255,255,220,.25)', { boil: .2 });
    shape([[-170, -820], [-170 + w, -830 + 40 * open], [-170 + w, -110 - 40 * open], [-170, -120]], { fill: '#f4f1ea', lw: 7 }); }
  else { shape(rr(110, -620, 34, 120, 8), { fill: '#c9b48a', lw: 5 }); stroke([[-170, -340], [170, -340]], 5); }
  // the round compressor on top, with its ribs
  const hv = hum ? Math.sin(t * 60) * 2 : 0;
  push(); translate(hv, -820); shape(rr(-90, -40, 180, 40, 8), { fill: '#d8d4c8', lw: 6 });
  shape(rr(-120, -260, 240, 220, 110), { fill: '#e8e4d8', lw: 7, shade: () => { for (let k = 0; k < 9; k++) stroke([[-110 + k * 27, -250], [-110 + k * 27, -50]], 3, { line: 'rgba(120,110,90,.4)' }); } }); pop();
  pop();
}
export function w4(t) {
  wall('#bfe3c8'); for (let x = -800; x < X1; x += 90) stroke([[x, 820], [x, FLOOR - 40]], 3, { line: '#a8d0b4' }); stroke([[X0, 820], [X1, 820]], 6);
  ground('#f4f1ea'); for (let r = 0; r < 8; r++) for (let x = -900 + (r % 2) * 90; x < X1; x += 180) fillOnly([[x, FLOOR - 40 + r * 70], [x + 90, FLOOR - 40 + r * 70], [x + 110, FLOOR + 30 + r * 70], [x + 20, FLOOR + 30 + r * 70]], '#2a2430', { boil: .1 });
  shape(rr(-250, 460, 340, 320, 8), { fill: '#cfeaff', lw: 7 }); stroke([[-80, 460], [-80, 780]], 5); shape(spline([[-260, 450], [-140, 460], [-180, 620], [-260, 700]]), { fill: '#ff8f8f', lw: 5 }); shape(spline([[100, 450], [-20, 460], [20, 620], [100, 700]]), { fill: '#ff8f8f', lw: 5 });
  box(1500, 1000, 360, 340, '#f4f1ea', 8); for (const bx of [1560, 1700]) shape(ell(bx + 30, 1000, 46, 14, 12), { fill: '#3a3340', lw: 4 }); shape(rr(1520, 1140, 320, 160, 8), { fill: '#3a3340', lw: 5 });   // the stove
  const op = ACT.id === 'e2' ? clamp((ACT.u - .25) * 4) : 0;
  monitorTop(1130, FLOOR - 30, 1, t, { open: op, hum: ACT.id === 'e3' ? 1 : 0 });
  if (op > 0) for (let k = 0; k < 6; k++) { const a = (t * 1.5 + k * .4) % 1; fillOnly(ell(1000 - a * 500, 900 + k * 70 + a * 120, 80 + a * 80, 30 + a * 30, 16), `rgba(240,250,255,${.5 * (1 - a)})`, { boil: .5 }); }
  // the jelly on the shelf: it wobbles, then falls with a SPLOTCH
  if (ACT.id === 'e2') { const f = clamp((ACT.u - .6) / .15), wb = Math.sin(t * 30) * .1 * op;
    if (op > 0 && f < 1) { push(); translate(lerp(1080, 760, f), lerp(780, FLOOR - 20, f * f)); rotate(wb + f * 2); shape(spline([[-50, 30], [-44, -16], [-18, -46], [18, -46], [44, -16], [50, 30]]), { fill: '#4ac06a', lw: 5 }); pop(); }
    if (f >= 1) shape(spline([[640, FLOOR], [700, FLOOR - 30], [760, FLOOR - 10], [820, FLOOR - 34], [880, FLOOR + 4], [800, FLOOR + 30], [700, FLOOR + 26]]), { fill: '#4ac06a', lw: 5 }); }
  if (ACT.id === 'e3' || ACT.id === 'e4') shape(spline([[640, FLOOR], [700, FLOOR - 30], [760, FLOOR - 10], [820, FLOOR - 34], [880, FLOOR + 4], [800, FLOOR + 30], [700, FLOOR + 26]]), { fill: '#4ac06a', lw: 5 });
  figure(1700, FLOOR - 30, .7, t, { era: 't_lady', hat: null, skin: '#f2c9a0', hairC: '#5a3a24', face: -1, arms: ACT.id === 'e2' && ACT.u > .7 ? -2 : -.4 });   // the cook
}

export function titleProp(t) { cone(0, 0, .45, .3 + .2 * Math.sin(t * 2)); }
