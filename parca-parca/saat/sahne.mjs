// Işık, kamera ve birikimli çizim: her kare N alt karenin ortalamasıdır (hareket bulanıklığı, yumuşak gölge, alan derinliği, kenar yumuşatma birlikte)
import * as T from 'three';
import { AN, VURUS, FPS, SON, TAU, acilar, ucus, kamera, alarm, plan, sayac, yumusak, kis } from './mekanik.mjs';
import { saat, planCizim } from './model.mjs';
const q = new URLSearchParams(location.search), W = +q.get('w') || 1080, H = Math.round((W * 16) / 9);

// Kubbe ışığı yalnız örtülmeyi (AO) ölçer: 1 numaralı yön ışığının gölgesi çevre ışığını kısar
const lb = T.ShaderChunk.lights_fragment_begin, im = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]';
if (!lb.includes(im)) throw new Error('three sürümü değişmiş: gölge satırı bulunamadı');
const bas = lb.indexOf(im), son = lb.indexOf(';', bas);
T.ShaderChunk.lights_fragment_begin = 'float ortu = 1.0, gol = 1.0;\n' + lb.slice(0, bas) + lb.slice(bas, son).replace('directLight.color *= ( directLight.visible && receiveShadow )', 'gol = receiveShadow') + ';\n#if UNROLLED_LOOP_INDEX == 1\n ortu = gol; directLight.color *= 0.0;\n#else\n directLight.color *= gol;\n#endif\n' + lb.slice(son + 1);
T.ShaderChunk.lights_fragment_end += '\nreflectedLight.indirectDiffuse *= ortu * 1.25;\nreflectedLight.indirectSpecular *= mix(0.22, 1.12, ortu);\n';

const rend = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); rend.setSize(W, H, false); rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFShadowMap; rend.toneMapping = T.NoToneMapping; rend.outputColorSpace = T.LinearSRGBColorSpace; document.body.append(rend.domElement);
const sahne = new T.Scene(), kam = new T.PerspectiveCamera(28, W / H, 0.5, 90);

function stud() { // yansıma stüdyosu: metalin parıltısı bu ışık kutularından gelir
  const s = new T.Scene(), kutu = (w, h, x, y, z, c, g) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(g), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const o = new T.Mesh(new T.SphereGeometry(40, 32, 24), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 a=vec3(.05,.045,.045),b=vec3(.30,.31,.33);gl_FragColor=vec4(mix(a,b,smoothstep(-.5,1.,p.y)),1.);}' })); s.add(o);
  kutu(14, 7, 2, 18, 8, 0xfff0d8, 9); kutu(3, 20, -17, 4, 7, 0xbfe2ff, 7); kutu(2.2, 18, 17, 3, 9, 0xffd9a8, 8); kutu(9, 3, 4, 2, 26, 0xffffff, 2.2); kutu(1.2, 12, -9, 5, 22, 0xffffff, 5); kutu(13, 9, 9, -6, 21, 0xffe6c4, 0.85); kutu(8, 8, -12, 1, 20, 0xe4f0ff, 0.9); kutu(12, 2, 0, -12, 12, 0xffb070, 1.2); kutu(10, 5, 0, 10, -18, 0x9fd8ff, 4); return s;
}
const pm = new T.PMREMGenerator(rend); sahne.environment = pm.fromScene(stud(), 0.012).texture; sahne.environmentIntensity = 0.95;
const gunes = new T.DirectionalLight(0xfff0dc, 3.1), kubbe = new T.DirectionalLight(0xffffff, 0.001);
for (const [l, n, e] of [[gunes, 2048, 9], [kubbe, 1024, 9]]) { l.castShadow = true; l.shadow.mapSize.set(n, n); Object.assign(l.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 60 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.018; l.shadow.radius = 1.5; sahne.add(l, l.target); }

// Fon: kıvrımlı stüdyo duvarı; rengi vuruşa göre değişir, üstünde çok silik plan karesi
const fonU = { renk: { value: new T.Color() }, izgara: { value: 0 } };
const pr = []; for (let i = 0; i <= 8; i++) pr.push([40 - i * 4, 0]); pr.length = 0; pr.push([26, 0], [-1.5, 0]); for (let i = 1; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; pr.push([-1.5 - 4 * Math.sin(a), 4 - 4 * Math.cos(a)]); } pr.push([-5.5, 34]);
{ const p = [], n = [], ix = []; pr.forEach(([z, y], i) => { const a = pr[Math.max(0, i - 1)], b = pr[Math.min(pr.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t); for (const x of [-45, 45]) { p.push(x, y - 6.77, z); n.push(0, -t[0] / l, t[1] / l * 1); } if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix);
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, side: T.DoubleSide, envMapIntensity: 0.55 }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, fonU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 dp;').replace('#include <begin_vertex>', '#include <begin_vertex>\ndp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 dp;uniform vec3 renk;uniform float izgara;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=renk;').replace('#include <opaque_fragment>', 'vec2 gq=vec2(dp.x,dp.y>-6.75?dp.y:dp.z);vec2 gf=abs(fract(gq)-.5);vec2 gw=fwidth(gq);float cz=max(smoothstep(.5-gw.x*1.2,.5,gf.x),smoothstep(.5-gw.y*1.2,.5,gf.y));float isk=exp(-dot(dp.xy*vec2(.13,.1),dp.xy*vec2(.13,.1)));outgoingLight*=.16+.95*isk;outgoingLight+=vec3(.05,.24,.36)*cz*izgara*isk*.5;\n#include <opaque_fragment>'); };
  const d = new T.Mesh(g, m); d.receiveShadow = true; sahne.add(d); }

const { kok, P, hayalet } = saat(), cizim = planCizim(); sahne.add(kok, cizim); kok.updateMatrixWorld(true);
const RENK = { plan: new T.Color(0x04222f), calis: new T.Color(0x0a3c44), alarm: new T.Color(0x4a0907), sicak: new T.Color(0x0c4750) }, parla = new T.Color(0.75, 0.9, 1), tmp = new T.Color();

const tum = (fs, u) => { const m = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs }); const s = new T.Scene(); const k = new T.Mesh(new T.PlaneGeometry(2, 2), m); k.frustumCulled = false; s.add(k); return { s, m, u }; };
const RT = (w, h, d) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: d, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
const ham = RT(W, H, true), top = RT(W, H, false), B = [0, 1, 2].flatMap((i) => [RT(W >> (i + 2), H >> (i + 2)), RT(W >> (i + 2), H >> (i + 2))]), ok = new T.OrthographicCamera();
const ekle = tum('varying vec2 u;uniform sampler2D t;uniform float a;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(24.))*a,1.);}', { t: { value: ham.texture }, a: { value: 1 } }); ekle.m.blending = T.CustomBlending; ekle.m.blendSrc = ekle.m.blendDst = T.OneFactor; ekle.m.transparent = true;
const parlak = tum('varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0);for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)c+=min(texture2D(t,u+p*vec2(i,j)).rgb,vec3(8.));c/=4.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,2.2,l),1.);}', { t: { value: top.texture }, p: { value: new T.Vector2(1 / W, 1 / H) } });
const bul = tum('varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/18.);c+=texture2D(t,u+p*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
const yazi = document.createElement('canvas'); yazi.width = W; yazi.height = H; const yt = new T.CanvasTexture(yazi); yt.colorSpace = T.NoColorSpace;
const bitir = tum(`varying vec2 u;uniform sampler2D t,b0,b1,b2,y;uniform float al,ka,tt;
vec3 ton(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tt)*43758.5453);}
void main(){vec2 d=u-.5;vec3 c;float k=.0016*al;c.r=texture2D(t,u+d*k).r;c.g=texture2D(t,u).g;c.b=texture2D(t,u-d*k).b;
c+=texture2D(b0,u).rgb*.20+texture2D(b1,u).rgb*.16+texture2D(b2,u).rgb*.14;c*=1.-.42*smoothstep(.25,.95,length(d*vec2(.95,1.15))*1.25);
c=mix(c,c*vec3(1.16,.8,.72),al*.6);c=ton(c*1.06);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.1);c=clamp(c,0.,1.);
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));vec4 z=texture2D(y,u);c=mix(c,z.rgb,z.a);c+=(h(u*vec2(1080.,1920.))-.5)*.014;gl_FragColor=vec4(c,1.);}`, { t: { value: top.texture }, b0: { value: B[0].texture }, b1: { value: B[2].texture }, b2: { value: B[4].texture }, y: { value: yt }, al: { value: 0 }, ka: { value: 0 }, tt: { value: 0 } });
const gec = (p, hedef) => { rend.setRenderTarget(hedef); rend.render(p.s, ok); };
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

function kur(b, n) {
  const a = acilar(b), al = alarm(b), pl = plan(b);
  for (const p of P) { const u = ucus(p, b); p.g.visible = !!u; if (!u) continue;
    p.g.position.copy(p.yer).addScaledVector(p.nereden, u.uzak).addScaledVector(p.sav, u.sav); p.g.rotation.set(p.don[0] * u.don + p.savDon[0] * u.sav * 3, p.don[1] * u.don + p.savDon[1] * u.sav * 3, p.don[2] * u.don + p.savDon[2] * u.sav * 3); p.ic.rotation.z = p.mil ? a[p.mil] : 0;
    const gu = p.ad === 'dakika' ? 0.08 : p.ad === 'ÇAPA' ? 0.3 : /plaka|kadran$/.test(p.ad) ? 0.1 : 0.26; for (const m of p.ms) m.emissive.copy(m.userData.e0).add(tmp.copy(parla).multiplyScalar(u.isik * gu)); }
  const tit = b > AN.calis && b < AN.dur ? ((b - AN.calis) / (AN.dur - AN.calis)) ** 2 : 0, vur = b >= AN.dur ? Math.exp(-(b - AN.dur) * 5) : 0;
  kok.position.set(tit * 0.022 * Math.sin(b * 61), tit * 0.018 * Math.sin(b * 77), 0); kok.rotation.z = tit * 0.004 * Math.sin(b * 43) + vur * 0.01 * Math.sin((b - AN.dur) * 30);
  cizim.material.uniforms.a.value = pl * (b < 16 ? 1 : 1); cizim.material.uniforms.c.value = b < 16 ? 1 : kis((b - AN.dagil) / 1.15); cizim.visible = pl > 0.003;
  fonU.izgara.value = pl; const tik = yumusak((b - AN.capa) / 2); fonU.renk.value.copy(RENK.calis).lerp(RENK.sicak, tik).lerp(RENK.alarm, al).lerp(RENK.plan, pl);
  gunes.color.setRGB(1, 0.94 - al * 0.32, 0.86 - al * 0.45); gunes.intensity = 3.1 * (1 - 0.45 * pl); sahne.environmentIntensity = 0.95 * (1 - 0.3 * pl) * (1 - 0.25 * al);
  // eksik çapanın boş yeri: kırmızı hayalet çizgi
  const g = b > AN.calis + 1 && b < AN.capa ? yumusak((b - AN.calis - 1) / 2) * (0.6 + 0.4 * Math.cos((b - AN.dur) * TAU)) * (1 - yumusak((b - AN.capa + 0.3) / 0.3)) : 0; hayalet.visible = g > 0.01; hayalet.children[0].material.color.setRGB(5 * g, 1.1 * g, 0.5 * g); hayalet.children[1].material.color.setRGB(0.4 * g, 0.03 * g, 0.012 * g);
  // kamera, göz açıklığında titreşim (alan derinliği), vuruşta küçük sarsıntı
  const [x, y, z, d, ya, yu] = kamera(b), R = 0.011 * Math.min(1, 9 / d) * d * 0.55, [dx, dy] = [Math.sqrt(hal(n + 1, 2)), hal(n + 1, 3) * TAU], sar = [1, 3, 7, 8].reduce((t, v) => t + (b >= v ? Math.exp(-(b - v) * 7) : 0), 0) * 0.035 + tit * 0.03 + vur * 0.08;
  const hx = x + sar * Math.sin(b * 53), hy = y + sar * Math.cos(b * 47), sx = Math.sin(ya), cx = Math.cos(ya), cu = Math.cos(yu); const o = new T.Vector3(hx + d * sx * cu, hy + d * Math.sin(yu), z + d * cx * cu), sg = new T.Vector3(cx, 0, -sx), on = new T.Vector3(hx, hy, z).sub(o).normalize(), us = new T.Vector3().crossVectors(sg, on);
  const ox = R * dx * Math.cos(dy), oy = R * dx * Math.sin(dy); kam.position.copy(o).addScaledVector(sg, ox).addScaledVector(us, oy); kam.up.set(0, 1, 0); kam.lookAt(hx, hy, z + (d < 14 ? 0.3 : 0));
  kam.setViewOffset(W, H, hal(n + 1, 2) - 0.5, hal(n + 1, 3) - 0.5, W, H);
  const gx = hal(n + 1, 3) - 0.5, gy = hal(n + 1, 2) - 0.5; gunes.position.set(-7 + gx * 3.4, 13 + gy * 3, 13 + gx * 1.5); const ku = (n + 0.5), t = Math.sqrt(hal(n + 1, 2)), f = ku * 2.39996; kubbe.position.set(22 * t * Math.cos(f), 22 * Math.sqrt(1 - t * t * 0.97) + 2, 22 * (t * Math.sin(f) * 0.75 + 0.28));
}
const YS = W / 1080;
function yaz(b) { // parça sayacı: eksik olanı söyleyen tek yazı
  const g = yazi.getContext('2d'), n = sayac(P, b), N = P.length, eks = b >= AN.calis + 1 && b < AN.capa, tam = n === N, sol = b < 16 ? yumusak((b - 0.6) / 0.6) : 1 - yumusak((b - AN.dagil) / 0.5); g.clearRect(0, 0, W, H); if (sol <= 0) { yt.needsUpdate = true; return; }
  g.save(); g.scale(YS, YS); g.textAlign = 'center'; const vr = tam ? 1 + 0.16 * Math.exp(-(b - AN.capa) * 4) : eks ? 1 + 0.05 * Math.exp(-((b - AN.calis - 1) % 1) * 5) : 1;
  const gol = g.createLinearGradient(0, 0, 0, 420); gol.addColorStop(0, 'rgba(0,8,12,.62)'); gol.addColorStop(0.55, 'rgba(0,8,12,.34)'); gol.addColorStop(1, 'rgba(0,8,12,0)'); g.globalAlpha = sol; g.fillStyle = gol; g.fillRect(0, 0, 1080, 420);
  g.translate(540, 196); g.scale(vr, vr); g.font = '700 78px "Inter Display", Inter'; g.letterSpacing = '0px'; g.fillStyle = tam ? '#7dffc8' : '#fff6e6'; g.fillText(`${n} / ${N}`, 0, 0);
  g.font = '700 27px "Inter Display", Inter'; g.letterSpacing = '6px';
  if (eks) { g.fillStyle = '#ff3b22'; g.beginPath(); g.roundRect(-172, 24, 344, 52, 26); g.fill(); g.fillStyle = '#fff'; g.fillText('1 PART MISSING', 3, 60); } else { g.globalAlpha = sol * 0.8; g.fillText('PARTS', 3, 50); } g.restore(); yt.needsUpdate = true;
}
export function kare(t, N = 12) {
  const b0 = t / VURUS, sh = 0.55 / FPS / VURUS; rend.setRenderTarget(top); rend.setClearColor(0, 1); rend.clear(); rend.autoClear = false; ekle.u.a.value = 1 / N;
  for (let i = 0; i < N; i++) { const b = (b0 + sh * ((i + hal(i + 1, 5)) / N - 0.5) + SON) % SON; kur(b0 < 0.02 ? Math.max(0, b0) : b, i); rend.setRenderTarget(ham); rend.setClearColor(0, 1); rend.clear(); rend.render(sahne, kam); gec(ekle, top); }
  rend.autoClear = true; gec(parlak, B[0]); for (let i = 0; i < 3; i++) { const [x, y] = [B[i * 2], B[i * 2 + 1]]; if (i) { bul.u.t.value = B[i * 2 - 2].texture; bul.u.p.value.set(0.5 / x.width, 0); gec(bul, x); } bul.u.t.value = x.texture; bul.u.p.value.set(1 / x.width, 0); gec(bul, y); bul.u.t.value = y.texture; bul.u.p.value.set(0, 1 / y.height); gec(bul, x); }
  yaz(b0); bitir.u.al.value = alarm(b0); bitir.u.tt.value = (t * 7.13) % 1; gec(bitir, null);
  return rend.domElement.toDataURL('image/jpeg', 0.96).split(',')[1];
}
window.FILM = { kare, parcalar: P.map((p) => ({ ad: p.ad, B: p.B, x: p.yer.x, y: p.yer.y })) };
