// "kalite": 2 (26 Aralık 2026): aynı "lab" masa görünümü, daha güçlü ışık ve malzeme. Kompozisyon, renk kimliği,
// işaretler ve maskot değişmez; senaryoda "kalite": 2 yoksa eski videolar eskisi gibi çizilir.
//   - stüdyo ışığı (yumuşak kutular): siyah taşlarda uzun parıltı, fildişi taşlarda hacim
//   - dengeli pozlama: açık kareler patlamaz, tahta gerçek adaçayı rengini gösterir
//   - taşların altında temas gölgesi, daha net ana gölge, cilalı tahtada hafif taş yansıması
//   - pahlı tahta kenarı, oyun alanının çevresinde ince pirinç çizgi, masada ışık havuzu ve kenar karartması
//   - 1,5 kat çözünürlükte çizim (küçültülünce kenarlar pürüzsüz)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeCanvas, clamp } from './util.js';

export const Q2 = {
  ss: 1.5,
  seat: 0.012, // taş, işaret katmanlarının üstünde durur (taban kenarı tırtıklı görünmesin)
  exposure: 0.96,
  env: 0.5,
  hemi: 0.22,
  key: 2.35,
  fill: 0.28,
  rim: 0.8,
  outlineW: 0.008,
  reflect: 0.2, // cilalı tahtada yansımanın en yüksek payı
  brass: '#c79a45',
};

// stüdyo: koyu oda, üstte büyük yumuşak kutu, solda ve arkada şerit ışıklar
export function studioEnvironment(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color('#5b5f68');
  const box = (color, power, w, h, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box('#fff3df', 7, 7, 5, [-5, 9, 4]);
  box('#ffffff', 9, 1.4, 9, [-9, 4, -2]);
  box('#dfe9ff', 5, 1.8, 8, [9, 4, 1]);
  box('#ffffff', 6, 9, 1.4, [0, 5, -9]);
  box('#efe6d6', 0.9, 40, 40, [0, -8, 0]); // masadan yansıyan sıcak ışık
  const pm = new THREE.PMREMGenerator(renderer);
  return pm.fromScene(s, 0.03).texture;
}

// masa: sıcak, ince dokulu; tahtanın çevresinde ışık havuzu, köşelere doğru koyulur
export function tableTexture(base) {
  const n = 1024;
  const c = makeCanvas(n, n);
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, n, n);
  const gr = g.createRadialGradient(n / 2, n / 2, n * 0.08, n / 2, n / 2, n * 0.5);
  gr.addColorStop(0, 'rgba(120,92,58,0)');
  gr.addColorStop(0.35, 'rgba(120,92,58,0.10)');
  gr.addColorStop(1, 'rgba(70,52,34,0.62)');
  g.fillStyle = gr; g.fillRect(0, 0, n, n);
  return c;
}

export function boardGeometry(size, h) { return new RoundedBoxGeometry(size, h, size, 5, 0.09); }

// oyun alanının çevresinde pirinç çizgi (tahta dokusuna)
export function drawInlay(g, o, s) {
  const m = s * 0.07;
  g.strokeStyle = Q2.brass;
  g.lineWidth = s * 0.035;
  g.strokeRect(o - m, o - m, s * 8 + 2 * m, s * 8 + 2 * m);
}

// temas gölgesi: taşın altında yumuşak koyuluk; taş havalandıkça genişleyip silinir
let blobTex = null;
const blobGeo = new THREE.PlaneGeometry(1, 1);
blobGeo.rotateX(-Math.PI / 2);
export function contactShadow() {
  if (!blobTex) {
    const c = makeCanvas(128, 128);
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 22, 64, 64, 64);
    gr.addColorStop(0, 'rgba(22,18,14,0.75)');
    gr.addColorStop(0.45, 'rgba(22,18,14,0.3)');
    gr.addColorStop(1, 'rgba(22,18,14,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    blobTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(blobGeo, new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false }));
  m.renderOrder = 2;
  return m;
}
export function placeContact(m, x, y, z, radius, scale) {
  const lift = Math.max(0, y);
  m.visible = scale > 0.05;
  m.position.set(x, 0.007, z);
  const d = radius * 2 * 1.5 * scale * (1 + lift * 0.9);
  m.scale.set(d, 1, d);
  m.material.opacity = clamp(1 - lift * 1.5) * scale;
}

// cilalı tahta: sahnenin y = 0 düzlemine göre yansıması yarı çözünürlükte çizilir, tahtanın üstüne açıya bağlı eklenir
export class BoardReflection {
  constructor(size, w, h) {
    this.target = new THREE.WebGLRenderTarget(Math.round(w / 2), Math.round(h / 2), { type: THREE.HalfFloatType, samples: 0 });
    this.cam = new THREE.PerspectiveCamera();
    this.res = new THREE.Vector2(w, h);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { tRef: { value: this.target.texture }, uRes: { value: this.res }, uK: { value: Q2.reflect } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tRef; uniform vec2 uRes; uniform float uK; varying vec3 vW;
        void main(){
          vec2 uv = gl_FragCoord.xy / uRes; uv.x = 1.0 - uv.x;
          vec2 p = 2.2 / uRes; vec4 c = vec4(0.0); // hafif pürüzlü cila: 9 örnekli bulanıklık
          for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) c += texture2D(tRef, uv + vec2(float(i),float(j))*p*1.6);
          c /= 9.0;
          vec3 v = normalize(cameraPosition - vW);
          float f = mix(0.55, 1.0, pow(1.0 - v.y, 2.0));
          float a = c.a * uK * f;
          gl_FragColor = vec4(c.a > 0.001 ? c.rgb / c.a : vec3(0.0), a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), this.mat);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = 0.006;
    this.mesh.renderOrder = 1.5;
  }

  // yalnızca taşlar (katman 1) yansır
  render(renderer, scene, camera) {
    const c = this.cam;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    c.position.set(camera.position.x, -camera.position.y, camera.position.z);
    c.up.set(0, -1, 0);
    c.lookAt(camera.position.x + dir.x, -camera.position.y - dir.y, camera.position.z + dir.z);
    c.projectionMatrix.copy(camera.projectionMatrix);
    c.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    c.layers.set(1);
    c.updateMatrixWorld();
    const bg = scene.background;
    const auto = renderer.shadowMap.autoUpdate;
    scene.background = null;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, c);
    renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = auto;
    scene.background = bg;
  }
}

// kadrajın kenarlarında hafif karartma (2B katmanda, yazıların altında)
let vig = null;
export function drawVignette(g, w, h) {
  if (!vig || vig.width !== w) {
    vig = makeCanvas(w, h);
    const v = vig.getContext('2d');
    v.translate(w / 2, h * 0.47); v.scale(1, h / w);
    const gr = v.createRadialGradient(0, 0, w * 0.36, 0, 0, w * 0.74);
    gr.addColorStop(0, 'rgba(18,14,20,0)');
    gr.addColorStop(1, 'rgba(18,14,20,0.42)');
    v.fillStyle = gr; v.fillRect(-w, -w, 2 * w, 2 * w);
  }
  g.drawImage(vig, 0, 0);
}
