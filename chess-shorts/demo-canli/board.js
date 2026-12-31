// Canlı Tahta: 64 ayrı taş blok. Işık blokların içinden gelir, damarlardan sızar; aralardaki yarıklardan alttaki ışık görünür.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeCanvas } from '../renderer3d/util.js';

export const NOISE = `
  float h21(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }`;
export const IMPACTS = 5;
export const U = { // bütün gölgelendiricilerin paylaştığı durum
  uField: { value: null }, uRef: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uJit: { value: new THREE.Vector2() }, uTime: { value: 0 },
  uImp: { value: Array.from({ length: IMPACTS }, () => new THREE.Vector4(0, 0, 99, 0)) }, uImpC: { value: Array.from({ length: IMPACTS }, () => new THREE.Vector3()) },
};
const fieldData = new Uint16Array(8 * 8 * 4);
const field = new THREE.DataTexture(fieldData, 8, 8, THREE.RGBAFormat, THREE.HalfFloatType);
field.magFilter = field.minFilter = THREE.LinearFilter; field.needsUpdate = true; U.uField.value = field;

export function buildBoard(scene) {
  const geo = new RoundedBoxGeometry(0.958, 0.36, 0.958, 4, 0.035); geo.translate(0, -0.18, 0);
  const attr = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(64 * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const aC = attr(4), aR = attr(4), aF = attr(3);
  geo.setAttribute('aC', aC); geo.setAttribute('aR', aR); geo.setAttribute('aF', aF);
  const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 0.45 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC,aR; attribute vec3 aF; varying vec4 vC,vR; varying vec3 vF,vL,vW,vNo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC; vR=aR; vF=aF; vL=position; vNo=normal; vW=(modelMatrix*instanceMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vC,vR; varying vec3 vF,vL,vW,vNo; uniform sampler2D uField,uRef; uniform vec2 uRes,uJit; ${NOISE}
      float veins; float cloud;`)
      .replace('#include <color_fragment>', `
      vec2 sd = vF.z*vec2(17.3,9.1) + vL.xz*2.1 + vL.y*1.7;
      vec2 warp = vec2(fbm(sd*1.3), fbm(sd*1.3+7.7));
      cloud = fbm(sd*1.1 + warp*1.6);
      veins = pow(1.0 - abs(2.0*fbm(sd*1.05 + warp*2.3 + 3.0) - 1.0), 9.0);
      vec3 ivory = mix(vec3(0.70,0.60,0.44), vec3(0.93,0.86,0.72), cloud) - veins*vec3(0.16,0.21,0.25);
      vec3 jade = mix(vec3(0.030,0.080,0.062), vec3(0.085,0.185,0.140), cloud) + veins*vec3(0.12,0.17,0.12);
      diffuseColor.rgb = vF.y > 0.5 ? jade : ivory;`)
      .replace('#include <opaque_fragment>', `{
      float top = smoothstep(0.5, 0.9, vNo.y);
      vec2 p = vL.xz; float e = max(abs(p.x), abs(p.y)); float frame = smoothstep(0.30, 0.475, e);
      float r = length(p) + (cloud - 0.5)*0.34; float R = vR.w;
      float fill = 1.0 - smoothstep(R - 0.16, R, r); float front = exp(-pow((r - R)/0.045, 2.0)) * (1.0 - smoothstep(0.55, 0.95, R));
      if (vF.x > 0.5) { fill = smoothstep(0.80, 1.0, e/0.479*0.98 + 0.02) ; front = 0.0; }
      float dark = vF.y > 0.5 ? 1.0 : 0.80;
      float body = 0.20 + 0.42*cloud + 1.5*veins + 0.95*frame*frame;
      vec3 em = vC.rgb*vC.a*(fill*body*dark + front*2.2);
      em += vR.rgb*(0.10 + 1.7*frame*frame*frame + 0.7*veins);
      em = mix(vC.rgb*vC.a*0.9 + vR.rgb*0.8, em, top);
      vec3 G = texture2D(uField, (vW.xz + 4.0)/8.0).rgb; // komşu karelerden sızan ışık
      em += G*(vF.y > 0.5 ? 0.05 : 0.10)*diffuseColor.rgb*2.0;
      float lit = top*clamp(vC.a*1.5, 0.0, 1.0)*max(fill, vF.x > 0.5 ? 0.0 : front) ; outgoingLight *= 1.0 - (vF.y > 0.5 ? 0.45 : 0.80)*lit; // yanan taşın kendi rengi geri çekilir, ışığın rengi doygun kalır
      outgoingLight += em;
      vec2 suv = gl_FragCoord.xy/uRes; suv.x = 1.0 - suv.x; vec4 rf = texture2D(uRef, suv + uJit + vec2(0.0, vW.y*0.03));
      float fr = 0.10 + 0.55*pow(1.0 - clamp(normalize(cameraPosition - vW).y, 0.0, 1.0), 2.5);
      outgoingLight = mix(outgoingLight, rf.a > 0.01 ? rf.rgb/max(rf.a,0.01) : vec3(0.0), rf.a*fr*top);
      } #include <opaque_fragment>`.replace('} #include', '}\n#include'));
  };
  const mesh = new THREE.InstancedMesh(geo, mat, 64); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);

  // yarıkların dibi: altın ızgara; çarpışma halkası geçerken parlar
  const under = new THREE.Mesh(new THREE.PlaneGeometry(8.06, 8.06).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.0); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform sampler2D uField; uniform vec4 uImp[${IMPACTS}]; uniform vec3 uImpC[${IMPACTS}]; varying vec3 w;
      void main(){ vec3 c=vec3(0.10,0.055,0.014); c+=texture2D(uField,(w.xz+4.0)/8.0).rgb*1.6;
        for(int i=0;i<${IMPACTS};i++){ float d=distance(w.xz,uImp[i].xy),u=uImp[i].z-d/8.5; c+=uImpC[i]*uImp[i].w*26.0*exp(-pow(u/0.09,2.0))*exp(-d*0.22); }
        gl_FragColor=vec4(c,1.0); }` }));
  under.position.y = -0.2; scene.add(under);

  // çerçeve: siyah lake, altın fitil, kabartma harfler
  const lac = new THREE.MeshPhysicalMaterial({ color: '#0a0a0c', roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.0 });
  const gold = new THREE.MeshStandardMaterial({ color: '#e2ab4c', metalness: 1, roughness: 0.24, envMapIntensity: 1.6, emissive: '#5a3508', emissiveIntensity: 0.35 });
  const IN = 4.05, FW = 0.6, OUT = IN + FW;
  const add = (g, m, x, y, z) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; scene.add(q); return q; };
  add(new RoundedBoxGeometry(2 * OUT, 0.34, 2 * OUT, 4, 0.05), lac, 0, -0.46, 0);
  [-1, 1].forEach((k) => {
    add(new RoundedBoxGeometry(2 * OUT, 0.46, FW, 5, 0.06), lac, 0, -0.19, k * (IN + FW / 2)); add(new RoundedBoxGeometry(FW, 0.46, 2 * OUT, 5, 0.06), lac, k * (IN + FW / 2), -0.19, 0);
    add(new THREE.BoxGeometry(2 * IN + 0.16, 0.03, 0.035), gold, 0, 0.04, k * (IN + 0.075)); add(new THREE.BoxGeometry(0.035, 0.03, 2 * IN + 0.16), gold, k * (IN + 0.075), 0.04, 0);
  });
  const letter = (s, x, z) => { const c = makeCanvas(128, 128), g = c.getContext('2d'); g.font = '700 84px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 64, 70); const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
    const q = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d9a650', metalness: 0.6, roughness: 0.35, alphaMap: t, transparent: true, depthWrite: false, emissive: '#6b4310', emissiveIntensity: 0.5 })); q.position.set(x, 0.0415, z); scene.add(q); };
  for (let i = 0; i < 8; i++) { letter('ABCDEFGH'[i], i - 3.5, IN + 0.36); letter(String(8 - i), -(IN + 0.36), i - 3.5); }

  // siyah su: lambalar yansır, her hamle halka halka yayılır
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.0); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform sampler2D uField; uniform float uTime; uniform vec4 uImp[${IMPACTS}]; uniform vec3 uImpC[${IMPACTS}]; varying vec3 w; ${NOISE}
      vec3 lamps(vec3 r){ float az=atan(r.x,-r.z), el=asin(clamp(r.y,-1.0,1.0)); vec3 c=vec3(0.006,0.009,0.016)*(1.0+3.0*exp(-pow((el-0.35)/0.4,2.0)));
        for(int i=-9;i<=9;i++){ float a=float(i)*0.31+0.1; float k=0.5+0.5*h21(vec2(float(i),3.0)); vec2 d=vec2(az-a,(el-0.30-0.12*h21(vec2(float(i),9.0))))/vec2(0.028,0.075); c+=vec3(1.0,0.62,0.28)*1.1*k*exp(-dot(d,d)); }
        return c; }
      void main(){ vec2 p=w.xz; float ph=uTime*0.418879*2.0; vec2 g=vec2(0.0);
        g+=0.020*vec2(cos(p.x*1.9+p.y*0.7+ph),cos(p.y*2.3-p.x*0.6+ph*2.0))+0.010*vec2(sin(p.x*4.7-p.y*2.1+ph*3.0),sin(p.y*5.3+p.x*1.7-ph*2.0));
        vec3 glow=vec3(0.0);
        for(int i=0;i<${IMPACTS};i++){ vec2 q=p-uImp[i].xy; float d=length(q)+0.001,u=uImp[i].z-d/6.5; if(u>0.0){ float a=uImp[i].w*exp(-u*1.7)*exp(-d*0.05); g+=q/d*a*0.8*cos(u*15.0); glow+=uImpC[i]*a*0.55*exp(-pow((u-0.06)/0.09,2.0)); } }
        vec3 n=normalize(vec3(-g.x,1.0,-g.y)),v=normalize(cameraPosition-w),r=reflect(-v,n); float f=0.05+0.95*pow(1.0-max(dot(n,v),0.0),4.0);
        vec2 b=clamp(p,-4.4,4.4); float d=distance(p,b); vec3 G=texture2D(uField,(clamp(p,-3.5,3.5)+4.0)/8.0).rgb;
        vec3 c=lamps(r)*min(1.0,f*3.4)+G*0.32*exp(-d*0.75)*(0.7+6.0*abs(g.x+g.y))+glow+vec3(0.10,0.055,0.02)*exp(-d*0.8)*0.35;
        c*=smoothstep(-0.2,1.0,d); gl_FragColor=vec4(c,1.0); }` }));
  water.position.y = -0.95; scene.add(water);

  const M = new THREE.Matrix4();
  return function update(list) {
    list.forEach((q, i) => {
      M.makeTranslation(q.x, q.y, q.z); mesh.setMatrixAt(i, M);
      aC.setXYZW(i, ...q.c, q.k); const rm = Math.min(1.4, q.rim); aR.setXYZW(i, ...q.rc.map((v) => v * rm), q.r); aF.setXYZ(i, q.frame, (Math.round(q.x + 3.5) + Math.round(q.z + 3.5)) % 2, i * 0.37 + 1);
      const gk = Math.min(1.15, q.k) * (q.frame ? 0.4 : Math.min(1, q.r)) + 0; for (let j = 0; j < 3; j++) fieldData[i * 4 + j] = THREE.DataUtils.toHalfFloat(q.c[j] * gk + q.rc[j] * rm * 0.5); fieldData[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1);
    });
    mesh.instanceMatrix.needsUpdate = aC.needsUpdate = aR.needsUpdate = aF.needsUpdate = field.needsUpdate = true;
  };
}
