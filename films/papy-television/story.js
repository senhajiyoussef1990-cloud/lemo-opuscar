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
  ['w1', [['ARRIVE', .7], ['a1', 'wide'], ['a2', 'act', { pre: .1, post: .45 }], ['a3', 'cuP'], ['a4', 'zip', { post: .3 }], ['RUSH', .3]]],
  ['w2', [['ARRIVE', .7], ['b1', 'wide'], ['b2', 'ins'], ['b4', 'cuM'], ['b5', 'cuP'], ['b3', 'act', { post: .5 }], ['RUSH', .3]]],
  ['w3', [['ARRIVE', .7], ['e1', 'wide'], ['e2', 'ins'], ['e3', 'act', { post: .35 }], ['e4', 'cuP', { post: .45 }], ['RUSH', .3]]],
  ['w4', [['ARRIVE', .7], ['c1', 'wide'], ['c2', 'act'], ['c3', 'ins'], ['c4', 'cuM', { post: .35 }], ['RUSH', .3]]],
  ['w5', [['ARRIVE', .7], ['f1', 'wide'], ['f2', 'cuM'], ['f3', 'ins', { post: .3 }], ['f4', 'act', { post: .5 }], ['RUSH', .3]]],
  ['w6', [['ARRIVE', .7], ['d1', 'wide'], ['d2', 'act', { post: .5 }], ['RUSH', .3]]],
  ['home2', [['ARRIVE', .7], ['SILENCE', .4], ['z1', 'two'], ['z2', 'cuM'], ['z3', 'cuP'], ['z4', 'cuM'], ['z5', 'cuP', { post: .6 }], ['END', 0], ['o1', 'end', { pre: .3, post: 1.4 }]]],
];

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
      if (name === 'RUSH') WIPES.push([t, .2]);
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
  w1: ['ALLEMAGNE · 1884', 'LE DISQUE DE NIPKOW', '#2f5a4a', '#fff'],
  w2: ['LONDRES · 1926', 'LE GRENIER DE JOHN LOGIE BAIRD', '#7a3a2a', '#fff'],
  w3: ['PARIS · 1935', 'LA TOUR EIFFEL ÉMET', '#3a3a5a', '#fff'],
  w4: ['FRANCE · ANNÉES 1950', 'LA TÉLÉ ENTRE DANS LE SALON', '#3a3a4a', '#fff'],
  w5: ['ÉTATS-UNIS · 1956', 'LA TÉLÉCOMMANDE SANS PILES', '#2f8a7a', '#fff'],
  w6: ['FRANCE · 1967', 'LA TÉLÉ EN COULEUR', '#e8742a', '#fff'],
};
// Music cues: one per world, each one's first beat is the cut
export const CUES = PLAN.map(([w]) => { const [a, b] = worldSpan(w); return { name: w, t0: +a.toFixed(3), t1: +b.toFixed(3) }; });
