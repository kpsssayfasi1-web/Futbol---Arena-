import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, ss, seg, rng, halton, sq } from './util.mjs';
import { state, camera, camSpeed, T, fusePoint, FUSE, DUR } from './story.mjs';
import { shatterPatch, shatterDepth, shellFromGeometry, tileShards } from './shards.mjs';
import { drawHud, loadHud } from './hud.mjs';
import { HALL, audience } from './salon.mjs';

const q = new URLSearchParams(location.search);
const OW = 1080, OH = 1920, K = parseFloat(q.get('k') || '0.5'), W = Math.round(OW * K), H = Math.round(OH * K);
const NS = parseInt(q.get('n') || '8', 10), FPS = 30;
const out = document.getElementById('out'); out.width = OW; out.height = OH; const octx = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true, alpha: false });
R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = true;
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.localClippingEnabled = true;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(45, W / H, 0.06, 80), vcam = cam.clone();
const D2 = sq('d2');

// --- ortam ışığı: karanlık stüdyo, sıcak ve soğuk ışık kutuları
{
  const e = new THREE.Scene(); e.background = new THREE.Color(0x05070b);
  const box = (c, i, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); };
  box('#ffe2b8', 9, 7, 3.2, [-7, 9, 5]); box('#7fb4ff', 10, 1.4, 11, [10, 4, -3]); box('#8fd0ff', 7, 1.2, 10, [-9, 3.5, -7]);
  box('#ffc98a', 5, 1.0, 9, [6, 3, 10]); box('#dfe9ff', 2.2, 9, 2, [1, 11, -8]); box('#33506e', 1.2, 30, 4, [0, 1.5, -16]); box('#4a3520', 1.0, 30, 4, [0, 1.5, 16]);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(e, 0.012).texture;
}
// --- arka plan: karanlık salon. Bir kez dokuya pişirilir; gök ve cilalı zemin aynı dokuyu okur, ufukta çizgi kalmaz.
const bgU = { uDim: { value: 1 }, uCool: { value: 0 }, tSky: { value: null }, uWarm: { value: 0 } };
{
  const rt = new THREE.WebGLRenderTarget(4096, 1024, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const m = new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HALL });
  const sc = new THREE.Scene(), msh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); msh.frustumCulled = false; sc.add(msh); R.setRenderTarget(rt); R.render(sc, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); R.setRenderTarget(null); bgU.tSky.value = rt.texture;
}
const SKYF = `uniform sampler2D tSky;uniform float uDim,uCool,uWarm;
  vec3 skyc(vec3 d,float lod){float el=abs(asin(clamp(d.y,-1.,1.)));vec2 u=vec2(atan(d.z,d.x)/6.28318+.5,clamp(el/1.5708,.002,.998));vec3 c;
    if(lod>0.){c=vec3(0.);for(int i=0;i<9;i++)c+=textureLod(tSky,u+vec2(.0035,.055)*lod*vec2(float(i%3)-1.,float(i/3)-1.)+vec2(0.,.01),0.).rgb;c/=9.;}else c=textureLod(tSky,u,0.).rgb;
    c=mix(c,c*vec3(.30,.80,1.5)+vec3(0.,.002,.006),uCool);c+=vec3(.055,.030,.012)*uWarm*exp(-el*2.6);return c*uDim;}`;
const sky = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.ShaderMaterial({ side: 2, depthWrite: false, uniforms: bgU,
  vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 vD;${SKYF} void main(){gl_FragColor=vec4(skyc(normalize(vD),0.),1.);}` }));
sky.renderOrder = 3; scene.add(sky); // opaklardan sonra: kapalı pikseller hiç hesaplanmaz

const crowd = audience(); scene.add(crowd.group);
// --- ortak shader değişkenleri
const U = {
  uVision: { value: 0 }, uWave: { value: 0 }, uWaveC: { value: new THREE.Vector2(...sq('b7')) }, uMine: { value: 0 }, uMineP: { value: new THREE.Vector2(...D2) },
  uPath: { value: 0 }, uFuse: { value: 0 }, uFuseOn: { value: 0 }, uPress: { value: 0 }, uPressT: { value: 0 }, uTime: { value: 0 }, uGold: { value: 0 }, uKing: { value: new THREE.Vector2() }, uBlast: { value: 0 },
  uSq: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uSqC: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) },
  tRefl: { value: null }, uRefM: { value: new THREE.Matrix4() }, uRefJ: { value: new THREE.Vector2() }, uRefOn: { value: 1 },
  uPool: { value: new THREE.Vector4(0, 0, 4, 1) }, uRing: { value: new THREE.Vector2(0, 0) },
  uK: { value: [sq('g6'), sq('e5'), sq('c4'), sq('d2')].map((p) => new THREE.Vector2(...p)) }, uF: { value: FUSE.map((p) => new THREE.Vector2(...p)) },
};
const WAVE = `uniform float uVision,uWave,uTime;uniform vec2 uWaveC;uniform vec4 uPool;
 float pool(vec3 w){float d=length(w.xz-uPool.xy);return mix(1.,.10+1.12*exp(-pow(d/uPool.z,2.6)),uPool.w);}
 float vmask(vec3 w){float d=length(w.xz-uWaveC);return uVision*smoothstep(uWave+.3,uWave-1.2,d);}
 float vfront(vec3 w){float d=length(w.xz-uWaveC);return exp(-pow((d-uWave)*3.2,2.));}`;
function patchPiece(m, dark) {
  m.onBeforeCompile = (sh) => {
    if (m.userData.shU) shatterPatch(sh, m.userData.shU);
    Object.assign(sh.uniforms, U, m.userData.uni || {});
    sh.vertexShader = 'varying vec3 vL;varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vL=position;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = `varying vec3 vL;varying vec3 vW;uniform float uHero;const float DK=${dark ? '1.' : '0.'};${WAVE}\n` + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float band=smoothstep(.034,.038,vL.y)*smoothstep(.082,.078,vL.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.62,.24),band); roughnessFactor=mix(roughnessFactor,.2,band);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,1.,band);')
      .replace('#include <opaque_fragment>', `
        outgoingLight*=pool(vW); float vm=vmask(vW); float fr=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.7);
        vec3 holo=mix(vec3(.34,.74,1.)*(fr*1.6+.05),vec3(.05,.34,.95)*(fr*fr*1.5+.002),DK)+vec3(.1,.6,1.)*.10*smoothstep(.93,1.,sin(vW.y*46.-uTime*5.));
        vec3 hero=vec3(1.,.42,.08)*(fr*1.9);
        outgoingLight=mix(outgoingLight,outgoingLight*mix(vec3(.10,.19,.32),vec3(.9),uHero)+mix(holo,hero,uHero),vm*.92);
        outgoingLight+=vec3(.25,.75,1.)*vfront(vW)*uVision*1.6*step(uWave,30.);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'pc' + (m.userData.shU ? 's' : '') + dark;
  return m;
}
const pieceMat = (dark, hero = 0, extra = {}) => {
  const m = new THREE.MeshPhysicalMaterial(dark
    ? { color: 0x15161b, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25, ...extra }
    : { color: 0xeee2cc, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.62, ...extra });
  m.userData.uni = { uHero: { value: hero } };
  return patchPiece(m, dark);
};
const MW = pieceMat(0), MB = pieceMat(1), MWh = pieceMat(0, 1), MBh = pieceMat(1, 1);

// --- tahta
const isDark = (x, z) => (Math.round(x + 3.5) + Math.round(3.5 - z)) % 2 === 0;
const TH = 0.11, HALF = 0.482;
function patchBoard(m, shard) {
  m.onBeforeCompile = (sh) => {
    if (shard) { shatterPatch(sh, m.userData.shU); sh.vertexShader = 'attribute float aDark;\n' + sh.vertexShader; }
    Object.assign(sh.uniforms, U);
    sh.vertexShader = `varying vec3 vW;varying vec3 vR;varying float vDk;varying vec3 vNW;\n` + sh.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      #ifdef USE_INSTANCING
        vec4 wp=modelMatrix*instanceMatrix*vec4(transformed,1.); vec2 tc=floor(vec2(instanceMatrix[3].x+4.,4.-instanceMatrix[3].z)); vDk=1.-mod(tc.x+tc.y,2.);
        vR=wp.xyz;
      #else
        vec4 wp=modelMatrix*vec4(transformed,1.); vDk=aDark; vR=position;
      #endif
      vW=wp.xyz; vNW=normalize(mat3(modelMatrix)*objectNormal);`);
    sh.fragmentShader = `varying vec3 vW;varying vec3 vR;varying float vDk;varying vec3 vNW;${WAVE}
      uniform vec2 uRing;uniform float uMine,uPath,uFuse,uFuseOn,uPress,uPressT,uGold,uRefOn,uBlast;uniform vec2 uMineP,uKing,uRefJ;uniform vec4 uSq[4];uniform vec3 uSqC[4];uniform vec2 uK[4];uniform vec2 uF[4];
      uniform sampler2D tRefl;uniform mat4 uRefM;
      float vh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1.,0.)),f.x),mix(vh(i+vec2(0.,1.)),vh(i+1.),f.x),f.y);} float fbm(vec2 p){return vn(p)*.52+vn(p*2.1+3.1)*.27+vn(p*4.3+7.7)*.14+vn(p*8.9+1.3)*.07;}
      float sdSeg(vec2 p,vec2 a,vec2 b,out float h){vec2 pa=p-a,ba=b-a;h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
      ` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 mp=vR.xz*1.15+floor(vR.xz+4.)*vec2(3.7,5.3); vec2 mw=vec2(fbm(mp*1.6),fbm(mp*1.6+9.2))-.5; float n1=fbm(mp*vec2(1.5,2.4)+mw*2.4),n2=fbm(mp*vec2(3.6,2.2)+mw*3.+4.); float vein=.75*pow(1.-min(abs(n1-.5)*5.5,1.),6.)*smoothstep(.35,.65,n2)+.28*pow(1.-min(abs(n2-.52)*6.,1.),5.); vein+=.30*(n1-.5);
        diffuseColor.rgb=mix(vec3(.335,.322,.300)*(1.-.55*vein),vec3(.010,.022,.034)+vec3(.05,.045,.035)*vein*.8,vDk);
        float win=step(max(abs(vR.x-uMineP.x),abs(vR.z-uMineP.y)),.5);
        diffuseColor.a=mix(.97,mix(.80,.10,win),vDk);
        vec2 lp=abs(fract(vR.xz)-.5); float edge=smoothstep(.40,.482,max(lp.x,lp.y));
        diffuseColor.a=mix(diffuseColor.a,.97,edge*.55);`)
      .replace('#include <opaque_fragment>', `
        float top=smoothstep(.6,.95,abs(vNW.y));
        vec3 V=normalize(cameraPosition-vW); float NV=clamp(dot(V,vec3(0.,1.,0.)),0.,1.); float F=.035+.80*pow(1.-NV,4.2);
        ${shard ? `diffuseColor.a=mix(.46,.40,vDk)+.30*(1.-top); outgoingLight*=mix(vec3(.30,.38,.44),vec3(.8),vDk); outgoingLight*=vec3(.55,.62,.68);outgoingLight+=vec3(.55,.80,.95)*(1.-top)*.16+vec3(1.,.66,.34)*pow(1.-abs(dot(V,vNW)),4.)*1.5;` : `vec4 rp=uRefM*vec4(vW,1.); vec2 ruv=rp.xy/rp.w; float dst=length(cameraPosition-vW);
        vec3 rf=texture2D(tRefl,ruv+uRefJ*mix(1.6,.55,vDk)).rgb; rf=min(rf,vec3(6.));
        outgoingLight+=rf*F*top*uRefOn*mix(.75,1.,vDk); diffuseColor.a=min(1.,diffuseColor.a+F*.8*top);`}
        outgoingLight=min(outgoingLight,vec3(mix(${shard ? '3.' : '.55'},${shard ? '3.' : '1.9'},smoothstep(.985,.999,abs(vNW.y))))); // piksel altı pah parlaması tırtık yapmasın
        outgoingLight*=pool(vR);
        // mayının camın içinden sızan kırmızısı
        float md=length(vR.xz-uMineP); vec3 red=vec3(1.,.045,.015);
        vec3 em=red*uMine*((.42*exp(-md*md*4.2)*mix(.6,1.,vDk)*(1.-win*.93))+.05*exp(-md*1.4));
        float inS=step(max(abs(vR.x-uMineP.x),abs(vR.z-uMineP.y)),.5);
        em+=red*uMine*inS*edge*1.7;
        { float rr=length(vR.xz-uMineP); em+=vec3(1.,.50,.16)*uRing.y*exp(-pow((rr-uRing.x)*3.2,2.)); }
        em+=red*uPress*1.6*exp(-pow((md-uPressT*5.)*4.,2.))*exp(-md*.6);
        // vizyon: buz mavisi ızgara, tarama dalgası
        float vm=vmask(vR);
        outgoingLight=mix(outgoingLight,outgoingLight*vec3(.25,.42,.62),vm*.8);
        em+=vec3(.04,.42,1.)*edge*vm*.55; em+=vec3(.2,.7,1.)*vfront(vR)*uVision*1.2*step(uWave,30.);
        // atın yolu: altın yaylar değil, camın içinde akan hat
        float h1,h2; float d1=sdSeg(vR.xz,uK[0],uK[1],h1),d2=sdSeg(vR.xz,uK[1],uK[2],h2);
        float g1=clamp(uPath*2.,0.,1.),g2=clamp(uPath*2.-1.,0.,1.);
        float dash1=.55+.45*smoothstep(.2,.5,abs(fract(h1*7.-uTime*1.6)-.5)*2.),dash2=.55+.45*smoothstep(.2,.5,abs(fract(h2*7.-uTime*1.6)-.5)*2.);
        vec3 au=vec3(1.,.42,.07);
        em+=au*uVision*(step(h1,g1)*dash1*(exp(-d1*d1*900.)*2.2+exp(-d1*9.)*.22)+step(h2,g2)*step(.001,g2)*dash2*(exp(-d2*d2*900.)*2.2+exp(-d2*9.)*.22));
        for(int i=0;i<4;i++){vec2 q=abs(vR.xz-uSq[i].xy);float m=max(q.x,q.y);float ring=smoothstep(.482,.47,m)*(smoothstep(.36,.47,m)*1.4+.22);em+=uSqC[i]*uSq[i].z*ring;}
        // fitil: yanan kısım kor gibi kalır
        float acc=0.;
        for(int i=0;i<3;i++){float hh;float dd=sdSeg(vR.xz,uF[i],uF[i+1],hh);float pr=(float(i)+hh)/3.;float on=step(pr,uFuse)*uFuseOn;
          acc=max(acc,on*(exp(-dd*dd*1500.)*3.2*exp(-(uFuse-pr)*2.2)+exp(-dd*11.)*.4*exp(-(uFuse-pr)*3.)));}
        em+=vec3(1.,.28,.05)*acc;
        em+=vec3(1.,.40,.10)*uBlast*exp(-md*1.1)*1.3;
        // final: kazanan şahın altında sıcak ışık halkası
        float kd=length(vR.xz-uKing); em+=vec3(1.,.60,.20)*uGold*.10*exp(-kd*kd*.9);
        outgoingLight+=em*mix(.5,1.,top);
        diffuseColor.a=min(1.,diffuseColor.a+dot(em,vec3(.25))*.35);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'bd' + (shard ? 1 : 0);
  return m;
}
const boardMat = patchBoard(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.05, transparent: true, envMapIntensity: 0.22 }), false);
const tiles = new THREE.InstancedMesh(new RoundedBoxGeometry(HALF * 2, TH, HALF * 2, 2, 0.022), boardMat, 64);
tiles.receiveShadow = true; tiles.frustumCulled = false; tiles.renderOrder = 5; scene.add(tiles);
const tilePos = []; for (let i = 0; i < 64; i++) tilePos.push([(i % 8) - 3.5, 3.5 - Math.floor(i / 8)]);
function placeTiles(boom) {
  const m = new THREE.Matrix4();
  tilePos.forEach(([x, z], i) => { const hide = boom && Math.max(Math.abs(x - D2[0]), Math.abs(z - D2[1])) < 1.5; m.makeTranslation(x, hide ? -50 : -TH / 2, z); tiles.setMatrixAt(i, m); });
  tiles.instanceMatrix.needsUpdate = true;
}
const glassU = { uT: { value: 0 }, uG: { value: 5 }, uFloor: { value: -3 }, uKick: { value: new THREE.Vector3() } };
const gm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, side: 2, envMapIntensity: 1.2 }); gm.userData.shU = glassU;
const glass = new THREE.Mesh(tileShards(D2[0], D2[1], TH, 77, HALF, isDark), patchBoard(gm, true));
glass.frustumCulled = false; glass.castShadow = true; glass.customDepthMaterial = shatterDepth(glassU); glass.renderOrder = 6; glass.receiveShadow = true; scene.add(glass);

// çerçeve: siyah lake, ince altın hat, harf ve rakamlar
{
  const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d'); const S = 2048 / 9.3;
  x.fillStyle = '#0a0b0e'; x.fillRect(0, 0, 2048, 2048);
  const o = (v) => (v + 4.65) * S; x.strokeStyle = '#d9a24f'; x.lineWidth = 5; x.strokeRect(o(-4.06), o(-4.06), 8.12 * S, 8.12 * S); x.lineWidth = 2.5; x.strokeRect(o(-4.56), o(-4.56), 9.12 * S, 9.12 * S);
  x.fillStyle = '#d9a24f'; x.font = `600 ${0.27 * S}px Pop`; x.textAlign = 'center'; x.textBaseline = 'middle';
  await document.fonts.load('600 40px Pop'); x.font = `600 ${0.27 * S}px Pop`;
  for (let i = 0; i < 8; i++) { x.fillText('ABCDEFGH'[i], o(i - 3.5), o(4.33)); x.fillText(String(i + 1), o(-4.31), o(3.5 - i) + 4); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const sh = new THREE.Shape([[-4.65, -4.65], [4.65, -4.65], [4.65, 4.65], [-4.65, 4.65]].map((p) => new THREE.Vector2(...p)));
  sh.holes.push(new THREE.Path([[-4.0, -4.0], [-4.0, 4.0], [4.0, 4.0], [4.0, -4.0]].map((p) => new THREE.Vector2(...p))));
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(0, -0.8, 0);
  const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 4.65) / 9.3, 1 - (p.getZ(i) + 4.65) / 9.3);
  const f = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.35, envMapIntensity: 0.7 })); f.receiveShadow = true; scene.add(f);
}
const floorM = new THREE.ShaderMaterial({ uniforms: bgU, vertexShader: 'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
  fragmentShader: `varying vec3 vW;${SKYF} void main(){vec3 d=normalize(vW-cameraPosition);float r=length(vW.xz);float far=smoothstep(7.,34.,r);float F=.22+.6*pow(1.-abs(d.y),3.);
    vec3 c=skyc(vec3(d.x,-d.y,d.z),1.)*mix(F,1.,far);float e=max(max(abs(vW.x),abs(vW.z))-4.65,0.);c*=mix(1.,.25,exp(-e*1.4));c+=vec3(.020,.013,.007)*exp(-e*.55)*(1.-exp(-e*2.))*uDim;gl_FragColor=vec4(c,1.);}` }); const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), floorM); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.82; scene.add(floor);
// karoların arasındaki pirinç ızgara ve camın altındaki karanlık bölme
{
  const parts = []; for (let i = -4; i <= 4; i++) { const a = new THREE.BoxGeometry(0.03, 0.08, 8); a.translate(i, -0.055, 0); const b = new THREE.BoxGeometry(8, 0.08, 0.03); b.translate(0, -0.055, i); parts.push(a, b); }
  const grid = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ color: 0xb98238, metalness: 1, roughness: 0.32, envMapIntensity: 1 })); grid.name = 'grid'; scene.add(grid); scene.userData.grid = grid;
  const pit = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: 0x11161b, roughness: 0.6, metalness: 0.4 })); pit.rotation.x = -Math.PI / 2; pit.position.y = -0.78; scene.add(pit);
}
// --- mayın: çelik yuvada, namlu gibi dizilmiş uçlar, ortada nabız gibi atan göz
const mine = new THREE.Group(), ledMat = new THREE.MeshBasicMaterial({ color: 0xff1a08 }), hornTip = new THREE.MeshBasicMaterial({ color: 0xff2008 }), stripM = new THREE.MeshBasicMaterial({ color: 0xff1a08 });
{
  const steel = new THREE.MeshPhysicalMaterial({ color: 0x59626d, metalness: 0.85, roughness: 0.34, envMapIntensity: 1.6 }), brass = new THREE.MeshPhysicalMaterial({ color: 0xc98f3f, metalness: 1, roughness: 0.28, envMapIntensity: 1.5 }), dark = new THREE.MeshPhysicalMaterial({ color: 0x1b2027, metalness: 0.7, roughness: 0.45, envMapIntensity: 0.9 });
  const put = (g, m, f) => { const o = new THREE.Mesh(g, m); f(o); o.receiveShadow = true; mine.add(o); return o; }, UP = new THREE.Vector3(0, 1, 0);
  put(new THREE.SphereGeometry(0.255, 56, 40), steel, (o) => o);
  put(new THREE.TorusGeometry(0.258, 0.02, 12, 64), brass, (o) => { o.rotation.x = Math.PI / 2; });
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; put(new THREE.SphereGeometry(0.0105, 10, 8), brass, (o) => o.position.set(Math.cos(a) * 0.281, 0, Math.sin(a) * 0.281)); }
  const dirs = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; dirs.push([Math.cos(a), 0.30, Math.sin(a)]); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; dirs.push([Math.cos(a) * 0.62, 0.80, Math.sin(a) * 0.62]); }
  dirs.forEach((d) => { const v = new THREE.Vector3(...d).normalize(); const al = (r) => (o) => { o.position.copy(v).multiplyScalar(r); o.quaternion.setFromUnitVectors(UP, v); };
    put(new THREE.CylinderGeometry(0.038, 0.050, 0.034, 20), brass, al(0.262)); put(new THREE.CylinderGeometry(0.018, 0.030, 0.085, 16), steel, al(0.312)); put(new THREE.SphereGeometry(0.023, 16, 12), hornTip, al(0.360)); });
  put(new THREE.CylinderGeometry(0.098, 0.115, 0.036, 36), brass, (o) => { o.position.y = 0.246; }); put(new THREE.SphereGeometry(0.078, 32, 20), ledMat, (o) => { o.position.y = 0.243; o.scale.y = 0.72; });
  mine.position.set(D2[0], -0.47, D2[1]); scene.add(mine);
  // yuva: dört duvar, köşelerde ışık şeridi, tabanda halka
  const pitG = new THREE.Group(); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.68, 0.03), dark); w.position.set(0, -0.45, -0.475); w.receiveShadow = true; g.add(w); for (const y of [-0.20, -0.66]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.016, 0.012), stripM); l.position.set(0, y, -0.455); g.add(l); } for (const x of [-0.27, 0, 0.27]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.012), steel); b.position.set(x, -0.43, -0.458); g.add(b); } g.rotation.y = i * Math.PI / 2; pitG.add(g); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 0.07, 48), dark); base.position.y = -0.745; pitG.add(base); const hal = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.009, 8, 64), stripM); hal.rotation.x = Math.PI / 2; hal.position.y = -0.765; pitG.add(hal);
  pitG.position.set(D2[0], 0, D2[1]); scene.add(pitG); mine.userData.pit = pitG;
}

// --- ışıklar
const key = new THREE.DirectionalLight(0xffe3bf, 2.6); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, { left: -6.2, right: 6.2, top: 6.2, bottom: -6.2, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; key.shadow.radius = 1.5;
const dome = new THREE.DirectionalLight(0x9fc0ee, 1.15); dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); Object.assign(dome.shadow.camera, { left: -6.8, right: 6.8, top: 6.8, bottom: -6.8, near: 1, far: 30 }); dome.shadow.bias = -0.0012; dome.shadow.normalBias = 0.02; dome.shadow.radius = 2;
const rim = new THREE.DirectionalLight(0x6fb0ff, 1.7); rim.position.set(6, 3.2, -8);
const mineL = new THREE.PointLight(0xff1808, 0, 5, 1.7); mineL.position.set(D2[0], -0.1, D2[1]);
const pitL = new THREE.PointLight(0xdfe8ff, 0.9, 1.5, 1.4); pitL.position.set(D2[0] - 0.25, -0.13, D2[1] + 0.28); scene.add(pitL);
const fireL = new THREE.PointLight(0xffa050, 0, 14, 1.6), sparkL = new THREE.PointLight(0xff7a28, 0, 3.5, 1.8);
scene.add(key, key.target, dome, dome.target, rim, mineL, fireL, sparkL);

// --- taşlar
const G = {};
{
  const gl = await new GLTFLoader().loadAsync('/assets/long3d/sinema.glb');
  gl.scene.updateMatrixWorld(true);
  gl.scene.traverse((o) => { if (o.isMesh) { const n = (o.name || o.parent.name).replace(/[^a-z].*/, ''); let g = o.geometry.clone().applyMatrix4(o.matrixWorld); G[n] = g; } });
}
const PX = {}; // canlı taşlar
function add(type, s, dark, hero, name) {
  const m = new THREE.Mesh(G[type], hero ? (dark ? MBh : MWh) : dark ? MB : MW); const [x, z] = sq(s); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true;
  m.rotation.y = type === 'n' ? (dark ? 1 : -1) * Math.PI / 2 : 0; if (type === 'b') m.rotation.y = dark ? Math.PI : 0;
  m.userData.home = [x, z]; m.userData.r0 = m.rotation.y; scene.add(m); PX[name || type + s] = m; return m;
}
// 26.Şd2 öncesi gerçek konum (Carlsen – Anand, 2014, 6. oyun)
const FEN = '6rr/1k3p2/1pb1p1np/p1p1P2R/2P3R1/2P1B3/P1B2PP1/2K5';
FEN.split('/').forEach((row, ri) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) { f += +ch; continue; } const s = 'abcdefgh'[f] + (8 - ri), dk = ch === ch.toLowerCase(), ty = ch.toLowerCase(); add(ty, s, dk, s === 'g6', dk ? ty + s : ty.toUpperCase() + s); f++; } });
// kırılan taşlar
function shell(type, s, dark, seed) {
  const u = { uT: { value: 0 }, uG: { value: 6.5 }, uFloor: { value: 0.03 }, uKick: { value: new THREE.Vector3() } };
  const m = pieceMat(dark, 0.0, { side: 2 }); m.userData.shU = u;
  const o = new THREE.Mesh(shellFromGeometry(G[type], 90, seed), m); const [x, z] = sq(s); o.position.set(x, 0, z); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.customDepthMaterial = shatterDepth(u); scene.add(o); o.visible = false; return { o, u };
}
const shE5 = shell('p', 'e5', 0, 5), shC4 = shell('p', 'c4', 0, 9), shG8 = shell('r', 'g8', 1, 13);
shE5.u.uKick.value.set(-1.3, 0.5, 0.7); shC4.u.uKick.value.set(-1.3, 0.5, 0.7); shG8.u.uKick.value.set(0.2, 0.8, -1.9);

// --- sahnenin içinde, taşın ARKASINDA duran yazılar
await Promise.all(['900 40px Pop', '800 40px Pop'].map((f) => document.fonts.load(f, 'İŞĞ1')));
function sign(lines, w, bright) {
  const c = document.createElement('canvas'); c.width = 1400; c.height = 800; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [txt, px, y, col, ls] of lines) { x.font = `900 ${px}px Pop`; x.letterSpacing = (ls || 0) + 'px'; x.fillStyle = col; x.fillText(txt, 700 + (ls || 0) / 2, y); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 800 / 1400), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: new THREE.Color().setScalar(bright) })); m.renderOrder = 1; m.visible = false; scene.add(m); return m;
}
const sgMiss = sign([['KAÇAN FIRSAT', 104, 150, '#ffd9a0', 14], ['2 PİYON', 330, 440, '#ffffff', -4]], 3.7, 1.6);
const sgWin = sign([['CARLSEN', 150, 130, '#ffcf87', 34], ['1–0', 470, 470, '#ffffff', -8]], 1.62, 1.1);
const sgCam = cam.clone();
function placeSign(m, C, anchor, back, a, rise) {
  m.visible = a > 0.004; if (!m.visible) return; const p = new THREE.Vector3(...C.pos), f = new THREE.Vector3(...C.tgt).sub(p).normalize();
  m.position.set(...anchor).addScaledVector(f, back); m.position.y += rise; setCam(sgCam, C, 0, 0, 0, 0, false); m.quaternion.copy(sgCam.quaternion); m.material.opacity = a;
}
// --- kıvılcımlar (çizgi parçacık)
const NSPK = 520, spk = [];
{ const r = rng(3); for (let i = 0; i < NSPK; i++) { const a = r() * 6.283, u = 0.05 + r() * 0.95, s = Math.sqrt(1 - u * u), sp = 4 + Math.pow(r(), 2) * 15; spk.push({ v: [Math.cos(a) * s * sp, u * sp * 0.95, Math.sin(a) * s * sp], sz: 0.004 + r() * 0.008, h: r(), d: 0.5 + r() * 2 }); } }
const spkMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); const sparks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), spkMat, NSPK); sparks.frustumCulled = false; sparks.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NSPK * 3), 3); scene.add(sparks);
const NF = 46, fspk = []; { const r = rng(8); for (let i = 0; i < NF; i++) fspk.push([r(), r(), r(), r()]); }
const fz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), spkMat, NF); fz.frustumCulled = false; fz.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NF * 3), 3); scene.add(fz);
// havadaki toz: derinlik hissi
const ND = 260, dustP = []; { const r = rng(21); for (let i = 0; i < ND; i++) dustP.push([(r() - 0.5) * 11, r() * 3.4 + 0.05, (r() - 0.5) * 13, r() * 6.28, 0.003 + r() * 0.005]); }
const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0x9a8f7c, transparent: true, opacity: 0.55, depthWrite: false }), ND); dust.frustumCulled = false; dust.renderOrder = 9; scene.add(dust);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _X = new THREE.Vector3(1, 0, 0), _c = new THREE.Color();

// --- sahneyi duruma göre kur
function apply(t) {
  const s = state(t); const e = s.e, past = t >= T.rewind1;
  U.uTime.value = t; U.uVision.value = s.vision; U.uWave.value = s.wave; U.uMine.value = s.mine; U.uPath.value = s.path * (e < T.boom ? 1 : 0);
  U.uFuse.value = s.fuse; U.uFuseOn.value = s.fuseOn; U.uPress.value = t > T.kingTo && t < T.kingTo + 1.2 ? 1 - (t - T.kingTo) / 1.2 : 0; U.uPressT.value = Math.max(0, t - T.kingTo);
  U.uGold.value = s.gold; U.uBlast.value = s.boom ? Math.exp(-s.tau * 2.5) : 0;
  const K = PX.Kc1; K.position.set(...s.king); U.uKing.value.set(s.king[0], s.king[2]); K.rotation.set(0, 0, 0);
  // kareler: at hedefleri ve şah
  const set = (i, sqr, a, c) => { const [x, z] = sq(sqr); U.uSq.value[i].set(x, z, a, 0); U.uSqC.value[i].set(...c); };
  const au = [1, 0.36, 0.05]; const pre = past ? 0 : 1;
  set(0, 'e5', pre * s.vision * ss(5.9, 6.2, t) * (e < T.land1 + 0.5 ? 1 : 0.3), au);
  set(1, 'c4', pre * s.vision * ss(6.3, 6.6, t), au);
  set(2, 'd2', pre * (e > T.fuse0 - 0.1 && !s.boom ? 0.9 + 0.5 * Math.sin(t * 22) : 0), [1, 0.04, 0.02]);
  set(3, 'a4', past ? ss(T.pawn0, T.pawn1, t) * 0.3 * (1 - ss(18.2, 18.6, t)) : 0, [1, 0.16, 0.05]);
  const n = PX.ng6; n.position.set(...s.knight); n.rotation.set(0, n.userData.r0, 0);
  // at gittiği yöne bakar ve sıçrarken eğilir
  const face = !past && e > T.jump1 ? 1 : 0; const ang = Math.atan2(-(1), -2); // g6->e5: (-2,+1)
  n.rotation.y = n.userData.r0 + (KN_DIR - n.userData.r0) * ss(6.2, 6.7, past ? 0 : e) ; n.rotateZ(s.knightLean * KN_LEAN); void face; void ang;
  PX.Rg4.position.set(...s.rook);
  PX.pa5.position.set(...s.a5);
  const sw = (p, sh, u) => { const on = !past && u > 0; p.visible = !on; sh.o.visible = on; sh.u.uT.value = Math.max(0, u * 1.15); };
  sw(PX.Pe5, shE5, s.shE5); sw(PX.Pc4, shC4, s.shC4); sw(PX.rg8, shG8, s.shG8);
  // patlama
  placeTiles(s.boom); glass.visible = s.boom; glassU.uT.value = s.tau; scene.userData.grid.visible = true;
  for (const nme in PX) {
    const o = PX[nme]; if (o === K || o === n || nme === 'Rg4' || nme === 'pa5') continue;
    const [hx, hz] = o.userData.home, dx = hx - D2[0], dz = hz - D2[1], d = Math.hypot(dx, dz); o.position.set(hx, 0, hz); o.rotation.set(0, o.userData.r0, 0);
    if (s.boom && d < 2.3) { const f = Math.pow(Math.max(0, 2.3 - d) / 2.3, 1.1), T1 = Math.max(0, s.tau - d * 0.02); o.position.x += dx / d * 3.0 * f * T1; o.position.z += dz / d * 3.0 * f * T1; o.position.y = Math.max(0, 5.2 * f * T1 - 3 * T1 * T1); const w = f * T1 * 3.4; o.rotateOnWorldAxis(_v.set(dz / d, 0, -dx / d), w); }
  }
  if (s.boom) { K.position.y = 7.4 * s.tau - 5.0 * s.tau * s.tau; K.position.x += 0.12 * s.tau; K.rotation.set(0.16 * s.tau * 2, s.tau * 1.2, -0.42 * s.tau); n.position.x += -0.5 * s.tau; n.position.z += -0.7 * s.tau; }
  mine.visible = mine.userData.pit.visible = !s.boom;
  const L = s.mine; ledMat.color.setRGB(4.2 * L + 0.05, 0.30 * L + 0.01, 0.10 * L + 0.01); hornTip.color.setRGB(2.4 * L + 0.05, 0.12 * L + 0.01, 0.04 * L + 0.01); stripM.color.setRGB(1.9 * L + 0.02, 0.07 * L + 0.01, 0.03 * L + 0.01); mineL.intensity = 1.25 * L; pitL.intensity = 0.95 * (1 - s.gold) + 0.75 * s.gold;
  const bl = s.boom ? s.tau : 0; fireL.position.set(D2[0], 0.35 + bl * 1.2, D2[1]); fireL.intensity = s.boom ? (t > T.rewind0 ? 10 : 52) * Math.exp(-bl * 9) + 15 : 0;
  { const C = camera(t); const a1 = past ? 0 : ss(T.boom + 0.22, T.boom + 0.42, t) * (1 - ss(T.rewind0, T.rewind0 + 0.2, t)); placeSign(sgMiss, C, [D2[0], 4.75, D2[1]], 1.2, a1, 0);
    const a2 = ss(19.15, 19.6, t); placeSign(sgWin, C, [-0.72, 1.72, 2.6], 0.6, a2, 0.12 * (1 - a2)); }
  // kıvılcımlar
  sparks.visible = s.boom;
  const camP = s.boom ? new THREE.Vector3(...camera(t).pos) : null;
  if (s.boom) spk.forEach((p, i) => { const k = (1 - Math.exp(-p.d * bl)) / p.d; _v.set(D2[0] + p.v[0] * k, 0.05 + p.v[1] * k - 2.5 * bl * bl, D2[1] + p.v[2] * k); const e2 = Math.exp(-p.d * bl); const dv = _s.set(p.v[0] * e2, p.v[1] * e2 - 5 * bl, p.v[2] * e2), len = dv.length(); _q.setFromUnitVectors(_X, dv.clone().normalize()); const nr = ss(1.5, 2.9, camP.distanceTo(_v)); _m.compose(_v, _q, new THREE.Vector3((0.02 + len * 0.016) * nr, p.sz * nr, p.sz * nr)); sparks.setMatrixAt(i, _m); const h = p.h; _c.setRGB(7, 2.0 + 2.6 * h, 0.35 + 1.1 * h * h).multiplyScalar(0.7 + h); sparks.setColorAt(i, _c); });
  sparks.instanceMatrix.needsUpdate = true; sparks.instanceColor.needsUpdate = true;
  // fitil kıvılcımı
  fz.visible = !!s.fuseOn && s.fuse > 0; const fp = fusePoint(s.fuse); sparkL.position.set(fp[0], 0.12, fp[1]); sparkL.intensity = fz.visible ? 2.6 + 0.7 * Math.sin(t * 90) : 0;
  if (fz.visible) fspk.forEach((p, i) => { const a = ((e * (3 + p[3] * 3) + p[0]) % 1), th = p[1] * 6.283 + Math.floor(e * (3 + p[3] * 3) + p[0]) * 2.4, sp = 0.25 + p[2] * 0.6; const vx = Math.cos(th) * sp, vz = Math.sin(th) * sp, vy = 0.9 + p[2]; _v.set(fp[0] + vx * a * 0.6, 0.02 + vy * a * 0.45 - 0.75 * a * a, fp[1] + vz * a * 0.6); _s.set(vx * 0.6, vy * 0.45 - 1.5 * a, vz * 0.6); _q.setFromUnitVectors(_X, _s.clone().normalize()); _m.compose(_v, _q, new THREE.Vector3(0.045 * (1 - a) + 0.008, 0.006, 0.006)); fz.setMatrixAt(i, _m); _c.setRGB(8, 3.2, 0.7).multiplyScalar(1 - a); fz.setColorAt(i, _c); });
  fz.instanceMatrix.needsUpdate = true; fz.instanceColor.needsUpdate = true;
  dustP.forEach((p, i) => { _m.makeScale(p[4], p[4], p[4]); _m.setPosition(p[0] + 0.12 * Math.sin(e * 0.5 + p[3]), p[1] + 0.08 * Math.sin(e * 0.4 + p[3] * 2), p[2]); dust.setMatrixAt(i, _m); }); dust.instanceMatrix.needsUpdate = true;
  crowd.U.uTime.value = t; crowd.U.uCool.value = s.vision; crowd.U.uWarm.value = 1 - 0.5 * s.vision; crowd.U.uFire.value = s.boom ? 0.35 + 1.4 * Math.exp(-s.tau * 9) * (t > T.rewind0 ? 0.15 : 1) : 0;
  bgU.uCool.value = s.vision * 0.8; bgU.uDim.value = (1 - 0.2 * s.vision) * (s.boom ? 0.45 : 1); bgU.uWarm.value = (s.boom ? 1.6 * Math.exp(-s.tau * 1.5) : 0) + s.gold * 0.9;
  key.intensity = lerp(3.7, 0.75, s.vision) + s.gold * 0.4; dome.intensity = lerp(0.72, 0.75, s.vision); rim.intensity = lerp(3.0, 2.0, s.vision); scene.environmentIntensity = lerp(0.82, 0.52, s.vision);
  { const P = poolAt(t); U.uPool.value.set(P[0], P[1], P[2], 1 - 0.62 * s.vision * (s.boom ? 0.4 : 1)); }
  U.uRing.value.set(0.5 + 9.5 * s.tau, s.boom && t < T.rewind0 ? 2.4 * Math.exp(-s.tau * 5.5) : 0);
  { const Cc = camera(t), fx = Cc.tgt[0] - Cc.pos[0], fz2 = Cc.tgt[2] - Cc.pos[2], l = Math.hypot(fx, fz2) || 1; rim.position.set((fx / l) * 8 + (-fz2 / l) * 5.5, 4.2, (fz2 / l) * 8 + (fx / l) * 5.5); }
  return s;
}
// ışık havuzu: [t, x, z, yarıçap]
const POOL = [[0, -0.6, 2.7, 2.7], [2.6, -0.6, 2.5, 3.1], [3.5, -1.0, 1.0, 4.2], [4.4, -1.6, 0.1, 4.3], [5.4, 0.2, 0.0, 5.2], [14.0, -0.8, 1.0, 4.6], [15.4, -1.8, 0.0, 4.3], [16.8, -2.3, 0.0, 4.2], [18.2, -1.6, 0.8, 4.2], [19.1, 0.2, 2.5, 3.0], [20.8, 0.2, 2.5, 2.7]];
function poolAt(t) { let i = 0; while (i < POOL.length - 2 && POOL[i + 1][0] <= t) i++; const a = POOL[i], b = POOL[i + 1], k = ss(a[0], b[0], t); return [1, 2, 3].map((j) => lerp(a[j], b[j], k)); }
const KN_DIR = parseFloat(q.get('kd') || '0'), KN_LEAN = parseFloat(q.get('kl') || '1');

// --- çizim hedefleri
const HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const rtS = new THREE.WebGLRenderTarget(W, H, { ...HF, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
const rtR = new THREE.WebGLRenderTarget(W >> 1, H >> 1, HF), rtA = new THREE.WebGLRenderTarget(W, H, { ...HF, type: THREE.FloatType, depthBuffer: false });
const NB = 6, bd = [], bu = []; for (let i = 0; i < NB; i++) { const w = Math.max(2, W >> (i + 1)), h = Math.max(2, H >> (i + 1)); bd.push(new THREE.WebGLRenderTarget(w, h, { ...HF, depthBuffer: false })); bu.push(new THREE.WebGLRenderTarget(w, h, { ...HF, depthBuffer: false })); }
U.tRefl.value = rtR.texture;
const n3 = (() => { const N = 48, d = new Uint8Array(N * N * N), r = rng(4), lat = (P) => { const a = new Float32Array(P * P * P).map(() => r()); return (x, y, z) => { const f = (v) => { const i = Math.floor(v), u = v - i; return [((i % P) + P) % P, (((i + 1) % P) + P) % P, u * u * (3 - 2 * u)]; }; const [x0, x1, u] = f(x), [y0, y1, v] = f(y), [z0, z1, w] = f(z), g = (i, j, k) => a[i + P * (j + P * k)]; return lerp(lerp(lerp(g(x0, y0, z0), g(x1, y0, z0), u), lerp(g(x0, y1, z0), g(x1, y1, z0), u), v), lerp(lerp(g(x0, y0, z1), g(x1, y0, z1), u), lerp(g(x0, y1, z1), g(x1, y1, z1), u), v), w); }; }; const o = [4, 8, 16].map(lat); let i = 0; for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[i++] = 255 * (o[0](x / 12, y / 12, z / 12) * 0.55 + o[1](x / 6, y / 6, z / 6) * 0.3 + o[2](x / 3, y / 3, z / 3) * 0.15); const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsq.frustumCulled = false; fsScene.add(fsq);
const pass = (m, rt) => { fsq.material = m; R.setRenderTarget(rt); R.render(fsScene, fsCam); };
const FV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mk = (uni, frag, o = {}) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: FV, fragmentShader: 'varying vec2 vUv;' + frag, depthTest: false, depthWrite: false, ...o });
const compM = mk({ tC: { value: rtS.texture }, tD: { value: rtS.depthTexture }, tN: { value: n3 }, uIP: { value: new THREE.Matrix4() }, uIV: { value: new THREE.Matrix4() }, uCP: { value: new THREE.Vector3() }, uWt: { value: 1 }, uJ: { value: 0 }, uFoc: { value: 5 }, uCoc: { value: 0 }, uAsp: { value: new THREE.Vector2(H / W, 1) }, uFl: { value: 1 }, uTau: { value: 0 }, uBoom: { value: 0 }, uMineI: { value: 0 }, uSpk: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector3(D2[0], 0, D2[1]) }, uTm: { value: 0 }, uBeamC: { value: new THREE.Vector3() }, uShock: { value: new THREE.Vector4() }, tSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uBeam: { value: new THREE.Vector4() }, uKeyD: { value: new THREE.Vector3() }, uShaft: { value: 0 } }, `
  uniform sampler2D tC,tD;uniform highp sampler2DShadow tSh;uniform mat4 uShM;uniform vec4 uBeam;uniform vec3 uKeyD;uniform float uShaft;uniform highp sampler3D tN;uniform mat4 uIP,uIV;uniform vec3 uCP,uB;uniform float uWt,uJ,uFoc,uCoc,uTau,uBoom,uMineI,uFl,uTm;uniform vec3 uBeamC;uniform vec2 uAsp;uniform vec4 uSpk,uShock;
  float ins(vec3 ro,vec3 rd,float tm,vec3 L){vec3 q=ro-L;float b=dot(rd,q);float s=1./sqrt(max(dot(q,q)-b*b,.0025));return s*(atan((tm+b)*s)-atan(b*s));}
  float h21(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float dens(vec3 p,out float heat){ vec3 q=p-uB; float R=.38+.98*(1.-exp(-uTau*7.)); vec3 fl=vec3(0.,-uTau*.9,0.);
    vec3 wp=vec3(texture(tN,q*.55+fl+.13).r,texture(tN,q*.55+fl+.47).r,texture(tN,q*.55+fl+.81).r)-.5; vec3 k=q+wp*R*.95;
    vec3 e=k; e.y=(k.y-.42*R)/.95; float d=length(e); float th=length(vec2(length(q.xz)-R*1.25,(q.y-.10)*2.6));
    float n=texture(tN,k*.62+fl).r*.52+texture(tN,k*1.5+fl*1.3).r*.28+texture(tN,k*3.4).r*.14+texture(tN,k*7.1).r*.08; n=(n-.5)*1.9+.5;
    float sh=(R*(.42+.86*n)-d)/R; float ring=(.34*n+.04-th)/R; heat=clamp(sh*1.55+.10-uTau*.55+(n-.5)*.55+(1.-d/R)*.22,0.,1.);
    float body=clamp(sh*4.2,0.,1.),low=clamp(ring*3.,0.,1.)*.40; heat=mix(.30*n,heat,step(low,body)); return max(body,low)*smoothstep(-.12,.02,p.y); }
  void main(){
    vec2 uv=vUv; vec4 nd=vec4(uv*2.-1.,.5,1.); vec4 vp=uIP*nd; vec3 rd=normalize((uIV*vec4(normalize(vp.xyz/vp.w),0.)).xyz);
    if(uShock.w>0.){vec3 oc=uB+vec3(0.,.2,0.)-uCP;float tc=dot(oc,rd);float b=sqrt(max(dot(oc,oc)-tc*tc,0.));float x=(b-uShock.x)/uShock.y;float k=exp(-x*x)*uShock.w;vec3 c2=oc;vec4 pj=inverse(uIP)*inverse(uIV)*vec4(uB+vec3(0.,.2,0.),1.);vec2 cu=pj.xy/pj.w*.5+.5;uv+=normalize(uv-cu)*k*x*-1.*step(0.,tc);}
    float z=texture2D(tD,uv).r; vec4 v=uIP*vec4(vUv*2.-1.,z*2.-1.,1.); float dist=length(v.xyz/v.w); float vz=-(v.z/v.w);
    float coc=clamp(uCoc*abs(1./uFoc-1./max(vz,.05)),0.,.05);
    vec3 c=vec3(0.);float a0=uJ*6.283;
    for(int i=0;i<5;i++){float a=a0+float(i)*2.399;float r=sqrt((float(i)+.5)/5.)*coc*.30;c+=min(texture2D(tC,uv+vec2(cos(a)*r*uAsp.x,sin(a)*r)).rgb,vec3(4.5));}
    c/=5.;
    float tm=min(dist,30.);
    // hava: mesafeyle hafif pus + noktasal ışıkların havadaki parıltısı
    float fog=1.-exp(-tm*.008); c=mix(c,vec3(.010,.016,.028),fog);
    c+=vec3(1.,.05,.02)*uMineI*.007*ins(uCP,rd,tm,uB+vec3(0.,.03,0.));
    if(uSpk.w>0.)c+=vec3(1.,.42,.12)*uSpk.w*.013*ins(uCP,rd,tm,uSpk.xyz);
    // sahne ışığının huzmesi: gölge haritası okunur, taşlar huzmeyi keser
    if(uBeam.w>0.){const int BS=9;float t1=min(tm,17.),dt=t1/float(BS),t=dt*fract(h21(gl_FragCoord.xy+.5)+uJ),a=0.;
      for(int i=0;i<BS;i++){vec3 p=uCP+rd*t;if(p.y>0.){vec3 q=p-vec3(uBeam.x,0.,uBeam.y);vec3 ax=q-uKeyD*dot(q,uKeyD);float r=length(ax)/(uBeam.z*(1.-.028*dot(q,uKeyD)));float m=exp(-pow(r,5.));
        if(m>.01){vec4 sc=uShM*vec4(p,1.);vec3 s3=sc.xyz/sc.w;float lit=(any(lessThan(s3,vec3(0.)))||any(greaterThan(s3,vec3(1.))))?1.:texture(tSh,s3);a+=m*lit*(.62+.76*texture(tN,p*.16+vec3(0.,uTm*.012,uTm*.02)).r)*exp(-p.y*.07);}}t+=dt;}
      float g=dot(rd,uKeyD);c+=uBeamC*uBeam.w*a*dt*(.75+.9*pow(max(g,0.),3.));}
    // mayından yükselen kırmızı ışık: dikey, yumuşak sütun
    if(uShaft>0.){vec2 o=uCP.xz-uB.xz,d2=rd.xz;float hl=max(dot(d2,d2),1e-4);float th=clamp(-dot(o,d2)/hl,0.,tm);float dm=length(o+d2*th),y=max(uCP.y+rd.y*th,0.);c+=vec3(1.,.045,.015)*uShaft*exp(-dm*dm/.11)*exp(-y*1.7)*.75;}
    if(uBoom>0.){
      c+=vec3(1.,.42,.13)*(.055+.6*uFl*exp(-uTau*16.))*ins(uCP,rd,tm,uB+vec3(0.,.45,0.));
      vec3 ce=uB+vec3(0.,.55,0.);float Rb=2.35;vec3 oc=uCP-ce;float b=dot(oc,rd),h=b*b-dot(oc,oc)+Rb*Rb;
      if(h>0.){h=sqrt(h);float t0=max(-b-h,0.),t1=min(-b+h,tm);if(t1>t0){const int ST=20;float dt=(t1-t0)/float(ST);float t=t0+dt*fract(h21(gl_FragCoord.xy)+uJ);vec3 acc=vec3(0.);float tr=1.;
        for(int i=0;i<ST;i++){vec3 p=uCP+rd*t;float ht;float d=dens(p,ht);if(d>0.){float al=1.-exp(-d*dt*6.);
          vec3 fire=mix(vec3(.020,.015,.013),vec3(1.1,.11,.012),smoothstep(.24,.50,ht));fire=mix(fire,vec3(3.4,.78,.07),smoothstep(.46,.68,ht));fire=mix(fire,vec3(6.5,3.0,.70),smoothstep(.66,.90,ht));fire=mix(fire,vec3(7.8,5.3,2.5),smoothstep(.92,1.,ht));
          fire+=vec3(.12,.05,.02)*exp(-length(p-uB)*1.2);
          acc+=tr*al*fire;tr*=1.-al;if(tr<.02)break;}t+=dt;}
        c=c*tr+acc;}}
      c+=vec3(1.,.75,.5)*1.7*uFl*exp(-uTau*38.);
    }
    gl_FragColor=vec4(c*uWt,uWt);}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true });
const downM = mk({ t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } }, `uniform sampler2D t;uniform vec2 px;uniform float first;vec3 s(float x,float y){vec3 c=texture2D(t,vUv+px*vec2(x,y)).rgb;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=max(l-.85,0.)/max(l,1e-4);c=min(c,vec3(12.));}return c;}
  void main(){gl_FragColor=vec4(s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625,1.);}`);
const upM = mk({ t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture2D(b,vUv+px*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(t,vUv).rgb+c*.92,1.);}`);
const finM = mk({ tA: { value: rtA.texture }, tB: { value: null }, tS: { value: null }, uStr: { value: 0 }, uCA: { value: 0 }, uSeed: { value: 0 }, uExp: { value: 1 }, uV: { value: 0 }, uFlash: { value: 0 }, uRew: { value: 0 } }, `uniform sampler2D tA,tB,tS;uniform float uStr;uniform float uCA,uSeed,uExp,uV,uFlash,uRew;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453);}
  vec3 smp(vec2 u){return texture2D(tA,u).rgb+texture2D(tB,u).rgb*.055;}
  void main(){vec2 u=vUv,d=u-.5; if(uRew>0.){u.x+=uRew*.012*sin(u.y*24.+uSeed)*step(.86,h(vec2(floor(u.y*60.),1.)));}
   vec2 o=d*dot(d,d)*(.002+uCA); vec3 c=vec3(smp(u+o).r,smp(u).g,smp(u-o).b);
   {vec3 st=vec3(0.);float tw=0.;for(int i=-14;i<=14;i++){float w=exp(-abs(float(i))*.20);st+=texture2D(tS,u+vec2(float(i)*.034,0.)).rgb*w;tw+=w;}c+=st/tw*vec3(.55,.75,1.25)*uStr;}
   c*=uExp; c*=1.-.62*smoothstep(.25,.95,length(d*vec2(.95,.82))*1.35); c=aces(c); c=pow(c,vec3(1./2.2));
   float l=dot(c,vec3(.3,.59,.11)); c+=mix(vec3(-.006,.004,.012),vec3(.012,.004,-.010),l)*1.2; c=mix(vec3(l),c,1.08);
   c=mix(c,vec3(1.,.95,.88),uFlash); c+=(h(gl_FragCoord.xy)-.5)*.028; gl_FragColor=vec4(c,1.);}`);

const jit = []; for (let i = 0; i < 64; i++) jit.push([1, 2, 3, 4, 5, 6, 7, 8].map((_, k) => halton(i + 1, [2, 3, 5, 7, 11, 13, 17, 19][k])));
const mirror = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.002), biasM = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
function setCam(c, C, lx, ly, jx, jy, mir) {
  const p = new THREE.Vector3(...C.pos), tg = new THREE.Vector3(...C.tgt), f = tg.clone().sub(p), fd = f.length(); f.normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, f);
  const cr = Math.cos(C.roll), sr = Math.sin(C.roll), r2 = r.clone().multiplyScalar(cr).addScaledVector(up, sr), u2 = up.clone().multiplyScalar(cr).addScaledVector(r, -sr);
  p.addScaledVector(r2, lx * C.ap).addScaledVector(u2, ly * C.ap);
  if (mir) { p.y *= -1; tg.y *= -1; u2.y *= -1; }
  c.position.copy(p); c.up.copy(u2); if (mir) c.up.negate(); c.lookAt(tg); c.fov = C.fov; c.aspect = W / H; c.updateProjectionMatrix();
  if (!mir) { c.projectionMatrix.elements[8] += jx * 2 / W; c.projectionMatrix.elements[9] += jy * 2 / H; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
  c.updateMatrixWorld(true); return fd;
}
export function render(t, ns = Math.round(clamp(NS * (0.6 + camSpeed(t) / 11), NS, NS * 2.4))) {
  R.setRenderTarget(rtA); R.setClearColor(0, 0); R.clear();
  let s;
  for (let k = 0; k < ns; k++) {
    const J = jit[k], tt = Math.max(0, t + ((k + 0.5) / ns - 0.5) * (t > T.boom + 0.2 && t < T.rewind0 ? 0.22 : 0.5) / FPS); s = apply(tt); const C = camera(tt);
    const a = J[2] * 6.283, rr = Math.sqrt((k + 0.5) / ns), a2 = k * 2.39996; const lx = Math.cos(a2) * rr, ly = Math.sin(a2) * rr;
    key.position.set(-5.5 + (J[3] - 0.5) * 2.6, 9.5, 6 + (J[4] - 0.5) * 2.6);
    const y = Math.sqrt(1 - 0.92 * J[5]), sr = Math.sqrt(1 - y * y), al = J[6] * 6.283; dome.position.set(Math.cos(al) * sr * 13, y * 13, Math.sin(al) * sr * 13); void a;
    // yansıma
    setCam(vcam, C, lx, ly, 0, 0, true); U.uRefOn.value = 0; tiles.visible = false; mine.visible = mine.userData.pit.visible = false; const gv = glass.visible; glass.visible = false; R.clippingPlanes = [mirror]; R.shadowMap.autoUpdate = true;
    sky.position.copy(vcam.position); R.setRenderTarget(rtR); R.render(scene, vcam); R.clippingPlanes = []; U.uRefM.value.copy(biasM).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
    U.uRefJ.value.set((J[0] - 0.5) * 0.014, (J[1] - 0.5) * 0.014); U.uRefOn.value = 1; tiles.visible = true; mine.visible = mine.userData.pit.visible = !s.boom; glass.visible = gv; R.shadowMap.autoUpdate = false;
    const fd = setCam(cam, C, lx, ly, J[0] - 0.5, J[1] - 0.5, false); sky.position.copy(cam.position);
    R.setRenderTarget(rtS); R.render(scene, cam);
    const u = compM.uniforms; u.uIP.value.copy(cam.projectionMatrixInverse); u.uIV.value.copy(cam.matrixWorld); u.uCP.value.copy(cam.position); u.uWt.value = 1 / ns; u.uJ.value = (k * 0.61803) % 1; u.uFoc.value = fd; u.uCoc.value = C.ap / Math.tan(C.fov * Math.PI / 360) * 0.5;
    u.uTau.value = s.tau; u.uFl.value = t > T.rewind0 ? 0.12 : 1; u.uBoom.value = s.boom ? 1 : 0; u.uMineI.value = s.mine; const sp = sparkL.position; u.uSpk.value.set(sp.x, sp.y, sp.z, fz.visible ? 1 : 0);
    { const P = U.uPool.value; u.tSh.value = key.shadow.map.depthTexture || key.shadow.map.texture; u.uShM.value.copy(key.shadow.matrix); u.uKeyD.value.copy(key.position).normalize(); u.uTm.value = tt; u.uBeam.value.set(P.x, P.y, P.z * 0.92, s.boom ? 0 : lerp(0.0052, 0.0048, s.vision)); u.uBeamC.value.set(lerp(1, 0.25, s.vision), lerp(0.80, 0.55, s.vision), lerp(0.55, 1.1, s.vision)); u.uShaft.value = s.boom ? 0 : 0.34 * s.mine; }
    const sk = s.tau; u.uShock.value.set(0.4 + sk * 9, 0.16 + sk * 0.4, 0, s.boom ? 0.075 * Math.exp(-sk * 5.5) : 0);
    R.autoClear = false; pass(compM, rtA); R.autoClear = true;
  }
  let src = rtA.texture, w = W, h = H;
  for (let i = 0; i < NB; i++) { downM.uniforms.t.value = src; downM.uniforms.px.value.set(1 / w, 1 / h); downM.uniforms.first.value = i ? 0 : 1; pass(downM, bd[i]); src = bd[i].texture; w = bd[i].width; h = bd[i].height; }
  let last = bd[NB - 1].texture; for (let i = NB - 2; i >= 0; i--) { upM.uniforms.t.value = bd[i].texture; upM.uniforms.b.value = last; upM.uniforms.px.value.set(1 / bd[i + 1].width, 1 / bd[i + 1].height); pass(upM, bu[i]); last = bu[i].texture; }
  const f = finM.uniforms; f.tB.value = last; f.tS.value = bd[2].texture; f.uStr.value = t > T.boom && t < T.rewind1 ? 0.05 : 0.30; const d = t - T.boom, inRew = t > T.rewind0 && t < T.rewind1; f.uCA.value = 0.003 + (d > 0 && !inRew && t < T.rewind0 ? 0.09 * Math.exp(-d * 3) + 0.012 : 0) + (inRew ? 0.07 * Math.sin(Math.PI * seg(T.rewind0, T.rewind1, t)) : 0); f.uSeed.value = (Math.floor(t * FPS) * 0.7139) % 6.2; f.uExp.value = parseFloat(q.get('ex') || '1.15'); f.uRew.value = inRew ? Math.sin(Math.PI * seg(T.rewind0, T.rewind1, t)) : 0;
  f.uFlash.value = d >= 0 && d < 0.4 ? 0.85 * Math.exp(-d * 16) : 0;
  pass(finM, null);
  octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = 'high'; octx.drawImage(R.domElement, 0, 0, OW, OH);
  const C = camera(t); setCam(cam, C, 0, 0, 0, 0, false);
  const project = (x, y, z) => { _v.set(x, y, z).project(cam); return [(_v.x * 0.5 + 0.5) * OW, (0.5 - _v.y * 0.5) * OH, _v.z < 1]; };
  if (!q.get('nohud')) drawHud(octx, t, s, project);
}
await loadHud();
window.renderFrame = (t, ns, type = 'image/jpeg') => { const a = performance.now(); render(t, ns); const u = out.toDataURL(type, 0.96).split(',')[1]; window.lastMs = performance.now() - a; return u; };
window.READY = true;
