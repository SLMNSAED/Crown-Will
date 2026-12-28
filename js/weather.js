// The weather (phase 5 of the five-phase update, asked for by the owner: rain with umbrellas, an empty patio and more
// delivery orders; snow in cold countries). Two parts:
//   installWeather(Game)  when it rains or snows today and what that changes for the restaurant. The host's game decides,
//                         a friend's game shows the same (net.js sends weatherNow()).
//   showWeather(...)      what you see and hear: drops or flakes, a grey sky, wet or white streets, puddles, snowmen.
// It never rains indoors: no drop is drawn inside the block of houses the restaurant stands in.
// All numbers: TUNING.weather. Models: tools/blender/make_weather.py.
import * as THREE from './vendor/three.module.min.js';
import { TUNING as T } from './tuning.js';
import { netModel } from './netparts.js';
import { Sound } from './sound.js';
import { LAYOUT } from './world.js';

const W = T.weather, COLD = new Set(W.cold);
const ICON = { rain: '🌧️', snow: '❄️' };
export const weatherIcon = k => ICON[k] || '☀️';
const hour = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':00';
const share = x => typeof x === 'number' && x >= 0 && x <= 1;

export function installWeather(Game) {
  const P = Game.prototype;
  P.initWeather = function (s) {
    this.weather = null; this.wxDry = s.wxDry | 0;
    const p = s.wx;                                           // loading the game again keeps today's weather
    if (p && (p.k === null || ICON[p.k]) && share(p.a) && share(p.d)) this.wx = { k: p.k, a: p.a, d: p.d }; else this.rollWeather();
  };
  // today: nothing, rain or snow. a: where in the day, d: how long (both 0 to 1). Never more than dryDays dry days in a row
  P.rollWeather = function () {
    const wet = this.day > 1 && (this.wxDry >= W.dryDays || Math.random() < W.chance);
    this.wxDry = wet ? 0 : this.wxDry + 1;
    this.wx = { k: !wet ? null : COLD.has(this.cuisine.iso3) && Math.random() < W.snowShare ? 'snow' : 'rain', a: +Math.random().toFixed(3), d: +Math.random().toFixed(3) };
  };
  P.weatherTimes = function () {                              // [start, end] in game minutes
    const a = this.hours.open * 60, len = this.hours.close * 60 - a, d = Math.min((W.hours[0] + (W.hours[1] - W.hours[0]) * this.wx.d) * 60, len * 0.6);
    const s = a + (len - d) * this.wx.a; return [s, s + d];
  };
  P.weatherNewDay = function () {
    this.weather = null; this.rollWeather();
    if (this.wx.k) this.ui.toast(`${ICON[this.wx.k]} Weather today: ${this.wx.k} from about ${hour(this.weatherTimes()[0] + 30)}.`, 'info');
  };
  P.weatherNow = function () { return this.netClient ? this.wxShown || null : this.weather; };
  P.updateWeather = function () {
    const [s, e] = this.wx.k ? this.weatherTimes() : [0, 0];
    const now = this.wx.k && !this.tutorialActive && this.clock >= s && this.clock < e ? this.wx.k : null;
    if (now === this.weather) return;
    const before = this.weather; this.weather = now;
    if (now) {
      const out = this.patio ? ' Nobody sits outside now' : '', more = this.services && this.services.delivery ? `${out ? ', but' : ' Now'} more people order delivery` : '';
      this.ui.toast(`${ICON[now]} It is ${now === 'rain' ? 'raining' : 'snowing'}!${out}${more}${out || more ? '.' : ''}`, 'level');
      if (this.svc) this.svc.delivT = Math.min(this.svc.delivT, W.firstDelivery);
    } else this.ui.toast(`☀️ The ${before === 'rain' ? 'rain' : 'snow'} has stopped.`, 'info');
  };
  // new guests do not sit down outside in the rain or snow (whoever is already there finishes under the big umbrella)
  P.seatIsWet = function (seat) { const i = seat.table.slot - LAYOUT.patioFirst; return !!this.weather && i >= 0 && i < LAYOUT.patioSlots.length; };
  // the time between two phone orders, and how many may be open at once
  P.weatherDelivery = function () { return this.weather ? W.delivery : 1; };
  P.deliveryMost = function () { return this.weather ? W.deliveryMost : 2; };
  // an umbrella in someone's hand while it rains and they are out in the street. True: they hold one
  P.holdUmbrella = function (obj, out) {
    const u = obj.userData, want = out && this.weatherNow() === 'rain' && u.rig === 'person';
    if (want && !u.umb) {
      u.umbCol ??= Math.floor(Math.random() * 5);
      u.umb = netModel('wx_umb_' + u.umbCol); u.umb.position.set(...W.hand); obj.add(u.umb);
    } else if (!want && u.umb) { obj.remove(u.umb); u.umb = null; }
    return !!want;
  };
}

// ---------------------------------------------------------------- what you see and hear
const U = { wet: { value: 0 }, snow: { value: 0 } };
const done = new WeakSet();
// the streets and roofs: darker and shiny when wet, white where snow lies (only on what faces up; thinner on the road)
function cover(m) {
  if (!m || done.has(m) || m.transparent || m.isShaderMaterial) return;
  done.add(m);
  m.onBeforeCompile = s => {
    s.uniforms.wxWet = U.wet; s.uniforms.wxSnow = U.snow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWxP; varying float vWxUp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWxP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWxUp = normalize(mat3(modelMatrix) * normal).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWxP; varying float vWxUp; uniform float wxWet; uniform float wxSnow;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float wxUp = smoothstep(0.55, 0.85, vWxUp);
        float wxN = sin(vWxP.x * 1.7 + sin(vWxP.z * 1.3) * 1.5) * sin(vWxP.z * 1.9 + sin(vWxP.x * 0.9) * 1.7) * 0.5 + 0.5;
        diffuseColor.rgb *= 1.0 - wxWet * wxUp * 0.38;
        float wxS = wxUp * smoothstep(0.0, 0.45, wxSnow * 1.45 - wxN) * (vWxP.y < -0.06 ? 0.45 : 0.92);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.92, 0.98), wxS);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.32, wxWet * wxUp);');
  };
  m.customProgramCacheKey = () => 'wx';
  m.needsUpdate = true;
}

// no drops in here: x0, z0, x1, z1 of the houses on the restaurant's side of the street, with the awnings
const DRY = 'bool dry(vec3 p) { return p.y < 0.0 || (p.x > -30.4 && p.x < 30.4 && p.z > -8.4 && p.z < 9.1); }';
const WRAP = 'vec3 around(vec3 r, vec3 v) { return mod(r * B + v * uT - uC, B) - B * 0.5 + uC; }';
function falling(kind, n) {
  const rain = kind === 'rain', g = new THREE.BufferGeometry(), per = rain ? 2 : 1, d = new Float32Array(n * per * 4);
  for (let i = 0; i < n; i++) { const r = [Math.random(), Math.random(), Math.random()]; for (let j = 0; j < per; j++) d.set([...r, j], (i * per + j) * 4); }
  g.setAttribute('d', new THREE.BufferAttribute(d, 4)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * per * 3), 3));
  const uniforms = { uC: { value: new THREE.Vector3() }, uT: { value: 0 }, uA: { value: 0 }, uH: { value: 600 } };
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false,
    vertexShader: `uniform vec3 uC; uniform float uT, uH; attribute vec4 d; varying float vF; const vec3 B = vec3(30.0, 13.0, 30.0); ${DRY} ${WRAP}
      void main() {
        ${rain ? `vec3 v = vec3(1.1, -13.0, 0.5) * (0.85 + 0.3 * fract(d.x * 7.3)); vec3 p = around(d.xyz, v); bool hide = dry(p); p -= v * d.w * 0.042; vF = 1.0 - d.w * 0.7;`
      : `vec3 v = vec3(0.45, -1.5, 0.25) * (0.75 + 0.5 * fract(d.x * 7.3)); vec3 p = around(d.xyz, v); p.x += sin(uT * 1.3 + d.y * 40.0) * 0.25; p.z += cos(uT * 1.1 + d.x * 40.0) * 0.25; bool hide = dry(p); vF = 1.0;`}
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        ${rain ? '' : 'gl_PointSize = clamp(uH * (0.05 + 0.05 * fract(d.z * 9.1)) / gl_Position.w, 1.5, 22.0);'}
        if (hide) gl_Position = vec4(3.0, 3.0, 3.0, 1.0);
      }`,
    fragmentShader: rain ? 'uniform float uA; varying float vF; void main() { gl_FragColor = vec4(0.82, 0.89, 0.98, uA * vF * 0.62); }'
      : 'uniform float uA; varying float vF; void main() { float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 1.0, 1.0, uA * vF * 0.95 * smoothstep(0.5, 0.25, r)); }' });
  const o = rain ? new THREE.LineSegments(g, m) : new THREE.Points(g, m); o.userData.per = per; o.userData.n = n; return o;
}
// little rings where drops hit the street
function splashes(n) {
  const g = new THREE.BufferGeometry(), d = new Float32Array(n * 4); for (let i = 0; i < d.length; i++) d[i] = Math.random();
  g.setAttribute('d', new THREE.BufferAttribute(d, 4)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const uniforms = { uC: { value: new THREE.Vector3() }, uT: { value: 0 }, uA: { value: 0 }, uH: { value: 600 } };
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false,
    vertexShader: `uniform vec3 uC; uniform float uT, uH; attribute vec4 d; varying float vF; ${DRY}
      void main() {
        float t = uT * 1.9 + d.w * 7.0, k = floor(t); vF = fract(t);
        vec2 r = fract(vec2(d.x, d.y) + k * vec2(0.618, 0.377)) * 22.0 - 11.0;
        vec3 p = vec3(uC.x + r.x, 0.03, uC.z + r.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(uH * (0.05 + 0.24 * vF) / gl_Position.w, 1.0, 48.0);
        if (dry(p)) gl_Position = vec4(3.0, 3.0, 3.0, 1.0);
      }`,
    fragmentShader: `uniform float uA; varying float vF; void main() { vec2 q = (gl_PointCoord - 0.5) * vec2(1.0, 2.4); float r = length(q);
      gl_FragColor = vec4(0.9, 0.95, 1.0, uA * (1.0 - vF) * 0.6 * smoothstep(0.1, 0.03, abs(r - 0.38))); }` });
  const o = new THREE.Points(g, m); o.userData.per = 1; o.userData.n = n; return o;
}

const PUDDLES = [[-2.2, 11.0, 0], [2.6, 11.4, 1], [-9.5, 10.6, 1], [9.6, 10.4, 0], [-14.5, 11.3, 0], [15.6, 11.0, 1], [-5.0, 14.6, 1, 1.5], [4.4, 17.8, 0, 1.6], [12.5, 15.2, 1, 1.4], [-13.0, 18.2, 0, 1.6]];
const DRIFTS = [[-12.2, 12.18, 0], [-9.8, 12.2, 1], [-4.4, 12.2, 0], [-1.2, 12.2, 1], [3.4, 12.2, 0], [6.4, 12.2, 1]];
const SNOWMEN = [[10.7, 9.7, -0.35], [-10.7, 9.7, 0.35]];

class WeatherView {
  constructor(world) {
    this.world = world; this.rain = 0; this.snow = 0; this.wet = 0; this.white = 0; this.scan = 0; this.t = 0;
    const G = this.group = new THREE.Group(); G.userData.netSkip = true; world.scene.add(G);       // (every player's game has its own)
    this.drops = falling('rain', W.drops); this.flakes = falling('snow', W.flakes); this.rings = splashes(W.splashes);
    for (const o of [this.drops, this.flakes, this.rings]) { o.frustumCulled = false; o.visible = false; o.renderOrder = 5; G.add(o); }
    const put = (name, [x, z, , k], ry = 0) => { const o = netModel(name); o.position.set(x, z > 12.7 ? -0.1 : 0.004, z); o.rotation.y = ry; o.userData.size = k || 1; o.visible = false; o.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); G.add(o); return o; };
    this.puddles = PUDDLES.map((p, i) => put('wx_puddle_' + p[2], p, i * 1.9));
    this.drifts = DRIFTS.map(p => put('wx_drift_' + p[2], p));
    this.men = SNOWMEN.map(p => { const o = put('wx_snowman', p, p[2]); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); return o; });
  }
  // streets (marked in world.js) and everything called roof or awning; looked for again now and then, as new parts get built
  coverAll() {
    for (const top of this.world.scene.children) {
      const town = !!top.userData.town;
      top.traverse(m => { if (m.isMesh) for (const x of [].concat(m.material)) if (town || /roof|awning/i.test(x.name || '')) cover(x); });
    }
  }
  update(dt, kind) {
    const w = this.world, ease = (v, to, s) => v + Math.sign(to - v) * Math.min(Math.abs(to - v), dt / s);
    this.rain = ease(this.rain, kind === 'rain' ? 1 : 0, W.fade); this.snow = ease(this.snow, kind === 'snow' ? 1 : 0, W.fade);
    this.wet = ease(this.wet, kind === 'rain' ? 1 : 0, kind === 'rain' ? W.settle : W.dryUp);
    this.white = ease(this.white, kind === 'snow' ? 1 : 0, kind === 'snow' ? W.settle : W.dryUp);
    U.wet.value = this.wet; U.snow.value = this.white;
    if (kind || this.wet || this.white) { this.scan -= dt; if (this.scan <= 0) { this.scan = 5; this.coverAll(); } }
    if (w.dayNight) w.dayNight.wx = this.rain || this.snow ? { rain: this.rain, snow: this.snow } : null;
    if (w.scene.fog) { const a = Math.max(this.rain, this.snow); w.scene.fog.near = 40 - 18 * a; w.scene.fog.far = 105 - 30 * a; }
    if (this.rain || this.snow) this.t += dt; else this.t = 0;
    const cam = w.camera, dir = cam.getWorldDirection(this.dir ??= new THREE.Vector3()), q = w.quality === 'low' ? 0.35 : w.quality === 'medium' ? 0.65 : 1;
    const H = w.renderer.domElement.height * cam.projectionMatrix.elements[5] / 2;
    for (const [o, a] of [[this.drops, this.rain], [this.rings, this.rain], [this.flakes, this.snow]]) {
      o.visible = a > 0.01; if (!o.visible) continue;
      const u = o.material.uniforms; u.uT.value = this.t; u.uA.value = a; u.uH.value = H;
      u.uC.value.copy(cam.position).addScaledVector(dir, 9); u.uC.value.y = Math.max(5, cam.position.y + 1);
      o.geometry.setDrawRange(0, Math.floor(o.userData.n * q) * o.userData.per);
    }
    const grow = (list, k) => { for (const o of list) { o.visible = k > 0.02; o.scale.setScalar(Math.max(0.01, k) * o.userData.size); } };
    grow(this.puddles, this.wet); grow(this.drifts, this.white); grow(this.men, this.white);
    // rain on the street outside is loud, behind the walls soft
    Sound.rain(this.rain * (cam.position.z > 8.3 || cam.position.z < -8.3 ? 1 : 0.35));
  }
}
let view = null;
// every frame, for the game (kind: null, 'rain' or 'snow') and for the main menu (null)
export function showWeather(world, dt, kind) {
  if (!view || view.world !== world || view.group.parent !== world.scene) {
    if (!kind) { U.wet.value = U.snow.value = 0; if (view) { view = null; Sound.rain(0); } return; }
    view = new WeatherView(world);
  }
  view.update(dt, kind);
}
