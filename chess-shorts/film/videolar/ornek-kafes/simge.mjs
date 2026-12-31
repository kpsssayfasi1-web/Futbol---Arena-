// Görsel işaret: zincirle inen kuş kafesi. (0, 0, 0) kafesin tepesidir; şah içinde kalır.
export function kur({ THREE, ekle }) {
  const R = 0.46, BOY = 1.62, CUBUK = 12, KUBBE = 0.46;
  for (let i = 0; i < CUBUK; i++) { // çubuklar tabandan kubbenin tepesine tek parça uzanır
    const a = (i / CUBUK) * 2 * Math.PI, n = (r, y) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), kubbe = Array.from({ length: 7 }, (_, k) => { const q = (k / 6) * Math.PI / 2; return n(R * Math.cos(q), -KUBBE + KUBBE * Math.sin(q)); });
    ekle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([n(R, -KUBBE - BOY), n(R, -KUBBE - BOY / 2), ...kubbe]), 60, 0.017, 10));
  }
  [[-KUBBE - BOY, 0.03], [-KUBBE - BOY * 0.5, 0.017], [-KUBBE, 0.024]].forEach(([y, kalin]) => ekle(new THREE.TorusGeometry(R, kalin, 12, 72), { y, rx: Math.PI / 2 }));
  ekle(new THREE.SphereGeometry(0.055, 24, 16)); for (let i = 0; i < 60; i++) ekle(new THREE.TorusGeometry(0.05, 0.014, 8, 24).scale(0.72, 1.25, 1), { y: 0.1 + i * 0.098, ry: (i % 2) * Math.PI / 2 }); // tepe, zincir
}
