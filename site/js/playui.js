// The panel of a game the visitor plays: the score, what is left, what to do next, and the ring that shows where the shot will go.
import { clamp } from './util.js';
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

export class PlayUI {
  constructor(ui) { this.ui = ui; this.play = ui.p.play; this.id = null; this.words = []; }
  get g() { return this.play.now; }
  open() {
    this.close(); const { g } = this; if (!g) return; this.e = el(`<section id="play" aria-label="${g.name}"><h2>${g.name}</h2><div class="score"><b></b><span></span></div><div class="shots" aria-hidden="true"></div><div class="gauge" hidden><i class="good"></i><i class="hand"></i></div><p class="word" role="status"></p><p class="act"></p><p class="best"></p></section>`); this.ring = el(`<div id="aim" class="${g.aim || ''}" aria-hidden="true"></div>`); this.ring.hidden = !g.aim; this.ui.root.prepend(this.ring); this.ui.root.append(this.e); document.body.classList.add('play'); document.body.classList.toggle('aims', !!g.aim); this.was = {}; this.update();
  }
  /** During a film or a concert the panel goes away until there is something new on it or the visitor stirs. */
  hush(on) { const p = this.play, now = performance.now(), k = [p.x, p.y, this.was.word, this.was.big, this.g.held].join(); if (k !== this.stir) { this.stir = k; this.stirred = now; } this.put('hush', !!on && now - this.stirred > 4500, v => this.e.classList.toggle('hush', v)); }
  close() { this.e?.remove(); this.ring?.remove(); this.c?.remove(); this.c = null; for (const w of this.words) w.e.remove(); this.words = []; this.e = this.ring = null; document.body.classList.remove('play', 'aims'); }
  /** A card out of a machine, to read or to look at. */
  paper(c) { const t = (k, s) => s ? `<p class="${k}">${s}</p>` : '', e = el(`<section id="card" class="${c.kind}" role="dialog" aria-label="${c.title || 'A letter'}">${c.title && !c.img ? `<h2>${c.title}</h2>` : ''}${t('lead', c.lead)}${t('text', c.text)}${t('sign', c.sign)}${c.img ? t('title', c.title) : ''}${t('note', c.note)}</section>`); if (c.img) { c.img.setAttribute('role', 'img'); c.img.setAttribute('aria-label', c.title); e.prepend(c.img); } return e; }
  /** Write only what has changed. */
  put(k, v, fn) { if (this.was[k] !== v) { this.was[k] = v; fn(v); } }
  update() {
    const { e, g, play } = this; if (!e || !g) return; const h = g.hud(), q = (s) => e.querySelector(s), touch = this.ui.touch, W = innerWidth, H = innerHeight;
    this.put('name', g.name, v => { q('h2').textContent = v; e.setAttribute('aria-label', v); }); this.put('big', h.big ?? '', v => { q('.score b').textContent = v; }); this.put('unit', h.unit || '', v => { q('.score span').textContent = v; }); this.put('word', h.word || '', v => { q('.word').textContent = v; }); const C = play.card, more = C ? 'to put it in your pocket' : h.again; this.put('act', more || h.act || '', v => { q('.act').textContent = !v ? '' : more ? (touch ? 'Tap ' : 'Click ') + v + '.' : (touch ? g.touch || (g.aim ? 'Drag to aim, let go ' : 'Tap ') : g.click || 'Click ') + v + '.'; }); this.put('card', C, v => { this.c?.remove(); this.c = v ? this.paper(v) : null; if (v) this.ui.root.append(this.c); }); this.put('best', h.best || '', v => { q('.best').textContent = v ? 'Your best: ' + v : ''; });
    this.put('shots', h.of ? (h.shots || []).join() + '/' + h.of : '', v => { q('.shots').innerHTML = v ? Array.from({ length: h.of }, (_, i) => `<i class="${i < h.shots.length ? h.shots[i] ? 'hit' : 'miss' : ''}"></i>`).join('') : ''; });
    this.hush(h.hush); const G = q('.gauge'); this.put('gauge', !!h.gauge, v => { G.hidden = !v; }); if (h.gauge) { this.put('good', h.gauge.good, v => { G.firstChild.style.cssText = `left:${v[0] * 100}%;width:${(v[1] - v[0]) * 100}%`; }); G.lastChild.style.left = clamp(h.gauge.at) * 100 + '%'; }
    if (g.aim) { const [x, y] = play.spot; this.ring.style.transform = `translate(${((x + 1) / 2 * W).toFixed(1)}px,${((1 - y) / 2 * H).toFixed(1)}px)`; this.put('ready', g.wait > 0 || g.over ? 1 : 0, v => { this.ring.classList.toggle('wait', !!v); }); }
    for (const m of play.marks) if (!m.e) { m.e = el(`<span class="mark" aria-hidden="true">${m.text}</span>`); this.ui.root.prepend(m.e); this.words.push(m); } this.words = this.words.filter(m => { if (m.t >= 1.05) { m.e.remove(); return false; } const [x, y] = play.show(m.p); m.e.style.cssText = `transform:translate(${((x + 1) / 2 * W).toFixed(1)}px,${((1 - y) / 2 * H - 14 - m.t * 46).toFixed(1)}px);opacity:${clamp((1.05 - m.t) * 3)}`; return true; });
  }
  // ---- fingers and mouse -------------------------------------------------------------------------
  /** A finger hides what is under it, so it aims a little above itself and acts when it is lifted; the mouse acts when it is pressed. */
  at(e) { const up = e.pointerType === 'touch' && this.g.aim ? 64 : 0; this.play.x = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); this.play.y = clamp(1 - (e.clientY - up) / innerHeight * 2, -1, 1); }
  down(e) { if (this.id !== null || !this.g) return; if (this.was.hush && e.pointerType === 'touch') { this.stir = ''; return; } /* the first tap only brings the panel back */ this.id = e.pointerId; if (document.pointerLockElement !== e.target) this.at(e); if (e.pointerType !== 'touch' || !this.g.aim || this.g.hold) this.play.press(); }
  move(e) { if (!this.g) return; if (document.pointerLockElement === this.ui.canvas) { this.play.x = clamp(this.play.x + e.movementX / innerWidth * 2, -1, 1); this.play.y = clamp(this.play.y - e.movementY / innerHeight * 2, -1, 1); } else if (e.pointerType !== 'touch' || e.pointerId === this.id) this.at(e); }
  up(e) { if (e.pointerId !== this.id) return; this.id = null; if (e.type === 'pointerup' && e.pointerType === 'touch' && this.g?.aim && !this.g.hold) this.play.press(); this.play.release(); }
}
