// Çevre: karlı Kafkas dağları ve bulut denizi (pişmiş gök dokusu), yüzen adacıklar, pofuduk bulutlar.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../demo-sinema/util.mjs';
export function bakeSky(R, sunDay, sunDusk) {
  const make = (sun, dusk) => {
    const rt = new THREE.WebGLRenderTarget(4096, 2048, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { uSun: { value: sun }, uD: { value: dusk } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 vUv;uniform vec3 uSun;uniform float uD;
     float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
     float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
     float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
     float rd(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*(1.-abs(vn(p)*2.-1.));p=p*2.07+3.3;a*=.5;}return s;}
     void main(){float a=(vUv.x-.5)*6.2831853,el=(vUv.y-.5)*3.1415927;vec3 d=vec3(cos(el)*cos(a),sin(el),cos(el)*sin(a));float sd=max(dot(d,uSun),0.);
      vec3 zen=mix(vec3(.060,.250,.780),vec3(.085,.075,.300),uD),mid=mix(vec3(.260,.580,.980),vec3(.640,.220,.330),uD),hor=mix(vec3(.560,.800,1.02),vec3(1.300,.560,.210),uD);
      float e=max(el,0.);vec3 c=mix(hor,mid,smoothstep(0.,.32,e));c=mix(c,zen,smoothstep(.25,1.15,e));c+=mix(vec3(1.,.9,.7),vec3(1.5,.62,.18),uD)*(.30*pow(sd,6.)+.9*pow(sd,90.));c+=mix(vec3(6.,5.6,4.6),vec3(8.,4.2,1.4),uD)*smoothstep(.9988,.9993,sd);
      // ince bulutlar
      if(el>.02){vec3 q=vec3(d.x,d.z,0.)/(d.y+.16);float n=fb(q*1.25+vec3(3.,1.,0.)),n2=fb(q*1.25+vec3(3.,1.,0.)+vec3(uSun.x,uSun.z,0.)*.16);float k=smoothstep(.50,.72,n)*smoothstep(.02,.22,el);vec3 cl=mix(mix(vec3(.62,.74,.90),vec3(.52,.23,.36),uD),mix(vec3(1.5),vec3(1.9,.88,.46),uD),clamp(.5+(n-n2)*5.,0.,1.));c=mix(c,cl,k*.85);}
      // dağlar: iki sıra, karlı tepeler; ışık güneş yönünden
      for(int L=0;L<2;L++){float f=float(L);vec3 q=vec3(cos(a),sin(a),f*5.)*(L==0?2.7:1.9);
        #define HGT(qq) (L==0?.03+.36*pow(rd(qq)*.62+.42*vn(qq*.7+4.),1.7):-.04+.36*pow(rd(qq)*.62+.42*vn(qq*.7+4.),1.6))
        float H=HGT(q);float w=smoothstep(H+.0014,H-.0014,el);float dh=max(H-el,0.);
        // yamaç: sırt çizgisinden aşağı inen oluklar
        vec3 qs=q+vec3(-sin(a),cos(a),0.)*(rd(q*3.1+el*3.)-.5)*.10;qs.xy+=vec2(-sin(a),cos(a))*dh*.55*sin(q.x*7.+q.y*5.+f);float ta=rd(vec3(qs.xy*5.2,dh*15.+f)),tb=rd(vec3(qs.xy*5.2+vec2(-sin(a),cos(a))*.11,dh*15.+.16+f));
        float lit=smoothstep(-.16,.16,(ta-tb)+(HGT(q+vec3(-sin(a),cos(a),0.)*.05)-H)*1.6*sign(uSun.x*-sin(a)+uSun.z*cos(a)));
        float sn=smoothstep(.02,.06,.105-dh*.75+(ta-.6)*.40);
        vec3 rock=mix(mix(vec3(.075,.145,.300),vec3(.110,.055,.165),uD),mix(vec3(.220,.290,.400),vec3(.480,.185,.190),uD),lit),snow=mix(mix(vec3(.190,.350,.680),vec3(.300,.150,.330),uD),mix(vec3(.92,.94,.98),vec3(1.70,.78,.44),uD),lit);
        vec3 m=mix(rock,snow,sn);m=mix(m,hor,(L==0?.40:.06)+.40*smoothstep(.10,.0,el));c=mix(c,m,w);}
      // bulut denizi: beyaz kümeler, aralarda derin mavi
      {float y=.018+.040*fb(vec3(cos(a),sin(a),1.)*6.);float k=smoothstep(y+.010,y-.022,el);vec3 g=d/max(-d.y+.09,.09);vec3 p=vec3(g.xz*1.05,2.+d.y*7.);float n=fb(p),n2=fb(p+vec3(uSun.x,uSun.z,0.)*.13);float l=clamp(.52+(n-n2)*5.2,0.,1.);
       vec3 cl=mix(mix(vec3(.34,.52,.82),vec3(.34,.15,.33),uD),mix(vec3(1.22,1.21,1.18),vec3(1.60,.74,.42),uD),l);vec3 deep=mix(vec3(.050,.215,.560),vec3(.180,.070,.250),uD);
       float cov=mix(1.,smoothstep(.40,.56,n),smoothstep(-.10,-.32,el));cl=mix(deep,cl,cov);cl=mix(cl,hor,exp(-max(-el,0.)*7.)*.45);c=mix(c,cl,k);}
      gl_FragColor=vec4(c,1.);}` });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); R.setRenderTarget(rt); R.render(sc, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); R.setRenderTarget(null); return rt.texture;
  };
  return { day: make(sunDay, 0), dusk: make(sunDusk, 1) };
}
const paint = (g, f) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); n.computeVertexNormals(); const p = n.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 3) { const k = f((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, i); for (let j = 0; j < 3; j++) c.set(k, (i + j) * 3); } n.setAttribute('color', new THREE.BufferAttribute(c, 3)); return n; };
function palm(r, h) {
  const parts = [], bend = 0.35 + r() * 0.4; let top = [0, 0]; for (let i = 0; i < 7; i++) { const k = i / 7, g = new THREE.CylinderGeometry(0.095 - k * 0.03, 0.125 - k * 0.03, h / 7 * 1.08, 8); g.rotateZ(-bend * k * 0.9); g.translate(bend * k * k * h * 0.5, h * (k + 0.07), 0); parts.push(paint(g, () => (i % 2 ? [0.36, 0.20, 0.10] : [0.44, 0.26, 0.13]))); top = [bend * h * 0.5, h]; }
  for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(1.0, 0.42, 7, 2), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const u = p.getX(j) + 0.5, v = p.getY(j); p.setXYZ(j, u * 0.95, 0.24 * u - 0.75 * u * u - Math.abs(v) * 0.5, v * Math.sin(Math.PI * (0.1 + 0.88 * u)) * 1.1); } g.rotateY(i / 9 * 6.283 + r()); g.translate(top[0], top[1], 0); const k = r(); parts.push(paint(g, () => [0.05 + 0.05 * k, 0.24 + 0.10 * k, 0.05])); } return mergeGeometries(parts);
}
function pine(r, h) { const parts = [paint(new THREE.CylinderGeometry(0.05, 0.07, h * 0.4, 7).translate(0, h * 0.2, 0), () => [0.33, 0.19, 0.10])]; for (let i = 0; i < 3; i++) parts.push(paint(new THREE.ConeGeometry(0.36 - i * 0.085, h * 0.42, 9).translate(0, h * (0.42 + i * 0.23), 0), () => [0.035 + 0.02 * i, 0.17 + 0.05 * i, 0.075])); void r; return mergeGeometries(parts); }
function island(r, R0) {
  const g = new THREE.CylinderGeometry(R0, R0 * 0.24, R0 * 1.5, 26, 12), p = g.attributes.position, sx = r() * 9; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / (R0 * 1.5) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), k = (0.62 + 0.38 * Math.max(0, y)) * (1 + 0.15 * Math.sin(a * 3 + sx) + (1 - y) * (0.34 * Math.sin(a * 4 + y * 11 + sx) + 0.26 * Math.sin(a * 9 - y * 17)) + 0.10 * Math.sin(y * 21 + a * 2)); if (y < 0.999 || Math.hypot(p.getX(i), p.getZ(i)) > R0 * 0.9) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } g.translate(0, -R0 * 0.75, 0);
  const parts = [paint(g, (x, y, z, i) => { const n = 0.85 + 0.3 * ((i * 37 % 100) / 100); return y > -0.10 * R0 ? [0.10 * n, 0.29 * n, 0.05 * n] : y > -0.55 * R0 ? [0.34 * n, 0.18 * n, 0.085 * n] : [0.27 * n, 0.21 * n, 0.19 * n]; })]; const n = 2 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r(), q = R0 * (0.25 + 0.3 * r()), t = r() < 0.6 ? palm(r, R0 * (0.9 + r() * 0.5)) : pine(r, R0 * (0.9 + r() * 0.4)); t.rotateY(r() * 6.28); t.translate(Math.cos(a) * q, -0.02, Math.sin(a) * q); parts.push(t); } return mergeGeometries(parts);
}
export function islets() {
  const r = rng(42), group = new THREE.Group(), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: 2, flatShading: true, envMapIntensity: 0.5 }), L = [];
  for (const [x, y, z, R0] of [[8.6, 0.0, -9.8, 1.4], [-9.4, 0.6, -12.5, 1.6], [3.4, 0.6, -17.5, 1.8], [-3.6, -0.6, -14.0, 1.1], [-8.8, -0.4, 11.6, 1.4], [8.6, 0.2, 13.4, 1.6], [1.8, -1.0, 17.6, 1.5], [-11.5, 0.2, 0.4, 1.5], [11.4, 1.2, 1.8, 1.5], [-5.0, 0.8, 19.5, 1.3]]) { const o = new THREE.Mesh(island(r, R0), m); o.position.set(x, y, z); o.userData = { y, p: r() * 6.28 }; group.add(o); L.push(o); }
  return { group, update(t) { L.forEach((o) => { o.position.y = o.userData.y + 0.12 * Math.sin(t * 0.8 + o.userData.p); o.rotation.y = 0.05 * Math.sin(t * 0.3 + o.userData.p); }); } };
}
export function clouds() {
  const r = rng(77), P = []; const spots = [[-5, -4.2, 6, 1.6], [4.5, -4.6, 5.5, 1.8], [0, -5.2, -6, 2.0], [-7, -3.6, -4, 1.7], [7.5, -3.8, -2, 1.8], [-9, 1.8, -13, 1.3], [9.5, 2.6, -12, 1.4], [10, 3.2, 12, 1.5], [-9.5, 2.8, 12.5, 1.4], [-13, 3.0, -4, 1.4], [13.5, 3.0, -3, 1.4], [1.5, 4.2, 16, 1.5], [0.5, 5.0, -17, 1.6], [0, -4.6, 9, 1.5]];
  spots.forEach(([x, y, z, s], c) => { for (let i = 0; i < 13; i++) { const u = (r() - 0.5) * 2; P.push([x + u * s * 1.7, y + r() * s * 0.45 * (1 - u * u), z + (r() - 0.5) * s * 1.3, s * (0.34 + 0.40 * r()) * (1 - 0.45 * u * u), c]); } });
  const U = { uSunD: { value: new THREE.Vector3() }, uLit: { value: new THREE.Color() }, uShd: { value: new THREE.Color() } };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vec4 w=instanceMatrix*vec4(position,1.);vN=normalize(mat3(instanceMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec3 vN;varying vec3 vV;uniform vec3 uSunD,uLit,uShd;void main(){vec3 n=normalize(vN);float w=clamp(dot(n,uSunD)*.5+.5,0.,1.);w=mix(w,n.y*.5+.5,.35);float f=1.-clamp(dot(n,normalize(vV)),0.,1.);gl_FragColor=vec4(mix(uShd,uLit,smoothstep(.12,.88,w))+uLit*pow(f,3.)*.28,1.);}' });
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 5), m, P.length), M = new THREE.Matrix4(); mesh.frustumCulled = false;
  return { mesh, update(t, du, sun) { P.forEach((p, i) => { M.makeScale(p[3], p[3] * 0.82, p[3]); M.setPosition(p[0] + 0.10 * t * (p[4] % 2 ? 1 : -1), p[1], p[2]); mesh.setMatrixAt(i, M); }); mesh.instanceMatrix.needsUpdate = true; U.uSunD.value.copy(sun); const l = (a, b) => a + (b - a) * du; U.uLit.value.setRGB(l(1.35, 1.75), l(1.35, 0.86), l(1.32, 0.50)); U.uShd.value.setRGB(l(0.40, 0.42), l(0.58, 0.20), l(0.88, 0.38)); } };
}
