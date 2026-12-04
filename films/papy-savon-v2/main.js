// Le Livre de Papy — « L'histoire du savon » (formule COURSE-POURSUITE : le savon s'échappe à travers les époques) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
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

// —— the state of the story at time t: the size of the soap (it shrinks era by era) and who slipped on it ——
const AT = (id, k) => VO[id] + vdur(id) * k;
const LA = (id, t) => clamp((t - VO[id]) / vdur(id));
function state(t) { return { light: 1 }; }
const WITS = { GAULOIS: ['b2', 'UN GAULOIS', 'LA GAULE · IL Y A 2 000 ANS'], SAVONNIER: ['e2', 'LE SAVONNIER', 'MARSEILLE · 1688'] };
const SIZE = { home: 1, w1: .85, w2: .72, w3: .6, w4: .46, home2: .34 };
const SLIPS = [['a3', .15, 'PAPY'], ['b2', .3, 'LE GAULOIS'], ['c3', .05, 'LA TOUR DE SAVONS'], ['z4', .35, 'LE SAVON… ENCORE !']];
const papyHat = t => null;
const box_ = (x, y, w, h) => shape(rr(x - w / 2, y, w, h, 8), { fill: '#8a6a44', lw: 6 });
const malikW = P => malik(P);
const tilted = (x, y, a, fn) => { push(); translate(x, y); rotate(a); translate(-x, -y); fn(); pop(); };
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
// what Malik holds: the soap, once the soap-maker has given it back (now tiny)
const heldAt = t => { const s = shotAt(t); if (s[2] === 'end' || s[2] === 'act') return null; if ((s[3] === 'w4' && t >= VO.e3) || (s[3] === 'home2' && t < AT('z4', .3))) return (x, y) => Wd.soap(x + 10, y - 10, SIZE[s[3]] * .5, -.2, { t }); return null; };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malikW(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// the chase: the soap squirts out of Malik's hands; slips away by the cauldron and Papy goes flying; the Gaul goes flying; the
// tower of soaps tilts, then crashes; at home, washing with a tiny bit — and it squirts away again
const swing = (sx, sy, x, y) => ({ h: [x - sx, y - sy], bend: 14 });
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), la = LA(id, t), S_ = SIZE[w] * .6;
  const runM = (o) => ({ legs: legsWalk(tq, true, 26), lean: .2, armF: { h: [90, -40], bend: 20 }, armB: { h: [-90, -20], bend: -20 }, ...o });
  if (w === 'home') {   // h1: the soap squirts out of his hands — up, and away
    cam(540, 1020, 1.1); world(w, t);
    const k = clamp((la - .55) / .35);
    papy({ ...p, x: 760, face: -1, look: k > 0 ? [-.4, -1] : [-.9, .2], eyeS: k > 0 ? 1.2 : 1 });
    malikW({ ...m, x: 380, face: 1, look: k > 0 ? [.5, -1] : [.3, .6], eyeS: k > 0 ? 1.3 : 1, mouth: k > 0 ? { o: .7, w: 1, sm: -.6 } : m.mouth, armF: k > 0 ? { h: [80, -200], bend: 20 } : { h: [70, 30], bend: 20 }, holdF: k > 0 ? null : (x, y) => Wd.soap(x + 10, y - 10, S_, -.2, { t }), noHold: true });
    if (k > 0) Wd.soap(lerp(470, 980, k), lerp(1100, 300, k) - Math.sin(k * Math.PI) * 200, S_, k * 12, { t, bubbles: 1 });
    if (k > 0) word('IL GLISSE !', 540, 560, -.05, '#f7a8c0', 84);
    return; }
  if (w === 'w1' && id === 'a2') {   // he reaches for it by the cauldron… it squirts off
    cam(1300, 1000, .9); world(w, t);
    const wk = ss(clamp(la / .5)), sq = clamp((la - .8) / .2);
    papy({ ...p, x: 820, face: 1, look: [.9, .3], lid: .3 });
    malikW({ ...m, x: lerp(950, 1330, wk), face: 1, look: [.7, .9], legs: wk > 0 && wk < 1 ? legsWalk(tq, true, 20) : undefined, armF: { h: [110, 110], bend: 20 }, noHold: true });
    Wd.soap(lerp(1500, 1650, sq), FLOOR - 70, S_, sq * 3, { t, bubbles: sq > 0 });
    return; }
  if (w === 'w1') {   // a3: Papy treads on it: feet up, flat on his back; the soap shoots off; Malik runs
    cam(1450, 1000, .9); world(w, t);
    const sl = ss(clamp((la - .1) / .15)), sh = clamp((la - .2) / .4), rn = ss(clamp((la - .5) / .5));
    tilted(1500, FLOOR, -sl * 1.3, () => papy({ ...p, x: 1500, face: 1, look: [.2, -1], lid: 0, eyeS: 1.3, mouth: { o: .3 + .5 * talk('PAPY', t).o, w: 1, sm: -.6 }, armF: { h: [90, -220], bend: 20 }, armB: { h: [-90, -220], bend: -20 } }));
    malikW({ ...m, ...(rn > 0 ? runM({}) : {}), x: lerp(1150, 2000, rn), face: 1, look: [.9, -.2], eyeS: 1.2, noHold: true });
    if (sh > 0) Wd.soap(lerp(1560, 2700, sh), FLOOR - 70, S_, sh * 9, { t, bubbles: 1 });
    if (sl > .5) word('GLISSADE !', 1450, 560, -.06, '#f7a8c0', 84);
    return; }
  if (w === 'w2' && id === 'b2') {   // the soap slides to the Gaul's feet: up he goes
    cam(1450, 1000, .85); world(w, t);
    const sk = ss(clamp(la / .3)), rn = ss(clamp(la / .6));
    papy({ ...p, ...runM({}), x: lerp(700, 1050, rn), face: 1, armF: { h: [80, -60], bend: 20 }, armB: undefined, look: [.9, -.1] });
    malikW({ ...m, ...runM({}), x: lerp(950, 1300, rn), face: 1, look: [.9, -.1], noHold: true });
    if (la < .4) Wd.soap(lerp(1100, WIT_X_ - 20, sk), FLOOR - 70, S_, sk * 6, { t, bubbles: 1 }); else Wd.soap(lerp(WIT_X_ - 20, 2700, clamp((la - .4) / .4)), FLOOR - 70, S_, la * 20, { t, bubbles: 1 });
    if (la > .35) word('PAR TOUTATIS !', 1450, 560, .05, '#7affc8', 66);
    return; }
  if (w === 'w2') {   // b3: Malik runs past the Gaul on his back, waving sorry
    cam(lerp(1350, 1750, u), 1000, .85); world(w, t);
    const rn = ss(clamp(la / .9));
    papy({ ...p, ...runM({}), x: lerp(1000, 1500, rn), face: 1, armB: undefined, look: [.9, -.1] });
    malikW({ ...m, ...runM({ armB: { h: [-60, -200], bend: -20 } }), x: lerp(1300, 2200, rn), face: 1, look: [-.6, -.2], noHold: true });
    return; }
  if (w === 'w3' && id === 'c2') {   // the soap on top of the drying tower; the tower leans…
    cam(1250, 1000, .85); world(w, t);
    const tl = Wd.ACT.tower, top = 9 * 74 + 20;
    Wd.soap(1350 + Math.sin(tl) * top, FLOOR - 40 - top * Math.cos(tl) - 40, S_, tl, { t });
    papy({ ...p, x: 760, face: 1, look: [.6, -.9], lid: .2, eyeS: 1.15 });
    malikW({ ...m, x: 1020, face: 1, look: [.6, -.9], eyeS: 1.2, mouth: { o: .5 * talk('MALIK', t).o + .2, w: 1, sm: -.4 }, armF: { h: [90, -200], bend: 20 }, noHold: true });
    if (la > .6) word('ELLE PENCHE…', 1250, 520, Math.sin(t * 3) * .1, '#ffcf3a', 66);
    return; }
  if (w === 'w3') {   // c3: BADABOUM — the tower collapses; the soap shoots off the top and away
    const f = Wd.ACT.fall, shk = Math.max(0, 1 - la * 4) * 14;
    cam(1300, 1000, .85, shk, t); world(w, t);
    const sh = clamp((la - .1) / .5);
    papy({ ...p, x: 760, face: 1, look: [.9, -.3], lid: 0, eyeS: 1.3, mouth: { o: .3 + .5 * talk('PAPY', t).o, w: 1, sm: -.6 }, armF: { h: [60, -220], bend: 20 }, armB: { h: [-60, -220], bend: -20 } });
    malikW({ ...m, x: 1020, face: 1, look: [.9, -.6], eyeS: 1.3, nerv: 1, mouth: { o: .7, w: 1, sm: -.4 }, armF: { h: [100, -160], bend: 20 }, armB: { h: [-100, -160], bend: -20 }, noHold: true });
    if (sh > 0) Wd.soap(lerp(1500, 2700, sh), lerp(500, FLOOR - 70, Math.min(1, sh * 2.2)), S_, sh * 12, { t, bubbles: 1 });
    if (f > .2) word('BADABOUM !', 1300, 520, -.06, '#ff7a6b', 92);
    return; }
  if (w === 'home2' && id === 'z2') {   // washing his hands with the tiny bit: bubbles everywhere
    cam(500, 1040, 1.25); world(w, t);
    const rub = Math.sin(tq * 14) * 20;
    papy({ ...p, x: 760, face: -1, look: [-.9, .3], lid: .4, mouth: { ...p.mouth, sm: .6 } });
    malikW({ ...m, x: 380, face: 1, look: [.3, .7], mouth: { ...m.mouth, sm: .8 }, armF: { h: [90 + rub, 20], bend: 20 }, armB: { h: [60 - rub, 30], bend: -20 }, holdF: (x, y) => Wd.soap(x + 10, y - 10, S_ * .8, -.2, { t }), noHold: true });
    Wd.bubbleCloud(480, FLOOR - 230, 1 + .2 * Math.sin(t * 3), t);
    return; }
  if (w === 'home2') {   // z4: squirt — off it goes, again
    cam(540, 1020, 1.1); world(w, t);
    const k = clamp((la - .3) / .5);
    papy({ ...p, x: 760, face: -1, look: k > 0 ? [-.2, -1] : [-.9, .2], lid: k > 0 ? 0 : .4, eyeS: k > 0 ? 1.25 : 1, mouth: k > 0 ? { o: .5, w: 1, sm: -.5 } : p.mouth });
    malikW({ ...m, x: 380, face: 1, look: k > 0 ? [.4, -1] : [.3, .6], eyeS: k > 0 ? 1.3 : 1, mouth: { o: .4 + .5 * talk('MALIK', t).o, w: 1, sm: -.5 }, armF: { h: [80, -200], bend: 20 }, holdF: k > 0 ? null : (x, y) => Wd.soap(x + 10, y - 10, S_, -.2, { t }), noHold: true });
    if (k > 0) Wd.soap(lerp(470, 1300, k), lerp(1100, 260, k) - Math.sin(k * Math.PI) * 220, S_, k * 14, { t, bubbles: 1 });
    if (k > .2) word('ENCORE !', 540, 560, .05, '#f7a8c0', 90);
    return; }
}
const WIT_X_ = Wd.WIT_X;
// ———————————————————— shots ————————————————————
function shotLine(t, s) {
  const [t0, t1, shot, w, id] = s, tq = q(t), u = seg(t, t0, t1);
  BR = [w, t]; Wd.VIEW.ins = shot === 'ins'; Wd.ACT.id = id; Wd.ACT.u = u;
  const glowHome = w === 'home' && t > B('home', 'BURST')[0];
  const portalOpenHome = glowHome && t < worldSpan('home')[1];
  const base = () => { world(w, t, { glow: glowHome ? 1 : 0 }); if (portalOpenHome) Wd.portal(PORT[0], PORT[1] - 120, 200, t); };
  let p = P_(t), m = M_(t);
  if (w === 'home' && portalOpenHome) { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; m.nerv = .8; m.eyeS = 1.12; m.look = [.4, -.8]; }
  Wd.ACT.wmo = Math.max(...Object.keys(WITS).map(k => talk(k, t).o));
  Wd.ACT.gaul = w === 'w2' ? ss(clamp((t - AT('b2', .3)) / .3)) : 0;
  Wd.ACT.tower = w === 'w3' ? (t < VO.c3 ? .22 * ss(clamp(LA('c2', t) / .9)) + .03 * Math.sin(t * 5) : .25) : 0;
  Wd.ACT.fall = w === 'w3' && t >= VO.c3 ? ss(clamp((t - VO.c3) / .8)) : 0;
  Wd.ACT.caught = t >= AT('e2', .2) ? 1 : 0;
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .2; p.eyeS = 1.15; p.mouth.sm = .2; m.nerv = .8; }
  if (id === 'z1') { p.lid = .45; p.mouth.sm = .6; }
  if (id === 'z3') { p.lid = .2; p.mouth.sm = .8; p.brow = .4; m.mouth.sm = -.4; m.eyeS = 1.15; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'wit') {   // the soap-maker, close: the soap flies in… caught!
    cam(Wd.WIT_X - 40, 900, 1.6); base();
    const k = clamp(LA(id, t) / .2), S_ = SIZE[w] * .6;
    Wd.soap(lerp(Wd.WIT_X - 500, Wd.WIT_X - 140, k), lerp(FLOOR - 80, FLOOR - 470, k) - Math.sin(k * Math.PI) * 120, S_, (1 - k) * 8, { t, bubbles: k < 1 });
    if (k >= 1) word('ATTRAPÉ !', Wd.WIT_X - 40, 560, -.05, '#7affc8', 76);
    return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)); cam(lerp(600, 1450, pan), 1030, .85); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(1.7, 1.9, ss(u)); cam(PX - 10, 820, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w1: Wd.babyIns, w3: Wd.alepIns, w4: Wd.marseilleIns })[w](t, u); return; }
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
// top left: « LE SAVON », its size shrinking era by era (in %); top right: « GLISSADES », who slipped on it; each slip pops big;
// the witness name cards.
function defi(t) {
  const s = shotAt(t); if (s[2] === 'end') return;
  for (const [who, [id, name, role]] of Object.entries(WITS)) { const d = t - VO[id]; if (d < 0 || d > 2.8) continue;
    const k = ss(clamp(d / .3)) * (1 - ss(clamp((d - 2.5) / .3)));
    reset(); push(); translate(lerp(-420, 330, k), 1060); rotate(-.03);
    shape(rr(-300, -64, 600, 128, 24), { fill: WHO_COL[who], lw: 7, boil: 0 }); text(name, 0, -18, { font: '400 44px Bungee', fill: '#fff' }); text(role, 0, 30, { font: '800 24px "Baloo 2"', fill: '#fff6dc' }); pop(); }
  if (t < worldSpan('w1')[0] + .7 || s[2] === 'ins') return;
  const sz = SIZE[s[3]] ?? 1;
  reset(); push(); translate(180, 160); rotate(-.03);
  shape(rr(-150, 0, 300, 140, 20), { fill: '#fff6dc', lw: 6, boil: 0 }); text('LE SAVON', 0, 30, { font: '800 24px "Baloo 2"', fill: '#7a2a5a' });
  Wd.soap(-50, 92, .45 * sz, -.1, { t }); text(`${Math.round(sz * 100)} %`, 70, 104, { font: '400 34px Bungee', fill: sz < .5 ? '#c22f3a' : '#2a2430' }); pop();
  const sl = SLIPS.filter(([id, k]) => t >= AT(id, k));
  if (sl.length) { reset(); push(); translate(W - 200, 160); const hh = 60 + sl.length * 38;
    shape(rr(-175, 0, 350, hh, 22), { fill: '#2a2430', lw: 6, boil: 0 }); text('GLISSADES', 0, 30, { font: '800 26px "Baloo 2"', fill: '#f7a8c0' });
    sl.forEach(([id, k, name], i) => text(`${i + 1}. ${name}`, 0, 70 + i * 38, { font: `800 ${name.length > 14 ? 18 : 22}px "Baloo 2"`, fill: '#fff' })); pop(); }
  for (const [id, k, name] of SLIPS) { const dd = t - AT(id, k); if (dd < 0 || dd > 1) continue;
    reset(); push(); translate(540, 1110); scale(back(clamp(dd / .2), 2) * (1 - ss(clamp((dd - .8) / .2)))); rotate(-.06);
    shape(rr(-240, -64, 480, 128, 30), { fill: '#f7a8c0', lw: 8, boil: 0 }); text('GLISSADE !', 0, 14, { font: '400 62px Bungee', fill: '#fff', outlineW: 8 }); pop(); }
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
const WHO_COL = { PAPY: '#7a4a2c', MALIK: '#3157d6', GAULOIS: '#2f8a4a', SAVONNIER: '#2f6a8a' };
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
  text('L’HISTOIRE DU SAVON', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(255,210,140,.07)', w2: 'rgba(200,240,200,.06)', w3: 'rgba(255,230,180,.07)', w4: 'rgba(200,230,255,.06)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  add('zip', AT('h1', .55), { v: .5 }); add('boing', AT('h1', .6), { v: .4 });   // squirt
  add('zip', AT('a2', .8), { v: .4 }); add('zip', AT('a3', .12), { v: .5 }); add('thud', AT('a3', .25), { v: .7 }); add('whoosh', AT('a3', .3), { v: .4 });
  add('zip', AT('b2', .05), { v: .4 }); add('boing', AT('b2', .3), { v: .5 }); add('thud', AT('b2', .45), { v: .7 });
  add('cloth', AT('c2', .3), { v: .3 }); add('cloth', AT('c2', .7), { v: .3 });
  for (let k = 0; k < 8; k++) add('thud', VO.c3 + k * .09, { v: .5 - k * .04 }); add('zip', AT('c3', .15), { v: .4 });   // BADABOUM
  add('whoosh', VO.e2, { v: .4 }); add('pop', AT('e2', .2), { v: .5 });
  for (let k = 0; k < 6; k++) add('pop', AT('z2', .1 + k * .12), { v: .2 });   // bubbles
  add('zip', AT('z4', .3), { v: .5 }); add('boing', AT('z4', .35), { v: .4 });
  for (const [id, k] of SLIPS) add('toy', AT(id, k), { v: .35 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
