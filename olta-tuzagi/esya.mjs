// Set eşyaları: duvardaki dev sözler ve krom olta iğnesi
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { U, KREM, W, H, tuval, isikYamasi } from './set.mjs';
const { smooth, clamp, lerp, CEKIM, XZ } = Y;
export function esyaKur(sahne, fov) {
  // --- sözler: kameranın süzüldüğü son konuma göre, tahtanın arkasında durur; taşlar önünü keser
  const vp = { value: new THREE.Matrix4() }, tan = Math.tan(fov * Math.PI / 360), sozler = CEKIM.map((c, no) => {
    if (!c.soz) return null; const LH = 520, cizgi = c.soz.map((s) => { const g = tuval(8, 8).getContext('2d'); g.font = `400 ${LH}px Anton`; const q = g.measureText(s); return { s, w: q.width, ust: q.actualBoundingBoxAscent, alt: q.actualBoundingBoxDescent }; });
    const TW = 1600, sat = cizgi.map((q) => { const o = Math.min(TW * 0.98 / q.w, c.soz.length > 1 ? 1.62 : 2.5); return { ...q, o, h: (q.ust + q.alt) * o }; }), ara = 56, TH = Math.ceil(sat.reduce((a, q) => a + q.h, 0) + ara * (sat.length - 1) + 20), cv = tuval(TW, TH), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; let y = 10; sat.forEach((q) => { g.font = `400 ${LH * q.o}px Anton`; g.fillText(q.s, TW / 2, y + q.ust * q.o); y += q.h + ara; });
    const tx = new THREE.CanvasTexture(cv); tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4; const son = Y.kamera(Math.min(Y.T, (CEKIM[no + 1]?.at ?? Y.T)) - 1e-3, no), D = Math.max(son.d, c.a[3]) + 9, en = 2 * tan * D * (W / H) * 0.90, boy = en * TH / TW, m = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, m: { value: tx }, a: { value: 1 }, vp }, vertexShader: 'uniform mat4 vp; varying vec2 u; void main(){ u=uv; gl_Position=vp*modelMatrix*vec4(position,1.0); }', fragmentShader: `uniform sampler2D m; uniform float a; uniform vec3 uFon; varying vec2 u; void main(){ vec2 q=u; q.y+=(1.0-a)*1.04; float k=q.y>1.0?0.0:texture2D(m,q).a; gl_FragColor=vec4(mix(mix(uFon,${KREM},0.62),${KREM}*1.02,smoothstep(0.0,0.75,u.y)),k); }` }));
    m.frustumCulled = false; m.renderOrder = -8; sahne.add(m); return { m, at: c.sozAt ?? c.at, hazir: no === 0, D, boy, en, sonAz: son.az };
  });
  // söz kamerayla gelir, yalnızca hafifçe kayar (paralaks): hiçbir an kadrajdan taşmaz
  const ileri = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), M = new THREE.Matrix4(), UST_NDC = 1 - (2 * 366) / H;
  function yerlestir(w, p) { const az = p.az * Math.PI / 180, el = p.el * Math.PI / 180; ileri.set(-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)); sag.set(Math.cos(az), 0, -Math.sin(az)); ust.crossVectors(sag, ileri); w.m.quaternion.setFromRotationMatrix(M.makeBasis(sag, ust, ileri.clone().negate())); w.m.position.set(p.x, p.y, p.z).addScaledVector(ileri, w.D - p.d).addScaledVector(ust, (UST_NDC + p.kay) * tan * w.D - w.boy / 2).addScaledVector(sag, w.en * 0.035 * Math.tanh((w.sonAz - p.az) / 6)); }
  // --- olta iğnesi
  const krom = new THREE.MeshStandardMaterial({ color: '#f2f0ee', metalness: 1, roughness: 0.09, envMapIntensity: 1.35 }); krom.onBeforeCompile = (sh) => isikYamasi(sh, '1.0'); krom.customProgramCacheKey = () => 'krom';
  const igne = new THREE.Group(), ekle = (g, x = 0, y = 0, rz = 0) => { const m = new THREE.Mesh(g, krom); m.position.set(x, y, 0); m.rotation.z = rz; m.castShadow = true; m.frustumCulled = false; igne.add(m); }, egri = new THREE.CatmullRomCurve3([[0, 0], [0, -0.3], [0, -0.62], [-0.03, -0.82], [-0.15, -0.97], [-0.32, -0.97], [-0.44, -0.83], [-0.46, -0.62], [-0.455, -0.52]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  ekle(new THREE.TubeGeometry(egri, 90, 0.034, 18)); ekle(new THREE.TorusGeometry(0.066, 0.022, 14, 36), 0, 0.075); ekle(new THREE.ConeGeometry(0.034, 0.2, 18), -0.455, -0.42); ekle(new THREE.ConeGeometry(0.024, 0.15, 14), -0.405, -0.535, -2.55); ekle(new THREE.CylinderGeometry(0.0065, 0.0065, 12, 8).translate(0, 6, 0), 0, 0.13); sahne.add(igne);
  const INIS = [ // [çekim, kare, bakışa göre sağ, öne, yükseklik, iniş başı, iniş sonu, ölçek]
    [3, 'g4', 0.10, 0.42, 1.30, 5.05, 5.75, 0.92], [5, 'g4', 0.10, 0.42, 1.30, 0, 0.01, 0.92], [13, 'g1', 0.13, 0.50, 1.60, 18.9, 19.3, 1.05]];
  return {
    guncelle(t, no, cam, goz, vpMerkez) {
      vp.value.copy(vpMerkez); sozler.forEach((w, i) => { if (!w) return; const k = w.hazir ? 1 : clamp((t - w.at) / 0.26); w.m.visible = i === no && k > 0; w.m.material.uniforms.a.value = 1 - (1 - k) ** 4; if (w.m.visible) yerlestir(w, cam); });
      const q = INIS.find((v) => v[0] === no); igne.visible = !!q && t >= q[5] - 0.01; if (!igne.visible) return; const [, sq, sg, on, y, a, b, o] = q, B = XZ(sq), az = cam.az * Math.PI / 180, k = 1 - (1 - clamp((t - a) / (b - a))) ** 3, cek = no === 5 ? smooth(t, 7.93, 8.0) * 0.22 * (1 - 0.4 * smooth(t, 8.0, 8.3)) : 0;
      igne.position.set(B.x + Math.cos(az) * sg + Math.sin(az) * on, y + 3.2 * (1 - k) + cek, B.z - Math.sin(az) * sg + Math.cos(az) * on); igne.scale.setScalar(o); const sal = 0.10 * Math.sin((t - b) * 3.4) * Math.exp(-Math.max(0, t - b) * 1.3) * k; igne.rotation.set(0, az + 0.45, sal);
    },
  };
}
