// Every ride in the park, built and set running.
import { figure8, race, rapids } from './rides1.js';
import { scenic } from './railway.js';
import { sideshow } from './sideshow.js';
import { SWING, FLYING, flyDeck } from './swing.js';
import { carousel, circleSwing, whirl, tickler, schooner, balloon } from './rides2.js';
import { slide } from './slide.js';
import { ringRail } from './kit.js';
export class Rides {
  constructor(P) { this.P = P; this.list = []; }
  *build() {
    const P = this.P, add = (r) => { this.list.push(r); this[r.id] = r; return r; };
    for (const f of [figure8, scenic, race, rapids, carousel, whirl, slide, tickler, schooner, balloon]) { add(f(P)); yield f.name; }
    const s = P.swing; add(circleSwing(P, { id: 'swing', name: 'Circle Swing', x: s.x, y: s.y, z: s.z, ...SWING }));
    const [x, z] = FLYING.at; add(circleSwing(P, { id: 'flying', name: 'Flying Swing', x, y: P.H(x, z), z, ...FLYING, exit: [x + 12.7, z + 6.9] })); flyDeck(P); ringRail(P, P.g('race'), x, z, 13.2, .4986, 2.4); sideshow(P); P.place('flying', 'Flying Swing', [x + 12, z + 6.5], 2); yield 'circleSwing';
  }
  update(dt, t) { for (const r of this.list) r.update(dt, t); }
}
