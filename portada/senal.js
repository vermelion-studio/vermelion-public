// Un solo lienzo detrás de toda la página. Acá están la palabra del inicio, el Umbral, la letra de cartel y las tarjetas de los proyectos. Las piezas de los pins dibujan en este mismo lienzo.
const VS = `#version 300 es
precision highp float; layout(location=0) in vec2 q; uniform vec4 uCaja; uniform vec2 uRes; out vec2 v;
void main(){ v = q; vec2 p = uCaja.xy + q * uCaja.zw; gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.); }`;
const COMUN = `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 o; uniform vec2 uRes; uniform float uT, uD; uniform vec4 uCaja; uniform vec3 uMano; uniform sampler2D uHumo;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float cu(float x){ x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
bool en(vec2 p, vec4 q){ return p.x >= q.x && p.x < q.z && p.y >= q.y && p.y < q.w; }
const vec3 ROJO = vec3(1., .204, .094), CREMA = vec3(.96, .945, .91), FOSFORO = vec3(.24, 1., .42);
uniform sampler2D uGlifos; uniform highp usampler2D uTecla; uniform int uTeclas, uN;
float glifo(int n, vec2 f){ return texelFetch(uGlifos, ivec2(int(f.x * 8.) + (n % 32) * 8, int(f.y * 16.) + (n / 32) * 16), 0).r; }
`;
// La V y el Umbral comparten el mismo centro. La textura del logo ya vive
// en la última celda del atlas de tres columnas que usa el cartel.
const PALABRA = COMUN + `
uniform highp sampler2D uLogos;
uniform float uPaso, uLado, uVidrio;
uniform sampler2D uPal; uniform float uNace, uOnda, uZoom, uTinte, uTinteV; uniform vec2 uCel, uFoco, uCentro; uniform vec4 uHueco[3]; uniform int uLetra;
float mas(vec2 p, float px){ vec2 u = p / uRes; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; return textureLod(uPal, u, max(0., log2(px * float(textureSize(uPal, 0).x) / uRes.x))).r; }
float humo(vec2 p){ vec2 u = p / uRes.y; vec2 w = texture(uHumo, u * .23 + vec2(uT * .006, 0.)).gb - .5; return texture(uHumo, u * .30 + w * .20 + vec2(-uT * .009, uT * .013)).r; }
float tiza(vec2 p, float px){ float m = mas(p, px); bool an = uRes.x < uRes.y; float e = an ? 4. * uD : max(px * 2.2, 13. * uD); vec2 g = vec2(mas(p + vec2(e, 0.), e) - mas(p - vec2(e, 0.), e), mas(p + vec2(0., e), e) - mas(p - vec2(0., e), e));
  vec2 L = normalize(uMano.xy - p + .01); float lam = (an ? .72 : .52) - dot(g, L) * (an ? .34 : .62) + .10 * humo(p); float h = max(0., humo(p) - .52) * (an ? .45 : .8) * smoothstep(0., .9, p.y / uRes.y); return clamp(m * lam, 0., 1.) + h * (1. - m); }
void main(){
  vec2 P = v * uRes, delta = P - uCentro, p = uFoco + delta / uZoom;
  float dist = max(abs(delta.x), abs(delta.y));
  float insignia = 0.;
  if (uPaso > .23) {
    vec2 uv = delta / uLado + .5;
    float nivel = max(0., log2(float(textureSize(uLogos, 0).x) / (3. * uLado)));
    float trama = textureLod(uLogos, (vec2(2.,1.) + clamp(uv,.004,.996)) / vec2(3.,2.), nivel).r;
    float borde = 1. - smoothstep(-.65,.65,dist - .5 * uLado);
    float nucleo = 1. - smoothstep(-.65,.65,dist - uLado * (2.5 / 41.));
    // Al entrar, la periferia pierde luz antes de llenar el encuadre.
    float exterior = (1. - smoothstep(.395,.56,uPaso) * .86) * (1. - smoothstep(.53,.80,uPaso));
    insignia = mix(trama * borde * exterior, 1., nucleo);
  }
  if (uPaso >= .398) {
    float base = 1. - smoothstep(.766,.946,uVidrio);
    float cara = insignia * (1. - smoothstep(.797,.993,uVidrio));
    o = vec4(ROJO * cara, base + (1. - base) * cara);
    return;
  }
  float libre = 1.; if (uZoom < 1.02) for (int i = 0; i < 3; i++) { vec4 q = uHueco[i]; if (en(p, vec4(floor(q.xy / uCel) * uCel, ceil(q.zw / uCel) * uCel))) libre = 0.; }
  float r = length(p - uMano.xy) / uRes.y, d = uMano.z * (exp(-r * r * 34.) + (az(floor(p / (uCel * .5)) + 11.) - .5) * .3 * exp(-r * r * 20.)); vec2 cel = d > .42 && uZoom < 1.3 ? uCel * .5 : uCel;
  vec2 c = floor(p / cel), f = fract(p / cel), ce = (c + .5) * cel; float l = tiza(ce, cel.y * .55); l += (az(c + floor(uPaso > .025 ? 0. : uT * 5.)) - .5) * .06 * step(.07, l);
  int n = int(clamp(l * 1.12 * float(uN), 0., float(uN - 1))); float tinta = mix(.20, 1., smoothstep(.10, .52, l)); vec3 col = CREMA; float dd = length(ce - uMano.xy) / length(uRes);
  if (uTeclas > 0 && dd < uOnda && n > 1) { int cols = int(uRes.x / cel.x) + 1; n = int(texelFetch(uTecla, ivec2((int(c.x) + int(c.y) * cols) % uTeclas, 0), 0).r); tinta = mix(.13, 1., smoothstep(.17, .40, l)); }
  // Reservar una única celda desde el inicio, aun si el cursor subdivide
  // los caracteres vecinos. La V se dibuja directamente sobre esa celda.
  bool esa = floor(p / uCel) == floor(uFoco / uCel);
  if (esa) { n = uLetra; tinta = 1.; }
  col = mix(col, FOSFORO, smoothstep(.12, 0., uOnda - dd) * step(dd, uOnda) * step(uOnda, 1.25)); float fila = uNace * (uRes.y / cel.y + 10.) - c.y; if (fila < 0.) n = 0; else col = mix(FOSFORO, col, smoothstep(0., 9., fila));
  float tintaPixel = esa || n == 0 ? 0. : glifo(n, f);
  if (esa) col = mix(col, ROJO, uTinteV);
  else tinta *= 1. - uTinte;
  vec3 letra = col * tintaPixel * tinta * libre;
  // Las mismas dos diagonales desde la escala de texto hasta el Umbral.
  // La trama sólo abre juntas entre celdas, nunca reemplaza la silueta.
  if (esa && n != 0) {
    float unidad = uLado / 3.;
    vec2 local = delta / unidad;
    vec2 celda = floor(local + .5);
    float filaV = 1. - celda.y;
    float brazo = abs(celda.x) - floor(filaV * .395);
    float forma = float(filaV >= 0. && filaV < 16. && brazo <= 3. && brazo >= -1.);
    vec2 xy = abs(local - celda);
    float separacion = .052 * smoothstep(.215,.30,uPaso);
    float trama = 1. - smoothstep(.5-separacion-.6/unidad,.5-separacion+.6/unidad,max(xy.x,xy.y));
    float detalle = smoothstep(.15,.215,uPaso);
    letra = col * libre * forma * mix(1.,trama,detalle) * (1. - smoothstep(.305,.398,uPaso));
  }
  float ver = smoothstep(.23,.304,uPaso) * (1. - smoothstep(-.65,.65,dist - .5 * uLado));
  letra = mix(letra, ROJO * insignia, ver);
  o = vec4(letra * mix(1., smoothstep(.0,60. * uD,P.y), smoothstep(.08,.18,uPaso)), 1.);
}`;
// 5 · un proyecto: se arma por renglones, se dobla con la velocidad y se agranda bajo el cursor
const CARTA = COMUN + `
uniform sampler2D uImg; uniform vec4 uZona; uniform float uComba, uGris, uArma, uOp, uRel;
void main(){ vec2 P = uCaja.xy + v * uCaja.zw; float s = (P.y - uRes.y * .5) / (uRes.y * .5), k = 1. + uComba * exp(-s * s * 2.2); vec2 m = uZona.xy + uZona.zw * .5; vec2 u = (vec2(m.x + (P.x - m.x) / k, P.y) - uZona.xy) / uZona.zw; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) { o = vec4(0.); return; }
  float al = 14. * uD, b = floor((P.y - uZona.y) / al), kk = cu(uArma * 1.6 - az(vec2(b, 4.)) * .6), lado = step(.5, az(vec2(b, 8.))); if (mix(u.x, 1. - u.x, lado) > kk) { o = vec4(0.); return; }
  vec2 q = u - (uMano.xy - uZona.xy) / uZona.zw; q.x *= uZona.z / uZona.w; float len = cu(1. - length(q) / .42) * uMano.z; u = mix(u, (uMano.xy - uZona.xy) / uZona.zw, len * .20);
  float ai = float(textureSize(uImg, 0).x) / float(textureSize(uImg, 0).y), ar = uZona.z / uZona.w; vec2 e = ar > ai ? vec2(1., ai / ar) : vec2(ar / ai, 1.); vec3 c = texture(uImg, (u - .5) * e + .5).rgb; c = mix(c, vec3(dot(c, vec3(.35, .5, .15))), uGris); c += c * len * .12; float techo = smoothstep(44., 92., P.y / uD); o = vec4(c * uOp * techo, 1.); }`;
// 6 · letra de cartel: borde nítido a cualquier tamaño y un halo que se corre solo hacia los costados
const LUZ = COMUN + `
uniform sampler2D uTex; uniform vec4 uZona, uUV; uniform vec3 uTinta; uniform float uOp, uHalo, uAp, uNL, uGiro;
float A(vec2 u, float l){ if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; return textureLod(uTex, uUV.xy + u * uUV.zw, l).r; }
float B(vec2 u){ if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; vec2 n = vec2(textureSize(uTex, 0)), p = (uUV.xy + u * uUV.zw) * n - .5, f = fract(p), i = floor(p) + .5, w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w3 = f * f * f / 6., g0 = w0 + w1, g1 = 1. - g0, a = (i - 1. + w1 / g0) / n, b = (i + 1. + w3 / g1) / n;
  return g0.y * (g0.x * textureLod(uTex, a, 0.).r + g1.x * textureLod(uTex, vec2(b.x, a.y), 0.).r) + g1.y * (g0.x * textureLod(uTex, vec2(a.x, b.y), 0.).r + g1.x * textureLod(uTex, b, 0.).r); }
void main(){ vec2 P = uCaja.xy + v * uCaja.zw, q = P - uZona.xy - uZona.zw * .5; float cg = cos(uGiro), sg = sin(uGiro); vec2 u = mat2(cg, -sg, sg, cg) * q / uZona.zw + .5;
  if (uAp < 1. && az(vec2(floor(u.x * uNL), uNL)) >= uAp) { o = vec4(0.); return; }
  float tx = float(textureSize(uTex, 0).x) * uUV.z / uZona.z, a = tx < .7 ? clamp((B(u) - .5) * 1.4 / tx + .5, 0., 1.) : clamp((A(u, max(0., log2(tx))) - .5) * max(1., 1. / tx) + .5, 0., 1.), h = 0., paso = uHalo / 6., l = max(0., log2(tx * paso * 1.4));
  for (int i = 1; i <= 7; i++) { float x = float(i) * paso, w = exp(-float(i) * .52); h += w * (A(u + vec2(x / uZona.z, 0.), l) + A(u - vec2(x / uZona.z, 0.), l)); }
  o = vec4(max(uTinta * a, vec3(1., .07, .04) * min(.46, h * .22)) * uOp, 1.); }`;
const RUIDO = COMUN + `
float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = az(mod(i, per) + .5), b = az(mod(i + vec2(1., 0.), per) + .5), c = az(mod(i + vec2(0., 1.), per) + .5), d = az(mod(i + 1., per) + .5); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fb(vec2 p, float per){ float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * vn(p, per); p *= 2.; per *= 2.; a *= .52; } return s / .98; }
void main(){ vec2 w = vec2(fb(v * 4. + 17., 4.), fb(v * 4. + 41., 4.)); float n = fb(v * 4. + (w - .5) * 2.6, 4.); o = vec4(smoothstep(.22, .80, n), fb(v * 8. + 7., 8.), fb(v * 4. + 77., 4.), 1.); }`;

export const RAMPA = [...' .,:;~-+=!?ixo*%XW#$8@M'];
export async function crear(lienzo) {
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, vs = sh(gl.VERTEX_SHADER, VS), K = gl.getExtension('KHR_parallel_shader_compile')?.COMPLETION_STATUS_KHR;
  const pide = fs => { const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, vs); gl.attachShader(p, f); gl.linkProgram(p); return [p, f]; };
  const prog = (nom, [p, f]) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(nom + ' ' + gl.getProgramInfoLog(p) + gl.getShaderInfoLog(f) + gl.getShaderInfoLog(vs));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i); u[n.name.replace('[0]', '')] = [gl.getUniformLocation(p, n.name), n.type]; } return { p, u }; };
  const letra = document.fonts.load('18px VT323', 'Vé').catch(() => {});
  const Q = Object.entries({ palabra: PALABRA, carta: CARTA, luz: LUZ, ruido: RUIDO }).map(([n, fs]) => [n, pide(fs)]);
  while (K && !Q.every(([, [p]]) => gl.getProgramParameter(p, K) || gl.isContextLost())) await new Promise(r => setTimeout(r, 12)); // preguntar antes de que la placa termine congela la página
  const P = Object.fromEntries(Q.map(([n, q]) => [n, prog(n, q)]));
  await letra;
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const cruda = (filtro, vuelta) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const w = vuelta ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro === gl.NEAREST ? filtro : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro); return t; };
  const subir = (t, el, r8, pre) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); r8 ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, el) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); };
  const textura = (el, r8) => { const t = cruda(gl.LINEAR); if (el) subir(t, el, r8); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.generateMipmap(gl.TEXTURE_2D); } return t; };
  // letra de pantalla: VT323 pasada a un bit, 8 x 16
  const glifos = [...RAMPA, ...'abcdefghijklmnñopqrstuvwxyzáéíóú0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ¿¡/()&\'"<>[]{}|_^`\\'].filter((c, i, a) => a.indexOf(c) === i), idx = new Map(glifos.map((c, i) => [c, i]));
  const cg = document.createElement('canvas'), xg = cg.getContext('2d', { willReadFrequently: true }); cg.width = 256; cg.height = 16 * Math.ceil(glifos.length / 32); xg.fillStyle = '#fff'; xg.font = '18px VT323, monospace'; xg.textAlign = 'center';
  glifos.forEach((c, i) => xg.fillText(c, i % 32 * 8 + 4, (i >> 5) * 16 + 12.5)); const im = xg.getImageData(0, 0, 256, cg.height), a8 = new Uint8Array(256 * cg.height); for (let i = 0; i < a8.length; i++) a8[i] = im.data[i * 4 + 3] > 96 ? 255 : 0;
  const tg = cruda(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, cg.height, 0, gl.RED, gl.UNSIGNED_BYTE, a8);
  const letras = (w, h, d) => { const t = cruda(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8UI, w, h, 0, gl.RED_INTEGER, gl.UNSIGNED_BYTE, d); return t; }, cods = s => new Uint8Array([...s].map(c => idx.get(c) || 0));
  const tt = letras(1, 1, new Uint8Array(1)); let teclas = 0;
  const pone = (u, vals) => { let un = 0; for (const k in vals) { const e = u[k]; if (!e) continue; const [l, t] = e, x = vals[k];
    if (t === gl.SAMPLER_2D || t === gl.UNSIGNED_INT_SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, un++); } else if (t === gl.FLOAT) gl.uniform1f(l, x); else if (t === gl.INT) gl.uniform1i(l, x); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, x); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, x); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, x); } gl.activeTexture(gl.TEXTURE0); };
  let W = 1, H = 1, D = 1; const cuad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const th = cruda(gl.LINEAR, true); { const n = 512, fb = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, th, 0); gl.viewport(0, 0, n, n); gl.useProgram(P.ruido.p); pone(P.ruido.u, { uRes: [n, n], uCaja: [0, 0, n, n] }); cuad(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D, th); gl.generateMipmap(gl.TEXTURE_2D); }
  return { gl, textura, subir, get W() { return W; }, get H() { return H; }, get D() { return D; },
    /** En la V, apuntar al vértice inferior del glifo real. */
    punto(c) { const n = idx.get(c), x0 = n % 32 * 8, y0 = (n >> 5) * 16; let m = [4, 8, 1e9]; for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) if (a8[(y0 + y) * 256 + x0 + x]) { const d = Math.hypot(x - 3.5, (y - 15) * 1.5); if (d < m[2]) m = [x, y, d]; } return { n, fx: (m[0] + .5) / 8, fy: (m[1] + .5) / 16 }; },
    medir(max = 1.25) { D = Math.min(devicePixelRatio || 1, max); W = Math.round(lienzo.clientWidth * D); H = Math.round(lienzo.clientHeight * D); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; } gl.viewport(0, 0, W, H); },
    teclear(s) { const n = cods(s).filter(Boolean); teclas = n.length; if (teclas) { gl.bindTexture(gl.TEXTURE_2D, tt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8UI, teclas, 1, 0, gl.RED_INTEGER, gl.UNSIGNED_BYTE, n); } return teclas; },
    negro() { gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); },
    dibujar(cual, val, caja) { const { p, u } = P[cual]; gl.useProgram(p); gl.blendEquation(cual === 'luz' ? gl.MAX : gl.FUNC_ADD); if (cual === 'luz') { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } else if (cual === 'carta' || (cual === 'palabra' && val.uPaso > .76)) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND); pone(u, { uRes: [W, H], uCaja: caja || [0, 0, W, H], uD: D, uGlifos: tg, uTecla: tt, uTeclas: teclas, uN: RAMPA.length, uHumo: th, ...val }); cuad(); } };
}
