// Le Livre de Papy — « L'histoire du stylo » (formule COURSE-POURSUITE : le stylo de Malik file d'époque en époque) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, reset, noodle } from './toon.js';
import { papy, malik, PAL, book, dino, backpack, hand } from './chars.js';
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

// —— the state of the story at time t: how many ink stains on Malik's face (one more in each era), whether he holds his pen ——
const AT = (id, k) => VO[id] + vdur(id) * k;
function state(t) { return { light: 1 }; }
const ink = t => (B('home2', 'SPLAT') && t >= B('home2', 'SPLAT')[0] + .35 ? 5 : 0) || (t >= AT('e3', .7) ? 4 : t >= AT('c4', .55) ? 3 : t >= AT('b3', .62) ? 2 : t >= AT('a3', .42) ? 1 : 0);
const malikW = P => malik({ ...P, faceProp: P.faceProp ?? Wd.inkFace(ink(P.t ?? 0)) });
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
  else Wd[w](t, { blotK: w === 'w1' ? clamp((t - AT('a3', .42)) / .15) : w === 'w2' ? clamp((t - AT('b1', .68)) / .15) : 0, ...o });
}

// —— draw both leads with the given poses (Papy is drawn behind when he stands further right) ——
let BR = [null, 0];
// what Malik holds: his pen (before it falls into the book; once he has it back); Papy's quill at the very end
const penHold = (x, y) => Wd.pen(x + 10, y - 6, .42, -.5);
const heldAt = t => { const s = shotAt(t); if (s[4] === 'h1' && Wd.ACT.u < .35) return penHold; if (s[3] === 'home2' && s[2] !== 'end' && s[4] !== 'SPLAT') return penHold; return null; };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malikW(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// Malik in each era: dips the quill and blots the page; grabs his pen on Waterman's desk (it squirts out of his fingers);
// slams his hands on the rolling pen (top view); digs in the mountain of pens; at home, tries to write with it
const swing = (sx, sy, x, y) => ({ h: [x - sx, y - sy], bend: 14 });
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), U = Wd.ACT.u;
  if (w === 'w1') {   // dip, write… a blot; the monk jumps; then he spots his pen on the shelf
    cam(1180, 960, .8); world(w, t);
    papy({ ...p, x: 620, face: 1, look: [.9, .2], lid: .45 });
    const dip = U < .3 ? Math.sin(clamp(U / .3) * Math.PI) : 0, wr = clamp((U - .3) / .15), spot = U > .62;
    const hx = U < .3 ? lerp(930, 950, dip) : lerp(1000, 1070, wr), hy = U < .3 ? FLOOR - 290 + 60 * dip : FLOOR - 236 + 8 * Math.sin(tq * 30) * (wr < 1 ? 1 : 0);
    malikW({ ...m, x: 840, face: 1, look: spot ? [1, -.9] : [.6, .7], eyeS: U > .42 ? 1.25 : 1, armF: swing(920, FLOOR - 246, hx, hy), holdF: (x, y) => Wd.quill(x + 20, y - 30, .5, -1.9), mouth: U > .42 && !spot ? { o: .8, w: 1, sm: -.6 } : m.mouth });
    if (spot) { const k = (tq * 3) % 1; Wd.pen(1760, 280, .5, 0); for (let i = 0; i < 4; i++) stroke([[1760 + Math.cos(i * 1.57) * (60 + 30 * k), 280 + Math.sin(i * 1.57) * (60 + 30 * k)], [1760 + Math.cos(i * 1.57) * (80 + 40 * k), 280 + Math.sin(i * 1.57) * (80 + 40 * k)]], 6, { line: '#ffe24a' }); }
    if (U > .42 && U < .62) word('OH NON !', 1100, 560, -.05, '#fff', 66);
    return; }
  if (w === 'w2') {   // on Waterman's desk: he grabs it… it squirts out of his fingers, a jet of ink in his face
    cam(1420, 1000, 1.05); world(w, t);
    papy({ ...p, x: 1000, face: 1, look: [.9, -.2], lid: .45 });
    const grab = U > .15 && U < .58, sl = clamp((U - .58) / .3);
    malikW({ ...m, x: 1260, face: 1, look: sl > 0 ? [.3, -1] : [.8, .3], eyeS: sl > 0 ? 1.3 : 1, armF: grab ? swing(1340, FLOOR - 246, 1400, FLOOR - 380 - 60 * clamp((U - .3) / .2)) : swing(1340, FLOOR - 246, 1380 + 20 * clamp(U / .15), FLOOR - 300), holdF: grab ? (x, y) => Wd.pen(x + 10, y - 6, .42, -.5) : null, mouth: sl > 0 ? { o: .9, w: 1, sm: -.6 } : m.mouth });
    if (U <= .15) Wd.pen(1440, FLOOR - 345, .42, .1);
    if (sl > 0) { Wd.flyingPen(lerp(1420, 1300, sl), FLOOR - 440 - Math.sin(sl * Math.PI) * 300 - sl * 200, .45, -1.2 + sl * 7, t, 1); if (sl < .3) for (let k = 0; k < 5; k++) fillOnly(ell(1380 - k * 18, FLOOR - 470 - k * 30, 12, 12, 8), '#24307a', { boil: .1 }); }
    if (sl > .05 && sl < .9) word('SPLITCH !', 1300, 520, .06, '#7ac0f0', 66);
    return; }
  if (w === 'w4') {   // he digs in the mountain of pens (they fly out behind him)… one rises on its own: his
    cam(1580, 960, .9); world(w, t);
    papy({ ...p, x: 1110, face: 1, look: [.9, -.3], lid: .45 });
    const up = clamp((U - .62) / .2), dig = U < .6;
    malikW({ ...m, x: 1380, face: 1, look: up > 0 ? [.6, -1] : [.9, .6], eyeS: up > 0 ? 1.25 : 1, lean: dig ? .25 + .08 * Math.sin(tq * 16) : 0, armF: dig ? { h: [150, 30 + 30 * Math.sin(tq * 16)], bend: 10, fist: true } : { h: [120, -150], bend: 20 }, armB: dig ? { h: [130, 40 - 30 * Math.sin(tq * 16)], bend: -10, fist: true } : undefined });
    if (dig) for (let k = 0; k < 6; k++) { const v = ((tq * 2 + k / 6) % 1); Wd.bicPen(1500 - 400 * v, FLOOR - 300 - Math.sin(v * Math.PI) * 400, .45, v * 9 + k, ['#3157d6', '#e8452f', '#2a2430'][k % 3]); }
    if (up > 0) { Wd.flyingPen(1700, FLOOR - 420 - 300 * ss(up), .55, -1.4 + .2 * Math.sin(tq * 8), t, .4); const k = (tq * 3) % 1; for (let i = 0; i < 4; i++) stroke([[1700 + Math.cos(i * 1.57 + .7) * (90 + 30 * k), FLOOR - 720 * ss(up) + Math.sin(i * 1.57 + .7) * (90 + 30 * k)], [1700 + Math.cos(i * 1.57 + .7) * (110 + 40 * k), FLOOR - 720 * ss(up) + Math.sin(i * 1.57 + .7) * (110 + 40 * k)]], 6, { line: '#ffe24a' }); }
    if (dig && U > .1) word('LEQUEL ?', 1500, 520, -.05, '#fff', 66);
    return; }
  if (w === 'home2') {   // he lifts his pen, proud; writes… nothing comes out
    cam(560, 1080, 1.35); world(w, t);
    papy({ ...p, x: 820, face: -1, look: [-.9, .3], lid: .45 });
    const wr = U > .5;
    malikW({ ...m, x: 330, face: 1, look: wr ? [.8, .9] : [.4, -.8], mouth: wr ? { ...m.mouth, sm: -.5 } : { ...m.mouth, sm: .9 }, armF: wr ? swing(410, FLOOR - 246, 500 + 60 * Math.sin(tq * 9), FLOOR - 190) : { h: [60, -200], bend: 20 }, holdF: (x, y) => Wd.pen(x + 10, y - 6, .42, wr ? 1.1 : -1.3), noHold: true });
    if (wr) { stroke(spline([[490, 1192], [520, 1188], [550, 1194], [580, 1189]], false), 2, { line: 'rgba(120,120,130,.5)' }); if (U > .65) word('… RIEN !', 560, 820, -.04, '#fff', 60); }
    else if (U > .05) word('ATTRAPÉ !', 520, 760, -.05, '#7affc8', 66);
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
  if (id === 'h1') { m.nerv = .6; m.eyeS = 1.15; m.mouth.sm = -.4; }
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .5; p.mouth.sm = .5; p.armB = { h: [-40, -250], bend: 30 }; }
  if (id === 'b4' || id === 'e2') { m.mouth.sm = .6; m.armB = { h: [-60, -150], bend: -20 }; }
  if (id === 'z2') { p.lid = .5; p.mouth.sm = .6; }
  if (id === 'z3') { m.look = [.8, -.3]; m.mouth.sm = .5; const k = clamp((u - .55) / .2); p.armF = { h: [lerp(30, -170, k), lerp(184, 60, k)], bend: 20 }; if (k > 0) p.holdF = (x, y) => Wd.quill(x - 10, y - 50, .5, -1.6); }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'drop') {   // at the low table: his pen slips from his hand into Papy's open book… which glows, and spits it up into the air
    cam(560, 1020, 1.25); base(); book(600, 1180, 0, { open: 1, s: .9 }); fillOnly(ell(600, 1170, 150, 50, 20), `rgba(94,242,255,${.25 + .1 * Math.sin(t * 9)})`, { boil: .4 });
    const fall = clamp((u - .35) / .2), up = clamp((u - .62) / .3);
    duo(t, { ...p, x: 860, look: [-.9, .5] }, { ...m, x: 300, look: up > 0 ? [.6, -1] : [1, .6], eyeS: up > 0 ? 1.3 : 1.1, armF: u < .35 ? { h: [110, -20], bend: 10 } : { h: [130, -40], bend: 10 } });
    if (fall > 0 && fall < 1) Wd.pen(lerp(470, 600, fall), lerp(1100, 1170, fall * fall), .42, fall * 3);
    if (up > 0) Wd.flyingPen(600 + 120 * Math.sin(up * 5), 1150 - 900 * ss(up), .5, -1.57 + .4 * Math.sin(tq * 10), t, 1);
    if (up > 0) word('ZIOUUU !', 700, 600, -.06, '#5ef2ff', 66);
    return; }
  if (shot === 'chase') {   // the pen flies off the shelf, over his head and out of the window; he jumps… and misses
    cam(1150, 900, .78); world(w, t);
    const fl = clamp((u - .05) / .5), jp = clamp((u - .2) / .35), hop = Math.sin(jp * Math.PI);
    papy({ ...p, x: 700, face: 1, look: [.6, -.8], armF: { h: [150, -260], bend: 20 } });
    malikW({ ...m, x: lerp(1500, 1300, jp), y: FLOOR - 230 * hop, face: -1, look: [-.8, -1], eyeS: 1.25, armF: { h: [60, -240], bend: 10 }, armB: { h: [-50, -200], bend: -10 }, legs: hop > .1 ? [[-30, -50], [40, -30]] : undefined, sq: landSq(t, t0 + (t1 - t0) * .55) });
    if (fl < 1) Wd.flyingPen(lerp(1760, 380, fl), 280 + Math.sin(fl * Math.PI) * -120 + fl * 280, .5, Math.PI + .3 * Math.sin(fl * 9), t, 1); else Wd.pen(1760, 280, 0, 0);
    if (fl < .02) Wd.pen(1760, 280, .5, 0);
    return; }
  if (shot === 'facade') {   // outside: they lean out of the window; the pen sails off over the street
    cam(760, 880, .95); Wd.facade(t);
    papy({ ...p, x: 580, y: 1090, s: .36, face: 1, look: [1, -.3], armF: { h: [150, -160], bend: 20 } });
    malikW({ ...m, x: 460, y: 1060, s: .4, face: 1, look: [1, -.4], armF: { h: [150, -120], bend: 20 } });
    shape(rr(366, 940, 308, 30, 6), { fill: '#e9d7a8', lw: 6 }); fillOnly(rect(380, 970, 280, 520), '#a8573a', { boil: 0 }); stroke([[380, 970], [380, 1500]], 6); stroke([[660, 970], [660, 1500]], 6);
    const fl = clamp(u / .6); Wd.flyingPen(lerp(700, 1500, fl), 780 - Math.sin(fl * Math.PI) * 300 + fl * 400, .7, .2 + fl * .8, t, 1);
    return; }
  if (shot === 'top') {   // seen from above: the pen on the newspapers starts to roll; two hands slam down… where it was
    reset(); Wd.deskTop(t, u);
    const roll = clamp((u - .45) / .4), px = lerp(520, 980, ss(roll)), py = lerp(1000, 620, ss(roll));
    push(); translate(px, py); rotate(.4); scale(1, 1 + .08 * Math.sin(roll * 40)); Wd.pen(0, 0, 1.3, 0); pop();
    const sl = clamp((u - .7) / .08), tgt = [lerp(560, 520, sl), lerp(1500, 1000, sl)];
    for (const k of [-1, 1]) { const hx = tgt[0] + k * 120, hy = tgt[1] + 60; shape(noodle([hx + k * 160, 2100], [hx, hy + 60], 0, 120, 100), { fill: PAL.hood, lw: 8 }); hand(hx, hy, -Math.PI / 2, 60, PAL.skinM, { flip: k > 0 }); }
    if (sl >= 1 && u < .95) word('PAF !', 540, 760, -.06, '#ffe24a', 84);
    return; }
  if (shot === 'press') {   // the pen bounces into the printing press… which spits ink in Malik's face
    cam(60, 960, .8); world(w, t, { press: 1 });
    const fl = clamp(u / .45), sp = clamp((u - .5) / .2);
    papy({ ...p, x: 620, face: -1, look: [-.9, -.3], lid: .4 });
    malikW({ ...m, x: 320, face: -1, look: [-1, -.2], eyeS: sp > 0 ? 1.3 : 1.1, armF: { h: [130, -100], bend: 10 }, mouth: sp > 0 ? { o: .8, w: 1, sm: -.6 } : m.mouth });
    if (fl < 1) Wd.flyingPen(lerp(600, -300, fl), FLOOR - 400 - Math.abs(Math.sin(fl * Math.PI * 2)) * 260, .5, Math.PI + fl * 6, t, 1);
    if (sp > 0 && sp < 1) for (let k = 0; k < 6; k++) fillOnly(ell(lerp(-80, 330, sp) + k * 12, FLOOR - 400 - k * 18 + Math.sin(k) * 20, 16, 16, 8), '#24307a', { boil: .1 });
    if (sp > 0 && u < .95) word('SPLOTCH !', 200, 560, .05, '#7ac0f0', 66);
    return; }
  if (shot === 'track') {   // a travelling shot along the conveyor: they walk with the camera
    const cx = lerp(-200, 1100, u); cam(cx, 1000, .9); world(w, t);
    papy({ ...p, x: cx + 260, face: 1, legs: legsWalk(tq, true), look: [.8, -.2] }); malikW({ ...m, x: cx - 60, face: 1, legs: legsWalk(tq + .2, true, 24), look: [.6, -.6], eyeS: 1.1 });
    return; }
  if (shot === 'dive') {   // he dives into the mountain; pens fly everywhere; his hand comes up holding his pen
    cam(1620, 960, .9); world(w, t);
    papy({ ...p, x: 1110, face: 1, look: [.9, -.4], armF: { h: [150, -200], bend: 20 } });
    const dv = clamp((u - .1) / .35), out = clamp((u - .55) / .2);
    if (dv < 1) malikW({ ...m, x: lerp(1300, 1700, dv), y: FLOOR - Math.sin(dv * Math.PI) * 500 - dv * 300, face: 1, lean: dv * 1.6, armF: { h: [150, -160], bend: 10 }, armB: { h: [130, -170], bend: -10 }, eyeS: 1.2 });
    if (dv >= 1) { for (let k = 0; k < 10; k++) { const v = clamp((u - .45) / .4); if (v < 1) Wd.bicPen(1700 + Math.cos(k) * 500 * v, FLOOR - 600 - Math.sin(k * 1.3 + 1) * 400 * v + 600 * v * v, .45, k + v * 8, ['#3157d6', '#e8452f', '#2a2430'][k % 3]); }
      const hy = lerp(FLOOR - 480, FLOOR - 800, ss(out)); shape(noodle([1700, FLOOR - 420], [1700, hy], 0, 50, 44), { fill: PAL.hood, lw: 7 }); if (out > 0) Wd.pen(1716, hy - 16, .65, -.4); hand(1700, hy, -Math.PI / 2, 30, PAL.skinM, { fist: true }); }
    if (out > .3) word('JE L’AI !', 1600, 520, -.05, '#7affc8', 70);
    return; }
  if (shot === 'cuW') { cam(Wd.WX + 20, 880, 1.9); base(); duo(t, { ...p, look: [.9, -.2] }, { ...m, look: [.9, -.6] }); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)), rv = w === 'w2' || w === 'w3'; cam(rv ? lerp(600, 1300, pan) : lerp(1150, 600, pan), 1030, rv ? .85 : lerp(.85, .95, pan)); base(); duo(t, p, m);
    if (w === 'w2') Wd.pen(1440, FLOOR - 345, .42, .1); if (w === 'w3') { const k = (tq * 3) % 1; Wd.pen(1580, FLOOR - 470, .42, .2); stroke([[1580, FLOOR - 540 - 20 * k], [1580, FLOOR - 570 - 20 * k]], 6, { line: '#ffe24a' }); } }
  else if (shot === 'cuP') { const z = lerp(2.0, 2.25, ss(u)); cam(PX - 10, 850, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w1: Wd.quillIns, w2: Wd.feedIns, w3: Wd.ballIns })[w](t, u); return; }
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
  if (name === 'splat') {   // Papy hands him the quill: one flick… SPLATCH, a big blot right on his nose; Papy laughs
    cam(540, 1060, 1.25); world(w, t);
    const fk = seg(tq, t0 + .15, t0 + .35), hit = t >= t0 + .35;
    p.lid = hit ? .7 : .45; p.mouth = hit ? { o: .5 + .3 * Math.abs(Math.sin(tq * 18)), w: 1, sm: .9 } : p.mouth; p.look = [-.9, .3]; p.armB = hit ? { h: [-60, -60], bend: 20 } : undefined;
    m.holdF = (x, y) => Wd.quill(x + 20, y - 30, .5, -1.9 + 1.2 * Math.sin(fk * Math.PI)); m.armF = { h: [80, -140 + 60 * fk], bend: 20 }; m.eyeS = hit ? 1.35 : 1; m.mouth = hit ? { o: .7, w: 1, sm: -.6 } : { o: 0, sm: .6 }; m.noHold = true;
    duo(t, p, m);
    if (hit && t < t1 - .1) word('SPLATCH !', 420, 640, -.06, '#7ac0f0', 76);
    return;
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
// the chase tracker (top right): the five stops of the chase; the pen ahead, Malik behind; a red « RATÉ » stamp each time he misses,
// then « ATTRAPÉ ! » when his hand comes up out of the mountain of pens
const STOPS = [['w1', 'MOYEN ÂGE'], ['w2', '1884'], ['w3', '1938'], ['w4', '1950'], ['home2', 'MAISON']];
const MISS = [['a4', .45], ['b3', .62], ['c3', .72], ['c4', .3]];
function defi(t) {
  const s = shotAt(t); if (t < worldSpan('w1')[0] + .7 || s[2] === 'end' || s[2] === 'ins' || s[3] === 'home2' && s[2] !== 'act') return;
  const wi = STOPS.findIndex(x => x[0] === s[3]), caught = t >= AT('e3', .7), misses = MISS.filter(([id, k]) => t >= AT(id, k)).length;
  reset(); push(); translate(W - 230, 170);
  shape(rr(-200, 0, 400, 150, 24), { fill: '#2a2430', lw: 6, boil: 0 }); text('LA POURSUITE', 0, 28, { font: '800 28px "Baloo 2"', fill: '#ffe24a' });
  stroke([[-160, 80], [160, 80]], 6, { line: '#4a4250', boil: 0 });
  STOPS.forEach(([w], i) => shape(ell(-160 + i * 80, 80, 10, 10, 10), { fill: i <= wi ? '#7affc8' : '#4a4250', lw: 3, boil: 0 }));
  const mx = -160 + Math.max(0, wi) * 80, px = caught ? mx : Math.min(160, mx + 50);
  shape(ell(mx, 80, 18, 18, 12), { fill: '#3157d6', lw: 4, boil: 0 }); text('M', mx, 82, { font: '800 22px "Baloo 2"', fill: '#fff' });
  if (!caught) { push(); translate(px, 80); Wd.pen(0, 0, .2, 0); pop(); }
  text(caught ? 'ATTRAPÉ !' : `RATÉ × ${misses}`, 0, 124, { font: '800 28px "Baloo 2"', fill: caught ? '#7affc8' : misses ? '#ff7a6b' : 'rgba(255,255,255,.5)' });
  pop();
  for (const [id, k] of MISS) { const a = AT(id, k), d = t - a; if (d < 0 || d > .9) continue;
    reset(); push(); translate(540, 1180); scale(back(clamp(d / .2), 2) * (1 - ss(clamp((d - .7) / .2)))); rotate(-.12);
    shape(rr(-230, -80, 460, 160, 20), { fill: 'rgba(255,255,255,.0)', lw: 0, boil: 0 }); stroke(rr(-230, -80, 460, 160, 20), 12, { line: '#e8452f', boil: 0 }); text('RATÉ !', 0, 6, { font: '400 96px Bungee', fill: '#e8452f' }); pop(); }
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
  text('L’HISTOIRE DU STYLO', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(120,80,160,.12)', w2: 'rgba(120,200,140,.08)', w3: 'rgba(255,200,120,.10)', w4: 'rgba(140,200,255,.08)', w5: 'rgba(150,230,210,.06)', w6: 'rgba(255,210,140,.06)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  add('pop', AT('h1', .4), { v: .5 }); add('boing', AT('h1', .62)); add('whoosh', AT('h1', .66));   // the pen falls into the book… and shoots out
  add('click', AT('a3', .05), { v: .4 }); add('pop', AT('a3', .44));   // dip; the blot
  add('whoosh', AT('a4', .1)); add('thud', AT('a4', .5), { v: .6 });   // it flies off the shelf; he lands
  add('pop', AT('b1', .7), { v: .6 }); add('cloth', AT('b3', .25)); add('pop', AT('b3', .6)); add('whoosh', AT('b3', .62), { v: .6 });   // the contract blot; grab; it squirts away
  add('whoosh', AT('b4', .05));
  add('hum', AT('c3', .45), { d: vdur('c3') * .25, v: .4 }); add('slam', AT('c3', .72), { v: .8 });   // the pen rolls; PAF
  add('hum', VO.c4 - .3, { d: vdur('c4') + .6 }); for (let k = 0; k < 3; k++) add('boing', AT('c4', .1 + k * .12), { v: .4 }); add('pop', AT('c4', .52));   // the press; bounce bounce; splotch
  for (let k = 0; k < 6; k++) add('click', VO.e1 + k * .5, { v: .25 });   // the pens clicking on the belt
  for (let k = 0; k < 6; k++) add('cloth', AT('e2', k * .1), { v: .4 }); add('boing', AT('e2', .62), { v: .5 });   // digging; his pen rises
  add('whoosh', AT('e3', .1)); add('thud', AT('e3', .4)); for (let k = 0; k < 5; k++) add('click', AT('e3', .45 + k * .04), { v: .4 }); add('pop', AT('e3', .6));   // the dive
  add('cloth', AT('z1', .5), { v: .4 });   // the dry pen scratching
  { const [a] = B('home2', 'SPLAT'); add('whoosh', a + .2, { v: .5 }); add('pop', a + .35); add('boing', a + .4, { v: .4 }); }
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
