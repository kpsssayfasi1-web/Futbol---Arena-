// Set eşyaları: duvardaki dev sözler ve videonun görsel işareti
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { U, KREM, W, H, tuval, isikYamasi } from './set.mjs';
import { videodan } from './video.mjs';
const { clamp, SIMGELER, SOZLER, XZ } = Y, simge = await videodan('simge');
export function esyaKur(sahne, fov) {
  // --- sözler: duvarda, taşların arkasında; kamerayla gelir, her zaman aynı yerde ve boyda okunur
  const vp = { value: new THREE.Matrix4() }, tan = Math.tan(fov * Math.PI / 360), PUNTO = 300, KENAR = 48, UST = 400, BOY = 172, EN_COK = W - 2 * KENAR; // piksel
  const sozler = SOZLER.map((c) => {
    const o = tuval(8, 8).getContext('2d'); o.font = `400 ${PUNTO}px Anton`; const q = o.measureText(c.soz), buyuk = o.measureText('H').actualBoundingBoxAscent, ust = q.actualBoundingBoxAscent, cv = tuval(Math.ceil(q.width) + 8, Math.ceil(ust + q.actualBoundingBoxDescent) + 8), g = cv.getContext('2d'); g.font = o.font; g.fillStyle = '#fff'; g.fillText(c.soz, 4, ust + 4);
    const olcek = Math.min(BOY / buyuk, EN_COK / cv.width), tx = new THREE.CanvasTexture(cv); tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, m: { value: tx }, a: { value: 1 }, vp }, vertexShader: 'uniform mat4 vp; varying vec2 u; void main(){ u=uv; gl_Position=vp*modelMatrix*vec4(position,1.0); }', fragmentShader: `uniform sampler2D m; uniform float a; uniform vec3 uFon; varying vec2 u; void main(){ vec2 q=u; float z=1.0-clamp((a-u.x*0.42)/0.58,0.0,1.0); q.y+=z*z*z*1.04; float k=q.y>1.0?0.0:texture2D(m,q).a; gl_FragColor=vec4(mix(mix(uFon,${KREM},0.74),${KREM}*1.02,smoothstep(0.0,0.6,u.y)),k); }` }));
    m.frustumCulled = false; m.renderOrder = -8; sahne.add(m); return { m, ...c, en: cv.width * olcek, boy: cv.height * olcek, ust: UST - (ust - buyuk) * olcek };
  });
  const ileri = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), M = new THREE.Matrix4();
  function yerlestir(w, p) { const az = p.az * Math.PI / 180, el = p.el * Math.PI / 180, D = p.d + 11, px = 2 * tan * D / H; ileri.set(-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)); sag.set(Math.cos(az), 0, -Math.sin(az)); ust.crossVectors(sag, ileri); w.m.quaternion.setFromRotationMatrix(M.makeBasis(sag, ust, ileri.clone().negate())); w.m.scale.set(w.en * px, w.boy * px, 1); w.m.position.set(p.x, p.y, p.z).addScaledVector(ileri, D - p.d).addScaledVector(sag, (KENAR + w.en / 2 - W / 2) * px).addScaledVector(ust, (H / 2 - w.ust - w.boy / 2 + p.kay * H / 2) * px); }
  // --- görsel işaret (senaryoda SIMGE ve simge: [...]). Biçimi videolar/<ad>/simge.mjs verir; gelişi ve gidişi ortaktır: yukarıdan iner, yukarı çekilir
  const isaret = new THREE.Group(); sahne.add(isaret);
  const malzeme = (ek) => { const m = new THREE.MeshStandardMaterial({ color: '#f2f0ee', metalness: 1, roughness: 0.09, envMapIntensity: 1.35, ...ek }); m.onBeforeCompile = (sh) => isikYamasi(sh, '1.0'); m.customProgramCacheKey = () => 'simge'; return m; };
  const krom = malzeme(), ekle = (geo, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, m = krom } = {}) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; o.frustumCulled = false; isaret.add(o); return o; };
  const { YON = 0.45 } = simge; simge.kur({ THREE, ekle, malzeme });
  return {
    guncelle(t, cam, vpMerkez) {
      vp.value.copy(vpMerkez); sozler.forEach((w) => { w.m.visible = t >= w.at && t < w.son; if (!w.m.visible) return; w.m.material.uniforms.a.value = w.at < 0 ? 1 : clamp((t - w.at) / 0.38 + 0.05); yerlestir(w, cam); });
      const q = SIMGELER.find((v) => t >= v.at && t < v.bit); isaret.visible = !!q; if (!q) return; const B = XZ(q.kare), az = cam.az * Math.PI / 180, k = 1 - (1 - clamp((t - q.at) / (q.in_ - q.at))) ** 3, c = clamp((t - q.cek) / (q.bit - q.cek)) ** 2;
      isaret.position.set(B.x + Math.cos(az) * q.sag + Math.sin(az) * q.on, q.y + 5 * (1 - k) + 7 * c, B.z - Math.sin(az) * q.sag + Math.cos(az) * q.on); isaret.scale.setScalar(q.olcek); isaret.rotation.set(0, az + YON, 0);
    },
  };
}
