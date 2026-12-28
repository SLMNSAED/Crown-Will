// The heavy effects that all fruits and the Will share. They are added to the Fx object, so a friend in a room sees them too (js/coop.js sends every call).
//   bolt = forked lightning, slice = a long thin cut, shock = a dome of pressed air, shatter = the air breaks like glass,
//   crater = burning cracks in the ground, slabs = pieces of ground that are pushed up one after the other
//   surge = black lightning (a black heart, a white edge, a glow), maelstrom = a storm that turns on the ground
// Everything comes from fixed pools: nothing is created during a fight.
import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), C = new THREE.Color(), OUT = '\n#include <colorspace_fragment>\n';
const dark = c => c.r * .3 + c.g * .59 + c.b * .11 < .03;

export function addEffects(fx, scene, low) {
  const time = { value: 0 }, put = m => { m.visible = false; m.frustumCulled = false; scene.add(m); return m; }, shader = (o, blend) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...(blend ? { blending: blend } : {}), ...o });
  // ---------------------------------------------------------------- lines of light: lightning (kind 0, dark Will = 2) and cuts (kind 1); all in one draw call
  const N = low ? 300 : 620, g = new THREE.InstancedBufferGeometry(), at = {}; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
  for (const [n, k] of [['a', 3], ['b', 3], ['d', 4], ['col', 3]]) { at[n] = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, at[n]); }
  const lines = put(new THREE.Mesh(g, shader({ uniforms: { t: time },
    vertexShader: `attribute vec3 a,b,col;attribute vec4 d;varying vec2 u;varying vec4 D;varying vec3 c;void main(){u=position.xy;D=d;c=col;if(d.x<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec4 A=viewMatrix*vec4(a,1.),B=viewMatrix*vec4(b,1.);vec2 q=B.xy/max(.1,-B.z)-A.xy/max(.1,-A.z);q=length(q)<.0001?vec2(0.,1.):normalize(q);vec4 P=mix(A,B,position.y);float w=d.x*(d.y>.5&&d.y<1.5?1.:.75+.25*sin(d.z*40.+d.w*30.));
      P.xy+=vec2(-q.y,q.x)*position.x*w+q*(position.y*2.-1.)*w*(d.y>.5&&d.y<1.5?0.:.3);gl_Position=projectionMatrix*P;}`,
    fragmentShader: `varying vec2 u;varying vec4 D;varying vec3 c;void main(){float x=abs(u.x),y=u.y,k=D.w;
      if(D.y>.5&&D.y<1.5){float w=pow(max(0.,sin(3.1416*y)),.55)*(1.-smoothstep(.45,1.,k));if(y>k*7.||x>w)discard;float q=x/(w+.001);gl_FragColor=vec4(q<.42?vec3(1.):c,q<.42?1.:.85*(1.-q)*1.7);}
      else{float f=step(.12,fract(sin(D.z*91.+floor(k*9.))*437.));if(k>.35&&f<.5)discard;bool dk=D.y>1.5;float fade=1.-k*k;gl_FragColor=x<.26*fade+.06?vec4(dk?vec3(.012,0.,.004):vec3(1.),1.):vec4(dk?vec3(.62,.012,.03):c,pow(1.-x,1.7)*.85*fade);}${OUT}}` }))); lines.renderOrder = 7;
  const L = Array.from({ length: N }, () => ({ life: 0 })); let li = 0, lineOn = false;
  function seg(x1, y1, z1, x2, y2, z2, w, kind, life, color, late = 0) { const i = li, p = L[i]; li = (li + 1) % N; p.life = p.max = life; p.w = w; p.late = late; at.a.setXYZ(i, x1, y1, z1); at.b.setXYZ(i, x2, y2, z2); at.d.setXYZW(i, late > 0 ? 0 : w, kind, Math.random(), 0); at.col.setXYZ(i, color.r, color.g, color.b); at.a.needsUpdate = at.b.needsUpdate = at.col.needsUpdate = true; lineOn = true; }
  function fork(x1, y1, z1, x2, y2, z2, n, w, wild, kind, life, twigs) {
    let px = x1, py = y1, pz = z1; const len = Math.hypot(x2 - x1, y2 - y1, z2 - z1) || 1, j = Math.min(1.1, len * wild), dx = (x2 - x1) / n, dy = (y2 - y1) / n, dz = (z2 - z1) / n;
    for (let i = 1; i <= n; i++) { const e = i < n ? j * (.4 + .6 * Math.sin(i / n * Math.PI)) : 0, x = x1 + dx * i + rnd(-e, e), y = y1 + dy * i + rnd(-e, e) * .7, z = z1 + dz * i + rnd(-e, e); seg(px, py, pz, x, y, z, w * (1 - .35 * i / n), kind, life * rnd(.75, 1.1), C); if (twigs > 0 && i < n && Math.random() < twigs / n) { const l = len * rnd(.14, .3); fork(x, y, z, x + dx * n / len * l + rnd(-l, l), Math.max(.05, y + dy * n / len * l + rnd(-l, l) * .6), z + dz * n / len * l + rnd(-l, l), 3, w * .5, .12, kind, life * .7, 0); } px = x; py = y; pz = z; }
  }
  fx.bolt = (x1, y1, z1, x2, y2, z2, color = '#fff27a', size = 1) => { C.set(color); const len = Math.hypot(x2 - x1, y2 - y1, z2 - z1); fork(x1, y1, z1, x2, y2, z2, Math.max(3, Math.min(low ? 5 : 8, Math.round(len * 1.1))), (.13 + Math.min(.12, len * .012)) * size, .09, dark(C) ? 2 : 0, .26, low ? 1 : 2.2); };
  // from one point to another; it runs through and closes again
  fx.slice = (x1, y1, z1, x2, y2, z2, color = '#ffffff', w = .12, life = .32, late = 0) => seg(x1, y1, z1, x2, y2, z2, w, 1, life, C.set(color), late);

  // ---------------------------------------------------------------- pools of single things
  const pool = (n, geo, vertexShader, frag, order, side) => Array.from({ length: n }, () => { const m = put(new THREE.Mesh(geo, shader({ uniforms: { t: time, p: { value: 0 }, s: { value: 0 }, c: { value: new THREE.Color() } }, vertexShader, fragmentShader: `uniform float t,p,s;uniform vec3 c;${frag}`, side: side ?? THREE.DoubleSide }))); m.renderOrder = order; return { m, life: 0 }; });
  const take = (l, x, y, z, color, life) => { let o = l[0]; for (const q of l) { if (q.life <= 0) { o = q; break; } if (q.life < o.life) o = q; } o.life = o.max = life; o.m.visible = true; o.m.position.set(x, y, z); const U = o.m.material.uniforms; U.c.value.set(color); U.p.value = 0; U.s.value = Math.random() * 9; return o; };
  // pressed air: only the edge of the dome can be seen, with stripes that run up
  const domes = pool(low ? 4 : 6, new THREE.SphereGeometry(1, low ? 24 : 36, low ? 10 : 16, 0, TAU, 0, Math.PI * .56), 'varying vec3 n,q;void main(){q=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec3 n,q;void main(){float e=pow(1.-abs(n.z),2.4),a=atan(q.z,q.x),w=.5+.5*sin(a*14.+q.y*9.-t*20.+s);float k=e*(.75+.4*w)+.5*smoothstep(.16,.0,q.y)*(1.-p);float o=k*(1.-p*p);if(o<.03)discard;gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.55,.95,k)),min(.92,o));${OUT}}`, 5);
  // the air as a sheet of glass: first cracks run outwards, then the pieces fly
  const glass = (() => {
    const pos = [], mid = [], cell = [], sd = [], idx = [], R = [0, .16, .36, .62, 1], S = low ? 11 : 15, P = R.map((r, i) => Array.from({ length: S }, (_, k) => { const a = (k + (i ? rnd(-.32, .32) : 0)) / S * TAU, q = r * (i ? rnd(.86, 1.14) : 0); return [Math.sin(a) * q, Math.cos(a) * q]; }));
    for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < S; k++) { const q = [P[i][k], P[i][(k + 1) % S], P[i + 1][(k + 1) % S], P[i + 1][k]], mx = q.reduce((a, v) => a + v[0], 0) / 4, my = q.reduce((a, v) => a + v[1], 0) / 4, r = Math.random(), b = pos.length / 3; q.forEach((v, j) => { pos.push(v[0], v[1], 0); mid.push(mx, my); cell.push([0, 1, 1, 0][j], [0, 0, 1, 1][j]); sd.push(r); }); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const o = new THREE.BufferGeometry(); for (const [n, v, k] of [['position', pos, 3], ['mid', mid, 2], ['cell', cell, 2], ['sd', sd, 1]]) o.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); o.setIndex(idx); return o;
  })();
  const panes = pool(low ? 5 : 8, glass, `attribute vec2 mid,cell;attribute float sd;uniform float p;varying vec2 u,m;varying float k,q;mat2 r(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}void main(){u=cell;m=position.xy;k=sd;float d=length(mid);q=clamp((p-.40-d*.08)/.52,0.,1.);
      vec2 v=(position.xy-mid)*(1.-q*.55);v=r((sd-.5)*q*9.)*v;v.x*=cos(q*sd*11.);vec3 w=vec3(mid+v+normalize(mid+.001)*q*(.5+sd*1.1),(sd-.35)*q*2.2);w.y-=q*q*1.5;if(d>p*7.)w=vec3(0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}`,
    `varying vec2 u,m;varying float k,q;void main(){vec2 e=min(u,1.-u);float d=length(m),w=.05+.05*(1.-d),l=min(e.x*(.5+d*1.5),e.y*.7);float g=.5+.5*sin((m.x*1.7+m.y)*13.+k*20.);vec3 o=mix(c,vec3(1.),step(l,w*.55)*.9+.35*step(.86,g));float a=l<w*.55?1.:l<w?.8:.10+.26*k*k+.22*step(.86,g);gl_FragColor=vec4(o,a*(1.-q*q));${OUT}}`, 9);
  // cracks in the ground: v = across the crack, r = how far from the middle
  const web = (() => {
    const pos = [], u = [], quad = (a, b, w1, w2, r1, r2) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, A = [a[0] + nx * w1, 0, a[1] + nz * w1], B = [a[0] - nx * w1, 0, a[1] - nz * w1], D = [b[0] + nx * w2, 0, b[1] + nz * w2], E = [b[0] - nx * w2, 0, b[1] - nz * w2]; pos.push(...A, ...B, ...D, ...B, ...E, ...D); u.push(1, r1, -1, r1, 1, r2, -1, r1, -1, r2, 1, r2); };
    for (let i = 0; i < 12; i++) { let a = i / 12 * TAU + rnd(-.12, .12), q = [0, 0], w = .085; const len = rnd(.68, 1); for (let k = 1; k <= 6; k++) { a += rnd(-.26, .26); const r = len * k / 6, n = [Math.sin(a) * r, Math.cos(a) * r], w2 = .085 * (1 - k / 6); quad(q, n, w, w2, r - len / 6, r); if (k > 1 && k < 6) { const s = a + rnd(.4, .9) * (k % 2 ? 1 : -1), l = rnd(.12, .26), e = [n[0] + Math.sin(s) * l, n[1] + Math.cos(s) * l]; quad(n, e, w2 * .8, 0, r, r + l); } q = n; w = w2; } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return o;
  })();
  const holes = pool(low ? 5 : 8, web, 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec2 u;void main(){if(u.y>p*s)discard;float x=abs(u.x),h=.62+.25*sin(t*9.+u.y*14.),f=1.-smoothstep(.62,1.,p);vec3 o=x>h?vec3(.035,.018,.015):x>h*.45?c:mix(c,vec3(1.),.65);float cool=smoothstep(.35,.9,p);o=mix(o,vec3(.035,.018,.015),cool*.8);gl_FragColor=vec4(o,f*.95);${OUT}}`, 1);

  // ---------------------------------------------------------------- black lightning: a crooked band from a to b that always looks at the camera and jumps 24 times a second
  const band = (() => { const n = low ? 26 : 40, pos = [], idx = []; for (let i = 0; i <= n; i++) pos.push(-1, i / n, 0, 1, i / n, 0); for (let i = 0; i < n; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); return o; })();
  const surges = pool(low ? 14 : 22, band, `uniform vec3 a,b;uniform float t,p,s,w;varying vec2 u;varying float l;float h(float n){return fract(sin(n*12.9898+s*7.31)*43758.5);}float j(float x,float k){float i=floor(x),n=floor(t*24.)*17.+k;return mix(h(i+n),h(i+1.+n),fract(x))*2.-1.;}
      void main(){float v=position.y,g=min(1.,p*7.+.25);l=length(b-a);u=vec2(position.x,v);vec4 A=viewMatrix*vec4(a,1.),B=viewMatrix*vec4(b,1.),P=mix(A,B,v*g);vec2 q=B.xy/max(.1,-B.z)-A.xy/max(.1,-A.z);q=length(q)<.0001?vec2(0.,1.):normalize(q);vec2 n=vec2(-q.y,q.x);float f=l/(w+.25),e=min(1.,v*6.)*min(1.,(1.-v)*5.+.25);
      P.xy+=n*(j(v*f*.9,3.)*.62+j(v*f*2.3,41.)*.30)*w*e;P.xy+=n*position.x*w*(.42+.75*min(1.,v*3.))*(.82+.3*h(floor(v*f*3.)+floor(t*24.)))*(1.-smoothstep(.45,1.,p));gl_Position=projectionMatrix*P;}`,
    `varying vec2 u;varying float l;void main(){float x=abs(u.x),z=.05*sin(u.y*l*9.-t*70.)+.04*sin(u.y*l*21.+t*50.);x+=z;vec3 o;float a=1.;if(x<.40){float f=abs(u.x-.22*sin(u.y*l*3.-t*34.));o=f<.035?c:vec3(.012,.006,.035);}else if(x<.56)o=vec3(1.);else{o=mix(c,vec3(1.),.25*(1.-x));a=pow(max(0.,1.-(x-.56)/.44),1.5)*.85;}if(a<.03)discard;gl_FragColor=vec4(o,a);${OUT}}`, 7);
  for (const o of surges) { o.m.material.uniforms.a = { value: new THREE.Vector3() }; o.m.material.uniforms.b = { value: new THREE.Vector3() }; o.m.material.uniforms.w = { value: 1 }; }
  // a storm that turns on the ground: black arms, light between them, lightning that runs along
  const storms = pool(low ? 3 : 5, new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    `varying vec2 u;void main(){float d=length(u);if(d>1.)discard;float g=atan(u.y,u.x),q=g*3.+9.*pow(d,.6)+t*7.,m=.5+.5*sin(q),n=.5+.5*sin(g*7.-d*13.-t*5.+s);float k=1.-abs(sin(q*.5+.35*sin(d*24.-t*19.+s)))*(5.+d*9.);float f=min(1.,p*8.)*(1.-smoothstep(.72,1.,p))*(1.-smoothstep(.68,1.,d+.10*n));vec3 o=mix(vec3(.010,.006,.035),c*.42,m*m*.8);float a=(.60+.32*m)*f;if(k>0.){o=k>.45?vec3(1.):c;a=f;}if(d<.10)o=vec3(1.);if(a<.02)discard;gl_FragColor=vec4(o,a);${OUT}}`, 1);

  // ---------------------------------------------------------------- slabs: pushed up by a spring when the wave reaches them, then they sink back
  const M = low ? 34 : 72, slab = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .5, .8), new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: .1 }), M), B = Array.from({ length: M }, () => ({ life: 0 })), D = new THREE.Object3D(); put(slab); slab.castShadow = !low; D.rotation.order = 'YXZ'; let bi = 0, slabOn = false; for (let i = 0; i < M; i++) slab.setColorAt(i, C.set('#fff')); D.scale.setScalar(0); D.updateMatrix(); for (let i = 0; i < M; i++) slab.setMatrixAt(i, D.matrix);
  const raise = (x, z, yaw, size, late, life, color) => { const p = B[bi]; Object.assign(p, { x, z, yaw, size, late, life, k: 0, v: rnd(8, 13), tilt: rnd(.35, .75), roll: rnd(-.25, .25), on: true }); slab.setColorAt(bi, C.set(color).multiplyScalar(rnd(.8, 1.12))); slab.instanceColor.needsUpdate = true; bi = (bi + 1) % M; slabOn = true; };

  Object.assign(fx, {
    // w = half as wide as it is; life in seconds
    surge(x1, y1, z1, x2, y2, z2, w = .5, color = '#5a6bff', life = .24) { const o = take(surges, 0, 0, 0, color, life), U = o.m.material.uniforms; U.a.value.set(x1, y1, z1); U.b.value.set(x2, y2, z2); U.w.value = w; },
    maelstrom(x, z, r = 5, life = 1.6, color = '#5a6bff') { const o = take(storms, x, .085 + Math.random() * .01, z, color, life); o.r = r; o.m.scale.setScalar(.01); },
    shock(x, y, z, r, color = '#ffffff', life = .5) { const o = take(domes, x, y, z, color, life); o.r = r; o.m.scale.setScalar(.01); },
    // yaw = where it looks; without a yaw it stands across the view. r = how big
    shatter(x, y, z, r, color = '#dff6ff', life = .85, yaw = 0, lean = -.18) { const o = take(panes, x, y, z, color, life); o.m.rotation.set(lean, yaw, rnd(0, TAU), 'YXZ'); o.m.scale.setScalar(r); },
    crater(x, z, r, color = '#ff6a2b', life = 2.2) { const o = take(holes, x, .075 + Math.random() * .012, z, color, life); o.m.material.uniforms.s.value = 7 * Math.max(1, life / 1.4); o.m.rotation.y = rnd(0, TAU); o.m.scale.set(r, 1, r); },
    // n slabs in a ring (dir = undefined) or in a line; speed = how fast the wave runs
    slabs(x, z, r, n = 9, color = '#9a8f7e', speed = 16, dir, size = 1) { if (low) n = Math.ceil(n * .6); for (let i = 0; i < n; i++) { if (dir === undefined || dir === null) { const a = i / n * TAU + rnd(-.15, .15), q = r * rnd(.85, 1.1); raise(x + Math.sin(a) * q, z + Math.cos(a) * q, a, size * rnd(.7, 1.25) * (.6 + r * .1), r / speed, rnd(1, 1.5), color); } else { const q = (i + .6) / n * r, s = (i % 2 ? .8 : -.8) * rnd(.5, 1.2) * size; raise(x + Math.sin(dir) * q + Math.cos(dir) * s, z + Math.cos(dir) * q - Math.sin(dir) * s, dir + (i % 2 ? .5 : -.5), size * rnd(.8, 1.3), q / speed, rnd(1, 1.5), color); } } },
  });
  const up = fx.update.bind(fx), clear = fx.clear.bind(fx), low2 = low ? .75 : 1;
  fx.update = (dt, ...a) => {
    up(dt, ...a); if (!dt) return; time.value += dt;
    if (lineOn) { let on = false; for (let i = 0; i < N; i++) { const p = L[i]; if (p.life <= 0) continue; on = true; if (p.late > 0) { p.late -= dt; if (p.late <= 0) at.d.setX(i, p.w); continue; } p.life -= dt; if (p.life <= 0) at.d.setX(i, 0); else at.d.setW(i, 1 - p.life / p.max); } at.d.needsUpdate = true; lines.visible = lineOn = on; }
    const run = (l, f) => { for (const o of l) if (o.life > 0) { o.life -= dt; if (o.life <= 0) { o.m.visible = false; continue; } const q = 1 - o.life / o.max; o.m.material.uniforms.p.value = q; f?.(o, q); } };
    run(domes, (o, q) => { const k = o.r * (1 - (1 - q) ** 3.2) + .01; o.m.scale.set(k, k * .8, k); }); run(panes); run(holes); run(surges); run(storms, (o, q) => { const k = o.r * (1 - (1 - Math.min(1, q * 3.5)) ** 3) + .01; o.m.scale.set(k, 1, k); });
    if (slabOn) { let on = false; const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n; for (let i = 0; i < M; i++) { const p = B[i]; if (!p.on) continue; on = true; if (p.late > 0) { p.late -= dt; continue; } if (!p.up) { p.up = true; fx.puff(p.x, .15, p.z, rnd(-1, 1), rnd(1, 2.6), rnd(-1, 1), '#efe2c6', .34 * p.size * low2, .5); } p.life -= dt; if (p.life <= 0) { p.on = p.up = false; D.scale.setScalar(0); } else { for (let j = 0; j < n; j++) { p.v += (-170 * (p.k - 1) - 11 * p.v) * h; p.k += p.v * h; } const s = clamp(p.life * 3.4); D.position.set(p.x, (-.42 + .62 * p.k * s) * p.size, p.z); D.rotation.set(-p.tilt * p.k * s, p.yaw, p.roll * p.k); D.scale.setScalar(p.size); } D.updateMatrix(); slab.setMatrixAt(i, D.matrix); } slab.instanceMatrix.needsUpdate = true; slab.visible = slabOn = on; }
  };
  fx.clear = () => { clear(); for (const l of [domes, panes, holes, surges, storms]) for (const o of l) { o.life = 0; o.m.visible = false; } for (let i = 0; i < N; i++) { L[i].life = 0; at.d.setX(i, 0); } at.d.needsUpdate = true; lines.visible = lineOn = false; D.scale.setScalar(0); D.updateMatrix(); for (let i = 0; i < M; i++) { B[i].on = B[i].up = false; slab.setMatrixAt(i, D.matrix); } slab.instanceMatrix.needsUpdate = true; slab.visible = slabOn = false; };
}

// ---------------------------------------------------------------- the beam (js/game.js, ray and pillar): a white heart, a coloured skin that streams along it
const beamTime = { value: 0 };
export const beamTick = dt => { beamTime.value += dt; };
export function beamMaterial(color, heart) {
  const c = new THREE.Color(color), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: beamTime, c: { value: c }, a: { value: 1 } }, vertexShader: `uniform float t;varying vec2 u;varying float e;void main(){u=uv;vec3 p=position;p.xy*=1.+${heart ? '.10' : '.16'}*sin(p.z*22.-t*46.)+.06*sin(p.z*9.-t*30.);e=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float t,a;uniform vec3 c;varying vec2 u;varying float e;void main(){float w=.5+.5*sin(u.x*18.85+u.y*16.-t*38.),v=.5+.5*sin(u.x*31.4-u.y*27.-t*54.);${heart ? 'gl_FragColor=vec4(mix(c,vec3(1.),.72+.28*w),a);' : 'float k=e*.75+.35*w*v;if(k<.16)discard;gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.78,1.05,k)),a*min(.9,.25+k*.7));'}${OUT}}` });
  m.color = c; if (!heart) m.opacity = .6; return m;      // .color and .opacity are read by js/coop.js
}
