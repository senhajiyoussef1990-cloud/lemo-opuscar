// Le Livre de Papy — « L'histoire du grille-pain » (formule DÉFI : Papy parie que Malik ne saura pas griller une tartine à l'ancienne) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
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

// —— the state of the story at time t: the challenge score; and Papy's jam tartine, which always lands jam side down ——
const AT = (id, k) => VO[id] + vdur(id) * k;
const LA = (id, t) => clamp((t - VO[id]) / vdur(id));
function state(t) { return { light: 1 }; }
const WITS = { 'LA CUISINIÈRE': ['a2', 'LA CUISINIÈRE', 'UN CHÂTEAU · MOYEN ÂGE'], 'CHARLES STRITE': ['c2', 'CHARLES STRITE', 'MÉCANICIEN · 1919'], 'LE BOULANGER': ['e2', 'LE BOULANGER', 'ÉTATS-UNIS · 1928'] };
// the challenge: [line, at, era, result]
const SCORE = [['a3', .75, 'LA CHEMINÉE', 0], ['b2', .8, 'LE GRILLE-PAIN 1909', 1], ['c3', .7, 'LE RESSORT', 0], ['e3', .75, 'LE PAIN TRANCHÉ', 1]];
// where Papy's tartine landed: [line, at, place]
const JAMS = [['a4', .55, 'PAR TERRE'], ['b3', .5, 'SUR SA CHAUSSURE'], ['c4', .02, 'SUR SA TÊTE'], ['e4', .6, 'DANS LE CHAPEAU'], ['z4', .1, 'DANS LA MAIN DE MALIK']];
const papyHat = t => null;
const malikW = P => malik(P);
const tart = (c = 1, a = 0) => (x, y) => Wd.toast(x + 10, y - 30, .7, a, { c, jam: 1 });
// a slice in flight: from A to B with a hop of height h, spinning n half-turns
const fly = (t, t0, t1, A, B, h, n, o = {}) => { const k = clamp((t - t0) / (t1 - t0)); if (t < t0) return false; const x = lerp(A[0], B[0], k), y = lerp(A[1], B[1], k) - Math.sin(Math.PI * k) * h; Wd.toast(x, y, 1, n * Math.PI * k, o); return k >= 1; };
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
// what Malik holds: nothing
const heldAt = t => null;
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malikW(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// Malik in each era: the challenge; Papy and his tartine
const word2 = (str, x, y, a, c, sz, t, t0) => { const d = t - t0; if (d < 0) return; push(); translate(x, y); scale(back(clamp(d / .25), 2.4)); word(str, 0, 0, a, c, sz); pop(); };
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), la = LA(id, t);
  if (w === 'home') {   // h1: Malik pushes the lever down: CLAC — it jumps back up, nothing happens
    const ph = (t - VO.h1) % 1.2; Wd.ACT.down = ph < .5 ? 1 : 0;
    cam(560, 1050, 1.15); world(w, t);
    papy({ ...p, x: 880, face: -1, look: [-.8, .3], lid: .4, holdF: tart(1) , armF: { h: [-40, 60], bend: 20 } });
    malikW({ ...m, x: 400, face: 1, look: [.7, .6], eyeS: 1.15, nerv: .8, lean: .12, armF: { h: [150, ph < .5 ? 0 : -40], bend: 10, fist: true }, mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: -.6 }, noHold: true });
    if (ph > .5 && ph < .8) word('CLAC !', 560, 760, -.05, '#fff', 60);
    word('RIEN !', 640, 640, .05, '#ff7a6b', 72);
    return; }
  if (w === 'w1') {   // a3: the fork in the fire — the slice goes golden… then black — a4: Papy's tartine falls jam side down
    Wd.ACT.big = id === 'a3' && la > .55 ? 1 : 0;
    cam(1150, 1030, 1.0); world(w, t);
    if (id === 'a3') {
      papy({ ...p, x: 820, face: 1, look: [.9, .2], lid: .4, holdF: tart(1), armF: { h: [-30, 60], bend: 20 }, mouth: { ...p.mouth, sm: la > .6 ? 1 : .4 } });
      malikW({ ...m, x: 1060, face: 1, look: [.9, .4], armF: { h: [130, -40], bend: 10, fist: true }, mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: la > .6 ? -.7 : .6 }, eyeS: la > .6 ? 1.3 : 1, noHold: true });
      const c = lerp(0, 2, ss(seg(la, .15, .7)));
      Wd.fork(1180, FLOOR - 480, 1350, FLOOR - 300); Wd.toast(1370, FLOOR - 300, .8, .3, { c, smoke: c > 1.3 ? 1 : 0, t });
      if (la > .65) word2('BRÛLÉE !', 1200, 640, -.05, '#ff7a6b', 84, t, AT('a3', .65));
      return; }
    const tf = AT('a4', .45), fell = t >= tf;
    papy({ ...p, x: 820, face: 1, look: fell ? [.3, .9] : [.9, .2], lid: fell ? .5 : .4, holdF: fell ? null : tart(1), armF: { h: [60, fell ? 0 : 60], bend: 20 }, mouth: { ...p.mouth, sm: fell ? -.5 : .5 } });
    malikW({ ...m, x: 1060, face: -1, look: [-.8, .6], holdF: (x, y) => Wd.toast(x, y - 30, .7, 0, { c: 2 }), armF: { h: [-40, 40], bend: 20 }, noHold: true });
    if (fell && !fly(t, tf, tf + .45, [920, FLOOR - 420], [930, FLOOR - 50], 60, 1, { c: 1, jam: 1 })) {} else if (fell) Wd.splat(930, FLOOR - 45, 1);
    if (fell) word2('SPLATCH !', 1000, 640, .05, '#d6283a', 80, t, tf + .45);
    return; }
  if (w === 'w2') {   // b2: the wire toaster: one side, flip, the other side: golden — b3: the tartine lands on Papy's shoe
    cam(1150, 1030, 1.0); world(w, t);
    if (id === 'b2') {
      const tf = AT('b2', .5), fl = ss(clamp((t - tf) / .3)), c = t < tf ? lerp(0, .9, ss(seg(la, 0, .45))) : lerp(.5, 1, ss(seg(la, .6, .9)));
      papy({ ...p, x: 820, face: 1, look: [.9, .3], lid: .4, holdF: tart(1), armF: { h: [-30, 60], bend: 20 } });
      malikW({ ...m, x: 1120, face: 1, look: [.9, .5], armF: { h: [150, -120 + 60 * (1 - Math.abs(fl - .5) * 2)], bend: 10 }, mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: .8 }, noHold: true });
      push(); translate(1440, FLOOR - 330 - 80 * Math.sin(Math.PI * fl)); scale(1 - 2 * fl, 1); Wd.toast(0, 0, .9, .15, { c }); pop();
      if (la > .82) word2('DORÉE !', 1220, 640, -.05, '#7affc8', 84, t, AT('b2', .82));
      return; }
    const tf = AT('b3', .3), fell = t >= tf;
    papy({ ...p, x: 860, face: 1, look: fell ? [.4, 1] : [.9, .2], lid: fell ? .5 : .4, holdF: fell ? null : tart(1), armF: { h: [60, fell ? 0 : 60], bend: 20 }, mouth: { ...p.mouth, sm: fell ? -.5 : .4 } });
    malikW({ ...m, x: 1120, face: -1, look: [-.8, .7], holdF: (x, y) => Wd.toast(x, y - 30, .7, 0, { c: 1 }), armF: { h: [-40, 40], bend: 20 }, noHold: true });
    if (fell && fly(t, tf, tf + .4, [960, FLOOR - 420], [910, FLOOR - 30], 40, 1, { c: 1, jam: 1 })) Wd.splat(910, FLOOR - 25, .8);
    if (fell) word2('SPLOTCH !', 1100, 640, .05, '#d6283a', 80, t, tf + .4);
    return; }
  if (w === 'w3') {   // c3: the slice pops — Malik jumps and misses — it lands on Papy's head; c4: it stays there
    const tp = AT('c3', .3), tl = AT('c3', .85);
    Wd.ACT.down = id === 'c3' && t < tp ? 1 : 0; Wd.ACT.glow = Wd.ACT.down * .8;
    cam(1150, 1030, 1.0); world(w, t);
    const onHead = id === 'c4' || t >= tl, jmp = id === 'c3' ? Math.max(0, Math.sin(Math.PI * clamp((t - tp - .1) / .5))) : 0;
    papy({ ...p, x: 860, face: 1, look: onHead ? [0, -1] : [.9, -.4], lid: onHead ? .5 : .3, eyeS: onHead ? 1.1 : 1, mouth: onHead && id === 'c3' ? { o: .4, w: .8, sm: -.4 } : p.mouth });
    malikW({ ...m, x: 1120, y: FLOOR - 90 * jmp, face: -1, look: [-.4, -.9], armF: { h: [-60, -260], bend: 20 }, armB: { h: [-30, -250], bend: -20 }, mouth: id === 'c4' ? { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: 1 } : { o: .5, w: 1, sm: -.3 }, noHold: true });
    if (id === 'c3' && t >= tp && t < tl) fly(t, tp, tl, [1320, FLOOR - 440], [880, 600], 220, 3, { c: 1 });
    if (onHead) { Wd.toast(880, 600, 1, Math.PI + .1, { c: 1, jam: 1 }); for (let k = 0; k < 3; k++) fillOnly(ell(850 + k * 30, 640 + 10 * Math.sin(t * 2 + k) + (k % 2) * 16, 8, 16, 6), '#d6283a', { boil: .2 }); }
    if (id === 'c3' && t > tp + .3) word2('RATÉ !', 1250, 600, .05, '#ff7a6b', 84, t, tp + .3);
    if (id === 'c4') word2('SUR LA TÊTE !', 1100, 640, -.04, '#d6283a', 72, t, AT('c4', .5));
    return; }
  if (w === 'w4') {   // e3: sliced bread, the toaster pops, Malik catches it — e4: Papy's tartine flies into the baker's hat
    const e3 = id === 'e3', tp = AT('e3', .45), tc = AT('e3', .7);
    Wd.ACT.down = e3 && t < tp ? 1 : 0; Wd.ACT.glow = Wd.ACT.down * .8;
    cam(e3 ? 1180 : 1260, 1030, 1.0); world(w, t);
    if (e3) {
      const caught = t >= tc;
      papy({ ...p, x: 900, face: 1, look: [.9, -.3], lid: .4, holdF: tart(1), armF: { h: [-30, 60], bend: 20 } });
      malikW({ ...m, x: 1280, face: 1, look: [.6, -.8], armF: { h: [80, caught ? -160 : -230], bend: 20 }, holdF: caught ? (x, y) => Wd.toast(x, y - 30, .8, 0, { c: 1 }) : undefined, mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: 1 }, noHold: true });
      if (t >= tp && !caught) fly(t, tp, tc, [1490, FLOOR - 360], [1400, FLOOR - 700], 300, 2, { c: 1 });
      if (caught) word2('PARFAITE !', 1250, 600, -.05, '#7affc8', 84, t, tc);
      return; }
    const tf = AT('e4', .3), tl = AT('e4', .6), land = [Wd.WIT_X - 10, 690];
    papy({ ...p, x: 990, face: 1, look: t >= tf ? [.9, -.5] : [.6, .4], lid: .3, eyeS: t >= tf ? 1.25 : 1, holdF: t < tf ? tart(1) : null, armF: t < tf ? { h: [60, 40], bend: 20 } : { h: [160, -160], bend: 10 } });
    malikW({ ...m, x: 1240, face: -1, look: [.8, -.6], holdF: (x, y) => Wd.toast(x, y - 30, .7, 0, { c: 1 }), armF: { h: [-40, 40], bend: 20 }, noHold: true });
    if (t >= tf && t < tl) fly(t, tf, tl, [1080, FLOOR - 440], land, 300, 3, { c: 1, jam: 1 });
    if (t >= tl) { Wd.toast(land[0], land[1], 1, .4, { c: 1, jam: 1 }); word2('DANS LE CHAPEAU !', 1300, 600, .04, '#d6283a', 64, t, tl); }
    return; }
  if (w === 'home2') {   // z3: the last tartine slips… Malik dives and catches it
    const tf = AT('z3', .5), tc = AT('z3', .95), dive = ss(clamp((t - tf) / (tc - tf)));
    cam(600, 1050, 1.15); world(w, t);
    papy({ ...p, x: 880, face: -1, look: t >= tf ? [-.6, .9] : [-.8, .3], lid: .3, eyeS: t >= tf ? 1.25 : 1, holdF: t < tf ? tart(1) : null, armF: { h: [-60, t < tf ? 40 : -40], bend: 20 }, mouth: t >= tf ? { o: .6, w: .8, sm: -.4 } : p.mouth });
    malikW({ ...m, x: lerp(440, 700, dive), y: FLOOR - 30 * Math.sin(Math.PI * dive), face: 1, lean: .35 * dive, look: [.6, .6], eyeS: 1.2, armF: { h: [lerp(60, 200, dive), lerp(40, 60, dive)], bend: 10 }, holdF: t >= tc ? (x, y) => Wd.toast(x, y - 10, .8, Math.PI, { c: 1, jam: 1 }) : undefined, noHold: true });
    if (t >= tf && t < tc) fly(t, tf, tc, [800, FLOOR - 420], [860, FLOOR - 200], 40, 1, { c: 1, jam: 1 });
    if (t >= tc) word2('ATTRAPÉE !', 600, 640, -.05, '#7affc8', 80, t, tc);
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
  Wd.ACT.wmo = Math.max(...Object.keys(WITS).map(k => talk(k, t).o)); Wd.ACT.wa = -.6; Wd.ACT.mad = 0; Wd.ACT.down = 0; Wd.ACT.glow = 0; Wd.ACT.big = 0;
  if (id === 'c2') Wd.ACT.wa = -1.4;
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .4; p.mouth.sm = .5; }
  if (id === 'z2') { m.holdF = (x, y) => Wd.toast(x, y - 20, .5, .4, { c: 2 }); m.armF = { h: [60, -90], bend: 20 }; m.mouth.sm = .8; }
  if (id === 'z4') { m.holdF = (x, y) => Wd.toast(x, y - 10, .8, Math.PI, { c: 1, jam: 1 }); m.armF = { h: [80, -60], bend: 20 }; m.mouth.sm = 1; m.eyeS = 1.1; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'wit') {   // the witness, close
    cam(Wd.WIT_X - 20, 900, 1.6); base(); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)), rv = w === 'w1' || w === 'w4'; cam(rv ? lerp(700, 1400, pan) : lerp(1400, 700, pan), 1030, .85); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(1.7, 1.9, ss(u)); cam(PX - 10, 820, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w2: Wd.wireIns, home2: Wd.todayIns })[w](t, u); return; }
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
// the witnesses: a name card when one first speaks. Top left: « LE DÉFI DE PAPY », the score, era by era.
// Top right: « CÔTÉ CONFITURE », where Papy's tartine has landed.
function defi(t) {
  const s = shotAt(t); if (s[2] === 'end') return;
  for (const [who, [id, name, role]] of Object.entries(WITS)) { const d = t - VO[id]; if (d < 0 || d > 2.8) continue;
    const k = ss(clamp(d / .3)) * (1 - ss(clamp((d - 2.5) / .3)));
    reset(); push(); translate(lerp(-420, 330, k), 1060); rotate(-.03);
    shape(rr(-300, -64, 600, 128, 24), { fill: WHO_COL[who], lw: 7, boil: 0 }); text(name, 0, -18, { font: `400 ${name.length > 16 ? 34 : 42}px Bungee`, fill: '#fff' }); text(role, 0, 30, { font: '800 24px "Baloo 2"', fill: '#fff6dc' }); pop(); }
  if (t < worldSpan('w1')[0] + .7 || s[2] === 'ins' || s[2] === 'hook') return;
  const sc = SCORE.filter(([id, k]) => t >= AT(id, k)), pts = sc.filter(x => x[3]).length;
  { reset(); push(); translate(190, 160); rotate(-.03); const hh = 100 + sc.length * 36;
    shape(rr(-170, 0, 340, hh, 20), { fill: '#fff6dc', lw: 6, boil: 0 }); text('LE DÉFI DE PAPY', 0, 28, { font: '800 24px "Baloo 2"', fill: '#7a2a2a' });
    text(sc.length ? `SCORE : ${pts}/${sc.length}` : 'SCORE : 0', 0, 66, { font: '400 28px Bungee', fill: '#2a2430' });
    sc.forEach(([id, k, name, ok], i) => { const y = 104 + i * 36, pk = back(clamp((t - AT(id, k)) / .25), 2.4); text(name, -26, y, { font: `400 ${name.length > 14 ? 16 : 19}px Bungee`, fill: '#2a2430' });
      push(); translate(140, y); scale(pk); text(ok ? '✓' : '✗', 0, 0, { font: '400 30px Bungee', fill: ok ? '#2f9a6a' : '#e8452f' }); pop(); });
    pop(); }
  const js = JAMS.filter(([id, k]) => t >= AT(id, k));
  if (js.length) { reset(); push(); translate(W - 195, 160); const hh = 60 + js.length * 36;
    shape(rr(-175, 0, 350, hh, 22), { fill: '#7a1e2a', lw: 6, boil: 0 }); text('CÔTÉ CONFITURE :', 0, 30, { font: '800 24px "Baloo 2"', fill: '#ffd0d6' });
    js.forEach(([id, k, name], i) => { const y = 68 + i * 36, last = id === 'z4'; text(name, 0, y, { font: `400 ${name.length > 18 ? 15 : 19}px Bungee`, fill: last ? '#7affc8' : '#fff' }); });
    pop(); }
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
const WHO_COL = { PAPY: '#7a4a2c', MALIK: '#3157d6', 'LA CUISINIÈRE': '#7a4a24', 'CHARLES STRITE': '#4a5a6a', 'LE BOULANGER': '#a8703a' };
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
  text('L’HISTOIRE DU GRILLE-PAIN', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(255,180,120,.06)', w2: 'rgba(255,220,180,.05)', w3: 'rgba(200,240,220,.05)', w4: 'rgba(255,220,160,.06)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  for (const [id, k, , ok] of SCORE) add(ok ? 'boing' : 'thud', AT(id, k), { v: ok ? .4 : .6 });
  add('page', AT('a4', .45), { v: .4 }); add('thud', AT('a4', .55), { v: .7 }); add('thud', AT('b3', .5), { v: .6 });
  add('click', VO.c3, { v: .6 }); add('boing', AT('c3', .3), { v: .7 }); add('thud', AT('c3', .85), { v: .6 });
  add('click', VO.e3, { v: .6 }); add('boing', AT('e3', .45), { v: .7 }); add('whoosh', AT('e4', .3), { v: .4 }); add('thud', AT('e4', .6), { v: .4 });
  for (let k = 0; k < 3; k++) add('click', VO.h1 + .1 + k * 1.2, { v: .5 });
  add('page', AT('z3', .5), { v: .4 }); add('whoosh', AT('z3', .6), { v: .4 }); add('pop', AT('z3', .95), { v: .6 });
  add('hum', VO.b1, { v: .2, d: 2.5 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
