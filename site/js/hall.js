// A seat in the Moving Pictures, five cents: slides, then the three reels the sign outside promises, a travel picture, a comic and a drama, with a pianist and an effects man.
// The room and the people in it are in hallroom.js, the comic in chase.js, the drama in signal.js, the music in cues.js. The travel picture is taken here, in the park itself.
// What was shown here is not known: all three are made up, in the manner of their time. (The park itself was filmed in April 1915, for “Mabel's Wilful Way”.)
import * as THREE from './three.js';
import { HASH, PACE, Studio } from './film.js';
import { Post } from './post.js';
import { Room, SCREEN, MINE } from './hallroom.js';
import { chase } from './chase.js';
import { signal } from './signal.js';
import { ride, comic, drama, between, TITLE } from './cues.js';
import { recital } from './music.js';
import { play as traps } from './traps.js';
import { exposureAt } from './app.js';
import { clamp, lerp, smooth, TAU } from './util.js';
const PI = Math.PI, V3 = THREE.Vector3, GOTHIC = '"League Gothic", "Oswald", "Arial Narrow", sans-serif', GOUDY = '"Goudy Bookletter 1911", Georgia, serif', W = 840, H = 600;

// ---- the travel picture ----------------------------------------------------------------------------------
/** From a train of the Scenic Railway: the stretches worth seeing, in seconds after it leaves the platform. The slow hauls between them were cut. */
const CUTS = [[8, 13], [34, 50.5], [59, 64], [76, 89.5], [136, 142], [170, 187]];
/** When the picture climbs and when it drops, in its own seconds: for the pianist and for the people on their chairs. */
const RIDE = { long: CUTS.reduce((n, [a, b]) => n + b - a, 0), up: 5, dips: [[15.2, 20.2], [28.0, 38.6], [51.4, 60.5]], hill: [40, 45.8], end: 63 };
class Phantom {
  constructor(app) {
    const R = this.R = app.rides.scenic, g = Object.assign(Object.create(R), { tr: [{ s: R.stop + .1, v: 0, hold: -1, cars: [] }], mine: null, q: {} }), n = CUTS.at(-1)[1] * 60 + 60, S = this.s = new Float32Array(n); for (let i = 0; i < n; i++) { Object.getPrototypeOf(R).step.call(g, 1 / 60); S[i] = g.tr[0].s; }
    this.app = app; this.cam = new THREE.PerspectiveCamera(54, W / H, .1, app.cam.far); this.post = new Post(app.r, 4); this.post.size(W, H); this.post.vig = .1;
  }
  /** Seconds of the film to seconds of the ride. */
  when(t) { for (const [a, b] of CUTS) { if (t < b - a) return a + t; t -= b - a; } return CUTS.at(-1)[1]; }
  place(t) { const { R, s, cam } = this, q = s[Math.min(s.length - 1, Math.round(this.when(t) * 60))], a = R.tk.at(R.wrap(q + 1.2), {}), b = R.tk.at(R.wrap(q + 6.5), {}), j = Math.floor(t * PACE), w = (k) => .006 * Math.sin(j * k); cam.position.set(a.p[0] + w(2.3), a.p[1] + 1.62 + w(3.1), a.p[2]); cam.up.set(0, 1, 0); cam.lookAt(b.p[0], b.p[1] + 1.30, b.p[2]); cam.updateMatrixWorld(); }
  /** How far the picture swings to one side and how steeply it goes down at t. */
  lean(t) { const c = CUTS.find(([a, b]) => { if (t < b - a) return true; t -= b - a; return false; }); if (!c) return [0, 0]; const { R, s } = this, f = (d) => { const i = clamp(Math.round((c[0] + t + d) * 60), 0, s.length - 1), a = R.tk.at(R.wrap(s[i]), {}).p.slice(), b = R.tk.at(R.wrap(s[i] + 1), {}).p; return [Math.atan2(a[0] - b[0], a[2] - b[2]), b[1] - a[1]]; }, a = f(-.2), b = f(.25), d = Math.atan2(Math.sin(b[0] - a[0]), Math.cos(b[0] - a[0])); return [clamp(-d * .32, -.15, .15), clamp(-b[1] * .30, -.07, .14)]; }
  /** The trains of today are out of the way while the camera runs, and the sun stands where it stood that afternoon. */
  roll(on) { const { R, app } = this; if (on === this.on) return; this.on = on; R.mesh.visible = !on; for (const u of R.units) u.hide = on; if (on) { app.clock = app.hour; app.hour = 14.8; } else { app.hour = app.clock; app.clock = undefined; } this.fresh = 2; }
  /** Whoever changes the time meanwhile changes the time outside. */
  hold() { const { app } = this, d = app.hour - 14.8; if (d) { app.clock = Math.abs(d) < .02 ? app.clock + d : app.hour; app.hour = 14.8; } }
  shoot(t, rt) { const { app, cam, post } = this; app.figs.flush(cam, app.q.near, app.q.mid); app.sun.update(cam, this.fresh > 0); post.ao = app.post.ao; post.exposure = exposureAt(app.sky.elev) * app.expo * 1.15; if (this.fresh-- > 0) post.snap = 2; post.render(app.scene, cam, app.t, rt); }
}

// ---- slides ----------------------------------------------------------------------------------------------
/** A lantern slide: painted on glass, so the colours are clear and the edges are dark. */
const glass = (c0, c1, fn) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; const G = g.createRadialGradient(W / 2, H * .45, 60, W / 2, H / 2, W * .62); G.addColorStop(0, c0); G.addColorStop(1, c1); g.fillStyle = G; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#fbf3dc'; g.lineWidth = 5; g.strokeRect(26, 26, W - 52, H - 52); g.lineWidth = 2; g.strokeRect(38, 38, W - 76, H - 76); for (const [x, y] of [[26, 26], [W - 26, 26], [W - 26, H - 26], [26, H - 26]]) { g.fillStyle = c1; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } g.textAlign = 'center'; g.textBaseline = 'middle'; fn(g); return paper(c); };
const paper = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const say = (g, t, y, s, o = {}) => { do g.font = `${o.it ? 'italic ' : ''}${s}px ${o.face || GOTHIC}`; while (g.measureText(t).width > (o.w || 680) && (s -= 2)); g.fillStyle = o.c || '#fbf3dc'; g.fillText(t, o.x || W / 2, y); };
const SLIDES = {
  welcome: () => glass('#2c5a86', '#0c1c34', g => { say(g, 'WELCOME', 170, 170, { c: '#ffe9a0' }); say(g, 'to the Moving Pictures', 288, 60, { face: GOUDY, it: 1 }); say(g, 'IDORA PARK', 408, 128); say(g, 'OAKLAND, CALIFORNIA', 502, 44); }),
  hats: () => glass('#3c7a58', '#10301f', g => {
    say(g, 'LADIES', 120, 130, { c: '#ffd9c0' }); say(g, 'kindly remove your hats.', 218, 58, { face: GOUDY, it: 1 }); g.save(); g.beginPath(); g.rect(60, 262, W - 120, 292); g.clip(); g.fillStyle = '#dfe8d8'; g.fillRect(300, 280, 240, 150); g.fillStyle = '#0a1a10'; for (const [x, k] of [[200, 1], [420, 1.04], [640, 1]]) { g.beginPath(); g.ellipse(x, 470, 36 * k, 44 * k, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x, 580, 92 * k, 74 * k, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#7a2038'; g.beginPath(); g.ellipse(420, 428, 190, 24, -.05, 0, TAU); g.fill(); g.beginPath(); g.ellipse(420, 396, 82, 46, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd98a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(350 + i * 21, 412 - (i % 2) * 9, 13, 0, TAU); g.fill(); } g.strokeStyle = '#f4ecd8'; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(480, 404); g.bezierCurveTo(545, 320, 640, 310, 612, 384); g.stroke(); g.restore(); }),
  smoke: () => glass('#8a3a34', '#2c0c10', g => { say(g, 'GENTLEMEN', 140, 140, { c: '#ffe0a8' }); say(g, 'will please not smoke.', 246, 60, { face: GOUDY, it: 1 }); g.save(); g.translate(400, 420); g.rotate(-.12); g.fillStyle = '#5a3218'; g.beginPath(); g.roundRect(-190, -24, 330, 48, 24); g.fill(); g.fillStyle = '#d8b050'; g.fillRect(-90, -25, 34, 50); g.fillStyle = '#d8d0c4'; g.beginPath(); g.roundRect(112, -24, 44, 48, 12); g.fill(); g.fillStyle = '#ff7a30'; g.fillRect(108, -20, 8, 40); g.strokeStyle = 'rgba(251,243,220,.75)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(160, -24); g.bezierCurveTo(230, -70, 120, -90, 190, -140); g.stroke(); g.restore(); g.strokeStyle = '#ffe0a8'; g.lineWidth = 14; g.beginPath(); g.moveTo(250, 500); g.lineTo(570, 330); g.stroke(); }),
  moment: () => glass('#3a5a8a', '#101c38', g => { say(g, 'ONE MOMENT PLEASE', 136, 118, { c: '#ffe9a0' }); say(g, 'while the operator changes the reel.', 236, 54, { face: GOUDY, it: 1 }); g.strokeStyle = g.fillStyle = '#fbf3dc'; g.lineWidth = 9; g.beginPath(); g.arc(330, 410, 108, 0, TAU); g.stroke(); g.beginPath(); g.arc(330, 410, 17, 0, TAU); g.fill(); g.lineWidth = 6; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3; g.beginPath(); g.arc(330 + Math.cos(a) * 60, 410 + Math.sin(a) * 60, 28, 0, TAU); g.stroke(); } g.lineWidth = 40; g.beginPath(); g.moveTo(330, 518); g.bezierCurveTo(450, 530, 480, 420, 640, 452); g.stroke(); g.strokeStyle = '#101c38'; g.lineWidth = 24; g.setLineDash([26, 8]); g.stroke(); g.setLineDash([]); }),
  shoes: () => glass('#a8803a', '#3c2408', g => { say(g, 'A. G. RADKE', 128, 124, { c: '#fff2c4' }); say(g, 'SHOES', 246, 116); g.save(); g.translate(420, 402); g.scale(1.22, 1.06); g.fillStyle = '#2a140a'; g.beginPath(); g.moveTo(-52, -98); g.lineTo(34, -98); g.bezierCurveTo(26, -40, 34, -14, 70, 6); g.bezierCurveTo(120, 24, 128, 34, 128, 52); g.lineTo(20, 54); g.bezierCurveTo(-4, 30, -22, 36, -26, 72); g.lineTo(-52, 72); g.bezierCurveTo(-66, 20, -42, -40, -52, -98); g.fill(); g.fillStyle = '#fff2c4'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(22 - i * .4 + (i > 4 ? (i - 4) * 9 : 0), -82 + i * 15, 4.5, 0, TAU); g.fill(); } g.restore(); say(g, 'Shattuck Avenue, behind the park', 520, 50, { face: GOUDY, it: 1 }); }),
  tell: () => glass('#5a4a86', '#1c1234', g => { say(g, 'If you like our show,', 160, 66, { face: GOUDY, it: 1 }); say(g, 'TELL OTHERS', 262, 124, { c: '#ffe9a0' }); say(g, 'If you do not,', 384, 60, { face: GOUDY, it: 1 }); say(g, 'TELL US', 478, 116, { c: '#ffe9a0' }); }),
  night: () => glass('#24407a', '#070d22', g => { g.fillStyle = '#fbf3dc'; for (let i = 0; i < 46; i++) { const x = 70 + (i * 197) % 700, y = 60 + (i * 131) % 200, r = 1.4 + (i % 4); g.globalAlpha = .5 + (i % 3) * .25; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(640, 158, 52, 0, TAU); g.fill(); g.fillStyle = '#1c3468'; g.beginPath(); g.arc(618, 146, 46, 0, TAU); g.fill(); say(g, 'THAT IS ALL', 300, 142); say(g, 'The show begins again in a moment.', 408, 54, { face: GOUDY, it: 1 }); say(g, 'STAY AS LONG AS YOU LIKE', 496, 50, { c: '#ffe9a0' }); }),
};
/** What people say in a silent picture has to be read. */
const caption = (text) => { const c = document.createElement('canvas'), g = c.getContext('2d'), L = text.split('\n'); c.width = W; c.height = H; g.fillStyle = '#0a0908'; g.fillRect(0, 0, W, H); g.strokeStyle = '#cfc8b8'; g.lineWidth = 3; g.strokeRect(54, 48, W - 108, H - 96); for (const [x, y] of [[54, 48], [W - 54, 48], [W - 54, H - 48], [54, H - 48]]) { g.fillStyle = '#0a0908'; g.fillRect(x - 15, y - 15, 30, 30); g.strokeRect(x - 10, y - 10, 20, 20); } g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((t, i) => say(g, t, H / 2 + (i - (L.length - 1) / 2) * 76, 62, { face: GOUDY, c: '#f2ecdc', w: 640 })); return paper(c); };

// ---- the bill --------------------------------------------------------------------------------------------
/** What is shown, in this order, then over again. show: slides and how long each stays; reel: one of the films. feel: what goes through the hall [what, when, how strongly, how long], in seconds of the film. */
const laughs = (l) => l.map(([t, k = .7, d = 2.4]) => ['laugh', t, k, d]);
const BILL = [
  { show: [['', 7.5], ['welcome', 4.5], ['hats', 8], ['smoke', 4.5]], tune: 0, lit: [[0, 1], [6, 1], [8, 0]], word: 'The whole program lasts five minutes. Your nickel is good for as long as you like.', feel: [['laugh', 18.4, .75, 2.4]], go: 'to start the first reel' },
  { reel: 'ride', word: 'Reel one, a travel picture: the park’s own Scenic Railway, from the front seat.', feel: [...RIDE.dips.flatMap(([a, b]) => [['gasp', a - .3, .9, 3.0], ['laugh', a + 2.6, .7, Math.min(4, b - a)]]), ['clap', 61.5, .6, 4]] },
  { show: [['moment', 7.5]], tune: 1, lit: [[0, 0], [1.2, .16], [6, .16], [7.3, 0]] },
  { reel: 'comic', word: 'Reel two, a comic.', feel: [...laughs([[6.5, .5], [13.0, .7], [13.6, .9], [17.5, .7], [21.9, .4], [24.9, 1, 3.6], [26.8, .9], [28.5, .7], [33, .4, 4], [37.7, .9], [47.6, 1, 3], [49.3, .7], [50.3, .8], [51.2, .8], [52.1, .9], [53, 1, 3.4], [62.7, .8], [65.4, 1, 4]]), ['gasp', 43.9, .8, 2.2], ['wild', 33, .9, 8], ['wild', 48.6, .9, 5], ['clap', 66.2, .9, 6]] },
  { show: [['shoes', 5], ['moment', 5]], tune: 2, lit: [[0, 0], [1.2, .16], [8.5, .16], [9.8, 0]] },
  { reel: 'drama', word: 'Reel three, a drama of the railroad.', feel: [['gasp', 22.4, 1, 2.6], ['gasp', 40, .7, 1.8], ['gasp', 50.2, .7, 4], ['gasp', 57.4, 1, 6.6], ['clap', 63.9, .95, 4.4], ['sad', 71, .9, 9], ['clap', 83.6, 1, 8]] },
  { show: [['tell', 5.5], ['night', 9]], tune: 1, lit: [[0, 0], [1.5, .5], [6, 1], [12.5, 1], [14.3, 0]], word: 'The show begins again in a moment.', feel: [['clap', 0, .8, 3.4]], go: 'to see it all again' },
];
const table = (T, t) => { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]]; return lerp(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0] || 1))); };
const felt = (L, k, t) => { let v = 0; for (const [n, a, s, d] of L || []) if (n === k && t > a && t < a + d) v = Math.max(v, s * smooth(a, a + .22, t) * (1 - smooth(a + d * .45, a + d, t))); return v; };

const VIEW = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D uPic,uNext; uniform vec3 uTint; uniform float uN,uFilm,uPush,uShift,uGain,uCalm,uPunch; ${HASH}
void main(){ vec2 e=(vUv-.5)*2.; vec3 c;
 if(uFilm>.5){ // film: it weaves in the gate, it has grain and dust, and somewhere it was scratched
  vec2 j=(vec2(h2(vec2(uN,3.1)),h2(vec2(uN,7.7)))-.5)*vec2(.0024,.0040)*(1.-.75*uCalm),q=(vUv-.5)*.982+.5+j; float bar=1.; if(uShift>.0005){ q.y=fract(q.y+uShift); bar=smoothstep(.0,.012,q.y)*smoothstep(1.,.988,q.y); }
  const vec3 ORTHO=vec3(.10,.42,.48); float l=dot(texture2D(uPic,q).rgb,ORTHO),s=0.; for(int i=0;i<4;i++){ float w=float(i)*1.5708+.6; s+=dot(texture2D(uPic,q+vec2(cos(w)*.0013,sin(w)*.0018)).rgb,ORTHO); } l=mix(l,s*.25,.6);
  l=mix(l,l*l*(3.-2.*l),uPunch); float g=(ns(q*vec2(420.,300.)+uN*3.7)-.5)*.12+(h2(floor(q*vec2(640.,457.))+uN)-.5)*.06; l=l*(1.+(h2(vec2(uN,1.3))-.5)*.05*(1.-uCalm))+g*(.25+l*(1.-l)*2.4); l=smoothstep(-.01,1.01,l);
  for(int i=0;i<4;i++){ vec2 d=vec2(h2(vec2(uN,11.+float(i))),h2(vec2(uN,23.+float(i)))); float k=length((q-d)*vec2(1.4,1.)+.004*sin(q.yx*90.)); l=mix(l,step(.62,d.x),smoothstep(.0040*d.y+.0008,0.,k)*.8); }
  float x=.31+.012*ns(vec2(uN*.09,1.)),y=.77+.02*ns(vec2(uN*.05,7.)); l+=.20*smoothstep(.0011,.0002,abs(q.x-x))*step(.45,ns(vec2(uN*.13,2.)))-.22*smoothstep(.0014,.0003,abs(q.x-y))*step(.62,ns(vec2(uN*.07,5.)));
  l*=bar; vec2 a=abs(e)-vec2(.955,.94); float r=length(max(a,0.))-.035; c=vec3(clamp(l,0.,1.))*uTint*smoothstep(.012,-.006,r); }
 else { float x=vUv.x+uPush*1.06; c=x<1.?texture2D(uPic,vec2(x,vUv.y)).rgb:x<1.06?vec3(0.):texture2D(uNext,vec2(x-1.06,vUv.y)).rgb; c*=.93+.07*ns(vUv*90.); }
 c*=1.02-.17*dot(e*vec2(.8,.7),e*vec2(.8,.7)); c=.235*c/(1.075-c); gl_FragColor=vec4(c*uGain,1.); }`;

/** What is heard in the hall: the piano to the left, the drums to the right, the projector behind; iron walls, and a good many people between them. */
class Ears {
  constructor(s) {
    const c = this.c = s.c, n = Math.round(c.sampleRate * .55), ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate, f = Math.exp(-t * 11) * 6000 + 500, a = 1 - Math.exp(-TAU * f / c.sampleRate); y += a * ((Math.random() * 2 - 1) * Math.exp(-t / .13) * Math.min(1, t / .006) - y); d[i] = y; } }
    this.s = s; this.dry = c.createGain(); const wet = this.wet = c.createConvolver(), g = c.createGain(); wet.buffer = ir; g.gain.value = .55; this.dry.connect(s.room); wet.connect(g).connect(s.room); this.piano = this.side(-.38, .72); this.drums = this.side(.36, .78); this.crowd = this.side(0, .66);
  }
  side(pan, v) { const { c } = this, g = c.createGain(), p = c.createStereoPanner(); p.pan.value = pan; g.gain.value = v; g.connect(p); p.connect(this.dry); p.connect(this.wet); return g; }
  /** Two recordings together, from second at. */
  play(bufs, at) { const { c } = this, g = c.createGain(), when = c.currentTime + .03; const l = bufs.map((b, i) => { if (!b || at >= b.duration) return null; const s = c.createBufferSource(), e = c.createGain(); s.buffer = b; s.connect(e).connect([this.piano, this.drums][i]); s.start(when, Math.max(0, at)); return [s, e]; }); return { t0: when - at, stop: () => { for (const q of l) if (q) { q[1].gain.setTargetAtTime(0, c.currentTime, .05); q[0].stop(c.currentTime + .3); } g.disconnect(); } }; }
  /** The claw and the shutter, fourteen pictures a second. */
  rattle(on) { const { c, s } = this, b = s.games.b?.flutter; if (!this.r && on && b) { const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); q.buffer = b; q.loop = true; q.playbackRate.value = PACE / 16; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0; q.connect(f).connect(g).connect(s.room); q.start(); this.r = { q, g }; } this.r?.g.gain.setTargetAtTime(on ? .05 : 0, c.currentTime, .12); }
  noise(k, v, pan, rate = 1, at = 0) { const { c, s } = this, b = s.games.b?.[k]; if (!b) return; const q = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); q.buffer = b; q.playbackRate.value = rate; g.gain.value = v; p.pan.value = pan; q.connect(g).connect(p).connect(this.crowd); q.start(c.currentTime + at); }
  /** What the audience lets out. */
  react(k, v) { const a = Math.random, one = (n, g, s = .06) => this.noise(n, g, (a() - .5) * .7, 1 + (a() - .5) * 2 * s, a() * .1); if (k === 'laugh') { one(v > .6 ? 'laugh' : 'titter', .62 * v); if (v > .85) one('laugh', .4, .1); } else if (k === 'gasp') one('gasp', .5 * v); else if (k === 'wild') one('shriek2', .22, .1); else if (k === 'clap') { for (let i = 0; i < 3; i++) this.noise('applause', .5 * v, [-.6, .1, .7][i], .92 + .09 * i, i * .35); if (v > .85) one('cheer', .42); } }
  close() { this.r?.q.stop(); this.r = null; for (const g of [this.dry, this.wet]) g.disconnect(); }
}

export class Hall {
  constructor(P) { Object.assign(this, { P, id: 'hall', name: 'Moving Pictures', label: 'Take a seat in the picture hall', fare: '5¢', bye: 'Leave your seat', held: false, tap: false, over: 0, turn: [0, 0], whole: true }); }
  get open() { return this.P.G.byId.gallery?.open; }
  get door() { return this.at ||= this.P.app.park.places.find(p => p.id === 'pictures'); }
  near(x, z) { const d = Math.hypot(x - this.door.x, z - this.door.z); return d < 3.6 && { k: 0, d: d * .6 }; }
  start() {
    const { P } = this, { app } = P, s = app.sound; P.me.f.on = false; this.room ||= this.build(app); Object.assign(this, { i: 0, t: 0, n: -1, sum: 0, sit: 0, buf: {}, src: null, now: null, zoom: 0, looks: [0, 0], ask: BILL[0].show[0][1] + BILL[0].show[1][1] + .5 });
    const d = this.door, e = app.ear = new THREE.Object3D(); e.position.set(d.x + 1.2, app.W.terr(d.x, d.z) + 1.3, d.z - 14); e.updateMatrixWorld(); if (s?.c) { s.indoors(true); this.ears = new Ears(s); } app.view = () => this.draw(); app.post.adapt = 0; this.enter(0); this.update(0);
  }
  stop() { const { app } = this.P; this.src?.stop(); this.src = null; this.ears?.close(); this.ears = null; this.film?.roll(false); app.sound?.c && app.sound.indoors(false); app.ear = app.view = null; app.post.adapt = 1; app.post.snap = 3; app.cam.near = .1; }
  out() { const d = this.door; return [d.x - .35, d.z + 1.2, Math.atan2(d.x + 124, d.z + 266.2)]; }
  fov() { return 50; }
  build(app) {
    const R = new Room(app), { S } = R; Object.assign(S.U, { uNext: { value: null }, uTint: { value: new V3(1, 1, 1) }, uN: { value: 0 }, uFilm: { value: 0 }, uPush: { value: 0 }, uShift: { value: 0 }, uGain: { value: 0 }, uCalm: { value: 0 }, uPunch: { value: 0 } }); const m = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN[0], SCREEN[1]), new THREE.ShaderMaterial({ uniforms: S.U, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: VIEW })); m.position.set(0, SCREEN[2], .03); m.frustumCulled = false; S.scene.add(m);
    this.studio = new Studio(app, { comic: chase, drama: signal }); this.rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); this.slides = {}; this.dark = paper(Object.assign(document.createElement('canvas'), { width: 4, height: 4 })); S.U.uPic.value = S.U.uNext.value = this.dark; return R;
  }
  slide(id) { return id ? this.slides[id] ||= SLIDES[id]() : this.dark; }
  /** How long part i of the bill lasts, and what is played to it. */
  length(i) { const b = BILL[i]; return b.reel ? TITLE + (b.reel === 'ride' ? RIDE.long : this.reel(b.reel).long) : b.show.reduce((n, [, s]) => n + s, 0); }
  notes(i) { const b = BILL[i]; return b.reel === 'ride' ? ride(RIDE) : b.reel === 'comic' ? comic() : b.reel === 'drama' ? drama() : between(this.length(i), b.tune); }
  reel(id) { return this.studio.film(id); }
  /** Work out the music of a part before it is wanted. */
  load(i) { const s = this.P.app.sound; if (!s?.c) return null; return this.buf[i] ||= (async () => { const l = this.notes(i), n = this.length(i), [a, b] = [l.filter(q => typeof q[1] !== 'string'), l.filter(q => typeof q[1] === 'string')]; return [a.length ? await recital(24000, n, a, traps) : null, b.length ? await recital(24000, n, b, traps, 3) : null]; })().catch(e => { console.warn('hall', e); return null; }); }
  enter(i) {
    const b = this.b = BILL[i]; if (i) this.ask = Math.min(this.ask, this.sit + .2); this.src?.stop(); this.src = null; this.i = i; this.t = 0; this.n = -1; this.len = this.length(i); this.beats = this.hands(i); this.cue = [...b.feel || []].sort((x, y) => x[1] - y[1]); const mine = this.pass = {}; this.load(i)?.then(q => { if (q && this.pass === mine && this.ears) this.src = this.ears.play(q, this.t); }); setTimeout(() => { if (this.pass === mine) this.load((i + 1) % BILL.length); }, 900);
    if (b.reel === 'ride') (this.film ||= new Phantom(this.P.app)).roll(true); else this.film?.roll(false); if (!b.reel) for (const [id] of b.show) this.slide(id);
  }
  /** What the pianist's hands and the effects man do, by the clock. */
  hands(i) { const l = this.notes(i), by = (f) => l.filter(f).sort((a, b) => a[0] - b[0]), keys = (q) => typeof q[1] !== 'string'; return [by(q => keys(q) && q[2] < 58), by(q => keys(q) && q[2] >= 58), by(q => !keys(q))]; }
  at1(l, t) { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m][0] <= t) a = m + 1; else b = m; } return l[a - 1]; }
  press() { if (this.t > .8) this.enter((this.i + 1) % BILL.length); }
  get T() { return this.b.reel ? this.t - TITLE : this.t; }
  update(dt) {
    const { P, b, room } = this, { app } = P, c = app.sound?.c; if (c && !this.ears && app.sound.on) { app.sound.indoors(true); this.ears = new Ears(app.sound); this.enter(this.i); } this.sum += dt; this.sit += dt; this.t = this.src && app.sound.on && c.state === 'running' ? Math.max(this.t, c.currentTime - this.src.t0) : this.t + dt; if (this.t >= this.len) { this.enter((this.i + 1) % BILL.length); return; }
    const { t, T } = this, U = room.S.U, reel = b.reel, kick = this.kick ||= [0, 0]; this.zoom += ((reel ? 1 : 0) - this.zoom) * (1 - Math.exp(-dt * .9));
    if (this.ears) { this.ears.rattle(!!reel); while (this.cue.length && T > this.cue[0][1] + .12) { const [k, a, v] = this.cue.shift(); if (T < a + .9) this.ears.react(k, v); } }
    const mood = (k, lag) => felt(b.feel, k, T - lag); if (reel === 'ride') { this.film.hold(); const l = T > 0 ? this.film.lean(T) : [0, 0], q = 1 - Math.exp(-dt * 6); kick[0] += (l[0] - kick[0]) * q; kick[1] += (l[1] - kick[1]) * q; this.film.place(Math.max(0, T)); const C = app.cam, F = this.film.cam; C.position.copy(F.position); C.quaternion.copy(F.quaternion); } else kick[0] = kick[1] = 0;
    room.people(this.sit, dt, this.sit - this.ask, mood, kick); const h = this.beats, k = (l, d) => { const q = this.at1(l, t + .03); return q ? [q[2], t - q[0]] : [d, 9]; }, x = this.at1(h[2], t + .02); room.music(this.sum, dt, [k(h[0], 43), k(h[1], 72)], x && [x[1], t - x[0], x[4] || x[3] || .3]);
    U.uT.value = this.sum; U.uLit.value.set(b.lit ? table(b.lit, t) : 0, 1, 1, 1); U.uCalm.value = P.p.calm ? 1 : 0; this.screen(U); this.look(dt);
  }
  /** What is on the screen. */
  screen(U) {
    const { b, t, T } = this, lamp = (g) => { U.uGain.value = g; U.uScreen.value = 3.0 * g; }; U.uTint.value.set(1, 1, 1); U.uShift.value = U.uPush.value = 0;
    if (!b.reel) { U.uFilm.value = 0; let s = t, i = 0; while (i < b.show.length - 1 && s > b.show[i][1]) s -= b.show[i++][1]; const next = b.show[i + 1], p = next?.[0] && b.show[i][0] ? smooth(b.show[i][1] - .45, b.show[i][1], s) : 0; U.uPic.value = this.slide(b.show[i][0]); U.uNext.value = next ? this.slide(next[0]) : this.dark; U.uPush.value = p; lamp(b.show[i][0] ? (i && b.show[i - 1][0] ? 1 : smooth(.0, .5, s)) * (next ? 1 : 1 - smooth(this.len - .5, this.len - .1, t)) : 0); return; }
    const F = b.reel === 'ride' ? null : this.reel(b.reel); U.uFilm.value = 1; const n = Math.floor(t * PACE); if (n !== this.n) { this.n = n; U.uN.value = n % 4096; const card = F?.cards?.find(([a, z]) => T >= a && T < z); this.pic = T < 0 ? (this.ttl ||= {})[b.reel] ||= this.title(F || { title: 'A RIDE AT\nIDORA PARK', sub: 'Taken from the front seat' }) : card ? card.pic ||= caption(card[2]) : null; if (!this.pic) this.want = T; }
    U.uPic.value = this.pic || this.rt.texture; const night = F?.blue?.(T), title = !!this.pic; if (b.reel === 'drama') U.uTint.value.set(...(title ? [1, .93, .80] : night ? [.52, .74, 1.0] : [1, .86, .60])); else if (b.reel === 'ride') U.uTint.value.set(1, .95, .84); U.uPunch.value = b.reel === 'ride' && !title ? .8 : 0;
    if (b.reel === 'comic') U.uShift.value = .30 * (1 - smooth(1.55, 1.85, t)) * smooth(0, .01, t); lamp(smooth(0, .25, t) * (1 - smooth(this.len - .35, this.len - .05, t)));
  }
  title(F) { const t = this.studio.title(F); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }
  /** The visitor's eye: a chair in the sixth row. Whoever moves the pointer to the edge looks round the hall. */
  look(dt) {
    const { P, room } = this, C = room.S.cam, z = smooth(0, 1, this.zoom), a = P.app.cam.aspect, calm = P.p.calm, b = calm ? 0 : 1, edge = (v) => Math.sign(v) * smooth(.25, 1, Math.abs(v)), L = this.looks, q = 1 - Math.exp(-dt * 4); L[0] += (edge(P.x) - L[0]) * q; L[1] += (edge(P.y) - L[1]) * q; const far = Math.max(Math.abs(L[0]), Math.abs(L[1])), w = lerp(5.9, 4.75, z), h = lerp(4.6, 3.6, z), d = MINE[1] - .1; C.aspect = a; C.fov = lerp(2 * Math.atan(Math.max(h, w / a) / 2 / d) * 180 / PI, 48, smooth(.1, 1, far)); C.near = .08; C.updateProjectionMatrix();
    C.position.set(MINE[0] - .12 + b * .006 * Math.sin(this.sum * .7), 1.38 + b * .004 * Math.sin(this.sum * 1.3), MINE[1]); const to = [0, lerp(2.62, 2.98, z), 0], yaw = Math.atan2(C.position.x - to[0], C.position.z), pit = Math.atan2(to[1] - C.position.y, d); C.rotation.set(pit + L[1] * (L[1] > 0 ? .30 : .42), yaw - L[0] * .85, 0, 'YXZ'); C.updateMatrixWorld();
  }
  draw() {
    const { P, room, b } = this, { app } = P, p = app.post, { S } = room; app.r.info.reset(); if (this.want !== undefined) { const t = this.want; this.want = undefined; if (b.reel === 'ride') this.film.shoot(t, this.rt); else if (b.reel) this.studio.shoot(this.reel(b.reel), t, this.rt); } S.flush(); p.exposure = 1; p.adapt = 0; p.render(S.scene, S.cam, app.t); return true;
  }
  hud() { const { b, t } = this, w = t < 8 ? b.word || '' : ''; return { word: w, act: t > .8 && (b.go || (b.reel ? 'for the next reel' : 'to go on')), hush: true }; }
}
