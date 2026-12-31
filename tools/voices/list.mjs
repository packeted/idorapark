// Everything that is recorded, and who says it: part, the letter of lines.js, and who, the voice of cast.js. A name is a conversation, a few words in passing (by-hungry), an attendant's call (call-fig8; call-lunch-m and -w for a
// man and a woman), the conductor's stops, the company on the Social Whirl (whirl-gale, and whirl-cries for all it shouts), a scene of the play (stage-story), or the balloon ascension (ascent).
import { createHash } from 'node:crypto'; import { CAST, CALLERS, CONDUCTOR, COMPANY, PLAYERS, FLYERS } from './cast.js'; import { TALKS, PASSING, CALLS, STREETS, WHIRL, CRIES, PENNY, STAGE, ASCENT } from '../../site/js/lines.js';
export const list = () => {
  const o = {}, T = { ...TALKS, ...PENNY, ...Object.fromEntries(Object.entries(PASSING).map(([k, t]) => ['by-' + k, t])) }; for (const id in T) { const who = {}, c = CAST[id]; let n = 0; o[id] = T[id].l.map(l => ({ part: l[0], text: l.slice(2), who: who[l[0]] ??= l[0] === 'C' ? CONDUCTOR : c?.[n++] })); }
  for (const k in CALLS) CALLERS[k].forEach((who, i) => { o['call-' + k + (CALLERS[k].length > 1 ? '-' + 'mw'[i] : '')] = CALLS[k].map(text => ({ part: '-', text, who, call: 1, pace: .95 })); });
  for (const id in WHIRL) o['whirl-' + id] = WHIRL[id].map(l => ({ part: l[0], text: l.slice(2), who: COMPANY[l[0]] }));
  for (const id in STAGE) o['stage-' + id] = STAGE[id].map(l => ({ part: l[0], text: l.slice(2), who: PLAYERS[l[0]] }));
  o.ascent = ASCENT.map(([, who, text]) => ({ part: who, text, who: FLYERS[who], call: 1, pace: who === 'S' ? 1 : .95 }));
  o['whirl-cries'] = Object.values(CRIES).map(l => ({ part: l[0], text: l.slice(2), who: COMPANY[l[0]], call: 1, ...(l[0] === 'B' ? { pace: .95 } : { cry: 1.06 }) }));
  o.stops = Object.values(STREETS).map(text => ({ part: 'C', text, who: CONDUCTOR, call: 1, pace: .95 })); return o;
};
/** Changes when the words or the voices do: takes.json keeps what each recording was made from. */
export const stamp = (lines) => createHash('sha256').update(JSON.stringify(lines, (k, v) => k === 'part' ? undefined : v)).digest('hex').slice(0, 12);
