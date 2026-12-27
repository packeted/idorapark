// Every ride in the park, built and set running.
import { figure8, race, rapids } from './rides1.js';
import { scenic } from './railway.js';
import { sideshow } from './sideshow.js';
import { SWING } from './swing.js';
import { carousel, circleSwing, whirl, tickler, schooner, balloon } from './rides2.js';
import { slide } from './slide.js';
import { WW } from './rides1.js';
import { ringRail } from './kit.js';
export class Rides {
  constructor(P) { this.P = P; this.list = []; }
  *build() {
    const P = this.P, add = (r) => { this.list.push(r); this[r.id] = r; return r; };
    for (const f of [figure8, scenic, race, rapids, carousel, whirl, slide, tickler, schooner, balloon]) { add(f(P)); yield f.name; }
    const s = P.swing; add(circleSwing(P, { id: 'swing', name: 'Circle Swing', x: s.x, y: s.y, z: s.z, ...SWING }));
    const [x, z] = WW(700, 720); add(circleSwing(P, { id: 'flying', name: 'Flying Swing', x, y: P.H(x, z), z, H: 19.9, arm: 6.0, rise: 2.5, cable: 20.1, base: 2.0, neck: .70, steel: 0x8a8274, lift: 11, group: 'race', ry: .3, col: [0x2e5a72, 0xd8a23c], wMax: .60, exit: [x + 13.4, z + 7.3] })); ringRail(P, P.g('race'), x, z, 14, .4986, 2.4); sideshow(P); P.place('flying', 'Flying Swing', [x + 12.7, z + 6.9], 2); yield 'circleSwing';
  }
  update(dt, t) { for (const r of this.list) r.update(dt, t); }
}
