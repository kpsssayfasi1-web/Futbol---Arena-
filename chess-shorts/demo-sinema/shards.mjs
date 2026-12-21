// Kırılma: taş kabukları (üçgen kümeleri) ve cam karo parçaları (2B Voronoi). Hareket kapalı formda: u anında konum hesaplanır,
// bu yüzden zaman geri sarılabilir.
import * as THREE from 'three';
import { rng } from './util.mjs';

const VERT_PARS = `
attribute vec3 aC; attribute vec3 aV; attribute vec4 aS; uniform float uT; uniform float uG; uniform float uFloor; uniform vec3 uKick;
mat3 rotA(vec3 a,float g){float c=cos(g),s=sin(g),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
float flightT(){ float v=aV.y+uKick.y; float h=max(aC.y-uFloor,0.); float tl=(v+sqrt(v*v+2.*uG*h))/uG; return min(uT,tl); }
`;
export function shatterPatch(sh, U) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = VERT_PARS + sh.vertexShader
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      float ft=flightT(); mat3 RR=rotA(aS.xyz,aS.w*ft); objectNormal=RR*objectNormal;`)
    .replace('#include <begin_vertex>', `
      float ft2=flightT(); mat3 RR2=rotA(aS.xyz,aS.w*ft2);
      vec3 VV=aV+uKick; vec3 cc=aC+VV*ft2+vec3(0.,-.5*uG*ft2*ft2,0.);
      vec3 transformed=cc+RR2*(position-aC);`);
}
export function shatterDepth(U) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = VERT_PARS + sh.vertexShader.replace('#include <begin_vertex>', `
      float ft2=flightT(); mat3 RR2=rotA(aS.xyz,aS.w*ft2);
      vec3 cc=aC+(aV+uKick)*ft2+vec3(0.,-.5*uG*ft2*ft2,0.); vec3 transformed=cc+RR2*(position-aC);`);
  };
  return m;
}
const unit = (r) => { const z = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; };

export function shellFromGeometry(geo, n, seed) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const r = rng(seed), pos = g.attributes.position, tri = pos.count / 3;
  const seeds = [];
  for (let i = 0; i < n; i++) { const k = Math.floor(r() * tri) * 3; seeds.push([pos.getX(k), pos.getY(k), pos.getZ(k)]); }
  const own = new Int32Array(tri), sum = seeds.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < tri; i++) {
    let c = [0, 0, 0];
    for (let v = 0; v < 3; v++) { c[0] += pos.getX(i * 3 + v) / 3; c[1] += pos.getY(i * 3 + v) / 3; c[2] += pos.getZ(i * 3 + v) / 3; }
    let b = 1e9, o = 0;
    seeds.forEach((s, j) => { const d = (s[0] - c[0]) ** 2 + (s[1] - c[1]) ** 2 + (s[2] - c[2]) ** 2; if (d < b) { b = d; o = j; } });
    own[i] = o; const q = sum[o]; q[0] += c[0]; q[1] += c[1]; q[2] += c[2]; q[3]++;
  }
  const V = seeds.map((_, j) => {
    const q = sum[j], c = q[3] ? [q[0] / q[3], q[1] / q[3], q[2] / q[3]] : [0, 0, 0];
    const L = Math.hypot(c[0], c[2]) + 0.05, sp = 0.8 + r() * 1.7;
    const v = [c[0] / L * sp + (r() - 0.5) * 0.8, 0.6 + r() * 2.0 + c[1] * 0.9, c[2] / L * sp + (r() - 0.5) * 0.8];
    return { c, v, a: unit(r), w: (r() - 0.5) * 22 };
  });
  return attach(g, (i) => V[own[Math.floor(i / 3)]]);
}
function attach(g, f) {
  const n = g.attributes.position.count, C = new Float32Array(n * 3), VV = new Float32Array(n * 3), S = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const p = f(i); C.set(p.c, i * 3); VV.set(p.v, i * 3); S.set([...p.a, p.w], i * 4); }
  g.setAttribute('aC', new THREE.BufferAttribute(C, 3)); g.setAttribute('aV', new THREE.BufferAttribute(VV, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4));
  return g;
}

function clip(poly, nx, ny, d) { // nx*x+ny*y<=d
  const o = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = nx * a[0] + ny * a[1] - d, db = nx * b[0] + ny * b[1] - d;
    if (da <= 0) o.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return o;
}
// merkez karo (cx,cz) çevresindeki 3x3 karo: parçalar. dark: 0/1 renk özniteliği
export function tileShards(cx, cz, H, seed, half, isDark) {
  const r = rng(seed), P = [], N = [], C = [], V = [], S = [], D = [];
  for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) {
    const ox = cx + gx, oz = cz + gz, mid = gx === 0 && gz === 0, cnt = mid ? 34 : 14;
    const seeds = [];
    for (let i = 0; i < cnt; i++) {
      let x = (r() - 0.5) * 2 * half, z = (r() - 0.5) * 2 * half;
      if (mid) { const a = r() * 6.283, q = Math.pow(r(), 0.8) * 0.62; x = Math.cos(a) * q; z = Math.sin(a) * q; }
      else { x -= gx * r() * 0.25; z -= gz * r() * 0.25; }
      seeds.push([x, z]);
    }
    seeds.forEach((s, i) => {
      let poly = [[-half, -half], [half, -half], [half, half], [-half, half]];
      seeds.forEach((q, j) => { if (i === j || !poly.length) return; const nx = q[0] - s[0], ny = q[1] - s[1]; poly = clip(poly, nx, ny, (q[0] ** 2 + q[1] ** 2 - s[0] ** 2 - s[1] ** 2) / 2); });
      if (poly.length < 3) return;
      let mx = 0, mz = 0; poly.forEach((p) => { mx += p[0] / poly.length; mz += p[1] / poly.length; });
      const wx = ox + mx - cx, wz = oz + mz - cz, dist = Math.hypot(wx, wz) + 0.12;
      const f = Math.max(0, 1.62 - dist) / 1.5; const sp = f * f;
      const v = [wx / dist * (1.0 + r() * 4.2) * sp, (2.2 + r() * 9.5) * sp * (dist < 0.75 ? 1 : 0.8), wz / dist * (1.0 + r() * 4.2) * sp];
      const info = [[ox + mx, -H / 2, oz + mz], v, [...unit(r), (r() - 0.5) * 26 * Math.sqrt(sp)]];
      const put = (p, n) => { P.push(...p); N.push(...n); C.push(...info[0]); V.push(...info[1]); S.push(...info[2]); D.push(isDark(ox, oz) ? 1 : 0); };
      const W = poly.map((p) => [ox + mx + (p[0] - mx) * 0.985, oz + mz + (p[1] - mz) * 0.985]);
      for (let k = 1; k < W.length - 1; k++) {
        put([W[0][0], 0, W[0][1]], [0, 1, 0]); put([W[k + 1][0], 0, W[k + 1][1]], [0, 1, 0]); put([W[k][0], 0, W[k][1]], [0, 1, 0]);
        put([W[0][0], -H, W[0][1]], [0, -1, 0]); put([W[k][0], -H, W[k][1]], [0, -1, 0]); put([W[k + 1][0], -H, W[k + 1][1]], [0, -1, 0]);
      }
      for (let k = 0; k < W.length; k++) {
        const a = W[k], b = W[(k + 1) % W.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, n = [dz / l, 0, -dx / l];
        put([a[0], 0, a[1]], n); put([b[0], 0, b[1]], n); put([b[0], -H, b[1]], n); put([a[0], 0, a[1]], n); put([b[0], -H, b[1]], n); put([a[0], -H, a[1]], n);
      }
    });
  }
  const g = new THREE.BufferGeometry(), at = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
  at('position', P, 3); at('normal', N, 3); at('aC', C, 3); at('aV', V, 3); at('aS', S, 4); at('aDark', D, 1);
  return g;
}
