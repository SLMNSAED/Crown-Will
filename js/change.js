// How the hero turns into the phoenix and into the red dragon (state 'titan', key F). The black dragon has its own change in js/gloom.js, the robot in js/robot.js.
//   phoenix: the hero burns to ash in blue fire, the ash becomes an egg of feathers, its heart beats twice, and the bird shoots up into the sky and opens its wings
//   dragon:  pillars of fire break out of the ground, a funnel of fire swallows the hero, one great golden eye opens in it, and the dragon winds itself up out of the flames
// h.born = 0 to 1 is how far the new body has come out; js/bird.js and js/drake.js fly by it.
import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(sin(a), cos(a)), ease = t => t * t * (3 - 2 * t), END = '\n#include <colorspace_fragment>\n';
const FIRST = 2.7, AGAIN = 1.8, OUT = .5;                      // seconds of the first change and of all others; when the body breaks out

export function makeChange({ G, scene, fx, play, low, fires, bird, drake, burst }) {
  let kind = '', L = FIRST, tick = 0, n = 0, out = false, wide = false, P = null; const seen = {}, time = { value: 0 };
  const shader = (u, v, f, o = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: time, k: { value: 0 }, ...u }, vertexShader: v, fragmentShader: f, ...o });
  function build() {
    const put = (g, m, order = 0) => { const o = new THREE.Mesh(g, m); o.visible = false; o.frustumCulled = false; o.renderOrder = order; scene.add(o); return o; }, UV = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    P = {
      // the egg: rows of feathers that lie over each other, light comes through the gaps. k = how much light
      egg: put(new THREE.SphereGeometry(1, low ? 28 : 44, low ? 18 : 28), shader({}, 'varying vec3 q;varying float e;uniform float t;void main(){q=position;e=abs(normalize(normalMatrix*normal).z);vec3 p=position*(1.+.018*sin(t*31.+position.y*9.));p.xz*=1.-.16*p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        `uniform float t,k;varying vec3 q;varying float e;void main(){float y=(q.y+1.)*4.6,r=floor(y),a=atan(q.x,q.z)/6.2832*13.+.5*mod(r,2.);vec2 f=vec2(fract(a)-.5,fract(y));float d=length(vec2(f.x*1.9,(f.y-.05)*.92)),g=smoothstep(.2,1.,f.y);vec3 o=mix(vec3(.02,.16,.72),vec3(.10,.55,1.),g);if(abs(f.x)<.045)o=vec3(.45,.86,1.);float w=.5+.5*sin(q.y*9.-t*9.);if(d>.99-k*.42*w)o=mix(vec3(.35,.80,1.),vec3(1.),clamp(k*1.3,0.,1.));o=mix(o,vec3(1.),k*k*.55);if(e<.24)o=vec3(.62,.92,1.);gl_FragColor=vec4(o,1.);${END}}`)),
      // two wings of fire behind the bird: a fan of feathers around the lower inner corner. k = how far they are open, f = how far they are gone (they burn down from the tips towards the bird)
      wings: [1, -1].map(s => { const o = put(new THREE.PlaneGeometry(1, 1, 1, 1).translate(.5, .5, 0), shader({ f: { value: 0 } }, UV, `uniform float t,k,f;varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x)/1.5708,q=a*7.,c=abs(fract(q)-.5)*2.,m=.98-.20*c*c-.16*a*(1.-a)*2.;m*=k;if(a>k+.02||r>m||r<.05)discard;float x=r/m,n=.5+.5*sin(r*26.-t*22.+a*17.)*sin(a*31.+t*9.);if(x>1.12-f*1.25-.10*n)discard;vec3 o=x>.93?vec3(.02,.12,.70):x>.66+.10*n?vec3(.06,.42,1.):x>.36+.10*n?vec3(.30,.78,1.):vec3(.92,1.,1.);if(c>.90&&x>.25)o=vec3(.02,.16,.80);gl_FragColor=vec4(o,.94);${END}}`, { transparent: true, depthWrite: false }), 4); o.s = s; return o; }),
      // the funnel of fire. k = how much of it is gone
      funnel: put(new THREE.CylinderGeometry(1, 1, 1, low ? 28 : 44, 10, true).translate(0, .5, 0), shader({}, 'uniform float t;varying vec2 u;void main(){u=uv;vec3 p=position;float y=p.y,w=.62+.95*y*y+.10*sin(y*9.-t*13.);p.xz*=w;p.x+=.16*sin(y*5.-t*7.)*y;p.z+=.12*cos(y*6.-t*8.)*y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        `uniform float t,k;varying vec2 u;void main(){float a=u.x*6.2832,v=u.y,n=.5+.30*sin(a*3.+v*7.-t*11.)+.20*sin(a*5.-v*10.-t*17.)+.12*sin(a*9.+v*17.-t*23.);if(v>.80+.20*n||n<k*1.15-.08)discard;float b=n+.22-.42*v;vec3 o=b>.88?vec3(1.,.93,.55):b>.60?vec3(1.,.50,.04):b>.34?vec3(.90,.09,.01):vec3(.30,.01,.005);gl_FragColor=vec4(o,1.);${END}}`)),
      // the eye. k = how far it is open, p = how narrow the pupil is
      eye: put(new THREE.PlaneGeometry(2, 2), shader({ p: { value: .3 } }, UV, `uniform float t,k,p;varying vec2 u;void main(){vec2 q=u*2.-1.;q.y+=q.x*.16;float l=1.-q.x*q.x,h=.62*k*l,y=abs(q.y);if(l<0.||y>h+.10*l*step(.01,k))discard;vec3 o=vec3(.05,.004,.004);if(y<h){float r=length(q*vec2(1.,1.15)),g=atan(q.y,q.x),z=.5+.5*sin(g*23.+sin(r*30.)*.8);o=r<.60?mix(vec3(1.,.90,.22),vec3(1.,.34,.02),smoothstep(.10,.58,r+.12*z)):vec3(.42,.02,.01);if(r>.55&&r<.62)o=vec3(.09,.005,.005);if(abs(q.x)<p*max(0.,1.-y*y/.40))o=vec3(.02,.0,.0);if(length(q-vec2(-.20,.22))<.085)o=vec3(1.);}gl_FragColor=vec4(o,1.);${END}}`, { transparent: true, depthTest: false }), 9),
    };
  }
  const hide = () => { if (P) for (const o of [P.egg, ...P.wings, P.funnel, P.eye]) o.visible = false; };
  // nobody can stand in the fire
  const push = (h, r, dt) => { for (const f of G.foes) { const x = f.x - h.x, z = f.z - h.z, d = Math.hypot(x, z) || 1; if (f.alive && !f.puppet && f.state !== 'jump' && d < r) { const v = (r - d) * 7 * dt * (f.K.boss ? .4 : 1); f.x += x / d * v; f.z += z / d * v; } } };

  function phoenix(h, k, dt) {
    const F = fires('blue'), X = h.x, Z = h.z, a = ease(clamp(k / .16)), g = clamp((k - .17) / .12), beat = Math.max(0, sin(clamp((k - .34) / .07) * Math.PI)) + 1.5 * Math.max(0, sin(clamp((k - .42) / .07) * Math.PI));
    h.y = -.26 * a * (1 - g); h.ch.pose = { legL: [-1.35 * a, 0, 0], shinL: [1.5 * a, 0, 0], legR: [.25 * a, 0, 0], shinR: [1.35 * a, 0, 0], torso: [.55 * a, 0, 0], head: [.60 * a, 0, 0], armR: [-.9 * a, 0, -.35 * a], foreR: [-1.5 * a, 0, 0], armL: [-.9 * a, 0, .35 * a], foreL: [-1.5 * a, 0, 0] };
    if (dt && k < .34 && Math.random() < dt * (low ? 40 : 80)) { const b = rnd(0, TAU), q = rnd(.1, .7); F.flame(X + sin(b) * q, rnd(0, 1.3), Z + cos(b) * q, 0, rnd(1.5, 4), 0, rnd(.5, 1), rnd(.35, .6), 6, 2); }
    if (dt && k > .12 && k < .46 && Math.random() < dt * 34) { const b = rnd(0, TAU); fx.puff(X + sin(b) * rnd(.3, 1.3), rnd(1.2, 2.9), Z + cos(b) * rnd(.3, 1.3), rnd(-.6, .6), -.9, rnd(-.6, .6), Math.random() < .5 ? '#7d8596' : '#c9d2e0', rnd(.06, .16), .8); }      // ash
    if (n < 3 && k > n * .08) { n++; F.whirl(X, Z, 1 + n * .22, 2.4 + n * .5, .62); F.ground(X, Z, 1.8 + n * .4, 1.6); play(n === 1 ? 'special' : 'heal'); }
    if (dt && k > .32 && k < OUT) F.pull(X + rnd(-3.4, 3.4), rnd(.2, 3), Z + rnd(-2.6, 2.6), X, 1.35, Z, 1, .4, .42);
    if (n === 3 && k > .36) { n = 4; play('bump'); fx.shock(X, 0, Z, 3, '#7fe0ff', .35); } if (n === 4 && k > .44) { n = 5; play('heavy'); fx.shock(X, 0, Z, 4.6, '#7fe0ff', .4); G.shake = Math.max(G.shake, .35); }
    const E = P.egg; E.visible = g > 0 && k < OUT; const s = ease(g) * (1 + .10 * beat); E.position.set(X, 1.15 + .25 * ease(clamp((k - .2) / .25)), Z); E.scale.set(.92 * s + .001, 1.22 * s + .001, .92 * s + .001); E.rotation.y = k * 9; E.material.uniforms.k.value = clamp(.10 + beat * .5 + clamp((k - .46) / .04)); if (g > .55 && k < OUT) h.hide = .1;
  }
  function phoenixOut(h, r) {
    const F = fires('blue'), at = bird.at;
    if (!wide && r > .33) { wide = true; bird.open(1.7); play('ult'); play('wave'); G.shake = Math.max(G.shake, .7); F.burst(at.x, at.y, at.z - .5, 18, 17, .8); F.ring(h.x, h.z, 8, 1.4, .6); fx.shock(h.x, 0, h.z, 7, '#7fe0ff', .5); }
    const o = ease(clamp((r - .28) / .16)), f = clamp((r - .66) / .30); for (const w of P.wings) { w.visible = r > .28 && f < 1; w.position.set(at.x + w.s * .1, at.y - .5, at.z - .45); w.rotation.set(0, w.s * -.22, w.s * (.05 - .20 * (1 - o) + .10 * sin(r * 15))); w.scale.set(w.s * 4.4 * (.5 + .5 * o), 3.6 * (.5 + .5 * o), 1); w.material.uniforms.k.value = o; w.material.uniforms.f.value = f; }
  }

  function dragon(h, k, dt) {
    const F = fires('red'), X = h.x, Z = h.z, a = ease(clamp(k / .14)), g = clamp((k - .15) / .14); h.y = 0;
    h.ch.pose = { armR: [-.35 * a, 0, -1.25 * a], foreR: [-.9 * a, 0, 0], armL: [-.35 * a, 0, 1.25 * a], foreL: [-.9 * a, 0, 0], legR: [-.35 * a, 0, -.28 * a], shinR: [.6 * a, 0, 0], legL: [-.35 * a, 0, .28 * a], shinL: [.6 * a, 0, 0], torso: [-.30 * a, 0, 0], head: [-.50 * a, 0, 0] };
    if (n < 6 && k > .03 + n * .028) { const b = n * TAU / 6 * 2 + (n > 2 ? TAU / 6 : 0) + .4, x = X + sin(b) * 3, z = Z + cos(b) * 2.6; n++; play('boom'); F.whirl(x, z, .55, 4.2, 1); F.ground(x, z, 1.1, 1.8); fx.crater(x, z, 1.5, '#ff6a2b', 2); fx.slabs(x, z, .8, 4, '#8a6a5a', 14); G.shake = Math.max(G.shake, .4); }
    if (n === 6 && k > .22) { n = 7; play('roar'); fx.crater(X, Z, 4, '#ff6a2b', 3); F.ground(X, Z, 3, 2.4); }
    if (dt && k < OUT && Math.random() < dt * (low ? 26 : 55)) { const b = time.value * 7 + rnd(0, 1), q = rnd(1.4, 2.8); F.flame(X + sin(b) * q, rnd(.1, 2.6), Z + cos(b) * q, cos(b) * 7 - sin(b) * 4, rnd(1, 4), -sin(b) * 7 - cos(b) * 4, rnd(.45, 1), rnd(.3, .5), 6, 1.6); }
    if (n === 7 && k > .32) { n = 8; play('hakiUp'); }
    const E = P.eye, o = ease(clamp((k - .32) / .06)) * (1 - .9 * Math.max(0, sin(clamp((k - .405) / .025) * Math.PI))); E.visible = k > .32 && k < OUT; E.position.set(X + .46, 1.75, Z + 1.35); E.scale.set(1.15, 1.0, 1); E.rotation.set(0, .36, 0); E.material.uniforms.k.value = o; E.material.uniforms.p.value = .34 - .27 * clamp((k - .435) / .02) + .01 * sin(time.value * 40);
    if (g > .6 && k < OUT) h.hide = .1; funnel(h, g, 0);
  }
  function funnel(h, g, gone) { const o = P.funnel; o.visible = g > 0 && gone < 1; o.position.set(h.x, 0, h.z); const s = ease(g) * (1.32 + gone * 1.5); o.scale.set(s + .001, 5.2 * ease(g) * (1 + gone * .3) + .001, s + .001); o.material.uniforms.k.value = gone; }
  function dragonOut(h, r) {
    funnel(h, 1, clamp(r / .30)); if (!wide && r > .66) { wide = true; play('roar'); play('boom'); drake.roar((1 - r) * L * OUT * .8); G.shake = Math.max(G.shake, .9); fx.shock(h.x, 0, h.z, 7, '#ff8a2b', .5); fires('red').ring(h.x, h.z, 7.5, 2, .6); } if (wide && r < .90) drake.flame(low ? 1 : 2, .16, 22);
  }

  return {
    get long() { return L; }, get kind() { return kind; },
    begin(h, k) { if (!P) build(); hide(); kind = k; L = seen[k] ? AGAIN : FIRST; seen[k] = 1; tick = n = 0; out = wide = false; h.born = 0; h.inv = Math.max(h.inv, L + .3); play('hakiUp'); return L; },
    // what the camera looks at: it steps back when the body breaks out, and looks up after the bird
    view(h) { const go = () => clamp((h.t / L - OUT + .02) / .08), born = () => h.state === 'titan' && h.born > 0; return { get x() { return h.x; }, get z() { return h.z; }, get y() { return kind === 'phoenix' && born() ? Math.max(0, bird.at.y - 1.9) : kind === 'dragon' && born() ? Math.max(0, drake.mouth().y - 2.8) * .8 : 0; }, K: { get scale() { return 1.65 + (kind === 'phoenix' ? .95 : 1.0) * go(); } } }; },
    run(h, dt) {
      const k = h.t / L, bf = kind === 'phoenix'; time.value += dt; h.vx = h.vz = 0; h.inv = Math.max(h.inv, .4); h.yaw += wrap(.30 - h.yaw) * (1 - Math.exp(-dt * 7)); h.ch.rate = 14; push(h, 4.4, dt);
      if (k < OUT) return bf ? phoenix(h, k, dt) : dragon(h, k, dt);
      if (!out) { out = true; h.y = 0; h.hide = .2; P.egg.visible = P.eye.visible = false; play('boom'); G.stop = Math.max(G.stop, .06); G.shake = Math.max(G.shake, 1); const F = fires(bf ? 'blue' : 'red'); F.burst(h.x, .8, h.z, 22, 13, .9); F.ring(h.x, h.z, 6.5, 1.3, .5); F.ground(h.x, h.z, 3, 1.6); F.whirl(h.x, h.z, .7, bf ? 6 : 3, .45); fx.slabs(h.x, h.z, 2.6, 9, bf ? '#8fa6c0' : '#8a6a5a', 16); burst(h); }
      h.born = clamp((k - OUT) / (1 - OUT)); if (dt) (bf ? phoenixOut : dragonOut)(h, h.born); if (k >= 1) { hide(); h.born = 0; h.state = 'free'; h.ch.pose = null; }
    },
    tidy(h) { if (!h.born && !P?.egg.visible && !P?.funnel.visible) return; hide(); h.born = 0; },      // should something else have ended the change: nothing of it stays behind
    clear() { hide(); if (G.hero) G.hero.born = 0; },
  };
}
