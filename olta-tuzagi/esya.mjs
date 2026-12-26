// Set eşyaları: duvardaki dev sözler ve krom olta iğnesi
import * as THREE from 'three';
import * as Y from './hikaye.mjs';
import { U, KREM, W, H, tuval, isikYamasi } from './set.mjs';
const { clamp, SOZLER, MOVES, XZ, squares, storyTime } = Y;
export function esyaKur(sahne, fov) {
  // --- sözler: duvarda, taşların arkasında; kamerayla gelir, her zaman aynı yerde ve boyda okunur
  const vp = { value: new THREE.Matrix4() }, tan = Math.tan(fov * Math.PI / 360), PUNTO = 300, KENAR = 48, UST = 402, BOY = 205, EN_COK = W - 2 * KENAR; // piksel
  const sozler = SOZLER.map((c) => {
    const o = tuval(8, 8).getContext('2d'); o.font = `400 ${PUNTO}px Anton`; const q = o.measureText(c.soz), buyuk = o.measureText('H').actualBoundingBoxAscent, ust = q.actualBoundingBoxAscent, cv = tuval(Math.ceil(q.width) + 8, Math.ceil(ust + q.actualBoundingBoxDescent) + 8), g = cv.getContext('2d'); g.font = o.font; g.fillStyle = '#fff'; g.fillText(c.soz, 4, ust + 4);
    const olcek = Math.min(BOY / buyuk, EN_COK / cv.width), tx = new THREE.CanvasTexture(cv); tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, m: { value: tx }, a: { value: 1 }, vp }, vertexShader: 'uniform mat4 vp; varying vec2 u; void main(){ u=uv; gl_Position=vp*modelMatrix*vec4(position,1.0); }', fragmentShader: `uniform sampler2D m; uniform float a; uniform vec3 uFon; varying vec2 u; void main(){ vec2 q=u; q.y+=(1.0-a)*1.04; float k=q.y>1.0?0.0:texture2D(m,q).a; gl_FragColor=vec4(mix(mix(uFon,${KREM},0.74),${KREM}*1.02,smoothstep(0.0,0.6,u.y)),k); }` }));
    m.frustumCulled = false; m.renderOrder = -8; sahne.add(m); return { m, ...c, en: cv.width * olcek, boy: cv.height * olcek, ust: UST - (ust - buyuk) * olcek };
  });
  const ileri = new THREE.Vector3(), sag = new THREE.Vector3(), ust = new THREE.Vector3(), M = new THREE.Matrix4();
  function yerlestir(w, p) { const az = p.az * Math.PI / 180, el = p.el * Math.PI / 180, D = p.d + 11, px = 2 * tan * D / H; ileri.set(-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)); sag.set(Math.cos(az), 0, -Math.sin(az)); ust.crossVectors(sag, ileri); w.m.quaternion.setFromRotationMatrix(M.makeBasis(sag, ust, ileri.clone().negate())); w.m.scale.set(w.en * px, w.boy * px, 1); w.m.position.set(p.x, p.y, p.z).addScaledVector(ileri, D - p.d).addScaledVector(sag, (KENAR + w.en / 2 - W / 2) * px).addScaledVector(ust, (H / 2 - w.ust - w.boy / 2 + p.kay * H / 2) * px); }
  // --- olta iğnesi
  const krom = new THREE.MeshStandardMaterial({ color: '#f2f0ee', metalness: 1, roughness: 0.09, envMapIntensity: 1.35 }); krom.onBeforeCompile = (sh) => isikYamasi(sh, '1.0'); krom.customProgramCacheKey = () => 'krom';
  const igne = new THREE.Group(), ekle = (g, x = 0, y = 0, rz = 0) => { const m = new THREE.Mesh(g, krom); m.position.set(x, y, 0); m.rotation.z = rz; m.castShadow = true; m.frustumCulled = false; igne.add(m); }, egri = new THREE.CatmullRomCurve3([[0, 0], [0, -0.3], [0, -0.62], [-0.03, -0.82], [-0.15, -0.97], [-0.32, -0.97], [-0.44, -0.83], [-0.46, -0.62], [-0.455, -0.52]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  ekle(new THREE.TubeGeometry(egri, 90, 0.034, 18)); ekle(new THREE.TorusGeometry(0.066, 0.022, 14, 36), 0, 0.075); ekle(new THREE.ConeGeometry(0.034, 0.2, 18), -0.455, -0.42); ekle(new THREE.ConeGeometry(0.024, 0.15, 14), -0.405, -0.535, -2.55); ekle(new THREE.CylinderGeometry(0.0065, 0.0065, 12, 8).translate(0, 6, 0), 0, 0.13); sahne.add(igne);
  const INIS = [ // sag/on: kareye göre, kameradan bakışla sağa ve öne
    { cekim: 3, kare: 'g4', sag: 0.10, on: 0.42, y: 1.30, at: 5.62, var_: 6.2, olcek: 0.92 }, { cekim: 1, kare: 'g1', sag: 0.13, on: 0.50, y: 1.60, at: 2.62, var_: 3.0, olcek: 1.05 }];
  // --- hamlenin kalktığı ve indiği karenin adı, karenin köşesine basılı
  const adlar = [...new Set(MOVES.flatMap((m) => [m.from, m.to]))].map((sq) => { const c = tuval(160, 96), g = c.getContext('2d'); g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(sq, 80, 50); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.27).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, m: { value: new THREE.CanvasTexture(c) }, k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'varying vec2 u; uniform sampler2D m; uniform float k; uniform vec3 uDerin; void main(){ gl_FragColor=vec4(uDerin*0.5,texture2D(m,u).a*k); }' })), p = XZ(sq); m.position.set(p.x + 0.30, 0.004, p.z + 0.335); sahne.add(m); return { sq, m }; });
  return {
    guncelle(t, no, cam, goz, vpMerkez) {
      vp.value.copy(vpMerkez); sozler.forEach((w) => { w.m.visible = t >= w.at && t < w.son; if (!w.m.visible) return; w.m.material.uniforms.a.value = w.at < 0 ? 1 : 1 - (1 - clamp((t - w.at) / 0.2 + 0.05)) ** 4; yerlestir(w, cam); });
      const kare = squares(storyTime(t)); adlar.forEach(({ sq, m }) => { const k = Math.min(1, kare[sq][0] * 1.4); m.visible = k > 0.02; m.material.uniforms.k.value = k; });
      const q = INIS.find((v) => v.cekim === no); igne.visible = !!q && t >= q.at; if (!igne.visible) return; const B = XZ(q.kare), az = cam.az * Math.PI / 180, k = 1 - (1 - clamp((t - q.at) / (q.var_ - q.at))) ** 3;
      igne.position.set(B.x + Math.cos(az) * q.sag + Math.sin(az) * q.on, q.y + 3.6 * (1 - k), B.z - Math.sin(az) * q.sag + Math.cos(az) * q.on); igne.scale.setScalar(q.olcek); igne.rotation.set(0, az + 0.45, 0);
    },
  };
}
