// Biriktirme, ışıma (bloom) ve son renk
import * as THREE from 'three';
import { W, H } from '../renderer3d/util.js';
export function buildPost(R) {
  const half = { type: THREE.HalfFloatType, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const sub = new THREE.WebGLRenderTarget(W, H, half), acc = new THREE.WebGLRenderTarget(W, H, { ...half, depthBuffer: false });
  const bl = [0, 1, 2, 3, 4].map((i) => [0, 1].map(() => new THREE.WebGLRenderTarget(W >> (i + 1), H >> (i + 1), { ...half, depthBuffer: false })));
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const sm = (uniforms, fragmentShader, extra = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.0,1.0); }', fragmentShader, depthTest: false, depthWrite: false, ...extra });
  const addM = sm({ s: { value: sub.texture }, w: { value: 0 } }, 'uniform sampler2D s; uniform float w; varying vec2 u; void main(){ gl_FragColor=vec4(min(texture2D(s,u).rgb,vec3(10.0))*w,1.0); }', { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const blurM = sm({ s: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, 'uniform sampler2D s; uniform vec2 d; uniform float th; varying vec2 u; void main(){ vec3 c=vec3(0.0); float W=0.0; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/14.0); vec3 q=texture2D(s,u+d*float(i)).rgb; float l=max(q.r,max(q.g,q.b)); q*=th>0.0?smoothstep(th,th*2.4,l):1.0; c+=q*g; W+=g; } gl_FragColor=vec4(c/W,1.0); }');
  const fin = sm({ a: { value: acc.texture }, b0: { value: bl[0][0].texture }, b1: { value: bl[1][0].texture }, b2: { value: bl[2][0].texture }, b3: { value: bl[3][0].texture }, b4: { value: bl[4][0].texture }, seed: { value: 0 }, flash: { value: 0 } }, `
    uniform sampler2D a,b0,b1,b2,b3,b4; uniform float seed,flash; varying vec2 u;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32+seed); return fract(p.x*p.y); }
    vec3 film(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
    void main(){ vec3 c=texture2D(a,u).rgb;
      c+=0.16*texture2D(b0,u).rgb+0.17*texture2D(b1,u).rgb+0.17*texture2D(b2,u).rgb+0.16*texture2D(b3,u).rgb+0.15*texture2D(b4,u).rgb;
      vec2 q=(u-vec2(0.5,0.46))*vec2(0.8,1.0); c*=1.0-0.55*smoothstep(0.30,0.80,length(q)); c*=1.0+flash;
      float m=max(c.r,max(c.g,c.b)); c=mix(c,vec3(m),0.06*smoothstep(1.0,5.0,m)); // çok parlak renk beyaza kayar
      c=film(c); float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,1.10); c=mix(c,c*vec3(0.92,0.98,1.09),(1.0-smoothstep(0.0,0.3,l))*0.5);
      c=pow(c,vec3(1.0/2.2)); c+=(h(gl_FragCoord.xy*0.37+seed)-0.5)*0.014; gl_FragColor=vec4(c,1.0); }`);
  const pass = (m, target) => { quad.material = m; R.setRenderTarget(target); R.render(qs, qc); };
  return {
    sub,
    begin(N) { R.setRenderTarget(acc); R.setClearColor(0, 1); R.clear(); addM.uniforms.w.value = 1 / N; },
    add() { const ac = R.autoClear; R.autoClear = false; pass(addM, acc); R.autoClear = ac; },
    finish(t, flash) {
      let src = acc.texture; const u = blurM.uniforms;
      bl.forEach(([p, q], i) => { const w = W >> (i + 1), h = H >> (i + 1); u.th.value = i === 0 ? 0.85 : 0; u.s.value = src; u.d.value.set(1.2 / w, 0); pass(blurM, q); u.th.value = 0; u.s.value = q.texture; u.d.value.set(0, 1.2 / h); pass(blurM, p); src = p.texture; });
      fin.uniforms.seed.value = (t * 13.7) % 1; fin.uniforms.flash.value = flash; pass(fin, null);
    },
  };
}
