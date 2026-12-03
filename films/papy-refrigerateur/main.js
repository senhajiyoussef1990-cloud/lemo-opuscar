// Le Livre de Papy — « L'histoire du réfrigérateur » (formule PANNE : le frigo est en panne, une leçon par époque) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, reset } from './toon.js';
import { papy, malik, PAL, book, dino, backpack } from './chars.js';
import * as Wd from './scenes.js';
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

// —— the state of the story at time t: the fridge (dead, then plugged back in), Malik's ice cream (melting, frozen by the frost jet) ——
function state(t) {
  const z3 = VO.z3, pl = clamp((t - z3 - vdur('z3') * .25) / .5);
  return { pack: null, light: 1, plugged: pl, fridgeOn: pl >= 1 ? t : 0, phoneIn: t < z3 };
}
function melt(t) {   // 0 = a fresh scoop, 1 = soup; the frost jet (c3) locks it in ice until 1927
  const fr = VO.c3 + vdur('c3') * .65, w4 = worldSpan('w4')[0];
  if (t < fr) return [lerp(.1, .75, clamp((t - VO.h1) / (fr - VO.h1))), 0];
  if (t < w4 + 2) return [.1, 1];
  return [lerp(.1, .6, clamp((t - w4 - 2) / 14)), clamp(1 - (t - w4 - 2) / 2)];
}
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
  if (w === 'home' || w === 'home2') { const st = state(t); Wd.home(t, { clockT: t, glow: o.glow || 0, fridgeOn: w === 'home2' ? st.fridgeOn : 0, plugged: w === 'home2' ? st.plugged : 0, phoneIn: w === 'home' || st.phoneIn }); }
  else Wd[w](t, o);
}
const ACTCAM = { w1: [600, 1040, 1.05], w2: [700, 1060, 1.1], w3: [900, 1000, 1.05], w4: [900, 1000, 1.0], home2: [800, 1000, 1.0] };

// —— draw both leads with the given poses (Papy is drawn behind when he stands further right) ——
let BR = [null, 0];
// what Malik holds: his ice cream, everywhere except back home (it is in his pocket by then)
const heldAt = t => { const w = shotAt(t)[3]; if (w === 'home2') return null; const [mm, fz] = melt(t); return (x, y) => Wd.cone(x + 2, y - 70, .5, mm, fz, -.1); };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malik(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// Malik takes part in each era: slips on the ice, the lake cracks under Papy, he turns the crank (frost jet), opens the 1927 fridge (the jelly falls); back home Papy listens behind the fridge
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), U = Wd.ACT.u, [mm, fz] = melt(t);
  const [cx, cy, z] = ACTCAM[w]; cam(cx, cy, z * lerp(1, 1.04, u)); world(w, t);
  if (w === 'w1') {   // he puts the cone on the slab… and slips: legs up, flat on his back; the cone flies up and lands back in his hand
    const sl = clamp((U - .42) / .16), down = U > .58, X = 700;
    let mx = { ...m, x: X, face: 1, look: [.4, .6], armF: { h: [70, 40 - 60 * clamp(U * 3)], bend: 20 } };
    if (sl > 0) mx = { ...mx, lean: -1.25 * ss(sl), y: FLOOR - 40 * Math.sin(sl * Math.PI) - (down ? 10 : 0), legs: [[60 * sl, -120 * sl], [90 * sl, -150 * sl]], eyeS: 1.3, nerv: 1, mouth: { o: .9, w: 1.1, sm: -.4 }, armF: { h: [90, -170], bend: 10 }, armB: { h: [-60, -170], bend: -10 } };
    if (U > .75) mx = { ...mx, lean: -1.25, legs: [[90, -150], [110, -170]], nerv: 0, eyeS: 1.1, mouth: { o: 0, sm: .7 }, armF: { h: [80, -200], bend: 10 } };
    papy({ ...p, x: 260, face: 1, look: [.8, .4], lid: U > .5 ? .05 : .36, eyeS: U > .5 ? 1.2 : 1 });
    malik(mx);
    const fly = clamp((U - .45) / .32);
    if (U < .45) Wd.cone(X + 90, FLOOR - 360 + 160 * clamp(U * 3), .5, mm, fz, -.1);
    else if (fly < 1) Wd.cone(X + 60 - 20 * fly, FLOOR - 300 - Math.sin(fly * Math.PI) * 420, .5, mm, fz, fly * 9);
    else Wd.cone(X - 150, FLOOR - 470, .5, mm, fz, -1.2);
    if (U > .45 && U < .7) word('OUAAAH !', 760, 740, -.1);
    return; }
  if (w === 'w2') {   // the ice cracks under Papy: his leg goes through, a splash
    const k = clamp((U - .6) / .1), sh = U > .6 && U < .75 ? 8 : 0;
    if (sh) cam(cx, cy, z * lerp(1, 1.04, u), sh, t);
    if (sh) world(w, t);
    if (k > 0) Wd.hole(730, FLOOR + 10, 1);
    papy({ ...p, x: 730, y: FLOOR + 150 * k, face: -1, lid: k > 0 ? 0 : .36, eyeS: k > 0 ? 1.35 : 1, brow: k > 0 ? .8 : .2, mouth: k > 0 ? { o: .9, w: 1, sm: -.6 } : p.mouth, armF: k > 0 ? { h: [80, -180], bend: 20 } : p.armF, armB: k > 0 ? { h: [-80, -160], bend: -20 } : p.armB });
    if (k > 0) { Wd.iceFront(730, FLOOR + 10, 1); for (let i = 0; i < 8; i++) { const a = (U - .6) * 3, dx = (i - 3.5) * 40; dot(730 + dx * (1 + a), FLOOR - 40 - Math.sin(clamp(a) * Math.PI) * (120 + 40 * hash(i)), 9, '#7ac0f0'); } }
    duo(t, null, { ...m, x: 360, face: 1, look: [.7, -.1], eyeS: U > .3 ? 1.2 : 1, nerv: U > .3 ? 1 : .2, armB: U > .3 ? { h: [80, -150], bend: 20, point: true } : undefined });
    if (U > .6 && U < .85) word('CRAAAC !', 760, 700, .08, '#cdeeff');
    return; }
  if (w === 'w3') {   // he turns the crank; PSCHIIIT: the frost jet covers him
    const bu = clamp((U - .6) / .25), ca = U * 18;
    papy({ ...p, x: 380, face: 1, look: [.8, 0], lid: bu > 0 ? 0 : .36, eyeS: bu > 0 ? 1.25 : 1 });
    duo(t, null, { ...m, x: 740, face: 1, look: [.6, .2], armB: { h: [90 + 40 * Math.cos(ca), -60 + 40 * Math.sin(ca)], bend: 20, fist: true }, eyeS: bu > 0 ? 1.3 : 1, nerv: bu > 0 ? 1 : 0, mouth: bu > 0 ? { o: .8, w: 1, sm: -.3 } : m.mouth });
    if (bu > 0) { fillOnly(ell(760, 900, 260 * bu, 340 * bu, 20), `rgba(240,250,255,${.55 * (1 - .4 * bu)})`, { boil: .5 }); word('PSCHIIIT !', 720, 640, -.08, '#cdeeff'); }
    return; }
  if (w === 'w4') {   // he opens the fridge door: cold mist; the jelly wobbles and falls — SPLOTCH
    const op = clamp((U - .25) * 4);
    duo(t, { ...p, x: 380, face: 1, look: [.8, 0], lid: U > .75 ? .05 : .36 }, { ...m, x: 800, face: 1, look: U > .6 ? [-.5, .8] : [.6, -.3], armB: op < 1 ? { h: [110, -60], bend: 20, fist: true } : undefined, eyeS: U > .6 ? 1.25 : 1.1, mouth: { ...m.mouth, sm: U > .7 ? -.3 : .8 } });
    if (U > .75 && U < .95) word('SPLOTCH !', 760, 1150, .1, '#7aff8a');
    return; }
  if (w === 'home2') {   // Papy pulls the fridge out and listens behind it: nothing
    duo(t, { ...p, x: 920, face: 1, lean: .25, headTilt: .25, look: [.9, .2], lid: .5, armF: { h: [80, -40], bend: 20 } }, { ...m, x: 420, face: 1, look: [.8, 0], nerv: .4 });
    if (U > .5) word('…', 1080, 640, 0, '#fff', 90);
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
  if (id === 'h1') { m.nerv = .8; m.eyeS = 1.2; m.mouth.sm = -.4; m.armB = { h: [80, -150], bend: 30, point: true }; }
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .3; p.mouth.sm = .8; }
  if (id === 'a4') { p.lid = .45; p.mouth.sm = .5; }
  if (id === 'b4') { p.lid = .2; p.brow = .8; p.mouth.sm = -.3; p.sweat = t * 2; p.headTilt = .08 * Math.sin(q(t) * 40); }
  if (id === 'c4') { p.mouth.sm = .5; m.mouth.sm = .2; m.eyeS = 1.1; }
  if (id === 'e4') { m.mouth.sm = .9; m.armB = { h: [60, -160], bend: 20, point: true }; }
  if (id === 'z2') { m.mouth.sm = .3; m.lid = .3; m.look = [.6, -.2]; m.nerv = .6; m.holdF = (x, y) => Wd.phone(x + 4, y - 40, .5, -.1); m.armF = { h: [60, -80], bend: 20 }; }
  if (id === 'z3') { p.lid = .4; p.mouth.sm = .4; }
  if (id === 'z5') { p.lid = .35; p.mouth.sm = .7; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'track') {   // walking on the frozen lake past the ice cutters: the camera travels with them
    const cx = lerp(-200, 700, u); cam(cx, 1020, 1.0); base(); const lg = legsWalk(tq, true, 22);
    p.x = cx + 230; m.x = cx - 130; p.legs = lg; m.legs = legsWalk(tq + .2, true, 24); p.face = 1; m.face = 1; p.look = [.6, .2]; m.look = [.6, -.3]; duo(t, p, m); return; }
  if (shot === 'top') { reset(); Wd.hold(t, u); return; }
  if (shot === 'album') {   // everything comes out of Malik's pocket: water, sawdust, frost, jelly… and what is left of the ice cream
    cam(500, 1040, 1.2); base(); const k = ss(seg(u, .25, .55));
    m.armF = { h: [70, -20 - 40 * k], bend: 20 }; m.mouth.sm = k > 0 ? -.4 : .5; m.eyeS = k > 0 ? 1.2 : 1; m.look = [.4, .8]; p.look = [-.6, .5]; p.lid = k > 0 ? .1 : .36;
    if (k > 0) { fillOnly(ell(MX + 40, FLOOR + 10, 120 + 200 * k, 22 + 16 * k, 20), 'rgba(120,190,240,.6)', { boil: .3 }); for (let i = 0; i < 7; i++) { const y = FLOOR - 260 + ((tq * 900 + i * 60) % 260); dot(MX + 30 + 10 * Math.sin(i), y, 8, '#7ac0f0'); } }
    duo(t, p, m);
    if (k > 0) { Wd.cone(MX + 150, FLOOR - 470, .55, 1, 0, -.5); ['ice', 'sawdust', 'frost', 'jelly'].forEach((kd, i) => { const a = (i - 1.5) * .3 * k; Wd.souvenir(kd, MX + 60 + (i - 1.5) * 170 * k, FLOOR - 800 - 60 * k + Math.abs(i - 1.5) * 40 * k, .4 + .3 * k, a); }); }
    return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base();
    if (id === 'c4') { p.brow = .9; m.eyeS = 1.15; }
    duo(t, p, m);
    if (id === 'c4') { for (const [x, y, r] of [[PX - 30, 640, 60], [PX + 40, 620, 40], [MX, 760, 70], [MX + 50, 720, 50]]) fillOnly(ell(x, y, r, r * .5, 14), 'rgba(240,250,255,.75)', { boil: .4 }); }   // frost on Papy's eyebrows and Malik's hair
    if (id === 'z3' && state(t).fridgeOn) word('RRRRR…', 860, 560, .05, '#fff', 50); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)); /* a pan across the world, then the two of them */ cam(lerp(1150, 600, pan), 1030, lerp(.85, .95, pan)); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(2.0, 2.25, ss(u)); cam(PX - 10, 850, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    if (w === 'w1') { reset(); Wd.cutaway(t, u); return; }
    if (w === 'w3') { reset(); Wd.cycle(t, u); return; }
    if (w === 'w4') { cam(1130, 680, 2.1 * lerp(1, 1.05, u), 3, t); base(); word('RRRRR…', 1130, 420, .05, '#fff', 40); return; } }
  else if (shot === 'end') endCard(t);
}
function shotBeat(t, s) {
  const [t0, t1, name, w] = s, tq = q(t), u = seg(t, t0, t1);
  BR = [w, t]; Wd.VIEW.ins = false; Wd.ACT.id = name.toUpperCase(); Wd.ACT.u = u;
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
// the lessons: a badge with the count and Malik's ice cream melting; each lesson pops as a banner, then shrinks into the badge;
// the souvenirs (ice, sawdust, frost, jelly) fly into Malik's pocket
const LESSONS = [['a4', 'UNE BOÎTE QUI GARDE LE FROID'], ['b4', 'BIEN ISOLER'], ['c4', 'LE FROID SE FABRIQUE'], ['e4', 'LE COMPRESSEUR'], ['z3', 'VÉRIFIER LA PRISE']];
const SXY = { b3: [250, 600], e2: [250, 600] };
const SOUV = { a3: ['ice', .85], b3: ['sawdust', .9], c3: ['frost', .85], e2: ['jelly', .9] };
function defi(t) {
  const s = shotAt(t); if (t < worldSpan('w1')[0] + .7 || s[2] === 'end' || s[2] === 'top' || (s[2] === 'ins' && s[3] !== 'w4')) return;
  let n = 0; for (const [id] of LESSONS) if (t >= VO[id] + vdur(id) * .9) n++;
  const [mm, fz] = melt(t);
  reset(); push(); translate(W - 190, 210); const bump = LESSONS.some(([id]) => { const a = VO[id] + vdur(id) * .9; return t >= a && t < a + .3; }) ? 1.15 : 1; scale(bump);
  shape(rr(-160, -50, 320, 100, 30), { fill: '#2a2430', lw: 6, boil: 0 }); text('LEÇONS', 30, -18, { font: '800 30px "Baloo 2"', fill: '#ffe24a' }); text(`${n} / 5`, 30, 22, { font: '400 40px Bungee', fill: '#fff' });
  if (s[3] !== 'home2') Wd.cone(-100, -10, .32, mm, fz);
  pop();
  for (const [id, txt] of LESSONS) {   // the banner, during the lesson line
    const a = VO[id] + .1, b = VO[id] + vdur(id) * .9, k = t - a; if (k < 0 || t > b + .4) continue;
    const pin = back(clamp(k / .25), 1.8), fly = ss(clamp((t - b) / .4));
    reset(); push(); translate(lerp(540, W - 190, fly), lerp(370, 210, fly)); scale(pin * lerp(1, .3, fly)); rotate(-.03);
    shape(rr(-380, -64, 760, 128, 26), { fill: '#ffe24a', lw: 7, boil: 0 }); text(`LEÇON ${LESSONS.findIndex(x => x[0] === id) + 1}`, 0, -24, { font: '400 34px Bungee', fill: '#7a2a2a' }); text(txt, 0, 22, { font: '800 40px "Baloo 2"', fill: '#2a2420' });
    pop();
  }
  if (s[2] === 'album') return;
  for (const [id, [kind, uu]] of Object.entries(SOUV)) {
    const a = VO[id] + vdur(id) * uu, k = t - a; if (k < 0 || k > 2.2) continue;
    const pin = back(clamp(k / .3), 1.8), fly = ss(clamp((k - 1.4) / .7));
    const [sx, sy] = SXY[id] || [780, 560]; reset(); Wd.souvenir(kind, lerp(sx, 300, fly), lerp(sy, 1500, fly), lerp(.9, .2, fly) * pin, lerp(.08, -.4, fly));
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
  text('L’HISTOIRE DU RÉFRIGÉRATEUR', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  add('whoosh', VO.a3 + vdur('a3') * .45, { v: .7 }); add('thud', VO.a3 + vdur('a3') * .58); add('boing', VO.a3 + vdur('a3') * .76, { v: .5 });   // the slip, the cone caught
  add('slam', VO.b3 + vdur('b3') * .6, { v: .7 }); add('thud', VO.b3 + vdur('b3') * .62, { v: .8 });   // the ice cracks, the splash
  for (let k = 0; k < 6; k++) add('screw', VO.c3 + vdur('c3') * k * .1, { v: .5 }); add('suck', VO.c3 + vdur('c3') * .6, { v: .9 });   // the crank, PSCHIIIT
  add('click', VO.e2 + vdur('e2') * .25); add('pop', VO.e2 + vdur('e2') * .75); add('thud', VO.e2 + vdur('e2') * .76, { v: .6 });   // the door, the jelly falls
  add('hum', VO.e3, { d: vdur('e3') });
  add('click', VO.z3 + vdur('z3') * .25 + .5); add('hum', VO.z3 + vdur('z3') * .25 + .5, { d: 3 });   // plugged back in: the fridge purrs
  add('page', VO.z4 + vdur('z4') * .3, { v: .5 }); for (let k = 0; k < 4; k++) add('pop', VO.z4 + vdur('z4') * (.3 + k * .08), { v: .6 });
  for (const [id] of LESSONS) add('boing', VO[id] + .1, { v: .35 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
