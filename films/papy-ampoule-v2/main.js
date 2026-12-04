// Le Livre de Papy — « L'histoire de l'ampoule » (formule PANNE : à chaque époque, la lumière s'éteint) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, reset, noodle } from './toon.js';
import { papy, malik, PAL, book, dino, backpack, hand } from './chars.js';
import * as Wd from './scenes.js';
import { figure } from './people.js';
import { q, LINE, vdur, VO, SHOTS, shotAt, WIPES, TAGS, CUES, DUR, B, worldSpan, TRANS } from './story.js';

init(document.getElementById('c'));
const LIPS = await (async () => { try { const r = await fetch('voices/lips.json'); if (r.ok) return await r.json(); } catch (e) { } return {}; })();
const FLOOR = Wd.FLOOR, MX = 330, PX = 730, PORT = [540, 880];

// —— lip sync (stepped at 12 fps) ——
function talk(who, t) {
  const tq = q(t);
  for (const [id, t0] of Object.entries(VO)) {
    if (LINE[id].who !== who) continue;
    if (tq >= t0 && tq < t0 + vdur(id)) { const k = Math.floor((tq - t0) * 24), lp = LIPS[id]; const o = lp ? (lp.o[k] ?? 0) : .4, b = lp ? (lp.b[k] ?? .5) : .5; return { o, w: .8 + .45 * b - .2 * o, talking: true, id }; }
  }
  return { o: 0, w: 1, talking: false };
}
const speaking = t => { const m = talk('PAPY', t); if (m.talking) return 'PAPY'; return talk('MALIK', t).talking ? 'MALIK' : null; };
const popOpen = x => x <= 0 ? 0 : back(clamp(x / .32), 1.7);
function cam(cx, cy, z, shake = 0, t = 0) {
  reset(); translate(W / 2, H / 2);
  if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); }
  scale(z); translate(-cx, -cy);
}
const legsWalk = (tq, on, amp = 22) => on ? [[Math.sin(tq * 14) * amp, -Math.max(0, Math.cos(tq * 14)) * 14], [-Math.sin(tq * 14) * amp, -Math.max(0, -Math.cos(tq * 14)) * 14]] : [[0, 0], [0, 0]];
const landSq = (t, tl) => { const u = t - tl; if (u < 0 || u > .5) return 1; return 1 - .22 * Math.exp(-u * 9) * Math.cos(u * 30); };
const blinkP = t => { const k = Math.floor(t * 12); return k % 47 === 0; };
const blinkM = t => { const k = Math.floor(t * 12); return k % 31 === 0 || k % 31 === 1 && hash(Math.floor(k / 31)) > .5; };

// —— the state of the story at time t: is there light (home, each era)? How long each light lasted; how often Papy's head lit up ——
const AT = (id, k) => VO[id] + vdur(id) * k;
const LA = (id, t) => clamp((t - VO[id]) / vdur(id));
function state(t) { const s = shotAt(t); return { light: s[2] === 'ins' || t < AT('h1', .15) || t >= AT('z2', .35) ? 1 : 0 }; }
const WITS = {};
const LIGHTS = [['a2', .7, 'LA GRAISSE', 'ELLE FUME !'], ['b2', .65, 'L’HUILE', 'UN COURANT D’AIR !'], ['c2', .75, 'LE SUIF', 'UNE SOURIS !'], ['e3', .5, 'EDISON', '13 H… POP !'], ['z1', .3, 'LA LED', '25 000 H']];
const OFF = { w1: () => AT('a2', .7), w2: () => AT('b2', .65), w3: () => AT('c2', .75), w4: () => AT('e3', .5) };
const lampOn = (w, t) => OFF[w] ? t < OFF[w]() : 1;
const nightA = (w, t) => OFF[w] ? ss(clamp((t - OFF[w]()) / .4)) : 0;
const HEADS = [['a3', .1], ['b3', .3], ['c3', .1], ['z4', .1]];
const papyHat = t => null;
const box_ = (x, y, w, h) => shape(rr(x - w / 2, y, w, h, 8), { fill: '#8a6a44', lw: 6 });
const malikW = P => malik(P);
// Papy's bald head shining in the dark
const headGlow = (P, a, r = 320) => { if (a <= 0) return; const x = P.x + 10 * (P.face || 1), y = (P.y ?? FLOOR) - 690; Wd.glowAt(x, y, r, .9 * a, '255,250,200'); for (let k = 0; k < 8; k++) { const b = k / 8 * TAU + q(0) ; stroke([[x + Math.cos(b) * 150, y + Math.sin(b) * 110], [x + Math.cos(b) * 200, y + Math.sin(b) * 150]], 6, { line: `rgba(255,240,150,${.8 * a})` }); } };
// —— default poses ——
function P_(t, o = {}) {
  const m = talk('PAPY', t), tq = q(t), sp = speaking(t);
  return { x: PX, y: FLOOR, face: -1, lid: .36, brow: .2, look: sp === 'MALIK' ? [.6, .2] : [.2, .1], blink: blinkP(t), mouth: { o: m.o, w: m.w, sm: .55 }, sq: 1 + .008 * Math.sin(tq * 2.3), headTilt: .04 + (m.talking ? (m.o - .3) * .06 : 0), ...o };
}
function M_(t, o = {}) {
  const m = talk('MALIK', t), tq = q(t), sp = speaking(t), st = state(t);
  return { x: MX, y: FLOOR, face: 1, t, nerv: .3, look: sp === 'PAPY' ? [.6, -.4] : [.4, -.2], blink: blinkM(t), mouth: { o: m.o * 1.15, w: m.w, sm: -.3 }, pack: st.pack, packP: { dinoOut: 0, cars: 0 }, holdF: st.dinoHeldM ? 'dino' : null, dinoSick: 1,
    armF: st.dinoHeldM ? { h: [40, 60], bend: 20, fist: true } : (st.pack === 'arms' ? { h: [60, 70], bend: 30, fist: true } : undefined), armB: st.pack === 'arms' ? { h: [70, 60], bend: -30, fist: true } : undefined,
    sq: 1 + .012 * Math.sin(tq * 3.1), headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, ...o };
}
// sucked into / spat out of the portal
function sucked(P, t, t0, t1) { const u = ei(seg(t, t0, t1)); if (u <= 0) return P; return { ...P, x: lerp(P.x, PORT[0], u), y: lerp(P.y, PORT[1] + 250, u), s: (P.s ?? 1) * (1 - u * .95), sq: 1 + u * .6, lean: (P.lean || 0) + u * .4 }; }
function spit(P, t, t0, tl, h = 180) {
  if (t < t0) return null;
  if (t < tl) { const u = seg(t, t0, tl), x = lerp(PORT[0], P.x, u), y = lerp(PORT[1] + 120, P.y, u) - Math.sin(u * Math.PI) * h; return { ...P, x, y, sq: 1.25 - u * .25, s: (P.s ?? 1) * lerp(.4, 1, eo(u * 2)), lean: (1 - u) * .5 * (P.face || 1), armF: { h: [60, -170], bend: 30 }, armB: { h: [-60, -170], bend: -30 } }; }
  return { ...P, sq: landSq(t, tl) };
}

// —— transitions: how each world is entered (the previous world's exit kind) ——
const ORDER = CUES.map(c => c.name);
const ENTRY = Object.fromEntries(ORDER.map((w, i) => [w, i ? TRANS[ORDER[i - 1]] || 'portal' : null]));
// —— worlds ——
function world(w, t, o = {}) {
  if (w === 'home' || w === 'home2') Wd.home(t, { glow: o.glow || 0 });
  else Wd[w](t, o);
}

// —— draw both leads with the given poses (Papy is drawn behind when he stands further right) ——
let BR = [null, 0];
// what Malik holds: the blown bulb (home), the new LED (home again, until it is in)
const heldAt = t => { const s = shotAt(t); if (s[2] === 'end' || s[2] === 'act') return null; if (s[3] === 'home' && t > AT('h1', .3)) return (x, y) => Wd.bulb(x + 10, y - 40, .35, { on: 0, blown: 1 }); return null; };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malikW(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// in each era the light goes out — smoke, a draught, a mouse, a pop — and in the dark, Papy's head shines
const swing = (sx, sy, x, y) => ({ h: [x - sx, y - sy], bend: 14 });
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), la = LA(id, t), na = nightA(w, t);
  if (w === 'home') {   // h1: pop — the bulb blows
    cam(560, 1000, 1.0); world(w, t);
    const pk = t - AT('h1', .15);
    papy({ ...p, x: 760, face: -1, look: [-.3, -1], lid: pk > 0 ? 0 : .4, eyeS: pk > 0 ? 1.2 : 1 });
    malikW({ ...m, x: 360, face: 1, look: [.4, -1], eyeS: pk > 0 ? 1.3 : 1, nerv: pk > 0 ? 1 : .3, mouth: pk > 0 ? { o: .5 + .4 * talk('MALIK', t).o, w: 1, sm: -.6 } : m.mouth, noHold: true });
    if (pk > 0) Wd.night(.75 * ss(clamp(pk / .3)));
    if (pk > 0 && pk < .5) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; stroke([[560 + Math.cos(a) * 140, 330 + Math.sin(a) * 140], [560 + Math.cos(a) * 220, 330 + Math.sin(a) * 220]], 8, { line: '#fff2a0' }); } }
    if (pk > 0 && pk < 1.6) word('POP !', 560, 560, -.06, '#ffe24a', 110);
    return; }
  if (w === 'w1') {   // a2: it smokes, he sneezes, it's out — a3/a4: in the dark, Papy's head shines
    cam(1150, 1000, .9); world(w, t);
    const sn = id === 'a2' && la > .5 && la < .72;
    papy({ ...p, x: 820, face: 1, look: id === 'a2' ? [.9, .2] : [.6, -.4], lid: id === 'a4' ? .5 : .3, mouth: id === 'a4' ? { ...p.mouth, sm: .8 } : p.mouth });
    malikW({ ...m, x: 1080, face: id === 'a2' ? 1 : -1, look: id === 'a2' ? [.8, .3] : [-.6, -.9], eyeS: sn ? .6 : 1.15, lid: sn ? .9 : 0, mouth: sn ? { o: .9, w: 1, sm: -.3 } : m.mouth, lean: sn ? -.15 : 0, armF: id === 'a3' ? { h: [-100, -160], bend: 20 } : undefined, noHold: true });
    if (sn) word('ATCHOUM !', 1150, 560, -.05, '#fff', 84);
    Wd.night(na); headGlow({ x: 820, face: 1 }, na * (id === 'a2' ? 0 : 1));
    if (id === 'a3' && la > .3) word('TA TÊTE BRILLE !', 1150, 560, .05, '#ffe24a', 66);
    return; }
  if (w === 'w2') {   // b2: a draught blows the flame out — b3: Papy's head « lights up again »
    cam(1150, 1000, .9); world(w, t);
    papy({ ...p, x: 820, face: 1, look: [.9, -.2], lid: .3, mouth: id === 'b3' ? { ...p.mouth, sm: .7 } : p.mouth });
    malikW({ ...m, x: 1060, face: 1, look: id === 'b2' && la > .55 ? [.9, -.6] : [.9, .1], eyeS: la > .55 ? 1.2 : 1, mouth: { ...m.mouth, sm: id === 'b2' && la < .5 ? .8 : -.4 }, noHold: true });
    if (id === 'b2' && la > .5) for (let k = 0; k < 5; k++) { const ph = (t * 1.5 + k / 5) % 1; stroke(spline([[2000 - ph * 900, 500 + k * 40], [1900 - ph * 900, 480 + k * 40], [1800 - ph * 900, 510 + k * 40]]), 5, { line: `rgba(255,255,255,${.8 * (1 - ph)})` }); }
    if (id === 'b2' && la > .55) word('FFFFOU !', 1150, 560, -.05, '#bfe0f4', 84);
    Wd.night(na); headGlow({ x: 820, face: 1 }, na);
    return; }
  if (w === 'w3') {   // c2: a mouse eats the candle — c3: Malik reads by the light of Papy's head
    cam(1150, 1000, .9); world(w, t);
    if (id === 'c2') Wd.mouse(1470 - 20 * Math.sin(tq * 3), FLOOR - 322, .8, t, -1);
    const rd = (id === 'c3' && la > .4) || id === 'c4';
    papy({ ...p, x: 820, face: 1, look: [.9, .2], lid: .45, lean: rd ? .25 : 0, mouth: id === 'c3' ? { ...p.mouth, sm: .6 } : p.mouth });
    malikW({ ...m, x: 1080, face: id === 'c2' ? 1 : -1, look: id === 'c2' ? [.9, .3] : [-.5, .5], eyeS: id === 'c2' ? 1.25 : 1, mouth: { ...m.mouth, sm: id === 'c2' ? -.5 : .7 }, armF: id === 'c2' ? { h: [120, -100], bend: 10 } : rd ? { h: [-90, -60], bend: -20 } : undefined, holdF: rd ? (x, y) => { push(); translate(x - 30, y - 20); shape(rr(-50, -36, 100, 72, 6), { fill: '#7a2a2a', lw: 5 }); pop(); } : null, noHold: true });
    if (id === 'c2' && la > .4) word('CROC CROC !', 1150, 560, -.05, '#c8ccd4', 76);
    Wd.night(na); headGlow({ x: 820, face: 1, y: FLOOR + (rd ? 60 : 0) }, na);
    return; }
  if (w === 'w4') {   // e3: thirteen hours… then pop
    cam(1250, 1000, .9); world(w, t);
    const pk = t - OFF.w4();
    papy({ ...p, x: 780, face: 1, look: [.9, -.2], lid: pk > 0 ? 0 : .3, eyeS: pk > 0 ? 1.2 : 1 });
    malikW({ ...m, x: 1050, face: 1, look: [.9, -.4], eyeS: pk > 0 ? 1.3 : 1.1, mouth: pk > 0 ? { o: .6, w: 1, sm: -.5 } : { ...m.mouth, sm: .8 }, armF: { h: [120, -140], bend: 10 }, noHold: true });
    if (pk > 0 && pk < .4) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; stroke([[1450 + Math.cos(a) * 90, FLOOR - 470 + Math.sin(a) * 90], [1450 + Math.cos(a) * 150, FLOOR - 470 + Math.sin(a) * 150]], 7, { line: '#fff2a0' }); }
    if (pk > 0 && pk < 1.6) word('POP !', 1250, 560, .06, '#ffe24a', 110);
    Wd.night(na * .8); headGlow({ x: 780, face: 1 }, na);
    return; }
  if (w === 'home2' && id === 'z2') {   // on a chair, he screws the LED in — light!
    cam(560, 1000, 1.0); world(w, t);
    const on = t >= AT('z2', .35);
    box_(420, FLOOR - 200, 220, 160);
    papy({ ...p, x: 800, face: -1, look: [-.4, -1], lid: .3, mouth: on ? { ...p.mouth, sm: .9 } : p.mouth });
    malikW({ ...m, x: 420, y: FLOOR - 160, face: 1, look: [.7, -1], mouth: { ...m.mouth, sm: on ? 1 : .3 }, armF: on ? { h: [100, -230], bend: 20 } : { h: [80 + 10 * Math.sin(tq * 10), -280], bend: 20 }, noHold: true });
    if (on) word('LA LUMIÈRE !', 560, 560, -.05, '#7affc8', 84);
    return; }
  if (w === 'home2') {   // z4: the light is back — and Papy's head still shines
    cam(560, 1000, 1.0); world(w, t);
    papy({ ...p, x: 760, face: -1, look: [-.6, -.6], lid: .5, mouth: { ...p.mouth, sm: .3 }, armB: { h: [-40, -300], bend: 30 } });
    malikW({ ...m, x: 360, face: 1, look: [.7, -.8], mouth: { o: .4 + .4 * talk('MALIK', t).o, w: 1, sm: 1 }, armF: { h: [130, -150], bend: 10 }, noHold: true });
    headGlow({ x: 760, face: -1 }, .7 + .3 * Math.sin(t * 6), 260);
    if (la > .3) word('ELLE BRILLE ENCORE !', 560, 560, .05, '#ffe24a', 60);
    return; }
}
// ———————————————————— shots ————————————————————
function shotLine(t, s) {
  const [t0, t1, shot, w, id] = s, tq = q(t), u = seg(t, t0, t1);
  BR = [w, t]; Wd.VIEW.ins = shot === 'ins'; Wd.ACT.id = id; Wd.ACT.u = u;
  const glowHome = w === 'home' && t > B('home', 'BURST')[0];
  const portalOpenHome = glowHome && t < worldSpan('home')[1];
  const base = () => { world(w, t, { glow: glowHome ? 1 : 0 }); if (portalOpenHome) Wd.portal(PORT[0], PORT[1] - 120, 200, t); };
  let p = P_(t), m = M_(t);
  if (w === 'home' && portalOpenHome) { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; m.nerv = .8; m.eyeS = 1.12; m.look = [.4, -.8]; }
  Wd.ACT.wmo = 0;
  Wd.ACT.bulb = t < AT('h1', .15) ? 0 : t < AT('z2', .35) ? 1 : 2;
  Wd.ACT.lamp = lampOn(w, t) ? 1 : 0;
  Wd.ACT.smoke = w === 'w1' ? ss(clamp((t - AT('a2', .25)) / .5)) : 0;
  Wd.ACT.eaten = w === 'w3' ? ss(clamp((t - AT('c2', .15)) / (vdur('c2') * .6))) : 0;
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .3; p.mouth.sm = .5; m.nerv = .8; m.eyeS = 1.12; }
  if (id === 'z3') { p.lid = .55; p.mouth.sm = .8; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)); cam(lerp(1450, 600, pan), 1030, .85); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(1.7, 1.9, ss(u)); cam(PX - 10, 820, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w1: Wd.lampIns, w3: Wd.suifIns, w4: Wd.filamentIns, home2: Wd.ledIns })[w](t, u); return; }
  else if (shot === 'end') endCard(t);
}
function shotBeat(t, s) {
  const [t0, t1, name, w] = s, tq = q(t), u = seg(t, t0, t1);
  BR = [w, t]; Wd.VIEW.ins = false; Wd.ACT.id = ''; Wd.ACT.u = 0;
  let p = P_(t), m = M_(t);
  if (name === 'arrive' && ENTRY[w] !== 'portal') {
    const k = ENTRY[w]; cam(540, 990, 1.0); world(w, t);
    if (k === 'door') { const wk = ss(seg(tq, t0, t0 + .6)); papy({ ...p, x: lerp(-150, PX, wk), legs: legsWalk(tq, wk < 1), face: 1, look: [.6, .2] }); malikW({ ...m, x: lerp(-400, MX, wk), legs: legsWalk(tq + .2, wk < 1, 24), eyeS: 1.15, look: [.5, -.3] }); }
    else if (k === 'fall') { const fp = clamp((tq - t0) / .35), fm = clamp((tq - t0 - .1) / .35);
      papy({ ...p, y: lerp(-500, FLOOR, fp * fp), sq: fp < 1 ? 1.1 : landSq(t, t0 + .35), armF: { h: [60, -170], bend: 30 }, armB: { h: [-60, -170], bend: -30 } }); malikW({ ...m, y: lerp(-600, FLOOR, fm * fm), sq: fm < 1 ? 1.15 : landSq(t, t0 + .45), nerv: 1, eyeS: 1.2, armF: { h: [60, -170], bend: 30 }, armB: { h: [-60, -170], bend: -30 } }); }
    else { duo(t, { ...p, lid: k === 'flash' && tq < t0 + .4 ? 1 : p.lid }, { ...m, lid: k === 'flash' && tq < t0 + .4 ? 1 : 0, eyeS: 1.1 }); }
    return;
  }
  if (name === 'arrive') {
    cam(540, 990, 1.0); world(w, t);
    const op = t < t0 + .85 ? popOpen(t - t0) : 1 - ss(seg(t, t0 + .85, t0 + 1.15));
    Wd.portal(PORT[0], PORT[1], 230, t, { open: op });
    const pp = spit(p, t, t0 + .1, t0 + .5), mm = spit(m, t, t0 + .25, t0 + .7);
    if (pp) papy({ ...pp, lid: .5, look: [0, .5] }); if (mm) malikW({ ...mm, nerv: 1, eyeS: 1.15, look: [.4, -.3] });
    return;
  }
  if (name === 'out' || name === 'burst') {
    const big = name === 'burst', sh = big ? 12 * (t > t0 + .3 ? 1 - seg(t, t0 + .3, t0 + .8) : 0) : 0;
    cam(540, 1000, 1.0, sh, t); world(w, t, { glow: big ? seg(t, t0 + .3, t0 + .5) : 0 });
    const up = ss(seg(tq, t0, t0 + .3));
    p.holdF = 'book'; p.bookOpen = big ? 1 : seg(tq, t0 + .1, t0 + .3); p.armF = { h: [lerp(26, -20, up), lerp(190, 150, up)], bend: 20 }; p.look = [.4, -.6];
    Wd.portal(PORT[0], PORT[1] - 120, big ? 200 : 180, t, { open: popOpen(t - t0 - .3) });
    m.nerv = 1.1; m.eyeS = 1.15; m.look = [.4, -.9]; m.sweat = t * 1.2;
    if (big) { const hop = seg(tq, t0 + .32, t0 + .7); m.y = FLOOR - Math.sin(hop * Math.PI) * 80; if (hop > 0 && hop < 1) { m.armF = { h: [50, -140], bend: 30 }; m.armB = { h: [-50, -140], bend: -30 }; } }
    duo(t, p, m); return;
  }
  if (name === 'rush' && TRANS[w] !== 'portal') {   // the exit happens in the screen layer (door, page, fall, flash); they react
    const k = TRANS[w]; cam(540, 1000, 1.0); world(w, t);
    if (k === 'fall') { const f = ei(u); duo(t, { ...p, y: FLOOR + f * 900, armF: { h: [60, -170], bend: 30 }, armB: { h: [-60, -170], bend: -30 } }, { ...m, y: FLOOR + f * 1000, nerv: 1.2, eyeS: 1.2, armF: { h: [60, -170], bend: 30 }, armB: { h: [-60, -170], bend: -30 } }); }
    else if (k === 'door') duo(t, { ...p, face: -1, look: [-1, 0], legs: legsWalk(tq, true) , x: PX - u * 300 }, { ...m, face: -1, look: [-1, 0], legs: legsWalk(tq, true, 24), x: MX - u * 300 });
    else duo(t, { ...p, look: [.2, -.5] }, { ...m, look: [.4, -.6], eyeS: 1.15, nerv: .8 });
    return;
  }
  if (name === 'rush') {
    const z = lerp(1.0, 7, ei(u)); cam(lerp(540, PORT[0], u), lerp(1000, PORT[1] - (w === 'home' ? 120 : 120), u), z); world(w, t, { glow: w === 'home' ? 1 : 0 });
    Wd.portal(PORT[0], PORT[1] - 120, 200, t);
    papy(sucked({ ...p, holdF: 'book', bookOpen: 1, armF: { h: [-20, 150], bend: 20 } }, t, t0, t0 + .25)); malikW(sucked({ ...m, nerv: 1 }, t, t0 + .05, t0 + .3));
    return;
  }
  if (name === 'title') {
    cam(540, 1020, .92); world(w, t, { glow: 1 }); Wd.portal(PORT[0], PORT[1] - 120, 200, t);
    p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.look = [.6, .3]; m.nerv = 1.2; m.eyeS = 1.2; m.look = [.4, -.8]; m.sweat = t;
    duo(t, p, m); titleCard(t, t0, t1); return;
  }
  if (name === 'pack') {   // Malik swings his bag onto his back
    cam(470, 1060, 1.3); world(w, t, { glow: 1 }); Wd.portal(PORT[0], PORT[1] - 120, 200, t);
    p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 };
    const k = seg(tq, t0, t0 + .45);
    if (k < 1) { m.pack = null; malikW({ ...m, armF: { h: [80, -60 + k * 40], bend: 30, fist: true }, armB: { h: [60, -80], bend: -30, fist: true }, lean: -.15 }); backpack(MX + 40 - k * 160, FLOOR - 480 + Math.sin(k * Math.PI) * -60, .8, { a: -k * 3, dinoOut: 1 }); }
    else malikW({ ...m, sq: landSq(t, t0 + .45), mouth: { o: 0, sm: .5 } });
    papy(p); return;
  }
  if (name === 'stare') { cam(lerp(300, 260, u), lerp(1200, 1180, u), lerp(1.5, 1.6, u)); world(w, t); duo(t, { ...p, lid: .4, look: [1, .3] }, { ...m, look: [-1, .5], nerv: .5 }); return; }
  if (name === 'silence') {   // home again: Papy puts a two-minute hourglass on the table
    cam(lerp(560, 600, u), lerp(1000, 1020, u), lerp(1.0, 1.08, u)); world(w, t);
    const reach = ss(seg(tq, t0 + .3, t0 + .9)) * (1 - ss(seg(tq, t0 + 1.3, t0 + 1.7)));
    p.armF = { h: [lerp(26, -150, reach), lerp(184, 120, reach)], bend: 20, fist: reach > .6 }; p.look = [.6, .4]; p.lid = .4;
    m.look = [.3, .3]; m.nerv = .3;
    duo(t, p, m); return;
  }
  if (name === 'end') { endCard(t); return; }

}

// ———————————————————— screen layer ————————————————————
function wipe(t) {
  for (const [tc, hw0, wf] of WIPES) {
    const k = TRANS[wf] || 'portal', hw = k === 'portal' ? hw0 : .32, d = Math.abs(t - tc); if (d > hw) continue;
    const u = 1 - d / hw, sg = t < tc ? -1 : 1;
    if (k === 'portal') { const R = 1500 * Math.pow(u, .6); reset(); Wd.portal(W / 2, H / 2, R, t, { open: 1, sx: 1, spin: 2.4 }); if (d < .03) screenRect('#e6fdff', .7); }
    if (k === 'flash') { reset(); screenRect('#fff', Math.min(1, u * 1.4)); }
    if (k === 'door') {   // a wooden door swings shut over the frame, then opens onto the next world
      const op = 1 - ss(u), dw = W * (1 - op * .95); reset();
      shape([[0, 0], [dw, op * 140], [dw, H - op * 140], [0, H]], { fill: '#6e4426', lw: 10, boil: 0 });
      for (const [yy, hh] of [[.08, .36], [.52, .4]]) shape([[dw * .12, H * yy + op * 60], [dw * .88, H * yy + op * 120], [dw * .88, H * (yy + hh) - op * 120], [dw * .12, H * (yy + hh) - op * 60]], { fill: '#8a5a34', lw: 6, boil: 0 });
      shape(ell(dw * .85, H * .5, 22 * (1 - op * .6), 22, 12), { fill: '#e9b949', lw: 5, boil: 0 });
      if (u > .9) screenRect('#fff6dc', (u - .9) * 5); }
    if (k === 'page') {   // a page of the book sweeps across the screen
      const x = sg < 0 ? W * (1 - ss(u)) : -W * ss(1 - u) + 0, X = sg < 0 ? x : W * (1 - ss(u)) * -1 + W * (1 - u) * 0; const px = sg < 0 ? W * (1 - ss(u)) : 0, pw = sg < 0 ? W - px + 120 : W * ss(u) + 120;
      reset(); shape([[px - 120, 0], [px + pw, 0], [px + pw, H], [px - 120, H], [px - 40, H * .5]], { fill: '#f6efe0', lw: 8, boil: 0 });
      for (let k2 = 0; k2 < 22; k2++) { const yy = 160 + k2 * 76; stroke([[px + 20, yy], [px + Math.min(pw - 60, 900), yy]], 4, { line: 'rgba(90,70,50,.25)', boil: 0 }); }
      fillOnly(rect(px - 120, 0, 60, H), 'rgba(60,40,20,.18)', { boil: 0 }); }
    if (k === 'fall') { reset(); screenRect('#1a1430', Math.min(1, u * 1.5)); for (let i = 0; i < 14; i++) { const x = hash(i) * W, y = ((t * 3000 + i * 400) % (H + 600)) - 300; stroke([[x, y], [x, y + 260]], 6, { line: 'rgba(160,200,255,.5)', boil: 0 }); } }
  }
}
// top right: « LA LUMIÈRE A TENU : », each light and why it went out; each « PANNE ! » pops big. Top left: how many times
// Papy's head has lit up.
function defi(t) {
  const s = shotAt(t); if (s[2] === 'end' || s[2] === 'ins' || t < worldSpan('w1')[0] + .7) return;
  const ls = LIGHTS.filter(([id, k]) => t >= AT(id, k));
  if (ls.length) { reset(); push(); translate(W - 200, 160); const hh = 60 + ls.length * 38;
    shape(rr(-175, 0, 350, hh, 22), { fill: '#2a2430', lw: 6, boil: 0 }); text('LA LUMIÈRE A TENU :', 0, 30, { font: '800 26px "Baloo 2"', fill: '#ffe24a' });
    ls.forEach(([id, k, name, why], i) => { const y = 70 + i * 38; text(name, -80, y, { font: '800 22px "Baloo 2"', fill: '#fff' }); text(why, 75, y, { font: '400 18px Bungee', fill: id === 'z1' ? '#7affc8' : '#ff9a8a' }); }); pop(); }
  const nh = HEADS.filter(([id, k]) => t >= AT(id, k)).length;
  if (nh) { reset(); push(); translate(190, 160); rotate(-.03); shape(rr(-165, 0, 330, 110, 20), { fill: '#fff6dc', lw: 6, boil: 0 }); text('LA TÊTE DE PAPY', 0, 30, { font: '800 22px "Baloo 2"', fill: '#7a5a1a' }); text(`ALLUMÉE ${nh} FOIS`, 0, 80, { font: '400 26px Bungee', fill: '#c9a44a' }); pop(); }
  for (const [id, k, name, why] of LIGHTS.slice(0, 4)) { const dd = t - AT(id, k); if (dd < 0 || dd > 1.2) continue;
    reset(); push(); translate(540, 1110); scale(back(clamp(dd / .2), 2) * (1 - ss(clamp((dd - 1) / .2)))); rotate(-.06);
    shape(rr(-250, -80, 500, 160, 26), { fill: '#c22f3a', lw: 8, boil: 0 }); text('PANNE !', 0, -10, { font: '400 64px Bungee', fill: '#fff', outlineW: 8 }); text(why, 0, 50, { font: '800 30px "Baloo 2"', fill: '#fff6dc' }); pop(); }
}
// Era ribbon (series rule V2): one full-width band, 128 px, flush to the top edge; place + date on line 1, a short description on line 2.
function tag(t) {
  const s = shotAt(t), w = s[3], T = TAGS[w]; if (!T) return;
  const [a, b] = worldSpan(w), start = a + .9, end = b - .25;
  if (t < start || t >= end) return;
  const [era, desc] = T, alpha = Math.max(0, Math.min(1, (t - start) / .24, (end - t) / .2));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha;
  g.fillStyle = '#2f2637'; g.fillRect(0, 0, W, 128); g.fillStyle = '#d8b46c'; g.fillRect(0, 124, W, 4);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = (str, max, mw) => { let sz = max; g.font = `800 ${sz}px "Baloo 2"`; while (sz > 16 && g.measureText(str).width > mw) { sz--; g.font = `800 ${sz}px "Baloo 2"`; } };
  fit(era, 46, W - 64); g.fillStyle = '#fff5db'; g.fillText(era, W / 2, 48);
  fit(desc, 30, W - 68); g.fillStyle = '#e6cb90'; g.fillText(desc, W / 2, 98);
  g.restore();
}
// subtitles: heavy rounded white type, thick black outline, the speaker pill above
const WHO_COL = { PAPY: '#7a4a2c', MALIK: '#3157d6' };
const CUTS = [...WIPES.map(w => w[0]), B('home2', 'END')[0]];
export const SUBS = Object.entries(VO).map(([id, t0]) => {
  const L = LINE[id], d = vdur(id); let t1 = t0 + Math.max(d + .35, 1.8);
  const s = shotAt(t0 + .01); t1 = Math.min(t1, Math.max(s[1] + .0, t0 + d + .2));
  const cut = CUTS.find(c => c > t0 + .1); if (cut && t1 > cut - .2) t1 = Math.max(cut - .25, t0 + d + .1);
  return { id, t0, t1, who: L.who, text: L.text };
});
function wrap(str, max = 920) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 56px "Baloo 2"';
  const out = []; let cur = '';
  for (const w of str.replace(/ ([!?:;»])/g, "\u00a0$1").split(" ")) { const tr = cur ? cur + ' ' + w : w; if (g.measureText(tr).width > max && cur) { out.push(cur); cur = w; } else cur = tr; }
  if (cur) out.push(cur); return out;
}
function subs(t) {
  const s = SUBS.filter(x => t >= x.t0 && t < x.t1).slice(-1)[0]; if (!s) return;
  const lines = wrap(s.text), lh = 70, y0 = 1560 - (lines.length - 1) * lh;
  reset();
  push(); translate(W / 2, y0 - 82); scale(back(seg(t, s.t0, s.t0 + .12), 2));
  g.font = '800 30px "Baloo 2"'; const nw = g.measureText(s.who).width + 40;
  shape(rr(-nw / 2, -24, nw, 48, 16), { fill: WHO_COL[s.who], lw: 5 }); text(s.who, 0, 2, { font: '800 30px "Baloo 2"', fill: '#fff' });
  pop();
  lines.forEach((l, k) => text(l, W / 2, y0 + k * lh, { font: '800 56px "Baloo 2"', fill: '#fff', outlineW: 12 }));
}
function titleArt(t, k = 1) {
  // a 1950s atomic-age TV title: chunky cream block letters, hard violet offset, an orange orbit ring with a small backpack circling it
  const orb = t * 1.6, rx = 430 * k, ry = 90 * k;
  const ring = (a0, a1) => { const P = arc(0, 30 * k, rx, ry, a0, a1, 40); stroke(P, 20, { boil: .5 }); stroke(P, 9, { line: '#ff9a3c', boil: .5 }); };
  const bag = () => { push(); translate(Math.cos(orb) * rx, 30 * k + Math.sin(orb) * ry); rotate(orb); Wd.titleProp(t); pop(); };
  rotate(-.04);
  push(); rotate(.1); ring(Math.PI, TAU); if (Math.sin(orb) < 0) bag(); pop();
  text('LE LIVRE', 10 * k, -70 * k + 10 * k, { font: `400 ${118 * k}px Bungee`, fill: '#8a3df0', outlineW: 20, outlineCol: INK });
  text('LE LIVRE', 0, -70 * k, { font: `400 ${118 * k}px Bungee`, fill: '#fff3d6', outlineW: 20, outlineCol: INK });
  text('DE PAPY', 10 * k, 60 * k + 10 * k, { font: `400 ${134 * k}px Bungee`, fill: '#8a3df0', outlineW: 20, outlineCol: INK });
  text('DE PAPY', 0, 60 * k, { font: `400 ${134 * k}px Bungee`, fill: '#fff3d6', outlineW: 20, outlineCol: INK });
  push(); rotate(.1); ring(0, Math.PI); if (Math.sin(orb) >= 0) bag(); pop();
  text('L’HISTOIRE DE L’AMPOULE', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
}
function titleCard(t, a, b) {
  const uu = seg(q(t), a, a + .25), s = uu < 1 ? back(uu, 2.4) : 1, out = 1 - seg(t, b - .2, b);
  reset(); translate(540, 300); scale(s * out, s); titleArt(t);
}
function endCard(t) {
  const [a] = B('home2', 'END');
  cam(540, 1060, .9); world('home2', t);
  book(570, 1150, 0, { open: 0, s: 1.1 });
  fillOnly(ell(570, 1150, 200, 90, 30), `rgba(94,242,255,${.18 + .08 * Math.sin(t * 3)})`, { boil: .5 });
  const p = P_(t, { lid: .45, look: [0, 0], mouth: { ...talk('PAPY', t), sm: .3 }, face: -1 }), m = M_(t, { look: [0, 0], nerv: 0, mouth: { o: 0, sm: .8 }, armB: { h: [-40, -150], bend: -30 } });
  if (t > VO.o1 + 2.2) { const wv = Math.sin(q(t) * 14) * 20; m.armB = { h: [-60 + wv, -160], bend: -30 }; }
  duo(t, p, m);
  reset(); translate(540, 300); scale(back(seg(q(t), a, a + .3), 2.2)); titleArt(t, .95);
  if (t > VO.o1 + 1.4) { reset(); const k = back(seg(q(t), VO.o1 + 1.4, VO.o1 + 1.7), 2); translate(540, 640); scale(k); rotate(-.05); shape(rr(-300, -60, 600, 120, 40), { fill: '#ff7a6b', lw: 8 }); text('ABONNE-TOI', 0, 6, { font: '400 70px Bungee', fill: '#fff', outlineW: 10 }); }
}

function render(t) {
  frame(t);
  screenRect('#000');
  const s = shotAt(t);
  if (VO[s[4]] != null) shotLine(t, s); else shotBeat(t, s);
  { const TINT = { w1: 'rgba(255,170,90,.07)', w2: 'rgba(255,190,140,.07)', w3: 'rgba(255,200,140,.07)', w4: 'rgba(220,210,190,.06)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
    reset(); g.setTransform(1, 0, 0, 1, 0, 0); if (TINT[s[3]] && s[2] !== 'end') { g.fillStyle = TINT[s[3]]; g.fillRect(0, 0, W, H); }
    const fl = g.createLinearGradient(0, H * .7, 0, H); fl.addColorStop(0, 'rgba(10,5,20,0)'); fl.addColorStop(1, 'rgba(10,5,20,.28)'); g.fillStyle = fl; g.fillRect(0, H * .7, W, H * .3);
    const vg = g.createRadialGradient(W / 2, H * .45, H * .35, W / 2, H * .45, H * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,5,20,.3)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  if (s[3] === 'home' || s[3] === 'home2') {   // the room in the dark once the bulb has blown (the portal lights it a little)
    const d = Wd.darkness(state(t).light, s[3] === 'home' && t > B('home', 'BURST')[0] + .3);
    if (d > 0) { reset(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(16,12,34,${d})`; g.fillRect(0, 0, W, H); }
  }
  wipe(t);
  tag(t);
  defi(t);
  subs(t);
}

// —— sound events (for tools/mix.py and tools/score.py) ——
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id, who: LINE[id].who });
  for (const c of CUES) add('cue', c.t0, c);
  for (const [t0, t1, name, w, id] of SHOTS) {
    if (VO[id] == null) add('mark', t0, { name: `${w}.${id}`, d: +(t1 - t0).toFixed(3) });
    if (name === 'arrive' && ENTRY[w] !== 'portal') { if (ENTRY[w] === 'fall') { add('thud', t0 + .35); add('thud', t0 + .45, { v: .8 }); } if (ENTRY[w] === 'door') add('cloth', t0 + .2); }
    if (name === 'arrive' && ENTRY[w] === 'portal') { add('portalOpen', t0, { v: .6 }); add('pop', t0 + .1); add('pop', t0 + .25, { v: .8 }); add('thud', t0 + .5); add('thud', t0 + .7, { v: .8 }); add('portalClose', t0 + .9); }
    if (name === 'out') { add('page', t0 + .1); add('portalOpen', t0 + .3, { v: .7 }); }
    if (name === 'burst') { add('page', t0 + .1); add('portalOpen', t0 + .3); add('boing', t0 + .35, { v: .5 }); }
    if (name === 'title') add('slam', t0);
    if (name === 'rush') { const k = TRANS[w] || 'portal'; if (k === 'portal') { add('suck', t0); add('suck', t0 + .05, { v: .8 }); } if (k === 'page') add('page', t0 + .1); if (k === 'door') { add('thud', t0 + .3, { v: .7 }); } if (k === 'fall') add('whoosh', t0); if (k === 'flash') add('click', t0 + .2); }
    if (name === 'silence') { add('cloth', t0 + .5); }
  }
  for (const [tc, , wf] of WIPES) if ((TRANS[wf] || 'portal') === 'portal') add('whoosh', tc - .16);
  add('bulbPop', AT('h1', .15), { v: .7 });
  add('suck', AT('a2', .55), { v: .3 }); add('boing', AT('a2', .6), { v: .4 }); add('whoosh', AT('a2', .7), { v: .3 });   // ATCHOUM, out
  add('hum', AT('a3', .1), { v: .3, d: 2 }); add('whoosh', AT('b2', .5), { v: .6 }); add('whoosh', AT('b2', .62), { v: .4 }); add('hum', AT('b3', .3), { v: .3, d: 1.5 });
  for (let k = 0; k < 6; k++) add('click', AT('c2', .3 + k * .07), { v: .3 });   // the mouse nibbles
  add('page', AT('c3', .5), { v: .3 }); add('bulbPop', AT('e3', .5), { v: .7 });
  for (let k = 0; k < 4; k++) add('screw', AT('z2', .05 + k * .07), { v: .3 }); add('click', AT('z2', .35), { v: .6 }); add('hum', AT('z4', .1), { v: .3, d: 2 });
  for (const [id, k] of LIGHTS.slice(0, 4)) add('toy', AT(id, k) + .05, { v: .35 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
