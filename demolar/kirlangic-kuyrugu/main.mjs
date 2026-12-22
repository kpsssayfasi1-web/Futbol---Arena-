// Çizim motoru: three.js. Her kare, mercek + ışık alanı + zaman kaydırılarak çizilen N alt karenin HDR ortalamasıdır:
// alan derinliği, yumuşak gölge, hareket bulanıklığı, pürüzlü taş yansıması ve kenar yumuşatma buradan gelir; gürültü/titreme yoktur.
import * as THREE from 'three';
import { clamp, lerp, seg, ss, rng, sq, outCubic, outExpo } from './util.mjs';
import * as S from './story.mjs';
import { buildPieces } from './taslar.mjs';
import { Bird, outline } from './kus.mjs';
import { drawHud, loadHud } from './hud.mjs';
const Q = new URLSearchParams(location.search), OW = 1080, OH = 1920, KS = parseFloat(Q.get('k') || '1'), W = Math.round(OW * KS), H = Math.round(OH * KS), N = parseInt(Q.get('n') || '12', 10);
const out = document.getElementById('out'); const OK = Math.max(1, KS); out.width = OW * OK; out.height = OH * OK; const octx = out.getContext('2d', { willReadFrequently: true });
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: 'high-performance' });
R.setPixelRatio(1); R.setSize(W, H, false); R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = true;
const rt = (w, h, type = THREE.HalfFloatType, o = {}) => new THREE.WebGLRenderTarget(w, h, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
const main = rt(W, H, THREE.HalfFloatType, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), acc = rt(W, H, THREE.FloatType, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), refl = rt(W >> 1, H >> 1, THREE.HalfFloatType, { depthBuffer: true });
const SM = 2048, SN = 12; const shadows = Array.from({ length: SN }, () => { const t = rt(SM, SM, THREE.UnsignedByteType, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); t.depthTexture = new THREE.DepthTexture(SM, SM, THREE.UnsignedIntType); t.depthTexture.compareFunction = THREE.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; return t; }); const shState = new Array(SN).fill('');
const aoRT = rt(512, 512, THREE.HalfFloatType);
// --- dokular
const load = (u, srgb, rep) => new Promise((ok, no) => new THREE.TextureLoader().load(u, (t) => { t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 1; t.flipY = false; ok(t); }, undefined, no));
const bin = async (u) => new Uint16Array(await (await fetch(u)).arrayBuffer());
const eq = (d, w, h, mips) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; if (mips) { t.mipmaps = mips; t.generateMipmaps = false; } t.needsUpdate = true; return t; };
const [tA, tM, tN, tW, tG, bEnv, bSoft, bSharp] = await Promise.all([load('uretim/tahta_renk.png'), load('uretim/tahta_mad.png'), load('uretim/tahta_norm.png'), load('uretim/ahsap.png', 0, 1), load('uretim/gurultu.png', 0, 1), bin('uretim/isik.bin'), bin('uretim/arka_yumusak.bin'), bin('uretim/arka_net.bin'), loadHud()]);
let envT; { const m = []; let w = 512, o = 0; for (let i = 0; i < 10; i++) { const h = Math.max(1, w >> 1), n = w * h * 4; m.push({ data: bEnv.subarray(o, o + n), width: w, height: h }); o += n; w = Math.max(1, w >> 1); } envT = eq(m[0].data, 512, 256, m); }
const bgSoft = eq(bSoft, 2048, 1024), bgSharp = eq(bSharp, 3072, 1536);
// --- ortak değişkenler
const V3 = THREE.Vector3; const U = {
  uEye: { value: new V3() }, uVP: { value: new THREE.Matrix4() }, uMir: { value: 0 }, uKey: { value: new V3() }, uKeyC: { value: new V3() }, uKeyDir: { value: new V3() }, uSh: { value: null }, uShM: { value: new THREE.Matrix4() },
  uEnv: { value: envT }, uEnvK: { value: 1 }, uRim: { value: new V3() }, uRimD: { value: new V3(0.55, 0.34, -0.76).normalize() }, uL: { value: [0, 1, 2, 3].map(() => new V3(0, -99, 0)) }, uLC: { value: [0, 1, 2, 3].map(() => new V3()) },
  uAO: { value: aoRT.texture }, uGlow: { value: null }, uRefl: { value: refl.texture }, uRes: { value: new THREE.Vector2(W, H) }, uJ: { value: new THREE.Vector4() }, uFocus: { value: new THREE.Vector4() }, uSpot: { value: 1 }, uTime: { value: 0 }, uFr: { value: 0 }, uCap: { value: 0 },
};
const glowD = new Float32Array(64 * 4), glowT = new THREE.DataTexture(glowD, 8, 8, THREE.RGBAFormat, THREE.FloatType); glowT.needsUpdate = true; U.uGlow.value = glowT;
const COMMON = /* glsl */`
precision highp float; precision highp sampler2DShadow;
uniform vec3 uEye,uKey,uKeyC,uKeyDir,uRim,uRimD,uL[4],uLC[4]; uniform sampler2D uEnv,uAO; uniform sampler2DShadow uSh; uniform mat4 uShM; uniform float uEnvK,uSpot,uTime,uFr,uMir; uniform vec4 uJ,uFocus; uniform vec2 uRes;
const float PI=3.14159265;
vec2 eqr(vec3 d){return vec2(atan(d.x,-d.z)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/PI);}
vec3 envL(vec3 d,float l){vec2 u=eqr(d);return textureLod(uEnv,u,l).rgb;}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shadow(vec3 w,vec3 n){vec4 p=uShM*vec4(w+n*.018,1.);p.xyz=p.xyz/p.w*.5+.5;if(p.z>1.||any(lessThan(p.xy,vec2(0.)))||any(greaterThan(p.xy,vec2(1.))))return 1.;return texture(uSh,vec3(p.xy,p.z-.0009));}
float pool(vec3 w){vec3 l=normalize(w-uKey);float c=dot(l,uKeyDir);float r=mix(.9958,.9560,uSpot);return mix(.035,1.,smoothstep(r-.030*uSpot-.002,mix(.9995,.985,uSpot),c));}
float dggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float vis(float nl,float nv,float a){float k=a*.5+.0001;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 envBRDF(vec3 f0,float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 ab=vec2(-1.04,1.04)*a+q.zw;return f0*ab.x+ab.y;}
float coc(vec3 w){float d=dot(w-uEye,uFocus.xyz);return abs(d-uFocus.w)/max(d,.05);}
vec3 lit(vec3 w,vec3 n,vec3 v,vec3 al,float ro,float me,float ao,float coat,float rimK,float ks,out vec3 specE){
 vec3 f0=mix(vec3(.04),al,me),df=al*(1.-me);float nv=max(dot(n,v),.02),a=max(ro*ro,.02);vec3 o=vec3(0.);
 {vec3 l=uKey-w;l=normalize(l);float nl=dot(n,l);if(nl>0.){float s=shadow(w,n)*pool(w);vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);o+=uKeyC*s*nl*(df/PI+ks*F*min(dggx(nh,a)*vis(nl,nv,a),14.));if(coat>0.)o+=uKeyC*s*nl*coat*(.04+.96*pow(1.-vh,5.))*min(dggx(nh,.012)*vis(nl,nv,.012),22.);}}
 {float nl=max(dot(n,uRimD),0.);vec3 h=normalize(uRimD+v);float nh=max(dot(n,h),0.);o+=uRim*rimK*nl*ao*(df/PI+(f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.))*min(dggx(nh,max(a,.06))*vis(nl,nv,a),20.));}
 for(int i=0;i<4;i++){vec3 l=uL[i]-w;float d2=dot(l,l);if(d2>30.)continue;l/=sqrt(d2+1e-4);float nl=max(dot(n,l)*.8+.2,0.);o+=uLC[i]*nl/(d2+.18)*(df/PI+f0*.35)*(1.-smoothstep(16.,30.,d2));}
 vec3 E=envL(n,5.2)*uEnvK;o+=df*E*ao;vec3 r=reflect(-v,n);float so=clamp(pow(nv+ao,exp2(-16.*ro-1.))-1.+ao,0.,1.);specE=envBRDF(f0,ro,nv);o+=specE*envL(r,sqrt(ro)*5.2-.6)*uEnvK*so;
 if(coat>0.){float F=(.04+.96*pow(1.-nv,5.))*coat;o=o*(1.-F)+envL(r,.6)*uEnvK*F*so;}
 return o;}
`;
const VS = /* glsl */`
in vec2 mix_;out vec3 vW,vN,vO;out vec2 vM;uniform mat4 uVP;uniform float uMir;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vO=position;vM=mix_;if(uMir>.5)w.y=-w.y;gl_Position=uVP*w;}`;
const FS_PIECE = COMMON + /* glsl */`
in vec3 vW,vN,vO;in vec2 vM;layout(location=0) out vec4 fc;uniform float uWhite,uA,uHolo,uDis,uKind;uniform vec3 uOff,uHC;uniform sampler2D uRefl;
void main(){
 float th=fract(h13(vec3(gl_FragCoord.xy,3.))+uFr*.618034);
 if(uA<.999&&th>uA)discard;vec3 em=vec3(0.);
 if(uDis>0.){float n=vn(vO*9.+4.)*.62+vn(vO*23.)*.25+(vO.y/1.05)*.35;float e=n-uDis*1.35;if(e<0.)discard;em=vec3(1.,.42,.08)*14.*exp(-e*22.)+vec3(1.,.55,.18)*1.2*smoothstep(0.,.35,uDis)*exp(-e*4.);}
 vec3 n=normalize(vN);vec3 v=normalize(uEye-vW);if(uMir>.5)v=normalize(vec3(uEye.x,-uEye.y,uEye.z)-vW);if(uKind>5.5){if(dot(n,v)<0.)n=-n;}else if(dot(n,v)<0.)n=normalize(n-1.02*dot(n,v)*v);
 float g=vn(vec3(vO.x*9.,vO.y*2.2,vO.z*9.)+uOff*7.);float fine=vn(vO*46.+uOff);
 vec3 al;float ro,me=0.,coat;float ao=vM.x;
 if(uWhite>.5){al=mix(vec3(.70,.585,.415),vec3(.80,.705,.545),g);al*=mix(vec3(1.,.90,.76),vec3(1.),smoothstep(.12,.9,ao));ro=.30+.05*fine;coat=.55;}
 else{al=mix(vec3(.016,.0135,.013),vec3(.032,.024,.020),g);ro=.27+.05*fine;coat=.85;}
 if(vM.y>.5){al=vec3(.93,.62,.26);ro=.20+.05*fine;me=1.;coat=0.;}
 if(uKind>5.5){al=vec3(1.,.66,.27);ro=.24;me=1.;coat=0.;ao=1.;}
 if(uKind<5.5&&vO.y<.004){al=vec3(.012,.034,.026);ro=.95;me=0.;coat=0.;} // tabandaki keçe
 float gnd=clamp(vW.y*.9+.45,0.,1.);if(uKind<5.5)ao*=mix(gnd,1.,.45);
 vec3 sp;vec3 c=lit(vW,n,v,al,ro,me,ao,coat,1.,1.,sp);
 // tahtadan sıcak yansıma (alttan dolgu)
 c+=al*(1.-me)*max(-n.y*.5+.35,0.)*vec3(.34,.27,.18)*pool(vec3(vW.x,0.,vW.z))*uKeyC*.030*ao;
 if(uWhite>.5&&me<.5){float w=pow(1.-max(dot(n,v),0.),2.);c+=al*w*.05*uKeyC*.10*ao;}
 if(uHolo>0.){float f=pow(1.-abs(dot(n,v)),1.6);vec3 h=uHC*(.55+3.0*f)*(1.+.25*sin(vW.y*42.-uTime*9.));if(th>mix(1.,.48+.52*f,uHolo*.9))discard;c=mix(c,h,uHolo);}
 c+=em;fc=vec4(min(c,vec3(40.)),coc(vW));}`;
const FS_BOARD = COMMON + /* glsl */`
in vec3 vW,vN,vO;in vec2 vM;layout(location=0) out vec4 fc;uniform sampler2D tA,tM,tN,uGlow,uRefl,tG;uniform float uCap;
void main(){
 vec2 uv=vW.xz/9.2+.5;vec3 v=normalize(uEye-vW),n=normalize(vN);vec3 al,mm;float ao=1.;float top=step(.5,n.y);
 if(top>.5){al=pow(texture(tA,uv,-.7).rgb,vec3(2.2));mm=texture(tM,uv,-.7).rgb;vec3 t=texture(tN,uv,-.5).rgb*2.-1.;float d=texture(tG,vW.xz*3.1).r-.5;al*=1.+.10*d;n=normalize(vec3(t.x*.55+d*.012,1.,t.y*.55));ao=texture(uAO,vec2(vW.x,-vW.z)/9.2+.5).r;}
 else{al=vec3(.060,.028,.014);mm=vec3(.26,0.,0.);if(abs(vW.y+.06)<.018||vW.y<-.30){al=vec3(.83,.56,.24);mm=vec3(.25,1.,0.);}}
 vec3 sp;vec3 c=lit(vW,n,v,al,mm.r,mm.g,ao,0.,.10,mix(.22,1.,mm.g),sp);
 if(top>.5){
  // cilalı yüzey: gerçek düzlemsel yansıma, alt karelerde dağıtılır
  vec2 s=gl_FragCoord.xy/uRes;float dist=length(uEye-vW);vec4 rf=texture(uRefl,s+n.xz*vec2(.045,-.045)+uJ.zw*(.0045+.014*mm.r)*(8./dist));
  vec3 r=reflect(-v,n);float nv=max(dot(vec3(0.,1.,0.),v),.02);vec3 F=mix(vec3(.045),al,mm.g);F=F+(max(vec3(1.-mm.r),F)-F)*pow(1.-nv,5.);vec3 e=envL(r,sqrt(mm.r)*5.2-.6)*uEnvK;c+=(rf.rgb-e*rf.a)*F*.92*step(0.,v.y);
  vec2 q=vW.xz+4.;if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(8.)))){vec3 g=texelFetch(uGlow,ivec2(q),0).rgb;vec2 f=abs(fract(q)-.5);float d=max(f.x,f.y);vec2 rr=max(f-vec2(.36),0.);float rd=length(rr)+min(max(f.x,f.y)-.36,0.);float edge=exp(-pow((rd-.075)/.018,2.));float halo=exp(-abs(rd-.075)*16.)*.40;float fill=.16+.22*smoothstep(-.35,.1,rd);c+=g*(edge*2.3+halo+fill)*mix(.55,1.,ao);}
 }
 fc=vec4(min(c,vec3(40.)),coc(vW));}`;
const FS_WOOD = COMMON + /* glsl */`
in vec3 vW,vN,vO;in vec2 vM;layout(location=0) out vec4 fc;uniform sampler2D tW,tG;
void main(){vec3 v=normalize(uEye-vW),n=normalize(vN);float t,me=0.,ro=.20,ao=1.;vec3 al;
 if(vM.y>.5){al=vec3(.83,.55,.23);me=1.;ro=.24;}
 else{float an=n.y>.7?1.:0.;vec2 p;if(an>.5){float a=atan(vW.z,vW.x);float k=floor(a/6.2831853*12.);float am=(k+.5)/12.*6.2831853;vec2 d=vec2(cos(am),sin(am));p=vec2(dot(vW.xz,d),dot(vW.xz,vec2(-d.y,d.x)))*vec2(.05,.16)+k*.37;}else p=vec2(vW.y*.06,atan(vW.z,vW.x)*.35);
  t=texture(tW,p,-.5).r*2.-1.;al=vec3(.115,.046,.020)*exp(t*.75);ro=.19+.03*t;}
 if(n.y>.7&&vW.y>-1.){vec2 b=max(abs(vW.xz)-4.6,0.);ao=mix(.35,1.,smoothstep(0.,.55,length(b)));}
 if(vW.y<-1.)ao=.55+.45*smoothstep(-1.,-5.,vW.y);
 vec3 sp;vec3 c=lit(vW,n,v,al,ro,me,ao,me>.5?0.:.8,.35,.5,sp);fc=vec4(min(c,vec3(40.)),coc(vW));}`;
const bgRT = rt(W, H);
const FS_ROOM = COMMON + /* glsl */`
in vec3 vW,vN,vO;in vec2 vM;layout(location=0) out vec4 fc;uniform sampler2D tB0,tB1;uniform float uSharp,uBgK;
vec4 bic(sampler2D s,vec2 uv){vec2 z=vec2(textureSize(s,0));vec2 p=uv*z-.5,f=fract(p);p=floor(p);vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);vec2 q0=1.-w1-w2-w3;w0=(1.-f)*(1.-f)*(1.-f)/6.;w3=f*f*f/6.;w1=(4.-6.*f*f+3.*f*f*f)/6.;w2=1.-w0-w1-w3;vec2 g0=w0+w1,g1=w2+w3,h0=p-.5+w1/g0+.0,h1=p+1.5+w3/g1;h0=(p-1.+w1/g0+.5)/z;h1=(p+1.+w3/g1+.5)/z;return (textureLod(s,vec2(h0.x,h0.y),0.)*g0.x+textureLod(s,vec2(h1.x,h0.y),0.)*g1.x)*g0.y+(textureLod(s,vec2(h0.x,h1.y),0.)*g0.x+textureLod(s,vec2(h1.x,h1.y),0.)*g1.x)*g1.y;}
void main(){vec3 d=normalize(vW-vec3(0.,4.05,0.));vec2 u=eqr(d);vec3 c=mix(bic(tB0,u).rgb,bic(tB1,u).rgb,uSharp);
 if(vW.y<-16.){float r=length(vW.xz-vec2(3.,2.));c*=mix(.45,1.,smoothstep(4.,15.,r));c+=c*5.5*exp(-pow(length(vW.xz-vec2(2.,1.))/20.,2.))*smoothstep(3.,12.,r);}
 fc=vec4(c*uBgK*.95,0.);}`;
const mkMat = (fs, u = {}, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS.replace(/mix_/g, 'mix_'), fragmentShader: fs, uniforms: { ...U, ...u }, side: THREE.FrontSide, ...o });
const FS_DEPTH = `precision highp float;in vec3 vW,vN,vO;in vec2 vM;out vec4 fc;uniform float uA,uDis,uHolo,uFr;float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float th=fract(h13(vec3(gl_FragCoord.xy,3.))+uFr*.618034);if(min(uA,1.-uHolo*.7)<.999&&th>min(uA,1.-uHolo*.7))discard;if(uDis>0.&&vn(vO*9.+4.)*.62+vn(vO*23.)*.25+(vO.y/1.05)*.35<uDis*1.35)discard;fc=vec4(1.);}`;
// --- sahne
const world = new THREE.Scene(), casters = new THREE.Scene(), mirrored = new THREE.Scene(), fx = new THREE.Scene(); [world, casters, mirrored, fx].forEach((s) => { s.matrixWorldAutoUpdate = false; });
const fixAttr = (g) => { if (g.attributes.mix) { g.setAttribute('mix_', g.attributes.mix); g.deleteAttribute('mix'); } else if (!g.attributes.mix_) g.setAttribute('mix_', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(0).map((_, i) => (i % 2 ? 0 : 1)), 2)); return g; };
const put = (s, m) => { m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix(); m.matrixWorld.copy(m.matrix); s.add(m); return m; };
const roomScene = new THREE.Scene(); roomScene.matrixWorldAutoUpdate = false; const room = put(roomScene, new THREE.Mesh(fixAttr(new THREE.BoxGeometry(158, 81.4, 202)), mkMat(FS_ROOM, { tB0: { value: bgSoft }, tB1: { value: bgSharp }, uSharp: { value: 0 }, uBgK: { value: 1 } }, { side: THREE.BackSide, depthWrite: false }))); room.position.y = 81.4 / 2 - 16.85; room.updateMatrix(); room.matrixWorld.copy(room.matrix); room.renderOrder = 10;
const boardM = mkMat(FS_BOARD, { tA: { value: tA }, tM: { value: tM }, tN: { value: tN }, tG: { value: tG } }); { const g = new THREE.BoxGeometry(9.2, 0.35, 9.2); const m = put(world, new THREE.Mesh(fixAttr(g), boardM)); m.position.y = -0.175; m.updateMatrix(); m.matrixWorld.copy(m.matrix); }
// guéridon: yuvarlak tabla, pirinç kuşak, torna sütun, üç kıvrık ayak
{ const V = (l) => l.map(([r, y]) => new THREE.Vector2(r, y)); const wm = mkMat(FS_WOOD, { tW: { value: tW }, tG: { value: tG } }, { side: THREE.DoubleSide });
  const add = (g, metal) => { fixAttr(g); const a = g.attributes.mix_; for (let i = 0; i < a.count; i++) a.setXY(i, 1, metal ? 1 : 0); const m = put(world, new THREE.Mesh(g, wm)); const c = put(casters, new THREE.Mesh(g, depthMat({}))); return [m, c]; };
  function depthMat(u) { return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS_DEPTH, uniforms: { ...U, uA: { value: 1 }, uDis: { value: 0 }, uHolo: { value: 0 }, ...u }, side: THREE.DoubleSide }); } window.__dm = depthMat;
  const L = (p, n = 96) => { const g = new THREE.LatheGeometry(V(p), n); return g; }; const sm = (pts, n) => new THREE.SplineCurve(V(pts)).getPoints(n).map((v) => [v.x, v.y]);
  add(L([[0.001, -0.352], [7.02, -0.352]].reverse(), 160)); add(L(sm([[7.02, -0.352], [7.12, -0.36], [7.17, -0.42], [7.17, -0.60], [7.12, -0.66], [7.02, -0.67]].reverse(), 20), 160), 1); add(L([[7.02, -0.67], [6.9, -1.15], [0.001, -1.15]].reverse(), 120)); add(L(sm([[6.93, -1.02], [7.0, -1.08], [6.93, -1.14]].reverse(), 8), 160), 1);
  add(L(sm([[1.9, -1.15], [1.55, -1.5], [0.75, -2.0], [0.62, -2.6], [0.95, -3.4], [1.05, -4.1], [0.72, -4.9], [0.48, -6.0], [0.46, -8.5], [0.60, -10.2], [1.02, -11.2], [1.10, -12.0], [0.72, -12.6]].reverse(), 90), 64)); for (const [r, y] of [[0.66, -2.45], [0.74, -4.95], [0.62, -10.1], [0.80, -12.6]]) add(new THREE.TorusGeometry(r, 0.10, 12, 48).rotateX(Math.PI / 2).translate(0, y, 0), 1); add(new THREE.SphereGeometry(0.42, 24, 16).translate(0, -13.1, 0), 1);
  for (let k = 0; k < 3; k++) { const a = k * 2.0944 + 0.52, c = Math.cos(a), s = Math.sin(a); const cv = new THREE.CatmullRomCurve3([[0.55, -11.6], [1.7, -11.7], [2.9, -12.8], [3.7, -14.6], [4.8, -16.0], [5.6, -16.25], [6.0, -15.85]].map(([r, y]) => new V3(r * c, y, r * s))); const g = new THREE.TubeGeometry(cv, 60, 0.34, 14, false); const P = g.attributes.position; for (let i = 0; i <= 60; i++) { const f = 1.15 - 0.45 * (i / 60), o = cv.getPointAt(i / 60); for (let j = 0; j <= 14; j++) { const q = i * 15 + j; P.setXYZ(q, o.x + (P.getX(q) - o.x) * f, o.y + (P.getY(q) - o.y) * f, o.z + (P.getZ(q) - o.z) * f); } } g.computeVertexNormals(); add(g); add(new THREE.SphereGeometry(0.40, 20, 14).translate(5.9 * c, -16.1, 5.9 * s), 1); } }
const GEO = buildPieces(); for (const k in GEO) fixAttr(GEO[k]); const KIND = { p: 0, r: 1, b: 2, q: 3, k: 4 };
const mkActor = (geo, white, kind, off) => { const u = { uWhite: { value: white ? 1 : 0 }, uA: { value: 1 }, uHolo: { value: 0 }, uDis: { value: 0 }, uKind: { value: kind }, uOff: { value: off }, uHC: { value: new V3(1.0, 0.52, 0.12) } }; const dbl = kind > 5 ? THREE.DoubleSide : undefined; const a = { u, m: put(world, new THREE.Mesh(geo, mkMat(FS_PIECE, u, { side: dbl ?? THREE.FrontSide }))), r: put(mirrored, new THREE.Mesh(geo, mkMat(FS_PIECE, u, { side: dbl ?? THREE.BackSide }))), s: put(casters, new THREE.Mesh(geo, window.__dm(u))) }; return a; };
const actors = {}; [...S.PIECES, ...S.EXTRA].forEach((p, i) => { actors[p.id] = mkActor(GEO[p.k], p.w, KIND[p.k], new V3(i * 1.7, i * 0.9, i * 2.3)); });
const birdO = new Bird(); fixAttr(birdO.geo); const birdA = mkActor(birdO.geo, true, 6, new V3());
// --- ışık çizgileri, halkalar, siluet, yazı, toz: ekleyerek karışan katman
const FXV = `in vec4 dat;out vec4 vD;out vec2 vU;uniform mat4 uVP;void main(){vD=dat;vU=uv;gl_Position=uVP*modelMatrix*vec4(position,1.);}`;
const fxMat = (fs, u, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: o.vs || FXV, fragmentShader: 'precision highp float;in vec4 vD;in vec2 vU;out vec4 fc;uniform float uTime;' + fs, uniforms: { ...U, ...u }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, ...o.m });
const geoOf = (pos, dat, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('dat', new THREE.Float32BufferAttribute(dat, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
// kalın çizgi şeridi: P = [[x,z],...], y sabit; dat.x = yol uzaklığı, dat.y = toplam uzunluk
function strip(P, w, y) { const pos = [], dat = [], uv = [], idx = []; let L = 0; const D = [0]; for (let i = 1; i < P.length; i++) D.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; for (const s of [-1, 1]) { pos.push(p[0] + nx * w * s, y, p[1] + nz * w * s); dat.push(D[i], L, 0, 0); uv.push(s, D[i] / L); } if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } }); return geoOf(pos, dat, uv, idx); }
const LINEF = `uniform vec3 uC;uniform float uP,uK,uFlow;void main(){float d=abs(vU.x),s=vD.x,L=vD.y,h=uP*L;if(s>h)discard;float core=exp(-pow(d/.16,2.)),halo=exp(-d*d*5.)*(1.-d);float tip=exp(-(h-s)*5.)*step(uP,.999);float fl=.75+.25*sin(s*9.-uTime*11.)*uFlow;float st=smoothstep(0.,.35,s+(1.-uFlow)*9.);fc=vec4(uC*uK*st*(core*2.2*fl+halo*.6+tip*(core+halo)*3.),0.);}`;
const ray = (x0, z0, x1, z1, col, w) => { const P = []; for (let i = 0; i <= 24; i++) P.push([lerp(x0, x1, i / 24), lerp(z0, z1, i / 24)]); return put(fx, new THREE.Mesh(strip(P, w * 2.6, 0.014), fxMat(LINEF, { uC: { value: new V3(...col) }, uP: { value: 0 }, uK: { value: 0 }, uFlow: { value: 1 } }))); };
const rays = S.RAYS.map(([a, b, c, t0, t1, t2, w, tip]) => { const [x0, z0] = sq(a), [x1, z1] = sq(b), L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; const m = ray(x0 + ux * 0.3, z0 + uz * 0.3, x1 - ux * (tip ? 0.26 : 0.36), z1 - uz * (tip ? 0.26 : 0.36), c, w); let hd = null;
  if (tip) { const X = x1 - ux * 0.10, Z = z1 - uz * 0.10, nx = -uz, nz = ux, s = 0.23; const pos = [X, .015, Z, X - ux * s * 1.5 + nx * s, .015, Z - uz * s * 1.5 + nz * s, X - ux * s * 1.12, .015, Z - uz * s * 1.12, X - ux * s * 1.5 - nx * s, .015, Z - uz * s * 1.5 - nz * s]; hd = put(fx, new THREE.Mesh(geoOf(pos, new Array(16).fill(0), new Array(8).fill(0), [0, 1, 2, 0, 2, 3]), fxMat('uniform vec3 uC;uniform float uK;void main(){fc=vec4(uC*uK*2.2,0.);}', { uC: { value: new V3(...c) }, uK: { value: 0 } }))); } return { m, hd, t0, t1, t2 }; });
const tails = S.TAILS.map(([t0, t1, t2]) => { const [kx, kz] = sq('e7'); return { t0, t1, t2, m: ['d8', 'f8'].map((s) => { const [x, z] = sq(s), P = []; for (let i = 0; i <= 30; i++) { const u = i / 30, b = u * u * (3 - 2 * u); P.push([lerp(kx, x, lerp(u, b, .5)), lerp(kz + 0.1, z, lerp(u, Math.pow(u, .7), .6))]); } return put(fx, new THREE.Mesh(strip(P, 0.24, 0.016), fxMat(LINEF, { uC: { value: new V3(...S.GOLD) }, uP: { value: 0 }, uK: { value: 0 }, uFlow: { value: 1 } }))); }) }; });
const ol = [1, -1].map((sd) => { const [kx, kz] = sq('e7'); const P = outline().map(([x, y]) => [kx + sd * x, kz + y]); return put(fx, new THREE.Mesh(strip(P, 0.15, 0.02), fxMat(LINEF, { uC: { value: new V3(1.0, 0.40, 0.055) }, uP: { value: 0 }, uK: { value: 0 }, uFlow: { value: 0 } }))); });
const ringG = geoOf([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], new Array(16).fill(0), [-1, -1, 1, -1, 1, 1, -1, 1], [0, 1, 2, 0, 2, 3]);
const rings = S.RINGS.map(([s, c, t0, k]) => { const m = put(fx, new THREE.Mesh(ringG, fxMat('uniform vec3 uC;uniform float uP,uK;void main(){float r=length(vU);float w=.012+.05*(1.-uP);float d=r-uP*.94;float a=exp(-pow(d/w,2.))+.22*smoothstep(-.34,0.,d)*step(d,0.);fc=vec4(uC*a*uK,0.);}', { uC: { value: new V3(...c) }, uP: { value: 0 }, uK: { value: 0 } }))); const [x, z] = sq(s); m.position.set(x, 0.018, z); m.scale.setScalar(k * 2.1); m.updateMatrix(); m.matrixWorld.copy(m.matrix); return { m, t0, k }; });
// hamlenin ardında kalan hız izi: taş ilerledikçe uzar, inişten sonra kuyruktan söner
const STREAKF = `uniform vec3 uC;uniform float uP,uE,uK;void main(){float d=abs(vU.x),u=vU.y;if(u>uP)discard;float b=smoothstep(uE,uP+.001,u);float body=exp(-d*d*4.5)*(1.-d),l=exp(-pow((d-.52)/.055,2.))+exp(-pow(d/.045,2.))*.8;float a=b*b*(body*.95+l*.75);fc=vec4(uC*uK*a,min(.92,uK*a*.62));}`;
const streaks = S.STREAKS.map(([a, b, t0, t1, w]) => { const [x0, z0] = sq(a), [x1, z1] = sq(b), P = []; for (let i = 0; i <= 24; i++) P.push([lerp(x0, x1, i / 24), lerp(z0, z1, i / 24)]); return { m: put(fx, new THREE.Mesh(strip(P, w, 0.017), fxMat(STREAKF, { uC: { value: new V3(1.0, 0.40, 0.055) }, uP: { value: 0 }, uE: { value: 0 }, uK: { value: 0 } }, { m: { blendDst: THREE.OneMinusSrcAlphaFactor } }))), a: [x0, z0], b: [x1, z1], id: a, t0, t1 }; });
// uçuşan tozlar ve altın köz
const DV = `in vec4 dat;in vec3 ctr;out vec4 vD;out vec2 vU;uniform mat4 uVP;uniform vec3 uRt,uUp,uEye;uniform vec4 uFocus,uLens;void main(){vD=dat;vU=uv;float d=max(dot(ctr-uEye,uFocus.xyz),.1),c=uLens.w*abs(d-uFocus.w)/uFocus.w;float s=dat.w+c*.9;vD.x*=min(1.,pow(dat.w/s,1.5)*1.6);gl_Position=uVP*vec4(ctr+(uRt*position.x+uUp*position.y)*s-(uRt*uLens.x+uUp*uLens.y)*(d-uFocus.w)/uFocus.w*-1.,1.);}`;
U.uLens = { value: new THREE.Vector4() }; U.uRt = { value: new V3() }; U.uUp = { value: new V3() };
function sprites(n, fs, u) { const pos = [], uv = [], idx = [], g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, 0); uv.push(x, y); } const q = i * 4; idx.push(q, q + 1, q + 2, q, q + 2, q + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const c = new THREE.BufferAttribute(new Float32Array(n * 12), 3), d = new THREE.BufferAttribute(new Float32Array(n * 16), 4); g.setAttribute('ctr', c); g.setAttribute('dat', d); g.setIndex(idx); const m = put(fx, new THREE.Mesh(g, fxMat(fs, u || {}, { vs: DV }))); m.set = (i, x, y, z, a, s, h = 0) => { for (let k = 0; k < 4; k++) { c.setXYZ(i * 4 + k, x, y, z); d.setXYZW(i * 4 + k, a, h, 0, s); } }; m.flush = () => { c.needsUpdate = d.needsUpdate = true; }; return m; }
const DUST = 150, dust = sprites(DUST, 'void main(){float r=dot(vU,vU);if(r>1.)discard;fc=vec4(vec3(1.,.74,.42)*vD.x*(1.-r)*(1.-r),0.);}'); const dr = rng(11), DS = Array.from({ length: DUST }, () => [dr() * 13 - 6.5, dr() * 7, dr() * 13 - 6.5, dr() * 6.28, dr(), dr()]);
const EMB = 260, emb = sprites(EMB, 'void main(){float r=dot(vU,vU);if(r>1.)discard;fc=vec4(mix(vec3(1.,.30,.05),vec3(1.,.72,.30),vD.y)*vD.x*pow(1.-r,1.5),0.);}'); const er = rng(5), ES = Array.from({ length: EMB }, () => { const a = er() * 6.28, h = er(), rr = 0.12 + 0.2 * er(); return [Math.cos(a) * rr, 0.05 + h * 0.95, Math.sin(a) * rr, er(), er(), er(), er()]; });
const BN = 110, BM = 3, burst = sprites(BN * BM, 'void main(){float r=dot(vU,vU);if(r>1.)discard;fc=vec4(mix(vec3(1.,.72,.42),vec3(1.,.42,.08),vD.y)*vD.x*pow(1.-r,1.6),0.);}'); const br = rng(23), BP = Array.from({ length: BN }, () => [br() * 6.283, br(), br(), br(), br()]);
// ışık huzmesi
const beam = put(fx, new THREE.Mesh((() => { const g = new THREE.CylinderGeometry(1.2, 9.5, 30, 64, 1, true).translate(0, 14.7, 0); g.setAttribute('dat', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); return g; })(), fxMat('in vec3 vP;uniform float uK;uniform vec3 uEye;void main(){vec3 n=normalize(vec3(vP.x,0.,vP.z));float f=abs(dot(n,normalize(uEye-vP)));fc=vec4(vec3(1.,.72,.42)*uK*pow(f,2.4)*smoothstep(0.,.35,vU.y)*smoothstep(-.2,5.,vP.y),0.);}', { uK: { value: 0.02 } }, { vs: 'in vec4 dat;out vec4 vD;out vec2 vU;out vec3 vP;uniform mat4 uVP;void main(){vD=dat;vU=uv;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=uVP*vec4(vP,1.);}' })));
// hız izi görüntüleri: taşın bir an önceki hâlleri, kenarı parlayan ışık olarak
const images = {}; for (const p of S.IMAGES) images[p.id] = put(fx, new THREE.Mesh(GEO[p.k], fxMat('in vec3 vN,vP;uniform vec3 uEye;uniform float uK;void main(){float f=1.-abs(dot(normalize(vN),normalize(uEye-vP)));fc=vec4(vec3(1.,.44,.085)*uK*(.07+.95*f*f),uK*.16);}', { uK: { value: 0 } }, { vs: 'out vec4 vD;out vec2 vU;out vec3 vN,vP;uniform mat4 uVP;void main(){vD=vec4(0.);vU=vec2(0.);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=uVP*w;}', m: { blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.FrontSide } })));
// --- tahta üstü temas karartması
const aoScene = new THREE.Scene(), aoCam = new THREE.OrthographicCamera(-4.6, 4.6, 4.6, -4.6, -10, 10); const aoGeo = new THREE.PlaneGeometry(2, 2); const aoMesh = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(aoGeo, new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,r;void main(){float d=length(u)*1.5;float a=1.-smoothstep(r*.72,r+.62,d);float c=1.-smoothstep(r*.9,r+.10,d);gl_FragColor=vec4(vec3(1.-k*(.62*a*a+.30*c)),1.);}', uniforms: { k: { value: 1 }, r: { value: .36 } }, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, depthTest: false, depthWrite: false, transparent: true })); aoScene.add(m); m.scale.setScalar(1.5); return m; });
const RAD = { p: .30, r: .34, b: .33, q: .38, k: .39 };
// --- son işlemler
const quadS = new THREE.Scene(), quadC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadS.add(quad);
const pass = (m, t, clear) => { quad.material = m; R.setRenderTarget(t); if (clear) R.clear(true, true, false); R.render(quadS, quadC); };
const pm = (fs, u, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'out vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;in vec2 vU;out vec4 fc;' + fs, uniforms: u, depthTest: false, depthWrite: false, ...o });
const addM = pm('uniform sampler2D t;uniform float k;void main(){fc=texelFetch(t,ivec2(gl_FragCoord.xy),0)*k;}', { t: { value: main.texture }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
const B = [2, 4, 8, 16, 32].map((d) => rt(Math.ceil(W / d), Math.ceil(H / d))), B2 = B.map((b) => rt(b.width, b.height)); const dof = rt(W, H);
// alan derinliği örnek aralarını doldurur: yarıçap = dağılma çemberi / sqrt(N)
const dofM = pm('uniform sampler2D t;uniform float k;uniform vec2 px;void main(){vec4 c=texelFetch(t,ivec2(gl_FragCoord.xy),0);float r=min(c.a*k,26.);if(r<.45){fc=c;return;}vec4 s=vec4(c.rgb,1.);float a=0.;for(int i=0;i<26;i++){a+=2.39996;float q=sqrt((float(i)+.7)/26.)*r;vec4 e=texelFetch(t,ivec2(gl_FragCoord.xy+vec2(cos(a),sin(a))*q),0);float w=clamp(e.a*k-q*.55+.6,0.,1.);s+=vec4(e.rgb*w,w);}fc=vec4(s.rgb/s.w,c.a);}', { t: { value: acc.texture }, k: { value: 0 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } });
const downM = pm('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2)c+=min(texture(t,vU+vec2(x,y)*px).rgb,vec3(14.));c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.55,th*2.2,l);}fc=vec4(c,1.);}', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
const blurM = pm('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,vU).rgb*.227;c+=(texture(t,vU+px*1.385).rgb+texture(t,vU-px*1.385).rgb)*.316;c+=(texture(t,vU+px*3.231).rgb+texture(t,vU-px*3.231).rgb)*.0703;fc=vec4(c,1.);}', { t: { value: null }, px: { value: new THREE.Vector2() } });
const refl2 = rt(W >> 1, H >> 1); const blurA = pm('uniform sampler2D t;uniform vec2 px;void main(){fc=texture(t,vU)*.29+(texture(t,vU+px*1.4)+texture(t,vU-px*1.4))*.255+(texture(t,vU+px*3.3)+texture(t,vU-px*3.3))*.10;}', blurM.uniforms);
const gradeM = pm(`uniform sampler2D t,b0,b1,b2,b3,b4;uniform float cool,rew,flash,open,ex,fade,seed,vig;uniform vec2 res;
vec3 aces(vec3 x){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 u=vU,c=u-.5;vec3 x;if(rew>0.){vec2 o=c*.012*rew;x=vec3(texture(t,u+o).r,texture(t,u).g,texture(t,u-o).b);}else x=texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb;
 vec3 g=texture(b0,u).rgb*.30+texture(b1,u).rgb*.26+texture(b2,u).rgb*.22+texture(b3,u).rgb*.16+texture(b4,u).rgb*.12;x+=g*(.55+.5*flash);x*=ex*(1.+flash*.35);
 float l=dot(x,vec3(.25,.65,.10));x=mix(x,mix(vec3(l),x,.42)*vec3(.80,.98,1.22),cool*.85);
 float v=dot(c*vec2(.92,.80),c*vec2(.92,.80));x*=mix(1.,smoothstep(.52,.05,v),vig);
 x=aces(x*1.12);x=pow(x,vec3(1./2.2));l=dot(x,vec3(.3,.6,.1));x+=(1.-l)*(1.-l)*vec3(-.006,.004,.010)*(1.-cool);x=mix(vec3(l),x,1.07);
 x*=open*fade;x+=(h(gl_FragCoord.xy+seed)+h(gl_FragCoord.xy+seed+71.7)-1.)*(.0065+.010*(1.-l)*l);fc=vec4(x,1.);}`, { t: { value: dof.texture }, b0: { value: B[0].texture }, b1: { value: B[1].texture }, b2: { value: B[2].texture }, b3: { value: B[3].texture }, b4: { value: B[4].texture }, cool: { value: 0 }, rew: { value: 0 }, flash: { value: 0 }, open: { value: 1 }, ex: { value: 1 }, fade: { value: 1 }, seed: { value: 0 }, vig: { value: 0.9 }, res: { value: new THREE.Vector2(W, H) } });
const bgQ = new THREE.Scene(); { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pm('uniform sampler2D t;void main(){fc=vec4(texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb,.95);}', { t: { value: bgRT.texture } }, { vertexShader: 'out vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,1.,1.);}', depthTest: true, depthFunc: THREE.LessEqualDepth })); q.frustumCulled = false; bgQ.add(q); }
// --- durum uygulama
const cam = new THREE.PerspectiveCamera(40, OW / OH, 0.08, 400), vcam = cam.clone(); const v1 = new V3(), v2 = new V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), sc1 = new V3(1, 1, 1), M1 = new THREE.Matrix4();
let stateKey = '', dyn = false;
function apply(t) {
  const all = S.pieces(t), L = all.filter((p) => !p.img); for (const id in images) images[id].visible = false;
  for (const p of all) if (p.img) { const m = images[p.id]; m.visible = true; m.material.uniforms.uK.value = p.a; e1.set(p.rx, 0, p.rz); m.matrixWorld.compose(v1.set(p.x, p.y, p.z), q1.setFromEuler(e1), sc1); }
  const seen = {}; let key = ''; let ai = 0; aoMesh.forEach((m) => { m.visible = false; });
  for (const p of L) { const a = actors[p.id]; seen[p.id] = 1; const u = a.u; u.uA.value = p.a; u.uHolo.value = p.holo; u.uDis.value = p.dis; if (p.col) u.uHC.value.set(p.col[0], Math.max(p.col[1], 0.16) * 1.3, Math.max(p.col[2], 0.05) * 1.3); v1.set(p.x, p.y, p.z); e1.set(p.rx, p.id === 'g1' ? 0.0 : 0, p.rz); q1.setFromEuler(e1); if (p.tumble) { q2.setFromAxisAngle(v2.set(...p.axis).normalize(), p.tumble); q1.premultiply(q2); } M1.compose(v1, q1, sc1); if (p.tumble) { const c = 0.55 * Math.min(1, p.tumble); M1.multiply(new THREE.Matrix4().makeTranslation(0, -c, 0)); M1.elements[13] += c * 0.75; }
    for (const m of [a.m, a.r, a.s]) { m.visible = true; m.matrixWorld.copy(M1); } a.r.visible = p.y > -0.3; if (p.ghost) a.s.visible = false; key += `${p.id}${p.x.toFixed(4)}${p.y.toFixed(4)}${p.z.toFixed(4)}${p.rx.toFixed(4)}${p.rz.toFixed(4)}${p.a.toFixed(2)}${p.holo.toFixed(2)}${p.dis.toFixed(3)}|`;
    const k = p.a * (1 - p.holo * 0.6) * (1 - p.dis) * Math.exp(-Math.max(0, p.y) * 3.2); if (k > 0.01 && !p.ghost && Math.abs(p.x) < 5.5) { const m = aoMesh[ai++]; m.visible = true; m.position.set(p.x, -p.z, 0); m.material.uniforms.k.value = k; m.material.uniforms.r.value = RAD[p.k]; } }
  for (const id in actors) if (!seen[id]) for (const m of [actors[id].m, actors[id].r, actors[id].s]) m.visible = false;
  const b = S.bird(t), on = b && b.a > 0.01; for (const m of [birdA.m, birdA.r, birdA.s]) m.visible = !!on; if (on) { birdO.set(b.flap, b.bend, b.fork); birdA.u.uA.value = b.a; birdA.u.uHolo.value = b.holo || 0; v1.set(...b.p); v2.set(...b.d).normalize(); const yaw = Math.atan2(-v2.x, -v2.z), pit = Math.asin(clamp(v2.y, -1, 1)); e1.set(pit * 0.8, yaw, -b.bank, 'YXZ'); q1.setFromEuler(e1); e1.order = 'XYZ'; M1.compose(v1, q1, new V3(b.s, b.s, b.s)); for (const m of [birdA.m, birdA.r, birdA.s]) m.matrixWorld.copy(M1); key += 'k' + t; }
  return key;
}
function applyFx(t) {
  const g = S.glow(t); glowD.fill(0); for (const s in g) { const f = s.charCodeAt(0) - 97, r = 7 - (s.charCodeAt(1) - 49), i = (r * 8 + f) * 4; for (let c = 0; c < 3; c++) glowD[i + c] = g[s][c] * 0.62; } glowT.needsUpdate = true;
  const LP = S.lamps(t); for (let i = 0; i < 4; i++) { const l = LP[i]; if (l) { U.uL.value[i].set(l[0], l[1], l[2]); U.uLC.value[i].set(l[3], l[4], l[5]).multiplyScalar(0.55); } else { U.uL.value[i].set(0, -99, 0); U.uLC.value[i].set(0, 0, 0); } }
  const ln = (m, p, k) => { m.visible = p > 0.001 && k > 0.004; if (m.visible) { m.material.uniforms.uP.value = p; m.material.uniforms.uK.value = k; } };
  for (const r of rays) { const p = outCubic(seg(r.t0, r.t1, t)), k = 1 - ss(r.t2 - 0.35, r.t2, t); ln(r.m, p, k * 1.5); if (r.hd) { const h = ss(r.t1 - 0.12, r.t1 + 0.08, t) * k; r.hd.visible = h > 0.004; r.hd.material.uniforms.uK.value = h; } }
  for (const a of tails) for (const m of a.m) ln(m, outCubic(seg(a.t0, a.t1, t)), (1 - ss(a.t2 - 0.4, a.t2, t)) * 1.5);
  const o = S.outlineState(t); for (const m of ol) ln(m, o.p, o.a * o.k * 1.2);
  for (const r of rings) { const u = seg(r.t0, r.t0 + 0.85, t); r.m.visible = u > 0 && u < 1; r.m.material.uniforms.uP.value = outExpo(u); r.m.material.uniforms.uK.value = Math.pow(1 - u, 1.6) * 2.6 * Math.min(1, r.k); }
  const mo = S.mood(t); for (let i = 0; i < DUST; i++) { const d = DS[i], a = t * (0.10 + 0.12 * d[4]) + d[3]; const x = d[0] + 0.6 * Math.sin(a), y = ((d[1] + t * 0.05 * (0.4 + d[5])) % 7), z = d[2] + 0.6 * Math.cos(a * 0.8); const r = Math.hypot(x, z); dust.set(i, x, y, z, (0.10 + 0.35 * d[4] * d[4]) * (1 - ss(5, 7, r)) * ss(0, 0.6, y) * (1 - ss(5.5, 7, y)) * (0.35 + 0.65 * mo.spot) * (0.6 + 0.4 * Math.sin(t * 1.7 + d[3] * 3)), 0.010 + 0.012 * d[5]); } dust.flush();
  const em = S.embers(t); emb.visible = !!em && em[1] > em[0].k0 && em[1] < em[0].k1 + 2.4; if (emb.visible) { const [E, te] = em, [x, z] = sq('e7'), m0 = E.k0 + (E.k1 - E.k0) * 0.42 - 0.08; for (let i = 0; i < EMB; i++) { const e = ES[i], b = m0 + 0.62 * (0.35 * e[1] + 0.65 * e[3]), d = te - b; if (d < 0) { emb.set(i, 0, -50, 0, 0, 0.01); continue; } const life = 0.8 + 1.3 * e[4], u = clamp(d / life), dr = 1 - Math.exp(-d * 2.2); emb.set(i, x + e[0] * (1 + 3.6 * dr) + 0.16 * Math.sin(d * 5 + e[5] * 6), e[1] + 1.15 * dr * (0.35 + e[5]) - 0.10 * d * d, z + e[2] * (1 + 3.6 * dr) + 0.16 * Math.cos(d * 4 + e[6] * 6), 7 * (1 - u) * (1 - u) * (0.4 + e[6]), 0.011 + 0.014 * e[5], 1 - u); } emb.flush(); }
  for (const s of streaks) { const p = S.pieces(clamp(t, s.t0, s.t1)).find((q) => q.id === s.id); const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); const u = t >= s.t1 ? 1 : t <= s.t0 || !p ? 0 : clamp(((p.x - s.a[0]) * (s.b[0] - s.a[0]) + (p.z - s.a[1]) * (s.b[1] - s.a[1])) / (L * L)); const k = 1 - ss(s.t1, s.t1 + 0.42, t); s.m.visible = u > 0.03 && k > 0.004; const q = s.m.material.uniforms; q.uP.value = u; q.uE.value = Math.max(0, u - 0.62) + ss(s.t1 - 0.05, s.t1 + 0.42, t) * 0.62; q.uK.value = k * 1.7; }
  { const act = S.BURSTS.filter((b) => t > b[1] && t < b[1] + 1.15).slice(-BM); burst.visible = act.length > 0; if (burst.visible) { for (let j = 0; j < BM; j++) for (let i = 0; i < BN; i++) { const b = act[j], n = j * BN + i; if (!b) { burst.set(n, 0, -50, 0, 0, 0.01); continue; } const e = BP[i], d = t - b[1], [x, z] = sq(b[0]), spark = b[3] && i % 2, life = spark ? 0.35 + 0.65 * e[1] : 0.45 + 0.7 * e[1], u = d / life; if (u >= 1) { burst.set(n, 0, -50, 0, 0, 0.01); continue; }
    if (spark) { const v = (1.6 + 4.2 * e[2]) * b[2], g = 1 - Math.exp(-d * 3); burst.set(n, x + Math.cos(e[0]) * (0.25 + v * g / 3), Math.max(0.02, 0.35 + (1.2 + 3.4 * e[3]) * d - 5.2 * d * d), z + Math.sin(e[0]) * (0.25 + v * g / 3), 9 * Math.pow(1 - u, 1.4), 0.012 + 0.012 * e[4], 1); }
    else { const g = 1 - Math.exp(-d * 5.5); burst.set(n, x + Math.cos(e[0]) * (0.36 + 0.95 * b[2] * g * (0.45 + 0.55 * e[2])), 0.03 + 0.30 * b[2] * g * e[3], z + Math.sin(e[0]) * (0.36 + 0.95 * b[2] * g * (0.45 + 0.55 * e[2])), 1.15 * b[2] * (1 - u) * (1 - u), 0.018 + 0.030 * e[4], 0.1); } } burst.flush(); } }
  beam.material.uniforms.uK.value = 0.030 * mo.spot; return mo;
}
const KEY0 = new V3(-8.5, 24, -6.5); const shCam = new THREE.PerspectiveCamera(46, 1, 8, 60);
const r2 = (i) => [(i * 0.7548776662 + 0.5) % 1, (i * 0.5698402910 + 0.5) % 1]; const disc = (u, v) => { const r = Math.sqrt(u), a = v * 6.2831853; return [r * Math.cos(a), r * Math.sin(a)]; };
const LENS = Array.from({ length: N }, (_, i) => { const a = i * 2.39996323, r = Math.sqrt((i + 0.5) / N); return [r * Math.cos(a), r * Math.sin(a)]; }); // eşit dağılımlı mercek örnekleri
const PERM = (() => { const p = [...Array(N).keys()], r = rng(3); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; })();
const SHIFT = 0.13;
function setCam(c, t) { const s = S.camera(t); c.position.set(...s.pos); c.up.set(0, 1, 0); if (Math.abs(s.pos[0] - s.tgt[0]) + Math.abs(s.pos[2] - s.tgt[2]) < 0.01) c.up.set(0, 0, -1); c.lookAt(...s.tgt); c.fov = s.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); return s; }
const PR = Q.get('prof'); let pt = 0; const px4 = new Uint8Array(4); const mark = (n) => { if (!PR) return; const gl = R.getContext(); gl.finish(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px4); const q = performance.now(); if (n) window.PROF[n] = (window.PROF[n] || 0) + q - pt; pt = performance.now(); };
export function draw(t) {
  R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear(); let apPx = 0;
  for (let j = 0; j < N; j++) { const i = (j + (N >> 1)) % N; // orta örnek önce: arka plan ondan gelir
    const ti = t + ((i + 0.5) / N - 0.5) * 0.55 / S.FPS, key = apply(ti); const mo = applyFx(ti); const cs = setCam(cam, ti), li = PERM[i];
    // mercek + piksel altı kayma
    const e = cam.matrixWorld.elements, rt_ = v1.set(e[0], e[1], e[2]).clone(), up = v2.set(e[4], e[5], e[6]).clone(), fw = new V3(-e[8], -e[9], -e[10]); const F = Math.max(0.3, new V3(...cs.focus).sub(cam.position).dot(fw)); const [lx, ly] = LENS[li], ap = cs.ap * 0.62, [jx, jy] = r2(i + 1);
    cam.position.addScaledVector(rt_, lx * ap).addScaledVector(up, ly * ap); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); const P = cam.projectionMatrix.elements; const p00 = P[0], p11 = P[5]; P[8] = -lx * ap * p00 / F + (jx - 0.5) * 2 / W; P[9] = -ly * ap * p11 / F + (jy - 0.5) * 2 / H + SHIFT; apPx = ap * p11 * H * 0.5 / F;
    U.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); U.uEye.value.copy(cam.position); U.uFocus.value.set(fw.x, fw.y, fw.z, F); U.uLens.value.set(lx * ap, ly * ap, 0, ap); U.uRt.value.copy(rt_); U.uUp.value.copy(up); U.uTime.value = ti; U.uFr.value = i;
    // ışık alanı
    const si = i % SN, [lu, lv] = r2(si * 1 + 7), [dx, dy] = disc(lu, lv); U.uKey.value.set(KEY0.x + dx * 1.5, KEY0.y, KEY0.z + dy * 1.5); U.uKeyDir.value.set(0.1, 0, -0.6).sub(KEY0).normalize(); const kd = 5.2 * lerp(0.80, 1, mo.spot); U.uKeyC.value.set(1.0, 0.80, 0.56).multiplyScalar(kd); U.uSpot.value = clamp(mo.spot); U.uEnvK.value = lerp(1.05, 2.3, clamp(mo.spot)); U.uRim.value.set(0.42, 0.68, 1.0).multiplyScalar(1.5);
    room.material.uniforms.uSharp.value = mo.sharp; room.material.uniforms.uBgK.value = mo.bg * lerp(0.42, 1, mo.spot) * 1.6; if (i === N >> 1) { R.setRenderTarget(bgRT); R.render(roomScene, cam); }
    shCam.position.copy(U.uKey.value); shCam.lookAt(0.1, -1, -0.4); shCam.updateMatrixWorld(); shCam.matrixWorldInverse.copy(shCam.matrixWorld).invert(); U.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
    const vp = U.uVP.value.clone(); U.uSh.value = null; mark();
    if (shState[si] !== key) { U.uVP.value.copy(U.uShM.value); R.setRenderTarget(shadows[si]); R.clear(true, true, false); R.render(casters, cam); shState[si] = key; U.uVP.value.copy(vp); } U.uSh.value = shadows[si].depthTexture;
    mark('golge'); if (aoKey !== key) { R.setRenderTarget(aoRT); R.setClearColor(0xffffff, 1); R.clear(); R.render(aoScene, aoCam); R.setClearColor(0, 0); aoKey = key; }
    mark('ao'); if (cs.pos[1] < 60) { U.uMir.value = 1; R.setRenderTarget(refl); R.clear(); U.uRes.value.set(W >> 1, H >> 1); R.render(mirrored, cam); blurM.uniforms.t.value = refl.texture; blurM.uniforms.px.value.set(1.2 / (W >> 1), 0); pass(blurA, refl2); blurM.uniforms.t.value = refl2.texture; blurM.uniforms.px.value.set(0, 1.2 / (H >> 1)); pass(blurA, refl); U.uMir.value = 0; U.uRes.value.set(W, H); }
    mark('yansima'); const [ja, jb] = disc(...r2(i * 3 + 11)); U.uJ.value.set(0, 0, ja, jb);
    R.setRenderTarget(main); R.clear(true, true, false); R.render(world, cam); mark('sahne'); R.render(bgQ, quadC); R.render(fx, cam); mark('fx'); addM.uniforms.k.value = 1 / N; pass(addM, acc); mark('topla');
  }
  dofM.uniforms.k.value = apPx * 2.1 / Math.sqrt(N); pass(dofM, dof);
  let src = dof; B.forEach((b, i) => { downM.uniforms.t.value = src.texture; downM.uniforms.px.value.set(0.5 / b.width, 0.5 / b.height); downM.uniforms.th.value = i === 0 ? 1.15 : 0; pass(downM, b); src = b; }); B.forEach((b, i) => { for (let k = 0; k < 2; k++) { blurM.uniforms.t.value = b.texture; blurM.uniforms.px.value.set(1 / b.width, 0); pass(blurM, B2[i]); blurM.uniforms.t.value = B2[i].texture; blurM.uniforms.px.value.set(0, 1 / b.height); pass(blurM, b); } });
  const m = S.mood(t), u = gradeM.uniforms; u.cool.value = m.cool; u.rew.value = m.rewind; u.flash.value = m.flash; u.open.value = 1; u.fade.value = m.dim; u.ex.value = m.ex; u.seed.value = (t * 997) % 613; pass(gradeM, null); mark('son');
}
let aoKey = '';
const project = (x, y, z) => { const p = new V3(x, y, z).project(vcam); return [(p.x * 0.5 + 0.5) * OW, (0.5 - p.y * 0.5) * OH, p.z < 1]; };
window.renderFrame = async (t, q = 0.96) => { const a = performance.now(); draw(t); setCam(vcam, t); vcam.projectionMatrix.elements[9] = SHIFT; octx.setTransform(1, 0, 0, 1, 0, 0); octx.imageSmoothingQuality = 'high'; octx.drawImage(R.domElement, 0, 0, out.width, out.height); octx.setTransform(OK, 0, 0, OK, 0, 0); if (!Q.get('nohud')) drawHud(octx, t, project); window.lastMs = performance.now() - a; const b = await new Promise((ok) => out.toBlob(ok, 'image/jpeg', q)); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
window.READY = true;
