// Le Livre de Papy — « L'histoire du ruban adhésif » (formule TÉMOIN : le docteur Horace Day, Richard Drew, Vesta Stoudt) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, reset, noodle } from './toon.js';
import { papy, malik, PAL, book, dino, backpack, hand } from './chars.js';
import * as Wd from './scenes.js';
import { q, LINE, vdur, VO, SHOTS, shotAt, WIPES, TAGS, CUES, DUR, B, worldSpan, TRANS, WIT } from './story.js';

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

// —— the state of the story at time t: the witness's mouth and arm; Papy's face (paint, then water); Malik's collection of tapes ——
const AT = (id, k) => VO[id] + vdur(id) * k;
function state(t) { return { light: 1 }; }
function wit(w, t) {   // the witness of world w: lips, and the arm pointing to the next era during the relay line
  const W_ = WIT[w]; if (!W_) return {};
  const tk = talk(W_[0], t), relay = { w1: 'a4', w2: 'b4' }[w], pt = relay && t >= AT(relay, .55) && t < AT(relay, 1) + .4;
  const o = { mo: tk.talking ? tk.o : 0, arms: pt ? -2.95 : tk.talking ? -.6 - .4 * Math.sin(q(t) * 4) : -.2 };
  if (w === 'w1') o.mummy = clamp((t - AT('a3', .25)) / (vdur('a3') * .5));
  if (w === 'w2') o.red = clamp((t - AT('b3', .3)) / (vdur('b3') * .3));
  return o;
}
const TAPED = t => t >= AT('b3', .1) && t < AT('b3', .72);
const PAINT = t => t >= AT('b3', .45);
const WET = t => t >= AT('c3', .45) && shotAt(t)[3] === 'w3';
const COLL = [['a3', .8, 0], ['b3', .85, 1], ['b4', .95, 3], ['c3', .85, 2]];
const coll = t => COLL.filter(([id, k]) => t >= AT(id, k)).map(c => c[2]);
// what Papy has on his face (drawn in his head's frame): a strip of paper tape on the forehead; red paint around it; drips
const HEADPATH = [[0, -138], [62, -126], [94, -76], [98, 10], [82, 78], [10, 104], [-60, 84], [-92, 30], [-98, -50], [-72, -114]];
const papyFace = t => () => {
  if (TAPED(t) && !PAINT(t)) Wd.tapeStrip(4, -84, 170, 32, -.04, 1);
  if (PAINT(t)) { fillOnly(spline(HEADPATH), 'rgba(205,40,45,.38)', { boil: .2 }); if (TAPED(t)) Wd.tapeStrip(4, -84, 170, 32, -.04, 1); else shape(rr(-80, -100, 168, 32, 10), { fill: '#f8e4d0', lw: 0, stroke: false, boil: .1 }); }
  if (WET(t)) for (let k = 0; k < 5; k++) { const v = (t * 1.2 + k / 5) % 1; fillOnly(ell(-70 + k * 36, -40 + v * 200, 7, 11, 8), 'rgba(120,190,255,.85)', { boil: .1 }); }
};
const malikW = P => malik(P);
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
  else Wd[w](t, { ...wit(w, t), ...o });
}

// —— draw both leads with the given poses (Papy is drawn behind when he stands further right) ——
let BR = [null, 0];
// what Malik holds: the torn page at home, before he mends it
const heldAt = t => { const s = shotAt(t); if (s[3] !== 'home' || s[2] === 'act' || s[2] === 'end' || s[2] === 'hook') return null; return (x, y) => Wd.tornPage(x + 20, y - 60, .4, -.1, 1); };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malik(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// Malik at each witness's: he unrolls the doctor's tape round the patient (a mummy); sticks a strip of paper tape on Papy's forehead,
// sprays the car… and Papy; pours a bucket of water over a taped box (the box is dry; Papy is soaked)
const swingTo = (sx, sy, x, y) => ({ h: [x - sx, y - sy], bend: 14, fist: true });
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), U = Wd.ACT.u;
  if (w === 'w1') {   // round and round the patient: a mummy
    cam(1350, 1000, .95); world(w, t);
    papy({ ...p, x: 760, face: 1, look: [.9, .2], lid: U > .7 ? .1 : .45, eyeS: U > .7 ? 1.2 : 1 });
    const pull = U < .75, hx = 1460 + 30 * Math.sin(tq * 8);
    malikW({ ...m, x: 1360, face: 1, look: [.8, -.3], eyeS: U > .7 ? 1.3 : 1, mouth: U > .7 ? { o: .6, w: .8, sm: -.6 } : { ...m.mouth, sm: .7 }, armF: swingTo(1420, FLOOR - 246, hx, FLOOR - 330), holdF: (x, y) => Wd.roll(x + 10, y - 10, .6, 0, tq * 6), noHold: true });
    if (pull) stroke([[hx + 10, FLOOR - 340], [1600, FLOOR - 300 - 300 * ((tq * 2) % 1)]], 22, { line: '#f4f1ea' });
    if (U > .75) word('UNE MOMIE !', 1350, 560, -.05, '#fff', 70);
    return; }
  if (w === 'w2') {   // the strip of tape on Papy's forehead; the spray gun; the peel
    cam(1500, 1000, .88); world(w, t);
    const spray = U > .28 && U < .62, peel = U > .7;
    papy({ ...p, x: 1180, face: 1, look: spray ? [.9, .1] : [.6, -.6], lid: spray ? .9 : .45, mouth: spray ? { o: .2, w: .7, sm: -.6 } : p.mouth });
    malikW({ ...m, x: U < .25 ? 1060 : 1990, face: U < .25 ? 1 : -1, look: U < .25 ? [.8, -.9] : [-.9, .1], mouth: peel ? { o: .6, w: .8, sm: -.6 } : { ...m.mouth, sm: .7 }, armF: U < .25 ? { h: [120, -200], bend: 10 } : { h: [140, -40], bend: 10 }, holdF: U < .25 ? null : (x, y) => { push(); translate(x, y); shape(rr(-10, -30, 90, 40, 8), { fill: '#8a8f98', lw: 5 }); shape(rr(10, -10, 30, 60, 6), { fill: '#6a6f78', lw: 4 }); pop(); }, noHold: true });
    if (spray) for (let k = 0; k < 40; k++) { const v = (tq * 1.5 + hash(k)) % 1, a = (hash(k + 3) - .5) * .5; fillOnly(ell(1900 - v * 820, FLOOR - 330 + Math.sin(a) * v * 500 - v * 200 * hash(k + 7), 8 + v * 10, 8 + v * 10, 8), `rgba(200,40,45,${.7 - v * .4})`, { boil: .1 }); }
    if (U < .25 && U > .08) word('JE TESTE !', 1100, 560, -.05, '#fff', 64); if (spray) word('PSCHHHT !', 1500, 560, .05, '#ff7a6b', 70); if (peel) word('OUPS…', 1250, 560, -.05, '#fff', 70);
    return; }
  if (w === 'w3') {   // the bucket over the taped box… splash: Papy soaked; the box opened: dry inside
    cam(1640, 1000, .9); world(w, t);
    const tip = clamp((U - .25) / .1), splash = clamp((U - .35) / .25), open = clamp((U - .7) / .15);
    Wd.crate(1680, FLOOR - 300, 1, open < .5 ? 1 : 0);
    if (open > 0) { push(); translate(1680, FLOOR - 450); rotate(-open * 1.2); shape(rr(-130, -10, 260, 30, 6), { fill: '#3a5a2a', lw: 5 }); pop(); text('SEC !', 1640, FLOOR - 700, { font: '400 50px Bungee', fill: '#7affc8', outlineW: 10 }); }
    papy({ ...p, x: 2060, face: -1, look: [-.8, .3], lid: splash > .5 ? .8 : .45, eyeS: splash > 0 && splash < .5 ? 1.3 : 1, mouth: splash > 0 ? { o: .3, w: .8, sm: -.6 } : p.mouth });
    box_(1380, FLOOR - 140, 180, 100);   // a crate to stand on
    malikW({ ...m, x: 1380, y: FLOOR - 140, face: 1, look: [.8, .5], armF: { h: [190, -170 + 60 * tip], bend: 10 }, armB: { h: [160, -150 + 60 * tip], bend: -10 }, holdF: (x, y) => { push(); translate(x + 30, y - 20); rotate(tip * 1.6); shape([[-50, -60], [50, -60], [40, 40], [-40, 40]], { fill: '#8a8f98', lw: 6 }); stroke(arc(0, -60, 50, 30, Math.PI, TAU, 10), 4); pop(); }, noHold: true });
    if (tip > .5 && splash < .3) stroke([[1600, FLOOR - 560], [1660, FLOOR - 470]], 30, { line: 'rgba(120,190,255,.9)' });
    if (splash > 0 && splash < 1) for (let k = 0; k < 40; k++) { const v = clamp(splash * 1.5 - hash(k) * .5), x = lerp(1680, 1700 + 420 * hash(k + 2), v), y = lerp(FLOOR - 460, FLOOR - 700 + 300 * hash(k + 5), v) - Math.sin(v * Math.PI) * 260 * hash(k + 4); fillOnly(ell(x, y, 16, 22, 8), 'rgba(120,190,255,.9)', { boil: .1 }); }
    if (splash > 0 && splash < .9) word('PLOUF !', 1700, 560, -.05, '#7ac0f0', 80);
    return; }
}
const box_ = (x, y, w, h) => shape(rr(x - w / 2, y, w, h, 8), { fill: '#8a6a44', lw: 6 });
// ———————————————————— shots ————————————————————
function shotLine(t, s) {
  const [t0, t1, shot, w, id] = s, tq = q(t), u = seg(t, t0, t1);
  BR = [w, t]; Wd.VIEW.ins = shot === 'ins'; Wd.ACT.id = id; Wd.ACT.u = u;
  const glowHome = w === 'home' && t > B('home', 'BURST')[0];
  const portalOpenHome = glowHome && t < worldSpan('home')[1];
  const base = () => { world(w, t, { glow: glowHome ? 1 : 0 }); if (portalOpenHome) Wd.portal(PORT[0], PORT[1] - 120, 200, t); };
  let p = P_(t), m = M_(t);
  if (w === 'home' && portalOpenHome) { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; m.nerv = .8; m.eyeS = 1.12; m.look = [.4, -.8]; }
  p.hat = papyFace(t);
  if (id === 'h1') { m.nerv = .7; m.mouth.sm = -.6; m.eyeS = 1.15; m.lid = .1; }
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .4; p.mouth.sm = .5; }
  if (id === 'b4') { p.lid = .55; p.mouth.sm = -.4; }
  if (id === 'c4') { p.lid = .7; p.mouth.sm = -.3; }
  if (id === 'z3') { m.mouth.sm = .9; m.armF = { h: [120, -220], bend: 10 }; }
  if (id === 'z4') { p.lid = .5; p.mouth.sm = .75; p.armB = { h: [-60, -200], bend: 30 }; m.mouth.sm = .8; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'show') {   // Malik holds out the torn page; Papy's eyes go wide
    cam(470, 1000, 1.45); base();
    duo(t, { ...p, look: [-.9, .3], lid: 0, eyeS: 1.25, mouth: { o: .4, w: .8, sm: -.5 } }, { ...m, look: [.6, -.4], armF: { h: [110, -150], bend: 20 }, holdF: (x, y) => Wd.tornPage(x + 30, y - 80, .55, -.08, 1), noHold: true });
    if (u > .3 && u < .9) word('CRRRAC…', 480, 620, -.05, '#ff7a6b', 64);
    return; }
  if (shot === 'top') { reset(); Wd.repairTop(t, u); hand(lerp(300, 900, clamp(u / .7)), 1240, -Math.PI / 2, 60, PAL.skinM, { fist: false }); return; }
  if (shot === 'cuW') { cam(Wd.WX + 20, 880, 1.9); base(); duo(t, { ...p, look: [.9, -.2] }, { ...m, look: [.9, -.6] }); return; }
  if (shot === 'trio') { cam(lerp(720, 760, u), 1040, lerp(.98, 1.02, u)); base(); duo(t, { ...p, look: [.9, 0] }, { ...m, look: [.9, -.4] }); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)), rv = w === 'w1' || w === 'w3'; cam(rv ? lerp(600, 1250, pan) : lerp(1150, 600, pan), 1030, rv ? .85 : lerp(.85, .95, pan)); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(2.0, 2.25, ss(u)); cam(PX - 10, 850, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ home2: Wd.tapesIns })[w](t, u); return; }
  else if (shot === 'end') endCard(t);
}
function shotBeat(t, s) {
  const [t0, t1, name, w] = s, tq = q(t), u = seg(t, t0, t1);
  BR = [w, t]; Wd.VIEW.ins = false; Wd.ACT.id = ''; Wd.ACT.u = 0;
  let p = P_(t), m = M_(t);
  if (name === 'arrive' && ENTRY[w] !== 'portal') {
    const k = ENTRY[w]; cam(540, 990, 1.0); world(w, t);
    if (k === 'door') { const wk = ss(seg(tq, t0, t0 + .6)); papy({ ...p, x: lerp(-150, PX, wk), legs: legsWalk(tq, wk < 1), face: 1, look: [.6, .2] }); malik({ ...m, x: lerp(-400, MX, wk), legs: legsWalk(tq + .2, wk < 1, 24), eyeS: 1.15, look: [.5, -.3] }); }
    else if (k === 'fall') { const fp = clamp((tq - t0) / .35), fm = clamp((tq - t0 - .1) / .35);
      papy({ ...p, y: lerp(-500, FLOOR, fp * fp), sq: fp < 1 ? 1.1 : landSq(t, t0 + .35), armF: { h: [60, -170], bend: 30 }, armB: { h: [-60, -170], bend: -30 } }); malik({ ...m, y: lerp(-600, FLOOR, fm * fm), sq: fm < 1 ? 1.15 : landSq(t, t0 + .45), nerv: 1, eyeS: 1.2, armF: { h: [60, -170], bend: 30 }, armB: { h: [-60, -170], bend: -30 } }); }
    else { duo(t, { ...p, lid: k === 'flash' && tq < t0 + .4 ? 1 : p.lid }, { ...m, lid: k === 'flash' && tq < t0 + .4 ? 1 : 0, eyeS: 1.1 }); }
    return;
  }
  if (name === 'arrive') {
    cam(540, 990, 1.0); world(w, t);
    const op = t < t0 + .85 ? popOpen(t - t0) : 1 - ss(seg(t, t0 + .85, t0 + 1.15));
    Wd.portal(PORT[0], PORT[1], 230, t, { open: op });
    const pp = spit(p, t, t0 + .1, t0 + .5), mm = spit(m, t, t0 + .25, t0 + .7);
    if (pp) papy({ ...pp, lid: .5, look: [0, .5] }); if (mm) malik({ ...mm, nerv: 1, eyeS: 1.15, look: [.4, -.3] });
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
    papy(sucked({ ...p, holdF: 'book', bookOpen: 1, armF: { h: [-20, 150], bend: 20 } }, t, t0, t0 + .25)); malik(sucked({ ...m, nerv: 1 }, t, t0 + .05, t0 + .3));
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
    if (k < 1) { m.pack = null; malik({ ...m, armF: { h: [80, -60 + k * 40], bend: 30, fist: true }, armB: { h: [60, -80], bend: -30, fist: true }, lean: -.15 }); backpack(MX + 40 - k * 160, FLOOR - 480 + Math.sin(k * Math.PI) * -60, .8, { a: -k * 3, dinoOut: 1 }); }
    else malik({ ...m, sq: landSq(t, t0 + .45), mouth: { o: 0, sm: .5 } });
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
// the witness card: when the witness first speaks, a name card slides in (name, what they do); during the relay line, an arrow card names the next one.
// The collection card (top left): one piece of each tape Malik kept.
const RELAY = { a4: 'RICHARD DREW · 1925', b4: 'VESTA STOUDT · 1943' };
function collCard(t) {
  const c = coll(t); if (!c.length) return;
  reset(); push(); translate(180, 250); rotate(-.03);
  shape(rr(-150, -70, 300, 70 + c.length * 40, 16), { fill: '#fff6dc', lw: 6, boil: 0 }); text('MA COLLECTION', 0, -42, { font: '800 24px "Baloo 2"', fill: '#7a2a2a' });
  c.forEach((k, i) => { const d = t - AT(...COLL.find(x => x[2] === k).slice(0, 2)); push(); translate(0, -4 + i * 40); scale(back(clamp(d / .25), 1.8)); Wd.tapeStrip(0, 0, 240, 30, (i % 2 ? .03 : -.03), k); text(Wd.TAPES[k][0], 0, 2, { font: '800 18px "Baloo 2"', fill: k === 2 ? '#fff' : '#2a2430' }); pop(); });
  pop();
}
function defi(t) {
  const s = shotAt(t), w = s[3]; if (s[2] === 'end' || s[2] === 'hook' || s[2] === 'ins' || s[2] === 'top') return;
  collCard(t);
  const W_ = WIT[w];
  if (W_) { const first = { w1: 'a2', w2: 'b2', w3: 'c2' }[w], a = VO[first], k = t - a;
    if (k >= 0 && k < vdur(first) + .6) { const sl = ss(clamp(k / .3)) * (1 - ss(clamp((k - vdur(first) - .3) / .3)));
      reset(); push(); translate(lerp(-500, 330, sl), 1060); rotate(-.03);
      shape(rr(-300, -70, 600, 140, 26), { fill: '#fff6dc', lw: 7, boil: 0 }); shape(rr(-300, -70, 120, 140, 26), { fill: WHO_COL[W_[0]], lw: 7, boil: 0 });
      text('TÉMOIN', -240, 0, { font: '800 26px "Baloo 2"', fill: '#fff' });
      text(W_[1], 60, -22, { font: `400 ${W_[1].length > 12 ? 32 : 40}px Bungee`, fill: '#2a2430' }); text(W_[2], 60, 28, { font: `800 ${W_[2].length > 26 ? 20 : 26}px "Baloo 2"`, fill: '#5a4a3a' }); pop(); } }
  for (const [id, label] of Object.entries(RELAY)) {
    const a = AT(id, .55), k = t - a; if (k < 0 || k > vdur(id) * .45 + .6) continue;
    reset(); push(); translate(680, 430); scale(back(clamp(k / .25), 1.8)); rotate(.04);
    shape([[-300, -60], [180, -60], [180, -100], [300, 0], [180, 100], [180, 60], [-300, 60]], { fill: '#ffe24a', lw: 7, boil: 0 });
    text('RELAIS ➜ ' + label, -50, 2, { font: '400 28px Bungee', fill: '#7a2a2a' }); pop();
  }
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
const WHO_COL = { PAPY: '#7a4a2c', MALIK: '#3157d6', DOCTEUR: '#2f6a4a', 'R. DREW': '#a8452f', VESTA: '#3f5bd6' };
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
  text('L’HISTOIRE DU RUBAN ADHÉSIF', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(255,190,110,.10)', w2: 'rgba(255,140,60,.10)', w3: 'rgba(150,140,200,.10)', w4: 'rgba(120,120,140,.10)', w5: 'rgba(150,230,210,.06)', w6: 'rgba(255,210,140,.06)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  add('cloth', VO.h1 + .2, { v: .6 });   // the page rips
  for (let k = 0; k < 10; k++) add('cloth', AT('a3', .1 + k * .06), { v: .4 }); add('boing', AT('a3', .76), { v: .4 });   // unrolling; the mummy
  add('cloth', AT('b3', .1), { v: .5 }); add('hum', AT('b3', .28), { d: vdur('b3') * .34, v: .45 }); add('cloth', AT('b3', .72), { v: .6 }); add('pop', AT('b3', .74), { v: .4 });   // stick; spray; peel
  add('whoosh', AT('c3', .3), { v: .4 }); add('suck', AT('c3', .36), { v: .6 }); add('slam', AT('c3', .38), { v: .4 }); add('click', AT('c3', .72)); add('boing', AT('c3', .8), { v: .4 });   // the bucket; splash; the lid
  for (let k = 0; k < 4; k++) add('cloth', AT('z2', .05 + k * .17), { v: .5 }); add('boing', AT('z2', .75), { v: .4 });
  for (let k = 0; k < 4; k++) add('pop', AT('z1', k * .15), { v: .3 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
