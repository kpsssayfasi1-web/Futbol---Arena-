// Ortak gölgelendirici parçaları: gökyüzü, ışık, gölge, misina ışığı. Bütün malzemeler aynı ışığı okur.
export const ORTAK = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform vec3 uSun, uSunC, uZen, uHor, uGnd, uGlow, uDisc, uKam; uniform float uGece, uT, uTohum;
uniform sampler2D uSh; uniform mat4 uShM; uniform float uShOn; uniform vec4 uMis; uniform vec3 uMisC; uniform vec2 uNabiz; uniform vec4 uFen[2]; uniform vec3 uFenC;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y), mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
vec3 gok(vec3 d, float r){ // yansımalar için yumuşatılmış gökyüzü
  float y = d.y; vec3 c = mix(uHor, uZen, pow(clamp(y, 0., 1.), mix(.5, .75, r))); c = mix(c, uGnd, smoothstep(.06 + r*.3, -.10 - r*.45, y));
  float s = max(dot(d, uSun), 0.); c += uGlow * (pow(s, mix(48., 5., r)) * mix(1.2, .35, r)); return c; }
vec3 cevre(vec3 n){ float k = n.y * .5 + .5; return mix(uGnd, mix(uHor, uZen, .45), smoothstep(0., 1., k)) * (.72 + .28 * k) + uGlow * .10 * max(dot(n, uSun) * .5 + .5, 0.); }
float golge(vec3 p, vec3 n){ if (uShOn < .01) return 1.; vec4 q = uShM * vec4(p + n * .022, 1.); vec3 u = q.xyz * .5 + .5; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 1.;
  float s = 0., px = 1. / 2048., a = 6.283 * h21(gl_FragCoord.xy + uTohum); mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a));
  for (int i = 0; i < 4; i++) { vec2 o = R * (vec2(float(i & 1), float(i >> 1)) * 2. - 1.) * px * 1.4; s += step(u.z - .0012, texture2D(uSh, u.xy + o).r); } return mix(1., s * .25, uShOn); }
vec3 parlak(vec3 n, vec3 v, vec3 l, float r, vec3 f0){ vec3 h = normalize(l + v); float a = r * r, a2 = a * a, nh = max(dot(n, h), 0.), d = nh * nh * (a2 - 1.) + 1., nl = max(dot(n, l), 0.), nv = max(dot(n, v), .05), k = a * .5 + .05;
  return (f0 + (1. - f0) * pow(1. - max(dot(h, v), 0.), 5.)) * min(a2 / (3.1416 * d * d + 1e-5), 24.) * nl / (4. * (nl * (1. - k) + k) * (nv * (1. - k) + k)); }
vec3 misinaIsigi(vec3 p, vec3 n){ // uMis: x, y, z başı, z ucu
  float z = clamp(p.z, min(uMis.z, uMis.w), max(uMis.z, uMis.w)); vec3 L = vec3(uMis.x, uMis.y, z) - p; float d2 = dot(L, L); vec3 l = L / sqrt(d2 + 1e-4);
  float gucu = 1. + uNabiz.y * 5. * exp(-pow((z - uNabiz.x) * 1.2, 2.)); return uMisC * gucu * (max(dot(n, l) * .75 + .25, 0.)) / (.10 + d2 * 3.2 + d2 * d2 * 4.); }
vec3 fenerIsigi(vec3 p, vec3 n){ vec3 c = vec3(0.); for (int i = 0; i < 2; i++) { vec3 L = uFen[i].xyz - p; float d2 = dot(L, L); c += uFenC * max(dot(n, L / sqrt(d2)) * .7 + .3, 0.) * uFen[i].w / (.6 + d2 * .16); } return c; }
`;
export const ARKA = /* glsl */`
varying vec2 vUv; uniform mat4 uGeri; uniform float uYan; uniform vec3 uAy, uSeaD, uSeaS;
vec3 yildiz(vec3 d){ vec2 p = vec2(atan(d.x, -d.z), d.y) * 90.; vec2 i = floor(p), f = fract(p) - .5; float h = h21(i); float s = step(.90, h) * smoothstep(.10, .0, length(f - (vec2(h21(i + 3.), h21(i + 7.)) - .5) * .6)); return vec3(.75, .85, 1.) * s * (.5 + .5 * sin(uT * 2. + h * 90.)) * smoothstep(.03, .2, d.y); }
vec3 tamGok(vec3 d){
  vec3 c = mix(uHor, uZen, pow(clamp(d.y, 0., 1.), .5)); float s = max(dot(d, uSun), 0.);
  c += uGlow * (pow(s, 7.) * .42 + pow(s, 60.) * .7); c += uDisc * smoothstep(.99925, .99962, s) * 5. * (1. - uGece);
  vec2 q = vec2(atan(d.x, -d.z) * 3.2 + uT * .004, d.y * 17.); float b = smoothstep(.52, .86, fbm(q * vec2(1., 1.) + 4.)) * smoothstep(.0, .06, d.y) * smoothstep(.75, .25, d.y);
  c = mix(c, uHor * 1.12 + uGlow * (.18 + .55 * pow(s, 4.)), b * .55 * (1. - .55 * uGece));
  float m = dot(d, uAy); vec3 cz = normalize(cross(uAy, vec3(0, 1, 0))); vec2 mu = vec2(dot(d, cz), dot(d, cross(cz, uAy))) / .036; float disk = smoothstep(1.03, .97, length(mu));
  vec3 ay = vec3(1., .95, .84) * (1.55 - .45 * smoothstep(.45, .62, fbm(mu * 1.6 + 9.))); c += uGece * (vec3(.42, .52, .75) * (pow(max(m, 0.), 900.) * .55 + pow(max(m, 0.), 60.) * .22)); c = mix(c, ay * 1.35, disk * uGece); c += yildiz(d) * uGece * (1. - disk);
  return c; }
float ada(float a, float h, float s){ return h * (smoothstep(.0, 1., fbm(vec2(a * s, s))) - .32); }
void main(){
  vec4 w = uGeri * vec4(vUv * 2. - 1., 1., 1.); vec3 d = normalize(w.xyz / w.w - uKam); vec3 c; float az = atan(d.x, -d.z);
  if (d.y > 0.) c = tamGok(d);
  else {
    float yk = uKam.y + 15.; float t = yk / max(-d.y, .0025); vec2 p = uKam.xz + d.xz * t; float uz = clamp(t / 500., 0., 1.);
    vec2 g = vec2(0.); float a = 1.; vec2 q = p * vec2(.34, .62); for (int i = 0; i < 4; i++) { float n0 = vn(q + uT * vec2(.35, .22) * (1. + float(i) * .4)), nx = vn(q + vec2(.12, 0) + uT * vec2(.35, .22) * (1. + float(i) * .4)), ny = vn(q + vec2(0, .12) + uT * vec2(.35, .22) * (1. + float(i) * .4)); g += a * (vec2(nx, ny) - n0) / .12; a *= .62; q = mat2(.8, .6, -.6, .8) * q * 2.15; }
    g *= mix(.105, .035, uz); vec3 n = normalize(vec3(-g.x, 1., -g.y)); float fr = .03 + .97 * pow(1. - max(dot(-d, n), 0.), 5.); vec3 r = reflect(d, n); r.y = abs(r.y);
    vec3 su = mix(uSeaD, uSeaS, clamp(.30 + (g.x + g.y) * 1.1 + .25 * vn(p * .03), 0., 1.)); c = mix(su, mix(uHor, uZen, pow(r.y, .5)) + uGlow * pow(max(dot(r, uSun), 0.), 10.) * .5, clamp(fr, 0., .92));
    c += uDisc * pow(max(dot(r, uSun), 0.), 420.) * 3.2 * (1. - uGece); c += vec3(1., .93, .78) * uGece * (pow(max(dot(r, uAy), 0.), 260.) * 1.9 + pow(max(dot(r, uAy), 0.), 30.) * .10);
    c = mix(c, uHor, smoothstep(.55, 1., uz) * .55);
  }
  float y1 = ada(az + 3.1, .062, 3.7), y2 = ada(az + 9.7, .036, 7.3); vec3 sis = mix(uHor, uZen, .35);
  c = mix(c, mix(sis, uGnd * .55, .32), smoothstep(-.0008, .0010, y1 - d.y) * step(0., d.y + .0004) * step(.0, y1)); c = mix(c, mix(sis, uGnd * .35, .55), smoothstep(-.0008, .0010, y2 - d.y) * step(0., d.y + .0004) * step(.0, y2));
  gl_FragColor = vec4(c, 1.);
}`;
export const TAS = /* glsl */`
varying vec3 vP, vN, vO; varying float vA; uniform vec3 uRenk, uAlt, uMaden; uniform float uPur, uYok, uSiyah, uKor, uTac, uBoy;
void main(){
  vec3 n = normalize(vN), v = normalize(uKam - vP); float ke = 0.;
  if (uYok > 0.) { float g = vn3(vO * 13.) * .20 + vn3(vO * 34.) * .12 + (1. - vO.y / uBoy) * .72, e = uYok * 1.16 - .06; if (g < e) discard; ke = smoothstep(e + .07, e, g); }
  float bilezik = smoothstep(.090, .098, vO.y) * smoothstep(.150, .140, vO.y), tac = uTac > 0. ? smoothstep(uTac, uTac + .012, vO.y) : 0.; float md = max(bilezik, tac);
  float ben = vn3(vO * 5.); vec3 al = mix(uAlt, uRenk, .55 + .45 * ben); al = mix(al, uMaden, md); float r = mix(uPur, .27, md), ao = vA;
  float yer = mix(.42, 1., smoothstep(0., .34, vP.y + .02)); float so = golge(vP, n); float nl = dot(n, uSun);
  float yumusak = mix(max((nl + .28) / 1.28, 0.) * .9, max(nl, 0.), uSiyah); vec3 f0 = mix(vec3(mix(.045, .055, uSiyah)), uMaden, md);
  vec3 dif = al * (1. - md * .85); vec3 c = dif * (uSunC * yumusak * mix(so, 1., .0) * mix(.45 + .55 * ao, 1., .2) + cevre(n) * ao * ao * mix(.45, 1., yer));
  c += dif * vec3(1., .62, .40) * uSunC * .05 * (1. - uSiyah) * (1. - ao) * so;                                    // fildişinde sıcak geçirgenlik
  vec3 re = reflect(-v, n); float fr = pow(1. - max(dot(n, v), 0.), 5.); vec3 F = f0 + (max(vec3(1. - r), f0) - f0) * fr;
  vec3 yz = normalize(vec3(-.62, .74, .28)), kx = normalize(cross(yz, vec3(0, 1, 0))), ky = cross(kx, yz); vec2 k2 = vec2(dot(re, kx), dot(re, ky)) / max(dot(re, yz), .001); float s = .05 + r * .5; // uzun yumuşak pencere ışığı
  float pencere = step(0., dot(re, yz)) * smoothstep(.34 + s, .34 - s * .6, abs(k2.x)) * smoothstep(.62 + s, .62 - s * .6, abs(k2.y)); float so2 = clamp(ao * 1.25 - .12, 0., 1.);
  c += F * (gok(re, r) * 1.15 + pencere * (uHor * .9 + .55) * mix(1.25, .8, uGece)) * so2; c += parlak(n, v, uSun, max(r, .16), f0) * uSunC * so;
  vec3 mi = misinaIsigi(vP, n) * mix(.5, 1., ao), fe = fenerIsigi(vP, n) * mix(.6, 1., ao); c += (mi + fe) * (dif * 1.1 + F * .55 + .02);
  c += uGece * mix(vec3(.10, .15, .27), vec3(.17, .24, .42), uSiyah) * pow(1. - max(dot(n, v), 0.), 2.6) * (.4 + .6 * max(n.y, 0.)) * ao * 1.6;           // ay ışığı kenarı
  c += uMaden * uKor * (.35 * pow(1. - max(dot(n, v), 0.), 2.) + md * 1.6); c += uAlt * 0.; c = mix(c, vec3(1., .72, .30) * 5.5, ke * step(.001, uYok));
  gl_FragColor = vec4(c, 1.);
}`;
export const TASV = /* glsl */`attribute float ao; varying vec3 vP, vN, vO; varying float vA; void main(){ vO = position; vA = ao; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const YERV = /* glsl */`varying vec3 vP, vN; varying vec4 vC; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; vC = gl_Position; }`;
export const TAHTA = /* glsl */`
varying vec3 vP, vN; varying vec4 vC; uniform sampler2D uAO, uIs, uAyna; uniform vec3 uAcik, uKoyu, uKenar; uniform float uAynaG;
void main(){
  vec3 n = normalize(vN), v = normalize(uKam - vP); vec2 p = vP.xz; bool ust = n.y > .9; vec3 al; float r = .30, oyuk = 0.; vec2 q = p + 4.; bool ic = max(abs(p.x), abs(p.y)) < 4.;
  float don = fbm(p * 2.2) * .6 + vn(p * 26.) * .14 + vn(p * 90.) * .08;
  if (ust && ic) { vec2 i = floor(q), f = fract(q); float k = mod(i.x + i.y, 2.); float to = h21(i + 2.7); al = mix(uAcik, mix(uKoyu, uKoyu.ggg * vec3(.72, .92, 1.12), .55 * uGece), k < .5 ? 0. : 1.); al *= .90 + .10 * to + (don - .4) * .22; float e = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)); oyuk = smoothstep(.016, .006, e); al *= 1. - .42 * oyuk;
    vec2 yon = abs(f.x - .5) > abs(f.y - .5) ? vec2(sign(f.x - .5), 0.) : vec2(0., sign(f.y - .5)); n = normalize(n + vec3(yon.x, 0., yon.y) * smoothstep(.034, .012, e) * .35); }
  else { al = uKenar * (.86 + .3 * (don - .3)); r = .34; float e = max(abs(p.x), abs(p.y)); if (ust) { oyuk = smoothstep(.03, .012, abs(e - 4.045)); al = mix(al, vec3(.95, .66, .27), oyuk); r = mix(r, .25, oyuk); oyuk = 0.; } }
  float ao = ust ? texture2D(uAO, vec2(p.x, -p.y) / 10. + .5).r : .75 + .25 * smoothstep(-.6, 0., vP.y); vec4 is = ust ? texture2D(uIs, vec2(p.x, -p.y) / 9.6 + .5) : vec4(0.);
  vec3 ir = is.a > .003 ? pow(is.rgb, vec3(2.2)) : vec3(0.); al = mix(al, ir, is.a * .88); float so = golge(vP, vec3(0, 1, 0) * step(.5, n.y) + n * step(n.y, .5));
  vec3 c = al * (uSunC * max(dot(n, uSun), 0.) * so + cevre(n) * ao); vec3 re = reflect(-v, n); float fr = .035 + .75 * pow(1. - max(dot(n, v), 0.), 4.);
  vec3 yan = gok(re, r) * ao; if (ust) { vec2 s = vC.xy / vC.w * .5 + .5; s += n.xz * .02 + (vec2(h21(gl_FragCoord.xy + uTohum), h21(gl_FragCoord.yx + uTohum + 7.)) - .5) * .010; vec4 a = texture2D(uAyna, s); yan = mix(yan, a.rgb, a.a * uAynaG); fr = max(fr, .10 * a.a); }
  c += fr * yan * (1. - .6 * oyuk); c += parlak(n, v, uSun, .34, vec3(.04)) * uSunC * so; c += (misinaIsigi(vP, n) + fenerIsigi(vP, n) * mix(.5, 1., ao)) * (al * .9 + .02);
  c += ir * is.a * (.16 + .30 * uGece);
  gl_FragColor = vec4(c, 1.);
}`;
export const TERAS = /* glsl */`
varying vec3 vP, vN; varying vec4 vC; uniform vec3 uTas;
void main(){
  vec3 n = normalize(vN), v = normalize(uKam - vP); vec2 p = vP.xz; float r = length(p), a = atan(p.x, p.y); float hl = floor(r / 1.55), ns = max(floor(hl * 5.), 6.); float fa = fract((a / 6.2832 + .5) * ns + h21(vec2(hl, 3.))), fr0 = fract(r / 1.55);
  float e = min(min(fr0, 1. - fr0) * 1.55, min(fa, 1. - fa) * 6.2832 * r / ns); vec2 id = vec2(hl, floor((a / 6.2832 + .5) * ns + h21(vec2(hl, 3.)))); bool ust = n.y > .8;
  vec3 al = uTas * (.90 + .13 * h21(id) + (fbm(p * 1.4) - .45) * .20 + (vn(p * 34.) - .5) * .06); if (ust) al *= mix(.68, 1., smoothstep(.0, .045, e));
  float d = max(max(abs(p.x), abs(p.y)) - 4.6, 0.); float ao = ust ? mix(.35, 1., smoothstep(0., 2.1, d)) : .8; float so = golge(vP, n);
  vec2 g = p * .55 + uSun.xz * 2.; float yap = smoothstep(.42, .60, fbm(g * 1.7 + vec2(sin(uT * .5) * .06, uT * .03))) ; so *= mix(1., mix(.55, 1., yap), smoothstep(1., 5., d) * (1. - uGece)); // zeytin dallarının gölgesi, yalnız terasta
  vec3 c = al * (uSunC * max(dot(n, uSun), 0.) * so + cevre(n) * ao) + (fenerIsigi(vP, n) + misinaIsigi(vP, n)) * al * ao; c += (.02 + .3 * pow(1. - max(dot(n, v), 0.), 5.)) * gok(reflect(-v, n), .6) * ao; gl_FragColor = vec4(c, 1.);
}`;
