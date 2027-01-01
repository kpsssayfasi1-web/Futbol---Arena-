// Malzemeler: hepsi aynı ek gölgelendiriciyi taşır (kor gibi kızarıp soğuma, silinme çizgisi, perçin ve yüzey izleri)
import * as T from 'three';
export const ORTAK = { kes: { value: -99 }, kalp: { value: 0 }, kor: { value: 1 } };
const GURULTU = `float ha(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gu(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ha(i),ha(i+vec3(1,0,0)),f.x),mix(ha(i+vec3(0,1,0)),ha(i+vec3(1,1,0)),f.x),f.y),mix(mix(ha(i+vec3(0,0,1)),ha(i+vec3(1,0,1)),f.x),mix(ha(i+vec3(0,1,1)),ha(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const KOR = 'vec3 korRenk(float t){return vec3(3.6,.62,.10)*t*t+vec3(1.5,1.1,.55)*pow(t,6.);}'; // soğudukça sarıdan koyu kırmızıya
export function yama(m, { deri = 0, firca = 1, ek = '' } = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ORTAK);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ek;attribute vec4 kn;varying vec2 vE;varying vec4 vK;varying vec3 vL,vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=ek;vK=kn;vO=position;\n#ifdef USE_INSTANCING\nvL=(instanceMatrix*vec4(position,1.)).xyz;\n#else\nvL=position;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vE;varying vec4 vK;varying vec3 vL,vO;uniform float kes,kalp,kor;${GURULTU}${KOR}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nif(vL.z<kes)discard;float yuz=gu(vO*${deri ? '2.3' : '7.'})*.6+gu(vO*${deri ? '9.' : '31.'})*.4;
      ${deri ? `diffuseColor.rgb*=.95+.07*yuz+.11*(vE.y-.5);float kx=min(vK.x,vK.y),kz=min(vK.z,vK.w),kk=min(kx,kz);
      float pu=(kx<kz?vK.z:vK.x)/.085;vec2 pq=vec2(fract(pu)-.5,(kk-.055)/.085);float per=smoothstep(.19,.12,length(pq))*step(.001,kk)*smoothstep(.012,.004,fwidth(kk));diffuseColor.rgb*=1.-.3*per;diffuseColor.rgb*=mix(1.18,1.,smoothstep(.0,.03,kk));float akis=gu(vec3(vL.x*14.,vL.y*3.,vL.z*.9));diffuseColor.rgb*=.97+.06*akis;` : 'float kx=0.,kz=0.,kk=0.;diffuseColor.rgb*=.94+.1*yuz+.16*(vE.y-.5);'}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(gu(vO*vec3(5.,90.,16.))-.5)*${(0.09 * firca).toFixed(3)}+(yuz-.5)*.07,.05,1.);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=korRenk(clamp(vE.x,0.,1.))*(.45+.5*yuz)*kor*${deri ? '(.05+1.5*exp(-kk*13.))' : '.8'};totalEmissiveRadiance+=vec3(4.,.9,.18)*exp(-(vL.z-kes)*7.)*step(-50.,kes);${ek}`);
  }; m.customProgramCacheKey = () => 'kaan' + deri + firca + ek; return m;
}
export function golge() { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); m.onBeforeCompile = (s) => { s.uniforms.kes = ORTAK.kes; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvz=(instanceMatrix*vec4(position,1.)).z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vz;uniform float kes;').replace('#include <map_fragment>', '#include <map_fragment>\nif(vz<kes)discard;'); }; return m; } // silinen parçanın gölgesi de silinir
function tuval(w, h, ciz) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
// Bayrak Kanunu oranlarıyla
const bayrak = () => tuval(768, 512, (g, w, h) => { const G = h, d = (x, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x * G, G / 2, r * G, 0, 7); g.fill(); }; g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h); d(0.5, 0.25, '#fff'); d(0.5625, 0.2, '#e30a17'); const cx = 0.8208 * G, R = G / 8; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + (i * Math.PI) / 5, r = i % 2 ? R * 0.382 : R; g.lineTo(cx + r * Math.cos(a), G / 2 + r * Math.sin(a)); } g.fill(); });
const forsa = () => tuval(256, 256, (g) => { for (const [r, c] of [[126, '#c8102e'], [84, '#f2f2f2'], [44, '#c8102e']]) { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); } });
export function malzemeler() {
  const M = (o) => new T.MeshStandardMaterial(o), F = (o) => new T.MeshPhysicalMaterial(o), y = yama;
  // bayrak ve forsa, sacın s,t konumundan (kn) boyanır
  const cikartma = (t, daire) => { const m = M({ roughness: 0.45, metalness: 0.1, transparent: daire, polygonOffset: true, polygonOffsetFactor: -2 }); yama(m); const o = m.onBeforeCompile; m.onBeforeCompile = (s) => { o(s); s.uniforms.res = { value: t }; s.fragmentShader = s.fragmentShader.replace('uniform float kes', 'uniform sampler2D res;uniform float kes').replace('if(vL.z<kes)discard;', 'if(vL.z<kes)discard;vec2 ru=vec2(vK.x/max(1e-4,vK.x+vK.y),1.-vK.z/max(1e-4,vK.z+vK.w));diffuseColor.rgb=texture2D(res,ru).rgb;' + (daire ? 'if(length(ru-.5)>.49)discard;' : '')); }; m.customProgramCacheKey = () => 'cikartma' + daire; return m; };
  return {
    deri: y(M({ color: 0x6f7b87, metalness: 0.4, roughness: 0.43 }), { deri: 1, firca: 0.5 }), deri2: y(M({ color: 0x8994a0, metalness: 0.4, roughness: 0.4 }), { deri: 1, firca: 0.5 }), burun: y(M({ color: 0x525d68, metalness: 0.3, roughness: 0.42 }), { firca: 0.3 }),
    al: y(M({ color: 0xd3d9df, metalness: 1, roughness: 0.34 })), sac: y(M({ color: 0x9fa9b3, metalness: 1, roughness: 0.43 })), ti: y(M({ color: 0x7f858e, metalness: 1, roughness: 0.38 })), celik: y(M({ color: 0xe4e8ec, metalness: 1, roughness: 0.18 })), bakir: y(M({ color: 0xe08a4c, metalness: 1, roughness: 0.27 })), bronz: y(M({ color: 0xa9825c, metalness: 1, roughness: 0.34 })), altin: y(M({ color: 0xffcf70, metalness: 1, roughness: 0.25 })),
    koyu: y(M({ color: 0x2b3138, metalness: 0.65, roughness: 0.45 })), siyah: y(M({ color: 0x0c0e11, metalness: 0.2, roughness: 0.4 })), lastik: y(M({ color: 0x15171a, roughness: 0.78 }), { firca: 0.3 }), kumas: y(M({ color: 0x3d4630, roughness: 0.9 }), { firca: 0 }), kirmizi: y(F({ color: 0xb3121c, metalness: 0.3, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.15 })),
    ekran: y(M({ color: 0x031014, roughness: 0.2 }), { ek: 'vec2 eq=vO.xy*52.;float ei=step(.78,fract(eq.y))*step(.3,ha(floor(vec3(eq.x*.7,eq.y,vE.y*9.))))+smoothstep(.1,.0,abs(length(vO.xy)-.06))*.5;totalEmissiveRadiance+=vec3(.10,1.3,.95)*ei*.9+vec3(.0,.10,.12);' }),
    cam: y(F({ color: 0x9fe8d0, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.28 })), altincam: y(F({ color: 0xb8863a, roughness: 0.05, metalness: 0.85, transparent: true, opacity: 0.66, side: T.DoubleSide, envMapIntensity: 1.5 }), { firca: 0 }),
    damar: y(M({ color: 0x1d0d08, roughness: 0.25, metalness: 0.4 }), { ek: 'float dz=abs(vL.z+1.1)+abs(vL.x)*.4;float dp=exp(-4.*fract(dz*.28-kalp));totalEmissiveRadiance+=vec3(3.2,.55,.08)*(.16+1.1*dp);' }),
    bayrak: cikartma(bayrak(), false), forsa: cikartma(forsa(), true),
  };
}
