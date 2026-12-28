// All effects come from fixed pools, so a busy fight creates no garbage and few draw calls.
import * as THREE from './vendor/three.module.min.js';

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), M = new THREE.Matrix4(), Z = new THREE.Vector3(0, 0, 1), C = new THREE.Color(), HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
const rnd = (a, b) => a + Math.random() * (b - a);

export class Fx {
  constructor(scene, low) {
    this.scene = scene;
    const inst = (geo, n, opt) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#fff', ...opt }), n); m.frustumCulled = false; for (let i = 0; i < n; i++) { m.setMatrixAt(i, HIDE); m.setColorAt(i, C.set('#fff')); } scene.add(m); return { m, p: Array.from({ length: n }, () => ({ life: 0 })), i: 0 }; };
    this.sparks = inst(new THREE.OctahedronGeometry(1, 0), 260);
    // clouds: lit from above in three tones, and they are eaten away by holes when they get old
    this.puffs = inst(new THREE.IcosahedronGeometry(1, low ? 1 : 2), 130); this.ages = new THREE.InstancedBufferAttribute(new Float32Array(130 * 2), 2).setUsage(THREE.DynamicDrawUsage); this.puffs.m.geometry.setAttribute('age', this.ages); this.puffs.m.material = new THREE.ShaderMaterial({
      vertexShader: `attribute vec2 age;varying vec3 n,q,k;varying vec2 g;void main(){n=normal;q=position;g=age;k=instanceColor;float b=1.+.13*sin(position.x*5.+age.y*9.)+.11*sin(position.y*6.-age.y*7.)+.09*sin(position.z*7.+age.y*5.);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position*b,1.);}`,
      fragmentShader: `varying vec3 n,q,k;varying vec2 g;void main(){float w=.5+.25*sin(q.x*6.+g.y*20.)+.25*sin(q.y*7.-q.z*6.+g.y*11.);if(w<(g.x-.5)*2.1)discard;float l=n.y*.62+n.z*.34+.30+.12*sin(q.x*9.+q.z*7.+g.y*30.);vec3 o=l<.12?k*.50:l<.52?k*.80:l<.92?k:mix(k,vec3(1.),.38);gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}` });
    // crescents (sword trails) and shock rings share one shader
    const strip = (arc, inner, seg) => {
      const pos = [], uv = [], idx = [];
      for (let i = 0; i <= seg; i++) for (let j = 0; j < 2; j++) { const u = i / seg, a = (u - .5) * arc, r = j ? 1 : inner; pos.push(Math.sin(a) * r, 0, Math.cos(a) * r); uv.push(u, j); }
      for (let i = 0; i < seg; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
    };
    const mat = frag => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { p: { value: 0 }, c: { value: new THREE.Color() } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float p;uniform vec3 c;void main(){${frag}\n#include <colorspace_fragment>\n}` });
    const pool = (n, geo, frag, order) => Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, mat(frag)); m.visible = false; m.frustumCulled = false; m.renderOrder = order; scene.add(m); return { m, life: 0 }; });
    this.arcs = pool(12, strip(3.9, .35, 40), `
      float h=min(1.,p*2.6), tail=max(0.,p*1.7-.7); float w=sin(3.1416*clamp((u.x-tail)/max(.001,h-tail),0.,1.));
      if(u.x>h||u.x<tail) discard; float e=1.-.85*w*(1.-p*.6); if(u.y<e) discard; float k=(u.y-e)/(1.-e+.001);
      float s=sin(k*23.+u.x*3.)*.5+.5*sin(k*41.-u.x*5.); vec3 col=mix(c,vec3(1.),step(.50,k-.10*s)); float a=k<.40?smoothstep(0.,.34,k)*(s>.1?.95:.35):1.; if(k>.93) col=c; gl_FragColor=vec4(col,a*(1.-smoothstep(.75,1.,p)));`, 5);
    this.rings = pool(16, strip(Math.PI * 2, .55, 64), `float n=.5+.5*sin(u.x*75.4+p*4.)*sin(u.x*31.4-p*9.),e=mix(.05,.95,p)-.10*n*(1.-p); if(u.y<e) discard; float k=(u.y-e)/(1.-e+.001); vec3 col=mix(c,vec3(1.),step(.62,k)*step(k,.93)); gl_FragColor=vec4(col,(k<.62?.25+.75*k*k*2.:1.)*(1.-p*p));`, 4);
    const plane = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    this.discs = pool(14, plane, `vec2 q=u*2.-1.; float d=length(q); if(d>1.) discard; float a=.20+.30*step(d,p); if(d>.94) a=.95; gl_FragColor=vec4(c,a);`, 2);
    this.lanes = pool(6, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5), `vec2 q=abs(u-.5)*2.; float a=.20+.30*step(1.-u.y,p); if(q.x>.88) a=.9; gl_FragColor=vec4(c,a);`, 2);
    // four pointed impact stars that always face the camera
    const star = new THREE.PlaneGeometry(2, 2);
    this.stars = pool(12, star, `vec2 q=abs(u*2.-1.); float s=pow(q.x,.5)+pow(q.y,.5); if(s>1.) discard; gl_FragColor=vec4(mix(vec3(1.),c,step(.72,s)),1.);`, 8);
    for (const s of this.stars) s.m.material.depthTest = false;
    this.nums = Array.from({ length: 24 }, () => { const e = document.createElement('b'); e.className = 'dmg'; document.getElementById('nums').append(e); return { e, life: 0 }; }); this.ni = 0;
  }
  take(pool) { let b = pool[0]; for (const o of pool) { if (o.life <= 0) return o; if (o.life < b.life) b = o; } return b; }

  spark(x, y, z, vx, vy, vz, color, size = .07, life = .35, len = 4, grav = 9) {
    const s = this.sparks, p = s.p[s.i]; Object.assign(p, { x, y, z, vx, vy, vz, size, life, max: life, len, grav }); s.m.setColorAt(s.i, C.set(color)); s.m.instanceColor.needsUpdate = true; s.i = (s.i + 1) % s.p.length;
  }
  puff(x, y, z, vx, vy, vz, color, size = .3, life = .5) {
    const s = this.puffs, p = s.p[s.i]; Object.assign(p, { x, y, z, vx, vy, vz, size, life, max: life }); this.ages.setXY(s.i, 0, Math.random()); s.m.setColorAt(s.i, C.set(color)); s.m.instanceColor.needsUpdate = true; s.i = (s.i + 1) % s.p.length;
  }
  burst(x, y, z, color, n = 10, sp = 8, size = .07) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.4, 1) * sp; this.spark(x, y, z, Math.sin(a) * v, rnd(-.1, .9) * sp, Math.cos(a) * v, i % 3 ? color : '#ffffff', size * rnd(.7, 1.4), rnd(.2, .45)); } }
  dust(x, z, n = 6, sp = 3, color = '#fff3dc', size = .28) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(0, .5); this.puff(x + Math.sin(a) * .3, .12, z + Math.cos(a) * .3, Math.sin(a) * sp, rnd(.3, 1.2), Math.cos(a) * sp, color, size * rnd(.7, 1.3), rnd(.3, .55)); } }
  splash(x, z) { for (let i = 0; i < 9; i++) this.puff(x + rnd(-.6, .6), -2.4, z + rnd(-.6, .6), rnd(-1, 1), rnd(4, 9), rnd(-1, 1), '#e8fbff', rnd(.2, .45), rnd(.5, .8)); }
  bolt(x1, y1, z1, x2, y2, z2, color = '#fff27a') {             // lightning made of short stretched sparks
    let px = x1, py = y1, pz = z1; const n = 6;
    for (let i = 1; i <= n; i++) {
      const t = i / n, j = i < n ? .35 : 0, x = x1 + (x2 - x1) * t + rnd(-j, j), y = y1 + (y2 - y1) * t + rnd(-j, j), z = z1 + (z2 - z1) * t + rnd(-j, j), l = Math.hypot(x - px, y - py, z - pz) || .01;
      const s = this.sparks, p = s.p[s.i]; Object.assign(p, { x: (x + px) / 2, y: (y + py) / 2, z: (z + pz) / 2, vx: (x - px) / l * .001, vy: (y - py) / l * .001, vz: (z - pz) / l * .001, size: .06, life: .2, max: .2, len: l / .12 * 1.2, grav: 0 });
      s.m.setColorAt(s.i, C.set(i % 2 ? color : '#ffffff')); s.m.instanceColor.needsUpdate = true; s.i = (s.i + 1) % s.p.length; px = x; py = y; pz = z;
    }
  }
  _put(pool, x, y, z, color, life) { const o = this.take(pool); o.life = o.max = life; o.m.visible = true; o.m.position.set(x, y, z); o.m.rotation.set(0, 0, 0); o.m.material.uniforms.c.value.set(color); o.m.material.uniforms.p.value = 0; return o; }
  arc(x, y, z, yaw, r, color, { flip = false, tilt = 0, vertical = false, life = .26 } = {}) {
    const o = this._put(this.arcs, x, y, z, color, life); o.m.rotation.order = 'YXZ'; o.m.rotation.set(vertical ? 0 : -.05, yaw, vertical ? Math.PI / 2 : tilt); o.m.scale.set(flip ? -r : r, r, r); return o;
  }
  ring(x, y, z, r, color, life = .4) { const o = this._put(this.rings, x, y, z, color, life); o.r = r; o.m.scale.setScalar(.01); return o; }
  disc(x, z, r, life, color = '#ff2b3d') { const o = this._put(this.discs, x, .06, z, color, life); o.m.scale.set(r, 1, r); return o; }
  lane(x, z, yaw, w, len, life, color = '#ff2b3d') { const o = this._put(this.lanes, x, .06, z, color, life); o.m.rotation.y = yaw; o.m.scale.set(w, 1, len); return o; }
  star(x, y, z, size, color = '#ffd23c') { const o = this._put(this.stars, x, y, z, color, .13); o.r = size; o.a = rnd(0, 1.5); return o; }
  num(x, y, z, text, cls = '') { const n = this.nums[this.ni]; this.ni = (this.ni + 1) % this.nums.length; Object.assign(n, { x: x + rnd(-.3, .3), y, z, life: .75 }); n.e.textContent = text; n.e.className = 'dmg on ' + cls; }

  update(dt, cam, w, h) {
    let s = this.sparks;
    s.p.forEach((p, i) => {
      if (p.life <= 0) return; p.life -= dt; if (p.life <= 0) return s.m.setMatrixAt(i, HIDE);
      p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = Math.min(1, p.life / p.max * 1.6);
      V.set(p.vx, p.vy, p.vz).normalize(); Q.setFromUnitVectors(Z, V); s.m.setMatrixAt(i, M.compose(V.set(p.x, p.y, p.z), Q, S.set(p.size * k, p.size * k, p.size * p.len)));
    }); s.m.instanceMatrix.needsUpdate = true;
    s = this.puffs; Q.identity(); let live = false;
    s.p.forEach((p, i) => {
      if (p.life <= 0) return; live = true; p.life -= dt; if (p.life <= 0) return s.m.setMatrixAt(i, HIDE);
      const d = Math.exp(-dt * 4); p.vx *= d; p.vz *= d; p.vy = p.vy > 2 ? p.vy - 14 * dt : p.vy; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const t = 1 - p.life / p.max, k = p.size * Math.sin(Math.min(1, t * 2.6 + .3) * 1.5708) * (1 + t * .25); this.ages.setX(i, t); s.m.setMatrixAt(i, M.compose(V.set(p.x, p.y, p.z), Q, S.setScalar(Math.max(.001, k))));
    }); s.m.instanceMatrix.needsUpdate = true;
    s.m.visible = live; this.ages.needsUpdate = live; const run = (pool, f) => { for (const o of pool) if (o.life > 0) { o.life -= dt; if (o.life <= 0) { o.m.visible = false; continue; } const t = 1 - o.life / o.max; o.m.material.uniforms.p.value = t; f && f(o, t); } };
    run(this.arcs); run(this.discs); run(this.lanes);
    run(this.rings, (o, t) => o.m.scale.setScalar(Math.max(.01, o.r * (1 - (1 - t) ** 3))));
    run(this.stars, (o, t) => { o.m.quaternion.copy(cam.quaternion); o.m.rotateZ(o.a); o.m.scale.setScalar(o.r * (.6 + t)); });
    for (const n of this.nums) if (n.life > 0) {
      n.life -= dt; if (n.life <= 0) { n.e.className = 'dmg'; continue; }
      const t = 1 - n.life / .75; V.set(n.x, n.y + t * 1.1, n.z).project(cam); n.e.style.transform = `translate(${((V.x + 1) / 2 * w).toFixed(1)}px,${((1 - V.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%) scale(${(t < .15 ? 1.6 - t * 4 : 1).toFixed(2)})`; n.e.style.opacity = Math.min(1, n.life * 4);
    }
  }
  clear() { for (const p of [this.arcs, this.rings, this.discs, this.lanes, this.stars]) for (const o of p) { o.life = 0; o.m.visible = false; } }
}
