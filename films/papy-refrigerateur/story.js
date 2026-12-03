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
  ['home', [['k1', 'hook', { pre: .15, post: .35 }], ['h1', 'cuM', { pre: .1 }], ['BURST', .7], ['h2', 'two'], ['TITLE', 1.1], ['RUSH', .3]]],
  ['w1', [['ARRIVE', .7], ['a1', 'wide'], ['a2', 'ins'], ['a3', 'act', { post: .6 }], ['a4', 'cuP'], ['RUSH', .45]]],
  ['w2', [['ARRIVE', .7], ['b1', 'track'], ['b2', 'top'], ['b3', 'act', { post: .7 }], ['b4', 'cuP'], ['RUSH', .45]]],
  ['w3', [['ARRIVE', .7], ['c1', 'wide'], ['c2', 'ins'], ['c3', 'act', { post: .7 }], ['c4', 'two'], ['RUSH', .45]]],
  ['w4', [['ARRIVE', .7], ['e1', 'wide'], ['e2', 'act', { post: .7 }], ['e3', 'ins'], ['e4', 'cuM', { post: .4 }], ['RUSH', .45]]],
  ['home2', [['ARRIVE', .7], ['z1', 'act', { post: .4 }], ['z2', 'cuM', { post: .3 }], ['z3', 'two', { post: .6 }], ['z4', 'album', { post: .6 }], ['z5', 'cuP', { post: .4 }], ['END', 0], ['o1', 'end', { pre: .3, post: 1.4 }]]],
];
// how each world is left (and so how the next one is entered): portal, door, page, fall, flash
export const TRANS = { home: 'portal', w1: 'door', w2: 'fall', w3: 'flash', w4: 'page' };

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
  w1: ['PERSE · VERS 400 AV. J.-C.', 'LE YAKHCHAL, LA MAISON DE GLACE', '#2f5a4a', '#fff'],
  w2: ['BOSTON · 1806', 'LE COMMERCE DE LA GLACE DES LACS', '#7a3a2a', '#fff'],
  w3: ['LONDRES · 1834', 'LA MACHINE À FROID DE JACOB PERKINS', '#3a3a4a', '#fff'],
  w4: ['ÉTATS-UNIS · 1927', 'LE FRIGO À LA POMPE RONDE', '#2f8a7a', '#fff'],
};
// Music cues: one per world, each one's first beat is the cut
export const CUES = PLAN.map(([w]) => { const [a, b] = worldSpan(w); return { name: w, t0: +a.toFixed(3), t1: +b.toFixed(3) }; });
