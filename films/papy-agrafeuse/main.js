// Le Livre de Papy — « L'histoire de l'agrafeuse » (formule DÉFI : attacher ses feuilles comme autrefois, un score sur 4) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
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

// —— the state of the story at time t: the cover of Malik's talk (marked by each era's fastener); the score ——
const AT = (id, k) => VO[id] + vdur(id) * k;
function state(t) { return { light: 1 }; }
const MARKS = [['a3', .4], ['b2', .45], ['c3', .3], ['e2', .35], ['z3', .55]];
const marks = t => MARKS.filter(([id, k]) => t >= AT(id, k)).length;
const POINTS = [['a4', .5], ['b4', .55], ['c4', .2], ['e3', .3]];
const pts = t => POINTS.filter(([id, k]) => t >= AT(id, k)).length;
const TIED = t => t >= AT('a3', .55) && shotAt(t)[3] === 'w1';
const STUCK = t => t >= AT('e2', .55) && shotAt(t)[3] === 'w4';
// red ribbon wound round and round Papy (and the talk he holds against his chest)
function ropes(x, n = 10, t = 0) { for (let k = 0; k < n; k++) { const y = FLOOR - 300 - k * 24; stroke(arc(x - 8, y, 112 - Math.abs(k - 5) * 3, 20, 0, Math.PI, 12), 9, { line: '#c22f3a' }); } if (n >= 10) Wd.bow(x + 40, FLOOR - 420, .8); }
const box_ = (x, y, h) => { shape(rr(x - 90, y - h, 180, 30, 8), { fill: '#8a5a34', lw: 6 }); for (const lx of [x - 70, x + 70]) stroke([[lx, y - h + 30], [lx, y]], 14); };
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
  else Wd[w](t, o);
}

// —— draw both leads with the given poses (Papy is drawn behind when he stands further right) ——
let BR = [null, 0];
// what Malik holds: the cover of his talk (the running gag: each era's fastener lands on the dinosaur)
const heldAt = t => { const s = shotAt(t); if (s[2] === 'end' || s[2] === 'act' || s[2] === 'jump' || STUCK(t) || TIED(t)) return null; return (x, y) => Wd.cover(x + 50, y - 100, .35, .06, marks(t)); };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malikW(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// Malik in each era: winds the red ribbon round his talk… and round Papy; pins his talk, leaves the pin on Papy's chair; loads McGill's
// press one staple at a time until nightfall (Papy falls asleep); staples at top speed… and staples Papy's coat to his talk
const swing = (sx, sy, x, y) => ({ h: [x - sx, y - sy], bend: 14 });
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), U = Wd.ACT.u;
  if (w === 'w1') {   // Malik runs round and round Papy with the ribbon
    cam(1100, 1000, 1.05); world(w, t);
    const n = Math.min(10, Math.floor(clamp(U / .6) * 10)), ph = (tq * 1.6) % 1, run = U < .6, front = ph < .5;
    const mx = run ? 1100 + Math.cos(ph * TAU) * 260 : 820, M = { ...m, x: mx, face: run ? (front ? -1 : 1) : 1, look: [.8, -.4], eyeS: U > .6 ? 1.3 : 1, mouth: U > .6 ? { o: .6, w: .8, sm: -.6 } : m.mouth, armF: { h: [60, -60], bend: 20 }, noHold: true, bob: run ? -Math.abs(Math.sin(tq * 12)) * 20 : 0 };
    if (run && !front) malikW(M);
    papy({ ...p, x: 1100, face: -1, look: run ? [Math.cos(ph * TAU) * -.9, .2] : [-.9, .3], lid: U > .6 ? .2 : .45, eyeS: U > .6 ? 1.2 : 1, armF: { h: [-30, 40], bend: 10 }, holdF: (x, y) => Wd.cover(x - 40, y - 20, .4, 0, marks(t)) });
    ropes(1100, n, t);
    if (!run || front) malikW(M);
    if (U > .6) word('ATTACHÉ !', 1100, 560, -.05, '#ff7a6b', 70);
    return; }
  if (w === 'w2') {   // he pins his talk (right through the dino's eye)… and puts the pin down on Papy's chair
    cam(1300, 1000, 1.0); world(w, t);
    Wd.chair(1560, FLOOR - 40);
    const pinned = U > .45, put = clamp((U - .55) / .2);
    papy({ ...p, x: 900, face: 1, look: [-.2, -.9], lid: .45 });   // Papy looks at the clock
    malikW({ ...m, x: lerp(1280, 1420, put), face: 1, look: put > 0 ? [.8, .7] : [.6, .6], mouth: { ...m.mouth, sm: .7 }, armF: put > 0 ? swing(1480, FLOOR - 246, 1560, FLOOR - 250) : { h: [80, -40], bend: 20 }, holdF: put > 0 && put < 1 ? (x, y) => Wd.pin(x + 20, y, .8, .3) : (pinned ? null : (x, y) => Wd.pin(x + 30, y - 40, .8, -1.2)), armB: { h: [40, -60], bend: -20 }, holdB: (x, y) => Wd.cover(x + 20, y + 60, .35, 0, marks(t)), noHold: true });
    if (put >= 1) Wd.pin(1560, FLOOR - 246, .9, .1);
    if (pinned && put <= 0) word('PIQUÉ !', 1300, 560, -.05, '#fff', 66);
    return; }
  if (w === 'w3') {   // one staple at a time: press, load, press… the clock spins, the sun sets, Papy falls asleep
    cam(1500, 1000, .95);
    const dn = U < .85 && Math.sin(tq * 7) > .3 ? 1 : 0; world(w, t, { down: dn });
    { const a = U * 40; shape(ell(1100, 360, 70, 70, 26), { fill: '#fff8e8', lw: 7 }); stroke([[1100, 360], [1100 + Math.cos(a) * 48, 360 + Math.sin(a) * 48]], 6); stroke([[1100, 360], [1100 + Math.cos(a / 12) * 30, 360 + Math.sin(a / 12) * 30]], 7); }
    const sleep = clamp((U - .3) / .2);
    papy({ ...p, x: 1200, face: 1, look: [.8, .5], lid: lerp(.45, 1, sleep), closed: sleep >= 1, headTilt: .04 + sleep * .25, mouth: sleep >= 1 ? { o: .2 + .1 * Math.sin(tq * 3), w: .6, sm: 0 } : p.mouth });
    box_(1560, FLOOR - 40, 200);
    malikW({ ...m, x: 1560, y: FLOOR - 200, face: 1, look: [.7, .6], armF: { h: [180, -60 + dn * 45], bend: 14 }, noHold: true, mouth: U > .55 ? { ...m.mouth, sm: -.4 } : m.mouth });
    const n = Math.floor(U * 14); text(`× ${n + 1}`, 1720, FLOOR - 700, { font: '400 54px Bungee', fill: '#fff', outlineW: 10 });
    if (sleep >= 1) for (let k = 0; k < 3; k++) { const v = (tq * .5 + k / 3) % 1; text('Z', 1260 + v * 120, FLOOR - 820 - v * 200, { font: `400 ${30 + v * 30}px Bungee`, fill: '#fff', outlineW: 8 }); }
    reset(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(20,20,70,${.38 * clamp((U - .2) / .7)})`; g.fillRect(0, 0, W, H);
    return; }
  if (w === 'w4') {   // clac clac clac at top speed… Papy leans in, steps back: the talk hangs from his coat
    cam(1500, 1000, .95); world(w, t);
    const fast = U < .5, dn = fast && Math.sin(tq * 30) > 0 ? 1 : 0, go = clamp((U - .55) / .2);
    box_(1500, FLOOR - 40, 200);
    malikW({ ...m, x: 1500, y: FLOOR - 200, face: 1, look: go > 0 ? [-.9, .2] : [.6, .8], eyeS: go > 0 ? 1.3 : 1, mouth: go > 0 ? { o: .6, w: .9, sm: -.6 } : { ...m.mouth, sm: .8 }, armF: { h: [150, -50 + dn * 20], bend: 14 }, noHold: true });
    Wd.stapler20(1690, FLOOR - 340, .9, dn);
    const px = lerp(1760, 1300, go), lean = go > 0 ? 0 : .25;
    papy({ ...p, x: px, face: -1, look: go > 0 ? [-.9, .2] : [-.6, .8], lean, lid: .45 });
    { const hx = px - 60, hy = FLOOR - 300 + (go > 0 ? 0 : 20); push(); translate(hx, hy); rotate(Math.sin(tq * 5) * .15 * go); Wd.cover(0, 150, .4, 0, marks(t)); pop(); }
    if (fast) word('CLAC CLAC CLAC !', 1500, 560, -.05, '#fff', 58); else if (go > 0) word('OUPS…', 1400, 560, .05, '#ff7a6b', 70);
    return; }
  if (w === 'home2') {   // at the low table: the plate turned round; one neat staple, in the corner
    cam(560, 1060, 1.3); world(w, t);
    papy({ ...p, x: 840, face: -1, look: [-.9, .4], lid: .5 });
    const clac = U > .3 && U < .45 ? 1 : 0, up = clamp((U - .55) / .2);
    if (up <= 0) { Wd.cover(560, 1180, .3, -1.57, marks(t)); Wd.stapler(520, 1196, .5, clac); }
    malikW({ ...m, x: 360, face: 1, look: up > 0 ? [.4, -.7] : [.9, .9], armF: up > 0 ? { h: [60, -200], bend: 20 } : swing(440, FLOOR - 246, 560, 1150 + clac * 10), holdF: up > 0 ? (x, y) => Wd.cover(x + 20, y - 110, .45, .05, marks(t)) : null, mouth: up > 0 ? { ...m.mouth, sm: .9 } : m.mouth, noHold: true });
    if (clac) word('CLAC !', 560, 820, -.05, '#fff', 70); if (up >= 1) word('DANS LE COIN !', 560, 760, .04, '#7affc8', 60);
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
  if (id === 'h1') { m.nerv = .6; m.mouth.sm = -.5; m.eyeS = 1.15; }
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .4; p.mouth.sm = .6; p.armB = { h: [-40, -250], bend: 30 }; }
  if (id === 'a4' || id === 'b4' || id === 'c4' || id === 'e3') { m.mouth.sm = .7; m.armB = { h: [-40, -200], bend: -20 }; }
  if (TIED(t)) { p.armF = { h: [-30, 40], bend: 10 }; p.holdF = (x, y) => Wd.cover(x - 40, y - 20, .4, 0, marks(t)); p.lid = .6; p.mouth.sm = -.4; }
  if (id === 'b4') { p.mouth.sm = -.5; p.lid = .6; p.armB = { h: [40, 60], bend: -10 }; }
  if (id === 'c4') { p.lid = .8; }
  if (id === 'z2') { p.lid = .5; p.mouth.sm = .5; }
  if (id === 'z4') { p.lid = .5; p.mouth.sm = .7; p.holdF = (x, y) => { push(); translate(x, y); stroke([[-60, 0], [60, 0]], 12, { line: '#c22f3a' }); Wd.bow(0, 0, .6); pop(); }; p.armF = { h: [-130, -40], bend: 20 }; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'show') {   // the pages fly off; Malik clicks an empty stapler
    cam(500, 1020, 1.35); base();
    const cl = Math.sin(tq * 10) > 0 ? 1 : 0;
    duo(t, { ...p, look: [-.9, -.5], lid: .45 }, { ...m, look: [.3, -.8], armF: { h: [100, -110], bend: 20 }, holdF: (x, y) => Wd.stapler(x + 60, y - 10, .5, cl, -.2), noHold: true });
    Wd.pages(380, 760, .45, -.1, 5, ss(clamp(u / .8)), t);
    if (u > .4) word('VIDE !', 520, 600, -.05, '#ff7a6b', 70);
    return; }
  if (shot === 'jump') {   // Papy sits down… on the pin
    cam(1400, 1000, 1.1); world(w, t);
    const dn = ss(clamp(u / .3)), up = u > .32 ? Math.sin(clamp((u - .32) / .4) * Math.PI) : 0, ouch = u > .32;
    Wd.chair(1560, FLOOR - 40); if (!ouch) Wd.pin(1560, FLOOR - 246, .9, .1);
    malikW({ ...m, x: 1080, face: 1, look: [.9, -.3], eyeS: ouch ? 1.3 : 1, mouth: ouch ? { o: .5, w: .8, sm: -.6 } : m.mouth, armF: ouch ? { h: [40, -150], bend: 30 } : undefined, noHold: true });
    papy({ ...p, x: 1560, y: FLOOR + (ouch ? -260 * up : 140 * dn), face: -1, look: ouch ? [0, -1] : [-.6, .2], lid: ouch ? 0 : .45, eyeS: ouch ? 1.4 : 1, mouth: ouch ? { o: .9, w: 1, sm: -.5 } : p.mouth, armB: ouch ? { h: [40, 40], bend: -20 } : undefined, armF: ouch ? { h: [-150, -110], bend: 20 } : undefined });
    Wd.frontDesk(1300, FLOOR - 40, 560);
    if (ouch) { word('OUILLE !', 1500, 560, -.06, '#ff7a6b', 90); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + tq * 3; stroke([[1560 + Math.cos(a) * 160, FLOOR - 640 - 260 * up + Math.sin(a) * 60], [1560 + Math.cos(a) * 200, FLOOR - 640 - 260 * up + Math.sin(a) * 80]], 8, { line: '#ffe24a' }); } }
    return; }
  if (shot === 'hands') { reset(); Wd.legsHands(t, u); return; }
  if (shot === 'cuW') { cam(Wd.WX + 20, 880, 1.9); base(); duo(t, { ...p, look: [.9, -.2] }, { ...m, look: [.9, -.6] }); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m);
    if (TIED(t)) ropes(PX, 10, t);
    if (STUCK(t)) { push(); translate(PX - 60, FLOOR - 300); rotate(Math.sin(tq * 4) * .12); Wd.cover(0, 150, .4, 0, marks(t)); pop(); } }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)), rv = w === 'w2' || w === 'w3'; cam(rv ? lerp(600, 1300, pan) : lerp(1150, 600, pan), 1030, rv ? .85 : lerp(.85, .95, pan)); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(2.0, 2.25, ss(u)); cam(PX - 10, 850, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w1: Wd.tapeIns, w3: Wd.pressIns, home2: Wd.anvilIns })[w](t, u); return; }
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
// the challenge board (top right): DÉFI AGRAFE, n / 4; each point pops big in the middle first.
// The cover of Malik's talk (top left): each era's fastener lands on the dinosaur.
function defi(t) {
  const s = shotAt(t); if (t < worldSpan('w1')[0] + .7 || s[2] === 'end' || s[2] === 'ins' || s[2] === 'hands') return;
  const n = pts(t);
  reset(); push(); translate(W - 190, 210); const bump = POINTS.some(([id, k]) => t >= AT(id, k) && t < AT(id, k) + .3) ? 1.15 : 1; scale(bump);
  shape(rr(-160, -50, 320, 100, 30), { fill: '#2a2430', lw: 6, boil: 0 }); text('DÉFI AGRAFE', 0, -18, { font: '800 30px "Baloo 2"', fill: '#ffe24a' }); text(`${n} / 4`, 0, 22, { font: '400 40px Bungee', fill: n === 4 ? '#7affc8' : '#fff' });
  pop();
  if (s[3] !== 'home2') { reset(); Wd.cover(140, 330, .42, -.05, marks(t)); }
  POINTS.forEach(([id, k], i) => { const d = t - AT(id, k); if (d < 0 || d > 1) return;
    reset(); push(); translate(540, 1180); scale(back(clamp(d / .2), 2) * (1 - ss(clamp((d - .8) / .2)))); rotate(-.06);
    shape(rr(-240, -80, 480, 160, 30), { fill: '#7affc8', lw: 8, boil: 0 }); text(`${i + 1} / 4`, 0, 6, { font: '400 90px Bungee', fill: '#2a2430' }); pop(); });
  if (s[4] === 'e3') { for (let k = 0; k < 30; k++) { const v = ((t * .5 + hash(k)) % 1); reset(); fillOnly(rr(hash(k + 3) * W, v * H, 18, 30, 4), ['#ffe24a', '#7affc8', '#ff7a6b', '#7ac0f0'][k % 4], { boil: .2 }); } }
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
const WHO_COL = { PAPY: '#7a4a2c', MALIK: '#3157d6', PERCY: '#2f6a4a', CHEF: '#a8452f', VOISINE: '#b0407a' };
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
  text('L’HISTOIRE DE L’AGRAFEUSE', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(255,220,150,.08)', w2: 'rgba(255,170,120,.08)', w3: 'rgba(255,220,150,.08)', w4: 'rgba(150,230,210,.06)', w5: 'rgba(150,230,210,.06)', w6: 'rgba(255,210,140,.06)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  for (let k = 0; k < 8; k++) add('whoosh', AT('a3', .05 + k * .07), { v: .3 }); add('pop', AT('a3', .62));   // round and round; the bow
  add('click', AT('b2', .4)); add('click', AT('b2', .7), { v: .5 }); add('cloth', AT('b3', -.1) - .3, { v: .5 }); add('boing', VO.b3, { v: .6 }); add('slam', VO.b3 + .05, { v: .4 });   // pin; sit; OUILLE
  for (let k = 0; k < 12; k++) add('thud', AT('c3', .05 + k * .065), { v: .3 });   // press… press… press
  add('click', AT('c2', .3)); add('thud', AT('c2', .32), { v: .5 });
  for (let k = 0; k < 10; k++) add('click', AT('e2', .03 + k * .045), { v: .5 }); add('cloth', AT('e2', .58)); add('whoosh', AT('e2', .62), { v: .4 });   // clac clac clac; the coat
  for (let k = 0; k < 4; k++) add('click', VO.h1 + .2 + k * .3, { v: .4 }); add('whoosh', VO.h1 + .1, { v: .4 });
  add('click', AT('z1', .15)); add('click', AT('z2', .45)); add('thud', AT('z3', .32), { v: .5 }); add('click', AT('z3', .33)); add('boing', AT('z3', .7), { v: .4 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
