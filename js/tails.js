// The tails of the fox: one finely made tail (fxtail in tools/blender/gifts.py) is bent along ropes. A rope has 8 points with real physics: springs to the wanted shape,
// weight, swing, a fixed length and the ground. All tails of one fox are one single draw. Also the fur of the fox (skin "fx").
//   makeTails(n)   n ropes. set(i, root, dir, up, side, len, o) says where a tail wants to be, step(dt) moves it, tip(i, k) = a point on it
//   fanShape()     the nine tails of a fox from its hips: used for the hero, and in the same way for the fox of a friend, whose hips come over the net (object "fxfan")
import * as THREE from './vendor/three.module.min.js';
import { makeStatic, SKINS } from './models.js';

const sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), M = 8, LONG = 3.0, END = '\n#include <colorspace_fragment>\n';
export const furTime = { value: 0 };

// ---------------------------------------------------------------- fur
const PAINT = `uniform float t;varying vec3 n,w,q,c;varying float s;
  void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),L=normalize(vec3(.38,.80,.46));float d=dot(N,L)*.5+.5,e=1.-max(0.,dot(N,V)),h=max(0.,dot(N,normalize(L+V)));
    float hair=sin(q.x*61.+sin(q.z*7.)*2.2)*sin(q.y*53.+sin(q.z*9.+q.x*4.)*2.);float k=d+hair*.055;
    float cold=step(c.r*1.35,c.b)*step(.12,c.b),pale=step(.42,c.r)*step(.42,c.g);
    vec3 o=c*(k>.66?vec3(1.06):k>.46?vec3(.86,.85,.97):vec3(.60,.58,.88));if(pale>.5)o*=1.-.07*smoothstep(.55,.95,hair);
    float p=sin((s>0.?s*15.:q.z*5.+q.y*3.)-t*5.);o+=cold*vec3(.16,.30,.75)*(.30+.45*smoothstep(.2,1.,p));
    if(s>0.){float f=s+.030*sin(w.y*9.-t*9.)+.020*sin(w.x*13.+w.z*11.+t*7.);o=mix(o,vec3(.30,.36,1.),smoothstep(.72,.80,f)*.45);o=mix(o,vec3(.55,.86,1.),step(.90,f));o=mix(o,vec3(.95,1.,1.),step(.965,f));}
    if(s>0.){float g=fract(s*22.+hair*.12);o*=1.-.10*step(.80,g);if(s<.90)o=mix(o,vec3(.17,.15,.48),smoothstep(.74,.92,e)*.62);}else if(e>.70)o=mix(o,vec3(.62,.80,1.),.55*(.75+.25*sin(t*4.+w.y*2.)));if(h>.965&&pale<.5)o=mix(o,vec3(1.),.6);gl_FragColor=vec4(o,1.);${END}}`;
const furVert = 'varying vec3 n,w,q,c;varying float s;void main(){q=position;c=color;s=0.;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}';
const fur = new THREE.ShaderMaterial({ vertexColors: true, uniforms: { t: furTime }, vertexShader: furVert, fragmentShader: PAINT }), INK = `void main(){gl_FragColor=vec4(.030,.022,.10,1.);${END}}`;
const line = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'attribute vec3 onormal;void main(){vec4 p=modelMatrix*vec4(position,1.);p.xyz+=normalize(mat3(modelMatrix)*onormal+1e-5)*.0095*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: INK });
const flame = new THREE.ShaderMaterial({ vertexColors: true, uniforms: { t: furTime }, vertexShader: 'uniform float t;' + furVert.replace('vec4 p=', 'vec3 a=position;a.xy+=vec2(sin(position.z*9.+t*17.),cos(position.z*8.+t*14.))*.10*max(0.,-position.z);vec4 p=').replace('vec4(position,1.)', 'vec4(a,1.)'),
  fragmentShader: `uniform float t;varying vec3 n,w,q,c;varying float s;void main(){float e=1.-abs(dot(normalize(n),normalize(cameraPosition-w)));vec3 o=mix(c*1.15,vec3(1.),smoothstep(.5,.1,e)*.35);if(e>.62)o=mix(o,vec3(.30,.34,1.),.6);o+=.12*sin(t*23.+q.z*9.);gl_FragColor=vec4(o,1.);${END}}` });
SKINS.fx = n => n === 'fxwisp' ? [flame, null] : [fur, line];

// ---------------------------------------------------------------- the ropes
const BEND = `attribute vec3 onormal;attribute float id;uniform vec3 P[TAILS*8];uniform vec4 S[TAILS];uniform float t;varying vec3 n,w,q,c;varying float s;
  vec3 at(int i,int k){return P[i*8+k];}
  void main(){int i=int(id+.5);q=position;c=color;float z=-position.z/${LONG.toFixed(1)};s=clamp(z,.0001,1.);float u=s*7.;int k=int(min(floor(u),6.));float f=u-float(k);
    vec3 b=at(i,k),d=at(i,k+1),a=k>0?at(i,k-1):b*2.-d,e=k<6?at(i,k+2):d*2.-b;
    vec3 C=.5*(2.*b+(d-a)*f+(2.*a-5.*b+4.*d-e)*f*f+(3.*b-a-3.*d+e)*f*f*f),D=.5*((d-a)+2.*(2.*a-5.*b+4.*d-e)*f+3.*(3.*b-a-3.*d+e)*f*f);
    vec3 T=normalize(D+1e-5),X=normalize(S[i].xyz-T*dot(S[i].xyz,T)+1e-5),Y=cross(X,T);float r=S[i].w*(1.+.05*sin(t*3.2-s*9.+id*1.7));
    vec3 R=X*position.x+Y*position.y,m=INKED>0?onormal:normal;w=C+R*r+T*(max(0.,z-1.)+min(0.,z))*${LONG.toFixed(1)}*S[i].w;n=X*m.x+Y*m.y-T*m.z;if(INKED>0)w+=normalize(n+1e-5)*.0135*S[i].w;gl_Position=S[i].w<.01?vec4(2.,2.,2.,0.):projectionMatrix*viewMatrix*vec4(w,1.);}`;
let base = null; const COPY = {};
function geo(n) { if (COPY[n]) return COPY[n]; base ||= makeStatic('fxtail').children[0].geometry; const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'color', 'onormal']) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); g.setAttribute('id', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i)), 1)); g.instanceCount = n; return COPY[n] = g; }

export function makeTails(scene, n, low) {
  const P = Array.from({ length: n * M }, () => new THREE.Vector3()), S = Array.from({ length: n }, () => new THREE.Vector4(1, 0, 0, 0)), U = { P: { value: P }, S: { value: S }, t: furTime }, V = new Float32Array(n * M * 3), W = P.map(() => new THREE.Vector3()), want = Array.from({ length: n }, () => ({ on: false, fresh: true, hard: 1, len: 1 })), O = new THREE.Vector3(), A = new THREE.Vector3();
  const mat = (ink, frag, side) => new THREE.ShaderMaterial({ defines: { TAILS: n, INKED: ink }, vertexColors: true, uniforms: U, vertexShader: BEND, fragmentShader: frag, side }), root = new THREE.Group(); let left = 0;
  for (const m of [mat(0, PAINT, THREE.FrontSide)]) { const o = new THREE.Mesh(geo(n), m); o.frustumCulled = false; root.add(o); } root.visible = false; scene.add(root);
  return {
    root, get on() { return root.visible; }, tip: (i, k = 7) => P[i * M + k],
    // root = where it grows, back = away from the body, up, side: unit vectors. o = { lift, curl, turn, wave, hard, phase }: angles in radians, hard = how stiff
    set(i, from, back, up, side, len, time, o) {
      const w = want[i], q = len * LONG / (M - 1); w.on = true; w.len = q; w.hard = o.hard || 1; if (w.fresh || W[i * M].distanceTo(from) > 4) { w.fresh = true; } S[i].set(side.x * cos(o.turn || 0) - back.x * sin(o.turn || 0), side.y * cos(o.turn || 0) - back.y * sin(o.turn || 0), side.z * cos(o.turn || 0) - back.z * sin(o.turn || 0), len * (o.fat ?? 1)); W[i * M].copy(from);
      for (let k = 1; k < M; k++) { const f = (k - 1) / (M - 2), ph = time * (o.pace || 1.7) + (o.phase || 0) - k * .75, e = o.lift + o.curl * f + sin(ph) * o.wave * (.25 + f), a = (o.turn || 0) * (1 - .25 * f) + cos(ph * .8 + 1) * o.wave * .7 * (.25 + f), c = cos(e); W[i * M + k].copy(W[i * M + k - 1]).addScaledVector(back, q * c * cos(a)).addScaledVector(side, q * c * sin(a)).addScaledVector(up, q * sin(e)); }
    },
    step(dt) {
      left = 0; for (let i = 0; i < n; i++) { const w = want[i], b = i * M; if (!w.on) { S[i].w = 0; w.fresh = true; continue; } left++; w.on = false; if (w.fresh) { w.fresh = false; for (let k = 0; k < M; k++) P[b + k].copy(W[b + k]); V.fill(0, b * 3, (b + M) * 3); continue; } if (!dt) continue;
        const m = clamp(Math.ceil(dt / .012), 1, 4), h = Math.min(dt, .05) / m; O.copy(P[b]);
        for (let s = 1; s <= m; s++) { P[b].copy(O).lerp(W[b], s / m); for (let k = 1; k < M; k++) { const j = (b + k) * 3, p = P[b + k], T = W[b + k], H = 175 * w.hard * (1 - .72 * k / M), D = 1.05 * Math.sqrt(H); A.copy(p); V[j] += (H * (T.x - p.x) - D * V[j]) * h; V[j + 1] += (H * (T.y - p.y) - D * V[j + 1] - 7) * h; V[j + 2] += (H * (T.z - p.z) - D * V[j + 2]) * h; p.x += V[j] * h; p.y += V[j + 1] * h; p.z += V[j + 2] * h; const u = P[b + k - 1]; let x = p.x - u.x, y = p.y - u.y, z = p.z - u.z; const l = Math.hypot(x, y, z) || 1, r = w.len * clamp(l / w.len, .9, 1.12) / l; p.set(u.x + x * r, Math.max(.10, u.y + y * r), u.z + z * r); V[j] = clamp((p.x - A.x) / h, -60, 60); V[j + 1] = clamp((p.y - A.y) / h, -60, 60); V[j + 2] = clamp((p.z - A.z) / h, -60, 60); } } }
      root.visible = left > 0;
    },
    // a push on all tails, stronger at the tip
    push(x, y, z) { for (let i = 0; i < n; i++) for (let k = 1; k < M; k++) { const j = (i * M + k) * 3, f = k / M; V[j] += x * f; V[j + 1] += y * f; V[j + 2] += z * f; } },
    clear() { for (const w of want) { w.on = false; w.fresh = true; } root.visible = false; }, dispose() { root.removeFromParent(); for (const o of root.children) o.material.dispose(); },
  };
}

// the nine tails of a fox. o3 = the object at its hips (it looks forward, along +z); size, lift, fan as sent over the net; more = what only the owner knows
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), F = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Vector3(), D = new THREE.Vector3(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, -1);
export function fanShape(tails, o3, size, lift, fan, time, { curl, wave = .16, hard = 1, sway = 0, grow } = {}) {
  o3.updateWorldMatrix(true, false); o3.matrixWorld.decompose(R, Q, D); X.copy(AX).applyQuaternion(Q); Y.copy(AY).applyQuaternion(Q); Z.copy(AZ).applyQuaternion(Q); curl ??= clamp(1.25 - lift * .45, .1, 1.1);
  for (let i = 0; i < 9; i++) { const q = i - 4, m = 1 - Math.abs(q) / 4, g = grow ? grow(i) : 1; if (g < .02) continue; F.copy(R).addScaledVector(X, q * .062 * size).addScaledVector(Y, (.05 - Math.abs(q) * .035) * size); tails.set(i, F, Z, Y, X, size * g * (.90 + .13 * m + (i % 2) * .05), time, { lift: lift + .80 * m - .10 * (i % 2), curl: curl * (.75 + .5 * m) * (i % 2 ? .8 : 1.1), turn: q * fan * (1 - .22 * Math.abs(q) / 4) + sway, wave, hard, phase: i * .83, fat: .74 }); }
}
