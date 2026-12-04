// Le Livre de Papy — « L'histoire de la cuillère » (formule CLASSEMENT : les cuillères d'autrefois, chacune notée) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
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

// —— the state of the story at time t: the ratings; the spoon Papy balances on his nose in each era ——
const AT = (id, k) => VO[id] + vdur(id) * k;
const LA = (id, t) => clamp((t - VO[id]) / vdur(id));
function state(t) { return { light: 1 }; }
const RATE = [['a4', 'BOIS', 2], ['b4', 'COCHLEAR', 3], ['c4', 'LOUCHE', 1], ['e3', 'INOX', 5]];
const NOSE = [['w1', 'egypt', 'BOIS', ['a2', .3], ['a4', .5], .7], ['w2', 'cochlear', 'COCHLEAR', ['b1', .5], ['b4', .3], .75], ['w3', 'ladle', 'LOUCHE', ['c2', .55], ['c2', .8], .42], ['w4', 'inox', 'INOX', ['e1', .6], null, .7], ['home2', 'inox', 'INOX', ['z2', .8], null, .7]];
const noseSpan = n => [AT(...n[3]), n[4] ? AT(...n[4]) : worldSpan(n[0])[1]];
const noseAt = t => { const w = shotAt(t)[3]; return NOSE.find(n => n[0] === w && t >= noseSpan(n)[0] && t < noseSpan(n)[1]); };
const SOUPED = t => t >= AT('c3', .55) && shotAt(t)[3] === 'w3';
// what Papy has on his head (drawn in his head's frame): the spoon of the era, balanced on the tip of his nose, wobbling
const papyHat = t => () => { const n = noseAt(t); if (!n) return; const [a, b] = noseSpan(n), end = n[4] && b - t < .25; Wd.spoon(66, 22, n[5], .32 + .12 * Math.sin(t * 5) + (end ? (1 - (b - t) / .25) * .9 : 0), n[1]); };
const soupFace = t => () => { if (!SOUPED(t)) return; for (const [x, y, r] of [[-60, -110, 40], [10, -140, 50], [70, -100, 36], [-90, -40, 24], [80, 10, 20]]) fillOnly(ell(x, y, r, r * .8, 14), 'rgba(232,144,47,.85)', { boil: .2 }); for (let k = 0; k < 4; k++) { const v = (t * 1.3 + k / 4) % 1; fillOnly(ell(-70 + k * 46, -60 + v * 160, 8, 12, 8), 'rgba(232,144,47,.9)', { boil: .1 }); } };
const box_ = (x, y, w, h) => shape(rr(x - w / 2, y, w, h, 8), { fill: '#8a6a44', lw: 6 });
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
// what Malik holds: his fork (at home), then a clean steel spoon
const heldAt = t => { const s = shotAt(t); if (s[2] === 'end' || s[2] === 'act' || s[2] === 'show') return null; if (s[3] === 'home') return (x, y) => Wd.spoon(x + 10, y + 20, .4, -.3, 'fork'); if (s[3] === 'home2' && t >= AT('z2', .6)) return (x, y) => Wd.spoon(x + 10, y + 20, .4, -.3, 'inox'); return null; };
function duo(t, p, m) {
  const tq = q(t), pt = talk('PAPY', t), mt = talk('MALIK', t);
  if (m && !m.holdF && heldAt(t) && !m.noHold) { m.holdF = heldAt(t); m.armF = m.armF || { h: [40, 40], bend: 24 }; }
  if (p && pt.talking && !p.armB) { const g = Math.sin(tq * 3.1) * .5 + .5; p.armB = { h: [-60 - 40 * g, 120 - 70 * g], bend: 20 }; }   // he explains with his free hand
  if (m && mt.talking && !m.armB) { const g = Math.sin(tq * 3.7) * .5 + .5; m.armB = { h: [-40 - 20 * g, 60 - 60 * g], bend: 20 }; }
  if (p) papy(p); if (m) malikW(m);
}
const word = (str, x, y, a = 0, c = '#fff', sz = 64) => { push(); translate(x, y); rotate(a); text(str, 0, 0, { font: `400 ${sz}px Bungee`, fill: c, outlineW: 12 }); pop(); };
// Malik in each era: dips the Egyptian spoon in a pot… face cream; pokes a snail with the cochlear… it leaves with the spoon;
// holds the cook's ladle, taller than him… the soup pours on him; at home, eats his soup at last
const swing = (sx, sy, x, y) => ({ h: [x - sx, y - sy], bend: 14 });
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), la = LA(id, t);
  if (w === 'w1') {   // on a stool at the dressing table: dip… taste… green cream round his mouth
    cam(1300, 1000, .95); world(w, t);
    papy({ ...p, x: 880, face: 1, look: [.9, .2], lid: .5, hat: papyHat(t) });
    const mx = 1200, up = ss(clamp((la - .2) / .15)), yuck = la > .4;
    box_(mx, FLOOR - 160, 200, 120);
    const hx = lerp(1440, mx + 60, up), hy = lerp(FLOOR - 380, FLOOR - 450, up);
    malikW({ ...m, x: mx, y: FLOOR - 120, face: 1, look: yuck ? [-.2, -.6] : [.8, .7], lid: yuck ? .5 : 0, eyeS: yuck ? 1.2 : 1, mouth: yuck ? { o: .6, w: 1, sm: -.8 } : m.mouth, armF: swing(mx + 80, FLOOR - 366, hx, hy), holdF: (x, y) => Wd.spoon(x, y + 20, .4, up * -1.2, 'egypt', { full: 1 }), noHold: true });
    if (yuck) fillOnly(ell(mx + 60, FLOOR - 430, 46, 24, 14), '#7ac08a', { boil: .2 });
    if (yuck) word('BEURK !', 1300, 560, .05, '#7ac08a', 84);
    return; }
  if (w === 'w2') {   // he pokes the snail with the pointed handle… it slides off with the spoon in its shell
    cam(1400, 1000, .95); world(w, t, { snails: 0 });
    papy({ ...p, x: 900, face: 1, look: [.9, .3], lid: .45, hat: papyHat(t) });
    const mx = 1180, go = clamp((la - .35) / .65);
    malikW({ ...m, x: mx, face: 1, look: [.8, .6], eyeS: go > 0 ? 1.3 : 1, mouth: go > 0 ? { o: .7, w: .9, sm: -.6 } : m.mouth, armF: go > 0 ? { h: [140, -60], bend: 20 } : swing(mx + 80, FLOOR - 246, 1330, FLOOR - 300), holdF: go > 0 ? null : (x, y) => Wd.spoon(x, y + 10, .45, 1.9, 'cochlear'), noHold: true });
    Wd.snail(lerp(1400, 1820, go), FLOOR - 240, .55, t, go > 0); Wd.snail(1520, FLOOR - 240, .5, t);
    if (go > 0) word('HÉ ! MA CUILLÈRE !', 1400, 560, -.05, '#ff7a6b', 64);
    return; }
  if (w === 'w3') {   // the ladle, taller than him, full of soup; it tips… onto his head
    cam(1300, 960, .9); world(w, t);
    papy({ ...p, x: 950, face: 1, look: [.9, -.4], lid: la > .5 ? .1 : .45, eyeS: la > .5 ? 1.2 : 1, hat: papyHat(t) });
    const mx = 1350, tip = ss(clamp((la - .35) / .2)), pour = clamp((la - .45) / .15), sp = SOUPED(t);
    malikW({ ...m, x: mx, face: 1, look: [.2, -1], eyeS: 1.25, nerv: 1, mouth: sp ? { o: .7, w: 1, sm: -.7 } : { o: .4, w: .8, sm: -.3 }, armF: swing(mx + 80, FLOOR - 246, mx + 100, FLOOR - 300), armB: swing(mx + 40, FLOOR - 246, mx + 90, FLOOR - 340), faceProp: soupFace(t) });
    Wd.spoon(mx + 100, FLOOR - 240, .72, -tip * .75, 'ladle', { full: pour < 1 ? 1 : 0 });
    if (pour > 0 && pour < 1) for (let k = 0; k < 10; k++) fillOnly(ell(lerp(mx - 120, mx - 10 + (k - 5) * 14, pour), lerp(FLOOR - 620, FLOOR - 470, pour) + k * 10, 18, 22, 10), 'rgba(232,144,47,.9)', { boil: .1 });
    if (la < .35) word('PLUS GRANDE QUE MOI !', 1300, 520, -.05, '#fff', 56); else if (sp) word('SPLOUCH !', 1300, 520, .05, '#ff9a3c', 84);
    return; }
  if (w === 'home2') {   // at the low table: spoon by spoon, the bowl empties
    cam(560, 1060, 1.35); world(w, t);
    papy({ ...p, x: 860, face: -1, look: [-.9, .4], lid: .5, mouth: { ...p.mouth, sm: .7 }, hat: papyHat(t) });
    const cyc = (tq * 1.4) % 1, up = Math.sin(cyc * Math.PI), lvl = .8 - .7 * clamp(la);
    Wd.bowl(570, 1196, .7, lvl);
    malikW({ ...m, x: 360, face: 1, look: [.7, .8 - up], mouth: { o: up > .7 ? .6 : .1, w: .8, sm: .8 }, armF: swing(440, FLOOR - 246, lerp(560, 490, up), lerp(1150, 1120, up)), holdF: (x, y) => Wd.spoon(x, y + 10, .35, lerp(1.2, -1.05, up), 'inox', { full: up < .9 }), noHold: true });
    if (la > .2) word('MIAM !', 560, 760, -.05, '#7affc8', 76);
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
  p.hat = papyHat(t); if (noseAt(t)) p.headTilt = -.32;
  if (SOUPED(t)) m.faceProp = soupFace(t);
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .4; p.mouth.sm = .6; }
  if (id === 'a4' || id === 'b4' || id === 'c4') { m.mouth.sm = id === 'c4' ? -.6 : .3; m.armB = { h: [-40, -200], bend: -20 }; }
  if (id === 'e3') { m.mouth.sm = .95; m.eyeS = 1.1; m.armF = { h: [60, -200], bend: 20 }; m.holdF = (x, y) => { Wd.spoon(x + 10, y + 40, .55, -.15, 'inox'); fillOnly(ell(x - 25, y - 105, 14, 18, 10), 'rgba(80,60,40,.5)', { boil: .1 }); }; m.noHold = true; }
  if (id === 'z1') { m.mouth.sm = .6; }
  if (id === 'z2') { p.lid = .5; p.mouth.sm = .6; }
  if (id === 'z4') { p.lid = .4; p.mouth.sm = .8; p.armB = { h: [-40, -280], bend: 30 }; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'show') {   // Malik eats his soup with a fork: it all drips through
    cam(500, 1040, 1.35); base(); Wd.bowl(570, 1196, .7, .8);
    const cyc = (q(t) * 1.2) % 1, up = Math.sin(cyc * Math.PI);
    duo(t, { ...p, look: [-.9, .4], lid: .5 }, { ...m, x: 300, look: [.6, .7], armF: swing(380, FLOOR - 246, lerp(560, 470, up), lerp(1150, 1040, up)), holdF: (x, y) => Wd.spoon(x, y + 10, .35, lerp(1.2, -.4, up), 'fork'), noHold: true });
    for (let k = 0; k < 3; k++) { const v = (q(t) * 2 + k / 3) % 1; fillOnly(ell(lerp(470, 560, .3), lerp(1050, 1190, v), 8, 12, 8), '#e8902f', { boil: .1 }); }
    if (u > .3) word('ÇA COULE !', 500, 640, -.05, '#ff9a3c', 76);
    return; }
  if (shot === 'cuW') {   // close on the Roman table: snails, eggs in their cups
    cam(1560, 1100, 1.7); base(); if (u > .3) word('ESCARGOTS ET ŒUFS', 1560, 760, -.05, '#fff', 50); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m); }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)), rv = w === 'w1' || w === 'w3'; cam(rv ? lerp(600, 1450, pan) : lerp(1350, 600, pan), 1030, rv ? .85 : lerp(.85, .95, pan)); base(); duo(t, p, m); }
  else if (shot === 'cuP') { const z = lerp(1.6, 1.8, ss(u)); cam(PX - 10, 800, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w1: Wd.swimIns, w4: Wd.rustIns })[w](t, u); return; }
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
// the ranking: a board at the top right fills up, one row per glue; each rating pops as a sticker, then flies to the board.
// At home, the steel spoon wins. Top left: « SUR LE NEZ DE PAPY » — how long each era's spoon stays balanced on his nose.
const stars = (n, x, y, sz = 26, max = 5) => { for (let k = 0; k < max; k++) text('★', x + (k - (max - 1) / 2) * sz * 1.05, y, { font: `400 ${sz}px "Baloo 2"`, fill: k < n ? '#ffe24a' : 'rgba(255,255,255,.25)', outlineW: 0 }); };
function defi(t) {
  const s = shotAt(t); if (t < worldSpan('w1')[0] + .7 || s[2] === 'end' || s[2] === 'ins' || s[2] === 'cuW') return;
  const at = id => VO[id] + vdur(id) * .8, rows = RATE.filter(([id]) => t >= at(id)), win = t >= AT('z1', .3);
  if (rows.length) { reset(); push(); translate(W - 200, 160);
    const h = 60 + rows.length * 48;
    shape(rr(-170, 0, 340, h, 24), { fill: '#2a2430', lw: 6, boil: 0 }); text('CLASSEMENT', 0, 30, { font: '800 30px "Baloo 2"', fill: '#ffe24a' });
    rows.forEach(([id, name, n], i) => { const y = 82 + i * 48;
      if (name === 'INOX' && win) shape(rr(-160, y - 22, 320, 44, 12), { fill: '#7a5a1a', lw: 0, stroke: false, boil: 0 });
      text(name, -84, y + 2, { font: `800 ${name.length > 7 ? 21 : 25}px "Baloo 2"`, fill: '#fff' }); stars(n, 74, y, 24); });
    pop(); }
  const shown = NOSE.filter(n => n[0] !== 'home2' && t >= noseSpan(n)[0]);
  if (shown.length && s[3] !== 'home2') { reset(); push(); translate(195, 160); rotate(-.03); const hh = 64 + shown.length * 40;
    shape(rr(-170, 0, 340, hh, 20), { fill: '#fff6dc', lw: 6, boil: 0 }); text('SUR LE NEZ DE PAPY :', 0, 30, { font: '800 22px "Baloo 2"', fill: '#7a2a2a' });
    shown.forEach(n => { const [a, b] = noseSpan(n), i = shown.indexOf(n), sec = Math.floor(Math.min(t, b) - a), on = t < b; text(`${n[2]} : ${sec} s`, 0, 74 + i * 40, { font: '400 26px Bungee', fill: on ? '#2f6a4a' : '#2a2430' }); });
    pop(); }
  for (const n of NOSE) { if (!n[4]) continue; const b = noseSpan(n)[1]; if (t >= b && t < b + .7 && shotAt(t)[2] !== 'act') { reset(); word('TOMBÉE !', 330, 400, .05, '#ff7a6b', 56); } }
  for (const [id, name, n] of RATE) {   // the sticker, during the rating line
    const a = VO[id] + vdur(id) * .2, b = at(id), k = t - a; if (k < 0 || t > b + .4) continue;
    const pin = back(clamp(k / .25), 1.8), fly = ss(clamp((t - b) / .4));
    reset(); push(); translate(lerp(540, W - 200, fly), lerp(1180, 200, fly)); scale(pin * lerp(1, .3, fly)); rotate(-.04);
    shape(rr(-300, -66, 600, 132, 30), { fill: '#fff6dc', lw: 7, boil: 0 }); text(name, 0, -24, { font: '400 40px Bungee', fill: '#7a2a2a' }); stars(n, 0, 28, 46);
    pop();
  }
  if (win && t < VO.z1 + vdur('z1') + .5) { reset(); push(); translate(540, 560); scale(back(clamp((t - AT('z1', .3)) / .25), 1.8)); rotate(.04);
    shape(rr(-320, -90, 640, 180, 30), { fill: '#7a2a2a', lw: 7, boil: 0 }); text('GAGNANT : L’INOX', 0, -26, { font: '400 44px Bungee', fill: '#ffe24a' }); stars(5, 0, 40, 46); pop(); }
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
  text('L’HISTOIRE DE LA CUILLÈRE', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(255,220,150,.08)', w2: 'rgba(255,170,120,.07)', w3: 'rgba(200,190,170,.07)', w4: 'rgba(170,190,220,.07)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  add('pop', AT('a3', .2), { v: .3 }); add('boing', AT('a3', .42), { v: .5 });   // dip; BEURK
  add('click', AT('b3', .25), { v: .5 }); for (let k = 0; k < 4; k++) add('cloth', AT('b3', .4 + k * .12), { v: .3 });   // the poke; the snail slides off
  add('whoosh', AT('c3', .38), { v: .5 }); add('slam', AT('c3', .55), { v: .6 }); add('boing', AT('c3', .6), { v: .4 });   // the tip; SPLOUCH
  add('thud', AT('c2', .8), { v: .5 });   // the ladle falls off Papy's nose
  for (let k = 0; k < 4; k++) add('click', AT('h1', .15 + k * .2), { v: .25 });
  for (let k = 0; k < 5; k++) add('click', AT('z3', .1 + k * .18), { v: .25 });
  for (const n of NOSE) { add('pop', AT(...n[3]), { v: .35 }); if (n[4]) add('thud', AT(...n[4]), { v: .4 }); }
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
