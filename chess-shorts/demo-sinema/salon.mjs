// Turnuva salonu: üst katlar ve ışıklar (pişmiş doku) + tahtanın çevresinde karanlıkta oturan seyirciler (gerçek geometri).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './util.mjs';
// a: çevre açısı, el: yükseklik. Balkon korkulukları, sıcak lambalar, tepede sahne projektörleri.
export const HALL = `varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){float a=vUv.x*6.2831853,el=vUv.y*1.5708;
   vec3 c=vec3(.0030,.0045,.0085)+vec3(.020,.027,.044)*exp(-el*3.2);
   // kadife perde: yumuşak dikey kıvrımlar, alttan sıcak ışık
   float f=.5+.5*sin(a*61.+1.7*sin(a*9.)+.8*sin(a*23.));float up=0.;for(int i=0;i<12;i++){float ca=(float(i)+.5)*.5235988;float d=abs(mod(a-ca+3.14159,6.28318)-3.14159);up+=exp(-d*d/(.012+.05*el));}
   c+=mix(vec3(.004,.008,.020),vec3(.018,.026,.050),f*f)*exp(-el*1.2)*1.2+vec3(.105,.058,.024)*up*(.30+.70*f)*exp(-el*5.);
   // iki balkon: karanlık bant, altın çizgi, lambalar
   for(int b=0;b<2;b++){float y0=b==0?.105:.29,y1=y0+(b==0?.055:.050);float in1=smoothstep(y0-.004,y0+.004,el)*(1.-smoothstep(y1-.004,y1+.004,el));c=mix(c,vec3(.0045,.0050,.0075)+vec3(.012,.008,.004)*up,in1*.9);
     c+=vec3(.16,.095,.040)*exp(-pow((el-y1)/.0035,2.))*.55;
     float n=b==0?54.:42.;float u=a/6.2831853*n;float id=floor(u);vec2 q=vec2((fract(u)-.5)/n*6.2831853,el-(y0-.020));float r=length(q);float on=.55+.45*h(vec2(id,float(b)));
     c+=vec3(1.,.60,.27)*on*(smoothstep(.0085,.0060,r)*.85+.030*exp(-r*55.)+.010*exp(-r*14.));}
   // tepe: projektör kirişi
   {float n=20.;float u=a/6.2831853*n;float id=floor(u);vec2 q=vec2((fract(u)-.5)/n*6.2831853*cos(.60),el-.60);float r=length(q);float k=step(.35,h(vec2(id,9.)));vec3 lc=mix(vec3(1.,.78,.52),vec3(.50,.72,1.),step(.62,h(vec2(id,4.))));
     c+=lc*k*(smoothstep(.026,.020,r)*1.5+.10*exp(-r*16.));}
   gl_FragColor=vec4(c,1.);}`;

const R0 = 8.7, ROWS = 11, STEP = 0.98, RISE = 0.33, FLOOR = -0.82;
export function audience() {
  const U = { uTime: { value: 0 }, uWarm: { value: 1 }, uCool: { value: 0 }, uFire: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: `attribute vec4 aI;varying vec3 vN;varying vec3 vW;varying float vK;varying float vS;uniform float uTime;
    void main(){vec4 w=vec4(position,1.);vec3 n=normal;vS=0.;
    #ifdef USE_INSTANCING
      w.xyz+=vec3(.012*sin(uTime*(.6+aI.x)+aI.y*40.),0.,.010*sin(uTime*(.5+aI.y)+aI.x*30.))*smoothstep(.2,.7,position.y);w=instanceMatrix*w;n=mat3(instanceMatrix)*n;vS=1.;vK=aI.z;
    #else
      vK=0.;
    #endif
    vN=normalize(n);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vN;varying vec3 vW;varying float vK;varying float vS;uniform float uWarm,uCool,uFire;
    void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(0.,1.6,0.)-vW);float d=length(vW.xz);float at=1./(1.+pow(max(d-7.6,0.)/2.3,2.));
     float wrap=pow(clamp(dot(n,l)*.62+.38,0.,1.),1.8);float rim=pow(1.-clamp(dot(n,v),0.,1.),2.6)*smoothstep(-.2,.8,n.y);
     vec3 cloth=mix(vec3(.05,.055,.07),mix(vec3(.105,.078,.066),vec3(.066,.074,.096),fract(vK*7.3)),vS)*(.55+.6*fract(vK*13.7));
     vec3 key=mix(vec3(1.,.72,.44)*uWarm,vec3(.25,.55,1.1),uCool*.75)+vec3(3.2,1.25,.35)*uFire;
     vec3 c=cloth*key*wrap*at*.50+mix(vec3(.10,.15,.27),vec3(.42,.26,.13),.35*uWarm)*rim*(.25+.7*at)*.62+vec3(.0025,.0035,.0065);
     c=mix(c,vec3(.010,.014,.024),1.-exp(-max(d-9.,0.)*.055));gl_FragColor=vec4(c,1.);}` });
  // basamaklar
  const P = [new THREE.Vector2(R0 - 0.55, FLOOR - 0.01)]; for (let i = 0; i < ROWS; i++) { const r = R0 - 0.5 + i * STEP, y = FLOOR + i * RISE; P.push(new THREE.Vector2(r, y), new THREE.Vector2(r + STEP - 0.001, y)); }
  const group = new THREE.Group(); group.add(new THREE.Mesh(new THREE.LatheGeometry(P, 96).toNonIndexed(), m)); group.children[0].geometry.computeVertexNormals();
  // seyirci: baş, omuz, koltuk sırtı tek parça
  const head = new THREE.SphereGeometry(0.125, 14, 10); head.scale(0.9, 1.12, 1); head.translate(0, 0.93, 0); const neck = new THREE.CylinderGeometry(0.05, 0.07, 0.16, 8); neck.translate(0, 0.78, 0);
  const body = new THREE.SphereGeometry(0.27, 16, 10); body.scale(1.12, 1.22, 0.66); body.translate(0, 0.40, 0); const seat = new THREE.BoxGeometry(0.62, 0.62, 0.08); seat.translate(0, 0.22, -0.24);
  const person = mergeGeometries([head, neck, body, seat]), r = rng(31), L = [];
  for (let i = 0; i < ROWS; i++) { const rad = R0 + 0.1 + i * STEP, n = Math.floor(6.283 * rad / 0.78); for (let k = 0; k < n; k++) { if (r() < 0.10) continue; const a = (k + (i % 2) * 0.5 + (r() - 0.5) * 0.12) / n * 6.283; L.push([Math.cos(a) * rad, FLOOR + i * RISE, Math.sin(a) * rad, a, 0.92 + r() * 0.16, (r() - 0.5) * 0.5]); } }
  const g = person, mesh = new THREE.InstancedMesh(g, m, L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), A = new Float32Array(L.length * 4);
  L.forEach((p, i) => { Q.setFromAxisAngle(Y, -p[3] - Math.PI / 2 + p[5]); M.compose(new THREE.Vector3(p[0], p[1], p[2]), Q, new THREE.Vector3(p[4], p[4], p[4])); mesh.setMatrixAt(i, M); A.set([r(), r(), r(), r()], i * 4); });
  g.setAttribute('aI', new THREE.InstancedBufferAttribute(A, 4)); mesh.frustumCulled = false; group.add(mesh); return { group, U };
}
