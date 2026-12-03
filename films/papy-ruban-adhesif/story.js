// story.js — the single source of truth: worlds, shots, voice start times, wipes, tags, key beats, music cues.
// The timeline is built from the plan below and the measured voice durations (voices/dur.json).
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
export const LINES = await J('lines.json');
export const DURS = (await J('voices/dur.json')) || {};
export const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
export const vdur = id => DURS[id] ?? LINE[id].text.length * .065;

// The plan: per world, a list of [line id, shot, {pre, post}] or [BEAT, duration]
// shots: two (two-shot), wide, cuP, cuM, ins (the world's insert object), bag (insert on Malik's bag)
const PLAN = [
  ['home', [['k1', 'hook', { pre: .15, post: .35 }], ['h1', 'show', { pre: .1 }], ['BURST', .7], ['h2', 'two'], ['TITLE', 1.1], ['RUSH', .3]]],
  ['w1', [['ARRIVE', .7], ['a1', 'wide'], ['a2', 'cuW'], ['a3', 'act', { post: .6 }], ['a4', 'trio', { post: .4 }], ['RUSH', .45]]],
  ['w2', [['ARRIVE', .7], ['b1', 'wide'], ['b2', 'cuW'], ['b3', 'act', { post: .6 }], ['b4', 'trio', { post: .4 }], ['RUSH', .45]]],
  ['w3', [['ARRIVE', .7], ['c1', 'wide'], ['c2', 'cuW'], ['c3', 'act', { post: .6 }], ['c4', 'trio', { post: .6 }], ['RUSH', .45]]],
  ['home2', [['ARRIVE', .7], ['z1', 'ins', { post: .3 }], ['z2', 'top', { post: .4 }], ['z3', 'cuP', { post: .2 }], ['z4', 'two', { post: .6 }], ['END', 0], ['o1', 'end', { pre: .3, post: 1.4 }]]],
];
// how each world is left (and so how the next one is entered): portal, door, page, fall, flash
export const TRANS = { home: 'portal', w1: 'page', w2: 'fall', w3: 'door' };

export const VO = {};          // id → start time
export const SHOTS = [];       // [t0, t1, shot, world, lineId|beat]
export const WIPES = [];       // [tc, half-width]
export const BEATS = {};       // `${world}.${BEAT}` → [t0, t1]
let t = 0;
for (const [w, items] of PLAN) {
  for (const it of items) {
    if (typeof it[1] === 'number') {
      const [name, d] = it;
      SHOTS.push([t, t + d, name.toLowerCase(), w, name]); BEATS[`${w}.${name}`] = [t, t + d]; t += d;
      if (name === 'RUSH') WIPES.push([t, .2, w]);
      continue;
    }
    const [id, shot, o = {}] = it, pre = o.pre ?? .15, post = o.post ?? .25, d = vdur(id);
    VO[id] = +(t + pre).toFixed(3);
    SHOTS.push([t, t + pre + d + post, shot, w, id]); t += pre + d + post;
  }
}
// the end card holds both outro lines: merge them into one shot
export const DUR = +t.toFixed(3);
export const shotAt = x => SHOTS.find(s => x >= s[0] && x < s[1]) || SHOTS[SHOTS.length - 1];
export const worldSpan = w => { const s = SHOTS.filter(x => x[3] === w); return [s[0][0], s[s.length - 1][1]]; };
export const B = (w, name) => BEATS[`${w}.${name}`];

// World tags (top-left readout): world → [code, description, background, text colour]
export const TAGS = {
  w1: ['ÉTATS-UNIS · 1845', 'LE SPARADRAP DU DOCTEUR HORACE DAY', '#3a3340', '#fff'],
  w2: ['MINNESOTA · 1925', 'LE RUBAN DE MASQUAGE DE RICHARD DREW', '#3a3340', '#fff'],
  w3: ['ÉTATS-UNIS · 1943', 'LE RUBAN GRIS DE VESTA STOUDT', '#3a3340', '#fff'],
};
// the witness of each era: [who (voice), name on the card, what they do]
export const WIT = { w1: ['DOCTEUR', 'HORACE DAY', 'MÉDECIN, INVENTEUR DU SPARADRAP'], w2: ['R. DREW', 'RICHARD DREW', 'CHERCHEUR, AMI DES PEINTRES'], w3: ['VESTA', 'VESTA STOUDT', 'OUVRIÈRE, MAMAN DE DEUX MARINS'] };
// Music cues: one per world, each one's first beat is the cut
export const CUES = PLAN.map(([w]) => { const [a, b] = worldSpan(w); return { name: w, t0: +a.toFixed(3), t1: +b.toFixed(3) }; });
