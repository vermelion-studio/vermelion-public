// «Fuimos la última generación que tuvo que entrar a internet.» La pantalla es ese viaje: una computadora chica en el negro, se prende, se cruza su vidrio
// y adentro flota todo lo que hicimos para las dos publicidades, a distintas distancias. Las palabras viven en el mismo espacio y se cruzan con las imágenes.
// Lo que quedó en el video va con sus colores. Lo que quedó en la mesa de trabajo va en tinta: roja o gris.
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tr = (t, a, b) => lim((t - a) / (b - a)), su = x => x * x * (3 - 2 * x), mz = (a, b, k) => a + (b - a) * k;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, ahorra = !!navigator.connection?.saveData;

// nombre, x (-1 a 1, de borde a borde), y (en altos de pantalla, 0 es el centro), profundidad, alto (en altos de pantalla, a distancia 1), ancho/alto,
// textura: 0 como es, 1 tinta roja, 2 gris de fotocopia, 3 puntos blancos, 4 puntos rojos, 5 tinta azul, 6 cuadros grandes, 7 renglones rojos
const COSAS = [
  // afuera
  ['casco', -.96, -.06, 1.75, .78, .754, 0], ['mujer', 1.02, .20, 2.1, .74, .618, 0], ['destello', .62, -.56, 2.6, .34, 1.645, 0], ['manos', -1.42, .34, 3.1, 1.02, .564, 7], ['prisma', 1.30, -.30, 3.8, 1.10, .826, 0], ['pc', -.60, -.86, 4.2, .30, 1.33, 4], ['burbuja', -.90, .62, 4.7, .72, .8, 0],
  // adentro
  ['mirada', .52, -.34, 6.9, .34, 1.506, 0], ['escritorio', -.74, .10, 7.2, .92, .667, 0], ['luz', .92, .34, 7.5, .40, .855, 3], ['cubo2', -1.22, -.52, 7.9, .84, 1.111, 0], ['pelo', .16, .52, 8.2, .36, .648, 4],
  ['cafe2', .84, -.10, 8.6, 1.30, .562, 0], ['arcoiris2', -.42, -.58, 8.9, .40, .884, 6], ['angel', -1.30, .30, 9.3, 1.24, .8, 0], ['ojo2', .20, .10, 9.6, .22, 1.282, 7], ['corona', 1.46, .42, 9.9, 1.20, .56, 0],
  ['cromo2', -.64, .48, 10.3, .74, .874, 5], ['caida', .56, -.70, 10.6, .66, 1.0, 0], ['camino', -1.50, -.36, 11.0, .50, 1.362, 2], ['astronauta', .98, .18, 11.4, 1.16, .75, 0], ['visor', -.24, -.44, 11.7, .32, .977, 3],
  ['espaldas', -1.06, .16, 12.1, 1.10, .563, 1], ['mano', .40, .70, 12.5, .62, .952, 0], ['lava', 1.62, -.62, 12.9, .52, 1.451, 0], ['esfera', -1.52, -.70, 13.4, 1.10, .75, 0], ['brillo', 1.34, .30, 14.2, 1.24, .56, 0], ['lejos', -1.86, .46, 14.8, 1.16, .562, 2],
];
const CRUCE = 6.0, FONDO = 13.0; // a qué profundidad está la computadora y hasta dónde se llega
// Cada frase: desde y hasta dónde se lee, y sus pedazos: texto, x (de 0 a 1), y. Después, dónde van en el celular. Es letra chica de terminal: pasa, no anuncia.
const FRASES = [
  [-1, .135, [['Fuimos la última', .215, .300], ['generación', .318, .385], ['que tuvo que entrar', .570, .600], ['a internet.', .690, .685]], [[.08, .19], [.34, .245], [.12, .70], [.48, .755]]],
  [.150, .240, [['Había un momento', .180, .330], ['en el que encendías', .215, .450], ['la computadora,', .640, .640]], [[.08, .18], [.30, .235], [.30, .78]]],
  [.250, .345, [['cruzabas', .420, .500], ['un umbral', .495, .500]], [[.22, .50], [.46, .50]]],
  [.385, .512, [['y entrabas', .420, .330], ['en otro', .480, .450], ['mundo.', .555, .570]], [[.12, .30], [.36, .42], [.56, .54]]],
  [.525, .632, [['Ahora', .400, .340], ['vivimos', .465, .455], ['adentro.', .540, .570]], [[.14, .32], [.36, .44], [.56, .56]]],
  [.645, .770, [['Y nosotros hacemos', .240, .330], ['arquitectura', .400, .445], ['para ese lugar.', .510, .560], ['V.', .650, .675]], [[.08, .30], [.30, .40], [.42, .50], [.80, .60]]],
];
// El recorrido no va parejo: alrededor del vidrio se frena, para que cruzar la computadora se sienta. viaje(): del scroll al recorrido; vuelve(): al revés.
const RITMO = (() => { const t = [0]; for (let i = 0; i < 500; i++) { const u = (i + .5) / 500; t.push(t[i] + 1 + 2.6 * su(tr(u, .225, .262)) * (1 - su(tr(u, .325, .355)))); } return t.map(x => x / t[500]); })();
export const viaje = a => { if (a <= 0) return 0; if (a >= 1) return 1; let i = 0, j = 500; while (j - i > 1) { const m = i + j >> 1; RITMO[m] <= a ? i = m : j = m; } return (i + (a - RITMO[i]) / (RITMO[j] - RITMO[i])) / 500; };
export const vuelve = u => { const q = lim(u) * 500, i = Math.min(499, q | 0); return mz(RITMO[i], RITMO[i + 1], q - i); };
const IMAGEN = `uniform sampler2D uV,uV2;uniform vec4 uE;uniform float uTi,uA,uB,uVi,uCo,uAs,uHu;uniform vec4 uRe;
void main(){vec2 s=px(),q=s/(uZ.zw/uD);if(uRe.z>0.&&(any(lessThan(gl_FragCoord.xy,uRe.xy))||any(greaterThan(gl_FragCoord.xy,uRe.zw))))discard;
 if(uHu>0.){vec2 e=(q-vec2(.4945,.4705))/vec2(.284,.1255);if(pow(abs(e.x),7.)+pow(abs(e.y),7.)<1.){vec2 k=floor((e*.5+.5)*vec2(16.,12.)),m=(k+.5)/vec2(8.,6.)-1.;if(az(k+17.)*.5+length(m)*.36<uHu*1.02)discard;}}
 vec2 n=vec2(7.,floor(7./uAs+.5)),c0=floor(q*n);if(uB<1.&&az(c0+uE.w*31.)>=uB)discard;
 vec3 c=texture(uV,q).rgb;if(uCo>0.){vec3 m=texture(uV2,(q-vec2(.5,.49))/1.014+vec2(.5,.49)).rgb;c=mix(c,m,uCo);}
 vec2 f=gl_FragCoord.xy;float g=(az(f)+az(f*.5+9.))*.5-.5,l=dot(c,vec3(.30,.55,.15)),v=smoothstep(.02,.88,l)*1.08*(1.+g*.46);
 vec3 B=vec3(.88,.20,.10),r=vec3(.050,.040,.038)+g*.035+mix(mix(B*v*1.55,B,smoothstep(.30,.62,v)),vec3(1.,.84,.76),smoothstep(.58,1.12,v))*smoothstep(0.,.22,v),y=vec3(.05,.048,.045)+vec3(.80,.78,.73)*v;
 vec3 z=c*(1.+g*.10);
 if(uTi<=1.)c=mix(z,r,uTi);else if(uTi<2.5)c=y;
 else if(uTi<4.5){vec2 m=vec2(84.*uAs/max(uAs,1.),0.);m.y=floor(m.x/uAs+.5);vec2 e=q*m,w=(floor(e)+.5)/m;float k=dot(texture(uV,w).rgb,vec3(.30,.55,.15)),t=length(fract(e)-.5),R=sqrt(smoothstep(.03,.80,k))*.62;c=(uTi<3.5?vec3(.93,.91,.87):vec3(1.,.204,.094))*smoothstep(R+.12,R-.12,t)*step(.05,R);}
 else if(uTi<5.5)c=mix(mix(vec3(.02,.02,.06),vec3(.09,.20,.92),smoothstep(.05,.55,v)),vec3(.95,.94,.98),smoothstep(.62,1.08,v))+g*.05;
 else if(uTi<6.5){vec2 m=vec2(18.,floor(18./uAs+.5));c=texture(uV,(floor(q*m)+.5)/m).rgb;}
 else{float m=70.,e=q.y*m;float k=dot(texture(uV,vec2((floor(q.x*150.)+.5)/150.,(floor(e)+.5)/m)).rgb,vec3(.30,.55,.15));float h=smoothstep(.04,.75,k)*.92;c=vec3(1.,.204,.094)*smoothstep(h+.10,h-.10,abs(fract(e)-.5)*2.)*step(.06,h);}
 float a=uA;if(uVi>0.){vec2 d=(q-vec2(.5,.52))*vec2(1.06,.96);a*=mix(1.,1.-smoothstep(.30,.52,length(d)),uVi);}o=vec4(c*a,a);}`;
const PALABRA = `uniform sampler2D uV;uniform float uB,uA;uniform vec3 uCr;void main(){vec2 s=px(),q=s/(uZ.zw/uD);float al=uZ.w/uD;vec2 c=floor(s/(al*.25));if(uB<1.&&az(c+3.)*.55+q.x*.45>=uB)discard;float a=texture(uV,q).a*uA;o=vec4(uCr*a,mix(.90,1.,a)*uA);}`;

export class Publicidades {
  constructor(L, S, dir, botones) {
    this.L = L; this.S = S; this.dir = dir; this.qi = L.programa(IMAGEN); this.qp = L.programa(PALABRA); this.sel = -1; this.mano = -1; this.auto = -1; this.va = 0; this.cz = 0; this.mx = this.my = 0; this.lugar = [null, null];
    this.p = botones.map((e, i) => { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none';
      e.addEventListener('pointerenter', a => { if (a.pointerType === 'mouse') this.mano = i; }); e.addEventListener('focus', () => { if (e.matches(':focus-visible')) this.mano = i; }); e.addEventListener('click', () => this.alTocar?.(i));
      return { e, v, k: e.dataset.film, t: S.textura(null), quieta: S.textura(null), color: 0, crece: 0, hay: false, tv: -1 }; });
    this.c = COSAS.map(([k, x, y, z, h, as, ti], i) => ({ k, x, y, z, h, as, ti, i, t: null })); this.pc = { k: 'prendida', t: null, off: null }; this.palabras = []; this.cola = [];
  }
  trae(ruta) { return fetch(`${this.dir}${ruta}.webp`).then(r => r.ok ? r.blob() : Promise.reject()).then(b => createImageBitmap(b)); }
  /** Se pide poco antes de llegar, en el orden en que se va a ver, de a cuatro. Se sube a la placa de a una por cuadro, para no trabar. */
  pide() {
    if (this.pedido) return; this.pedido = true; for (const p of this.p) { this.trae(p.k).then(i => this.cola.push(() => { this.S.subir(p.quieta, i); if (!p.v.src) this.S.subir(p.t, i); p.hay = true; })).catch(() => {}); if (!quieto && !ahorra) { p.v.preload = 'auto'; p.v.src = `${this.dir}${p.k}${innerWidth <= 760 ? '-celu' : ''}.mp4`; } }
    const lista = [[this.pc, 'apagada', 'off'], [this.pc, 'prendida', 't'], ...this.c.map(c => [c, c.k, 't'])]; const uno = () => { const q = lista.shift(); if (!q) return; const [o, k, d] = q; this.trae('espacio/' + k).then(i => this.cola.push(() => { const t = this.S.textura(null); this.S.subir(t, i); i.close(); o[d] = t; })).catch(() => {}).finally(uno); }; for (let i = 0; i < 4; i++) uno();
  }
  /** Las palabras se dibujan una vez, a su tamaño real. */
  mide(vw, H) {
    this.vw = vw; this.H = H; this.cel = vw <= 760; const D = this.L.d, clave = vw + 'x' + H + '@' + D; if (clave === this.clave) return; this.clave = clave; const g = this.S.gl; for (const w of this.palabras) g.deleteTexture(w.t); this.palabras = [];
    const px = this.cel ? 14 : lim(vw * .0118, 14, 20), sep = px * D * .01, F = `400 ${px * D}px "JetBrains Mono"`; FRASES.forEach(([a, b, l, ce], f) => l.forEach(([s, X, Y], n) => { const [x, y] = this.cel ? ce[n] : [X, Y], c = document.createElement('canvas'), q = c.getContext('2d'), pon = () => { q.font = F; if ('letterSpacing' in q) q.letterSpacing = -sep + 'px'; }; pon(); const w = Math.ceil(q.measureText(s).width + px * D * .9), h = Math.ceil(px * D * 1.62); c.width = w; c.height = h; pon(); q.fillStyle = '#fff'; q.fillText(s, px * D * .45, px * D * 1.14); const t = this.S.textura(null); this.S.subir(t, c); this.palabras.push({ t, f, a, b, n: n / l.length, x, y, d: [1.3, .9, 1.1, .8][n], w: w / D, h: h / D, base: px }); }));
  }
  /** avance: de 0 a 1 en esta pantalla. entra: cuánto entró (0 a 1). sale: cuánto se fue. anda: está entera a la vista. */
  paso(dt, avance, entra, sale, anda, M) {
    if (this.cola.length) this.cola.shift()(); this.av = avance; this.entra = entra; this.sale = sale;
    const auto = avance < .78 ? -1 : avance < .905 ? 0 : 1; if (auto !== this.auto) { this.auto = auto; this.mano = -1; } this.sel = this.mano >= 0 && avance >= .82 ? this.mano : auto;
    const x = tr(avance, 0, .80), a = quieto ? [0, 2.6, 3.8, 7.0, 10.0, FONDO][FRASES.reduce((k, f, i) => avance >= f[0] ? i : k, 0)] : FONDO * x * (1.22 - .22 * x); this.cz = a - (quieto ? 0 : (1 - su(entra)) * .9) + (quieto ? 0 : sale * sale * 5);
    const k = 1 - Math.exp(-dt * 3.2); this.mx = mz(this.mx, quieto ? 0 : (M.x / this.vw - .5) * M.f, k); this.my = mz(this.my, quieto ? 0 : (M.y / this.H - .5) * M.f, k); this.prende = quieto ? +(avance >= .15) : tr(avance, .165, .20);
    this.p.forEach((p, i) => { const mio = this.sel === i, conVideo = !!p.v.src && p.v.readyState > 1, juega = anda && mio && conVideo; if (juega && p.v.paused) { if (!p.visto) { p.visto = true; p.v.currentTime = 0; } p.v.play().catch(() => {}); } if (!juega && !p.v.paused) p.v.pause(); if (avance < .5) p.visto = false; if (conVideo && p.v.currentTime !== p.tv) { p.tv = p.v.currentTime; this.S.subir(p.t, p.v); }
      const f = quieto ? 1 : dt / .6; p.color = lim(p.color + (mio || quieto ? f : -f)); p.crece = lim(p.crece + (mio ? f : -f)); });
    this.va = quieto ? Math.max(0, this.sel) : lim(this.va + (this.sel === 1 ? dt : -dt) / .7);
    // el lugar final de cada publicidad: la que se mira se acerca, la otra se aleja
    const H = this.H, vw = this.vw, llega = [tr(avance, .765, .84), tr(avance, .79, .865)], G = this.cel ? [.46, .33] : vw < 1240 ? [.66, .44] : [.79, .52], P = this.cel ? [[.355, .335], [.645, .735]] : vw < 1240 ? [[.34, .50], [.72, .57]] : [[.385, .53], [.715, .55]];
    this.p.forEach((p, i) => { const q = quieto ? +(avance >= .77) : llega[i], e = 1 - Math.pow(1 - q, 3), h = mz(G[1], G[0], su(p.crece)) * H * mz(.16, 1, e) * (1 + sale * .35), w = h * .5625, d = mz(2.6, 1, su(p.crece)), cx = mz(.5 + (i ? .10 : -.06), P[i][0], e) * vw - this.mx * vw * .035 / d, cy = mz(.47, P[i][1], e) * H - this.my * H * .03 / d; p.ver = q > 0 ? su(tr(q, 0, .35)) * (1 - tr(sale, .05 + i * .05, .55 + i * .05)) : 0; p.r = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; p.lista = q >= 1 && sale < .05; });
  }
  /** El vidrio de la computadora: de ahí sale el marco. */
  vidrio() { const r = this.caja(0, .027 * 1.62, CRUCE, 1.62, .5625); return r && [r.x + r.w * .224, r.y + r.h * .345, r.x + r.w * .776, r.y + r.h * .594]; }
  caja(x, y, z, h, as) { const d = z - this.cz; if (d < .12) return null; const H = this.H, a = h * H / d * (this.cel && z !== CRUCE ? .66 : 1), w = a * as, cx = this.vw * .5 + (x * this.vw * .5 * (this.cel ? 1.15 : 1) - this.mx * this.vw * .22) / d, cy = H * .5 + (y * H - this.my * H * .20) / d; return { x: cx - w / 2, y: cy - a / 2, w, h: a, d }; }
  imagen(r, t, { ti = 0, a = 1, b = 1, vi = 0, hu = 0, re = null, co = 0, off = null, as = .5625, n = 0 } = {}) {
    if (a <= .01 || b <= 0 || r.x > this.vw || r.x + r.w < 0 || r.y > this.H || r.y + r.h < 0 || !this.L.zona(this.qi, r)) return; const g = this.L.gl, u = this.qi.u; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, off || t); g.uniform1i(u.uV2, 1); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u.uV, 0);
    g.uniform1f(u.uTi, ti); g.uniform1f(u.uA, a); g.uniform1f(u.uB, b); g.uniform1f(u.uVi, vi); g.uniform1f(u.uHu, hu); re ? g.uniform4f(u.uRe, ...re) : g.uniform4f(u.uRe, 0, 0, 0, 0); g.uniform1f(u.uCo, off ? co : 0); g.uniform1f(u.uAs, as); g.uniform4f(u.uE, 0, 0, 0, n); this.L.cubre();
  }
  dibuja() {
    const v = this.cz < CRUCE ? this.vidrio() : null, D = this.L.d, marco = v ? [v[0] * D, (this.H - v[3]) * D, v[2] * D, (this.H - v[1]) * D] : null, lista = [], av = this.av, apaga = this.sale > 0 ? 1 - tr(this.sale, .1, .7) : 1, final = tr(av, .78, .86), H = this.H;
    for (const c of this.c) { if (!c.t) continue; const d = c.z - this.cz, afuera = c.z < CRUCE; if (d > 7.5 || d < .3) continue; if (!afuera && this.cz < CRUCE - 1.1) continue; const r = this.caja(c.x, c.y, c.z, c.h, c.as); if (!r) continue; const lejos = 1 - tr(d, afuera ? 2.4 : 2.6, afuera ? 4.4 : 6.8), a = Math.pow(lejos, 1.35) * tr(d, .34, .60) * (afuera ? su(tr(this.entra, .35, 1)) : tr(this.cz, CRUCE - 1.1, CRUCE - .6)) * apaga * mz(1, .62, final); lista.push([d, () => this.imagen(r, c.t, { ti: c.ti, a, as: c.as, n: c.i, re: afuera ? null : marco })]); }
    if (this.pc.t) { const r = this.caja(0, .027 * 1.62, CRUCE, 1.62, .5625); if (r) { const a = su(tr(this.entra, .45, 1)) * tr(r.d, .12, .20), hu = quieto ? 0 : tr(av, .284, .319); lista.push([r.d, () => this.imagen(r, this.pc.t, { a, vi: 1, hu, off: this.pc.off, co: 1 - this.prende })]); } }
    for (const w of this.palabras) { const vis = (w.a < 0 ? tr(this.entra, .62, 1) : quieto ? +(av >= w.a) : tr(av, w.a, w.a + .034)), van = quieto ? +(av >= (FRASES[w.f + 1]?.[0] ?? .77)) : tr(av, w.b, w.b + .022), b = Math.min(tr(vis, w.n * .55, w.n * .55 + .45), 1 - tr(van, w.n * .4, w.n * .4 + .6), w.f === 5 && this.sale > 0 ? 1 - tr(this.sale, 0, .3) : 1); if (b <= 0) continue;
      const m = quieto ? 0 : (tr(av, Math.max(0, w.a), w.b) - .5) * .11 / 1.1, s = 1 + m, W = w.w * s, h = w.h * s, abre = w.f === 2 && !quieto ? Math.pow(tr(av, .288, .350), 2) * this.vw * (this.cel ? .10 : .30) * (w.n ? 1 : -1) : 0, cx = abre + this.vw * .5 + (w.x * this.vw + w.w / 2 - this.vw * .5) * s - this.mx * this.vw * .05 / w.d, cy = H * .5 + (w.y * H - H * .5) * s - this.my * H * .05 / w.d - w.base * .02; const r = { x: cx - W / 2, y: cy - h * .60, w: W, h };
      lista.push([w.d * .3, () => { if (!this.L.zona(this.qp, r)) return; const g = this.L.gl, u = this.qp.u; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, w.t); g.uniform1i(u.uV, 0); g.uniform1f(u.uB, b); g.uniform1f(u.uA, 1); g.uniform3f(u.uCr, .961, .945, .91); this.L.cubre(); }]); }
    this.p.forEach((p, i) => { if (p.ver > 0 && p.hay) { const [x, y, X, Y] = p.r; lista.push([mz(.72, .60, su(p.crece)), () => { const r = { x, y, w: X - x, h: Y - y }; if (p.color < 1) this.imagen(r, p.quieta, { ti: 1, b: p.ver, n: 50 + i }); if (p.color > 0) this.imagen(r, p.v.src ? p.t : p.quieta, { b: Math.min(p.ver, p.color), n: 50 + i }); }]); } });
    lista.sort((a, b) => b[0] - a[0]); for (const [, f] of lista) f(); this.L.gl.disable(this.L.gl.BLEND);
  }
  para() { for (const p of this.p) if (!p.v.paused) p.v.pause(); }
}

/** La publicidad entera, con sonido. Sale de su cuadro y vuelve a él. */
export function crearVisor(dir, len, alCerrar) {
  const d = document.createElement('div'); d.className = 'visor'; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = '<p class="vn"></p><button type="button" class="vc">[ cerrar ]</button><button type="button" class="vp2" aria-label="Pausar"><video playsinline preload="none"></video></button><i class="vl"><i></i></i><p class="ve" aria-live="polite"></p>';
  document.body.append(d); const $ = s => d.querySelector(s), v = $('video'), caja = $('.vp2'), linea = $('.vl i'), estado = $('.ve'); let de = null, id = 0;
  const fuera = () => [...document.body.children].filter(e => e !== d && !['SCRIPT', 'CANVAS'].includes(e.tagName));
  const lugar = () => { const a = de.getBoundingClientRect(), b = caja.getBoundingClientRect(); return `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`; };
  const anda = () => { if (d.hidden) return; linea.style.transform = `scaleX(${v.duration ? v.currentTime / v.duration : 0})`; id = requestAnimationFrame(anda); };
  const alterna = () => v.paused ? v.play().catch(() => {}) : v.pause(); caja.onclick = alterna;
  v.onplay = () => { estado.textContent = ''; caja.setAttribute('aria-label', 'Pausar'); }; v.onpause = () => { if (d.hidden) return; estado.textContent = v.ended ? 'otra vez' : 'en pausa'; caja.setAttribute('aria-label', 'Reproducir'); }; v.onerror = () => { if (!d.hidden) estado.textContent = 'no se pudo cargar'; };
  const cierra = async () => { if (d.hidden || d.yendo) return; d.yendo = true; v.pause(); d.classList.remove('on'); if (!quieto) await caja.animate([{ transform: 'none' }, { transform: lugar() }], { duration: 380, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }).finished; d.hidden = true; d.yendo = false; caja.getAnimations().forEach(a => a.cancel()); cancelAnimationFrame(id); v.removeAttribute('src'); v.load(); fuera().forEach(e => e.inert = false); document.documentElement.classList.remove('visor-ya'); len?.start(); de.focus({ preventScroll: true }); alCerrar?.(); };
  $('.vc').onclick = cierra; d.addEventListener('click', e => { if (e.target === d) cierra(); });
  addEventListener('keydown', e => { if (d.hidden) return; if (e.key === 'Escape') cierra(); });
  return { get abierto() { return !d.hidden; }, cierra, abre(boton, nombre) { if (!d.hidden) return; de = boton; d.setAttribute('aria-label', nombre); $('.vn').textContent = nombre; v.poster = `${dir}${boton.dataset.film}.webp`; v.src = `${dir}${boton.dataset.film}-sonido.mp4`; d.hidden = false; len?.stop(); document.documentElement.classList.add('visor-ya'); fuera().forEach(e => e.inert = true); $('.vc').focus({ preventScroll: true }); if (!quieto) caja.animate([{ transform: lugar() }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.6,0,.2,1)' }); requestAnimationFrame(() => d.classList.add('on')); v.play().catch(() => { estado.textContent = 'tocá para empezar'; }); anda(); } };
}
