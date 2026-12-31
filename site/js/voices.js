// What people say, out loud. The recordings are made with a speech model (tools/voices): one for each conversation,
// for each attendant and for the conductor. A recording is fetched when it is about to be needed, and each line plays at its speaker's head.
import { SPOKEN } from './spoken.js';
/** Metres: how near a voice is at its full loudness, and how quickly it falls off. */
const REF = 1.5, ROLL = 1.05;

export class Voices {
  constructor(sound) { this.s = sound; this.kept = new Map(); this.mouths = []; }
  /** Two mouths for people who are talking to each other, one for the conductor, two for shouts from the Social Whirl. */
  open() { const { c, master } = this.s; this.mouths = [0, 1, 2, 3, 4].map(() => { const n = c.createPanner(), g = c.createGain(); n.panningModel = 'HRTF'; n.distanceModel = 'inverse'; n.refDistance = REF; n.rolloffFactor = ROLL; n.maxDistance = 2000; g.connect(n).connect(master); return { n, g, f: null, src: null, end: 0 }; }); }
  /** Fetch a recording ahead of its first line. The last few stay in memory. */
  load(id) {
    const { c } = this.s; if (!c || !SPOKEN[id]) return; let k = this.kept.get(id); if (k && !k.bad) { this.kept.delete(id); this.kept.set(id, k); return; }
    k = { buf: null, bad: false }; this.kept.set(id, k); fetch(`voices/${id}.m4a`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error('HTTP ' + r.status))).then(b => c.decodeAudioData(b)).then(b => { k.buf = b; }).catch(e => { k.bad = true; console.warn('voice', id, e); }); if (this.kept.size > 9) this.kept.delete(this.kept.keys().next().value);
  }
  /** Is it worth waiting for this one? */
  coming(id) { const k = this.kept.get(id); return this.s.on && !!k && !k.buf && !k.bad; }
  /** Say line i at the head of figure f, or what is left of it after so many seconds. Gives the seconds it takes, or 0 if it can't be heard. */
  say(id, i, f, mouth, loud = .62, from = 0) {
    const { c, on } = this.s, k = this.kept.get(id), l = SPOKEN[id]?.[i], m = this.mouths[mouth]; if (!on || !m || !k?.buf || !l || c.state !== 'running' || from > l[1] - .3) return 0;
    this.hush(mouth); const t = c.currentTime + .02, s = c.createBufferSource(); s.buffer = k.buf; m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(from > .1 ? 0 : loud, t); if (from > .1) m.g.gain.setTargetAtTime(loud, t, .03); s.connect(m.g); s.start(t, Math.max(0, l[0] + from - .02), l[1] - from + .12); m.src = s; m.f = f; m.far = loud > 1 ? 36 : 9; m.end = t + l[1] - from; this.place(m, true); return l[1] - from;
  }
  /** Seconds until this mouth has finished. */
  left(mouth) { const m = this.mouths[mouth]; return m?.f ? m.end - this.s.c.currentTime : 0; }
  /** Stop in the middle of a word, but not with a click. */
  hush(mouth) { const m = this.mouths[mouth], { c } = this.s; if (!m?.f) return; if (m.end > c.currentTime) { const t = c.currentTime; m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, .03); m.src.stop(t + .15); } m.f = null; }
  /** Is somebody near enough being listened to, so that the band and the crowd should draw back a little? */
  get near() { const p = this.s.app.cam.position; return this.mouths.some(m => m.f && m.end > this.s.c.currentTime && Math.hypot(m.f.x - p.x, m.f.y + 1.6 - p.y, m.f.z - p.z) < m.far); }
  place(m, now) { const { n, f } = m, t = this.s.c.currentTime, p = [f.x, f.y + 1.6 * f.s, f.z]; if (!n.positionX) { n.setPosition(...p); return; } ['positionX', 'positionY', 'positionZ'].forEach((k, i) => now ? n[k].setValueAtTime(p[i], t) : n[k].setTargetAtTime(p[i], t, .02)); }
  /** Voices go along with the people they belong to. */
  update() { const t = this.s.c.currentTime; this.mouths.forEach((m) => { if (!m.f) return; if (t > m.end + .15) m.f = null; else this.place(m); }); }
}
