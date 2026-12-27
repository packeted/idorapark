// Everything that is recorded, and who says it. A name is a conversation, an attendant's call (call-fig8; call-lunch-m and -w for a
// man and a woman) or the conductor's stops.
import { createHash } from 'node:crypto'; import { CAST, CALLERS, CONDUCTOR } from './cast.js'; import { TALKS, CALLS, STREETS } from '../../../public/idora-park/js/lines.js';
export const list = () => {
  const o = {}; for (const id in TALKS) { const who = {}, c = CAST[id]; let n = 0; o[id] = TALKS[id].l.map(l => ({ text: l.slice(2), who: who[l[0]] ??= c?.[n++] })); }
  for (const k in CALLS) CALLERS[k].forEach((who, i) => { o['call-' + k + (CALLERS[k].length > 1 ? '-' + 'mw'[i] : '')] = CALLS[k].map(text => ({ text, who, call: 1, pace: .95 })); });
  o.stops = Object.values(STREETS).map(text => ({ text, who: CONDUCTOR, call: 1, pace: .95 })); return o;
};
/** Changes when the words or the voices do: takes.json keeps what each recording was made from. */
export const stamp = (lines) => createHash('sha256').update(JSON.stringify(lines)).digest('hex').slice(0, 12);
