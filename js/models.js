// Reads the .glb files made by tools/blender/build_models.py and gives them the anime look:
// stepped (toon) light, a rim light and a dark outline. A character is one skinned mesh (one bone per body part),
// so it costs only two draw calls.
import * as THREE from './vendor/three.module.min.js';

const COMP = { 5120: Int8Array, 5122: Int16Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const STATIC = {}, RIGS = {}, LATER = {}, LATER_RIG = {};      // a model is only put together when it is needed for the first time
const geoOf = n => STATIC[n] || (STATIC[n] = LATER[n]()), rigOf = n => RIGS[n] || (RIGS[n] = LATER_RIG[n]());
export const warm = n => { if (LATER_RIG[n]) rigOf(n); else if (LATER[n]) geoOf(n); };

// light in three steps with a short soft edge between them
const ramp = new Uint8Array(64).map((_, i) => { const x = i / 63, s = (a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; return 100 + 72 * s(.22, .29) + 83 * s(.48, .55); });
const steps = new THREE.DataTexture(ramp, 64, 1, THREE.RedFormat); steps.minFilter = steps.magFilter = THREE.LinearFilter; steps.needsUpdate = true;

// assets/textures/detail.webp (tools/blender/textures.py): skin, cloth, leather, metal, hair, wood, stone, grass, sand. red = tone, green + blue = slope
const LAYERS = 9, detail = { value: new THREE.DataArrayTexture(new Uint8Array(LAYERS * 4).fill(128), 1, 1, LAYERS) }; detail.value.needsUpdate = true;
async function loadDetail(size) {
  const im = new Image(); im.src = 'assets/textures/detail.webp'; await im.decode();
  const c = document.createElement('canvas'); c.width = size; c.height = size * LAYERS; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height);
  const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, c.width, c.height).data.buffer), size, size, LAYERS);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = lite ? 1 : 4; t.needsUpdate = true; detail.value = t;
}
// kind: 'skin' = a character with its own texture positions; a number = things and islands, texture laid on from the sides, that many repeats per metre
let lite = false;                                             // weak graphics card: tone of the texture only, no slopes on the big surfaces
export function toonMaterial(rim = .35, kind = 0) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps }), own = kind === 'skin';
  m.onBeforeCompile = s => {
    if (kind) {
      s.uniforms.detail = detail;
      s.vertexShader = (own ? 'attribute vec2 duv; attribute vec2 lay; varying vec3 vD; flat varying float vLay;\n' : 'attribute float lay; varying vec3 vD; flat varying float vLay;\n')
        + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${own ? 'vD = vec3(duv * 2., lay.y / 255.); vLay = lay.x;' : 'vD = position; vLay = lay;'}`);
      s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray detail; varying vec3 vD; flat varying float vLay;\n' + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          ${own ? 'vec2 dUv = vD.xy;' : `vec3 dFace = abs(cross(dFdx(vD), dFdy(vD))); vec2 dUv = (dFace.y > dFace.x && dFace.y > dFace.z ? vD.zx : dFace.x > dFace.z ? vD.zy : vD.xy) * ${(+kind).toFixed(3)};`}
          vec3 dTex = mix(texture(detail, vec3(dUv, min(vLay, 8.))).rgb, vec3(.5), step(8.5, vLay));
          diffuseColor.rgb *= 1. + (dTex.r - .5) * ${own ? '1.5' : '1.1'};
          ${own ? 'diffuseColor.rgb *= mix(vec3(.50, .40, .56), vec3(1.), smoothstep(.10, .80, vD.z));' : ''}`)
        .replace('#include <normal_fragment_maps>', lite && !own ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
          vec3 dA = dFdx(-vViewPosition), dB = dFdy(-vViewPosition), dP = cross(dB, normal), dQ = cross(normal, dA); vec2 dX = dFdx(dUv), dY = dFdy(dUv);
          vec3 dT = dP * dX.x + dQ * dY.x, dS = dP * dX.y + dQ * dY.y; float dL = max(dot(dT, dT), dot(dS, dS)); dL = dL > 0. ? inversesqrt(dL) : 0.;
          normal = normalize(normal - (dT * (dTex.g - .5) + dS * (dTex.b - .5)) * dL * ${own ? '1.6' : '1.2'});`);
    }
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      `vec3 dV = normalize(vViewPosition); float rimv = 1. - max(0., dot(dV, normal));
       outgoingLight += diffuseColor.rgb * smoothstep(.62, .68, rimv) * ${rim.toFixed(2)};
       ${kind ? `
       #if NUM_DIR_LIGHTS > 0
       vec3 dSun = directionalLights[0].direction, dH = normalize(dSun + dV); float dN = dot(normal, dSun);
       if (vLay > 2.5 && vLay < 3.5) { vec3 dR = reflect(-dV, normal); float g = dR.y + (dTex.r - .5) * .5;                 // metal: a bright band of sky, a dark one of sea, a hard glint
         outgoingLight *= 1. + .30 * smoothstep(.10, .20, g) - .28 * smoothstep(-.05, -.18, g) * smoothstep(-.75, -.55, g); outgoingLight += (diffuseColor.rgb * .5 + .35) * smoothstep(.955, .97, dot(normal, dH)); }
       ${own ? `else if (vLay > 3.5 && vLay < 4.5) { float g = dot(normalize(dS + 1e-5), dH); g = sqrt(max(0., 1. - g * g)) + (dTex.r - .5) * .10;      // hair: a shining ring across the strands
         outgoingLight += (diffuseColor.rgb * .42 + .06) * smoothstep(.972, .984, g) * smoothstep(.05, .35, dN); }
       else if (vLay > 1.5 && vLay < 2.5) outgoingLight += (diffuseColor.rgb * .5 + .07) * smoothstep(.90, .93, dot(normal, dH)) * .6;      // leather
       else if (vLay < .5) outgoingLight *= mix(vec3(1.08, .92, .88), vec3(1.), smoothstep(.0, .55, dN));                                  // skin: warm shadows` : ''}
       #endif` : ''}
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon' + rim + kind;
  return m;
}
export function outlineMaterial(width, color = '#1a1430', tinted = false) {      // tinted = the line is a dark shade of the colour next to it
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, vertexColors: tinted });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 onormal;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + onormal * ${width.toFixed(4)};`);
    if (tinted) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = mix(diffuse, vColor.rgb * .11, .55);');
  };
  m.customProgramCacheKey = () => 'outline' + width + tinted;
  return m;
}
const worldToon = toonMaterial(.12, .30), propToon = toonMaterial(.3, .9), worldLine = outlineMaterial(.035), propLine = outlineMaterial(.022), charLine = outlineMaterial(.0105, '#1a1430', true);
// what things and islands are made of, by their colour
const HSL = {}, tone = new THREE.Color(), madeOf = c => {
  const key = c.join(); if (HSL[key] != null) return HSL[key]; tone.setRGB(c[0], c[1], c[2]).getHSL(HSL, THREE.SRGBColorSpace); const { l, s } = HSL, h = HSL.h * 360;
  return HSL[key] = l > .93 || l < .10 ? 9 : s < .17 ? 6 : h > 62 && h < 165 ? 7 : h > 200 && h < 260 && s < .3 ? 6 : h > 36 && h < 52 && s > .72 && l < .66 ? 3 : h > 28 && h < 62 && l > .66 ? 8 : h > 12 && h < 45 && l < .66 ? 5 : 1;
};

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
function merge({ json, acc }, list, skinned, straw) {
  const pos = [], nor = [], col = [], idx = [], bone = [], flat = [], duv = [], lay = [], isFlat = p => json.materials[p.material].name.startsWith('f_'); let solid = 0;
  for (const small of [false, true]) { if (small) solid = idx.length; for (const { mesh, offset, b } of list) for (const p of json.meshes[mesh].primitives) {      // small flat parts (eyes, stitches) come last: they have no outline and no shadow
    if (isFlat(p) !== small) continue;
    const P = acc(p.attributes.POSITION), N = acc(p.attributes.NORMAL), I = acc(p.indices), base = pos.length / 3;
    const c = json.materials[p.material].pbrMetallicRoughness.baseColorFactor || [1, 1, 1, 1], U = p.attributes.TEXCOORD_0 != null && acc(p.attributes.TEXCOORD_0), O = p.attributes.TEXCOORD_1 != null && acc(p.attributes.TEXCOORD_1), k = skinned ? +(json.materials[p.material].name.split('_')[2] ?? 9) : (straw && madeOf(c) === 3 ? 5 : madeOf(c));
    for (let i = 0, j = 0; i < P.length; i += 3, j += 2) {
      if (skinned) { duv.push(U ? U[j] : 0, U ? U[j + 1] : 0); lay.push(k, O ? O[j] * 255 : 255); } else lay.push(k);
      pos.push(P[i] + offset.x, P[i + 1] + offset.y, P[i + 2] + offset.z); nor.push(N[i], N[i + 1], N[i + 2]); col.push(c[0], c[1], c[2]); bone.push(b || 0); flat.push(small);
    }
    for (const i of I) idx.push(base + i);
  } }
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
  g.setAttribute('lay', new THREE.BufferAttribute(new Uint8Array(lay), skinned ? 2 : 1)); if (skinned) g.setAttribute('duv', F(duv, 2));
  if (skinned) {
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = bone[i]; sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  }
  g.computeBoundingSphere(); g.userData.solid = solid;
  return g;
}

// the files are packed with gzip (tools/blender/pack.py)
const unpack = async b => new Uint8Array(b, 0, 2)[0] === 0x1f ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
export async function loadModels(progress = () => {}, small = matchMedia('(pointer: coarse)').matches, weak = false) {
  lite = weak; let n = 0; const paint = loadDetail(small ? 256 : 512).catch(() => {});      // without the picture the game still works, only smoother
  const load = async f => {                                // the claude.ai artifact holds the same models as base64 in .glb.json, because public visitors there get no .glb files
    const r = await fetch(`assets/models/${f}.glb`).catch(() => null), b = r?.ok ? await unpack(await r.arrayBuffer()) : null; if (b && new DataView(b).getUint32(0, true) === 0x46546c67) return progress(++n / 13), parse(b);
    const j = await fetch(`assets/models/${f}.glb.json`); if (!j.ok) throw new Error(`${f}.glb: ${j.status}`); const s = atob((await j.json())[0]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const b2 = await unpack(u.buffer); progress(++n / 13); return parse(b2);
  };
  const [chars, crew, foes, hands, props, isles, life, areas, power, extra, halo, steel, gifts] = await Promise.all(['chars', 'crew', 'foes', 'hands', 'props', 'isles', 'life', 'areas', 'power', 'extra', 'halo', 'steel', 'gifts'].map(load));
  for (const file of [props, isles, life, areas, hands, power, extra, halo, steel, gifts]) for (const nd of file.json.nodes) if (nd.mesh != null) LATER[nd.name] = () => merge(file, [{ mesh: nd.mesh, offset: new THREE.Vector3() }], false, /straw|sun|star|bolt/.test(nd.name));      // yellow, but not gold
  for (const file of [chars, crew, foes, hands, extra, halo]) rigs(file); await paint;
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

const edgeOf = g => { let e = g.userData.edge; if (!e) { e = g.userData.edge = new THREE.BufferGeometry(); for (const k in g.attributes) if (k !== 'duv' && k !== 'lay') e.setAttribute(k, g.attributes[k]); e.setIndex(g.index); e.boundingSphere = g.boundingSphere; e.setDrawRange(0, g.userData.solid); } return e; };      // the same points without the flat parts
export const SKINS = {};                                      // models with a skin of their own, by the first two letters of the name: name => [material, line or null] (js/slime.js)
export function makeStatic(name, { world = false, outline = true, shadow = true } = {}) {
  const own = SKINS[name.slice(0, 2)]?.(name), g = new THREE.Group(), m = new THREE.Mesh(geoOf(name), own ? own[0] : world ? worldToon : propToon); g.userData.n = name;
  m.castShadow = shadow; m.receiveShadow = shadow; g.add(m);
  if (outline && (!own || own[1])) g.add(new THREE.Mesh(geoOf(name), own ? own[1] : world ? worldLine : propLine));
  return g;
}

// a ship broken in two: the same points, but the triangles are shared out to a front and a back part
const HALVES = {};
export function makeHalves(name) {
  const g = geoOf(name); if (!HALVES[name]) { const P = g.attributes.position, I = g.index.array, l = [[], []]; for (let i = 0; i < I.length; i += 3) l[P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2]) > 0 ? 0 : 1].push(I[i], I[i + 1], I[i + 2]); HALVES[name] = l.map(x => { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(x); h.boundingSphere = g.boundingSphere; return h; }); }
  return HALVES[name].map(h => { const o = new THREE.Group(); o.add(new THREE.Mesh(h, worldToon), new THREE.Mesh(h, worldLine)); return o; });
}

// Iron Will: black over the blade of a weapon (the points of that bone from z = from on), and over stretched rubber arms and their fists
export const IRON = { on: () => false };
export const rubberArm = () => { const o = makeStatic('rubberarm', { shadow: false }); if (IRON.on()) o.add(makeStatic('ironarm', { shadow: false })); return o; }, rubberFist = () => IRON.on() ? 'ironfist' : 'fist';
const BLADES = {};
export function makeBlade(name, bone, from, mat, line) {      // name = a character, or 'blade_...' for a sword of its own (tools/blender/steel.py)
  const own = name.startsWith('blade_'), rig = own ? null : rigOf(name), id = name + bone, g = new THREE.Group(); if (!(id in BLADES)) {
    const b = own ? 0 : rig.bones.findIndex(o => o.name === bone), G = own ? geoOf(name) : rig.geo, I = G.index.array, si = G.attributes.skinIndex, P = G.attributes.position, O = G.attributes.onormal, pos = [], nor = [], on = [], w = own ? new THREE.Vector3() : rig.bones[b]?.w;
    if (b >= 0) for (let i = 0; i < G.userData.solid; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (t.some(v => (si && si.getX(v) !== b) || P.getZ(v) - w.z < from - .09) || Math.max(...t.map(v => P.getZ(v) - w.z)) < from + .05) continue; for (const v of t) { pos.push(P.getX(v) - w.x, P.getY(v) - w.y, P.getZ(v) - w.z); nor.push(G.attributes.normal.getX(v), G.attributes.normal.getY(v), G.attributes.normal.getZ(v)); on.push(O.getX(v), O.getY(v), O.getZ(v)); } }
    BLADES[id] = pos.length ? [.004, .017].map(d => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((v, i) => v + on[i] * d), 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return q; }) : null;
  }
  if (BLADES[id]) g.add(new THREE.Mesh(BLADES[id][0], mat), new THREE.Mesh(BLADES[id][1], line)); return g;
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
  const mat = toonMaterial(.34, 'skin'), mesh = new THREE.SkinnedMesh(rig.geo, mat), line = new THREE.SkinnedMesh(edgeOf(rig.geo), charLine);
  for (const m of [mesh, line]) { m.bind(skel, new THREE.Matrix4()); m.bindMode = 'attached'; m.frustumCulled = false; body.add(m); }
  line.castShadow = true; mesh.receiveShadow = true;
  return { name, root, body, bones, mat, dispose() { mat.dispose(); skel.dispose(); root.removeFromParent(); } };
}
