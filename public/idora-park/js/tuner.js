// Keeps the picture smooth. When frames run late the picture gets smaller first; if that is not enough the quality level drops.
// Once things run smoothly again it climbs back, and waits longer after each climb that turned out to be too much.
import { TIERS } from './app.js';
const STEPS = Object.keys(TIERS); // best first

export class Tuner {
  /** app needs guess, tier, scale, quality(name) and resize(). */
  constructor(app) { Object.assign(this, { app, top: STEPS.indexOf(app.guess || app.tier), rate: 16.7, avg: 16.7, good: 0, bad: 0, wait: 3, need: 5, since: 1e9, tried: [] }); }
  /** One frame took raw milliseconds; dt is the same in seconds, capped. */
  step(raw, dt) {
    this.since += dt; if ((this.wait -= dt) > 0) { this.avg = this.rate; return; }
    this.avg += (Math.min(raw, 120) - this.avg) * .06; const { avg, rate } = this; if (avg < rate * .8) this.rate = Math.max(16.7, avg);
    if (avg > rate * 1.35) { this.bad += dt; this.good = 0; } else if (avg < rate * 1.06) { this.good += dt; this.bad = Math.max(0, this.bad - dt); } else this.good = this.bad = 0;
    if (this.bad > 1.2) this.down(); else if (this.good > this.need) this.up();
  }
  set(tier, scale, wait) { const { app } = this; app.scale = scale; if (tier !== app.tier) app.quality(tier); else app.resize(); this.wait = wait; this.good = this.bad = 0; }
  down() {
    const { app, avg, tried } = this, { tier, scale } = app, i = STEPS.indexOf(tier); if (this.since < 12) this.need = Math.min(240, this.need * 3); this.since = 1e9; tried.push({ tier, scale, avg });
    if (scale > .72) this.set(tier, scale * (avg > this.rate * 2 ? .72 : .85), 1.2); else if (i < STEPS.length - 1) this.set(STEPS[i + 1], 1, 2); else if (scale > .5) this.set(tier, scale * .85, 1.2);
    // Nothing left to cut. If an earlier step ran just as well (a screen that only shows 30 frames a second, say), go back to it and call that normal.
    else { const h = tried.find(h => h.avg <= avg * 1.05); this.tried = []; this.rate = Math.max(16.7, avg / 1.02); this.set(h.tier, h.scale, 2); }
  }
  up() {
    const { app } = this, i = STEPS.indexOf(app.tier); this.good = 0; this.tried = []; if (app.scale >= 1 && i <= this.top) return;
    this.since = 0; if (app.scale < 1) this.set(app.tier, Math.min(1, app.scale * 1.18), 1); else this.set(STEPS[i - 1], .72, 2);
  }
}
