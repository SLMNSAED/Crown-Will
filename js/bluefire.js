// The blue fire of the Phoenix Fruit: real tongues of flame instead of round clouds. Flames rise, are slowed by the air, spread out when they meet the ground,
// and a wall of fire, a whirl of fire, burning ground and a blue sun share one flickering shader. In a room every fire is told to the friend too (tell / ghost).
import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100;
// k = how much fire is left at this point: the edge is dark blue, the heart is white
const PAINT = `uniform vec3 c0,c1,c2,c3;vec3 paint(float k){return k>.70?c0:k>.46?c1:k>.20?c2:c3;}`;
// The same fire in the colours of every element: heart, bright, deep, edge. drop = it flies as drops or clouds, not as tongues; rise = how much it climbs (water falls); thick = how dark and dense the edge is
export const ELEMENTS = {
  blue: [[.82, .97, 1], [.10, .60, 1], [.012, .19, 1], [.006, .045, .62]], red: [[1, .90, .52], [1, .44, .03], [.88, .075, .008], [.26, .008, .003]], lava: [[1, .80, .22], [1, .22, .008], [.36, .02, .004], [.035, .008, .008]],
  soul: [[.86, 1, .93], [.13, .84, .50], [.008, .33, .19], [.002, .07, .06]], dark: [[.50, .30, 1], [.085, .022, .27], [.018, .007, .065], [.003, .001, .012]], gold: [[1, 1, .88], [1, .80, .16], [1, .43, .015], [.45, .15, .004]],
  pink: [[1, .90, .94], [1, .33, .56], [.76, .05, .22], [.26, .005, .07]], violet: [[1, .88, 1], [.52, .22, .95], [.16, .04, .48], [.03, .008, .14]], cyan: [[.93, 1, 1], [.18, .86, .88], [.01, .38, .52], [.003, .09, .17]], haki: [[1, .22, .12], [.05, .003, .01], [.46, .008, .03], [.018, .001, .004]],
  bolt: [[.95, .99, 1], [.36, .55, 1], [.09, .10, .78], [.02, .012, .20]],      // blue lightning of the black dragon
  venom: Object.assign([[.90, .52, 1], [.62, .16, .95], [.28, .02, .50], [.06, .004, .15]], { drop: 1, rise: -15, drag: 1, up: 2, size: .56 }), plague: Object.assign([[1, .46, .36], [.95, .07, .11], [.42, .008, .03], [.11, .002, .01]], { drop: 1, rise: -15, drag: 1, up: 2, size: .56 }),      // slime (js/venom.js)
  cream: Object.assign([[1, .97, .88], [.95, .76, .48], [.74, .46, .20], [.30, .14, .05]], { drop: 1, rise: -16, drag: 1.2, up: 2, size: .6 }), smoke: [[1, 1, 1], [.90, .93, .97], [.66, .72, .81], [.36, .42, .52]], silver: Object.assign([[1, 1, 1], [.72, .82, 1], [.30, .40, .72], [.08, .11, .28]], { drop: .5, rise: .6, drag: 3.4 }), foxfire: [[.88, .97, 1], [.26, .52, 1], [.15, .12, .92], [.06, .02, .40]],
  leaf: [[.92, 1, .55], [.25, .72, .13], [.035, .33, .06], [.008, .10, .03]], steam: [[1, 1, 1], [1, .86, .90], [.95, .52, .66], [.62, .20, .36]],
  water: Object.assign([[.94, 1, 1], [.24, .72, 1], [.018, .30, .88], [.004, .08, .42]], { drop: 1, rise: -17, drag: .9, up: 2.2 }), sand: Object.assign([[1, .92, .70], [.80, .55, .22], [.50, .28, .09], [.24, .12, .04]], { drop: .6, rise: 1.2, drag: 3.4 }), frost: Object.assign([[1, 1, 1], [.58, .92, 1], [.15, .60, .95], [.04, .26, .62]], { drop: .5, rise: .8, drag: 3.6 }),
};
export const BALL = new THREE.IcosahedronGeometry(1, 3);

export function makeBlueFire({ G, scene, low, fx, tell, pal = 'blue' }) {
  const N = low ? (pal === 'blue' ? 150 : 130) : pal === 'blue' ? 300 : 240, time = { value: 0 }, much = low ? .55 : 1, E = ELEMENTS[pal], INK = Object.fromEntries(E.map((c, i) => ['c' + i, { value: new THREE.Vector3(...c) }])); INK.dr = { value: E.drop || 0 };
  // ---------------------------------------------------------------- flames: flat tongues that turn to the camera and lean the way they fly
  const quad = new THREE.InstancedBufferGeometry(), pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), dat = new Float32Array(N * 3);
  quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); quad.setIndex([0, 1, 2, 0, 2, 3]); quad.instanceCount = N;
  const A = [['at', pos], ['go', vel], ['dat', dat]].map(([n, a]) => { const b = new THREE.InstancedBufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage); quad.setAttribute(n, b); return b; });
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: time, ...INK },
    vertexShader: `attribute vec3 at,go,dat;varying vec2 u;varying vec2 d;void main(){u=vec2(position.x,position.y);d=dat.xy;vec4 c=viewMatrix*vec4(at,1.);vec2 w=(viewMatrix*vec4(go,0.)).xy;float s=length(w);vec2 y=normalize(w+vec2(0.,.9)),x=vec2(y.y,-y.x);
      float L=dat.z*(1.7+min(1.5,s*.13));c.xy+=x*position.x*dat.z*.62+y*(position.y-.25)*L;gl_Position=dat.z<.001?vec4(2.,2.,2.,1.):projectionMatrix*c;}`,
    fragmentShader: `varying vec2 u;varying vec2 d;uniform float t,dr;${PAINT}void main(){if(dr>.1){vec2 q=vec2(u.x*1.05,(u.y-.5)*(1.4+dr*.7));float r=length(q)+.16*(1.3-dr)*sin(atan(q.y,q.x)*5.+d.y*9.+t*3.),k=(1.-r)*1.25-d.x*d.x*.8;if(k<.04)discard;gl_FragColor=vec4(paint(k+.16*u.y),dr>.9?.92:min(.86,.25+k*1.3));
      #include <colorspace_fragment>
      return;}float y=u.y,x=u.x+(sin(y*7.-t*15.+d.y*9.)*.22+sin(y*13.-t*23.+d.y*5.)*.10)*y;
      float w=pow(max(0.,1.-y),.7)*smoothstep(-.02,.24,y);float n=sin(x*8.+d.y*7.)*sin(y*9.-t*12.+d.y*4.);float k=(1.-abs(x)/(w+.001))*(1.-y*.45)-d.x*d.x*.85+n*.10;if(w<.02||k<.03)discard;
      gl_FragColor=vec4(paint(k*(1.12-d.x*.55)),k>.17?.95:.72);\n#include <colorspace_fragment>\n}` });
  const mesh = new THREE.Mesh(quad, mat); mesh.frustumCulled = false; mesh.renderOrder = 6; scene.add(mesh);
  const P = Array.from({ length: N }, () => ({ life: 0 })); let pi = 0, busy = 0;
  function flame(x, y, z, vx, vy, vz, size = .5, life = .5, rise = 5, drag = 2.6) { if (E.rise !== undefined) { rise = E.rise; drag = E.drag; if (E.up) vy += rnd(.3, 1) * E.up; } const p = P[pi]; pi = (pi + 1) % N; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.size = size * (E.size || 1); p.life = p.max = life; p.rise = rise; p.drag = drag; p.seed = Math.random() * 6; busy = 1; }

  // ---------------------------------------------------------------- walls and whirls of fire (an open tube), burning ground, the blue sun
  const tube = new THREE.CylinderGeometry(1, 1, 1, low ? 24 : 40, 6, true).translate(0, .5, 0), flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), ball = BALL;
  const make = (geo, n, vertex, frag, order) => Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: time, a: { value: 0 }, n: { value: 3 }, s: { value: 0 }, ...INK }, vertexShader: vertex, fragmentShader: `uniform float t,a,n,s;${PAINT}${frag}` })); m.visible = false; m.frustumCulled = false; m.renderOrder = order; scene.add(m); return { m, life: 0 }; });
  const tubes = make(tube, pal === 'blue' ? low ? 8 : 14 : low ? 6 : 10, `uniform float t,a,n,s;varying vec2 u;void main(){u=uv;vec3 p=position;float w=n>5.?1.:.62+.55*pow(1.-p.y,3.)+.16*sin(p.y*7.-t*11.+s);p.xz*=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    `varying vec2 u;void main(){float x=u.x*6.2832;float f=sin(x*n+u.y*4.-t*9.+s)*.5+sin(x*(n*2.+1.)-u.y*7.-t*17.+s*2.)*.3+sin(x*(n*3.+2.)+t*13.)*.2;float k=1.-u.y*(1.05-f*.45)-a*a*1.05+f*.10;if(k<.05)discard;gl_FragColor=vec4(paint(k*.86),k>.2?.88:.6);\n#include <colorspace_fragment>\n}`, 5);
  const grounds = make(flat, low ? 6 : 12, 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec2 u;void main(){float d=length(u),g=atan(u.y,u.x);float f=sin(g*5.+d*7.-t*5.+s)*.5+sin(g*9.-d*11.-t*8.+s)*.3;float k=1.-d*(1.12-f*.22)-a*a*a;if(k<.02)discard;gl_FragColor=vec4(paint(k*.62+f*.10),.20+.42*k);\n#include <colorspace_fragment>\n}`, 1);
  const SUN = ['varying vec3 q;varying float e;uniform float t;void main(){q=position;vec3 p=position*(1.+.07*sin(position.y*9.+t*13.)+.05*sin(position.x*13.-t*17.));vec3 m=normalize(normalMatrix*normal);e=abs(m.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    `varying vec3 q;varying float e;void main(){float f=sin(q.x*7.+t*6.)*sin(q.y*8.-t*7.)*sin(q.z*7.+t*5.);float k=e*.85+f*.45;gl_FragColor=vec4(paint(k),e<.3?.7:1.);\n#include <colorspace_fragment>\n}`], suns = make(ball, 1, ...SUN, 5), BALLMAT = new THREE.ShaderMaterial({ transparent: true, uniforms: { t: time, ...INK }, vertexShader: SUN[0], fragmentShader: `uniform float t;${PAINT}${SUN[1]}` }); BALLMAT.color = new THREE.Color(...E[1]);
  const jobs = [];
  const put = (pool, life, n, each) => { let o = pool[0]; for (const q of pool) { if (q.life <= 0) { o = q; break; } if (q.life < o.life) o = q; } o.life = o.max = life; o.each = each; o.m.visible = true; const U = o.m.material.uniforms; U.n.value = n; U.s.value = Math.random() * 6; U.a.value = 0; each(o.m, 0); return o; };
  const job = (sec, fn) => { if (jobs.length < 40) jobs.push({ t: 0, sec, fn, n: 0 }); }, some = (j, dt, rate) => { j.n += dt * rate * much; const k = Math.floor(j.n); j.n -= k; return Math.min(k, 14); };

  // ---------------------------------------------------------------- the kinds of fire. All are only pictures: the damage is done by who calls them
  const KIND = {
    // a stream out of the beak or the hand: tight at the mouth, licking and wide at the end
    jet(x, y, z, yaw, v = 26, wide = .16, sec = .2, size = .75, drop = .1) { job(sec, (j, dt) => { for (let i = some(j, dt, 150); i > 0; i--) { const a = yaw + rnd(-wide, wide), q = rnd(.65, 1.1) * v, o = rnd(0, .8); flame(x + sin(a) * o, y, z + cos(a) * o, sin(a) * q, -drop * q + rnd(-1.2, 1.2), cos(a) * q, size * rnd(.6, 1.3), rnd(.28, .5), 6, 3); } }); },
    // a wing throws a fan of fire: it runs from one side to the other. way = 1 or -1
    fan(x, y, z, yaw, way = 1, r = 6, sec = .17, half = .95) { job(sec, (j, dt, k) => { for (let i = some(j, dt, 280); i > 0; i--) { const a = yaw + way * half * (1 - 2 * clamp(k + rnd(-.14, .14))), v = r * rnd(2, 4.2); flame(x + sin(a) * .9, y + rnd(-.45, .35), z + cos(a) * .9, sin(a) * v, rnd(-1.4, 1), cos(a) * v, rnd(.6, 1.35) * Math.min(1, r / 5), rnd(.3, .55), 6, 3.2); } }); },
    // everything flies away from one point
    burst(x, y, z, n = 24, v = 9, size = .9) { for (let i = Math.round(n * much); i > 0; i--) { const a = rnd(0, TAU), up = rnd(-.15, .9), q = v * rnd(.45, 1); flame(x + sin(a) * .3, y + rnd(-.2, .3), z + cos(a) * .3, sin(a) * q, up * q, cos(a) * q, size * rnd(.55, 1.2), rnd(.35, .7), 5, 2.8); } },
    // a wall of fire that runs outwards
    ring(x, z, r = 6, high = 1.7, sec = .55) { put(tubes, sec, 9, (m, t) => { const e = 1 - (1 - t) ** 2.4, R = .4 + (r - .4) * e; m.position.set(x, .02, z); m.scale.set(R, high * Math.min(1, t * 9 + .3), R); }); job(sec * .55, (j, dt, k) => { const R = .4 + (r - .4) * (1 - (1 - k * .55) ** 2.4); for (let i = some(j, dt, 90); i > 0; i--) { const a = rnd(0, TAU); flame(x + sin(a) * R, .2, z + cos(a) * R, sin(a) * r * .9, rnd(1, 4), cos(a) * r * .9, rnd(.45, .9), rnd(.3, .55), 5, 2); } }); },
    // a whirl of fire that stands and turns
    whirl(x, z, r = 1, high = 5, sec = .8) { put(tubes, sec, 3, (m, t) => { const k = Math.min(1, t * 6) * (1 - t * t * .35); m.position.set(x, .02, z); m.scale.set(r * k, high * Math.min(1, t * 5 + .1), r * k); m.rotation.y = -t * sec * 9; }); job(sec * .8, (j, dt) => { for (let i = some(j, dt, 34); i > 0; i--) { const a = rnd(0, TAU), q = r * rnd(.7, 1.1); flame(x + sin(a) * q, rnd(.1, high * .4), z + cos(a) * q, cos(a) * 5, rnd(3, 7), -sin(a) * 5, rnd(.3, .7) * Math.min(1.4, r + .3), rnd(.3, .6), 7, 1.6); } }); },
    // the ground goes on burning
    ground(x, z, r = 1.6, sec = 1.6) { put(grounds, sec, 3, (m, t) => { const k = r * Math.min(1, t * 8 + .3); m.position.set(x, .045, z); m.scale.set(k, 1, k); }); job(sec * .85, (j, dt, k) => { for (let i = some(j, dt, 15 * Math.min(2.4, r) * (1 - k * .6)); i > 0; i--) { const a = rnd(0, TAU), q = Math.sqrt(Math.random()) * r * .85; flame(x + sin(a) * q, .05, z + cos(a) * q, rnd(-.4, .4), rnd(.6, 1.6), rnd(-.4, .4), rnd(.35, .8), rnd(.35, .65), 3, 1); } }); },
    // a front of fire that runs over the ground: high in the middle, bent back at the sides
    sweep(x, z, yaw, wide = 1.5, v = 17, sec = .6) { const sx = sin(yaw), sz = cos(yaw); job(sec, (j, dt, k) => { const f = 1 + v * j.t; for (let i = some(j, dt, 150); i > 0; i--) { const s = rnd(-1, 1), b = f - Math.abs(s) * 1.1, q = v * rnd(.5, .85); flame(x + sz * s * wide + sx * b, rnd(.1, .9) * (1.2 - Math.abs(s) * .5), z - sx * s * wide + sz * b, sx * q, rnd(.5, 2.6), sz * q, (1.35 - Math.abs(s) * .6) * rnd(.7, 1.15) * (1 - k * .35), rnd(.24, .42), 6, 3); } }); },
    // the blow of the dive and everything big: wall, burst, burning ground
    crash(x, z, r = 4.5) { KIND.burst(x, .5, z, 14 + r * 4, r * 2.2, .6 + r * .1); KIND.ring(x, z, r, 1 + r * .2, .5); KIND.ground(x, z, r * .62, 1.7); KIND.whirl(x, z, r * .26, r * 1.05, .6); },
    // the blue sun over the phoenix: grows, sinks and bursts (the caller does the crash)
    sun(x, z, r = 2.4, sec = .9) { put(suns, sec, 1, (m, t) => { const g = clamp(t / .62), d = clamp((t - .62) / .38); m.position.set(x, 6.4 - d * d * (6 - r * .5), z); m.scale.setScalar(r * (1 - (1 - g) ** 2) * (1 + .06 * sin(t * 60)) + .01); m.rotation.set(t * 3, t * 5, 0); }); job(sec * .62, (j, dt) => { for (let i = some(j, dt, 90); i > 0; i--) { const a = rnd(0, TAU), b = rnd(-1, 1), q = r * 2.6, c = Math.sqrt(1 - b * b) * q; flame(x + sin(a) * c, 6.4 + b * q, z + cos(a) * c, -sin(a) * c * 3.4, -b * q * 3.4, -cos(a) * c * 3.4, rnd(.4, .8), .3, 0, .5); } }); },      // the fire around it is sucked in
    // warm fire that turns around somebody and heals
    warm(x, z, sec = 1) { KIND.whirl(x, z, .85, 3, sec); },
  };
  const api = {
    flame, get busy() { return busy; }, pal,
    // a burning ball that can be thrown: the shot moves it, the tongues around it come from trail()
    ball(r = 1) { const m = new THREE.Mesh(BALL, BALLMAT); m.scale.setScalar(r); return m; },
    // what flies leaves this behind; n = how many a second
    trail(x, y, z, vx, vz, size = .6, n = 60, dt = .016, wide = .3) { for (let i = (n * much * dt + Math.random()) | 0; i > 0; i--) flame(x + rnd(-wide, wide), y + rnd(-wide, wide), z + rnd(-wide, wide), vx * rnd(.1, .4), rnd(-.4, 1.2), vz * rnd(.1, .4), size * rnd(.6, 1.2), rnd(.25, .5), 4, 2.5); },
    // streams that are drawn from one place to another (strength, breath, light)
    pull(x, y, z, X, Y, Z, n = 10, sec = .5, size = .5) { for (let i = Math.round(n * much); i > 0; i--) { const l = sec * rnd(.7, 1.1), a = x + rnd(-.6, .6), b = y + rnd(-.5, .7), c = z + rnd(-.6, .6); flame(a, b, c, (X - a) / l, (Y - b) / l, (Z - c) / l, size * rnd(.6, 1.2), l, 0, .01); } },
    // what a friend sends
    ghost(kind, ...a) { if (Object.hasOwn(KIND, kind)) KIND[kind](...a.slice(0, 8).map(v => clamp(+v || 0, -200, 200))); },

    update(dt) {
      if (!dt) return; time.value += dt; for (const j of [...jobs]) { j.t += dt; j.fn(j, dt, clamp(j.t / j.sec)); if (j.t >= j.sec) jobs.splice(jobs.indexOf(j), 1); }
      for (const pool of [tubes, grounds, suns]) for (const o of pool) if (o.life > 0) { o.life -= dt; if (o.life <= 0) { o.m.visible = false; continue; } const t = 1 - o.life / o.max; o.m.material.uniforms.a.value = t; o.each(o.m, t); }
      mesh.visible = busy > 0; if (!busy) return; let on = 0;
      for (let i = 0; i < N; i++) {
        const p = P[i], k = i * 3; if (p.life <= 0) { dat[k + 2] = 0; continue; } p.life -= dt; if (p.life <= 0) { dat[k + 2] = 0; continue; } on++;
        const d = Math.exp(-dt * p.drag), age = 1 - p.life / p.max; p.vx *= d; p.vz *= d; p.vy = p.vy * d + p.rise * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < .06) { p.y = .06; if (p.vy < 0) { const l = Math.hypot(p.vx, p.vz) || 1, q = 1 - p.vy * .5 / l; p.vx *= q; p.vz *= q; p.vy = 0; } }      // on the ground the push goes to the sides
        pos[k] = p.x; pos[k + 1] = p.y; pos[k + 2] = p.z; vel[k] = p.vx; vel[k + 1] = p.vy; vel[k + 2] = p.vz; dat[k] = age; dat[k + 1] = p.seed; dat[k + 2] = p.size * Math.min(1, .45 + age * 4) * (1 - age * .25);
      }
      busy = on ? 1 : 0; for (const b of A) b.needsUpdate = true;
    },
    clear() { jobs.length = 0; for (const p of P) p.life = 0; dat.fill(0); A[2].needsUpdate = true; busy = 0; mesh.visible = false; for (const pool of [tubes, grounds, suns]) for (const o of pool) { o.life = 0; o.m.visible = false; } },
  };
  for (const k in KIND) api[k] = (...a) => { tell(pal, k, ...a.map(r2)); KIND[k](...a); };
  return api;
}

// ---------------------------------------------------------------- one fire for every element, made when it is needed for the first time
const BY_COLOR = { '#e86aa8': 'pink', '#d9a066': 'cream', '#ff8fb0': 'pink', '#2fc98a': 'soul', '#8f9bab': 'smoke', '#8a9cc0': 'silver', '#7fc8e8': 'frost', '#d8a030': 'gold', '#f0b02a': 'gold', '#6a6bff': 'foxfire', '#a832e0': 'venom', '#d86aff': 'venom', '#ff2a4a': 'plague', '#5a6bff': 'bolt', '#bfe6ff': 'bolt', '#ff6a2b': 'red', '#ffd23c': 'red', '#ff8a2b': 'red', '#ff8a3a': 'red', '#ffb52e': 'red', '#ff4a2b': 'red', '#ff8a1f': 'red', '#ffc531': 'red', '#ff5a1f': 'lava', '#ff6a1f': 'lava', '#2aa8f0': 'water', '#9be4ff': 'water', '#4fc25a': 'leaf', '#ff8fc8': 'pink', '#ff6fa5': 'pink', '#e0b050': 'sand', '#e8c878': 'sand', '#e0b868': 'sand', '#e8c04a': 'sand', '#ffb066': 'sand', '#9beaff': 'frost', '#5fd4f5': 'frost', '#ffe14a': 'gold', '#f2c400': 'gold', '#fff27a': 'violet', '#7a4fd8': 'violet', '#9a6bff': 'violet', '#8a5cff': 'violet', '#b06ae0': 'violet', '#7ff0c8': 'soul', '#2fbf94': 'soul', '#3f9cff': 'blue', '#5fb0ff': 'blue', '#38d6d0': 'cyan', '#c8204a': 'haki', '#ff3b5e': 'haki', '#ff8ad8': 'steam', '#ff8a9a': 'steam', '#3a2a6e': 'dark', '#5b3fa8': 'dark' };
export function makeFires(K) {
  const all = {}, get = pal => all[pal] ||= makeBlueFire({ ...K, pal });
  return { get, of: (color, shadow) => get(shadow && /^#(8a5cff|9a6bff|7a4fd8)$/i.test(color) ? 'dark' : BY_COLOR[String(color).toLowerCase()] || 'steam'), update(dt) { for (const k in all) all[k].update(dt); }, clear() { for (const k in all) all[k].clear(); }, ghost(pal, kind, ...a) { if (Object.hasOwn(ELEMENTS, pal)) get(pal).ghost(kind, ...a); }, get made() { return Object.keys(all); } };
}
