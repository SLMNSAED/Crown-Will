// Sky, sea, light, the ship deck, the islands and the map.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';
import { CHAPTERS } from './story.js';
import { makeRain } from './sea.js';

const deckHalf = x => x <= 5 ? 8 : 8 * (1 - ((x - 5) / 15) ** 1.6);       // same formula as W(x) in the Blender script
export const BIG = 1.38, LEG = 320;                       // how much larger the islands stand in the world than in Blender; metres between two islands
export const OFF = 36 * BIG;                              // from the middle of an island to the village (west) and to the captain's keep (east), same number as in areas.py
export const disc = x => Math.abs(x) < 14.6 * BIG ? 8.5 * BIG * Math.sqrt(Math.max(.05, 1 - (x / (14.6 * BIG)) ** 2)) : 0, landHalf = x => Math.max(disc(x), disc(x + OFF), disc(x - OFF), 3.2);      // three discs and the roads between them
const MASTS = [{ x: -6.5, z: -5, r: .65 }, { x: 6.5, z: -5, r: .65 }]; export const PILLARS = MASTS.map(m => ({ x: m.x * BIG, z: m.z * BIG, r: m.r * 1.25 }));   // masts, palms, ice pillars and lava rocks all stand here
const LANDMARKS = [...PILLARS, { x: -OFF - 3 * BIG, z: -5 * BIG, r: 1.35 }, ...PILLARS.map(p => ({ ...p, x: p.x + OFF, r: 1.05 }))];      // also the well of the village and the two fire pillars of the keep
export const DOCK = { x: OFF + 31 * BIG, z: 24 * BIG };         // this close to the middle of an island the ship drops anchor

// the voyage: the chapters of story.js. at = place on the map; base = how much harder than the first island; the last wave has the captain
export const STAGES = CHAPTERS.map((s, i) => ({ ...s, i, at: [[50, -110, 80, -100, 110, -80][i % 6], -LEG - 20 - LEG * i], base: i * .44 + Math.max(0, i - 12) * .9, reward: 60 + i * 10, waves: s.train ? 5 : i < 2 ? 4 : i < 6 ? 5 : i < 11 ? 6 : 7 })).map((s, i, all) => ({ ...s, ...(i === all.length - 1 ? { waves: 12, reward: 400 } : {}), half: s.id === 'deck' ? deckHalf : landHalf, x0: s.id === 'deck' ? -13.2 : -OFF - 13.3 * BIG, x1: s.id === 'deck' ? 14 : OFF + 13.3 * BIG, masts: s.id === 'deck' ? MASTS : LANDMARKS, land: s.id !== 'deck' }));
export const LAST = STAGES.length - 1;
export let stage = STAGES[LAST];
const ROOM = { ...STAGES[LAST], x0: -9.3, x1: 9.3, half: () => 5, masts: [] };      // the captain's hall inside the ship
// the Red Ridge crosses the way twice: behind the Storm Gate and before the Far Sea. gap = the middle of the only way through
const gate = i => { const a = STAGES[i].at, b = STAGES[i + 1].at; return { z: (a[1] + b[1]) / 2, gap: (a[0] + b[0]) / 2, i }; };
export const RIDGES = [gate(5), gate(15)], GAP = 30;

export function buildWorld(scene, mobile, low) {
  const sun = new THREE.DirectionalLight('#fff0d0', 2.5), SUN = new THREE.Vector3(-11, 24, 15); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 1536); Object.assign(sun.shadow.camera, { left: -23, right: 25, top: 18, bottom: -17, near: 1, far: 66 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#cfe9ff', '#c9a58c', 1.9));

  const sky = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { low: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, top: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 low,mid,top;void main(){vec3 n=normalize(d);float h=n.y;vec3 c=mix(low,mid,smoothstep(-.01,.16,h));c=mix(c,top,smoothstep(.12,.7,h));
      float s=dot(n,normalize(vec3(-.45,.20,-1.)));c=mix(c,vec3(1.,.85,.45),smoothstep(.955,.957,s)*.45);c=mix(c,vec3(1.,.98,.80),smoothstep(.975,.9765,s));
      c+=vec3(1.,.72,.38)*pow(max(s,0.),18.)*.22;if(h>.02&&${!low}){vec2 p=n.xz/(h+.16)*1.5;float a=0.,k=.5;for(int i=0;i<${mobile ? 3 : 4};i++){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        #define H(v) fract(sin(dot(v,vec2(127.1,311.7)))*43758.5)
        a+=k*mix(mix(H(q),H(q+vec2(1,0)),f.x),mix(H(q+vec2(0,1)),H(q+vec2(1,1)),f.x),f.y);p=p*vec2(1.7,2.3)+3.1;k*=.5;}
        c=mix(c,mix(low,vec3(1.),.55),smoothstep(.52,.60,a)*.30*smoothstep(.02,.18,h)+smoothstep(.62,.68,a)*.28*smoothstep(.05,.2,h));}gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` }));
  sky.renderOrder = 2; scene.add(sky);      // drawn after the ship, so hidden pixels cost nothing

  // foam[i] = a coast line: centre x, z and radius x, z. deck = foam along the big ship's hull
  const foam = Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, .001, .001));
  const sea = new THREE.Mesh(new THREE.CircleGeometry(370, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, lone: { value: 0 }, wet: { value: 0 }, deck: { value: 1 }, foam: { value: foam }, haze: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform float t,deck,wet,lone;uniform vec4 foam[3];uniform vec3 haze;
      vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5);}
      float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h(i+g);o=.5+.45*sin(t*.9+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
      void main(){float dist=length(w.xz-cameraPosition.xz);vec2 p=w.xz+vec2(t*2.2*deck,0.);
        float c1=cell(p*.17+vec2(sin(w.z*.1+t*.4)*.3)),c2=cell(p*.07+3.);
        vec3 c=mix(vec3(.04,.36,.72),vec3(.07,.50,.84),step(.28,c2));c=mix(c,vec3(.12,.62,.90),step(.62,c2));
        for(int i=0;i<3;i++){vec2 q=w.xz-foam[i].xy;q.x-=clamp(floor(q.x/${OFF.toFixed(2)}+.5),-1.,1.)*${OFF.toFixed(2)}*(1.-lone);q/=foam[i].zw;float a=atan(q.y,q.x),e=length(q)-1.+.03*sin(a*5.)-.02*sin(a*9.+1.);float m=.025*sin(t*1.6+a*7.);if(e<.45)c=mix(c,vec3(.25,.80,.88),.7);if(e<.16+m)c=vec3(.93,1.,1.);}
        float fo=1.-smoothstep(.045,.06,c1);c=mix(c,vec3(.80,.96,1.),fo*(1.-smoothstep(30.,130.,dist)));
        vec2 look=(w.xz-cameraPosition.xz)/max(dist,1.);float way=smoothstep(.80,1.,dot(look,normalize(vec2(-.45,-1.))));${mobile ? '' : `c+=vec3(1.,.86,.55)*step(.80-.30*way,cell(p*vec2(.35,.9)+t*.25))*way*.55*(1.-smoothstep(160.,340.,dist))*(1.-wet);`}c*=.94+.12*smoothstep(.2,.8,c2);      // sunlight glitters on the water
        float hull=abs(w.z)-(w.x<5.?7.:7.*(1.-pow(clamp((w.x-5.)/14.,0.,1.),1.6)));if(deck>.5&&w.x>-21.&&w.x<21.&&hull<1.1+.5*sin(w.x*1.3+t*3.))c=vec3(.93,1.,1.);
        c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.62,.72,.95),wet*.75);gl_FragColor=vec4(mix(pow(c,vec3(2.2)),haze,smoothstep(120.,370.,dist)*.85),1.);
        #include <colorspace_fragment>
      }` }));
  sea.position.y = -3; sea.renderOrder = 1; scene.add(sea);

  const group = () => { const g = new THREE.Group(); scene.add(g); return g; }, deck = group(), far = group(), backdrop = group(), land = {};
  // invisible simple shapes cast the shadows of tall things: the detailed models are too heavy for the shadow pass
  const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), cast = (to, g, x, y, z) => { const m = new THREE.Mesh(g, ghost); m.position.set(x, y, z); m.castShadow = true; to.add(m); };
  const place = (to, n, x, y, z, s, ry = 0) => { const g = makeStatic(n, { world: true, shadow: false, outline: n !== 'cloud' }); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; to.add(g); return g; };

  const ship = makeStatic('ship', { world: true }); ship.children[0].castShadow = false; deck.add(ship);
  for (const m of MASTS) { cast(deck, new THREE.CylinderGeometry(.3, .42, 13, 8), m.x, 6.5, m.z); cast(deck, new THREE.BoxGeometry(10.5, 5.6, .2), m.x, 10.6, m.z + 1.2); } cast(deck, new THREE.BoxGeometry(6.5, 4.6, 16), -17.4, 2.3, 0);
  for (const [x, s] of [[-9.5, -1], [-2.5, -1], [2.2, -1], [-8, 1], [8, 1]]) { const c = makeStatic('cannon'); c.position.set(x, 0, s * (deckHalf(x) - 1.0)); c.rotation.y = s > 0 ? 0 : Math.PI; deck.add(c); }
  const greatgun = makeStatic('greatgun'); greatgun.position.set(9.6, 0, -deckHalf(9.6) + 1.5); greatgun.rotation.y = Math.PI; greatgun.visible = false; deck.add(greatgun);      // the Foxfire Cannon of the third big ship
  const dark = place(deck, 'darkship', 24, -3, -48, 1.5, .25);
  const need = s => { if (!s.land || land[s.id]) return land[s.id]; const g = land[s.id] = group(), m = makeStatic(s.id, { world: true }); m.children[0].castShadow = false; g.add(m); g.scale.set(BIG, 1.15, BIG); for (const b of MASTS) cast(g, new THREE.CylinderGeometry(.35, .5, 5, 7), b.x, 2.5, b.z); if (!s.solo) for (const [k, x] of [['_v', -36], ['_k', 36]]) { const a = makeStatic(s.id + k, { world: true }); a.children[0].castShadow = false; a.position.x = x; g.add(a); } if (!s.solo) for (const b of MASTS) cast(g, new THREE.CylinderGeometry(.35, .5, 3.6, 7), b.x + 36, 1.8, b.z); return g; };      // an island is built when you come near it
  const fleet = group(); for (const [x, z, s, r] of [[0, 0, 1.7, .4], [-22, -14, 1.2, .9], [20, -18, 1.2, -.2]]) place(fleet, 'darkship', x, 0, z, s, r); fleet.position.set(STAGES[LAST].at[0], -3, STAGES[LAST].at[1]);
  const ridges = RIDGES.map(r => { const g = group(); g.visible = false; return g; }), buildRidge = i => { const g = ridges[i], r = RIDGES[i]; if (!g.children.length) { for (const s of [-1, 1]) for (const k of [0, 1]) place(g, 'redridge', r.gap + s * (GAP + 72 + k * 142), -3, r.z, 1.2, s < 0 ? Math.PI : 0); } g.visible = true; };
  place(far, 'island', -62, -3, -105, 2.2); place(far, 'island', 78, -3, -135, 2.7, 2.6); place(far, 'island', 10, -3, -230, 3.4, .8); place(far, 'island', 160, -3, 30, 3, 1.4);
  const clouds = []; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; clouds.push(place(backdrop, 'cloud', Math.sin(a) * 235, 16 + (i * 37 % 40), Math.cos(a) * 235, 4 + (i * 13 % 5), a + Math.PI)); }
  for (const c of clouds) c.children[0].material = new THREE.MeshBasicMaterial({ color: '#fffaf0' });
  // your ships: the small boat, the White Gull, the Golden Fox and Nine-Tail
  const SHIPS = ['sloop', 'caravel', 'foxship', 'tailship'], fleetOf = to => { let on = -1; const l = []; return k => { if (k !== on) { l[on] && (l[on].visible = false); on = k; if (!l[k]) { l[k] = makeStatic(SHIPS[k], { world: true }); to.add(l[k]); } l[k].visible = true; } }; };
  const docked = new THREE.Group(), sail = new THREE.Group(), dockShip = fleetOf(docked), sailShip = fleetOf(sail); docked.position.set(-OFF - 26 * BIG, -3, 10 * BIG); docked.rotation.y = 2.4; scene.add(docked, sail);

  const rain = makeRain(scene); let gale = false, wet = 0, sky0 = 'deck', indoor = false; const dark0 = new THREE.Color('#150d1c'), outside = scene.background;
  const SKY = { night: ['#8a78c8', '#34408a', '#0d1036'], colos: ['#fff0c8', '#ffcf8a', '#3f9ae0'], gale: ['#8f9ab4', '#3c4464', '#191e36'], dusk: ['#ffc27a', '#f0788a', '#4a3f8e'], deck: ['#ffcc9e', '#5cc2fa', '#1a66db'], cove: ['#fff0c4', '#6fd6f7', '#1f8be8'], frost: ['#f3e3ff', '#a9d4f5', '#4a7fd0'], ember: ['#ff9a5a', '#c9607a', '#4a2f6e'],
    meadow: ['#eafbd0', '#86d8f2', '#2f8fe0'], quay: ['#ffb870', '#e8809a', '#5a4a9e'], dune: ['#ffe2a0', '#f7c47a', '#3fa0d8'], harbor: ['#f2c9a0', '#b9a8b8', '#5a6a94'], grave: ['#8fd0b8', '#5a5a94', '#1f1f4a'], storm: ['#d8dcff', '#7a86c8', '#343c80'],
    circus: ['#ffd9b0', '#f09ab8', '#5a4aa8'], reef: ['#d8fff0', '#6fe0e0', '#1f86d0'], sky: ['#fff6d8', '#bfe4ff', '#5aa8f0'], court: ['#e8eef8', '#a9c4e4', '#5a7ab8'], bubble: ['#f0fff0', '#a8ecd8', '#3fa8d0'], prison: ['#d0705a', '#5a3a4a', '#1f1a2a'], fort: ['#ffb088', '#b87a8a', '#3a3f6a'],
    jungle: ['#f4ffd0', '#a0e0b8', '#3f9ad0'], coral: ['#8ff0e8', '#2f9fc8', '#123f86'], toys: ['#fff0c0', '#8fd8f0', '#3a8fe0'], sweet: ['#fff0f4', '#ffc4dc', '#b88ae8'], blossom: ['#ffe0d0', '#ffb0c4', '#6a6ac8'], lab: ['#f0ffff', '#a8e8f4', '#3a9ad8'], giants: ['#ffeec0', '#a8d8e8', '#4a7ac8'] };
  let sailing = false; const lands = STAGES.filter(s => s.land);
  const goal = SKY.deck.map(c => new THREE.Color(c)), U = sky.material.uniforms, mood = (id, now) => { sky0 = id; if (gale) id = 'gale'; if (!indoor) sun.color.set(id === 'night' ? '#a9b6ff' : '#fff0d0'); SKY[id].forEach((c, i) => goal[i].set(c)); if (now) [U.low, U.mid, U.top].forEach((u, i) => u.value.copy(goal[i])); }; mood('deck', true);
  const setFoam = (i, x, z, on) => foam[i].set(x, z, on ? 25.5 * BIG : .001, on ? 18 * BIG : .001);

  return {
    sun, sail, mood, gale(on) { if (on !== gale) { gale = on; mood(sky0); } }, get wet() { return wet; },
    film(id, isle) { stage = STAGES[LAST]; sailing = gale = false; wet = 0; sea.material.uniforms.lone.value = 0; for (const g of ridges) g.visible = false; for (const g of [deck, dark, far, docked, fleet, sail]) g.visible = false; for (const k in land) land[k].visible = false; for (let i = 0; i < 3; i++) setFoam(i, 0, 0, false); sea.material.uniforms.deck.value = 0; mood(id, true); if (isle) { const s = STAGES.find(q => q.id === isle); need(s).visible = true; land[isle].position.set(0, 0, 0); setFoam(0, 0, 0, true); far.visible = true; } },      // only sea and sky, or with an island, for the scenes
    ship: k => { dockShip(k); sailShip(k); greatgun.visible = k > 2; },
    fight(s) {                                             // show one arena at the centre of the world
      stage = s; sailing = gale = false; wet = 0; for (const g of ridges) g.visible = false; need(s); deck.visible = !s.land; far.visible = true; fleet.visible = sail.visible = false; docked.visible = s.land && !s.solo; sea.material.uniforms.lone.value = s.solo ? 1 : 0; sea.material.uniforms.deck.value = s.land ? 0 : 1;
      dark.visible = true; for (const id in land) { land[id].visible = id === s.id; land[id].position.set(0, 0, 0); } setFoam(0, 0, 0, s.land); setFoam(1, 0, 0, false); setFoam(2, 0, 0, false); mood(s.sky || s.id, true);
    },
    room(on) { indoor = on; stage = on ? ROOM : STAGES[LAST]; for (const o of [deck, sea, sky, backdrop]) o.visible = !on; scene.background = on ? dark0 : outside; sun.color.set(on ? '#ffc890' : '#fff0d0'); },      // inside the ship: no sea, no sky, lamp light
    aboard(id) {                                           // life on the big deck while the ship sails on
      stage = STAGES[LAST]; sailing = false; for (const g of ridges) g.visible = false; deck.visible = true; dark.visible = far.visible = docked.visible = fleet.visible = sail.visible = false; sea.material.uniforms.deck.value = 1; for (const k in land) land[k].visible = false; for (let i = 0; i < 3; i++) setFoam(i, 0, 0, false); mood(id, true);
    },
    voyage(near = 0) {                                     // show the whole map
      sea.material.uniforms.lone.value = 0; for (const id in land) if (!lands.some(s => s.id === id)) land[id].visible = false; for (const s of lands) if (Math.abs(s.i - near) < 2) need(s); deck.visible = far.visible = docked.visible = false; sail.visible = sailing = true; sea.material.uniforms.deck.value = 0; for (const s of lands) land[s.id]?.position.set(s.at[0], 0, s.at[1]);
    },
    update(t, dt, x = 0, z = 0) {
      if (sailing) {                                       // only what is near the ship is drawn; the sea shader knows the 3 nearest coasts
        RIDGES.forEach((r, i) => { if (Math.abs(r.z - z) < 320) buildRidge(i); else ridges[i].visible = false; }); let made = false; for (const s of lands) { s.d = Math.hypot(s.at[0] - x, s.at[1] - z); if (s.d < 330 && !land[s.id] && !made) { made = true; need(s).position.set(s.at[0], 0, s.at[1]); } if (land[s.id]) land[s.id].visible = s.d < 335; } [...lands].sort((a, b) => a.d - b.d).slice(0, 3).forEach((s, i) => setFoam(i, s.at[0], s.at[1], true)); fleet.visible = Math.hypot(STAGES[LAST].at[0] - x, STAGES[LAST].at[1] - z) < 335;
      }
      wet += ((gale ? 1 : 0) - wet) * (1 - Math.exp(-dt * 1.4)); sun.intensity = indoor ? 2.1 : 2.5 * (1 - .45 * wet); rain(indoor ? 0 : wet, dt, x, z); sea.material.uniforms.t.value = t; sea.material.uniforms.wet.value = wet; const k = 1 - Math.exp(-dt * 1.2); [U.low, U.mid, U.top].forEach((u, i) => u.value.lerp(goal[i], k)); sea.material.uniforms.haze.value.copy(U.low.value);
      sea.position.x = sky.position.x = backdrop.position.x = x; sea.position.z = sky.position.z = backdrop.position.z = z; sun.target.position.set(x, 0, z); sun.position.copy(SUN); sun.position.x += x; sun.position.z += z;
      dark.position.y = -3 + Math.sin(t * .8) * .4; dark.rotation.z = Math.sin(t * .6) * .03; docked.position.y = -3 + Math.sin(t * 1.1) * .12; docked.rotation.z = Math.sin(t * .9) * .04; fleet.position.y = -3 + Math.sin(t * .7) * .3;
    },
  };
}
