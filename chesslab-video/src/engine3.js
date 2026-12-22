// three.js motoru (19 Aralık 2026, kanal sahibinin isteği: "three.js kurulumunu yap, videoyu oradan üretmeye bak").
// engine.js'teki Renderer ile aynı arayüz: new Renderer3(canvas), setLabels(cv), render(st,cam,theme) -> VP, .gl
// Aynı taş geometrisi (engine.js: pawnG ... kingG), aynı sahne durumu (scene.js / fx.js), aynı tema renkleri.
// Farkı: fiziksel tabanlı malzeme (cila katmanı, ortam yansıması), yumuşak gölge, ekran uzayı tahta yansıması.
// Parlama yok (kilitli kural 2): ışık izi, bloom, flaş eklenmez; işaretler tahta dokusuna mat boyanır.
// Sayfada THREE global olmalı (render/page.html varsayılan olarak three.module.js yükler; ?engine=old eski motor).

const E3 = 4.62;          // tahta üst yüzeyinin yarı genişliği (engine.js ile aynı)
const TEX3 = 2048;        // tahta dokusu çözünürlüğü

function geoFromG(g) {
  const T = THREE, b = new T.BufferGeometry();
  b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
  b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
  b.computeBoundingSphere();
  return b;
}
const lin2s = v => Math.round(255 * Math.pow(clamp(v, 0, 1), 1 / 2.2));
const css3 = (c, a = 1) => `rgba(${lin2s(c[0])},${lin2s(c[1])},${lin2s(c[2])},${a})`;
// değer gürültüsü (engine.js GROUND_FS ile aynı)
function h21js(x, y) { let px = x * 123.34, py = y * 456.21; px -= Math.floor(px); py -= Math.floor(py); const d = px * (px + 45.32) + py * (py + 45.32); px += d; py += d; const v = px * py; return v - Math.floor(v); }
function vnjs(x, y) { const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = h21js(ix, iy), b = h21js(ix + 1, iy), c = h21js(ix, iy + 1), d = h21js(ix + 1, iy + 1); return lerp(lerp(a, b, fx), lerp(c, d, fx), fy); }
function fbmjs(x, y) { let s = 0, a = .5; for (let i = 0; i < 4; i++) { s += a * vnjs(x, y); x *= 2.03; y *= 2.03; a *= .5; } return s; }

// Narkowicz ACES (engine.js outc ile aynı eğri)
function patchToneMap3() {
  const T = THREE; if (T.ShaderChunk.__cl) return;
  T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(
    'vec3 CustomToneMapping( vec3 color ) { return color; }',
    'vec3 CustomToneMapping( vec3 color ) { vec3 x = color * toneMappingExposure; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }');
  T.ShaderChunk.__cl = 1;
}

class Renderer3 {
  constructor(canvas) {
    const T = THREE; patchToneMap3();
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, stencil: false, alpha: false });
    r.setPixelRatio(1); r.setSize(canvas.width, canvas.height, false);
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.CustomToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.autoClear = false;
    this.gl = r.getContext(); this.W = canvas.width; this.H = canvas.height;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(30, this.W / this.H, 0.3, 120);
    // ortam: koyu degrade + üç yumuşak ışık kutusu (engine.js env())
    const envS = new T.Scene();
    envS.add(new T.Mesh(new T.SphereGeometry(50, 64, 32), new T.ShaderMaterial({ side: T.BackSide, vertexShader:
      'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:
      `varying vec3 vD;void main(){vec3 r=normalize(vD);vec3 c=mix(vec3(.012,.016,.03),vec3(.06,.07,.1),smoothstep(-.2,.9,r.y));
       c+=vec3(1.,.95,.86)*smoothstep(.86,.975,dot(r,normalize(vec3(-.5,.9,.55))))*3.2;
       c+=vec3(.7,.82,1.)*smoothstep(.92,.985,dot(r,normalize(vec3(.95,.3,.25))))*1.6;
       c+=vec3(.55,.65,.9)*smoothstep(.82,.97,dot(r,normalize(vec3(.05,.45,-1.))))*1.3;gl_FragColor=vec4(c,1.);}` })));
    const pm = new T.PMREMGenerator(r); this.scene.environment = pm.fromScene(envS, 0.02).texture; pm.dispose();
    this.scene.environmentIntensity = 0.45;
    // ışıklar (engine.js: ana ışık, dolgu, ortam)
    const L = norm([-0.55, 1.0, 0.6]); this.Ldir = L;
    const key = this.key = new T.DirectionalLight(new T.Color(1, .95, .88), 1.25 * Math.PI);
    key.position.set(L[0] * 18, L[1] * 18, L[2] * 18); key.castShadow = true;
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.015; key.shadow.radius = 2; key.shadow.blurSamples = 12;
    this.scene.add(key, key.target);
    const fill = new T.DirectionalLight(new T.Color(.75, .85, 1), .22 * Math.PI); fill.position.set(.8, .35, .6); this.scene.add(fill);
    this.hemi = new T.HemisphereLight(new T.Color(.16, .18, .24), new T.Color(.05, .045, .04), 0.75 * Math.PI); this.scene.add(this.hemi);
    // ortak tek tip değişkenler (spot / karartma: kingFx6)
    this.U = { uSpot: { value: new T.Vector4(0, 0, 3, 0) }, uSpotC: { value: new T.Vector3(1, .9, .7) }, uDim: { value: 0 } };
    this.geos = { p: geoFromG(pawnG()), r: geoFromG(rookG()), n: geoFromG(knightG()), b: geoFromG(bishopG()), q: geoFromG(queenG()), k: geoFromG(kingG()) };
    this.pieceGroup = new T.Group(); this.scene.add(this.pieceGroup); this.pool = [];
    // zemin: masa, tahta yanları, tahta üstü
    this.tableTex = this.makeTableTex();
    this.table = new T.Mesh(new T.PlaneGeometry(120, 120), this.patch(new T.MeshLambertMaterial({ map: this.tableTex }), 'ground'));
    this.table.rotation.x = -Math.PI / 2; this.table.position.y = -0.32; this.table.receiveShadow = true; this.scene.add(this.table);
    this.sideMat = this.patch(new T.MeshPhysicalMaterial({ color: 0x2a1a0f, roughness: .35, clearcoat: .5, clearcoatRoughness: .25 }), 'ground');
    const side = new T.Mesh(new T.BoxGeometry(2 * E3, 0.32, 2 * E3), this.sideMat); side.position.y = -0.16 - 0.0005; side.receiveShadow = true; this.scene.add(side);
    this.boardCv = document.createElement('canvas'); this.boardCv.width = this.boardCv.height = TEX3; this.bx = this.boardCv.getContext('2d');
    this.boardTex = new T.CanvasTexture(this.boardCv); this.boardTex.colorSpace = T.SRGBColorSpace; this.boardTex.anisotropy = 8;
    this.boardTex.generateMipmaps = true; this.boardTex.minFilter = T.LinearMipmapLinearFilter;
    this.reflRT = new T.WebGLRenderTarget(this.W, this.H, { type: T.HalfFloatType, samples: 4 });
    this.boardU = { tRefl: { value: this.reflRT.texture }, uRes: { value: new T.Vector2(this.W, this.H) }, uReflOn: { value: 1 } };
    this.boardMat = this.patch(new T.MeshPhysicalMaterial({ map: this.boardTex, roughness: .16, metalness: 0, clearcoat: .55, clearcoatRoughness: .1, envMapIntensity: .9 }), 'board');
    this.top = new T.Mesh(new T.PlaneGeometry(2 * E3, 2 * E3), this.boardMat); this.top.rotation.x = -Math.PI / 2; this.top.receiveShadow = true; this.scene.add(this.top);
    // oklar ve tozlar (engine.js FX/PT gölgelendiricileri, ton eşlemesiz: aynı renk)
    this.fxGeo = new T.BufferGeometry();
    // DoubleSide: ok gövdesinin üçgen yönü uçtakinin tersidir, tek yüzde gövde çizilmez
    this.fxMesh = new T.Mesh(this.fxGeo, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: { value: 0 } },
      vertexShader: 'attribute vec4 aC;attribute vec2 aU;varying vec4 vC;varying vec2 vU;void main(){vC=aC;vU=aU;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uT;varying vec4 vC;varying vec2 vU;void main(){float ax=abs(vU.x);float e=1.-smoothstep(.8,1.,ax);vec3 c=vC.rgb;float al=vC.a*e;
        if(vU.y>=0.){float f=fract((vU.y-uT*1.4)*2.2);float band=smoothstep(.0,.06,f)*(1.-smoothstep(.42,.5,f));c*=1.-band*.28;al*=mix(.35,1.,smoothstep(.28,.75,vU.y));}
        c*=mix(1.,.72,smoothstep(.72,.95,ax));gl_FragColor=vec4(c,al);}` }));
    this.fxMesh.frustumCulled = false; this.fxMesh.renderOrder = 5; this.scene.add(this.fxMesh);
    const ptMat = (add) => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending,
      blendSrc: T.OneFactor, blendDst: add ? T.OneFactor : T.OneMinusSrcAlphaFactor, uniforms: { uPx: { value: this.H } },
      vertexShader: 'attribute vec4 aC;attribute vec2 aU;uniform float uPx;varying vec4 vC;void main(){vC=aC;vec4 c=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position=c;gl_PointSize=uPx*aU.x/c.w;}',
      fragmentShader: 'varying vec4 vC;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=exp(-r*r*18.);gl_FragColor=vec4(vC.rgb*a*vC.a,a*vC.a);}' });
    this.ptDark = new T.Points(new T.BufferGeometry(), ptMat(false)); this.ptAdd = new T.Points(new T.BufferGeometry(), ptMat(true));
    for (const p of [this.ptDark, this.ptAdd]) { p.frustumCulled = false; p.renderOrder = 6; this.scene.add(p); }
    this.labCv = null; this.baseCache = new Map(); this.matCache = new Map();
  }

  // ---- malzeme yaması: dünya konumu, spot, yansıma, kenar ışığı, renk tonu ----
  patch(mat, kind) {
    const U = this.U, self = this; mat.userData.u = {};
    if (kind === 'piece') Object.assign(mat.userData.u, { uMir: { value: 0 }, uRim: { value: new THREE.Vector3() }, uHiC: { value: new THREE.Vector3() }, uTint: { value: new THREE.Vector4() } });
    if (kind === 'board') Object.assign(mat.userData.u, this.boardU);
    mat.customProgramCacheKey = () => 'cl_' + kind;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, mat.userData.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
      let pre = 'varying vec3 vWP;uniform vec4 uSpot;uniform vec3 uSpotC;uniform float uDim;\nvec3 spotMul(vec2 xz){float d=length(xz-uSpot.xy);float f=exp(-d*d/(uSpot.z*uSpot.z));return vec3(1.-uDim*(1.-f))+uSpotC*f*uSpot.w;}\n';
      let post = '';
      if (kind === 'piece') {
        pre += 'uniform float uMir;uniform vec3 uRim,uHiC;uniform vec4 uTint;\n';
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'void main() {\nif(uMir<.5&&vWP.y<-.004)discard;if(uMir>.5&&vWP.y>.004)discard;');
        post = `{vec3 Vv=normalize(vViewPosition);float nv=max(dot(normal,Vv),0.);vec3 rd=normalize((viewMatrix*vec4(0.,.4,-1.,0.)).xyz);
          outgoingLight+=uRim*pow(1.-nv,2.5)*smoothstep(-.3,.6,dot(normal,rd));
          float dl=max(dot(normal,directionalLights[0].direction),0.);outgoingLight=mix(outgoingLight,uTint.rgb*(.2+.75*dl),uTint.a);
          outgoingLight*=spotMul(vWP.xz);outgoingLight+=uHiC*.03+uHiC*pow(1.-nv,3.5)*2.4;}`;
        post += '\n#include <opaque_fragment>\nif(uMir>.5)gl_FragColor.a=.2*exp(-abs(vWP.y)*2.2);';
      } else if (kind === 'board') {
        pre += 'uniform sampler2D tRefl;uniform vec2 uRes;uniform float uReflOn;\n';
        post = 'outgoingLight*=spotMul(vWP.xz);\n#include <opaque_fragment>\n{vec4 rf=texture2D(tRefl,gl_FragCoord.xy/uRes);gl_FragColor.rgb=mix(gl_FragColor.rgb,rf.rgb,rf.a*uReflOn);}';
      } else post = 'outgoingLight*=spotMul(vWP.xz);\n#include <opaque_fragment>';
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + pre).replace('#include <opaque_fragment>', post);
    };
    return mat;
  }
  pieceMat(c) {
    const T = THREE;
    const m = c === 'w'
      ? new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: .45, clearcoatRoughness: .22, sheen: .25, sheenRoughness: .6, envMapIntensity: .8 })
      : new T.MeshPhysicalMaterial({ roughness: .2, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: 1.25 });
    return this.patch(m, 'piece');
  }
  slot(i) {
    while (this.pool.length <= i) { const m = new THREE.Mesh(this.geos.p, this.pieceMat('w')); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; this.pieceGroup.add(m); this.pool.push(m); }
    return this.pool[i];
  }

  // ---- dokular ----
  setLabels(cv) { this.labCv = cv; this.baseCache.clear(); }
  makeTableTex() {
    const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); const im = x.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const wx = (i / S - .5) * 120, wz = (j / S - .5) * 120, r = Math.hypot(wx, wz); const pool = Math.exp(-r * r / 70);
      const edge = Math.max(Math.abs(wx), Math.abs(wz)); const bsh = 1 - .6 * sstep(5.6, 4.4, edge); const v = (.25 + .95 * pool) * bsh * (.92 + .08 * vnjs(wx * 6, wz * 6));
      const k = (j * S + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = lin2s(Math.min(1, v * .85)); im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  // tema başına bir kez: kareler (damar / mermer), çerçeve ahşabı, kakma çizgileri, koordinat harfleri
  boardBase(theme) {
    if (this.baseCache.has(theme)) return this.baseCache.get(theme);
    const S = TEX3, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); const im = x.createImageData(S, S); const d = im.data;
    let lab = null; if (this.labCv) { const lx = this.labCv.getContext('2d'); lab = lx.getImageData(0, 0, this.labCv.width, this.labCv.height); }
    const LW = this.labCv ? this.labCv.width : 1;
    for (let j = 0; j < S; j++) { const z = (j + .5) / S * 2 * E3 - E3;
      for (let i = 0; i < S; i++) { const xw = (i + .5) / S * 2 * E3 - E3; let c;
        if (Math.abs(xw) < 4 && Math.abs(z) < 4) {
          const f = Math.floor(xw + 4), rk = Math.floor(4 - z); const dk = (f + rk) % 2 === 0; const base = dk ? theme.dark : theme.light;
          let k = 1; if (theme.grain) k *= lerp(1, .86 + .24 * fbmjs(xw * 1.3 + f * 7.1, z * 14 + rk * 3.3), theme.grain);
          if (theme.marble) k *= lerp(1, .85 + .3 * fbmjs(xw * 2.2 + fbmjs(xw * 4, z * 4) * 2, z * 2.2 + fbmjs(xw * 4, z * 4) * 2), theme.marble);
          const fx = xw + 4 - Math.floor(xw + 4), fz = z + 4 - Math.floor(z + 4); const e = Math.min(fx, 1 - fx, fz, 1 - fz); k *= .92 + .08 * sstep(0, .03, e);
          c = [base[0] * k, base[1] * k, base[2] * k];
        } else {
          const ax = Math.abs(xw), az = Math.abs(z); const gp = ax > az ? [z, xw] : [xw, z];
          const w = fbmjs(gp[0] * 1.2, gp[1] * 22 + fbmjs(gp[0] * .6, gp[1] * 3) * 4); const q = sstep(.25, .75, w);
          c = [lerp(theme.wood2[0], theme.wood[0], q), lerp(theme.wood2[1], theme.wood[1], q), lerp(theme.wood2[2], theme.wood[2], q)];
          const m = Math.max(ax, az); const il = clamp(sstep(.035, 0, Math.abs(m - 4.09)) + sstep(.025, 0, Math.abs(m - 4.53)) * .8, 0, 1);
          c = c.map((v, n) => lerp(v, theme.inlay[n], il));
          if (lab) { const u = clamp(Math.floor((xw / 9.2 + .5) * LW), 0, LW - 1), v = clamp(Math.floor((z / 9.2 + .5) * LW), 0, LW - 1); const a = lab.data[(v * LW + u) * 4 + 3] / 255; if (a > 0) c = c.map((vv, n) => lerp(vv, theme.inlay[n] * 1.15, a)); }
          if (m >= 4) { const s = 1 - .35 * sstep(4.04, 4.0, m); c = c.map(v => v * s); }
        }
        const k4 = (j * S + i) * 4; d[k4] = lin2s(c[0]); d[k4 + 1] = lin2s(c[1]); d[k4 + 2] = lin2s(c[2]); d[k4 + 3] = 255; } }
    x.putImageData(im, 0, 0); this.baseCache.set(theme, cv); return cv;
  }
  // her kare: taban + ışıklı kareler, işaretler, iz, halkalar, taş altı temas gölgesi
  paintBoard(st, theme, pcs) {
    const x = this.bx, S = TEX3, k = S / (2 * E3); const P = (wx, wz) => [(wx + E3) * k, (wz + E3) * k];
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(this.boardBase(theme), 0, 0);
    if (st.sweep) { const zz = st.sweep.z; if (zz > -E3) { x.save(); x.beginPath(); x.rect(0, 0, S, Math.min(S, (zz + E3) * k)); x.clip(); x.drawImage(this.boardBase(st.sweep.theme), 0, 0); x.restore(); } }
    for (const h of (st.hl || []).slice(-16)) { const fx = Math.floor(h.x + 4), rk = Math.floor(4 - h.z); const [a, b] = P(fx - 4, 4 - rk - 1);
      const al = Math.min(h.a, 1); x.fillStyle = css3(h.c, al * .62); x.fillRect(a, b, k, k);
      x.strokeStyle = css3(h.c, al * .35); x.lineWidth = k * .12; x.strokeRect(a + k * .06, b + k * .06, k * .88, k * .88); }
    // temas gölgesi (engine.js: taşın altındaki yumuşak kararma)
    x.globalCompositeOperation = 'multiply';
    for (const p of pcs) { if (!(p.y < 1.2 && p.y > -0.05 && !p.tilt)) continue; const s = clamp(1 - p.y / .9, 0, 1) * (p.type === 'p' ? .8 : 1) * (p.s ?? 1); if (s <= 0) continue;
      const [a, b] = P(p.x, p.z); const g = x.createRadialGradient(a, b, 0, a, b, .75 * k); const dd = 1 - .5 * s;
      g.addColorStop(0, `rgb(${255 * dd | 0},${255 * dd | 0},${255 * dd | 0})`); g.addColorStop(.45, `rgb(${255 * (1 - .22 * s) | 0},${255 * (1 - .22 * s) | 0},${255 * (1 - .22 * s) | 0})`); g.addColorStop(1, '#fff');
      x.fillStyle = g; x.beginPath(); x.arc(a, b, .75 * k, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    for (const m of (st.marks || []).slice(0, 24)) { const [a, b] = P(m.x, m.z); const r = (m.r ?? (m.type === 1 ? .49 : .17)) * k; if (r <= .5) continue;
      if (m.type === 2) { x.fillStyle = css3((st.trail && st.trail.c) || PATHC, m.a); x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
      else if (m.type === 0) { x.fillStyle = `rgba(0,0,0,${m.a * .5})`; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
      else { const col = m.type === 1 ? null : (m.type === 3 ? (st.trail && st.trail.c) || PATHC : [.55, .05, .04]); const w = (m.type === 1 ? .055 : .07) * k;
        x.strokeStyle = col ? css3(col, m.a) : `rgba(0,0,0,${m.a * .5})`; x.lineWidth = w; x.beginPath(); x.arc(a, b, Math.max(.5, r - w / 2 - .006 * k), 0, 7); x.stroke(); } }
    const TR = st.trail; if (TR && TR.a > 0) { const [a, b] = P(TR.x0, TR.z0), [c, d] = P(TR.x1, TR.z1); x.strokeStyle = css3(TR.c, TR.a); x.lineWidth = .125 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
    x.globalCompositeOperation = 'lighter';
    for (const rg of (st.rings || []).slice(-12)) { const [a, b] = P(rg.x, rg.z); x.strokeStyle = css3(rg.c, Math.min(1, rg.a)); x.lineWidth = .07 * k; x.beginPath(); x.arc(a, b, rg.r * k, 0, 7); x.stroke(); }
    x.globalCompositeOperation = 'source-over';
    this.boardTex.needsUpdate = true;
  }

  render(st, cam, theme, vp) {
    const T = THREE, r = this.r; const [vx, vy, vw, vh] = vp || [0, 0, this.W, this.H];
    const pcs = st.pieces.filter(p => p.visible !== false);
    // tema renkleri
    if (this.curTheme !== theme) { this.curTheme = theme; const w = theme.wood, w2 = theme.wood2; this.sideMat.color.setRGB((w[0] + w2[0]) * .45, (w[1] + w2[1]) * .45, (w[2] + w2[2]) * .45);
      this.table.material.color.setRGB(theme.table[0], theme.table[1], theme.table[2]); r.toneMappingExposure = theme.exp || 1; }
    const SP = st.spot || { x: 0, z: 0, r: 3, i: 0, c: [1, .9, .7], dim: 0 };
    this.U.uSpot.value.set(SP.x, SP.z, SP.r, SP.i); const sc = SP.c || [1, .9, .7]; this.U.uSpotC.value.set(sc[0], sc[1], sc[2]); this.U.uDim.value = SP.dim || 0;
    // taşlar
    const all = pcs.concat((st.ghosts || []).map(g => Object.assign({ ghost: true }, g)));
    all.forEach((p, i) => { const m = this.slot(i); m.visible = true; m.geometry = this.geos[p.type];
      const want = p.c === 'w' ? 'w' : 'b'; if (m.userData.c !== want) { m.userData.mats = m.userData.mats || {}; m.material = m.userData.mats[want] || (m.userData.mats[want] = this.pieceMat(want)); m.userData.c = want; }
      const mt = theme[p.c === 'w' ? 'white' : 'black'], u = m.material.userData.u;
      m.material.color.setRGB(mt.alb[0], mt.alb[1], mt.alb[2]); u.uRim.value.set(mt.rim[0], mt.rim[1], mt.rim[2]);
      const hc = p.hic || (p.ghost ? [.12, .08, .02] : [0, 0, 0]); u.uHiC.value.set(hc[0], hc[1], hc[2]); const tn = p.tint || [0, 0, 0, 0]; u.uTint.value.set(tn[0], tn[1], tn[2], tn[3]);
      m.material.transparent = !!p.ghost; m.material.opacity = p.ghost ? p.alpha : 1; m.castShadow = !p.ghost;
      m.matrix.fromArray(Renderer.prototype.pieceModel.call(null, p)); m.matrixWorldNeedsUpdate = true; });
    for (let i = all.length; i < this.pool.length; i++) this.pool[i].visible = false;
    this.paintBoard(st, theme, pcs);
    // kamera (engine.js ile aynı izdüşüm)
    const C = this.cam; C.fov = cam.fov; C.aspect = vw / vh; C.updateProjectionMatrix(); const up = cam.up || [0, 1, 0];
    C.position.set(cam.eye[0], cam.eye[1], cam.eye[2]); C.up.set(up[0], up[1], up[2]); C.lookAt(cam.tgt[0], cam.tgt[1], cam.tgt[2]); C.updateMatrixWorld();
    const VP = M4.mul(M4.persp(cam.fov * Math.PI / 180, vw / vh, 0.3, 120), M4.lookAt(cam.eye, cam.tgt, up)); this.lastVP = VP;
    // oklar ve tozlar
    const setBuf = (obj, arr) => { const g = obj.geometry; if (!arr.length) { obj.visible = false; return; } obj.visible = true;
      let ib = g.userData.ib; if (!ib || ib.array.length < arr.length) { if (ib) g.dispose(); const cap = Math.max(9 * 512, arr.length * 2); ib = g.userData.ib = new T.InterleavedBuffer(new Float32Array(cap), 9); ib.setUsage(T.DynamicDrawUsage);
        g.setAttribute('position', new T.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('aC', new T.InterleavedBufferAttribute(ib, 4, 3)); g.setAttribute('aU', new T.InterleavedBufferAttribute(ib, 2, 7)); }
      ib.array.set(arr); ib.needsUpdate = true; g.setDrawRange(0, arr.length / 9); };
    setBuf(this.fxMesh, st.fx || []); this.fxMesh.material.uniforms.uT.value = st.time || 0;
    const pd = (st.ptsDark || []).slice(); for (let i = 0; i < pd.length; i += 9) pd[i + 6] *= .55; setBuf(this.ptDark, pd); setBuf(this.ptAdd, st.pts || []);
    for (const p of [this.ptDark, this.ptAdd]) p.material.uniforms.uPx.value = vh;
    r.setViewport(vx, vy, vw, vh); r.setScissor(vx, vy, vw, vh); r.setScissorTest(true);
    // 1) yansıma: taşların tahtaya göre aynası (alfa = solma), ayrı hedefe
    const refl = theme.reflect !== false; this.boardU.uReflOn.value = refl ? 1 : 0;
    if (refl) { if (this.reflRT.width !== vw || this.reflRT.height !== vh) { this.reflRT.setSize(vw, vh); this.boardU.uRes.value.set(vw, vh); }
      const hide = [this.table, this.top, this.fxMesh, this.ptDark, this.ptAdd]; hide.forEach(o => { o.userData.v = o.visible; }); hide.forEach(o => { o.visible = false; });
      this.pieceGroup.scale.y = -1; this.pieceGroup.updateMatrixWorld(true); this.pool.forEach(m => { m.material.userData.u.uMir.value = 1; });
      const sv = this.scene.children.filter(o => o.isMesh && !hide.includes(o) && o !== this.pieceGroup); sv.forEach(o => { o.userData.v2 = o.visible; o.visible = false; });
      r.shadowMap.autoUpdate = false; r.setRenderTarget(this.reflRT); r.setClearColor(0x000000, 0); r.clear(); r.render(this.scene, C); r.setRenderTarget(null); r.shadowMap.autoUpdate = true;
      sv.forEach(o => o.visible = o.userData.v2); hide.forEach(o => o.visible = o.userData.v);
      this.pieceGroup.scale.y = 1; this.pieceGroup.updateMatrixWorld(true); this.pool.forEach(m => { m.material.userData.u.uMir.value = 0; }); }
    // 2) asıl sahne
    r.setClearColor(0x000000, 1); r.clear(); r.render(this.scene, C);
    r.setScissorTest(false);
    return VP;
  }
}
