// The whole world in one object: built step by step so the page can show progress, then drawn one frame at a time.
import * as THREE from './three.js';
import { makeTextures } from './tex.js';
import { face } from './crag.js';
import { G, uberMaterial, Sun, lightVolume, setTerrain } from './mat.js';
import { Sky } from './sky.js';
import { Post } from './post.js';
import { World, NEAR } from './world.js';
import { Ground, farLand } from './ground.js';
import { Signs, Bulbs, Wires } from './fit.js';
import { fillNear, FarTown } from './suburb.js';
import { Town } from './town.js';
import { Trees } from './trees.js';
import { Park } from './park.js';
import { Rides } from './rides.js';
import { Transit } from './transit.js';
import { makeFigures } from './people.js';
import { Nav } from './nav.js';
import { Crowd } from './crowd.js';
import { Games } from './games.js';
import { pennies } from './pennies.js';
import { Company } from './whirl.js';
import { Traffic } from './traffic.js';
import { Fares } from './fares.js';
import { Animals } from './animals.js';
import { Volcano } from './volcano.js';
import { Ascent } from './ascent.js';
import { Gaze } from './gaze.js';
import { Doings } from './doings.js';
import { Juggler } from './juggler.js';
import { Trade } from './trade.js';
import { clamp, lerp } from './util.js';

/** What each quality level draws. px caps the picture's megapixels; near/mid/far are how close people must be for each level of detail. */
export const TIERS = {
  best:  { px: 5.2, dpr: 2,   shadow: 2048, far: 12, trees: 85, grass: 42000, ao: true,  near: 15, mid: 52, people: 420, crowd: 1,   traffic: 1,   detail: 150, msaa: 4 },
  good:  { px: 2.4, dpr: 1.5, shadow: 2048, far: 16, trees: 62, grass: 24000, ao: true,  near: 11, mid: 38, people: 300, crowd: .8,  traffic: .8,  detail: 115, msaa: 4 },
  light: { px: 1.1, dpr: 1,   shadow: 1024, far: 24, trees: 40, grass: 7000,  ao: false, near: 6,  mid: 22, people: 170, crowd: .5,  traffic: .5,  detail: 70,  msaa: 2, lean: true },
};
/** A first guess from the graphics chip's name; the frame clock corrects it later. */
export function guessTier(gl) {
  const touch = matchMedia('(pointer: coarse)').matches, x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (/SwiftShader|llvmpipe|Software|Basic Render/i.test(n)) return 'light'; if (touch) return /Apple M\d|RTX/i.test(n) ? 'good' : 'light';
  if (/Apple M\d+ (Pro|Max|Ultra)|RTX|RX (6|7|8|9)\d{3}|Radeon Pro/i.test(n)) return 'best'; if (/Apple M\d|GTX|RX \d|Arc|Radeon/i.test(n)) return 'good'; return /Intel|Mali|Adreno|PowerVR/i.test(n) ? 'light' : 'good';
}
const EXPO = [[-18, 5.0], [-9, 4.4], [-5, 3.2], [-2, 2.1], [1, 1.45], [5, 1.05], [14, .74], [30, .60], [80, .56]];
export const exposureAt = (e) => { let i = 0; while (i < EXPO.length - 2 && e > EXPO[i + 1][0]) i++; const [a, b] = [EXPO[i], EXPO[i + 1]]; return lerp(a[1], b[1], clamp((e - a[0]) / (b[0] - a[0]))); };

export class App {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); this.canvas = canvas;
    r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog(0xffffff, 1, 1e5); this.cam = new THREE.PerspectiveCamera(60, 1.6, .1, 45000);
    this.t = 0; this.hour = 14.5; this.flow = 0; this.music = true; this.budget = 3; this.expo = 1; this.tier = this.guess = guessTier(r.getContext()); this.scale = 1; this.log = [];
  }
  /** Everything there is to build, in order. Yields a caption and how far along we are. */
  *steps(W) {
    const { r, scene } = this, tier = TIERS[this.tier]; Object.assign(this, { W, THREE, G });
    yield ['Mixing the paint', .02]; const tx = makeTextures(r, this.face); G.tA.value = tx.albedo; G.tB.value = tx.normal; setTerrain(W);
    yield ['Setting the sun over the bay', .10]; const sun = this.sun = new Sun(scene, tier.shadow), sky = this.sky = new Sky(r, scene); this.post = new Post(r, tier.msaa); const mat = this.mat = uberMaterial();
    yield ['Grading the ground', .14]; const ground = this.ground = new Ground(scene, W), fit = this.fit = { signs: new Signs(4096, 3328), town: new Signs(4096, 3328), bulbs: new Bulbs(), wires: new Wires(), townLamps: [] };
    yield ['Raising ' + W.surveyed.toLocaleString('en-US') + ' surveyed buildings', .20]; const town = this.town = new Town(scene, W, ground, mat, fit); for (const _ of town.buildFar()) yield null;
    yield ['Paving Shattuck and Telegraph', .38]; town.streets(); town.tanks(); town.landmarks();
    yield ['Opening the gate at Telegraph', .42]; const park = this.park = new Park(scene, W, ground, mat, fit); for (const _ of park.raise()) yield null;
    const names = { figure8: 'Bolting up the Figure 8 Toboggan', scenic: 'Laying the Scenic Railway', race: 'Charging the race cars', rapids: 'Filling the Rapids', carousel: 'Carving the carousel horses', whirl: 'Polishing the Social Whirl', slide: 'Plastering the Mountain Slide', tickler: 'Padding the Tickler', schooner: 'Hitching the Prairie Schooner', balloon: 'Inflating the balloon', circleSwing: 'Rigging the swings' };
    const rides = this.rides = new Rides(park); let k = 0; for (const n of rides.build()) yield [names[n] || 'Raising the rides', .50 + .012 * k++];
    yield ['Running out the Shattuck Avenue cars', .64]; const transit = this.transit = new Transit(scene, W, town, fit, mat); for (const _ of transit.build()) yield null;
    yield ['Letting in the crowd', .70]; const figs = this.figs = makeFigures(scene), nav = this.nav = new Nav(park, W, town), crowd = this.crowd = new Crowd({ scene, P: park, W, nav, rides, transit, figs, mat }); for (const _ of crowd.build(tier.crowd)) yield null;
    yield ['Loading the rifles', .78]; const games = this.games = new Games({ scene, P: park, W, nav, crowd, figs }); for (const _ of games.build(tier.crowd)) yield null; crowd.say = (...a) => games.say(...a); pennies(games); this.whirl = new Company({ P: park, ride: rides.whirl, crowd, figs, games }).build();
    yield ['Feeding the bears', .80]; this.animals = new Animals({ scene, P: park, W, nav, crowd, figs, mat, games, app: this }); this.act = new Juggler({ scene, P: park, crowd, mat, games, app: this }); const traffic = this.traffic = new Traffic({ scene, W, P: park, crowd, figs, transit, mat }); for (const _ of traffic.build(tier.traffic)) yield null;
    this.volcano = new Volcano({ app: this, scene, P: park, games, crowd }); this.ascent = new Ascent({ app: this, scene, P: park, games, crowd, nav }); this.gaze = crowd.gaze = new Gaze(this); this.doings = new Doings(this); crowd.trade = new Trade({ P: park, crowd, nav, games, scene }); yield ['Painting the signs', .85]; ground.finish(scene, [park.pit]); ground.grass(scene); farLand(scene, W); fit.signs.build(scene); fit.town.build(scene); for (const c of transit.cars) c.sign.material = fit.signs.mat; fit.bulbs.build(scene); crowd.show.lean = !!this.q?.lean; for (const b of crowd.show.lights) { b.build(scene, fit.bulbs.mat); b.mesh.visible = false; } fit.wires.build(scene);
    yield ['Planting the trees', .90]; const trees = this.trees = new Trees(scene, W); for (const t of town.trees) { const p = t.keep ? [t.x, t.z] : town.open(t.x, t.z) && !town.treeless(t.sp, t.x, t.z) && (W.blockAt(t.x, t.z) || !W.blockAt(t.x, t.z, 2.4)) /* not in the middle of the sidewalk */ && town.rootFor(t.x, t.z, 'shrub rose fern hydrangea'.includes(t.sp) ? .3 : 1.3); if (p && (t.keep || !town.onWalk(...p))) trees.add(t.sp, p[0], p[1], t.s, t); } town.streetTrees(trees); park.finish(trees); this.farTown = new FarTown(scene, W, mat, trees); trees.build(); this.nav.posts(trees.trunks()); this.nav.posts(town.posts.map(p => [p[0], p[1], .13])); this.nav.look([...park.meshes, ...[...town.blocks.values()].map(b => b.far)]); this.nav.taken = (x, z) => crowd.sitters.some(f => f.on && Math.abs(f.x - x) < .62 && Math.abs(f.z - z) < .62); this.fares = new Fares({ transit, crowd, W, trees, town, traffic }); this.fares.build(tier.crowd);
    yield ['Wiring the lamps', .95]; const lv = lightVolume(fit.townLamps, [NEAR[0], -23, NEAR[1]], [NEAR[2], 37, NEAR[3]], [295, 11, 250], 38, 1.6); G.lvT.value = lv.tex; G.lvTa.value.copy(lv.a); G.lvTb.value.copy(lv.b); const pv = lightVolume(fit.bulbs.lamps, [-275, -8, -347], [55, 40, -20], [132, 22, 120], 13, 2.4); G.lvP.value = pv.tex; G.lvPa.value.copy(pv.a); G.lvPb.value.copy(pv.b);
    this.quality(this.tier); this.ready = true; yield ['Opening the park', .98];
  }
  /** Build without freezing the page; say(caption, fraction) is called as the work goes on. */
  async build(say = () => {}) {
    const rest = () => new Promise(f => { const c = new MessageChannel(); c.port1.onmessage = () => f(); c.port2.postMessage(0); }); const paint = () => new Promise(f => { let d = 0; const g = () => { if (!d) { d = 1; f(); } }; requestAnimationFrame(() => setTimeout(g)); setTimeout(g, 60); });
    say('Unrolling the 1911 survey', .01); const [W, pic] = await Promise.all([World.load(), face()]); this.face = pic; W.surveyed = W.houses.length; fillNear(W); let t = performance.now(), last = t, name = 'start'; for (const s of this.steps(W)) { const n = performance.now(); if (s) { this.log.push([name, Math.round(n - last)]); last = n; name = s[0]; say(s[0], s[1]); await paint(); t = performance.now(); } else if (n - t > 40) { await rest(); t = performance.now(); } }
    this.resize(); return this;
  }
  /** Compile the shaders for a first view before showing it, so the curtain never rises on a stutter. */
  async warm() { this.world(0, true); this.post.snap = 3; try { await this.r.compileAsync(this.scene, this.cam); } catch { /* older drivers compile on first use instead */ } }
  quality(name) {
    const q = TIERS[name]; if (!q) return; this.tier = name; this.q = q; this.trees.R = q.trees; this.trees.thin = !!q.lean; this.trees.last.set(1e9, 0, 0); this.sun.lean = !!q.lean; if (this.ground.grassMesh) this.ground.grassMesh.geometry.instanceCount = q.grass; this.post.ao = q.ao; this.figs.far = q.people; this.town.detailR = q.detail; this.crowd.mul = q.crowd; this.sun.slow = q.far; this.sun.resize?.(q.shadow); if (this.post.samples !== q.msaa) { this.post.samples = q.msaa; this.post.w = 0; } this.resize();
  }
  /** Fit the drawing buffer to the element, within the tier's budget and the current adaptive scale. A phone's screen is small and fine, so it gets more dots to the inch. */
  resize() {
    const c = this.canvas, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, q = this.q || TIERS[this.tier]; let k = Math.min(devicePixelRatio || 1, w * h < 5e5 ? Math.max(q.dpr, 1.8) : q.dpr) * this.scale; k = Math.min(k, Math.sqrt(q.px * 1e6 / (w * h))); const W = Math.max(64, Math.round(w * k)), H = Math.max(64, Math.round(h * k));
    this.r.setSize(W, H, false); this.post?.size(W, H); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.bw = W; this.bh = H; if (this.fit?.bulbs?.mat) this.fit.bulbs.mat.uniforms.H.value = H; Wires.mat.uniforms.res.value.set(W, H); G.uRes.value.set(W, H);
  }
  /** Move the world on by dt seconds. The camera must already be placed. */
  world(dt, all) {
    const { cam, hour: h } = this; this.t += dt; const t = this.t; cam.updateMatrixWorld(); this.sky.update(h, this.sun, this.scene, all); G.uNight.value = G.uLamp.value = this.sky.night; G.uTime.value = t;
    if (all) { let n = 0; while ((!this.town.update(cam, 1e9) || this.town.job) && n++ < 400); for (let i = 0; i < 30; i++) this.town.update(cam, 1e9); } else this.town.update(cam, this.budget);
    this.town.tick(t); this.trees.update(cam, all); this.ground.uCam.value.copy(cam.position); const am = 6 * lerp(.04, 1, clamp((this.sky.elev + 6) / 14)); Wires.amb.value.set(am, am, am); if (this.animals.gu) this.animals.gu.amb.value?.setScalar?.(am * .84);
    if (dt || all) { this.rides.update(dt, t); this.transit.update(dt, t, cam); this.crowd.update(dt, t, cam, h, this.music); this.fares.update(dt, t, cam, this.crowd.level); this.games.update(dt, t, cam, h, this.crowd.level, exposureAt(this.sky.elev) * this.expo); this.whirl.update(dt, t, cam, h, this.crowd.level); this.traffic.update(dt, t, cam, h, this.crowd.level); this.animals.update(dt, t, cam, h, this.crowd.level); this.act.update(dt, t, cam.position.x, cam.position.z, this.crowd.level); this.volcano.update(dt, t, cam, h, this.crowd.level, exposureAt(this.sky.elev) * this.expo); this.ascent.update(dt, t, cam, h, this.crowd.level, exposureAt(this.sky.elev) * this.expo); this.doings.update(dt, t, cam, h, this.crowd.level); }
  }
  /** view, where there is one, draws something else instead: what the visitor sees with his eyes to a picture machine. */
  draw(all) { if (this.view?.()) return; this.figs.flush(this.cam, this.q.near, this.q.mid); this.sun.update(this.cam, all); this.post.exposure = exposureAt(this.sky.elev) * this.expo; this.r.info.reset(); this.post.render(this.scene, this.cam, this.t); }
}
