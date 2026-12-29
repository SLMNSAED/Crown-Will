// Living slime: every model whose name begins with "vn" (tools/blender/venom.py) is painted with this instead of the normal toon colours,
// also on the screen of a friend. It runs down, shines like wet glass, and its skin crawls. Bones and eyes (bright colours) stay still.
// There are two sets: 0 = the hero and all powers, 1 = the Poison Demon of the deep prison. red = 0 to 1 turns a set into the crimson plague.
import * as THREE from './vendor/three.module.min.js';
import { SKINS } from './models.js';

const time = { value: 0 }, END = '\n#include <colorspace_fragment>\n', RED = [{ value: 0 }, { value: 0 }];
const MOVE = `attribute vec3 onormal;uniform float t;vec4 crawl(float w,out float s){vec4 p=modelMatrix*vec4(position,1.);s=length(modelMatrix[0].xyz);vec3 o=normalize(mat3(modelMatrix)*onormal+1e-5);float soft=step(color.g,.4);p.xyz+=o*(s*w+min(s,1.7)*soft*.026*(sin(position.y*7.+t*5.+position.x*4.)+.6*sin(position.y*13.+t*8.-position.z*9.)));return p;}`;
const skin = (set, glass) => new THREE.ShaderMaterial({ vertexColors: true, transparent: !!glass, depthWrite: !glass, uniforms: { t: time, red: RED[set] },
  vertexShader: `${MOVE}varying vec3 n,w,q,c;void main(){float s;vec4 p=crawl(0.,s);w=p.xyz;q=position;c=color;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader: `uniform float t,red;varying vec3 n,w,q,c;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),L=normalize(vec3(.38,.80,.46));float d=dot(N,L)*.5+.5,e=1.-max(0.,dot(N,V)),h=max(0.,dot(N,normalize(L+V)));vec3 o;float a=1.;
    if(c.g>.7&&c.b<.3)o=mix(c,vec3(1.,.75,.25),red)*(1.05+.15*sin(t*7.));
    else if(c.g>.4)o=c*(d>.60?vec3(1.):d>.40?vec3(.72,.60,.84):vec3(.42,.30,.60))+step(.965,h)*.35;
    else{float l=dot(c,vec3(.45,.2,.45));vec3 b=mix(c,vec3(l*2.5,l*.10,l*.22),red);
      float f=.55*sin(q.x*8.+q.z*6.+1.5*sin(q.y*4.+t*2.2))+.45*sin(q.y*10.+t*6.+q.x*5.-q.z*4.);
      o=b*(d>.64?1.30:d>.42?.86:.44);o+=b*.55*smoothstep(.50,.58,f);o=mix(o,b*.34,.7*smoothstep(-.52,-.60,f));
      vec3 H=mix(vec3(.80,.38,1.),vec3(1.,.42,.36),red);if(e>.70)o=mix(o,H,.80);if(h>.962)o=vec3(1.);else if(h>.925)o=mix(o,H,.6);
      ${glass ? 'a=clamp(.20+.85*pow(e,1.4)+.18*smoothstep(.45,.6,f)+step(.962,h),0.,.95);' : ''}}
    gl_FragColor=vec4(o,a);${END}}` });
const edge = new THREE.ShaderMaterial({ vertexColors: true, side: THREE.BackSide, uniforms: { t: time }, vertexShader: `${MOVE}void main(){float s;vec4 p=crawl(.021,s);gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `void main(){gl_FragColor=vec4(.010,.001,.020,1.);${END}}` });
const SETS = [0, 1].map(s => [skin(s), skin(s, true)]), matOf = (name, set = 0) => SETS[set][name === 'vnglass' ? 1 : 0];

SKINS.vn = name => [matOf(name), name === 'vnglass' ? null : edge];
export const slimeTick = dt => { time.value += dt; };
export const plague = (v, set = 0) => { RED[set].value = v; };
// the Poison Demon wears set 1
export const dress = (o, set) => { o.traverse(q => { const n = q.userData.n; if (n) q.children[0].material = matOf(n, set); }); return o; };
