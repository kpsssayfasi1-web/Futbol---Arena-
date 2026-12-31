// Görsel işaret: krom olta iğnesi, misinası yukarı uzanır. Ölçü birimi kare enidir; (0, 0, 0) işaretin asıldığı noktadır.
export const ASKI = [-0.235, -0.985]; // tabelanın asıldığı nokta
export function kur({ THREE, ekle }) {
  const egri = new THREE.CatmullRomCurve3([[0, 0], [0, -0.3], [0, -0.62], [-0.03, -0.82], [-0.15, -0.97], [-0.32, -0.97], [-0.44, -0.83], [-0.46, -0.62], [-0.455, -0.52]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  ekle(new THREE.TubeGeometry(egri, 90, 0.034, 18)); ekle(new THREE.TorusGeometry(0.066, 0.022, 14, 36), { y: 0.075 }); // gövde, halka
  ekle(new THREE.ConeGeometry(0.034, 0.2, 18), { x: -0.455, y: -0.42 }); ekle(new THREE.ConeGeometry(0.024, 0.15, 14), { x: -0.405, y: -0.535, rz: -2.55 }); // uç, damak
  ekle(new THREE.CylinderGeometry(0.0065, 0.0065, 24, 8).translate(0, 12, 0), { y: 0.13 }); // misina
}
