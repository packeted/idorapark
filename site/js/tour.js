// The tour: a day at the park in sixteen shots.
import * as THREE from './three.js';
import { lerp, smooth, clamp } from './util.js';
/** h hour (from, to), d seconds, a/b camera from and to (metres above ground), la/lb what it looks at, f lens, t words. `on` follows something that moves. */
export const SHOTS = [
  { h: [8.6, 8.8], d: 13, a: [120, 95, 40], b: [60, 62, -40], la: [-140, 0, -210], lb: [-130, 4, -205], f: 46, t: 'North Oakland, a summer morning around 1912. Between Telegraph and Shattuck lie seventeen acres built for one purpose: to fill streetcars on weekends.' },
  { h: [9.6, 9.7], d: 12, a: [-275.4, 2.5, -158], b: [-275.2, 2.0, -173], la: [-280.5, 2.6, -205], lb: [-277.5, 3.0, -206], f: 54, t: 'The company that owned the park also ran the cars. A nickel took you down Shattuck Avenue, and a dime took you through the gate.' },
  { h: [10.4, 10.5], d: 11, on: 'star', t: 'Cars like this one came new from St. Louis in 1911.' },
  { h: [11.2, 11.3], d: 11, clear: [0, -175], a: [14, 1.8, -160], b: [7, 2.6, -171], la: [-14, 4.2, -178], lb: [-16, 4, -178], f: 56, t: 'The main gate on Telegraph Avenue: rose stucco, red tile, admission ten cents.' },
  { h: [11.6, 11.8], d: 12, a: [-26, 2.2, -181], b: [-46, 3.4, -186], la: [-80, 5, -194], lb: [-86, 6, -196], f: 52, t: 'Lanterns and willows line the mall. At the end stands the theatre, home of the Idora Park Opera Company.' },
  { h: [14.0, 14.2], d: 13, a: [-116, 6.2, -219], b: [-126, 9.5, -228], la: [-164, 7, -233], lb: [-166, 6, -236], f: 48, t: 'The Mountain Slide was canvas over a wooden frame. You rode up inside the rock and came down around the outside.' },
  { h: [14.4, 14.5], d: 14, on: 'fig8', t: 'The Figure 8 Toboggan opened in 1906. The 1911 survey draws its course to scale, and a photograph of 1910 gives the heights.' },
  { h: [15.0, 15.2], d: 12, a: [-87.8, 7.0, -281.6], b: [-84.4, 3.9, -289.6], la: [-73, 3.4, -306], lb: [-73.4, 3.7, -308], f: 52, t: 'The band plays in the amphitheatre. After the earthquake of 1906, the refugee camp in this park held as many as 2,500 people.' },
  { h: [15.8, 16.0], d: 12, a: [-78.5, 4.6, -134], b: [-72.5, 2.5, -127.5], la: [-85, 8.4, -108], lb: [-86, 9.8, -107], f: 58, t: 'The circle swing carried its six boats from a steel tower more than sixty feet high.' },
  { h: [16.4, 16.6], d: 14, on: 'ascent', t: 'Frank Hamilton went up here under a bag of hot smoke in 1909 and 1911. He hung from a bar by his knees, then came down by parachute.' },
  { h: [17.2, 17.5], d: 13, on: 'scenic', t: 'L.A. Thompson’s Scenic Railway ran the whole length of 56th Street, with a brakeman aboard.' },
  { h: [18.9, 19.15], d: 13, a: [-236, 78, -290], b: [-236, 84, -276], la: [-700, 34, -430], lb: [-800, 40, -500], f: 50, t: 'From the captive balloon you could watch the sun go down over the bay and the Golden Gate.' },
  { h: [20.0, 20.2], d: 12, a: [-54, 2.2, -128], b: [-60, 2.4, -130], la: [-50, 3.4, -110], lb: [-56, 3.6, -108], f: 58, t: 'Then the lights came on. The park burned so much electricity that it needed a new power system in 1907.' },
  { h: [20.4, 20.6], d: 14, on: 'lamb', t: 'In the evening Ferris Hartman’s company played musical comedy on the big stage. On July 17, 1912, it was “Mary’s Lamb”.' },
  { h: [21.4, 21.5], d: 13, a: [-24, 1.9, -179], b: [-38, 2.3, -183], la: [-80, 4.6, -194], lb: [-86, 5, -196], f: 54, t: 'Idora Park closed around the end of 1928. It was pulled down the next year for the storybook houses that stand here now.' },
  { h: [21.6, 21.7], d: 13, a: [-60, 24, -120], b: [-30, 60, -60], la: [-120, 2, -220], lb: [-130, 0, -220], f: 50, t: 'The gates are open. Go in and look around.' },
];
export class Tour {
  constructor(app, player) { this.app = app; this.p = player; this.i = -1; }
  start(say, end) { this.say = say; this.end = end; this.hour0 = this.app.hour; this.p.cut(() => { this.p.release(); this.p.mode = 'still'; this.on = true; this.app.crowd.room = 6; /* nobody walks through the lens */ this.shot(0); }); }
  shot(i) { this.i = i; this.t = 0; this.cue = false; const s = SHOTS[i]; this.app.hour = s.h[0]; this.cutting = false; this.say(s.t); if (s.on === 'fig8' || s.on === 'scenic') { const R = this.app.rides[s.on], T = R.tr[0]; R.tr.forEach((O, j) => { O.s = R.wrap(R.stop + R.tk.len * j / R.tr.length); O.v = 4; O.hold = -1; }); T.s = R.wrap(R.stop + R.tk.len * (s.on === 'fig8' ? .30 : .27)); T.v = 5; } if (s.clear) for (const c of this.app.transit.cars) { const e = c.m.elements, d = Math.hypot(e[12] - s.clear[0], e[14] - s.clear[1]), g = (e[12] - s.clear[0]) * -e[8] + (e[14] - s.clear[1]) * -e[10]; if (d < 150) { if (g < -45) c.hold = Math.max(c.hold, 12); else if (g < 45) { c.s += 95; c.next = null; } } } if (s.on === 'star') { const c = this.app.transit.star, L = this.app.transit.lanes[c.lane], a = L.stops.find(q => q.name === 'Idora Park'); if (a) { c.s = a.s - 150; c.v = 7; c.hold = 0; c.next = null; } } this.jump = true; }
  stop() { this.on = false; this.app.crowd.room = 0; this.end?.(); }
  update(dt) {
    if (!this.on) return; const s = SHOTS[this.i], cam = this.app.cam, W = this.app.W; this.t += dt; const u = clamp(this.t / s.d), e = u * u * (3 - 2 * u) * .5 + u * .5; this.app.hour = lerp(s.h[0], s.h[1], u); const V = (a, b) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)], G = (q) => [q[0], W.terr(q[0], q[2]) + q[1], q[2]]; let p, l, f = s.f || 50;
    if (s.on === 'star') { const c = this.app.transit.star, m = c.m.elements; const a = .20 + u * .36, r = 16; p = [m[12] - m[8] * Math.cos(a) * r - m[0] * Math.sin(a) * r, 0, m[14] - m[10] * Math.cos(a) * r - m[2] * Math.sin(a) * r]; p[1] = W.terr(p[0], p[2]) + 2.6 + u * 1.2; l = [m[12], m[13] + 1.7, m[14]]; f = 50; }
    else if (s.on === 'ascent') { const A = this.app.ascent, r = 1.7 + u * .8; if (A.on && !this.cue) { A.turnTo(97); this.cue = true; } const c = A.eye; p = [c[0] + Math.sin(r) * 5, c[1] + 1.1, c[2] + Math.cos(r) * 5]; l = [c[0], c[1] + .3, c[2]]; f = 58; } // up beside him while he does his tricks
    else if (s.on === 'lamb') { const S = this.app.crowd.show; if (S.evening && !this.cue) { S.turnTo(1); this.cue = true; } const [x, z] = S.at(lerp(-4.4, -1.2, e), lerp(9.4, 6.4, e)), [X, Z] = S.at(lerp(.6, 0, e), -1.4); p = [x, S.y + lerp(1.9, 1.5, e), z]; l = [X, S.y + 1.35, Z]; f = 50; } // the cadets march in
    else if (s.on) { const R = this.app.rides[s.on], m = R.tr[0].cars[0].m, v = new THREE.Vector3(0, 1.75, .9).applyMatrix4(m), q = new THREE.Vector3(0, 1.1, -7).applyMatrix4(m); p = v.toArray(); this.L = this.L && !this.jump ? this.L.map((o, i) => lerp(o, q.toArray()[i], 1 - Math.exp(-dt * 9))) : q.toArray(); l = this.L; f = 66; }
    else { p = G(V(s.a, s.b)); l = G(V(s.la, s.lb)); }
    if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } if (cam.near !== .1) { cam.near = .1; cam.updateProjectionMatrix(); } const a = cam.aspect; if (a < 1) { const F = Math.min(84, f / Math.pow(a, .55)); cam.fov = F; cam.updateProjectionMatrix(); } cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...l); this.p.x = p[0]; this.p.z = p[2]; this.jump = false;
    if (this.t > s.d - .25 && !this.cutting) { this.cutting = true; if (this.i + 1 < SHOTS.length) this.p.cut(() => this.shot(this.i + 1)); else this.stop(); }
  }
}
