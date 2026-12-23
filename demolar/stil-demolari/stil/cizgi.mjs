// Çizgi Roman: kalın mürekkep çizgisi, düz iki ton renk, noktalı gölge (halftone), bölünmüş paneller, patlama yıldızı.
import { seg, ss, lerp, outCubic } from '../util.mjs'; import { golge, tahta, harfler } from './renkli.mjs';
const FON = ['#1aa6df', '#ffcb1f', '#8d55e8', '#1fb879', '#ff9420', '#2b2560'], INK = '#0b0912';
const NOKTA = 'uniform vec2 uRes;float nokta(float k,float b){float c=uRes.y/1920.*b;vec2 p=mat2(.7071,-.7071,.7071,.7071)*gl_FragCoord.xy/c;float d=length(fract(p)-.5);return smoothstep(.05,-.05,d-k*.72);}\n';
export default {
  ad: 'Çizgi Roman', tam: false, tas: 'staunton', alma: 'ucur', cizgi: true, yaziIsik: 1, yaziY: .235, renk: {}, parca: { n: 0, alinan: false, konfeti: null },
  hud: { kart: ['#ffe14a', '#ffc21a'], cerceve: '#ffffff', vurgu: '#ffd400', golge: INK, kaymaX: 8, kaymaY: 9, cizgi: 6, kose: .10, balonKose: .46, murekkep: INK, balon: '#ffffff', yazi: INK, isaret: '#ffd81f', isaretM: '#ff9d96', tehlike: '#d3121b', etiket: [INK, '#ffd81f'], logo: 'rgba(11,9,18,.8)' },
  kur({ THREE, scene, U, KUR }) {
    const V = { uRes: U.uRes, uT: U.uT, uHit: U.uHit, uMat: U.uMat, uB: { value: new THREE.Color() }, uE: { value: 1 }, uIsin: { value: 0 } }, lin = (h) => new THREE.Color(h);
    // gölge iki basamaklı: önce noktalar, sonra düz koyu ton
    const cel = (o) => { const { golgeR, parlak, ...m0 } = o, m = new THREE.MeshLambertMaterial({ color: m0.color, vertexColors: !!m0.vertexColors }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uRes: V.uRes, uE: V.uE, uG: { value: lin(golgeR || '#8a86c9') }, uP: { value: lin(parlak || '#000000') } }); sh.fragmentShader = NOKTA + 'uniform float uE;uniform vec3 uG,uP;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `float l=clamp(reflectedLight.directDiffuse.g/max(diffuseColor.g,1e-4)/uE,0.,1.2);vec3 g=diffuseColor.rgb*uG;
      ${parlak ? 'outgoingLight=mix(diffuseColor.rgb,uP,max(step(.93,l),nokta(smoothstep(.55,.93,l)*.62,13.)));' : 'outgoingLight=mix(g,diffuseColor.rgb,step(.24,l)*max(step(.62,l),1.-nokta(1.-smoothstep(.12,.66,l),13.)));'}\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'cel' + !!parlak + !!m0.vertexColors; return m; };
    const GL = NOKTA + `uniform vec3 uB;uniform float uT,uHit,uMat,uIsin;float hs(float n){return fract(sin(n*127.1)*43758.5);}
      vec3 fon(){vec2 u=gl_FragCoord.xy/uRes,p=u-vec2(.5,.60);p.x*=uRes.x/uRes.y;float r=length(p),a=atan(p.y,p.x);vec3 c=uB,ac=mix(uB,vec3(1.),.42),ko=uB*.62;float s=step(0.,sin(a*13.+uT*.35));c=mix(c,ac,s*uIsin*step(.05,r));c=mix(c,ko,nokta(smoothstep(.62,-.02,u.y)*.66,26.));
       float k=floor(a*34.),h=hs(k+floor(uT*15.)*7.),f=fract(a*34.),g=exp(-uHit*4.)*step(.35,h)*smoothstep(.5,.0,abs(f-.5)-.12*smoothstep(.12,.6,r)+.42);c=mix(c,vec3(.01),step(.5,g*1.5)*step(.20+.22*h,r)*step(uHit,.45));return c;}\n`;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 16, 12), new THREE.ShaderMaterial({ side: 2, depthWrite: false, uniforms: V, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: GL + 'void main(){gl_FragColor=vec4(fon(),1.);}' })); sky.renderOrder = -9;
    const zm = new THREE.MeshLambertMaterial({ depthWrite: false }); zm.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, V); sh.fragmentShader = GL + 'uniform float uE;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float sh=clamp(reflectedLight.directDiffuse.g/uE,0.,1.);outgoingLight=mix(uB*.30,fon(),step(.4,sh));\n#include <opaque_fragment>'); }; const z = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), zm); z.rotation.x = -Math.PI / 2; z.position.y = -1.05; z.receiveShadow = true; z.renderOrder = -8; scene.add(sky, z);
    tahta({ THREE, scene, mat: (o) => cel({ color: o.color, golgeR: '#a08fc4' }), acik: '#fff3d2', koyu: '#ec3a31', govde: '#ffd21f', kare: .97, yuv: .03 });
    const key = new THREE.DirectionalLight(0xffffff, 3); golge(key, 2048, 1, .0010, .02); scene.add(key);
    return { beyaz: cel({ color: lin('#ffffff'), golgeR: '#8f9be0' }), siyah: cel({ color: lin('#15122b'), parlak: '#4d63d8' }), altin: cel({ color: lin('#ffc60a'), golgeR: '#e07a12' }), konfeti: cel({ color: lin('#ffffff') }), topB: cel({ color: lin('#ffffff'), golgeR: '#8f9be0' }), cizgisiz: [sky, z],
      isik() { key.position.set(-7, 12, 5); V.uE.value = 3 / Math.PI; },
      fon(t, s) { V.uB.value.set(FON[s.fon]); const m = KUR.mat.some((m) => t >= m.t && t < m.t1); V.uIsin.value = m || s.ad === 'altin' || s.ad === 'kanca' ? 1 : .32; } };
  },
  son: `vec3 son(vec3 c,vec2 u){c=pow(max(c,0.),vec3(1./2.2));float g=h(floor(gl_FragCoord.xy/uRes*vec2(540.,960.)));c*=.985+.03*g;return c;}`,
  // "Üçü de onu alabiliyor": üç panel sırayla kayarak girer
  paneller(t, K) { const s = K.bolum(t), l = t - s.t0; if (s.ad !== 'uctas' || l < 2.62) return null; const P = [[2.45, [34, 13, 6.4, 3.0, .74, 2.0]], [2.93, [-52, 13, 6.4, 2.0, .74, 2.0]], [3.22, [-78, 13, 8.0, 2.5, .86, .5]]]; return P.map(([a, v], i) => { const u = outCubic(seg(a, a + .16, l)), w = [...v]; w[2] -= .5 * seg(a, a + 1.2, l); return { x: (i % 2 ? -1 : 1) * (1 - u) * 1.1 + .035, y: .186 + i * .258, w: .93, h: .245, no: i + 1, u, cam: { ...K.pozcam(w), kay: .012 } }; }).filter((p) => p.u > 0); },
  panelCiz(x, P, t) {
    x.save(); x.beginPath(); x.rect(0, 0, 1080, 1920); for (const p of P) x.rect(p.x * 1080, p.y * 1920, p.w * 1080, p.h * 1920); x.fillStyle = '#fff6df'; x.fill('evenodd'); x.clip('evenodd'); x.fillStyle = '#f3dfae'; for (let j = 0; j < 72; j++) for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(i * 28 + (j % 2) * 14, j * 28, 2 + 7 * j / 72, 0, 7); x.fill(); } x.restore();
    x.lineJoin = 'miter'; for (const p of P) { const X = p.x * 1080, Y = p.y * 1920; x.strokeStyle = INK; x.lineWidth = 12; x.strokeRect(X, Y, p.w * 1080, p.h * 1920); x.fillStyle = '#ffd81f'; x.fillRect(X + 20, Y + 20, 128, 138); x.lineWidth = 8; x.strokeRect(X + 20, Y + 20, 128, 138); x.fillStyle = INK; x.font = '800 120px Pop'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.no, X + 84, Y + 98); } void t;
  },
  yaz(x, w, t) {
    const m = w.r === 'm', a = w.r === 'a'; if (m || w.m === 'ALTIN') { const u = outCubic(seg(w.a - .05, w.a + .12, t)) * (1 - ss(w.z - .1, w.z, t)), tw = Math.floor((t - w.a) * 10) % 2 * .05; x.save(); x.translate(768, 322); x.rotate(-.05 + tw); x.scale(u, u); const y = (R1, R2, f) => { x.beginPath(); for (let i = 0; i < 44; i++) { const g = i * Math.PI / 22, r = i % 2 ? R2 : R1 * (1 + .10 * Math.sin(i * 7.3)); x.lineTo(Math.cos(g) * r * 1.02, Math.sin(g) * r * .43); } x.closePath(); x.fillStyle = f; x.fill(); }; y(740, 575, INK); y(706, 552, m ? '#ffd81f' : '#e8262b'); y(600, 470, m ? '#ffffff' : '#ff7a1c'); x.restore(); }
    x.save(); x.translate(768, 350); x.transform(1, -.07, -.10, 1, 0, 0); x.translate(-768, -350); harfler(x, w, t, m || a ? 330 : 350, (c) => { x.strokeStyle = INK; x.lineWidth = 62; x.strokeText(c, 9, 12); x.lineWidth = 42; x.strokeText(c, 0, 0); x.fillStyle = m ? '#e3171f' : a ? '#ffd81f' : '#ffffff'; x.fillText(c, 0, 0); }, { don: .1, zip: 60, ara: .035, gec: .02 }); x.restore();
  },
};
void lerp;
