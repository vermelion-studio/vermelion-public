// Boceto: del hero a rebranding en una sola trama. cuadro(t) dibuja cualquier punto del scroll, de 0 (hero) a 1 (cristal quieto).
// Las medidas están en píxeles de la pantalla que se simula; k es cuántos píxeles reales tiene cada uno.
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mz = (a, b, k) => a + (b - a) * k;
export const tr = (t, a, b) => lim((t - a) / (b - a)), suave = x => (x = lim(x), x * x * (3 - 2 * x)), tramo = (t, a, b) => suave(tr(t, a, b));

// ——— dónde va cada cosa. Son las medidas de la página de hoy
export function plano(W, H) {
  const cel = W <= 760, pad = Math.max(14, W * .014), alto = cel ? W * .17 : Math.min(W * .12, H * .195), dato = cel ? 11 : W < 1200 ? 11 : 11.2 * lim(W / 1536, 1, 1.4), raya = cel ? 22 : Math.round(dato * 1.6), yB = pad + alto + (cel ? 10 : 14), top = yB + raya;
  const eje = cel ? H * .334 : H * .45 + (top - .3) * .5, frente = cel ? W * .58 : Math.min(W * .43, (H - top) * .86) * .696;
  return { W, H, cel, pad, dato, aire: cel ? 8 : W * .008, titulo: [pad, pad, W - pad * 2, alto], barra: [pad, yB, W - pad * 2, raya], cx: W / 2, cy: eje, frente, eje: cel ? H * .65 : eje, c3: cel ? W * .54 : W * .736 };
}

/** La barra crema: cuatro tramos iguales de forma, separados por 2 px. En compu caen en las tres columnas de la página: el cuadrado sobre los títulos,
    los servicios sobre la segunda y la ciudad sobre la tercera. Los mismos números para el lienzo (entrada) y para la barra de verdad: [x, ancho]. */
export function tramos(L) {
  const w = L.barra[2], ct = Math.round(L.dato * .6 * 12 + L.aire * 2), en = (...x) => { const p = x.map(Math.round), q = [...p, w + 2]; return p.map((a, i) => [a, q[i + 1] - a - 2]); };
  if (L.cel) { const [a, b, z] = en(0, (w - ct) * .53, w - ct); return [a, b, [0, 0], z]; }
  const c = v => L.W * v - L.aire - L.pad; return L.W < 1200 ? en(0, w * .19, w * .62, w - ct) : en(0, c(.352), c(.682), w - ct);
}

// ——— la partitura: qué hace cada cosa en cada punto del scroll
const VEL = (() => { const n = 400, v = [0]; for (let i = 1; i <= n; i++) { const x = (i - .5) / n; v.push(v[i - 1] + suave(x / .30) * (1 - suave((x - .66) / .34) * .985)); } return x => { const q = lim(x) * n, i = Math.min(n - 1, q | 0); return mz(v[i], v[i + 1], q - i) / v[n]; }; })();
export function partitura(t, P, u0) {
  const fin = P.frente * 41 / 5, e = VEL(t / .85), s = Math.exp(mz(Math.log(u0), Math.log(fin), e)), celda = s / 41;
  const claro = mz(2.5, 13.4, tramo(t, .585, .835)) * celda; // hasta dónde se abrió la trama, en px
  return { t, s, zoom: s / u0, celda, nucleo: celda * 5, claro, afloja: tramo(t, .515, .675), suelta: tramo(t, .50, .65),
    filo: tramo(t, .685, .78), fondo: tramo(t, .715, .868), apaga: tramo(t, .80, .876), tinta: tr(t, .765, .872), materia: tramo(t, .846, .94), giro: tramo(t, .895, 1),
    hero: 1 - tramo(t, .012, .075), nav: 1 - tramo(t, .50, .60),
    barra: tramo(t, .845, .895), nombres: tr(t, .872, .93), pide: tr(t, .925, .985) };
}

const VS = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.), 0., 1.); }`;
const COMUN = `#version 300 es
precision highp float; precision highp int; out vec4 o; uniform vec2 uRes; uniform float uK, uT; uniform sampler2D uHumo;
const vec3 ROJO = vec3(1., .204, .094), CREMA = vec3(.96, .945, .91);
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hum(vec2 u){ return texture(uHumo, u).r; }
float caja(vec2 p, float m, float w){ vec2 q = clamp((m * .5 - abs(p)) / w + .5, 0., 1.); return mix(q.x * q.y, min(m * m, 1.), smoothstep(.55, 1.3, w)); }
`;
// 1 · el hero, la V y la insignia: un mismo dibujo a distinta distancia
const CAMPO = COMUN + `
uniform sampler2D uPal, uUmb, uGl; uniform vec2 uCel, uCentro, uFoco; uniform ivec2 uFG; uniform vec3 uMano; uniform vec4 uHueco[3]; uniform int uN; uniform float uS, uClaro, uAfloja, uSuelta;
float mas(vec2 p, float px){ vec2 u = p / uRes; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; return textureLod(uPal, u, max(0., log2(px * float(textureSize(uPal, 0).x) / uRes.x))).r; }
float humo(vec2 p){ vec2 u = p / uRes.y; vec2 w = texture(uHumo, u * .23 + vec2(uT * .006, 0.)).gb - .5; return texture(uHumo, u * .30 + w * .20 + vec2(-uT * .009, uT * .013)).r; }
float tiza(vec2 p, float px){ float m = mas(p, px); bool an = uRes.x < uRes.y; float e = an ? 4. * uK : max(px * 2.2, 13. * uK); vec2 g = vec2(mas(p + vec2(e, 0.), e) - mas(p - vec2(e, 0.), e), mas(p + vec2(0., e), e) - mas(p - vec2(0., e), e));
  vec2 L = normalize(uMano.xy - p + .01); float lam = (an ? .72 : .52) - dot(g, L) * (an ? .34 : .62) + .10 * humo(p); float h = max(0., humo(p) - .52) * (an ? .45 : .8) * smoothstep(0., .9, p.y / uRes.y); return clamp(m * lam, 0., 1.) + h * (1. - m); }
float gl(int n, ivec2 g){ if (g.x < 0 || g.y < 0 || g.x > 7 || g.y > 15) return 0.; return texelFetch(uGl, ivec2(g.x + (n % 32) * 8, g.y + (n / 32) * 16), 0).r; }
float uve(ivec2 g){ if (g.y < 3 || g.y > 12 || g.x < 0 || g.x > 6) return 0.; int m = g.y < 7 ? 99 : g.y < 10 ? 54 : g.y < 12 ? 28 : 8; return float((m >> (6 - g.x)) & 1); }
const float HU[21] = float[21](0., .16, .23, .30, .37, .44, .18, .21, .23, .73, .79, .84, .89, .93, .97, 1., 1., .99, 0., 0., 0.);
bool en(vec2 p, vec4 q){ return p.x >= q.x && p.x < q.z && p.y >= q.y && p.y < q.w; }
void main(){
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), d = P - uCentro; float u0 = uCel.x / 8., zoom = uS / u0, aa = smoothstep(1., 1.2, zoom);
  // la letra por la que se entra: cada píxel es un cuadrado, y cada cuadrado es una insignia
  vec2 r = d / uS, gi = floor(r + .5), l = r - gi; ivec2 cv = uFG / ivec2(8, 16), gv = uFG - cv * ivec2(8, 16) + ivec2(gi); vec3 col = vec3(0.);
  float w = 1. / uS, tinte = smoothstep(1.03, 1.9, zoom);
  vec2 p = uFoco + d / zoom; ivec2 cq = ivec2(floor(p / uCel));
  if (cq == cv || zoom > 60.) {
    float v = uve(gv);
    if (v > 0.) {
      vec3 base = mix(CREMA, ROJO, tinte); float det = smoothstep(22., 120., uS), foc = float(gi == vec2(0.)); vec2 cu = (l + .5) * 41., ci = floor(cu), cf = cu - ci - .5;
      float trama = mix(1., textureLod(uUmb, clamp(l + .5, .0005, .9995), max(0., log2(float(textureSize(uUmb, 0).x) / uS))).r, det);
      float an = max(abs(ci.x - 20.), abs(ci.y - 20.)), nuc = foc * step(an, 2.5), cel = uS / 41.; vec2 pc = uCentro + (gi + (ci + .5) / 41. - .5) * uS; vec2 id = ci + gi * 41.;
      float ru = .6 * texture(uHumo, id * .011 + .13).r + .4 * az(id + 3.), dist = max(abs(pc.x - uCentro.x), abs(pc.y - uCentro.y));
      float vive = 1. - smoothstep(0., 1., (uClaro + (ru - .5) * cel * 3.4 - dist) / (cel * 1.6) + .5);
      vive *= 1. - (1. - foc) * smoothstep(ru * .8, ru * .8 + .2, uSuelta);
      float hu = HU[int(clamp(20. - an, 0., 20.))], tin = 1. - hu * hu, ab = clamp(uAfloja * 1.7 - ru * .7, 0., 1.), lado = mix(1., sqrt(tin) * mix(.50, .92, ru), ab), hue = sqrt(max(0., lado * lado - tin)), ant = max(.02, 41. * w);
      float punto = caja(cf, lado * vive, ant) - (hue > .02 ? caja(cf, hue * vive, ant) : 0.), x = mix(trama * caja(cf, vive * 1.02, ant), punto, smoothstep(.0, .22, ab)) * mix(1., .80, uAfloja); x = mix(x, 1., nuc);
      vec2 b = clamp((.5 - abs(l)) / w + .5, 0., 1.); // borde del cuadrado
      col = base * x * mix(1., b.x * b.y, step(26., uS));
    }
    if (zoom > 60.) { o = vec4(col, 1.); return; }
    if (cq == cv && v > 0.) { o = vec4(col, 1.); return; }
    if (cq == cv) { o = vec4(0., 0., 0., 1.); return; }
  }
  // el resto de los caracteres: se agrandan con la cámara y van quedando en penumbra, pero no desaparecen antes de salir
  float libre = 1.; if (zoom < 1.02) for (int i = 0; i < 3; i++) { vec4 q = uHueco[i]; if (en(p, vec4(floor(q.xy / uCel) * uCel, ceil(q.zw / uCel) * uCel))) libre = 0.; }
  float rr = length(p - uMano.xy) / uRes.y, dd = uMano.z * (exp(-rr * rr * 34.) + (az(floor(p / (uCel * .5)) + 11.) - .5) * .3 * exp(-rr * rr * 20.)); vec2 cel = dd > .42 && zoom < 1.3 ? uCel * .5 : uCel;
  vec2 c = floor(p / cel), f = fract(p / cel) * vec2(8., 16.), ce = (c + .5) * cel; float lz = tiza(ce, cel.y * .55); lz += (az(c + floor(zoom > 1.02 ? 0. : uT * 5.)) - .5) * .06 * step(.07, lz);
  int n = int(clamp(lz * 1.12 * float(uN), 0., float(uN - 1))); float tinta = mix(.20, 1., smoothstep(.10, .52, lz));
  ivec2 g = ivec2(floor(f)); vec2 q = f - vec2(g) - .5; float wf = 8. / cel.x / zoom; vec2 e = clamp((abs(q) - .5 + .5 * wf) / wf, 0., 1.) * aa; ivec2 sg = ivec2(sign(q));
  float a = mix(mix(gl(n, g), gl(n, g + ivec2(sg.x, 0)), e.x), mix(gl(n, g + ivec2(0, sg.y)), gl(n, g + sg), e.x), e.y);
  float lejos = 1. / (1. + pow(max(0., zoom - 1.) / 16., 1.25));
  o = vec4(CREMA * a * tinta * libre * lejos, 1.);
}`;
// 2 · el encabezado. La palabra se escribe en caracteres desde el cuadrado hacia afuera y queda maciza, con la trama fina de la versión anterior.
// Al escribir un nombre, el mismo lugar se vuelve un tablero de puntos.
const TITULO = COMUN + `
uniform sampler2D uMasc, uAt, uBase, uFoil, uA, uB; uniform vec4 uCaja; uniform vec2 uCelda, uCentro, uGri; uniform float uNiv, uClaro, uModo, uPaso, uLuz; uniform vec3 uMano, uCur;
void main(){
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), q = P - uCaja.xy, g = q / uCaja.zw * uGri, gc = floor(g), pg = uCaja.zw / uGri;
  vec2 c = floor(q / uCelda), f = q - c * uCelda, ce = (c + .5) * uCelda, pc = ce + uCaja.xy; float ru = .55 * hum(c * .021 + .4) + .45 * az(c + 7.), dist = max(abs(pc.x - uCentro.x), abs(pc.y - uCentro.y));
  float lle = clamp((uClaro - dist + (ru - .5) * 60. * uK) / (250. * uK), 0., 1.); vec2 h = pc - uMano.xy; float R = uCaja.w * .46, m = uMano.z * exp(-dot(h, h) / (R * R));
  // el tablero: un punto por celda, chico si está apagado y grande si es parte de la letra
  if (uModo > 0. && .74 * (gc.x + .5) / uGri.x + .26 * az(gc + 5.) < uModo * 1.01) {
    ivec2 n = ivec2(clamp(gc, vec2(0.), uGri - 1.)); float s = clamp(uPaso * 1.7 - .7 * az(gc + 9.), 0., 1.), a = mix(texelFetch(uA, n, 0).r, texelFetch(uB, n, 0).r, s);
    float r = (.135 + .307 * a) * min(pg.x, pg.y) * step(.04, lle), d = length((fract(g) - .5) * pg), k = clamp(r - d + .5, 0., 1.) * step(.001, r); vec3 col = mix(vec3(.259, .071, .031), mix(vec3(.50, .13, .05), vec3(1., .224, .106), uLuz), smoothstep(.06, .16, a)) * k;
    if (uCur.z > 0. && abs(q.x - uCur.x) < uCur.y * .5 && q.y > uCaja.w * .035 && q.y < uCaja.w * .965) col = mix(col, vec3(1., .984, .937), uCur.z);
    o = vec4(col, 1.); return; }
  // ya escrita: maciza, con la luz que la recorre
  if (lle > .60 + ru * .34 && m < .34 + .5 * az(c + 21.)) {
    vec2 u = q / uCaja.zw; float x = floor(q.x / (6. * uK)) * 6. * uK / uCaja.z, j = floor(u.y * 5.), dx = x - (uMano.x - uCaja.x) / uCaja.z;
    float al = clamp(.48 + .44 * sin(7.4 * x - 1.45 * uT - j * .24 + sin(14. * x + uT)) + .48 * uMano.z * exp(-dx * dx * 190.), 0., .995); o = vec4(mix(texture(uBase, u).rgb, texture(uFoil, u).rgb, al), 1.); return; }
  // escribiéndose: los caracteres se van llenando
  vec2 s = ce; s.x += sin(c.y * .55 + uT * .55) * uCelda.x * .4; float cob = textureLod(uMasc, s / uCaja.zw, log2(uCelda.y * float(textureSize(uMasc, 0).x) / uCaja.z) - .55).r;
  float den = smoothstep(.40, .62, cob) * mix(.10, .93, smoothstep(0., .62, lle)) * step(.001, lle); den = mix(den, den * (.35 + .4 * az(c + floor(uT * 3.))), step(.62, lle)); int n = int(ceil(den * uNiv - .35)); n = clamp(n, 0, int(uNiv)); if (cob < .2) n = 0;
  float a = n == 0 ? 0. : texelFetch(uAt, ivec2(int(f.x) + n * int(uCelda.x), int(f.y)), 0).r;
  o = vec4(mix(ROJO, CREMA, smoothstep(.10, .50, lle)) * a * mix(.70, 1., smoothstep(.1, .7, den)), 1.);
}`;
// 3 · el cuadrado que resulta ser un cristal
const CUBO = COMUN + `
uniform float uZoom, uDesarme; uniform sampler2D uF, uR, uL; uniform vec2 uCentro; uniform float uLado, uD, uFilo, uFondo, uApaga, uTinta, uMat, uSub; uniform mat3 uM; uniform vec3 uLuces;
float ba(float t, float c, float w){ t = (t - c) / w; return exp(-t * t); }
vec3 env(vec3 p, vec3 r){ vec3 h = normalize(r + p * .33); float x = h.x - .12 * h.z, y = h.y - .31 * h.x;
  float a = 2.3 * ba(x, .79, .034) * ba(y, .64, .45) + 2.6 * ba(x, -.944, .026) * ba(y, .11, .44) + 1.3 * ba(h.z, .16, .12) * ba(x, -.85, .28) + .36 * ba(h.z, -.36, .25) * ba(h.y, .7, .42) + 2.5 * ba(y, -.849, .042) * ba(x, .02, .5);
  // Dos paneles de estudio y sus reflejos internos sobre las caras opuestas.
  float caja = ba(x+.27*y,-.43,.18)*smoothstep(.18,.82,y);
  float ventana = ba(x-.11*y,.64,.022)*ba(y,.06,.63);
  return vec3(a) + vec3(.77,.86,1.)*(.43*ba(y,.88,.07)+.54*caja)
       + vec3(1.,.76,.54)*(.72*ventana+.26*ba(y,-.57,.11)*ba(x,.1,.65)); }
void par(inout float t0, inout float t1, inout vec3 n0, inout vec3 n1, vec3 p, vec3 r, vec3 n, float h){ float s = dot(p, n), z = dot(r, n); if (abs(z) < .00001) z = .00001; float a = (-s - sign(z) * h) / z, b = (-s + sign(z) * h) / z; if (a > t0) { t0 = a; n0 = -sign(z) * n; } if (b < t1) { t1 = b; n1 = sign(z) * n; } }
const float CH = .036;
vec2 toca(vec3 p, vec3 r, out vec3 n0, out vec3 n1){ float a = -1e4, b = 1e4; n0 = n1 = vec3(0.); par(a, b, n0, n1, p, r, vec3(1, 0, 0), 1.); par(a, b, n0, n1, p, r, vec3(0, 1, 0), 1.); par(a, b, n0, n1, p, r, vec3(0, 0, 1), 1.);
  for (int i = 0; i < 2; i++) { float f = float(i * 2 - 1); par(a, b, n0, n1, p, r, vec3(1, f, 0), 2. - CH); par(a, b, n0, n1, p, r, vec3(1, 0, f), 2. - CH); par(a, b, n0, n1, p, r, vec3(0, 1, f), 2. - CH); }
  n0 = normalize(n0); n1 = normalize(n1); return vec2(a, b); }
float fr(float a){ return mix(0., .052, uMat) + .948 * uMat * pow(1. - clamp(a, 0., 1.), 5.); }
vec4 rayo(vec2 pt, float eta, float px){
  vec3 ro = uM * vec3(0., 0., uD), rd = uM * normalize(vec3(pt, -uD)), na, nb; vec2 z = toca(ro, rd, na, nb); if (z.x >= z.y) return vec4(0.);
  vec3 p = ro + rd * z.x, ent = p, l = env(p * uM, reflect(rd, na) * uM) * fr(-dot(rd, na)); l = l / (1. + l * 2.3);
  vec3 r = refract(rd, na, 1. / eta); float inten = 1., zr = mix(1., -.985, uFondo), rojo = 1. - uApaga; float tapa = 0.;
  for (int j = 0; j < 3; j++) { vec3 n, nn; float len = toca(p, r, nn, n).y; if (len < .0001) break;
    if (j == 0) { float fac = abs(dot(rd, na)); vec3 q = ent + r * .235, tin = vec3(0.); vec2 uv = vec2(0.);
      if (na.z > .99 && max(abs(q.x), abs(q.y)) < 1.) { uv = vec2(q.x, -q.y) * .5 + .5; tin = textureLod(uF, uv, max(0., log2(1024. * px * .5))).rgb; }
      if (abs(na.x) > .99 && max(abs(q.y), abs(q.z)) < 1.) { uv = vec2(-q.z * sign(na.x), -q.y) * .5 + .5; float ld = max(0., log2(1024. * px * .7)); tin = na.x > 0. ? textureLod(uR, uv, ld).rgb : textureLod(uL, uv, ld).rgb; }
      if (uTinta < .999) { vec2 g = abs(fract(uv * 56.) - .5) * 2.; tin *= clamp((uTinta * 1.15 - max(g.x, g.y)) / (px * 56.) + .5, 0., 1.); }
      float lateral = step(.99,abs(na.x));
      l += tin * mix(smoothstep(.10,.92,fac),.84-.78*uZoom,lateral);
      if (uZoom>.01 && lateral>.5) l += textureLod(uF,uv,4.).rgb*.26*uZoom;
      if (na.z > .99) {
        l += textureLod(uF,uv+vec2(.048,-.055),3.).rgb * .115;
        if(uZoom>.01) {
          vec2 reflejo = uv + vec2(.12*sin(uv.y*14.),.25);
          l += uZoom*.10*textureLod(uF,reflejo,3.).rgb;
          float linea = .12+.18*uv.x;
          l += uZoom * vec3(1.,.85,.62) * (.15*ba(uv.y,linea,.006) + .05*ba(uv.y,linea,.024));
        }
      } tapa = clamp(max(tin.r, tin.g) * 1.04, 0., 1.); }
    if (rojo > .002) { float tz = (zr - p.z) / r.z; vec3 h = p + r * tz;
      if (tz > -.0001 && tz < len + .0001 && max(abs(h.x), abs(h.y)) < 1.) { float bor = max(abs(h.x), abs(h.y)); l += ROJO * rojo * inten * (1. - tapa) * mix(1., .78 + .10 * smoothstep(.3, 1., bor), uFondo); break; }
      vec3 q = p + r * len; float dz = q.z - zr; if (dz > 0. && abs(n.z) < .7) l += ROJO * rojo * inten * (1. - tapa) * (1. - uMat * .7) * (.035 + .30 * exp(-dz * 1.9)); if (uMat < .30) break; }
    p += r * len; vec3 fu = refract(r, -n, eta);
    if (dot(fu, fu) > .3) { vec3 w = p * uM, dd = fu * uM, lu = env(w, dd) * .64 * uMat; lu = lu / (1. + lu * 4.8); l += lu * inten; inten *= fr(dot(r, n)); }
    vec3 uv = abs(p); float dm = max(uv.x, uv.y), g = max(.0042, px * .85); l += vec3(.67, .8, .94) * inten * uMat * (.40 * .0042 / g * ba(dm, .966, g) + .34 * ba(uv.z, .974, max(.009, px)) * step(.985, dm));
    r = reflect(r, n); if (inten < .005) break; }
  // filos: dos hilos de luz que no son parejos, como en una pieza pulida
  vec3 ab = abs(ent); float bo = abs(na.x) > .7 && ab.x > ab.z ? max(ab.z, ab.y) : abs(na.y) > .7 ? max(ab.x, ab.z) : max(ab.x, ab.y), lg = ent.x * .87 + ent.y * .68, li = .60 + .80 * ba(lg, .14, .24) + .55 * ba(lg, 1.44, .36) + .40 * ba(lg, -.87, .26);
  float g1 = max(.0050, px * .75), bi = float(max(max(abs(na.x), abs(na.y)), abs(na.z)) < .99);
  l += vec3(1., .94, .86) * li * uFilo * ((.08+.32*ba(lg,.14,.66))*bi + .64*.0050/g1*ba(bo,.957,g1));
  l += uMat * (vec3(.82, .92, 1.) * (.30 * ba(ent.x - .41 * ent.y, .54, .055) * ba(bo, .98, .036) + .12 * ba(ent.x - .41 * ent.y, -.64, .18) * ba(bo, .97, .038)) + vec3(.84, .91, .96) * (.010 + .030 * pow(max(ab.x, ab.y), 8.) + .020 * ba(ent.x - .72 * ent.y, -.71, .30)));
  // Reflejos cálidos en las esquinas y una segunda línea fría detrás del bisel.
  float arista = ba(bo,.974,.021);
  float esquina = ba(min(ab.y, max(ab.x,ab.z)),.96,.13);
  float brillo = .34 + .6*ba(lg,-.24,.31)+.8*ba(lg,1.46,.17);
  l += uMat * (vec3(1.,.69,.38) * arista * (.14+esquina*.74) * brillo
    + vec3(.58,.78,1.) * ba(bo,.927,.007)*brillo*.38
    + vec3(1.,.91,.74) * ba(bo,.99,.06)*esquina*.22);
  // El pabellón se ve a través del frente. Los puntos de luz viajan con el giro.
  float bisel = ba(bo,.991,.008) + .42*ba(bo,.944,.009);
  float barrido = dot(ent,vec3(.74,-.52,.14)) + (rd*uM).x;
  float destello = ba(barrido,.67,.09)+ba(barrido,-.5,.16);
  l += uMat*(bisel*vec3(.83,.89,.95)*(.18+destello*.86)
     + vec3(.81,.9,1.)*ba(barrido,.48,.25)*.026
     + vec3(1.,.71,.43)*ba(bo,.958,.055)*destello*.32);
  return vec4(l, 1.);
}
void main(){
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); float U = uLado * (uD - 1.) / (2. * uD), px = 1. / U; vec4 s = vec4(0.); int n = int(uSub);
  const vec3 PR[4] = vec3[4](vec3(2., .9, .2), vec3(1.2, 1.4, .7), vec3(.6, 1.2, 1.3), vec3(.2, .5, 1.8));
  for (int i = 0; i < n * n; i++) { vec2 a = (vec2(i % n, i / n) + .5) / float(n) - .5, pt = (P + a - uCentro) * vec2(1., -1.) * px; vec4 b = rayo(pt, mix(1.0001, 1.495 + (float(i % 4) - 1.5) * .016 * float(n > 1), uMat), px); s += n > 1 ? vec4(b.rgb * PR[i % 4], b.a) : b; }
  s /= float(n * n);
  // El borde orientado al cuerpo se abre primero, en la misma grilla que las letras.
  vec2 celda = floor(P / vec2(6.,9.));
  float ruido = fract(52.982 * fract(dot(celda,vec2(.06711,.005837))));
  float orden = .52-.65*(P.x-uCentro.x)/uLado + .32*(ruido-.5);
  float corte = smoothstep(orden-.08,orden+.08,uDesarme*1.36-.16);
  o = s * (1.-corte);
}`;
// 4 · el mismo vidrio, con otras medidas: una puerta
const VIDRIO = COMUN + `
uniform vec3 uS;
uniform sampler2D uF, uR, uL; uniform vec2 uCentro; uniform float uLado, uD, uFilo, uFondo, uApaga, uTinta, uMat, uSub; uniform mat3 uM; uniform vec3 uLuces;
float ba(float t, float c, float w){ t = (t - c) / w; return exp(-t * t); }
vec3 env(vec3 p, vec3 r){ vec3 h = normalize(r + p * .33); float x = h.x - .12 * h.z, y = h.y - .31 * h.x;
  float a = 2.3 * ba(x, .79, .034) * ba(y, .64, .45) + 2.6 * ba(x, -.944, .026) * ba(y, .11, .44) + 1.3 * ba(h.z, .16, .12) * ba(x, -.85, .28) + .36 * ba(h.z, -.36, .25) * ba(h.y, .7, .42) + 2.5 * ba(y, -.849, .042) * ba(x, .02, .5);
  return vec3(a) + vec3(.82, .92, 1.) * ba(y, .88, .07) * .28; }
void par(inout float t0, inout float t1, inout vec3 n0, inout vec3 n1, vec3 p, vec3 r, vec3 n, float h){ float s = dot(p, n), z = dot(r, n); if (abs(z) < .00001) z = .00001; float a = (-s - sign(z) * h) / z, b = (-s + sign(z) * h) / z; if (a > t0) { t0 = a; n0 = -sign(z) * n; } if (b < t1) { t1 = b; n1 = sign(z) * n; } }
const float CH = .010;
vec2 toca(vec3 p, vec3 r, out vec3 n0, out vec3 n1){ float a = -1e4, b = 1e4; n0 = n1 = vec3(0.); par(a, b, n0, n1, p, r, vec3(1, 0, 0), uS.x); par(a, b, n0, n1, p, r, vec3(0, 1, 0), uS.y); par(a, b, n0, n1, p, r, vec3(0, 0, 1), uS.z);
  for (int i = 0; i < 2; i++) { float f = float(i * 2 - 1); par(a, b, n0, n1, p, r, vec3(1, f, 0), uS.x + uS.y - CH); par(a, b, n0, n1, p, r, vec3(1, 0, f), uS.x + uS.z - CH); par(a, b, n0, n1, p, r, vec3(0, 1, f), uS.y + uS.z - CH); }
  n0 = normalize(n0); n1 = normalize(n1); return vec2(a, b); }
float fr(float a){ return mix(0., .052, uMat) + .948 * uMat * pow(1. - clamp(a, 0., 1.), 5.); }
vec4 rayo(vec2 pt, float eta, float px){
  vec3 ro = uM * vec3(0., 0., uD), rd = uM * normalize(vec3(pt, -uD)), na, nb; vec2 z = toca(ro, rd, na, nb); if (z.x >= z.y) return vec4(0.);
  vec3 p = ro + rd * z.x, ent = p, l = env(p * uM, reflect(rd, na) * uM) * fr(-dot(rd, na)); l = l / (1. + l * 2.3);
  vec3 r = refract(rd, na, 1. / eta); float inten = 1., zr = mix(1., -.985, uFondo), rojo = 1. - uApaga; float tapa = 0.;
  for (int j = 0; j < 3; j++) { vec3 n, nn; float len = toca(p, r, nn, n).y; if (len < .0001) break;
    if (j == 0) { float fac = abs(dot(rd, na)); vec3 q = (ent + r * .004) / uS, tin = vec3(0.); vec2 uv = vec2(0.);
      if (abs(na.z) > .99 && max(abs(q.x), abs(q.y)) < 1.) { uv = vec2(q.x, -q.y) * .5 + .5; tin = textureLod(uF, uv, max(0., log2(1024. * px * .5))).rgb; }
      if (false) { uv = vec2(-q.z * sign(na.x), -q.y) * .5 + .5; float ld = max(0., log2(1024. * px * .7)); tin = na.x > 0. ? textureLod(uR, uv, ld).rgb : textureLod(uL, uv, ld).rgb; }
      if (uTinta < .999) { vec2 g = abs(fract(uv * 56.) - .5) * 2.; tin *= clamp((uTinta * 1.15 - max(g.x, g.y)) / (px * 56.) + .5, 0., 1.); }
      l += tin * smoothstep(.10, .92, fac); tapa = clamp(max(tin.r, tin.g) * 1.04, 0., 1.); }
    if (rojo > .002) { float tz = (zr - p.z) / r.z; vec3 h = p + r * tz;
      if (tz > -.0001 && tz < len + .0001 && max(abs(h.x), abs(h.y)) < 1.) { float bor = max(abs(h.x), abs(h.y)); l += ROJO * rojo * inten * (1. - tapa) * mix(1., .78 + .10 * smoothstep(.3, 1., bor), uFondo); break; }
      vec3 q = p + r * len; float dz = q.z - zr; if (dz > 0. && abs(n.z) < .7) l += ROJO * rojo * inten * (1. - tapa) * (1. - uMat * .7) * (.035 + .30 * exp(-dz * 1.9)); if (uMat < .30) break; }
    p += r * len; vec3 fu = refract(r, -n, eta);
    if (dot(fu, fu) > .3) { vec3 w = p * uM, dd = fu * uM, lu = env(w, dd) * .64 * uMat; lu = lu / (1. + lu * 4.8); l += lu * inten; inten *= fr(dot(r, n)); }
    vec3 uv = 1. - (uS - abs(p)); float dm = max(uv.x, uv.y), g = max(.0042, px * .85); l += vec3(.67, .8, .94) * inten * uMat * (.40 * .0042 / g * ba(dm, .966, g) + .34 * ba(uv.z, .974, max(.009, px)) * step(.985, dm));
    r = reflect(r, n); if (inten < .005) break; }
  // filos: dos hilos de luz que no son parejos, como en una pieza pulida
  vec3 ab = 1. - (uS - abs(ent)); ent /= uS; float bo = abs(na.x) > .7 && ab.x > ab.z ? max(ab.z, ab.y) : abs(na.y) > .7 ? max(ab.x, ab.z) : max(ab.x, ab.y), lg = ent.x * .87 + ent.y * .68, li = .60 + .80 * ba(lg, .14, .24) + .55 * ba(lg, 1.44, .36) + .40 * ba(lg, -.87, .26);
  float g1 = max(.0050, px * .75), bi = float(max(max(abs(na.x), abs(na.y)), abs(na.z)) < .99);
  l += vec3(1., .94, .86) * li * uFilo * (.50 * bi + .52 * .0050 / g1 * ba(bo, .957, g1));
  l += uMat * (vec3(.82, .92, 1.) * (.30 * ba(ent.x - .41 * ent.y, .54, .055) * ba(bo, .98, .036) + .12 * ba(ent.x - .41 * ent.y, -.64, .18) * ba(bo, .97, .038)) + vec3(.84, .91, .96) * (.010 + .030 * pow(max(ab.x, ab.y), 8.) + .020 * ba(ent.x - .72 * ent.y, -.71, .30)));
  return vec4(l, 1.);
}
void main(){
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); float U = uLado * (uD - 1.) / (2. * uD), px = 1. / U; vec4 s = vec4(0.); int n = int(uSub);
  const vec3 PR[4] = vec3[4](vec3(2., .9, .2), vec3(1.2, 1.4, .7), vec3(.6, 1.2, 1.3), vec3(.2, .5, 1.8));
  for (int i = 0; i < n * n; i++) { vec2 a = (vec2(i % n, i / n) + .5) / float(n) - .5, pt = (P + a - uCentro) * vec2(1., -1.) * px; vec4 b = rayo(pt, mix(1.0001, 1.495 + (float(i % 4) - 1.5) * .016 * float(n > 1), uMat), px); s += n > 1 ? vec4(b.rgb * PR[i % 4], b.a) : b; }
  s /= float(n * n); o = vec4(s.rgb, s.a);
}`;
const RUIDO = COMUN + `
float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = az(mod(i, per) + .5), b = az(mod(i + vec2(1., 0.), per) + .5), c = az(mod(i + vec2(0., 1.), per) + .5), d = az(mod(i + 1., per) + .5); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fb(vec2 p, float per){ float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * vn(p, per); p *= 2.; per *= 2.; a *= .52; } return s / .98; }
void main(){ vec2 v = gl_FragCoord.xy / 512., w = vec2(fb(v * 4. + 17., 4.), fb(v * 4. + 41., 4.)); float n = fb(v * 4. + (w - .5) * 2.6, 4.); o = vec4(smoothstep(.22, .80, n), fb(v * 8. + 7., 8.), fb(v * 4. + 77., 4.), 1.); }`;

export const NIV = 12, RAMPA = [...' .,:;~-+=!?ixo*%XW#$8@M'];
// las letras del encabezado de la versión anterior, con sus mismos trazos
const LET = { V: [119, 'M0 0H49L59 66L70 0H119L91 100H27Z'], E: [97, 'M0 0H97V29H43V36H87V62H43V70H97V100H0Z'], R: [111, 'M0 0H94L111 10V46L97 54L111 63V100H64V67L60 63H48V100H0ZM48 17V45H64V17Z'], M: [146, 'M0 0H60L73 43L86 0H146V100H105V44L89 100H57L41 44V100H0Z'], L: [93, 'M0 0H49V67H93V100H0Z'], I: [47, 'M0 0H47V100H0Z'], O: [116, 'M17 0H99L116 10V90L99 100H17L0 90V10ZM51 7V93H65V7Z'], N: [117, 'M0 0H48L74 50V0H117V100H68L43 51V100H0Z'] };
const CORTA = `#version 300 es\nprecision highp float; out vec4 o; uniform vec2 uRes; uniform float uK,uY,uOp; void main(){ o=vec4(0.,0.,0.,mix(1.,uOp,clamp((uRes.y-gl_FragCoord.y-uY)/(36.*uK),0.,1.))); }`;
const AIRE = 3.7, NIVELES = [...' .:;i1tLC0#@█'], lona = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; return x; };

/** Cuántas lámparas tiene el tablero: más cuanto más largo es el nombre. */
export const medidas = (s, w, h) => { const f = lim(Math.max(Math.ceil(s.length * 1.5), Math.round(w * 2 / 109)), 15, 46); return [Math.round(f * w / h), f]; };
/** Pasa un texto a lámparas: Archivo pesada, estirada hasta llenar el ancho. d: cuánto se prende cada una. fin: dónde termina, en columnas. */
export function puntear(s, [W, H], { aire = 5, tope = 2.6 } = {}) {
  const x = lona(W, H), d = new Uint8Array(W * H); if (!s) return { d, ini: W / 2, fin: W / 2 }; x.font = '900 160px Archivo'; x.letterSpacing = '-4px'; x.textBaseline = 'alphabetic'; const m = x.measureText(s), an = Math.max(1, m.width), al = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  const kx = Math.min((W - aire) / an, (s.length < 3 ? 1.7 : tope) * H / al), ky = Math.min((H - 1) / al, kx * 2.35), X = (W - an * kx) / 2, Y = (H - al * ky) / 2 + m.actualBoundingBoxAscent * ky; x.translate(X, Y); x.scale(kx, ky); x.fillText(s, 0, 0); const q = x.getImageData(0, 0, W, H).data; for (let i = 0; i < d.length; i++) d[i] = q[i * 4 + 3]; return { d, ini: X, fin: X + an * kx };
}

export class Motor {
  /** Se puede pedir antes: el segundo pedido recibe el mismo motor. */
  static crear(raiz) { return Motor.pedido ||= Motor.nuevo(raiz); }
  static async nuevo(raiz) {
    const m = new Motor(), arma = m.pide(); arma.catch(() => {}); // la placa trabaja mientras bajan las letras
    await Promise.all(['18px VT323', '900 expanded 100px Archivo', '900 extra-condensed 100px Archivo', '690 40px "Inter Tight"', '450 16px "Inter Tight"', '400 11px "JetBrains Mono"', '700 11px "JetBrains Mono"'].map(f => document.fonts.load(f, 'Vé'))).catch(() => {});
    const im = new Image(); await new Promise((si, no) => { im.onload = si; im.onerror = () => no(new Error('umbral.svg')); im.src = raiz + 'umbral.svg'; }); /* sin decode(): con un svg no anda igual en todos los navegadores */ await arma; m.armar(im); return m;
  }
  async pide() {
    const c = this.c = document.createElement('canvas'), gl = this.gl = c.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('sin WebGL2');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, vs = sh(gl.VERTEX_SHADER, VS), K = gl.getExtension('KHR_parallel_shader_compile')?.COMPLETION_STATUS_KHR;
    const pide = fs => { const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, vs); gl.attachShader(p, f); gl.linkProgram(p); return [p, f]; };
    const prog = ([p, f]) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(p), gl.getShaderInfoLog(f), gl.getShaderInfoLog(vs)].join(' ')); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i); u[n.name.replace('[0]', '')] = [gl.getUniformLocation(p, n.name), n.type]; } return { p, u }; };
    const Q = Object.entries({ campo: CAMPO, titulo: TITULO, cubo: CUBO, vidrio: VIDRIO, ruido: RUIDO, corta: CORTA }).map(([n, fs]) => [n, pide(fs)]);
    while (K && !Q.every(([, [p]]) => gl.getProgramParameter(p, K) || gl.isContextLost())) await new Promise(r => setTimeout(r, 12)); // la placa los arma por su lado: preguntar antes congela la página
    this.P = Object.fromEntries(Q.map(([n, q]) => [n, prog(q)])); 
  }
  armar(im) {
    const gl = this.gl; gl.bindVertexArray(gl.createVertexArray()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    // letra de pantalla a un bit, 8 x 16
    const xg = lona(256, 32); xg.font = '18px VT323, monospace'; xg.textAlign = 'center'; RAMPA.forEach((l, i) => xg.fillText(l, i % 32 * 8 + 4, (i >> 5) * 16 + 12.5)); const d = xg.getImageData(0, 0, 256, 32).data, a8 = new Uint8Array(256 * 32); for (let i = 0; i < a8.length; i++) a8[i] = d[i * 4 + 3] > 96 ? 255 : 0;
    this.tGl = this.tex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 32, 0, gl.RED, gl.UNSIGNED_BYTE, a8);
    const n = 41 * 48, xu = lona(n, n); xu.drawImage(im, 0, 0, n, n); this.tUmb = this.tex(gl.LINEAR); this.sube(this.tUmb, xu.canvas); this.umbral = im;
    this.tHumo = this.tex(gl.LINEAR, true); { const fb = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tHumo, 0); gl.viewport(0, 0, 512, 512); this.pinta('ruido', {}); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D, this.tHumo); gl.generateMipmap(gl.TEXTURE_2D); }
    this.tPal = this.tex(gl.LINEAR); this.tMasc = this.tex(gl.LINEAR); this.tAt = this.tex(gl.NEAREST); this.tBase = this.tex(gl.LINEAR); this.tFoil = this.tex(gl.LINEAR); this.tA = this.tex(gl.NEAREST); this.tB = this.tex(gl.NEAREST); this.tCaras = [0, 1, 2, 3, 4, 5].map(() => this.tex(gl.LINEAR));
  }
  tex(filtro, vuelta) { const gl = this.gl, t = gl.createTexture(), w = vuelta ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro === gl.NEAREST ? filtro : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro); return t; }
  sube(t, el, color) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); color ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, el); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); }
  pinta(cual, v, caja) {
    const gl = this.gl, { p, u } = this.P[cual]; gl.useProgram(p); let n = 0;
    for (const [k, x] of Object.entries({ uRes: [this.w, this.h], uK: this.k, uHumo: cual === 'ruido' ? null : this.tHumo, ...v })) { const q = u[k]; if (!q || x === null) continue; const [l, t] = q;
      if (t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, n++); } else if (t === gl.FLOAT) gl.uniform1f(l, x); else if (t === gl.INT) gl.uniform1i(l, x); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, x); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, x); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, x); else if (t === gl.INT_VEC2) gl.uniform2iv(l, x); else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, x); }
    gl.activeTexture(gl.TEXTURE0); if (caja) { gl.enable(gl.SCISSOR_TEST); const [a, b, c, d] = caja.map(Math.round); gl.scissor(a, this.h - b - d, c, d); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
  }
  /** W x H: la pantalla simulada. k: píxeles reales por cada uno. */
  medir(W, H, k) {
    if (this.W === W && this.H === H && this.k === k) return; Object.assign(this, { W, H, k }); const P = this.L = plano(W, H), w = this.w = this.c.width = Math.round(W * k), h = this.h = this.c.height = Math.round(H * k), c = P.cel;
    // la frase del hero, igual que en la página
    const x = lona(w, h), ren = c ? ['¿te', 'acordás', 'del', 'futuro?'] : ['¿te acordás', 'del futuro?'], lado = (c ? .05 : .022) * w, grito = px => { x.fontStretch = 'expanded'; x.font = `900 ${px}px Archivo`; x.letterSpacing = `${-px * .055}px`; }; x.textBaseline = 'alphabetic'; grito(100);
    const px = 100 * (w - lado * 2) / Math.max(...ren.map(r => x.measureText(r).width)) * 1.012; grito(px); const y0 = c ? h * .30 : h * .5 - px * .02; ren.forEach((r, i) => { const a = x.measureText(r).width; x.fillText(r, (c ? i === 2 : i % 2) ? w - lado - a + px * .055 : lado - px * .03, y0 + i * px * (c ? .92 : .86)); }); this.sube(this.tPal, x.canvas);
    const cw = this.cw = c ? Math.round(6.4 * k) : Math.round(Math.max(7, W / 192) * k), im = x.getImageData(0, 0, w, h).data, on = (a, b) => im[((b | 0) * w + (a | 0)) * 4 + 3] > 240; let mejor = -1e9; const llena = (i, j) => on((i + .5) * cw, (j + .5) * cw * 2) ? 1 : 0, vx = c ? 3 : 5;
    for (let j = 2; j < h / cw / 2 - 2; j++) for (let i = vx; i < w / cw - vx; i++) if (llena(i, j) && llena(i - 1, j) && llena(i + 1, j)) { let n = 0; for (let q = -1; q <= 1; q++) for (let o = -vx; o <= vx; o++) n += llena(i + o, j + q) * (q ? .8 : 1) * (1 - Math.abs(o) / (vx + 3)); n -= Math.hypot((i + .5) * cw - w / 2, ((j + .5) * 2 * cw - h / 2) * 1.3) / k * .006; if (n > mejor) { mejor = n; this.cv = [i, j]; } }
    const [ci, cj] = this.cv; this.fg = [ci * 8 + 3, cj * 16 + 12]; this.foco = [(this.fg[0] + .5) * cw / 8, (this.fg[1] + .5) * cw / 8]; this.u0 = cw / 8;
    // el encabezado: la palabra y los caracteres con los que se escribe
    const [, , tw, th] = P.titulo.map(q => q * k), ch = Math.max(8, Math.round(th / (c ? 12 : 15) / 2) * 2), cc = ch / 2, xm = lona(Math.round(tw), Math.round(th)), pal = [...'VERMELION'], u = pal.reduce((s, l) => s + LET[l][0], AIRE * 8); xm.setTransform(tw / u, 0, 0, th / 100, 0, 0); for (const l of pal) { xm.fill(new Path2D(LET[l][1]), 'evenodd'); xm.translate(LET[l][0] + AIRE, 0); } this.sube(this.tMasc, xm.canvas); this.macizas(P.titulo[2], P.titulo[3], Math.max(2, k), u, pal); this.sB = null; this.ponNombre('');
    const xa = lona(cc * NIVELES.length, ch); xa.font = `800 ${cc * 1.66}px "JetBrains Mono"`; xa.textAlign = 'center'; xa.textBaseline = 'alphabetic'; NIVELES.forEach((l, i) => { xa.save(); xa.beginPath(); xa.rect(i * cc, 0, cc, ch); xa.clip(); l === '█' ? xa.fillRect(i * cc, 0, cc, ch - Math.max(1, Math.round(ch * .09))) : xa.fillText(l, (i + .5) * cc, ch * .80); xa.restore(); }); this.sube(this.tAt, xa.canvas); this.celda = [cc, ch]; this.at = xa.canvas;
  }
  /** La palabra maciza y su segunda capa: caracteres muy chicos, oscuros, que hacen de sombra. Igual que en la versión anterior. */
  macizas(w, h, d, u, pal) {
    const cw = w < 610 ? 1.5 : w < 930 ? 2.05 : 3.15, f = Math.round(h / (cw * 1.65)), ch = h / f, ramp = ' ..::i!lltt1xxX88WW#@@';
    for (const capa of [0, 1]) { const x = lona(Math.round(w * d), Math.round(h * d)); x.fillStyle = capa ? '#ebe9e1' : '#edeae3'; x.save(); x.scale(w * d / u, h * d / 100); for (const l of pal) { x.fill(new Path2D(LET[l][1]), 'evenodd'); x.translate(LET[l][0] + AIRE, 0); } x.restore();
      x.scale(d, d); x.globalCompositeOperation = 'source-atop'; x.font = cw * 2.82 + 'px VT323'; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (let j = 0; j < f; j++) for (let i = 0; i < w / cw; i++) { const X = cw * (i + .5), Y = ch * (j + .5), a = X / w, b = Y / h, q = .48 + .49 * Math.sin(6 * a - 4 * b + Math.sin(a * 16 + 1.3) * 1.32 + .22 * capa), l = lim(q * q + .02, .02, .999); x.fillStyle = `rgba(10,10,9,${capa ? .078 + .69 * (1 - l) ** 4 : .13 + .85 * l})`; x.fillText(ramp[Math.floor(l * ramp.length)], X, Y); }
      this.sube(capa ? this.tFoil : this.tBase, x.canvas, true); }
  }
  /** De y (px de pantalla) para abajo, lo dibujado queda con esta opacidad: así se ve lo que hay detrás. Hace lo mismo que una máscara de CSS, sin su costo. */
  corta(y, op) { const gl = this.gl; gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_ALPHA); this.pinta('corta', { uY: y * this.k, uOp: op }, [0, y * this.k, this.w, this.h - y * this.k]); gl.disable(gl.BLEND); }
  /** El nombre en el tablero. Guarda el anterior para pasar de uno al otro lámpara por lámpara. */
  ponNombre(s) {
    s = s.toLocaleUpperCase('es'); if (s === this.sB) return; const [, , w, h] = this.L.titulo, g = medidas(s, w, h), a = puntear(this.sB || '', g), b = puntear(s, g), gl = this.gl; this.sB = s; this.gri = g; this.fin = b.fin; this.ini = b.ini;
    for (const [t, q] of [[this.tA, a], [this.tB, b]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, g[0], g[1], 0, gl.RED, gl.UNSIGNED_BYTE, q.d); }
  }
  /** Las seis caras, en orden. o.cara dice cuál está de frente. */
  caras(l) { l.forEach((c, i) => c && this.sube(this.tCaras[i], c, true)); }
  /** o: { T, mano:[x,y,fuerza], huecos, giro:[x,y,z] en grados, sub, sinCubo, sinTitulo } */
  cuadro(t, o = {}) {
    const gl = this.gl, k = this.k, L = this.L, T = o.T ?? 0, e = this.e = partitura(t, L, this.u0 / k), va = tramo(t, .10, .80), mano = o.mano || [this.w * .30 / k, this.h * .22 / k, 0], M = [mano[0] * k, mano[1] * k, mano[2]];
    const sube = 4.5 * e.s * (1 - suave((Math.log(e.s) - Math.log(L.cel ? 26 : 42)) / Math.log(6.5))) * tramo(e.s, 3, 26), centro = [mz(this.foco[0], L.cx * k, va), (mz(this.foco[1], L.cy * k, va)) + sube * k]; e.centro = centro.map(q => q / k); gl.viewport(0, 0, this.w, this.h); gl.disable(gl.BLEND);
    const solo = o.solo ? [0, 0, this.w, o.solo * k] : undefined; if (solo) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, this.h - Math.round(solo[3]), this.w, Math.round(solo[3])); } // solo: hasta qué altura se ve; el resto ya es de la pieza y no se dibuja
    if (t < .90) this.pinta('campo', { uT: T, uPal: this.tPal, uUmb: this.tUmb, uGl: this.tGl, uCel: [this.cw, this.cw * 2], uCentro: centro, uFoco: this.foco, uFG: this.fg, uMano: M, uHueco: new Float32Array((o.huecos || [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]).flat().map(q => q * k)), uN: RAMPA.length, uS: e.s * k, uClaro: e.claro * k, uAfloja: e.afloja, uSuelta: e.suelta }, solo); else { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } gl.disable(gl.SCISSOR_TEST);
    if (t > .60 && !o.sinTitulo) { if (o.nombre !== undefined) this.ponNombre(o.nombre); const b = L.titulo.map(q => q * k), p = b[2] / this.gri[0]; gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
      this.pinta('titulo', { uT: T, uMasc: this.tMasc, uAt: this.tAt, uBase: this.tBase, uFoil: this.tFoil, uA: this.tA, uB: this.tB, uCaja: b, uCelda: this.celda, uCentro: centro, uGri: this.gri, uNiv: NIVELES.length - 2, uClaro: (o.claro ?? e.claro * (t > .845 ? 1 + (t - .845) * 14 : 1)) * k, uModo: o.modo ?? 0, uPaso: o.paso ?? 1, uLuz: o.luz ?? 1, uCur: [Math.min(b[2] - p, (o.inicio ? this.ini - 2 : this.fin) * p), Math.max(2, p * .74), o.cursor || 0], uMano: M }, b); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
    if (t > .66 && !o.sinCubo) this.cubo(e, o, [centro[0] + (o.zoom || 0)*L.W*.025*k, centro[1] + ((o.desplazamientoY || 0) - (o.zoom || 0)*L.H*.015)*k]);
    return e;
  }
  cubo(e, o, centro) {
    const gl = this.gl, k = this.k, lado = (o.lado ?? Math.min(e.nucleo, this.L.frente)) * k, D = mz(3.6, 12, suave(e.materia * .6 + e.giro * .4)), g = o.giro || [6.1 * e.giro, -14 * e.giro, 1.3 * e.giro], m = new DOMMatrix().rotateAxisAngle(0, 0, 1, g[2]).rotateAxisAngle(1, 0, 0, g[0]).rotateAxisAngle(0, 1, 0, g[1]).inverse(), R = lado * .86;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.pinta('cubo', { uZoom: o.zoom || 0, uDesarme: o.desarme || 0, uF: this.tCaras[o.cara || 0], uR: this.tCaras[((o.cara || 0) + 1) % 6], uL: this.tCaras[((o.cara || 0) + 5) % 6], uCentro: centro, uLado: lado, uD: D, uFilo: e.filo, uFondo: e.fondo, uApaga: e.apaga, uTinta: o.tinta ?? e.tinta, uMat: e.materia, uSub: o.sub ?? 2, uM: [m.m11, m.m12, m.m13, m.m21, m.m22, m.m23, m.m31, m.m32, m.m33] }, [centro[0] - R, Math.max(centro[1]-R,(o.recorte || 0)*k), R*2, Math.max(0,centro[1]+R-Math.max(centro[1]-R,(o.recorte || 0)*k))]); gl.disable(gl.BLEND);
  }
  limpia() { const gl = this.gl; gl.viewport(0, 0, this.w, this.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  /** Un cristal suelto, donde sea. x, y, lado en px de pantalla. */
  suelto(x, y, lado, giro, cara, sub = 4) { this.cubo({ materia: 1, giro: 1, filo: 1, fondo: 1, apaga: 1, tinta: 1, nucleo: lado }, { lado, giro, cara, sub }, [x * this.k, y * this.k]); }
  /** Una hoja de vidrio. lado: alto en px. s: medias medidas. tex: lo que lleva escrito. */
  hoja(x, y, lado, s, giro, tex, sub = 4, D = 7) {
    const gl = this.gl, k = this.k, m = new DOMMatrix().rotateAxisAngle(0, 0, 1, giro[2]).rotateAxisAngle(1, 0, 0, giro[0]).rotateAxisAngle(0, 1, 0, giro[1]).inverse(), R = lado * k, l = lado * k * D / (D - 1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.pinta('vidrio', { uS: s, uF: tex, uR: tex, uL: tex, uCentro: [x * k, y * k], uLado: l, uD: D, uFilo: 1, uFondo: 1, uApaga: 1, uTinta: 1, uMat: 1, uSub: sub, uM: [m.m11, m.m12, m.m13, m.m21, m.m22, m.m23, m.m31, m.m32, m.m33] }, [x * k - R, y * k - R, R * 2, R * 2]); gl.disable(gl.BLEND);
  }
}
