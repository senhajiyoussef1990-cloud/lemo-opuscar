// Le Livre de Papy — « L'histoire de la règle » (formule CLASSEMENT : mesurer comme autrefois, chaque mesure notée) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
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

// —— the state of the story at time t: the ratings; how tall Papy is, in each era's unit ——
const AT = (id, k) => VO[id] + vdur(id) * k;
function state(t) { return { light: 1 }; }
const RATE = [['a4', 'COUDÉE', 3], ['b4', 'AUNE', 1], ['c4', 'MÈTRE', 5], ['e3', 'PLIANT', 4]];
const TALL = [['a1', .8, '3 COUDÉES ½'], ['b1', .8, '6 PIEDS… OU 7 ?'], ['c1', .8, '1,80 M'], ['e1', .8, '1,80 M (PLIÉ : 20 CM)']];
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
// what Malik holds: the big half of his broken ruler (at home)
const heldAt = t => { const s = shotAt(t); if (s[2] === 'end' || s[2] === 'act') return null; if (s[3] === 'home' || s[3] === 'home2') return (x, y) => Wd.ruler(x + 10, y - 20, .55, -1.2, { broken: 1, half: 2 }); return null; };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malikW(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// Malik in each era: measures his stone with his own forearm (too short: a gap in the wall, a cat walks through); stands between two
// cloth merchants (the cloth tears); holds the platinum metre (it slips… caught); at home, measures the table with his forearm
const swing = (sx, sy, x, y) => ({ h: [x - sx, y - sy], bend: 14 });
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), U = Wd.ACT.u;
  if (w === 'w1') {   // three forearms along the stone… then the scribe's rod: too short; a gap; the cat walks through
    cam(1240, 1000, .9); world(w, t, { noWall: 1 });
    papy({ ...p, x: 700, face: 1, look: [.9, .3], lid: .45 });
    const st = Math.min(2, Math.floor(clamp(U / .42) * 3)), meas = U < .42, cmp = clamp((U - .5) / .15), cat = clamp((U - .7) / .3);
    Wd.stone(1030 - 130, FLOOR - 40, 260, 150); Wd.stone(1550 + 130, FLOOR - 40, 260, 150);
    Wd.stone(1230, FLOOR - 40, 400, 150);   // Malik's stone, too short: a gap from 1430 to 1550
    if (cmp > 0) { Wd.cubitRod(1290, FLOOR - 230 - 40 * (1 - cmp), .99 * 1.0, 0); stroke([[1430, FLOOR - 260], [1550, FLOOR - 260]], 6, { line: '#e8452f' }); }
    const hx = meas ? 1060 + st * 130 : 1040, hy = meas ? FLOOR - 200 : FLOOR - 280;
    malikW({ ...m, x: meas ? 940 + st * 130 : 960, face: 1, look: cmp > 0 ? [.9, .1] : [.6, .9], lean: meas ? .18 : 0, eyeS: cmp > .5 ? 1.25 : 1, mouth: cmp > .5 ? { o: .6, w: .9, sm: -.6 } : m.mouth, armF: swing(meas ? 1020 + st * 130 : 1040, FLOOR - 246, hx + 110, hy) });
    if (meas) stroke(arc(1060 + st * 130 + 55, FLOOR - 200, 60, 20, Math.PI, TAU, 10), 4, { line: '#ff7a3c' });
    if (cat > 0) { const cx = lerp(1490, 1490, cat), cy = FLOOR - 40 - 40 * Math.abs(Math.sin(cat * 9)), cf = 1;   // a cat strolls through the gap
      push(); translate(lerp(1290, 1720, cat), cy); scale(cf, 1); shape(ell(0, -40, 70, 36, 18), { fill: '#e8a04a', lw: 5 }); shape(ell(62, -84, 34, 30, 16), { fill: '#e8a04a', lw: 5 });
      shape([[44, -104], [50, -136], [66, -110]], { fill: '#e8a04a', lw: 4 }); shape([[70, -110], [86, -136], [90, -104]], { fill: '#e8a04a', lw: 4 }); fillOnly(ell(72, -88, 5, 6, 8), '#2a2430'); fillOnly(ell(86, -88, 5, 6, 8), '#2a2430');
      stroke(spline([[-66, -50], [-110, -80], [-104, -130]], false), 9, { line: '#e8a04a' }); for (const lx of [-40, -10, 25, 50]) stroke([[lx, -10], [lx + 6 * Math.sin(tq * 14 + lx), 0]], 9, { line: '#e8a04a' }); pop(); }
    if (cmp > .5) word('TROP COURTE !', 1250, 560, -.05, '#ff7a3c', 64);
    return; }
  if (w === 'w2') {   // the two merchants each measure with their own aune… they pull… the cloth tears
    cam(1300, 1000, .85); world(w, t);
    const pull = clamp((U - .45) / .25), rip = clamp((U - .62) / .1);
    papy({ ...p, x: 620, face: 1, look: [.9, .2], lid: .45 });
    const lx = 1000 - 60 * pull, rx = 1700 + 60 * pull;
    figure(lx, FLOOR - 30, .78, t, { era: 'medieval', face: 1, arms: -1.3, skin: '#f2c9a0', mo: pull > 0 ? .5 : 0, sm: pull > 0 ? -.7 : .4, });
    Wd.aune(lx + 27 + 110, FLOOR - 433, .5, -.12 - .1 * pull, '#8a5a34');
    figure(rx, FLOOR - 30, .78, t, { era: 'medieval', top: '#7a2a2a', topS: '#5a1e1e', hatC: '#2f6a8a', face: -1, arms: -1.3, skin: '#c98e6a', mo: pull > 0 ? .5 : 0, sm: pull > 0 ? -.7 : .4, });
    Wd.aune(rx - 27 - 130, FLOOR - 433, .62, .12 + .1 * pull, '#c98e4a');
    Wd.cloth(lx + 120, rx - 120, FLOOR - 500, rip > 0 ? .5 + rip * .5 : 0, t);
    malikW({ ...m, x: 1350, face: pull > 0 ? (Math.sin(tq * 6) > 0 ? 1 : -1) : 1, look: [.3, -.7], eyeS: rip > 0 ? 1.3 : 1, nerv: pull > 0 ? .8 : .3 });
    if (U < .4) word('UNE AUNE !', 1350, 560, -.05, '#fff', 60); if (rip > 0) word('CRRRAC !', 1350, 560, .06, '#ff7a6b', 76);
    return; }
  if (w === 'w3') {   // he holds the platinum bar… it slides out of his hands… he dives: caught
    cam(1500, 1000, .95); world(w, t, { inCase: 0 });
    papy({ ...p, x: 1080, face: 1, look: [.9, .3], lid: U > .4 && U < .75 ? .1 : .45, eyeS: U > .4 && U < .75 ? 1.3 : 1 });
    const sl = clamp((U - .35) / .25), dv = clamp((U - .55) / .15);
    const bx = lerp(1560, 1700, sl), by = lerp(FLOOR - 360, FLOOR - 60, sl * sl);
    malikW({ ...m, x: lerp(1480, 1600, dv), y: FLOOR - 60 * Math.sin(dv * Math.PI), lean: dv * .6, face: 1, look: [.8, .5], eyeS: sl > 0 ? 1.3 : 1, mouth: sl > 0 && dv < 1 ? { o: .9, w: 1, sm: -.6 } : dv >= 1 ? { o: .3, sm: .8 } : m.mouth, armF: dv >= 1 ? swing(1680, FLOOR - 246, 1700, FLOOR - 120) : sl > 0 ? { h: [140, 60], bend: 10 } : { h: [80, -60], bend: 20 }, armB: sl <= 0 ? { h: [90, -60], bend: -20 } : undefined });
    if (sl <= 0) Wd.metreBar(1600, FLOOR - 320, .5, 0); else if (dv < 1) Wd.metreBar(bx, by, .5, sl * .6); else Wd.metreBar(1660, FLOOR - 140, .5, .1);
    if (sl > 0 && dv < 1) word('ELLE GLISSE !', 1500, 560, -.05, '#fff', 64); if (dv >= 1) word('RATTRAPÉE !', 1500, 560, .05, '#7affc8', 66);
    return; }
  if (w === 'home2') {   // he measures the low table with his forearm: one, two…
    cam(560, 1060, 1.3); world(w, t);
    papy({ ...p, x: 840, face: -1, look: [-.9, .4], lid: .5 });
    const st = Math.min(1, Math.floor(clamp(U / .7) * 2));
    malikW({ ...m, x: 340 + st * 110, face: 1, look: [.7, .9], lean: .12, armF: swing(420 + st * 110, FLOOR - 246, 460 + st * 110 + 110, 1180), mouth: { ...m.mouth, sm: .8 } });
    stroke(arc(460 + st * 110 + 55, 1186, 60, 18, Math.PI, TAU, 10), 4, { line: '#ff7a3c' }); text(`${st + 1}`, 460 + st * 110 + 55, 1130, { font: '400 44px Bungee', fill: '#ff7a3c', outlineW: 8 });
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
  if (id === 'h1') { m.nerv = .5; m.mouth.sm = -.5; m.eyeS = 1.1; }
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .4; p.mouth.sm = .6; }
  if (id === 'a4' || id === 'b4' || id === 'e3') { m.mouth.sm = id === 'b4' ? -.5 : .5; m.armB = { h: [-40, -200], bend: -20 }; }
  if (id === 'c4') { m.mouth.sm = .95; m.armB = { h: [-60, -200], bend: -20 }; m.armF = { h: [60, -200], bend: 20 }; m.holdF = (x, y) => Wd.metreBar(x + 60, y - 10, .4, -.2); m.noHold = true; }
  if (id === 'z1') { m.mouth.sm = .6; }
  if (id === 'z2') { p.lid = .5; p.mouth.sm = .6; }
  if (id === 'z4') { p.lid = .5; p.mouth.sm = .6; p.armB = { h: [-40, -250], bend: 30 }; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'show') {   // Malik shows the two halves of his ruler
    cam(500, 1020, 1.35); base();
    duo(t, { ...p, look: [-.9, .3], lid: .45 }, { ...m, look: [.4, -.2], armF: { h: [100, -110], bend: 20 }, armB: { h: [-100, -110], bend: -20 }, holdF: (x, y) => Wd.ruler(x + 30, y - 10, .7, -.4, { broken: 1, half: 2 }), holdB: null, noHold: true });
    { const [x, y] = [MX - 110, FLOOR - 356]; Wd.ruler(x - 10, y, .7, .5, { broken: 1, half: 1 }); }
    if (u > .3 && u < .9) word('CRAC !', 480, 640, -.05, '#ff7a6b', 70);
    return; }
  if (shot === 'hands') {   // close on the hands: the folding rule opens out… and snaps shut on his fingers
    reset(); Wd.foldHands(t, u);
    const op = u < .45 ? ss(clamp(u / .4)) : 1 - ss(clamp((u - .5) / .08)), ex = 180 + 790 * op * .98, ey = 800 - 30 * op;
    shape(noodle([-200, 1400], [150, 860], 0, 130, 110), { fill: PAL.hood, lw: 8 }); hand(170, 820, -.3, 60, PAL.skinM, { fist: true });
    shape(noodle([ex + 300, 1600], [ex + 30, ey + 70], 0, 130, 110), { fill: PAL.hood, lw: 8 }); hand(ex + 10, ey + 30, -2.2, 60, PAL.skinM, { fist: true });
    if (u > .5 && u < .95) { word('AÏE !', 540, 560, -.06, '#ff7a6b', 100); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + tq * 2; stroke([[ex + Math.cos(a) * 110, ey + Math.sin(a) * 110], [ex + Math.cos(a) * 150, ey + Math.sin(a) * 150]], 8, { line: '#ffe24a' }); } }
    return; }
  if (shot === 'cuW') { cam(Wd.WX + 20, 880, 1.9); base(); duo(t, { ...p, look: [.9, -.2] }, { ...m, look: [.9, -.6] }); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)), rv = w === 'w3' || w === 'w4'; cam(rv ? lerp(600, 1300, pan) : lerp(1150, 600, pan), 1030, rv ? .85 : lerp(.85, .95, pan)); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(2.0, 2.25, ss(u)); cam(PX - 10, 850, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w1: Wd.cubitIns, w3: Wd.earthIns, home2: Wd.brokenIns })[w](t, u); return; }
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
// the ranking: a board at the top right fills up, one row per way of measuring; each rating pops as a sticker, then flies to the board.
// At home, the metre wins. Top left: « PAPY MESURE… » in each era's unit.
const stars = (n, x, y, sz = 26, max = 5) => { for (let k = 0; k < max; k++) text('★', x + (k - (max - 1) / 2) * sz * 1.05, y, { font: `400 ${sz}px "Baloo 2"`, fill: k < n ? '#ffe24a' : 'rgba(255,255,255,.25)', outlineW: 0 }); };
function defi(t) {
  const s = shotAt(t); if (t < worldSpan('w1')[0] + .7 || s[2] === 'end' || s[2] === 'hands' || s[2] === 'ins') return;
  const at = id => VO[id] + vdur(id) * .8, rows = RATE.filter(([id]) => t >= at(id)), win = t >= AT('z1', .45);
  reset(); push(); translate(W - 200, 160);
  const h = 60 + Math.max(1, rows.length) * 48;
  shape(rr(-170, 0, 340, h, 24), { fill: '#2a2430', lw: 6, boil: 0 }); text('CLASSEMENT', 0, 30, { font: '800 30px "Baloo 2"', fill: '#ffe24a' });
  rows.forEach(([id, name, n], i) => { const y = 82 + i * 48;
    if (name === 'MÈTRE' && win) shape(rr(-160, y - 22, 320, 44, 12), { fill: '#7a5a1a', lw: 0, stroke: false, boil: 0 });
    text(name, -84, y + 2, { font: '800 25px "Baloo 2"', fill: '#fff' }); stars(n, 74, y, 24); });
  pop();
  const T_ = TALL.filter(([id, k]) => t >= AT(id, k)).slice(-1)[0];
  if (T_ && s[3] !== 'home2') { const d = t - AT(T_[0], T_[1]); reset(); push(); translate(200, 210); scale(d < .3 ? back(clamp(d / .3), 1.8) : 1); rotate(-.03);
    shape(rr(-170, -56, 340, 112, 20), { fill: '#fff6dc', lw: 6, boil: 0 }); text('PAPY MESURE :', 0, -24, { font: '800 24px "Baloo 2"', fill: '#7a2a2a' }); text(T_[2], 0, 18, { font: `400 ${T_[2].length > 14 ? 22 : 30}px Bungee`, fill: '#2a2430' }); pop(); }
  for (const [id, name, n] of RATE) {   // the sticker, during the rating line
    const a = VO[id] + vdur(id) * .2, b = at(id), k = t - a; if (k < 0 || t > b + .4) continue;
    const pin = back(clamp(k / .25), 1.8), fly = ss(clamp((t - b) / .4));
    reset(); push(); translate(lerp(540, W - 200, fly), lerp(1180, 200, fly)); scale(pin * lerp(1, .3, fly)); rotate(-.04);
    shape(rr(-300, -66, 600, 132, 30), { fill: '#fff6dc', lw: 7, boil: 0 }); text(name, 0, -24, { font: '400 40px Bungee', fill: '#7a2a2a' }); stars(n, 0, 28, 46);
    pop();
  }
  if (win && t < VO.z1 + vdur('z1') + .5) { reset(); push(); translate(540, 1180); scale(back(clamp((t - AT('z1', .45)) / .25), 1.8)); rotate(.04);
    shape(rr(-320, -90, 640, 180, 30), { fill: '#7a2a2a', lw: 7, boil: 0 }); text('GAGNANT : LE MÈTRE', 0, -26, { font: '400 44px Bungee', fill: '#ffe24a' }); stars(5, 0, 40, 46); pop(); }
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
  text('L’HISTOIRE DE LA RÈGLE', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(255,220,150,.08)', w2: 'rgba(255,190,120,.08)', w3: 'rgba(180,200,230,.08)', w4: 'rgba(200,170,120,.08)', w5: 'rgba(150,230,210,.06)', w6: 'rgba(255,210,140,.06)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  for (let k = 0; k < 3; k++) add('thud', AT('a3', .05 + k * .13), { v: .3 }); add('cloth', AT('a3', .5)); add('boing', AT('a3', .6), { v: .4 }); add('pop', AT('a3', .8), { v: .4 });   // three forearms; the rod; the cat
  add('cloth', AT('b2', .1)); for (let k = 0; k < 4; k++) add('cloth', AT('b2', .45 + k * .04), { v: .5 }); add('slam', AT('b2', .63), { v: .6 }); add('suck', AT('b2', .64), { v: .4 });   // the pull; CRRRAC
  add('whoosh', AT('c2', .1), { v: .3 }); add('cloth', AT('c3', .2)); add('whoosh', AT('c3', .4), { v: .5 }); add('thud', AT('c3', .68)); add('boing', AT('c3', .72), { v: .4 });   // the slide; the dive
  add('cloth', VO.e2); for (let k = 0; k < 5; k++) add('click', AT('e2', .05 + k * .07), { v: .5 }); add('slam', AT('e2', .52), { v: .7 });   // unfolding, click click; SNAP
  for (let k = 0; k < 2; k++) add('thud', AT('z3', .1 + k * .35), { v: .3 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
