// Görsel işaret: 1895'in silindir şapkası. Koyu saten metal, krom kurdele ve kenar. (0, 0, 0) siperin altıdır; şahın başının hemen üstünde durur.
export function kur({ THREE, ekle, malzeme }) {
  const koyu = malzeme({ color: '#23232b', roughness: 0.3 }), n = (r, y) => new THREE.Vector2(r, y), tur = (noktalar) => new THREE.LatheGeometry(new THREE.SplineCurve(noktalar).getPoints(90), 96);
  ekle(tur([n(0.395, 0.055), n(0.385, 0.2), n(0.375, 0.5), n(0.4, 0.8), n(0.435, 0.93)]), { m: koyu }); // gövde: beli hafif ince
  ekle(tur([n(0.435, 0.93), n(0.43, 0.962), n(0.39, 0.975), n(0.2, 0.972), n(0.001, 0.97)]), { m: koyu }); // tepe
  const siper = ekle(tur([n(0.395, 0.06), n(0.5, 0.045), n(0.63, 0.06), n(0.67, 0.095)]), { m: koyu }); siper.scale.set(1, 1, 0.86); siper.material.side = THREE.DoubleSide; // siper
  ekle(new THREE.TorusGeometry(0.67, 0.02, 14, 110).scale(1, 0.86, 1), { y: 0.097, rx: Math.PI / 2 }); // krom kenar
  ekle(new THREE.CylinderGeometry(0.392, 0.402, 0.15, 96, 1, true), { y: 0.155 }); ekle(new THREE.TorusGeometry(0.434, 0.011, 10, 96), { y: 0.945, rx: Math.PI / 2 }); // krom kurdele ve tepe halkası
}
