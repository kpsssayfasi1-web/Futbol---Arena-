import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, ss, seg, rng, halton, sq } from '../demo-sinema/util.mjs';
import { shatterPatch, shatterDepth, shellFromGeometry } from '../demo-sinema/shards.mjs';
import { state, camera, camSpeed, colY, T, D2, FEN, ropePoints } from './story.mjs';
import { bakeSky, islets, clouds } from './dunya.mjs';
import { drawHud, loadHud } from './hud.mjs';

const q = new URLSearchParams(location.search), OW = 1080, OH = 1920, K = parseFloat(q.get('k') || '0.5'), W = Math.round(OW * K), H = Math.round(OH * K), NS = parseInt(q.get('n') || '8', 10), FPS = 30;
const out = document.getElementById('out'); out.width = OW; out.height = OH; const octx = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, W / H, 0.08, 120);
const V = (...a) => new THREE.Vector3(...a), C = (c) => new THREE.Color(c);
const SUN_DAY = V(-7.4, 7.4, 6.0).normalize(), SUN_DUSK = V(4.2, 3.3, 8.6).normalize();

// --- gökyüzü (gündüz ve gün batımı bir kez pişirilir)
const S = bakeSky(R, SUN_DAY, SUN_DUSK), skyU = { tD: { value: S.day }, tN: { value: S.dusk }, uMix: { value: 0 }, uDrift: { value: 0 }, uHot: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.ShaderMaterial({ side: 2, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 vD;uniform sampler2D tD,tN;uniform float uMix,uDrift,uHot;void main(){vec3 d=normalize(vD);vec2 u=vec2(atan(d.z,d.x)/6.2831853+.5+uDrift*step(d.y,-.02),asin(clamp(d.y,-1.,1.))/3.1415927+.5);vec3 c=mix(textureLod(tD,u,0.).rgb,textureLod(tN,u,0.).rgb,uMix);c+=vec3(1.,.42,.12)*uHot*exp(-abs(d.y)*2.);gl_FragColor=vec4(c,1.);}' }));
sky.renderOrder = 3; scene.add(sky);
{ const e = new THREE.Scene(); const m = sky.clone(); e.add(m); const box = (c, i, w, h, p) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side: 2 })); b.position.set(...p); b.lookAt(0, 0, 0); e.add(b); }; box('#fff1d6', 9, 5, 5, [-7, 9, 6]); box('#dff0ff', 3.5, 1.6, 9, [9, 5, -4]); box('#ffffff', 3, 8, 2, [0, 8, -8]); scene.environment = new THREE.PMREMGenerator(R).fromScene(e, 0.02).texture; }

// --- ortak değişkenler
const U = { uDusk: { value: 0 }, uMine: { value: 0 }, uTime: { value: 0 }, uSq: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uSqC: { value: [0, 1, 2, 3].map(() => V()) }, uScorch: { value: 0 }, uFire: { value: 0 } };
const NOISE = `float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`;
// toprağın rengi: çimen dudağı, toprak katmanları, çakıl, kök. y = sütunun üstünden derinlik
const EARTH = `${NOISE}
 vec3 earth(vec3 p,float dk,float top,out float rg){ rg=.92; float n=vn(p*vec3(2.6,2.2,2.6)); vec3 pr=vec3(p.x*.8+p.z*.6,p.y,p.z*.8-p.x*.6); vec3 ps=vec3(pr.x,pr.y*.8+pr.z*.6,pr.z*.8-pr.y*.6); float f=.42*vn(ps*7.)+.33*vn(ps.zxy*15.3+3.)+.25*vn(ps.yzx*31.7+9.);
   vec3 g=dk>.5?mix(vec3(.060,.215,.040),vec3(.115,.310,.055),n):mix(vec3(.640,.440,.215),vec3(.740,.550,.300),n); g*=.90+.2*f;
   vec3 lip=dk>.5?vec3(.055,.200,.035):vec3(.560,.380,.180);
   float ed=.13+.075*vn(vec3(p.x*7.,0.,p.z*7.))+.035*vn(vec3(p.x*19.,3.,p.z*19.));
   float s=-p.y+.05*sin(p.x*3.1+p.z*2.3)+.07*n; vec3 so=mix(vec3(.300,.150,.070),vec3(.225,.105,.050),smoothstep(.25,.6,s)); so=mix(so,vec3(.400,.225,.115),smoothstep(.70,.74,s)*(1.-smoothstep(.98,1.03,s))); so=mix(so,vec3(.155,.080,.048),smoothstep(1.32,1.4,s)); so=mix(so,vec3(.200,.165,.150),smoothstep(1.75,1.95,s));
   so*=.80+.42*f; vec3 cp=p*vec3(6.5,7.5,6.5); vec3 ci=floor(cp); float r=h31(ci+7.); vec3 o=.3+.4*vec3(h31(ci+1.),h31(ci+2.),h31(ci+3.)); float d=length((fract(cp)-o)*vec3(1.,1.25,1.)); float st=step(.80,r)*(1.-smoothstep(.20,.25,d)); so=mix(so,vec3(.46,.40,.34)*(.75+.5*r),st);
   vec3 side=mix(lip*(.85+.3*f),so,smoothstep(ed-.012,ed+.012,-p.y)); side*=mix(1.,.62,smoothstep(ed,ed+.03,-p.y)*(1.-smoothstep(ed+.03,ed+.16,-p.y)));
   return mix(side,g,top); }`;
function earthMat(kind) { // col: sahne sütunu (instance), d2: oyuk sütun, chunk: uçan parça
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, envMapIntensity: 0.5, side: kind === 'd2' ? 2 : 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vP;varying float vDk;varying vec3 vN2;varying vec3 vWo;' + NOISE + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip=vec3(0.); float dk=1.;
      #ifdef USE_INSTANCING
        ip=vec3(instanceMatrix[3].x,0.,instanceMatrix[3].z); vec2 tc=floor(vec2(ip.x+4.,4.-ip.z)); dk=1.-mod(tc.x+tc.y,2.);
        float dp=smoothstep(-2.0,-3.0,position.y); transformed.xz*=1.-dp*(.12+.45*vn(ip*3.1+2.)); transformed.y-=dp*1.1*vn(ip*2.3+9.); transformed.xz+=dp*.16*(vec2(vn(position*3.+ip),vn(position*3.+ip+5.))-.5);
      #endif
      vP=transformed+ip+vec3(${kind === 'd2' ? D2[0] + '.,0.,' + D2[1] + '.' : '0.,0.,0.'}); vDk=dk; vN2=normal;`.replace(/(\d\.\d)\./g, '$1')).replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
      #endif
      vWo=(modelMatrix*wq).xyz;`);
    sh.fragmentShader = `varying vec3 vP;varying float vDk;varying vec3 vN2;varying vec3 vWo;uniform float uMine,uDusk,uTime,uScorch,uFire;uniform vec4 uSq[4];uniform vec3 uSqC[4];${EARTH}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `float tp=smoothstep(.55,.9,vN2.y)*step(-.06,vP.y),rg; diffuseColor.rgb=earth(vP,vDk,tp,rg);
        vec2 q2=abs(fract(vP.xz)-.5); float eg=smoothstep(.405,.47,max(q2.x,q2.y)); diffuseColor.rgb*=mix(1.,mix(1.10,.80,vDk),eg*tp);
        float cav=${kind === 'd2' ? 'smoothstep(.45,.40,abs(vP.x+.5))*smoothstep(-.28,-.32,vP.y)*smoothstep(-1.24,-1.18,vP.y)*(1.-step(.482,abs(vP.z-2.5)))' : '0.'}; diffuseColor.rgb*=1.-.45*cav;
        float sd=length(vWo.xz-vec2(${D2[0]},${D2[1]})); diffuseColor.rgb*=1.-uScorch*.75*exp(-sd*sd*.45);`)
      .replace('#include <opaque_fragment>', `vec3 em=vec3(0.); for(int i=0;i<4;i++){vec2 q=abs(vWo.xz-uSq[i].xy);float m=max(q.x,q.y);em+=uSqC[i]*uSq[i].z*step(m,.5)*(smoothstep(.33,.47,m)*1.25+.20)*tp;}
        em+=vec3(1.,.42,.10)*uFire*exp(-sd*.75);
        outgoingLight+=em; #include <opaque_fragment>`.replace('; #include', ';\n#include'));
  };
  m.customProgramCacheKey = () => 'earth' + kind; return m;
}
// --- 63 sütun + içi oyuk d2
const TILE = 0.4955, tilePos = []; for (let i = 0; i < 64; i++) tilePos.push([(i % 8) - 3.5, 3.5 - Math.floor(i / 8)]);
const colGeo = (() => { const g = new RoundedBoxGeometry(TILE * 2, 1, TILE * 2, 3, 0.045); g.translate(0, -0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.5) p.setY(i, p.getY(i) - 0.95); const seg2 = new THREE.BoxGeometry(TILE * 2, 1.7, TILE * 2, 3, 6, 3); seg2.translate(0, -2.0, 0); return mergeGeometries([g, seg2.toNonIndexed()].map((k) => { const n = k.index ? k.toNonIndexed() : k; return n; })); })();
const cols = new THREE.InstancedMesh(colGeo, earthMat('col'), 64); { const f = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.4, 7.0), new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 1 })); f.position.y = -2.45; scene.add(f); } cols.castShadow = cols.receiveShadow = true; cols.frustumCulled = false; scene.add(cols);
const isDark = (x, z) => (Math.round(x + 3.5) + Math.round(3.5 - z)) % 2 === 0;
const d2 = new THREE.Group(); { // çatı, taban, iki yan duvar: önü ve arkası açık oyuk
  const b = (w, h, d, x, y, z, r = 0.03) => { const g = new RoundedBoxGeometry(w, h, d, 2, r); g.translate(x, y, z); return g; }, L = TILE * 2;
  const g = mergeGeometries([b(L, 0.34, L, 0, -0.17, 0, 0.045), b(0.12, 1.0, L, -TILE + 0.06, -0.78, 0), b(0.12, 1.0, L, TILE - 0.06, -0.78, 0), b(L, 1.7, L, 0, -2.06, 0)]);
  const m = new THREE.Mesh(g, earthMat('d2')); m.castShadow = m.receiveShadow = true; d2.add(m); d2.position.set(D2[0], 0, D2[1]); scene.add(d2); d2.userData.m = m;
}
// çimen öbekleri: yalnız yeşil karelerin kenarında
const grass = []; { const r = rng(5); for (const [x, z] of tilePos) if (isDark(x, z)) for (let k = 0; k < 34; k++) { const a = r() * 6.283, m = 0.36 + r() * 0.09, u = [Math.cos(a), Math.sin(a)], n = m / Math.max(Math.abs(u[0]), Math.abs(u[1])); grass.push([x, z, u[0] * n, u[1] * n, 0.05 + r() * 0.07, r() * 6.28, (r() - 0.5) * 0.7, r()]); } }
const blade = new THREE.ConeGeometry(0.014, 1, 3); blade.translate(0, 0.5, 0);
const tufts = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, envMapIntensity: 0.4 }), grass.length); tufts.frustumCulled = false; tufts.receiveShadow = true; scene.add(tufts); grass.forEach((g, i) => tufts.setColorAt(i, C(0).setRGB(0.09 + 0.09 * g[7], 0.27 + 0.13 * g[7], 0.05)));

// --- mayın ve fitil
const steel = new THREE.MeshPhysicalMaterial({ color: 0x3b4660, metalness: 0.25, roughness: 0.34, clearcoat: 0.6, envMapIntensity: 0.9 }), ledMat = new THREE.MeshBasicMaterial({ color: 0xff2010 });
const mine = new THREE.Group(); {
  mine.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 40, 28), steel)); const eq = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.02, 10, 48), new THREE.MeshPhysicalMaterial({ color: 0xffb52e, roughness: 0.4 })); eq.rotation.x = Math.PI / 2; mine.add(eq);
  for (let i = 0; i < 15; i++) { const lat = i < 8 ? 0.1 : 0.75, a = i < 8 ? i * Math.PI / 4 + 0.2 : i * Math.PI * 2 / 7, v = V(Math.cos(a) * (i < 8 ? 1 : 0.7), i === 14 ? 9 : lat, Math.sin(a) * (i < 8 ? 1 : 0.7)).normalize(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.036, 0.1, 14), steel); h.position.copy(v).multiplyScalar(0.285); h.quaternion.setFromUnitVectors(V(0, 1, 0), v); mine.add(h); const b = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), ledMat); b.position.copy(v).multiplyScalar(0.342); mine.add(b); }
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), ledMat); l.position.set(0, 0.03, s * 0.205); mine.add(l); const o = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 10, 32), steel); o.position.set(0, 0.03, s * 0.222); mine.add(o); }
  mine.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); mine.position.set(D2[0], -0.87, D2[1]); scene.add(mine);
}
const curve = new THREE.CatmullRomCurve3(ropePoints.map((p) => V(...p)), false, 'catmullrom', 0.35), ropeU = { uBurn: { value: 0 }, uShow: { value: 0 } };
const ropeM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }); ropeM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, ropeU); sh.vertexShader = 'varying vec2 vR;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vR=uv;'); sh.fragmentShader = 'varying vec2 vR;uniform float uBurn,uShow;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'if(1.-vR.x>uShow)discard; float tw=.75+.25*sin((vR.x*150.+vR.y*2.)*6.283); diffuseColor.rgb=mix(vec3(.80,.60,.34)*tw,vec3(.03,.025,.022),step(vR.x,uBurn));').replace('#include <opaque_fragment>', 'outgoingLight+=vec3(6.,1.8,.3)*step(vR.x,uBurn)*exp(-(uBurn-vR.x)*26.)*step(.001,uBurn);\n#include <opaque_fragment>'); };
const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 220, 0.026, 8), ropeM); rope.castShadow = rope.receiveShadow = true; scene.add(rope);

// --- ışık
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 34 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.014; sun.shadow.radius = 1.4;
const dome = new THREE.DirectionalLight(0xbfdcff, 1.3); dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); Object.assign(dome.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 1, far: 34 }); dome.shadow.bias = -0.0012; dome.shadow.normalBias = 0.022; dome.shadow.radius = 2;
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.5), mineL = new THREE.PointLight(0xff2a14, 0, 3.2, 1.7), fireL = new THREE.PointLight(0xff9a40, 0, 16, 1.5), sparkL = new THREE.PointLight(0xffa040, 0, 3.5, 1.7); scene.add(sun, sun.target, dome, dome.target, hemi, mineL, fireL, sparkL);
const isl = islets(); scene.add(isl.group); const cld = clouds(); scene.add(cld.mesh);

// --- taşlar: mat porselen ve gece mavisi
const G = {}; { const gl = await new GLTFLoader().loadAsync('/assets/long3d/sinema.glb'); gl.scene.updateMatrixWorld(true); gl.scene.traverse((o) => { if (o.isMesh) { const n = (o.name || o.parent.name).replace(/[^a-z].*/, ''); G[n] = o.geometry.clone().applyMatrix4(o.matrixWorld); } }); }
function pieceMat(dark, hero = 0, extra = {}, sU = null) {
  const m = new THREE.MeshPhysicalMaterial(dark ? { color: 0x1d2742, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.95, ...extra } : { color: 0xf6e6cd, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.22, envMapIntensity: 0.36, ...extra });
  m.onBeforeCompile = (sh) => { if (sU) shatterPatch(sh, sU); Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 vL;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vL=position;');
    sh.fragmentShader = `varying vec3 vL;uniform float uDusk;\n` + sh.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n float band=smoothstep(.034,.038,vL.y)*smoothstep(.082,.078,vL.y); diffuseColor.rgb=mix(diffuseColor.rgb,${dark ? 'vec3(1.,.66,.20)' : 'vec3(1.,.40,.22)'},band);`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.6); outgoingLight+=mix(vec3(.10,.16,.24),vec3(.42,.17,.07),uDusk)*fr*${dark ? '1.' : '.5'}; ${hero ? 'outgoingLight+=vec3(1.4,.62,.10)*fr*1.2*uDusk;' : ''}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'pc' + dark + hero + (sU ? 's' : ''); return m;
}
const M = [pieceMat(0), pieceMat(1)], MH = pieceMat(1, 1), PX = {};
FEN.split('/').forEach((row, ri) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) { f += +ch; continue; } const s = 'abcdefgh'[f] + (8 - ri), dk = ch === ch.toLowerCase(), ty = ch.toLowerCase(), m = new THREE.Mesh(G[ty], s === 'g6' ? MH : M[+dk]), [x, z] = sq(s); m.castShadow = m.receiveShadow = true; m.userData = { home: [x, z], r0: ty === 'n' ? (dk ? 1 : -1) * Math.PI / 2 : ty === 'b' && dk ? Math.PI : 0 }; m.rotation.order = 'YXZ'; scene.add(m); PX[(dk ? ty : ty.toUpperCase()) + s] = m; f++; } });
function shell(type, s, dark, seed, kick) { const u = { uT: { value: 0 }, uG: { value: 6.5 }, uFloor: { value: 0.03 }, uKick: { value: V(...kick) } }, o = new THREE.Mesh(shellFromGeometry(G[type], 60, seed), pieceMat(dark, 0, { side: 2 }, u)), [x, z] = sq(s); o.position.set(x, 0, z); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.customDepthMaterial = shatterDepth(u); o.visible = false; scene.add(o); return { o, u }; }
const shE5 = shell('p', 'e5', 0, 5, [-1.3, 0.5, 0.7]), shC4 = shell('p', 'c4', 0, 9, [-1.3, 0.5, 0.7]), shG8 = shell('r', 'g8', 1, 13, [0.2, 0.8, -1.9]);

// temas gölgesi: her taşın dibinde yumuşak koyuluk
const NB2 = Object.keys(PX).length, blobM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 vU;varying float vA;void main(){vU=uv*2.-1.;vA=length(instanceMatrix[1].xyz);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;varying float vA;void main(){float r=length(vU);gl_FragColor=vec4(.03,.035,.06,.62*vA*pow(clamp(1.-r,0.,1.),1.25));}' });
const blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobM, NB2); blobs.frustumCulled = false; scene.add(blobs);

// --- atın yolu: havada noktalı yay
const NA = 40, arc = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: C(0).setRGB(2.6, 1.35, 0.22) }), NA); arc.frustumCulled = false; scene.add(arc);
// --- üç boyutlu yazı: üst üste ince katmanlar
await document.fonts.load('800 40px Balo', 'Aİ'); await document.fonts.load('800 40px Balo', 'A1–');
function sign(lines, w, side) {
  const g = new THREE.Group(), mk = (fn) => { const c = document.createElement('canvas'); c.width = 1400; c.height = 800; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const [txt, px, y, col] of lines) { x.font = `800 ${px}px Balo`; fn(x, txt, y, col, px); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const body = mk((x, t, y, col, px) => { x.strokeStyle = x.fillStyle = side; x.lineWidth = px * 0.1; x.strokeText(t, 700, y); x.fillText(t, 700, y); }), face = mk((x, t, y, col) => { x.fillStyle = col; x.fillText(t, 700, y); });
  const pg = new THREE.PlaneGeometry(w, w * 800 / 1400), bm = new THREE.MeshBasicMaterial({ map: body, transparent: true, alphaTest: 0.5 }), fm = new THREE.MeshBasicMaterial({ map: face, color: C(0).setRGB(1.7, 1.7, 1.7), transparent: true, depthWrite: false });
  for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(pg, bm); p.position.z = -0.014 * i; p.renderOrder = 7; g.add(p); } const f = new THREE.Mesh(pg, fm); f.position.z = 0.006; f.renderOrder = 8; g.add(f); g.visible = false; scene.add(g); g.userData = { bm, fm }; return g;
}
const sgMiss = sign([['KAÇAN FIRSAT', 150, 150, '#ffd23c'], ['2 PİYON', 370, 450, '#ffffff']], 3.5, '#16233f'), sgWin = sign([['CARLSEN', 210, 150, '#ffd23c'], ['1–0', 500, 490, '#ffffff']], 1.85, '#16233f');
const sgCam = cam.clone(), sgCam0 = cam.clone(); function placeSign(m, Cm, anchor, back, k, rise, yaw) { m.visible = k > 0.01; if (!m.visible) return; const p = V(...Cm.pos), f = V(...Cm.tgt).sub(p).normalize(); m.position.set(...anchor).addScaledVector(f, back); m.position.y += rise; setCam(sgCam, Cm, 0, 0, 0, 0); m.quaternion.copy(sgCam.quaternion); m.rotateY(yaw); const o = k < 1 ? 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2) : 1; m.scale.setScalar(Math.max(0.01, o)); }

// --- patlama: pofuduk duman topları, toprak parçaları, kıvılcım
const NP = 150, puffs = [], pr = rng(17); for (let i = 0; i < NP; i++) { const ring = i > 104, a = pr() * 6.283, u = ring ? 0.03 : Math.pow(pr(), 0.8) * 0.98, r = Math.sqrt(1 - u * u); puffs.push({ d: [Math.cos(a) * r, u, Math.sin(a) * r], R: ring ? 2.0 + pr() * 0.55 : Math.pow(pr(), 0.55) * 1.45, s: ring ? 0.16 + pr() * 0.2 : 0.26 + pr() * 0.34, h: ring ? 0.12 : 1 - 0.0 * pr(), q: pr(), sp: ring ? 4.6 : 6.5 }); }
const pufU = { uHeat: { value: 1 }, uSunD: { value: V() }, uLit: { value: C(1) }, uShd: { value: C(0) } };
const puffM = new THREE.ShaderMaterial({ uniforms: pufU, vertexShader: `attribute vec4 aP;varying vec3 vN;varying vec3 vV;varying float vH;varying float vD;varying float vQ;${NOISE}
  void main(){vec3 n=normalize(position);vec3 k=n*1.5+aP.x*37.;float d=vn(k)*.62+vn(k*2.3)*.30+vn(k*5.)*.13;vec3 p=n*(.70+.62*d);float e=.03;vec3 t1=normalize(cross(n,vec3(.31,.87,.2))),t2=cross(n,t1);
   #define DS(m) (.70+.62*(vn(normalize(m)*1.5+aP.x*37.)*.62+vn((normalize(m)*1.5+aP.x*37.)*2.3)*.30+vn((normalize(m)*1.5+aP.x*37.)*5.)*.13))
   vec3 a=normalize(n+t1*.06),b=normalize(n+t2*.06);vec3 pn=normalize(cross(a*DS(a)-p,b*DS(b)-p));if(dot(pn,n)<0.)pn=-pn;
   vD=d;vH=aP.y;vQ=aP.x;vN=normalize(mat3(instanceMatrix)*pn);vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vN;varying vec3 vV;varying float vH,vD,vQ;uniform float uHeat;uniform vec3 uSunD,uLit,uShd;void main(){vec3 n=normalize(vN),v=normalize(vV);float w=clamp(dot(n,uSunD)*.5+.5,0.,1.);float f=clamp(dot(n,v),0.,1.);
   float ao=smoothstep(.28,.72,vD);vec3 sm=mix(uShd,uLit,w*w)*mix(.55,1.05,ao);sm+=uLit*pow(1.-f,3.)*.35;float ht=clamp(vH*uHeat*1.35-(vD-.30)*1.9+(vQ-.5)*.35,0.,1.);
   vec3 fire=mix(vec3(.55,.06,.012),vec3(2.2,.42,.03),smoothstep(.05,.4,ht));fire=mix(fire,vec3(3.6,1.45,.14),smoothstep(.35,.7,ht));fire=mix(fire,vec3(5.2,3.6,1.15),smoothstep(.72,1.,ht));fire*=.55+.6*f;
   gl_FragColor=vec4(mix(sm,fire,smoothstep(.02,.22,ht)),1.);}` });
const puff = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 7), puffM, NP); puff.geometry.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4)); puff.frustumCulled = false; scene.add(puff);
const NC = 340, ch = []; for (let i = 0; i < NC; i++) { const a = pr() * 6.283, u = 0.25 + pr() * 0.75, r = Math.sqrt(1 - u * u), sp = 3 + pr() * 8.5, k = pr(); ch.push({ v: [Math.cos(a) * r * sp, u * sp, Math.sin(a) * r * sp], p: [(pr() - 0.5) * 0.9, -pr() * 0.6, (pr() - 0.5) * 0.9], s: 0.035 + Math.pow(pr(), 3.0) * 0.15, a: V(pr() - 0.5, pr() - 0.5, pr() - 0.5).normalize(), w: (pr() - 0.5) * 24, c: k < 0.16 ? [0.10, 0.30, 0.05] : k < 0.26 ? [0.85, 0.72, 0.45] : k < 0.55 ? [0.45, 0.39, 0.34] : [0.30 + pr() * 0.12, 0.15 + pr() * 0.06, 0.07] }); }
const chunkG = (() => { const g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.sin(p.getX(i) * 12.9 + p.getY(i) * 78.2 + p.getZ(i) * 37.7) * 0.22; p.setXYZ(i, p.getX(i) * (1 + h), p.getY(i) * (0.8 + h), p.getZ(i) * (1 - h)); } g.computeVertexNormals(); return g; })();
const chunks = new THREE.InstancedMesh(chunkG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, envMapIntensity: 0.45 }), NC); chunks.castShadow = chunks.receiveShadow = true; chunks.frustumCulled = false; ch.forEach((c, i) => chunks.setColorAt(i, C(0).setRGB(...c.c))); scene.add(chunks);
// şahın altındaki çim parçası: şahı havaya taşır
const surf = (() => { const g = new THREE.CylinderGeometry(0.62, 0.30, 0.34, 11, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.14 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 5 + p.getY(i) * 9); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.translate(0, -0.17, 0); const n = g.toNonIndexed(); n.computeVertexNormals(); const m = new THREE.Mesh(n, earthMat('chunk')); m.castShadow = m.receiveShadow = true; scene.add(m); return m; })();
const NK = 260, spk = []; for (let i = 0; i < NK; i++) { const a = pr() * 6.283, u = 0.1 + pr() * 0.9, r = Math.sqrt(1 - u * u), sp = 5 + pr() * pr() * 14; spk.push({ v: [Math.cos(a) * r * sp, u * sp, Math.sin(a) * r * sp], h: pr() }); }
const sparks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), NK); sparks.frustumCulled = false; sparks.setColorAt(0, C(1)); scene.add(sparks);
const NF = 60, fsp = []; for (let i = 0; i < NF; i++) fsp.push([pr(), pr(), pr(), pr()]); const fz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), NF); fz.frustumCulled = false; fz.setColorAt(0, C(1)); scene.add(fz);
// iniş tozu
const DUST = [[T.kingTo, 'd2', 0], [T.land1, 'e5', 1], [T.rook1, 'g8', 1], [T.land2, 'c4', 1], [T.pawn1, 'a4', 0], [T.leave1, 'e2', 0]], PER = 30, ND = DUST.length * PER, dm = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uDusk: U.uDusk }, vertexShader: 'attribute float aA;varying vec2 vU;varying float vA;void main(){vU=uv*2.-1.;vA=aA;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;varying float vA;uniform float uDusk;void main(){float r=length(vU);gl_FragColor=vec4(mix(vec3(1.02,.90,.68),vec3(1.10,.62,.40),uDusk)*(.86+.2*vU.y),vA*smoothstep(1.,.15,r));}' }), ND); dm.geometry.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(ND), 1)); dm.renderOrder = 5; dm.frustumCulled = false; scene.add(dm);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = V(), _s = V(), _X = V(1, 0, 0), _c = C(0), HID = new THREE.Matrix4().makeScale(0, 0, 0);
function apply(t) {
  const s = state(t), e = s.e, past = s.past, bl = s.tau, du = s.dusk; U.uTime.value = t; U.uDusk.value = du; U.uScorch.value = s.boom ? clamp(bl * 12) : 0; U.uFire.value = s.boom ? 0.55 * Math.exp(-bl * 1.2) : 0;
  skyU.uMix.value = du; skyU.uDrift.value = t * 0.0012; skyU.uHot.value = s.boom ? 0.35 * Math.exp(-bl * 5) : 0;
  // sütunlar
  tilePos.forEach(([x, z], i) => { const isD2 = x === D2[0] && z === D2[1], y = colY(x, z, t, e); if (isD2) { _m.copy(HID); d2.position.y = y; } else { const d = Math.hypot(x - D2[0], z - D2[1]); let tx = 0, tz = 0; if (s.boom && d < 2.3) { const f = (2.3 - d) / 2.3 * clamp(bl * 6); tx = (z - D2[1]) / d * f * 0.55; tz = -(x - D2[0]) / d * f * 0.55; } _q.setFromEuler(_e.set(tx, 0, tz)); _m.compose(_v.set(x, y, z), _q, _s.set(1, 1, 1)); } cols.setMatrixAt(i, _m); }); cols.instanceMatrix.needsUpdate = true; d2.visible = !s.boom;
  const gy = new Map(); grass.forEach((g, i) => { const key = g[0] * 10 + g[1]; let y = gy.get(key); if (y === undefined) { y = colY(g[0], g[1], t, e); gy.set(key, y); } const near = s.boom ? Math.hypot(g[0] - D2[0], g[1] - D2[1]) < 2.3 : false; if (near) _m.copy(HID); else { _q.setFromEuler(_e.set(g[6] + 0.10 * Math.sin(t * 2.2 + g[0] + g[5]), g[5], g[6] * 0.6)); _m.compose(_v.set(g[0] + g[2], y - 0.01, g[1] + g[3]), _q, _s.set(1, g[4], 1)); } tufts.setMatrixAt(i, _m); }); tufts.instanceMatrix.needsUpdate = true;
  // kare ışıkları
  const set = (i, sqr, a, c) => { const [x, z] = sq(sqr); U.uSq.value[i].set(x, z, a, 0); U.uSqC.value[i].set(...c); }, au = [1.5, 0.75, 0.08]; set(0, 'e5', past ? 0 : du * ss(5.7, 6.0, e) * (e < T.land1 + 0.5 ? 1 : 0.4), au); set(1, 'c4', past ? 0 : du * ss(6.2, 6.5, e), au); set(2, 'd2', s.boom ? 0 : (0.12 + 0.5 * s.mine) * (t > T.kingTo ? 1 : 0.35) * (1 - s.dead), [1.0, 0.06, 0.03]); set(3, 'a4', ss(T.pawn0, T.pawn1, t) * 0.5 * (1 - ss(18.2, 18.6, t)), [1, 0.2, 0.1]);
  // taşlar
  for (const n in PX) { const o = PX[n], [hx, hz] = o.userData.home; o.position.set(hx, colY(hx, hz, t, e), hz); o.rotation.set(0, o.userData.r0, 0); o.scale.setScalar(1); const dx = hx - D2[0], dz = hz - D2[1], d = Math.hypot(dx, dz);
    if (s.boom && d < 2.4 && d > 0.1 && n !== 'Kc1') { const f = Math.pow((2.4 - d) / 2.4, 1.05), T1 = Math.max(0, bl - d * 0.02); o.position.x += dx / d * 3.1 * f * T1; o.position.z += dz / d * 3.1 * f * T1; o.position.y += Math.max(0, 6.0 * f * T1 - 3.2 * T1 * T1); o.rotateOnWorldAxis(_v.set(dz / d, 0, -dx / d), f * T1 * 3.6); } }
  const stretch = (o, k) => o.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); const Kg = PX.Kc1; Kg.position.set(...s.king); stretch(Kg, s.kingS); Kg.rotation.set(0, 0, -s.kingLean);
  const N = PX.ng6; N.position.set(...s.knight); stretch(N, s.knightS); N.rotation.set(0, lerp(N.userData.r0, 0, past ? 0 : ss(6.2, 6.7, e)), 0); N.rotateZ(s.knightLean);
  PX.Rg4.position.set(...s.rook); PX.pa5.position.set(...s.a5); stretch(PX.pa5, s.a5S);
  const sw = (p, sh, u) => { const on = !past && u > 0; p.visible = !on; sh.o.visible = on; sh.u.uT.value = Math.max(0, u * 1.15); sh.u.uFloor.value = 0.03 - 0.6 * ss(0.9, 1.9, u); }; sw(PX.Pe5, shE5, s.shE5); sw(PX.Pc4, shC4, s.shC4); sw(PX.rg8, shG8, s.shG8);
  surf.visible = s.boom; if (s.boom) { const y = 7.9 * bl - 5.0 * bl * bl, r = -0.34 * clamp(bl * 2.4); Kg.position.set(D2[0] + 0.15 * bl, y, D2[1]); Kg.rotation.set(0.12 * bl, 0.5 * bl, r); surf.position.copy(Kg.position); surf.rotation.copy(Kg.rotation); N.position.x -= 0.6 * bl; N.position.z -= 0.9 * bl; N.position.y += 0.5 * bl; }
  Object.values(PX).forEach((o, i) => { const p = o.position, g = colY(Math.round(p.x + 0.5) - 0.5, Math.round(p.z + 0.5) - 0.5, t, e), h = Math.max(0, p.y - g), v = o.visible && !(s.boom && Math.hypot(p.x - D2[0], p.z - D2[1]) < 2.5) ? Math.exp(-h * 3.2) : 0, w = o === Kg ? 1.05 : 0.94; _m.makeScale(v ? w : 0, Math.max(v, 1e-4), v ? w : 0); _m.setPosition(p.x, g + 0.006, p.z); blobs.setMatrixAt(i, _m); }); blobs.instanceMatrix.needsUpdate = true;
  // mayın, fitil
  mine.visible = !s.boom; mine.position.y = -0.87 + d2.position.y; const L = s.mine; ledMat.color.setRGB(3.4 * L + 0.05, 0.22 * L + 0.02, 0.09 * L + 0.02); mineL.intensity = 1.9 * L; mineL.position.set(D2[0], -0.72, D2[1] + (camera(t).pos[2] > 2.5 ? 0.42 : -0.42));
  rope.visible = s.stair > 0.98 && !s.boom; ropeU.uShow.value = 1; ropeU.uBurn.value = s.fuse;
  fz.visible = s.fuseOn && s.fuse > 0; const fp = curve.getPointAt(clamp(s.fuse)); sparkL.position.set(fp.x, fp.y + 0.12, fp.z); sparkL.intensity = fz.visible ? 3.2 + 0.8 * Math.sin(t * 90) : 0;
  if (fz.visible) { fsp.forEach((p, i) => { const rt = 3 + p[3] * 3, a = (e * rt + p[0]) % 1, th = p[1] * 6.283 + Math.floor(e * rt + p[0]) * 2.4, sp = 0.3 + p[2] * 0.7, vx = Math.cos(th) * sp, vz = Math.sin(th) * sp, vy = 1 + p[2]; _v.set(fp.x + vx * a * 0.6, fp.y + 0.02 + vy * a * 0.5 - 0.8 * a * a, fp.z + vz * a * 0.6); _s.set(vx * 0.6, vy * 0.5 - 1.6 * a, vz * 0.6).normalize(); _q.setFromUnitVectors(_X, _s); _m.compose(_v, _q, _s.set(0.06 * (1 - a) + 0.01, 0.009, 0.009)); fz.setMatrixAt(i, _m); fz.setColorAt(i, _c.setRGB(9, 4.2, 0.9).multiplyScalar(1 - a)); }); fz.instanceMatrix.needsUpdate = fz.instanceColor.needsUpdate = true; }
  // yol
  arc.visible = s.path > 0 && !s.boom && e < T.land2; if (arc.visible) { const a = sq('g6'), b = sq('e5'), c = sq('c4'); for (let i = 0; i < NA; i++) { const u = (i + 0.5) / NA, A = u < 0.5, k = A ? u * 2 : u * 2 - 1, p0 = A ? a : b, p1 = A ? b : c, on = u < s.path && u > s.prog + 0.015; const r = on ? 0.032 + 0.012 * Math.sin(t * 7 - i * 0.7) : 0; _m.makeScale(r, r, r); _m.setPosition(lerp(p0[0], p1[0], k), 0.12 + (A ? 1.3 : 1.1) * 4 * k * (1 - k), lerp(p0[1], p1[1], k)); arc.setMatrixAt(i, _m); } arc.instanceMatrix.needsUpdate = true; }
  // toz
  const dA = dm.geometry.attributes.aA, Cq = camera(t); setCam(sgCam0, Cq, 0, 0, 0, 0);
  DUST.forEach(([t0, sqr, branch], j) => { const dt = (branch ? (past ? -1 : e) : t) - t0, [x, z] = sq(sqr), y = colY(x, z, t, e), on = dt > 0 && dt < 0.8 && !(branch && s.boom); for (let k = 0; k < PER; k++) { const i = j * PER + k, a = k / PER * 6.283 + j, w = 0.5 + 0.5 * Math.sin(k * 7.1), g = 1 - Math.exp(-dt * 6), r = 0.26 + 0.46 * g * (0.75 + 0.45 * w), sz = on ? (0.07 + 0.05 * w) * (0.5 + 1.1 * g) : 0; dA.array[i] = on ? 0.5 * clamp(dt * 16) * Math.pow(1 - dt / 0.8, 1.5) : 0; _m.compose(_v.set(x + Math.cos(a) * r, y + 0.05 + sz * 0.5 + 0.16 * w * g, z + Math.sin(a) * r), sgCam0.quaternion, _s.set(sz, sz, 1)); dm.setMatrixAt(i, _m); } }); dm.instanceMatrix.needsUpdate = dA.needsUpdate = true;
  // patlama
  puff.visible = chunks.visible = sparks.visible = s.boom; fireL.intensity = s.boom ? (t > T.rewind0 ? 16 : 60) * Math.exp(-bl * 8) + 22 : 0; fireL.position.set(D2[0], 0.8 + bl, D2[1]);
  if (s.boom) {
    pufU.uHeat.value = clamp(1.32 - bl * 1.0, 0, 1.4); const aP = puff.geometry.attributes.aP;
    puffs.forEach((p, i) => { const g = 1 - Math.exp(-p.sp * bl), r = p.R * g; _v.set(D2[0] + p.d[0] * r, 0.05 + p.d[1] * r * 0.92 + (p.h > 0.5 ? 0.22 * g : 0.02), D2[1] + p.d[2] * r); const sz = p.s * (0.35 + 0.95 * g); _q.setFromEuler(_e.set(p.q * 6 + bl * 0.8, p.q * 17, 0)); _m.compose(_v, _q, _s.set(sz, sz, sz)); puff.setMatrixAt(i, _m); const hot = p.h * (1.12 - 0.62 * p.R * g / 1.45); aP.setXYZW(i, p.q, hot, 0, 0); }); puff.instanceMatrix.needsUpdate = true; aP.needsUpdate = true;
    ch.forEach((c, i) => { const k = (1 - Math.exp(-1.1 * bl)) / 1.1; _v.set(D2[0] + c.p[0] + c.v[0] * k, c.p[1] + c.v[1] * k - 2.6 * bl * bl, D2[1] + c.p[2] + c.v[2] * k); _q.setFromAxisAngle(c.a, c.w * bl); _m.compose(_v, _q, _s.set(c.s * 1.25, c.s * (0.55 + 0.45 * Math.abs(c.a.x)), c.s * 0.9)); chunks.setMatrixAt(i, _m); }); chunks.instanceMatrix.needsUpdate = true;
    spk.forEach((p, i) => { const k = (1 - Math.exp(-1.6 * bl)) / 1.6, f = Math.exp(-1.6 * bl); _v.set(D2[0] + p.v[0] * k, 0.1 + p.v[1] * k - 2.4 * bl * bl, D2[1] + p.v[2] * k); _s.set(p.v[0] * f, p.v[1] * f - 4.8 * bl, p.v[2] * f); const len = _s.length(); _q.setFromUnitVectors(_X, _s.normalize()); _m.compose(_v, _q, _s.set(0.03 + len * 0.014, 0.011, 0.011)); sparks.setMatrixAt(i, _m); sparks.setColorAt(i, _c.setRGB(7, 3 + 2 * p.h, 0.6)); }); sparks.instanceMatrix.needsUpdate = sparks.instanceColor.needsUpdate = true;
  }
  const Cm = camera(t); placeSign(sgMiss, Cm, [D2[0], 5.35, D2[1]], 1.2, past ? 0 : ss(T.boom + 0.2, T.boom + 0.55, t) * (1 - ss(T.rewind0, T.rewind0 + 0.2, t)), 0, 0.16 * Math.sin((t - 12.7) * 1.1)); placeSign(sgWin, Cm, [-0.95, 1.42, 2.95], 0, seg(19.2, 19.65, t), 0, 0.18 * Math.sin((t - 20.2) * 1.2));
  // ışık ve renk: gündüz ↔ gün batımı
  s.sunD = SUN_DAY.clone().lerp(SUN_DUSK, du).normalize(); sun.color.setRGB(1, lerp(0.90, 0.50, du), lerp(0.74, 0.20, du)); sun.intensity = lerp(6.6, 6.2, du); dome.color.setRGB(lerp(0.62, 0.62, du), lerp(0.80, 0.46, du), lerp(1.0, 0.86, du)); dome.intensity = lerp(1.5, 1.35, du); hemi.color.setRGB(lerp(0.62, 0.72, du), lerp(0.82, 0.42, du), lerp(1, 0.66, du)); hemi.groundColor.setRGB(lerp(0.42, 0.34, du), lerp(0.36, 0.16, du), lerp(0.24, 0.20, du)); hemi.intensity = lerp(0.42, 0.42, du); scene.environmentIntensity = lerp(0.36, 0.34, du);
  pufU.uSunD.value.copy(s.sunD); pufU.uLit.value.setRGB(1.5, 0.80, 0.50); pufU.uShd.value.setRGB(0.20, 0.10, 0.16); cld.update(t, du, s.sunD); isl.update(t); return s;
}
// --- çizim
const HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, rtS = new THREE.WebGLRenderTarget(W, H, { ...HF, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }), rtA = new THREE.WebGLRenderTarget(W, H, { ...HF, type: THREE.FloatType, depthBuffer: false });
const NB = 6, bd = [], bu = []; for (let i = 0; i < NB; i++) { const o = [Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)), { ...HF, depthBuffer: false }]; bd.push(new THREE.WebGLRenderTarget(...o)); bu.push(new THREE.WebGLRenderTarget(...o)); }
const fsS = new THREE.Scene(), fsC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsq.frustumCulled = false; fsS.add(fsq); const pass = (m, rt) => { fsq.material = m; R.setRenderTarget(rt); R.render(fsS, fsC); };
const mk = (uniforms, f, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + f, depthTest: false, depthWrite: false, ...o });
const compM = mk({ tC: { value: rtS.texture }, tD: { value: rtS.depthTexture }, uIP: { value: new THREE.Matrix4() }, uIV: { value: new THREE.Matrix4() }, uCP: { value: V() }, uWt: { value: 1 }, uJ: { value: 0 }, uFoc: { value: 5 }, uCoc: { value: 0 }, uAsp: { value: new THREE.Vector2(H / W, 1) }, uHz: { value: C(0) }, uGl: { value: V() }, uSp: { value: new THREE.Vector4() }, uMineP: { value: V(D2[0], -0.8, D2[1]) } }, `uniform sampler2D tC,tD;uniform mat4 uIP,uIV;uniform vec3 uCP,uHz,uGl,uMineP;uniform vec4 uSp;uniform float uWt,uJ,uFoc,uCoc;uniform vec2 uAsp;
  float ins(vec3 rd,float tm,vec3 L){vec3 q=uCP-L;float b=dot(rd,q);float s=1./sqrt(max(dot(q,q)-b*b,.004));return s*(atan((tm+b)*s)-atan(b*s));}
  void main(){float z=texture2D(tD,vUv).r;vec4 v=uIP*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 vp=v.xyz/v.w;float dist=length(vp),vz=-vp.z,coc=clamp(uCoc*abs(1./uFoc-1./max(vz,.05)),0.,.03);vec3 c=vec3(0.);float a0=uJ*6.283;
   for(int i=0;i<5;i++){float a=a0+float(i)*2.399,r=sqrt((float(i)+.5)/5.)*coc*.32;c+=min(texture2D(tC,vUv+vec2(cos(a)*r*uAsp.x,sin(a)*r)).rgb,vec3(6.));}c/=5.;
   float fg=step(z,.99999)*(1.-exp(-max(dist-9.,0.)*.020));c=mix(c,uHz,fg);vec3 rd=normalize(mat3(uIV)*vp);float tm=min(dist,30.);c+=vec3(1.,.07,.03)*uGl.x*.010*ins(rd,tm,uMineP);if(uSp.w>0.)c+=vec3(1.,.5,.15)*uSp.w*.016*ins(rd,tm,uSp.xyz);if(uGl.y>0.)c+=vec3(1.,.45,.14)*uGl.y*ins(rd,tm,uMineP+vec3(0.,1.4,0.));
   gl_FragColor=vec4(c*uWt,uWt);}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const downM = mk({ t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } }, `uniform sampler2D t;uniform vec2 px;uniform float first;vec3 s(float x,float y){vec3 c=texture2D(t,vUv+px*vec2(x,y)).rgb;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=max(l-1.15,0.)/max(l,1e-4);c=min(c,vec3(10.));}return c;}void main(){gl_FragColor=vec4(s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625,1.);}`);
const upM = mk({ t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture2D(b,vUv+px*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(t,vUv).rgb+c*.92,1.);}');
const finM = mk({ tA: { value: rtA.texture }, tB: { value: null }, uCA: { value: 0 }, uSeed: { value: 0 }, uExp: { value: 1 }, uFlash: { value: 0 }, uRew: { value: 0 } }, `uniform sampler2D tA,tB;uniform float uCA,uSeed,uExp,uFlash,uRew;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453);}vec3 smp(vec2 u){return texture2D(tA,u).rgb+texture2D(tB,u).rgb*.06;}
  vec3 tone(vec3 x){vec3 a=x*(x*2.35+.06)/(x*(x*2.25+.62)+.16);return clamp(a,0.,1.);}
  void main(){vec2 u=vUv,d=u-.5;if(uRew>0.)u.x+=uRew*.012*sin(u.y*24.+uSeed)*step(.86,h(vec2(floor(u.y*60.),1.)));vec2 o=d*dot(d,d)*(.001+uCA);vec3 c=vec3(smp(u+o).r,smp(u).g,smp(u-o).b)*uExp;c*=1.-.22*smoothstep(.3,.95,length(d*vec2(.95,.82))*1.35);c=pow(tone(c),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,vec3(1.,.96,.88),uFlash);c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,1.);}`);
const jit = []; for (let i = 0; i < 64; i++) jit.push([2, 3, 5, 7, 11, 13, 17, 19].map((b) => halton(i + 1, b)));
function setCam(c, Cm, lx, ly, jx, jy) {
  const p = V(...Cm.pos), f = V(...Cm.tgt).sub(p), fd = f.length(); f.normalize(); const r = V().crossVectors(f, V(0, 1, 0)).normalize(), up = V().crossVectors(r, f), cr = Math.cos(Cm.roll), sr = Math.sin(Cm.roll), r2 = r.clone().multiplyScalar(cr).addScaledVector(up, sr), u2 = up.clone().multiplyScalar(cr).addScaledVector(r, -sr);
  p.addScaledVector(r2, lx * Cm.ap).addScaledVector(u2, ly * Cm.ap); c.position.copy(p); c.up.copy(u2); c.lookAt(...Cm.tgt); c.fov = Cm.fov; c.aspect = W / H; c.updateProjectionMatrix(); c.projectionMatrix.elements[8] += jx * 2 / W; c.projectionMatrix.elements[9] += jy * 2 / H; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true); return fd;
}
export function render(t, ns = Math.round(clamp(NS * (0.6 + camSpeed(t) / 11), NS, NS * 2.2))) {
  R.setRenderTarget(rtA); R.setClearColor(0, 0); R.clear(); let s;
  for (let k = 0; k < ns; k++) {
    const J = jit[k], tt = Math.max(0, t + ((k + 0.5) / ns - 0.5) * (t > T.boom + 0.2 && t < T.rewind0 ? 0.22 : 0.5) / FPS); s = apply(tt); const Cm = camera(tt), rr = Math.sqrt((k + 0.5) / ns), a2 = k * 2.39996;
    sun.position.copy(s.sunD).multiplyScalar(14).add(_v.set(J[3] - 0.5, J[4] - 0.5, J[1] - 0.5).multiplyScalar(0.75)); const y = Math.sqrt(1 - 0.92 * J[5]), sr = Math.sqrt(1 - y * y), al = J[6] * 6.283; dome.position.set(Math.cos(al) * sr * 14, y * 14, Math.sin(al) * sr * 14);
    const fd = setCam(cam, Cm, Math.cos(a2) * rr, Math.sin(a2) * rr, J[0] - 0.5, J[1] - 0.5); sky.position.copy(cam.position); R.setRenderTarget(rtS); R.render(scene, cam);
    const u = compM.uniforms; u.uIP.value.copy(cam.projectionMatrixInverse); u.uIV.value.copy(cam.matrixWorld); u.uCP.value.copy(cam.position); u.uWt.value = 1 / ns; u.uJ.value = (k * 0.61803) % 1; u.uFoc.value = fd; u.uCoc.value = Cm.ap / Math.tan(Cm.fov * Math.PI / 360) * 0.5; u.uHz.value.setRGB(lerp(0.50, 0.80, s.dusk), lerp(0.72, 0.36, s.dusk), lerp(0.95, 0.30, s.dusk)); u.uGl.value.set(s.mine * (s.stair > 0.5 || t < T.close1 || t > T.front0 ? 1 : 0.3), s.boom ? 0.03 + 0.35 * (t > T.rewind0 ? 0.12 : 1) * Math.exp(-s.tau * 15) : 0, 0); u.uSp.value.set(sparkL.position.x, sparkL.position.y, sparkL.position.z, fz.visible ? 1 : 0);
    R.autoClear = false; pass(compM, rtA); R.autoClear = true;
  }
  let src = rtA.texture, w = W, h = H; for (let i = 0; i < NB; i++) { const u = downM.uniforms; u.t.value = src; u.px.value.set(1 / w, 1 / h); u.first.value = i ? 0 : 1; pass(downM, bd[i]); src = bd[i].texture; w = bd[i].width; h = bd[i].height; }
  let last = bd[NB - 1].texture; for (let i = NB - 2; i >= 0; i--) { const u = upM.uniforms; u.t.value = bd[i].texture; u.b.value = last; u.px.value.set(1 / bd[i + 1].width, 1 / bd[i + 1].height); pass(upM, bu[i]); last = bu[i].texture; }
  const f = finM.uniforms, d = t - T.boom, inR = t > T.rewind0 && t < T.rewind1, rw = inR ? Math.sin(Math.PI * seg(T.rewind0, T.rewind1, t)) : 0; f.tB.value = last; f.uCA.value = (d > 0 && t < T.rewind0 ? 0.05 * Math.exp(-d * 3) + 0.006 : 0) + 0.05 * rw; f.uSeed.value = (Math.floor(t * FPS) * 0.7139) % 6.2; f.uExp.value = parseFloat(q.get('ex') || '0.62'); f.uRew.value = rw; f.uFlash.value = d >= 0 && d < 0.4 ? 0.8 * Math.exp(-d * 17) : 0; pass(finM, null);
  octx.imageSmoothingQuality = 'high'; octx.drawImage(R.domElement, 0, 0, OW, OH); setCam(cam, camera(t), 0, 0, 0, 0); const project = (x, y, z) => { _v.set(x, y, z).project(cam); return [(_v.x * 0.5 + 0.5) * OW, (0.5 - _v.y * 0.5) * OH, _v.z < 1]; }; s = state(t); if (!q.get('nohud')) drawHud(octx, t, s, project);
}
await loadHud(); window.renderFrame = (t, ns, type = 'image/jpeg') => { const a = performance.now(); render(t, ns); const u = out.toDataURL(type, 0.96).split(',')[1]; window.lastMs = performance.now() - a; return u; }; window.READY = true;
