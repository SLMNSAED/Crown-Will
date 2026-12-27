// Reads the .glb files made by tools/blender/build_models.py and gives them the anime look:
// stepped (toon) light, a rim light and a dark outline. A character is one skinned mesh (one bone per body part),
// so it costs only two draw calls.
import * as THREE from './vendor/three.module.min.js';

const COMP = { 5120: Int8Array, 5122: Int16Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const STATIC = {}, RIGS = {}, LATER = {}, LATER_RIG = {};      // a model is only put together when it is needed for the first time
const geoOf = n => STATIC[n] || (STATIC[n] = LATER[n]()), rigOf = n => RIGS[n] || (RIGS[n] = LATER_RIG[n]());
export const warm = n => { if (LATER_RIG[n]) rigOf(n); else if (LATER[n]) geoOf(n); };

const steps = new THREE.DataTexture(new Uint8Array([105, 175, 255, 255]), 4, 1, THREE.RedFormat);
steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;

export function toonMaterial(rim = .35) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      `float rimv = 1. - max(0., dot(normalize(vViewPosition), normal));
       outgoingLight += diffuseColor.rgb * smoothstep(.62, .68, rimv) * ${rim.toFixed(2)};
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon' + rim;
  return m;
}
export function outlineMaterial(width, color = '#1a1430') {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 onormal;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + onormal * ${width.toFixed(4)};`);
  };
  m.customProgramCacheKey = () => 'outline' + width;
  return m;
}
const worldToon = toonMaterial(.12), propToon = toonMaterial(.3), worldLine = outlineMaterial(.035), propLine = outlineMaterial(.022), charLine = outlineMaterial(.013);

function parse(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a glb file');
  const len = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, len))), bin = 28 + len;
  const acc = i => {
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], T = COMP[a.componentType], off = bin + (v.byteOffset || 0) + (a.byteOffset || 0);
    const r = new T(buf.slice(off, off + a.count * SIZE[a.type] * T.BYTES_PER_ELEMENT)); return a.extras?.q ? Float32Array.from(r, v => v / a.extras.q) : r;      // whole numbers from pack.py back to metres
  };
  return { json, acc };
}

// joins a list of {mesh, offset, bone} into one geometry with vertex colours
function merge({ json, acc }, list, skinned) {
  const pos = [], nor = [], col = [], idx = [], bone = [], flat = [];
  for (const { mesh, offset, b } of list) for (const p of json.meshes[mesh].primitives) {
    const P = acc(p.attributes.POSITION), N = acc(p.attributes.NORMAL), I = acc(p.indices), base = pos.length / 3;
    const c = json.materials[p.material].pbrMetallicRoughness.baseColorFactor || [1, 1, 1, 1];
    for (let i = 0; i < P.length; i += 3) {
      pos.push(P[i] + offset.x, P[i + 1] + offset.y, P[i + 2] + offset.z); nor.push(N[i], N[i + 1], N[i + 2]); col.push(c[0], c[1], c[2]); bone.push(b || 0); flat.push(json.materials[p.material].name.startsWith('f_'));
    }
    for (const i of I) idx.push(base + i);
  }
  // outline normals: averaged over all points at the same place, so the outline has no gaps at sharp edges
  const sum = new Map(), key = i => `${bone[i]}|${Math.round(pos[i * 3] * 2000)}|${Math.round(pos[i * 3 + 1] * 2000)}|${Math.round(pos[i * 3 + 2] * 2000)}`, n = pos.length / 3, keys = [];
  for (let i = 0; i < n; i++) {
    const k = key(i); keys.push(k); let s = sum.get(k); if (!s) sum.set(k, s = [0, 0, 0]);
    s[0] += nor[i * 3]; s[1] += nor[i * 3 + 1]; s[2] += nor[i * 3 + 2];
  }
  const on = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { if (flat[i]) continue; const s = sum.get(keys[i]), l = Math.hypot(...s) || 1; on[i * 3] = s[0] / l; on[i * 3 + 1] = s[1] / l; on[i * 3 + 2] = s[2] / l; }
  const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.Float32BufferAttribute(a, k);
  g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('color', F(col, 3)); g.setAttribute('onormal', F(on, 3)); g.setIndex(idx);
  if (skinned) {
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = bone[i]; sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  }
  g.computeBoundingSphere();
  return g;
}

export async function loadModels(progress = () => {}) {
  let n = 0;
  const load = async f => {                                // the claude.ai artifact holds the same models as base64 in .glb.json, because public visitors there get no .glb files
    const r = await fetch(`assets/models/${f}.glb`).catch(() => null), b = r?.ok ? await r.arrayBuffer() : null; if (b && new DataView(b).getUint32(0, true) === 0x46546c67) return progress(++n / 10), parse(b);
    const j = await fetch(`assets/models/${f}.glb.json`); if (!j.ok) throw new Error(`${f}.glb: ${j.status}`); const s = atob((await j.json())[0]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); progress(++n / 10); return parse(u.buffer);
  };
  const [chars, crew, foes, hands, props, isles, life, areas, power, extra] = await Promise.all(['chars', 'crew', 'foes', 'hands', 'props', 'isles', 'life', 'areas', 'power', 'extra'].map(load));
  for (const file of [props, isles, life, areas, hands, power, extra]) for (const nd of file.json.nodes) if (nd.mesh != null) LATER[nd.name] = () => merge(file, [{ mesh: nd.mesh, offset: new THREE.Vector3() }]);
  for (const file of [chars, crew, foes, hands, extra]) rigs(file);
}
function rigs(chars) {
  const nodes = chars.json.nodes, kids = new Set(nodes.flatMap(n => n.children || []));
  nodes.forEach((root, ri) => {
    if (kids.has(ri) || !root.children) return;
    LATER_RIG[root.name] = () => { const bones = [], list = [];
    const walk = (i, parent, at) => {
      const n = nodes[i], t = new THREE.Vector3(...(n.translation || [0, 0, 0])), w = at.clone().add(t), b = bones.length;
      bones.push({ name: n.name.split('__')[1], parent, t, w });
      if (n.mesh != null) list.push({ mesh: n.mesh, offset: w, b });
      for (const c of n.children || []) walk(c, b, w);
    };
    for (const c of root.children) walk(c, -1, new THREE.Vector3());
    return { bones, geo: merge(chars, list, true) }; };
  });
}

export function makeStatic(name, { world = false, outline = true, shadow = true } = {}) {
  const g = new THREE.Group(), m = new THREE.Mesh(geoOf(name), world ? worldToon : propToon); g.userData.n = name;
  m.castShadow = shadow; m.receiveShadow = shadow; g.add(m);
  if (outline) g.add(new THREE.Mesh(geoOf(name), world ? worldLine : propLine));
  return g;
}

// a ship broken in two: the same points, but the triangles are shared out to a front and a back part
const HALVES = {};
export function makeHalves(name) {
  const g = geoOf(name); if (!HALVES[name]) { const P = g.attributes.position, I = g.index.array, l = [[], []]; for (let i = 0; i < I.length; i += 3) l[P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2]) > 0 ? 0 : 1].push(I[i], I[i + 1], I[i + 2]); HALVES[name] = l.map(x => { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(x); h.boundingSphere = g.boundingSphere; return h; }); }
  return HALVES[name].map(h => { const o = new THREE.Group(); o.add(new THREE.Mesh(h, worldToon), new THREE.Mesh(h, worldLine)); return o; });
}

export function makeChar(name) {
  const rig = rigOf(name), bones = {}, list = [], root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  for (const b of rig.bones) {
    const o = new THREE.Bone(); o.position.copy(b.t); o.rotation.order = 'YXZ';
    (b.parent < 0 ? body : list[b.parent]).add(o); list.push(o); bones[b.name] = o; o.userData.y0 = b.t.y;
  }
  const skel = new THREE.Skeleton(list, rig.bones.map(b => new THREE.Matrix4().makeTranslation(-b.w.x, -b.w.y, -b.w.z)));
  bones.head.scale.setScalar(['brute', 'boss', 'volkar', 'pincer', 'magda', 'raiko', 'gantry', 'boro', 'moray', 'warden', 'aurel', 'kragg', 'treacle', 'onigar', 'unitzero', 'skoldir', 'champ', 'admiral_b'].includes(name) || /_c$|2$/.test(name) ? 1.08 : 1.2);      // big anime heads
  const mat = toonMaterial(.4), mesh = new THREE.SkinnedMesh(rig.geo, mat), line = new THREE.SkinnedMesh(rig.geo, charLine);
  for (const m of [mesh, line]) { m.bind(skel, new THREE.Matrix4()); m.bindMode = 'attached'; m.frustumCulled = false; body.add(m); }
  mesh.castShadow = true; mesh.receiveShadow = true;
  return { name, root, body, bones, mat, dispose() { mat.dispose(); skel.dispose(); root.removeFromParent(); } };
}
