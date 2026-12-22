// "Gerçek çekim" görünümü: tek sıcak lamba, gerçek ahşap, sığ netlik. Her kare NS alt karenin ortalamasıdır:
// mercek, lamba yüzeyi, ortam ışığının yönü ve obtüratör zamanı her alt karede kayar -> gerçek bulanıklık, yumuşak gölge, köşe karartısı.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { halton, clamp, lerp, rng } from './util.mjs';
import { pieces, camera, state, coinTime, sq, BASE, FPS, DUR } from './story.mjs';
import { loadHud, drawHud } from './hud.mjs';

const q = new URLSearchParams(location.search), WIDE = q.get('wide') === '1';
const OW = WIDE ? 1920 : 1080, OH = WIDE ? 1080 : 1920, K = +(q.get('k') || 0.5), W = Math.round(OW * K / 2) * 2, H = Math.round(OH * K / 2) * 2, NS = +(q.get('n') || 8);
const out = document.getElementById('out'); out.width = OW; out.height = OH; const octx = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.25, 90), vcam = cam.clone();
const tl = new THREE.TextureLoader(), tex = async (f, srgb, o = {}) => { const t = await tl.loadAsync('uretim/' + f); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return Object.assign(t, o); };
const RW = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };
const [tB, tR, tM, tCN, tCA, glb, altin, meta] = await Promise.all([tex('tahta.jpg', 1), tex('tahta_puruz.png', 0), tex('masa.jpg', 1, RW), tex('sikke_norm.png', 0), tex('sikke_ao.png', 0),
  new GLTFLoader().loadAsync('assets/sinema.glb'), fetch('uretim/altin.bin').then((r) => r.arrayBuffer()).then((b) => new Float32Array(b)), fetch('uretim/altin.json').then((r) => r.json()), loadHud()]);

// --- yansıma ortamı: lamba, arkada soğuk pencere, alçak sıcak duvar; alt yarı koyu ahşap
{
  const e = new THREE.Scene(); e.background = new THREE.Color(0x0a0705);
  const box = (c, i, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); };
  box('#ffd9a0', 15, 4.2, 4.2, [-5, 9, -4]); box('#8fb4e8', 6.5, 2.2, 9, [12, 5, -5]); box('#8fb4e8', 1.9, 1.8, 8, [-12, 4, 2]); box('#ffb870', 2.6, 6, 1.6, [2, 3.2, 12]); box('#ffb765', 2.3, 15, 6.5, [3, 9.5, -14]); box('#ffcf90', 3.0, 5, 3, [-9, 7, -12]); box('#5a3a22', 1.0, 34, 5, [0, 2, -17]); box('#3a2415', .8, 34, 7, [0, 2, 17]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.075, 0.042, 0.022) })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.2; e.add(fl);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(e, 0.008).texture;
}
// --- arka plan: netlik dışında kalmış loş kulüp salonu; ışık lekeleri dokuda hazır yumuşak
{
  const c = document.createElement('canvas'); c.width = 4096; c.height = 1024; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 1024); // üst: tepe, alt: ufuk
  g.addColorStop(0, '#060507'); g.addColorStop(.45, '#0d0a0b'); g.addColorStop(.80, '#1d130e'); g.addColorStop(1, '#22150d'); x.fillStyle = g; x.fillRect(0, 0, 4096, 1024); const r = rng(5);
  for (let i = 0; i < 46; i++) { const X = r() * 4096, Y = 560 + r() * 420, s = 180 + r() * 380, a = x.createRadialGradient(X, Y, 0, X, Y, s); const cool = r() < .25; a.addColorStop(0, cool ? 'rgba(46,66,104,.20)' : 'rgba(112,62,26,.20)'); a.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = a; x.fillRect(X - s, Y - s, 2 * s, 2 * s); }
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 150; i++) { const X = r() * 4096, Y = 800 + Math.pow(r(), .75) * 205, s = 13 + r() * 26, w = r(), a = (.10 + .50 * r() * r()); const col = w < .74 ? [255, 168, 82] : w < .9 ? [255, 208, 150] : [120, 160, 230]; const gg = x.createRadialGradient(X, Y, 0, X, Y, s); gg.addColorStop(0, `rgba(${col},${a * .72})`); gg.addColorStop(.80, `rgba(${col},${a})`); gg.addColorStop(.93, `rgba(${col},${a * .7})`); gg.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gg; x.fillRect(X - s, Y - s, 2 * s, 2 * s); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 40, 24), new THREE.ShaderMaterial({ side: 2, depthWrite: false, uniforms: { t: { value: t } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);float el=asin(clamp(n.y,-1.,1.))/1.5708;gl_FragColor=vec4(textureLod(t,vec2(atan(n.z,n.x)/6.28318*1.+.5,clamp(el,.001,.999)),0.).rgb*1.15,1.);}' })); sky.renderOrder = 9; scene.add(sky);
}
// --- ortak değişkenler ve küçük gölgelendirici ekleri
const U = { tRefl: { value: null }, uRM: { value: new THREE.Matrix4() }, uJ: { value: new THREE.Vector2() }, uAtt: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, uTo: { value: new THREE.Vector2(...sq('g3')) }, uMate: { value: new THREE.Vector4() }, uChk: { value: 0 }, uRefl: { value: 0 } };
// hazır ortam ışığından yalnızca yansıma alınır; dağınık kısım örneklenen gök ışığından gelir (gölgeli)
const envSpecOnly = (sh, k = 0.12) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', `iblIrradiance += getIBLIrradiance( geometryNormal ) * ${k.toFixed(2)};`)); };
const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function pieceMat(dark) {
  const m = new THREE.MeshPhysicalMaterial(dark ? { color: 0xffffff, roughness: 0.30, clearcoat: 0.55, clearcoatRoughness: 0.16, envMapIntensity: 1.25 } : { color: 0xffffff, roughness: 0.40, clearcoat: 0.45, clearcoatRoughness: 0.2, envMapIntensity: 0.8 });
  m.onBeforeCompile = (sh) => { envSpecOnly(sh);
    sh.vertexShader = 'varying vec3 vL;varying float vS;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vL=position;vS=modelMatrix[3].x*3.1+modelMatrix[1].y;vS=0.;');
    sh.fragmentShader = `varying vec3 vL;varying float vS;${NOISE}\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 g=vL*vec3(1.,.16,1.); float rr=length(vL.xz-vec2(.62,.35))*9.+n3(g*3.)*1.7; float ring=fract(rr); ring=ring<.8?ring/.8:(1.-ring)/.2; float fb=n3(vL*vec3(46.,3.2,46.)); float fb2=n3(vL*vec3(105.,7.,105.));
      ${dark ? 'diffuseColor.rgb=mix(vec3(.026,.021,.019),vec3(.011,.0095,.009),ring*.7)*(.72+.6*fb);' : 'diffuseColor.rgb=mix(vec3(.80,.585,.335),vec3(.62,.40,.195),ring*.50+.32*fb)*(.90+.16*fb2);'}
      float felt=smoothstep(.016,.010,vL.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.08,.045),felt);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+(fb-.5)*.16,.1,.95);');
  };
  m.customProgramCacheKey = () => 'p' + dark; return m;
}
const MW = pieceMat(false), MB = pieceMat(true), G = {};
glb.scene.updateMatrixWorld(true); glb.scene.traverse((o) => { if (o.isMesh) G[(o.name || o.parent.name).replace(/[^a-z].*/, '')] = o.geometry.clone().applyMatrix4(o.matrixWorld); });
const SC = { p: 0.98, r: 1, n: 1.04, b: 1, q: 1, k: 1 }, live = {};
for (const p of BASE) { const m = new THREE.Mesh(G[p.type], p.dark ? MB : MW); m.castShadow = m.receiveShadow = true; m.scale.set(1.12, SC[p.type], 1.12); m.userData.ry = p.type === 'n' ? (p.dark ? -0.42 : Math.PI) : p.type === 'k' ? 0.12 : 0; scene.add(m); live[p.id] = m; }
// --- tahta
{
  const g = new THREE.BoxGeometry(9.5, 0.5, 9.5); const mt = new THREE.MeshPhysicalMaterial({ map: tB, roughnessMap: tR, metalnessMap: null, roughness: 1, envMapIntensity: 0.28 });
  mt.onBeforeCompile = (sh) => { envSpecOnly(sh, 0.3); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = `varying vec3 vW;uniform sampler2D tRefl;uniform mat4 uRM;uniform vec2 uJ;uniform vec3 uAtt[3];uniform vec2 uTo;uniform vec4 uMate;uniform float uChk,uRefl;
      float inSq(vec2 p,vec2 c,float s){vec2 d=abs(p-c)-.5;return smoothstep(s,-s,max(d.x,d.y));}
      ` + sh.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n float brs=texture2D(roughnessMap,vRoughnessMapUv).b; metalnessFactor=0.;')
      .replace('#include <opaque_fragment>', `
        float bs=smoothstep(.7,.9,brs)*step(4.02,max(abs(vW.x),abs(vW.z)));
        vec3 V=normalize(cameraPosition-vW); float F=.035+.62*pow(1.-clamp(V.y,0.,1.),4.); vec4 rp=uRM*vec4(vW,1.);
        float rg=texture2D(roughnessMap,vRoughnessMapUv).g; vec3 rf=min(texture2D(tRefl,rp.xy/rp.w+uJ*(.35+rg*2.2)).rgb,vec3(5.)); outgoingLight+=rf*F*uRefl*(1.15-rg);
        // işaretler ışıkla: saldıran taştan hedefe ince altın çizgi, mat karesinde kızıl ışık
        vec3 au=vec3(1.,.40,.05),em=vec3(0.);
        for(int i=0;i<3;i++){ if(uAtt[i].z<=0.)continue; vec2 a=uAtt[i].xy,ba=uTo-a,pa=vW.xz-a; float L=length(ba),h=dot(pa,ba)/L; float d=abs(pa.x*ba.y-pa.y*ba.x)/L; float e=.36,f=mix(e,L-.40,uAtt[i].z); float on=smoothstep(e-.02,e+.02,h)*smoothstep(f+.02,f-.02,h);
          outgoingLight*=1.-.6*on*smoothstep(.085,.045,d); float ln=on*smoothstep(.050,.036,d); outgoingLight=mix(outgoingLight,vec3(1.,.30,.015)*.85,ln); em+=au*on*exp(-d*d*70.)*.10; float hd=f-h; float ar=smoothstep(.02,-.02,d-hd*.62)*step(0.,hd)*step(hd,.30)*smoothstep(.55,1.,uAtt[i].z)*step(e,h); outgoingLight=mix(outgoingLight,vec3(1.,.30,.015)*.85,ar); em+=au*inSq(vW.xz,a,.02)*uAtt[i].z*.10; }
        float ms=inSq(vW.xz,uMate.xy,.015); vec2 md=abs(vW.xz-uMate.xy); float mb=ms*smoothstep(.40,.5,max(md.x,md.y)); outgoingLight*=mix(vec3(1.),vec3(1.,.26,.19),ms*uMate.z*.9); em+=vec3(1.,.05,.02)*uMate.z*(ms*.10+mb*.75);
        outgoingLight+=em;
        #include <opaque_fragment>`);
  };
  const plain = new THREE.MeshPhysicalMaterial({ color: 0x3a2113, roughness: 0.42, envMapIntensity: 0.4 }); plain.onBeforeCompile = (sh) => envSpecOnly(sh);
  const b = new THREE.Mesh(g, [plain, plain, mt, plain, plain, plain]); b.position.y = -0.25; b.receiveShadow = b.castShadow = true; scene.add(b); scene.userData.board = b;
  tM.repeat.set(5, 6); const tm = new THREE.MeshStandardMaterial({ map: tM, roughness: 0.55, envMapIntensity: 0.25 });
  tm.onBeforeCompile = (sh) => { envSpecOnly(sh); sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader = 'varying vec3 vW;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float fg=smoothstep(8.,30.,length(vW.xz));outgoingLight=mix(outgoingLight,vec3(.0185,.0085,.0042),fg);\n#include <opaque_fragment>'); };
  const t = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), tm); t.rotation.x = -Math.PI / 2; t.position.y = -0.55; t.receiveShadow = true; scene.add(t); scene.userData.table = t;
}
// --- sikkeler
const NC = meta.N; let coins; {
  const r = 0.2, h = 0.019, pr = [[0, h * .72], [r * .90, h * .72], [r * .93, h], [r * .975, h], [r, h * .72], [r, -h * .72], [r * .975, -h], [r * .93, -h], [r * .90, -h * .72], [0, -h * .72]].reverse();
  const g = new THREE.LatheGeometry(pr.map(([a, b]) => new THREE.Vector2(a, b)), 40), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / r / 2, .5 + (p.getY(i) > 0 ? -1 : 1) * p.getZ(i) / r / 2);
  const flat = g.toNonIndexed(); flat.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(1.0, 0.70, 0.27), metalness: 1, roughness: 0.27, normalMap: tCN, normalScale: new THREE.Vector2(.9, .9), roughnessMap: null, envMapIntensity: 1.7 });
  m.onBeforeCompile = (sh) => { sh.uniforms.tA = { value: tCA }; sh.vertexShader = 'varying float vY;varying vec2 vU;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vY=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y;vU=uv;'); sh.fragmentShader = 'varying float vY;varying vec2 vU;uniform sampler2D tA;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=texture2D(tA,vU).r*mix(.62,1.,smoothstep(-.02,.5,vY));\n#include <opaque_fragment>'); };
  coins = new THREE.InstancedMesh(flat, m, NC); coins.castShadow = coins.receiveShadow = true; coins.frustumCulled = false; scene.add(coins);
}
const cm = new THREE.Matrix4(), cp = new THREE.Vector3(), cq = new THREE.Quaternion(), cq2 = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
function setCoins(ct) { coins.visible = ct > 0.0; if (!coins.visible) return; const f = clamp(ct * meta.HZ, 0, meta.F - 1.001), a = Math.floor(f), u = f - a; for (let i = 0; i < NC; i++) { const o = (a * NC + i) * 7, z = o + NC * 7; const jump = Math.abs(altin[z + 1] - altin[o + 1]) > 5 ? 0 : u; cp.set(lerp(altin[o], altin[z], jump), lerp(altin[o + 1], altin[z + 1], jump), lerp(altin[o + 2], altin[z + 2], jump)); cq.set(altin[o + 3], altin[o + 4], altin[o + 5], altin[o + 6]); cq2.set(altin[z + 3], altin[z + 4], altin[z + 5], altin[z + 6]); cq.slerp(cq2, jump); coins.setMatrixAt(i, cm.compose(cp, cq, one)); } coins.instanceMatrix.needsUpdate = true; }

// --- ışıklar
const key = new THREE.SpotLight(0xffdab0, 7.6, 0, 0.60, 0.95, 0); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.camera.near = 3; key.shadow.camera.far = 22; key.shadow.bias = -0.0009; key.shadow.normalBias = 0.012; key.shadow.radius = 1.6; key.target.position.set(1.5, 0, 0.9);
const dome = new THREE.DirectionalLight(0xffffff, 1); dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); Object.assign(dome.shadow.camera, { left: -6.8, right: 6.8, top: 6.8, bottom: -6.8, near: 1, far: 34 }); dome.shadow.bias = -0.0014; dome.shadow.normalBias = 0.022; dome.shadow.radius = 2;
const rim = new THREE.DirectionalLight(0x86aef0, 0.95); rim.position.set(7, 4.2, -8);
scene.add(key, key.target, dome, dome.target);

// --- çizim hedefleri ve son işlem
const HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const rtS = new THREE.WebGLRenderTarget(W, H, { ...HF, depthBuffer: true }), rtA = new THREE.WebGLRenderTarget(W, H, { ...HF, type: THREE.FloatType, depthBuffer: false }), rtR = new THREE.WebGLRenderTarget(Math.round(W * .32), Math.round(H * .32), HF), b1 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, HF), b2 = b1.clone(), b3 = new THREE.WebGLRenderTarget(W >> 4, H >> 4, HF), b4 = b3.clone();
U.tRefl.value = rtR.texture;
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (fs, uniforms, o = {}) => { const s = new THREE.Scene(); const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, ...o })); mesh.frustumCulled = false; s.add(mesh); return (rt) => { R.setRenderTarget(rt); R.render(s, ortho); }; };
const ADD = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true };
const accU = { t: { value: rtS.texture }, k: { value: 1 / NS } }, acc = pass('uniform sampler2D t;uniform float k;varying vec2 vUv;void main(){gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(14.))*k,1.);}', accU, ADD);
const blU = { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, blur = pass('uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 vUv;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-7;i<=7;i++){float w=exp(-float(i*i)/20.);vec3 v=texture2D(t,vUv+d*float(i)).rgb;c+=max(v-th,0.)*w;s+=w;}gl_FragColor=vec4(c/s,1.);}', blU);
const fin = pass(`uniform sampler2D t,a,b;uniform float s,ar;varying vec2 vUv;
  vec3 aces(vec3 x){x*=.92;const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);}
  void main(){vec3 c=texture2D(t,vUv).rgb+texture2D(a,vUv).rgb*.10+texture2D(b,vUv).rgb*.13;vec2 v=(vUv-.5)*vec2(ar,1.);c*=1.-.62*smoothstep(.22,.78,length(v*vec2(1.,.92)));c=aces(c*1.62);c=pow(c,vec3(1./2.2));
  float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.04);c+=vec3(-.012,.001,.016)*(1.-l)*(1.-l);c+=(h(gl_FragCoord.xy)-.5)*.020*(1.-.6*l);gl_FragColor=vec4(c,1.);}`, { t: { value: rtA.texture }, a: { value: b1.texture }, b: { value: b3.texture }, s: { value: 0 }, ar: { value: W / H } });

const J = Array.from({ length: NS }, (_, i) => { const h = (b) => halton(i + 1, b); const r = Math.sqrt((i + .5) / NS), a = i * 2.39996, u = h(3), ph = 6.28318 * h(5), st = Math.sqrt(u); return { sx: h(2) - .5, sy: h(3) - .5, lx: r * Math.cos(a), ly: r * Math.sin(a), kx: (h(5) - .5) * 1.5, kz: (h(7) - .5) * 1.5, dir: [st * Math.cos(ph), Math.sqrt(1 - u) + .12, st * Math.sin(ph)], rx: h(7) - .5, ry: h(11) - .5, tm: 0 }; });
{ const o = J.map((_, i) => i).sort((a, b) => halton(a + 1, 11) - halton(b + 1, 11)); o.forEach((i, k) => { J[i].tm = (k + .5) / NS - .5; }); }
const EYE = new THREE.Vector3(), LOOK = new THREE.Vector3(), F = new THREE.Vector3(), RI = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), FP = new THREE.Vector3(), AP = 0.050, BIAS = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), tiltQ = new THREE.Quaternion(), ax = new THREE.Vector3();
function wide(c) { // yatay kadraj: aynı bakış, daha geniş ve biraz alçak
  return { ...c, fov: c.fov * 0.78, look: [c.look[0] + 0.55, c.look[1] + 0.05, c.look[2]] }; }
function setup(t, j) {
  for (const p of pieces(t)) { const m = live[p.id]; m.visible = !p.gone; m.position.set(p.xz[0], p.y, p.xz[1]); ax.set(p.tilt[1], 0, -p.tilt[0]); const a = ax.length(); tiltQ.setFromAxisAngle(a > 1e-6 ? ax.normalize() : UP, a > 1e-6 ? a : 0); m.quaternion.setFromAxisAngle(UP, m.userData.ry); m.quaternion.premultiply(tiltQ); }
  setCoins(coinTime(t)); let c = camera(t); if (WIDE) c = wide(c); const s = state(t);
  EYE.set(...c.pos); LOOK.set(...c.look); F.copy(LOOK).sub(EYE).normalize(); RI.copy(F).cross(UP).normalize(); const fd = Math.max(1, FP.set(...c.focus).sub(EYE).dot(F)), U2 = ax.copy(RI).cross(F); FP.copy(EYE).addScaledVector(F, fd);
  if (j) EYE.addScaledVector(RI, j.lx * AP).addScaledVector(U2, j.ly * AP);
  cam.fov = c.fov; cam.position.copy(EYE); cam.up.copy(UP); cam.lookAt(FP); if (j) cam.setViewOffset(W, H, j.sx, j.sy, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return s;
}
function sub(t, j) {
  const s = setup(t, j); key.position.set(-4.2 + j.kx, 11.2, -4.6 + j.kz); key.intensity = 7.6 * (1 - .52 * s.dim); rim.intensity = .95 * (1 - .3 * s.dim);
  const d = j.dir, back = .5 - .5 * d[2]; dome.position.set(d[0] * 16, d[1] * 16, d[2] * 16); dome.color.setRGB(lerp(1.0, .55, back), lerp(.72, .72, back), lerp(.50, 1.08, back)); dome.intensity = 1.5 * (1 - .45 * s.dim);
  s.att.forEach(([q, a], i) => U.uAtt.value[i].set(...sq(q), a)); U.uMate.value.set(...sq(s.mateSq), Math.max(s.mate, s.chk * .7), 0);
  // tahta yansıması: aynalanmış kamera, düşük çözünürlük, pürüz kadar kaydırma
  vcam.fov = cam.fov; vcam.position.copy(cam.position); vcam.position.y *= -1; vcam.up.set(0, -1, 0); vcam.lookAt(FP.x, -FP.y, FP.z); vcam.updateProjectionMatrix(); vcam.updateMatrixWorld();
  U.uRM.value.copy(BIAS).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse); U.uJ.value.set(j.rx * .012, j.ry * .012);
  R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; scene.userData.board.visible = scene.userData.table.visible = false; R.setRenderTarget(rtR); R.clear(); R.render(scene, vcam); scene.userData.board.visible = scene.userData.table.visible = true;
  U.uRefl.value = 1; R.setRenderTarget(rtS); R.clear(); R.render(scene, cam); accU.t.value = rtS.texture; acc(rtA);
}
const v3 = new THREE.Vector3();
window.renderFrame = (t) => {
  const t0 = performance.now(); R.setRenderTarget(rtA); R.setClearColor(0, 0); R.clear(); R.autoClear = false;
  for (const j of J) sub(Math.max(0, t + j.tm * .55 / FPS), j);
  const bl = (src, dst, dx, dy, th) => { blU.t.value = src.texture; blU.d.value.set(dx, dy); blU.th.value = th; blur(dst); };
  bl(rtA, b2, 2 / W, 0, .9); bl(b2, b1, 0, 4 / H, 0); bl(b1, b4, 8 / W, 0, 0); bl(b4, b3, 0, 16 / H, 0);
  fin(null); octx.imageSmoothingQuality = 'high'; octx.drawImage(R.domElement, 0, 0, OW, OH);
  const px = octx.getImageData(0, 0, 1, 1); void px; setup(t, null);
  drawHud(octx, t, (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x * .5 + .5) * OW, (.5 - v3.y * .5) * OH, v3.z < 1]; }, WIDE); window.lastMs = performance.now() - t0;
  return out.toDataURL('image/jpeg', 0.95).split(',')[1];
};
window.TRI = () => R.info.render; window.READY = true;
