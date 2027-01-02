// Görsel işaret: turuncu boyalı bumerang, koyu bantlı. c6'dan e4'e dönen filin kendisi. Ölçü birimi kare enidir; (0, 0, 0) kanatların altındaki orta noktadır.
export const YON = 0.15;
export function kur({ THREE, ekle, malzeme }) {
  const DIRSEK = [0, 0.86], KOL = 0.98, EN = 0.15, ACI = 0.9; // iki kol dirsekte birleşir, uçları aşağı bakar
  const sekil = new THREE.Shape(), uc = (yon) => [DIRSEK[0] + yon * KOL * Math.sin(ACI), DIRSEK[1] - KOL * Math.cos(ACI)], [sx, sy] = uc(-1), [dx, dy] = uc(1), nx = Math.cos(ACI) * EN, ny = Math.sin(ACI) * EN;
  sekil.moveTo(sx - nx, sy + ny);
  sekil.quadraticCurveTo(-0.34, DIRSEK[1] + 0.0, -0.17, DIRSEK[1] + 0.1); sekil.quadraticCurveTo(0, DIRSEK[1] + 0.2, 0.17, DIRSEK[1] + 0.1); sekil.quadraticCurveTo(0.34, DIRSEK[1], dx + nx, dy + ny);
  sekil.absarc(dx, dy, EN, Math.PI - ACI - Math.PI / 2, -ACI - Math.PI / 2, true);
  sekil.quadraticCurveTo(0.3, DIRSEK[1] - 0.34, 0.1, DIRSEK[1] - 0.2); sekil.quadraticCurveTo(0, DIRSEK[1] - 0.14, -0.1, DIRSEK[1] - 0.2); sekil.quadraticCurveTo(-0.3, DIRSEK[1] - 0.34, sx + nx, sy - ny);
  sekil.absarc(sx, sy, EN, ACI - Math.PI / 2, ACI + Math.PI / 2, true);
  const govde = new THREE.ExtrudeGeometry(sekil, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.045, bevelSegments: 10, curveSegments: 48 }).translate(0, 0, -0.03); ekle(govde, { m: malzeme({ color: '#ff9d1c', roughness: 0.38, metalness: 0, emissive: '#ff7a00', emissiveIntensity: 0.28 }) });
  const koyu = malzeme({ color: '#23232b', roughness: 0.3 }); // uçlarda koyu bant
  [-1, 1].forEach((y) => [0.62, 0.74].forEach((u) => ekle(new THREE.BoxGeometry(0.33, 0.06, 0.165), { m: koyu, x: y * KOL * u * Math.sin(ACI), y: DIRSEK[1] - KOL * u * Math.cos(ACI) - 0.02, rz: y * ACI })));
}
