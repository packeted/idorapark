// The title of the page, set in the letters over the gate: node tools/title.mjs  ->  the drawing in the <h1> of site/index.html
// It is a drawing and not a font so that it is there with the first picture of the page. Run this again when site/js/letters.js changes; `check.mjs files` tells when the two differ.
import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { LETTERS, outline, polygon, row } from '../site/js/letters.js';
const PAGE = new URL('../site/index.html', import.meta.url), MARK = /<svg class="name"[^]*?<\/svg>/;
/** The name on a curve like the one of the wall, but set closer than over the gate, where it had to be read from across the street. */
export function title() {
  const [word, l] = row('IDORA PARK', 15, 5, 48), R = l * 1.47, turn = ([c, s]) => { const m = (s - l / 2) / R, w = LETTERS[c].w / 2; return ([x, y]) => [(x - w) * Math.cos(m) + (R + y) * Math.sin(m), (x - w) * Math.sin(m) - (R + y) * Math.cos(m)]; };
  const all = word.flatMap(q => polygon(q[0]).flat().map(turn(q))), [x0, y0] = [0, 1].map(i => Math.min(...all.map(p => p[i]))), size = [0, 1].map(i => Math.ceil(Math.max(...all.map(p => p[i])) - [x0, y0][i])), n = (p) => p.map((v, i) => +(v - [x0, y0][i]).toFixed(1)).join(' ');
  const d = word.map(q => { const t = turn(q); return outline(q[0]).map(o => 'M' + o.map(([x, y, a, b], i) => (!i ? '' : a === undefined ? 'L' : `Q${n(t([a, b]))} `) + n(t([x, y]))).join('') + 'Z').join(''); }).join('');
  return `<svg class="name" viewBox="0 0 ${size.join(' ')}" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
}
/** Whether the page has the drawing that the letters give now. */
export const fits = () => fs.readFileSync(PAGE, 'utf8').match(MARK)?.[0] === title();
if (process.argv[1] === fileURLToPath(import.meta.url)) { const page = fs.readFileSync(PAGE, 'utf8'); if (!MARK.test(page)) throw new Error('site/index.html has no <svg class="name">'); fs.writeFileSync(PAGE, page.replace(MARK, () => title())); console.log(`the title: ${title().length} characters`); }
