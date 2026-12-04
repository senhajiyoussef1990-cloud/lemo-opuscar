// Le Livre de Papy — « L'histoire du balai » (formule COURSE-POURSUITE : un mouton de poussière s'échappe dans le livre ; on le poursuit d'époque en époque) (Sci-Fi Sitcom Toon), vertical 1080 × 1920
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

// —— the state of the story at time t: the chase after the dust bunny; and Papy's sneezes, louder in every era ——
const AT = (id, k) => VO[id] + vdur(id) * k;
const LA = (id, t) => clamp((t - VO[id]) / vdur(id));
function state(t) { return { light: 1 }; }
const WITS = { 'LA FERMIÈRE': ['a2', 'LA FERMIÈRE', 'BRETAGNE · AUTREFOIS'], 'LEVI DICKENSON': ['b2', 'LEVI DICKENSON', 'FERMIER · 1797'], 'LE MARCHAND': ['c2', 'LE MARCHAND', 'ÉTATS-UNIS · 1876'], 'L’OUVRIER': ['e2', 'L’OUVRIER', 'LONDRES · 1901'] };
// the chase: [line, at, tool, caught?]
const CHASE = [['a3', .55, 'LE GENÊT', 0], ['b3', .55, 'LE SORGHO', 0], ['c3', .75, 'LA BROSSE', 0], ['e3', .8, 'LE TUYAU', 0], ['z2', .6, 'LA PELLE', 1]];
// Papy sneezes: [line, at, place, level]
const SNEEZE = [['a4', .45, 'BRETAGNE', 1], ['b4', .6, 'MASSACHUSETTS', 2], ['c4', .65, '1876', 3], ['e4', .7, 'LONDRES', 4], ['z4', .35, 'LA MAISON', 5]];
const snz = id => SNEEZE.find(x => x[0] === id);
const papyHat = t => null;
const malikW = P => malik(P);
// Papy's sneeze: a big breath in, then ATCHOUM — he jerks forward
const sneezeP = (P, t, id) => { const S_ = snz(id); if (!S_) return P; const ts = AT(id, S_[1]), n = S_[3], f = P.face ?? 1;
  if (t < ts) { const k = clamp((t - VO[id]) / Math.max(.2, ts - VO[id])); return { ...P, lean: -f * .1 * k, lid: .3 + .5 * k, brow: .4 * k, mouth: { o: .4 * k, w: .7, sm: -.2 }, headTilt: -.1 * k }; }
  const d = t - ts, j = Math.exp(-d * 5); return { ...P, lean: f * (.12 + .03 * n) * j, closed: d < .5, lid: .8, mouth: { o: .9 * j + .1, w: 1, sm: -.3 }, armF: { h: [f > 0 ? 40 : -40, -200], bend: 30 } }; };
const sneezeFx = (x, t, id, f = 1) => { const S_ = snz(id); if (!S_) return; const ts = AT(id, S_[1]), n = S_[3]; if (t < ts) return; Wd.blow(x + f * 120, FLOOR - 640, t, f, 5 + n, Math.max(0, 1 - (t - ts) / 1.6), 200 + 30 * n);
  const d = t - ts; push(); translate(f > 0 ? x + 140 : x - 330, 560); scale(back(clamp(d / .25), 2.4)); rotate(-.06 * f); word('ATCHOUM !', 0, 0, 0, '#fff', 52 + 12 * n); pop(); };
// a broom held by its stick end at the hand (x, y); a turns it
const held = (fn, s) => a => (x, y) => fn(x - Math.sin(a) * 320 * s, y + Math.cos(a) * 320 * s, s, a);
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
// Malik in each era: the chase — he nearly gets the dust bunny with that era's broom; Papy sneezes it away
const word2 = (str, x, y, a, c, sz, t, t0) => { const d = t - t0; if (d < 0) return; push(); translate(x, y); scale(back(clamp(d / .25), 2.4)); word(str, 0, 0, a, c, sz); pop(); };
const hop = (t, a = 30) => Math.abs(Math.sin(t * 12)) * a;
function act(t, s, m, p) {
  const [t0, t1, shot, w, id] = s, u = seg(t, t0, t1), tq = q(t), la = LA(id, t);
  if (w === 'home') {   // h1: Malik sweeps; the dust bunny hops away from the broom
    cam(600, 1050, 1.15); world(w, t);
    const sw = Math.sin(t * 7) * .35;
    papy({ ...p, x: 960, face: -1, look: [-.8, .5], lid: .5, brow: .3 });
    malikW({ ...m, x: 380, face: 1, look: [.8, .6], eyeS: 1.2, nerv: .8, armF: { h: [90, -60], bend: 20 }, holdF: held(Wd.sorghumBroom, .75)(-.5 + sw), mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: -.4 }, noHold: true });
    const bx = lerp(620, 820, ss(la)); Wd.bunny(bx, FLOOR - 10, 1, t, { look: -1, hop: hop(t), scared: 1 });
    return; }
  if (w === 'w1') {   // a3: the genêt broom slams down… the bunny runs through the twigs — a4: ATCHOUM blows it away
    cam(1180, 1030, 1.0); Wd.ACT.mBroom = 0; world(w, t);
    if (id === 'a3') {
      const sl = ss(clamp((la - .3) / .15)), a = lerp(2.4, -.5, sl);
      papy({ ...p, x: 860, face: 1, look: [.9, .4], lid: .4 });
      malikW({ ...m, x: 1180, face: 1, look: [.8, .7], armF: { h: [80, lerp(-260, -40, sl)], bend: 20 }, holdF: held(Wd.genetBroom, .8)(a), mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: la > .55 ? -.6 : .5 }, noHold: true });
      Wd.bunny(lerp(1650, 950, la), FLOOR - 10, 1, t, { look: -1, hop: hop(t), scared: la > .45 ? 1 : 0 });
      if (la > .55) word2('RATÉ !', 1250, 620, .05, '#ff7a6b', 84, t, AT('a3', .55));
      return; }
    const ts = AT('a4', .45), gone = clamp((t - ts) / .8);
    papy(sneezeP({ ...p, x: 860, face: 1, look: [.6, .6], lid: .5 }, t, 'a4'));
    malikW({ ...m, x: 1180, face: -1, look: [-.8, .4], holdF: held(Wd.genetBroom, .8)(-.3), armF: { h: [-40, -40], bend: 20 }, ...(t > ts ? { lean: .08, eyeS: 1.25 } : {}), noHold: true });
    if (gone < 1) Wd.bunny(lerp(980, 1900, gone * gone), FLOOR - 10 - Math.sin(Math.PI * gone) * 300, 1, t, { look: -1, scared: 1 });
    sneezeFx(860, t, 'a4');
    return; }
  if (w === 'w2') {   // b3: the sorghum broom sweeps low — the bunny hops right over it — b4: ATCHOUM
    cam(1180, 1030, 1.0); Wd.ACT.mBroom = 1; world(w, t);
    if (id === 'b3') {
      const sw = ss(clamp((la - .35) / .2)), a = lerp(-1.5, .9, sw), jx = clamp((la - .35) / .4);
      papy({ ...p, x: 860, face: 1, look: [.9, .4], lid: .4 });
      malikW({ ...m, x: 1180, face: 1, look: [.8, .7], lean: .1, armF: { h: [100, -60], bend: 20 }, holdF: held(Wd.sorghumBroom, .8)(a), mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: la > .55 ? -.6 : .6 }, noHold: true });
      const bx = la < .35 ? lerp(1650, 1450, la / .35) : lerp(1450, 1000, jx);
      Wd.bunny(bx, FLOOR - 10, 1, t, { look: -1, hop: la < .35 ? hop(t) : Math.sin(Math.PI * jx) * 260, scared: 1 });
      if (la > .55) word2('IL SAUTE !', 1250, 600, .05, '#ff7a6b', 80, t, AT('b3', .55));
      return; }
    const ts = AT('b4', .6), gone = clamp((t - ts) / .8);
    papy(sneezeP({ ...p, x: 860, face: 1, look: [.6, .6], lid: .5 }, t, 'b4'));
    malikW({ ...m, x: 1180, face: -1, look: [-.8, .4], holdF: held(Wd.sorghumBroom, .8)(.3), armF: { h: [-40, -40], bend: 20 }, ...(t > ts ? { lean: .1, eyeS: 1.25 } : {}), noHold: true });
    Wd.bunny(gone < 1 ? lerp(1000, 1950, gone) : 2100, FLOOR - 10 - Math.sin(Math.PI * gone) * 360, 1, t, { look: -1, scared: 1 });
    sneezeFx(860, t, 'b4');
    return; }
  if (w === 'w3') {   // c3: the carpet sweeper swallows the bunny… and it pops out the back — c4: ATCHOUM
    cam(1180, 1030, 1.0); Wd.ACT.mSweep = 1; world(w, t);
    if (id === 'c3') {
      const sx = lerp(1000, 1500, ss(clamp(la / .65))), inside = la > .42 && la < .7;
      papy({ ...p, x: 760, face: 1, look: [.9, .4], lid: .4 });
      malikW({ ...m, x: sx - 280, face: 1, look: [.8, .7], lean: .12, armF: { h: [160, 60], bend: 10, fist: true }, mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: inside ? 1 : la > .7 ? -.6 : .5 }, noHold: true });
      Wd.sweeper(sx, FLOOR, .9, t * (la < .65 ? 1 : 0), -1.1);
      if (la <= .42) Wd.bunny(1380 + 20 * Math.sin(t * 3), FLOOR - 10, 1, t, { look: -1, scared: 1, hop: hop(t, 12) });
      else if (la >= .7) { const k = clamp((la - .7) / .3); Wd.bunny(lerp(sx - 120, sx - 520, k), FLOOR - 10 - Math.sin(Math.PI * k) * 200, 1, t, { look: 1, hop: 0 }); }
      if (inside) word2('ATTRAPÉ !', 1250, 600, -.05, '#7affc8', 76, t, AT('c3', .45));
      if (la >= .72) word2('… OU PAS !', 1150, 700, .05, '#ff7a6b', 76, t, AT('c3', .72));
      return; }
    const ts = AT('c4', .65), gone = clamp((t - ts) / .8);
    papy(sneezeP({ ...p, x: 760, face: 1, look: [.6, .6], lid: .5 }, t, 'c4'));
    malikW({ ...m, x: 1220, face: -1, look: [-.8, .4], ...(t > ts ? { lean: .12, eyeS: 1.25 } : {}), noHold: true });
    Wd.sweeper(1500, FLOOR, .9, 0, -1.1);
    Wd.bunny(gone < 1 ? lerp(980, 2000, gone) : 2100, FLOOR - 10 - Math.sin(Math.PI * gone) * 420, 1, t, { look: -1, scared: 1 });
    sneezeFx(760, t, 'c4');
    return; }
  if (w === 'w4') {   // e3: the great hose sucks the bunny in… then it shoots back out — e4: the biggest ATCHOUM
    cam(1180, 1030, 1.0); Wd.ACT.mHose = 1; world(w, t);
    const hx = 1300, hy = FLOOR - 140;
    if (id === 'e3') {
      papy({ ...p, x: 820, face: 1, look: [.9, .4], lid: .4 });
      malikW({ ...m, x: 1120, face: 1, look: [.8, .5], armF: { h: [150, 120], bend: 10, fist: true }, mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: la > .45 && la < .75 ? 1 : la >= .75 ? -.6 : .5 }, noHold: true });
      stroke(spline([[560, FLOOR - 12], [900, FLOOR - 14], [1120, FLOOR - 30], [hx - 90, hy]]), 22, { line: '#5a5a62' }); Wd.hoseEnd(hx, hy, 1);
      if (la < .45) { const k = clamp((la - .2) / .25); Wd.bunny(lerp(1560, hx + 60, k), FLOOR - 10 - k * 120, lerp(1, .5, k), t, { look: -1, scared: 1 }); if (la > .2) Wd.blow(1560, hy, t, -1, 5, .7, 160); }
      else if (la >= .75) { const k = clamp((la - .75) / .25); Wd.bunny(lerp(hx + 80, 1800, k), hy - Math.sin(Math.PI * k) * 300 - k * 200, 1, t, { look: 1, scared: 1 }); }
      if (la > .45 && la < .75) word2('ÇA Y EST !', 1200, 600, -.05, '#7affc8', 76, t, AT('e3', .45));
      if (la >= .78) word2('PFOUT !', 1350, 640, .05, '#ff7a6b', 84, t, AT('e3', .78));
      return; }
    const ts = AT('e4', .7);
    papy(sneezeP({ ...p, x: 860, face: 1, look: [.6, .6], lid: .5 }, t, 'e4'));
    malikW({ ...m, x: 1180, face: -1, look: [-.8, .4], ...(t > ts ? { lean: .18, eyeS: 1.3, armF: { h: [-60, -200], bend: 20 } } : {}), noHold: true });
    stroke(spline([[560, FLOOR - 12], [900, FLOOR - 14], [1120, FLOOR - 30], [hx - 90, hy]]), 22, { line: '#5a5a62' }); Wd.hoseEnd(hx, hy, 1);
    const gone = clamp((t - ts) / .8); Wd.bunny(gone < 1 ? lerp(1550, 2100, gone) : 2200, FLOOR - 10 - Math.sin(Math.PI * gone) * 300, 1, t, { look: -1, scared: 1 });
    sneezeFx(860, t, 'e4');
    return; }
  if (w === 'home2' && id === 'z2') {   // the bunny runs straight into the dustpan: caught
    cam(600, 1050, 1.15); world(w, t);
    const k = clamp(la / .6), caught = la >= .6, lift = ss(clamp((la - .65) / .2));
    papy({ ...p, x: 960, face: -1, look: [-.8, .6], lid: .4 });
    malikW({ ...m, x: 420, face: 1, look: [.8, .6], lean: .15 * (1 - lift), armF: { h: [150, lerp(130, -40, lift)], bend: 10, fist: true }, mouth: { o: .3 + .5 * talk('MALIK', t).o, w: 1, sm: 1 }, noHold: true });
    const px = 560, py = lerp(FLOOR - 20, FLOOR - 330, lift);
    Wd.dustpan(px, py, 1, -.1);
    if (!caught) Wd.bunny(lerp(900, px + 10, k), FLOOR - 10, 1, t, { look: -1, hop: hop(t), scared: 0 }); else Wd.bunny(px + 10, py - 8, .8, t, { look: 1, scared: 1 });
    if (!caught) Wd.brush(720, FLOOR - 40, .8, -.4);
    if (caught) word2('ATTRAPÉ !', 600, 640, -.05, '#7affc8', 84, t, AT('z2', .6));
    return; }
  if (w === 'home2') {   // z4: ATCHOUM — five little bunnies tumble out and run in all directions
    cam(600, 1050, 1.15); world(w, t);
    const ts = AT('z4', .35);
    papy(sneezeP({ ...p, x: 900, face: -1, look: [-.6, .6], lid: .5 }, t, 'z4'));
    malikW({ ...m, x: 400, face: 1, look: [.7, .6], holdF: (x, y) => { Wd.dustpan(x + 40, y + 10, .7, -.1); Wd.bunny(x + 46, y + 4, .55, t, { look: 1 }); }, armF: { h: [120, -20], bend: 20 }, ...(t > ts ? { eyeS: 1.35, mouth: { o: .7, w: 1, sm: -.4 } } : {}), noHold: true });
    if (t > ts) for (let k = 0; k < 5; k++) { const d = clamp((t - ts - k * .08) / 1.4), ang = -.6 - k * .35; Wd.bunny(780 + Math.cos(ang) * 560 * d - 200 * d, FLOOR - 10 - Math.sin(Math.PI * Math.min(1, d * 2)) * 140, .7, t + k, { look: k % 2 ? 1 : -1, scared: 1, hop: d >= .5 ? hop(t + k, 14) : 0 }); }
    sneezeFx(900, t, 'z4', -1);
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
  Wd.ACT.wmo = Math.max(...Object.keys(WITS).map(k => talk(k, t).o)); Wd.ACT.wa = -.6; Wd.ACT.mad = 0; Wd.ACT.mBroom = 0; Wd.ACT.mSweep = 0; Wd.ACT.mHose = 0;
  if (id === 'c2') { Wd.ACT.wa = -1.2; }
  if (id === 'e2') Wd.ACT.wa = -1.4;
  if (id === 'h2') { p.holdF = 'book'; p.bookOpen = 1; p.armF = { h: [-20, 150], bend: 20 }; p.lid = .4; p.mouth.sm = .5; }
  // camera
  if (shot === 'hook') { reset(); Wd.hookScene(t, u); return; }
  if (shot === 'act') { act(t, s, m, p); return; }
  if (shot === 'wit') {   // the witness, close
    cam(Wd.WIT_X + 20, 900, 1.6); base(); return; }
  if (shot === 'two') { cam(lerp(540, 545, u), lerp(1080, 1065, u), lerp(1.2, 1.25, u)); base(); duo(t, p, m);
    if (id === 'h2') { const k = clamp((LA('h2', t) - .3) / .4); if (k < 1) Wd.bunny(lerp(820, PORT[0], k), lerp(FLOOR - 10, PORT[1] - 120, k) - Math.sin(Math.PI * k) * 200, lerp(1, .3, k), t, { look: -1, scared: 1 }); } }
  else if (shot === 'wide') { const pan = ss(seg(u, 0, .5)), rv = w === 'w2' || w === 'w4'; cam(rv ? lerp(700, 1400, pan) : lerp(1400, 700, pan), 1030, .85); base(); duo(t, p, m);
    Wd.bunny(lerp(1700, 1500, u), FLOOR - 10, .9, t, { look: -1, hop: hop(t, 16) }); }
  else if (shot === 'cuP') { const z = lerp(1.7, 1.9, ss(u)); cam(PX - 10, 820, z); base(); duo(t, p, m); }
  else if (shot === 'cuM') { cam(MX + 20, 1100, 2.2); base(); duo(t, p, m); }
  else if (shot === 'ins') {
    reset(); ({ w4: Wd.boothIns, home2: Wd.panIns })[w](t, u); return; }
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
// the witnesses: a name card when one first speaks. Top left: « LA CHASSE AU MOUTON », one try per era.
// Top right: « LES ATCHOUMS DE PAPY », a meter that climbs in every era.
function defi(t) {
  const s = shotAt(t); if (s[2] === 'end') return;
  for (const [who, [id, name, role]] of Object.entries(WITS)) { const d = t - VO[id]; if (d < 0 || d > 2.8) continue;
    const k = ss(clamp(d / .3)) * (1 - ss(clamp((d - 2.5) / .3)));
    reset(); push(); translate(lerp(-420, 330, k), 1060); rotate(-.03);
    shape(rr(-300, -64, 600, 128, 24), { fill: WHO_COL[who], lw: 7, boil: 0 }); text(name, 0, -18, { font: `400 ${name.length > 16 ? 34 : 42}px Bungee`, fill: '#fff' }); text(role, 0, 30, { font: '800 24px "Baloo 2"', fill: '#fff6dc' }); pop(); }
  if (t < worldSpan('w1')[0] + .7 || s[2] === 'ins' || s[2] === 'hook') return;
  const ck = CHASE.filter(([id, k]) => t >= AT(id, k));
  if (ck.length) { reset(); push(); translate(190, 160); rotate(-.03); const hh = 60 + ck.length * 36;
    shape(rr(-170, 0, 340, hh, 20), { fill: '#fff6dc', lw: 6, boil: 0 }); text('LA CHASSE AU MOUTON', 0, 28, { font: '800 22px "Baloo 2"', fill: '#7a2a2a' });
    ck.forEach(([id, k, name, ok], i) => { const y = 66 + i * 36, pk = back(clamp((t - AT(id, k)) / .25), 2.4); text(name, -26, y, { font: '400 21px Bungee', fill: '#2a2430' });
      push(); translate(130, y); scale(pk); text(ok ? '✓' : '✗', 0, 0, { font: '400 30px Bungee', fill: ok ? '#2f9a6a' : '#e8452f' }); pop(); });
    pop(); }
  const gs = SNEEZE.filter(([id, k]) => t >= AT(id, k));
  if (gs.length) { reset(); push(); translate(W - 195, 160); const hh = 60 + gs.length * 40;
    shape(rr(-175, 0, 350, hh, 22), { fill: '#4a4a5a', lw: 6, boil: 0 }); text('LES ATCHOUMS DE PAPY', 0, 30, { font: '800 22px "Baloo 2"', fill: '#ffe0b0' });
    gs.forEach(([id, k, name, n], i) => { const y = 70 + i * 40; text(name, -70, y, { font: `800 ${name.length > 10 ? 16 : 20}px "Baloo 2"`, fill: '#fff' }); for (let j = 0; j < 5; j++) fillOnly(rr(30 + j * 24, y - 18 + (4 - j) * 3, 18, 22 - (4 - j) * 3, 3), j < n ? ['#7affc8', '#b8f070', '#ffe24a', '#ffb43a', '#ff5a5a'][j] : 'rgba(255,255,255,.15)', { boil: 0 }); });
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
const WHO_COL = { PAPY: '#7a4a2c', MALIK: '#3157d6', 'LA FERMIÈRE': '#3f5a7a', 'LEVI DICKENSON': '#8a6a3a', 'LE MARCHAND': '#5a6a5a', 'L’OUVRIER': '#5a5a62' };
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
  text('L’HISTOIRE DU BALAI', 0, 190 * k, { font: `400 ${58 * k}px VT323`, fill: '#ffe066', outlineW: 10 });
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
  { const TINT = { w1: 'rgba(220,255,180,.05)', w2: 'rgba(255,210,150,.06)', w3: 'rgba(200,240,220,.05)', w4: 'rgba(255,230,190,.05)', home: 'rgba(255,220,170,.06)', home2: 'rgba(255,220,170,.06)' };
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
  for (const [id, k, , n] of SNEEZE) { add('whoosh', AT(id, k), { v: .3 + .1 * n }); add('boing', AT(id, k) + .05, { v: .2 + .06 * n }); }
  for (const [id, k, , ok] of CHASE) add(ok ? 'pop' : 'thud', AT(id, k), { v: .5 });
  add('cloth', AT('a3', .42), { v: .5 }); add('cloth', AT('b3', .45), { v: .5 }); add('boing', AT('b3', .5), { v: .3 });
  add('click', AT('c3', .45), { v: .4 }); add('pop', AT('c3', .7), { v: .5 }); add('hum', AT('e3', .2), { v: .4, d: 1.6 }); add('pop', AT('e3', .75), { v: .7 });
  for (let k = 0; k < 4; k++) add('cloth', VO.h1 + k * .45, { v: .3 });
  const [h0, h1] = worldSpan('home'); add('portalHum', B('home', 'BURST')[0] + .4, { d: h1 - B('home', 'BURST')[0] - .4 });
  for (const c of CUES) add('amb', c.t0, { w: c.name, d: +(c.t1 - c.t0).toFixed(3) });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.SHOTS = SHOTS; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px Bungee', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '3'));
window.READY = true;
