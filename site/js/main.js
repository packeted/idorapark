// Start here: put up the card, build the world behind it, then keep it running.
import { App, TIERS } from './app.js';
import { Player } from './player.js';
import { Sound } from './sound.js';
import { UI } from './ui.js';
import { GUIDE, TOWN } from './guide.js';
import { Tuner } from './tuner.js';
import { lerp } from './util.js';
const $ = (s) => document.querySelector(s), canvas = $('#world'), text = $('#loadText'), bar = $('#loadBar'), Q = new URLSearchParams(location.search);
const say = (t, k) => { text.textContent = t; bar.style.transform = `scaleX(${k})`; };
const fail = (m) => { say(m, 1); text.style.whiteSpace = 'normal'; $('.bar').hidden = true; window.__failed = m; };
/** The view behind the title: hanging over the mall as the afternoon goes gold. The still in cover/ shows where it starts, so take that again after a change here. */
const TITLE = { h: 17.6, a: [-6, 25, -148], b: [-20, 25, -160], la: [-104, 11, -214], lb: [-108, 10, -218], f: 44 };

async function start(saved) {
  let app; try { app = new App(canvas); } catch (e) { console.warn(e); fail('This browser can’t open a 3D window (WebGL 2). Try a current version of Chrome, Edge, Firefox or Safari.'); return; }
  let keep = null; try { keep = JSON.parse(localStorage.getItem('idora.quality')); } catch { /* nothing kept */ } const want = Q.get('q') || keep, fixed = TIERS[want]; if (fixed) app.tier = want;
  await Promise.race([Promise.resolve(globalThis.lettering).then(() => Promise.all(['40px "League Gothic"', '40px "Goudy Bookletter 1911"', 'italic 600 20px "Libre Franklin"'].map(f => document.fonts.load(f)))), new Promise(r => setTimeout(r, 3500))]).catch(() => {});
  try { await app.build(say); } catch (e) { console.error(e); fail('Something went wrong while building the park. Reloading the page may help.'); return; }
  const player = app.player = new Player(app), sound = app.sound = new Sound(app), ui = new UI(app, player, sound, canvas); ui.auto = !fixed; window.idora = { app, player, sound, ui }; const { cam } = app, W = app.W; let tt = 0;
  const title = (dt) => { tt += dt; const s = TITLE, u = player.calm ? 0 : .5 - .5 * Math.cos(Math.min(tt / 48, 1) * Math.PI), g = (q) => W.terr(q[0], q[2]) + q[1], p = s.a.map((v, i) => lerp(v, s.b[i], u)), l = s.la.map((v, i) => lerp(v, s.lb[i], u)), a = innerWidth / innerHeight; cam.fov = a < 1 ? 58 : s.f; cam.near = .1; cam.updateProjectionMatrix(); cam.position.set(p[0], g(p), p[2]); cam.up.set(0, 1, 0); cam.lookAt(l[0], g(l), l[2]); };
  app.hour = TITLE.h; title(0); say('Opening the park', .99); await app.warm(); for (let i = 0; i < 24; i++) app.world(.05); app.world(0, true); app.draw(true);
  const enter = (how) => { if (ui.inside) return; ui.enter(how); }; $('#tickets').onclick = (e) => { const b = e.target.closest('[data-go]'); if (b) enter(b.dataset.go); };
  if (saved?.x !== undefined) { ui.enter('gate'); player.then = null; player.black = 0; app.hour = saved.hour; player.stand(saved.x, saved.z, saved.yaw); }
  document.body.classList.remove('loading'); $('#tickets').hidden = false; if (!ui.inside) $('.ticket').focus({ preventScroll: true });
  const hash = () => { const id = location.hash.slice(1); if (GUIDE[id] || TOWN[id]) { if (!ui.inside) enter(id); else ui.travel(id); } }; addEventListener('hashchange', hash); hash(); addEventListener('resize', () => app.resize()); document.addEventListener('visibilitychange', () => sound.hush(document.hidden)); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('The graphics card dropped the picture. Reload the page to carry on.'); document.body.className = 'loading'; $('#ui').hidden = $('#tickets').hidden = true; });
  try { window.claude?.hot?.snapshot?.(() => ui.inside ? { x: player.x, z: player.z, yaw: player.yaw, hour: app.hour } : {}); } catch { /* not hosted */ }

  // The loop.
  let last = 0; const tuner = new Tuner(app);
  const frame = (now) => {
    requestAnimationFrame(frame); const raw = now - last; last = now; if (raw <= 0) return; const dt = Math.min(.05, raw / 1000); if (ui.inside) player.update(dt); else title(dt); ui.update(dt); const all = player.jump === 2 || player.jump === 1; app.world(dt, all); if (ui.inside) ui.talk.update(dt, ui.tour.on || !!ui.shot || !!ui.panel?.modal); if (all) app.post.snap = 3; if (sound.c) sound.update(dt); app.draw(all); if (ui.auto && !document.hidden) tuner.step(raw, dt);
  }; requestAnimationFrame((t) => { last = t; frame(t + .01); }); window.__ready = true;
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
