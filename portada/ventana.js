// Software y apps: un cuadro toma la medida de cada pantalla y adentro se enciende lo que hacemos para una marca: su página, su catálogo, sus reservas y su inventario.
// Las cuatro hablan igual: negro, la ropa vacía en trama fría (los puntos de los flyers), una sola cosa caliente y la marca de quien mira firmando abajo. Nunca hay nadie adentro de la ropa.
// Cada una es una escena (ESCENAS, más abajo) y se dibuja en sus propias medidas. Lo que se cuenta al costado se escribe en el HTML (data-dice).
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mz = (a, b, k) => a + (b - a) * k, tr = (x, a, b) => lim((x - a) / (b - a)), cruce = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, llega = x => 1 - (1 - x) ** 3;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, ROJO = '#ff3418', CREMA = '#f5f1e8', GRIS = '#8d887e';
/** Medidas reales de cada pantalla, en px. Las escenas usan esas mismas medidas. En el celular, el mismo cuadro parado. */
export const MEDIDAS = { compu: [1536, 730], hoja: [1080, 1350], agenda: [1024, 768], camara: [1280, 800] };
const CELU = { compu: [768, 1024], hoja: [1080, 1350], agenda: [1080, 1080], camara: [1080, 1200] };
const plata = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.'), dos = n => String(n).padStart(2, '0'), azar = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296);
const hoja = (w, h, lee) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d', lee ? { willReadFrequently: true } : undefined)]; };

// ——— las fotos se piden una sola vez, al acercarse
const FOTOS = {}, CARPETA = new URL('pantalla/sistema/', import.meta.url);
const foto = n => FOTOS[n] ||= fetch(n === 'prendas' ? new URL('pantalla/prendas.webp', import.meta.url) : new URL(n + '.webp', CARPETA)).then(r => r.ok ? r.blob() : Promise.reject()).then(b => createImageBitmap(b)).catch(() => null);
const PRENDAS = ['buzo', 'campera', 'remera', 'camisa', 'pantalon', 'short', 'gorra', 'bolso'], prenda = (x, F, n, X, Y, w) => { const i = PRENDAS.indexOf(n); x.drawImage(F.prendas, i % 4 * 384, (i >> 2) * 384, 384, 384, X, Y, w, w); };

// ——— frío: la trama
/** Un pedazo de trama: cada celda es un punto y, cuanta más luz, más grande y más claro. w, h y la celda van en px del equipo. */
class Trama {
  constructor(w, h, cx, cy) { this.cx = cx; this.cy = cy; this.gx = Math.ceil(w / cx); this.gy = Math.ceil(h / cy); [, this.g] = hoja(this.gx, this.gy, true); this.g.imageSmoothingQuality = 'high'; [this.c, this.x] = hoja(this.gx * cx, this.gy * cy); this.I = this.x.createImageData(this.c.width, this.c.height); this.P = new Uint32Array(this.I.data.buffer); }
  /** dibuja: pinta la escena en grises, en px del equipo; lo que queda transparente no tapa. negro, blanco y curva: el contraste. rojo(i, j): cuánto se tiñe esa celda. */
  pinta(dibuja, { negro = .05, blanco = .8, curva = 1.1, tope = 1, rojo } = {}) {
    const { g, gx, gy, cx, cy, P } = this, w = gx * cx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, gx, gy); g.scale(1 / cx, 1 / cy); dibuja(g); const D = g.getImageData(0, 0, gx, gy).data; P.fill(0);
    for (let j = 0, q = 0; j < gy; j++) for (let i = 0; i < gx; i++, q += 4) { const al = D[q + 3]; if (!al) continue; const o = j * cy * w + i * cx; if (al > 110) for (let b = 0; b < cy; b++) P.fill(0xff000000, o + b * w, o + b * w + cx); const v = lim((D[q] * al / 65025 - negro) / (blanco - negro)) ** curva * tope; if (v < .03) continue;
      const mw = Math.max(1, Math.round((cx - 1) * Math.min(1, .35 + v * .9))), mh = Math.max(1, Math.round((cy - 1) * Math.min(1, .3 + v * .9))), l = Math.min(1, .22 + v * .9), t = rojo ? rojo(i, j) : 0, C = 0xff000000 | Math.round(mz(232, 24, t) * l) << 16 | Math.round(mz(241, 58, t) * l) << 8 | Math.round(mz(245, 255, t) * l), a = o + ((cy - mh) >> 1) * w + ((cx - mw) >> 1); for (let b = 0; b < mh; b++) P.fill(C, a + b * w, a + b * w + mw); }
    this.x.putImageData(this.I, 0, 0); return this.c;
  }
}
const celda = ({ d, p }) => { const k = p / d < .44 ? .8 : 1; return [Math.max(3, Math.round(2.5 * d * k)), Math.max(3, Math.round(3.2 * d * k))]; }; /* cuadro chico, punto chico */
/** Apoya un dibujo ya hecho en px del equipo, sin que se estire ni se borronee. */
const pega = (x, c, X, Y) => { const m = x.getTransform(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(c, Math.round(m.a * X + m.e), Math.round(m.d * Y + m.f)); x.restore(); };

// ——— caliente: lo que todavía guarda calor
const BRASA = (() => { const E = [[0, 22, 2, 1], [.2, 92, 9, 3], [.44, 206, 28, 9], [.66, 255, 52, 24], [.84, 255, 122, 58], [1, 255, 226, 178]], L = new Uint8Array(768); for (let i = 0; i < 256; i++) { const v = i / 255; let n = 1; while (n < E.length - 1 && E[n][0] < v) n++; const a = E[n - 1], b = E[n], f = (v - a[0]) / (b[0] - a[0]); for (let k = 0; k < 3; k++) L[i * 3 + k] = mz(a[k + 1], b[k + 1], f); } return L; })();
/** Pasa un dibujo gris a calor y le arma el resplandor. Devuelve [dibujo, resplandor, margen del resplandor]. */
function brasa(w, h, dibuja, { base = .15, fuerza = .95, halo = 26 } = {}) {
  const [c, x] = hoja(w, h, true); x.imageSmoothingQuality = 'high'; dibuja(x); const I = x.getImageData(0, 0, c.width, c.height), B = I.data, r = azar(3); for (let i = 0; i < B.length; i += 4) { if (!B[i + 3]) continue; const v = Math.round(255 * lim(base + (B[i] / 255) ** .85 * fuerza + (r() - .5) * .10)) * 3; B[i] = BRASA[v]; B[i + 1] = BRASA[v + 1]; B[i + 2] = BRASA[v + 2]; } x.putImageData(I, 0, 0);
  const m = Math.round(halo * 2), [g, y] = hoja(c.width + m * 2, c.height + m * 2); y.imageSmoothingQuality = 'high'; for (const [k, a] of [[halo / 2.2, .85], [halo / 6, .5]]) { const [s, z] = hoja(g.width / k, g.height / k); z.imageSmoothingQuality = 'high'; z.drawImage(c, m / k, m / k, c.width / k, c.height / k); y.globalAlpha = a; y.globalCompositeOperation = 'lighter'; y.drawImage(s, 0, 0, g.width, g.height); } const [k, q] = hoja(c.width, c.height); q.drawImage(c, 0, 0); return [k, g, m]; /* una copia en la placa: la otra vive en la memoria común y habría que subirla en cada cuadro */
}
/** Dónde queda, de 0 a 1, un punto de la tela cuando la prenda gira. Los bordes no se mueven: la silueta queda quieta y el resplandor no se corre. */
const vuelta = (u, a) => { const s = q => Math.sin(Math.asin((q * 2 - 1) * .93) + a), i = s(0); return (s(u) - i) / (s(1) - i); };
/** Gira apenas un dibujo sobre su eje, como si envolviera un cuerpo. a: ángulo. */
function gira(x, c, sx, sy, sw, sh, X, Y, w, h, a, n = 44) { if (!a) { x.drawImage(c, sx, sy, sw, sh, X, Y, w, h); return; } for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a0 = X + vuelta(u0, a) * w, a1 = X + vuelta(u1, a) * w; x.drawImage(c, sx + u0 * sw, sy, sw / n, sh, a0, Y, a1 - a0 + .7, h); } }

// ——— letras
/** La letra de los títulos y las firmas: ancha, muy gruesa, en minúscula. max: el ancho que no puede pasar. */
function titulo(x, s, px, X, Y, { max = 1e4, al = 'left', c = ROJO, ap = -.05 } = {}) { x.fontStretch = 'expanded'; const pon = z => { x.font = `900 ${z}px Archivo`; x.letterSpacing = z * ap + 'px'; }; pon(px); const w = x.measureText(s).width; if (w > max) pon(px * max / w); x.fillStyle = c; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(s, X, Y); const m = x.measureText(s).width; x.letterSpacing = '0px'; x.fontStretch = 'normal'; return m; }
function letra(x, s, fuente, X, Y, c = CREMA, al = 'left', sep = 0) { x.font = fuente; x.letterSpacing = sep + 'px'; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(s, X, Y); x.letterSpacing = '0px'; }
const mono = z => `400 ${z}px "JetBrains Mono"`;
/** Una etiqueta: la caja mide lo que mide su texto. */
function etiqueta(x, s, z, X, Y, { fondo = CREMA, c = '#000', al = 0, aire = .5, alto = 1.5, f = mono(z) } = {}) { x.font = f; const w = x.measureText(s).width + z * aire * 2, h = z * alto, x0 = X - w * al; x.fillStyle = fondo; x.fillRect(x0, Y, w, h); x.fillStyle = c; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s, x0 + z * aire, Y + h * .54); return [x0, Y, w, h]; }
/** Letras de puntos para los aros: cinco columnas por letra; en cada una, siete puntos. */
const PUNTOS = Object.fromEntries('A7C1211127C B7F49494936 C3E41414122 D7F4141413E E7F49494941 F7F09090901 G3E41415173 H7F0808087F I00417F4100 J2040413F01 K7F08142241 L7F40404040 M7F021C027F N7F0408107F O3E4141413E P7F09090906 Q3E4151215E R7F09192946 S2649494932 T03017F0103 U3F4040403F V1F2040201F W3F4038403F X6314081463 Y0304780403 Z6159494D43 03E5149453E 100427F4000 27249494946 32141494D33 41814127F10 52745454539 63C4A494931 74121110907 83649494936 9464949291E /2010080402 .0000606000 -0808080808 &3649562050 $242A7F2A12 !00005F0000 \'0000030000 +08083E0808'.split(' ').map(s => [s[0], s.slice(1).match(/../g).map(h => parseInt(h, 16))])), TILDE = { '\u0301': [2, 3], '\u0303': [1, 2, 3], '\u0308': [1, 3] };
const enPuntos = s => s.toUpperCase().normalize('NFD').split('').reduce((a, ch) => { if (TILDE[ch]) { if (a.length) a[a.length - 1].tilde = TILDE[ch]; } else a.push({ col: PUNTOS[ch] || null }); return a; }, []);

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], SEMANA = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
/** La reserva cae dentro de dos días, y nunca en domingo. */
const turno = () => { const d = new Date(); d.setDate(d.getDate() + 2); if (!d.getDay()) d.setDate(d.getDate() + 1); return d; };
const lugarDia = (y, m, k) => { const n = (new Date(y, m, 1).getDay() + 6) % 7 + k - 1; return [18 + n % 7 * 42, 176 + Math.floor(n / 7) * 31]; };

/** Un mes, como uno de nuestros afiches: título, números, la escena y la firma. Mide 324 × 712; k lo agranda. */
function afiche(F, fecha, on, k, d, negocio) {
  const [c, x] = hoja(324 * k, 712 * k), y = fecha.getFullYear(), m = fecha.getMonth(), dias = new Date(y, m + 1, 0).getDate(), r = azar(y * 12 + m), T = on ? CREMA : '#77736b'; x.scale(k, k); x.fillStyle = '#000'; x.fillRect(0, 0, 324, 712);
  { const [cx, cy] = [Math.max(2, Math.round(2.2 * d)), Math.max(3, Math.round(2.6 * d))], w = 322 * k, h = 330 * k, t = new Trama(w, h, cx, cy).pinta(g => { g.scale(k, k); g.imageSmoothingQuality = 'high'; g.fillStyle = '#000'; g.fillRect(0, 0, 322, 330); const luz = (X, Y, R, a, ap = .30) => { g.save(); g.translate(X, Y); g.scale(1, ap); const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); };
      if (on) { luz(150, 268, 190, .34); prenda(g, F, 'bolso', 14, 6, 250); g.fillStyle = '#000'; g.beginPath(); g.moveTo(112, 246); g.lineTo(112, 168); g.arc(139, 168, 27, Math.PI, 0); g.lineTo(166, 246); g.fill(); for (let i = 0; i < 9; i++) { const X = 110 + i * 10, Y = 246 + i * 9.4, w = 58 + i * 2.4; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + w, Y); g.lineTo(X + w + 10, Y + 4.4); g.lineTo(X + 10, Y + 4.4); g.fill(); g.fillStyle = '#1c1c1c'; g.fillRect(X + 10, Y + 4.4, w, 5); } }
      else { luz(170, 292, 200, .30); g.save(); g.globalAlpha = .55; prenda(g, F, 'campera', 22, 44, 276); prenda(g, F, 'gorra', 104, -34, 118); g.restore(); } }, { negro: .05, blanco: on ? .86 : .8, tope: on ? 1 : .8 }); pega(x, t, 1, 344); }
  titulo(x, MESES[m] + '.', 104, 14, 96, { c: on ? ROJO : '#8d887e', max: 292 }); 'LMMJVSD'.split('').forEach((s, i) => letra(x, s, mono(15), 18 + i * 42, 132, '#77736b'));
  for (let q = 1; q <= dias; q++) { const [X, Y] = lugarDia(y, m, q), n = r() < .16; if (n) { x.fillStyle = '#26231f'; x.fillRect(X - 6, Y - 19, 34, 26); } letra(x, String(q), `500 19px "Inter Tight"`, X, Y, n ? '#77736b' : T); }
  if (on) { x.fillStyle = CREMA; } titulo(x, negocio, 17, 14, 698, { c: on ? CREMA : '#77736b', ap: -.02, max: 180 }); letra(x, `${dos(m + 1)} / ${String(y).slice(2)}`, mono(13), 310, 698, '#77736b', 'right'); x.strokeStyle = 'rgba(245,241,232,.22)'; x.lineWidth = 1 / k; x.strokeRect(.5 / k, .5 / k, 324 - 1 / k, 712 - 1 / k); return c;
}

/** Las escenas. fotos: lo que necesita. arma: prepara las capas quietas, una sola vez y de a partes (cada yield le devuelve el turno al navegador). pinta: dibuja el momento t, en segundos. fps: cada cuánto cambia. sale: el punto de donde parte la línea hacia el texto. foco: dónde está lo caliente (tela o dia: qué es).  */
const ESCENAS = {
  // Un conjunto que camina sin nadie adentro y dos aros de texto que le giran alrededor: pasan por atrás y por delante.
  página: {
    fotos: ['nadie'], fps: 60, sale: v => v.celu ? null : [v.W, 668], foco: (v, S) => ({ r: [S.X + S.m + S.w * .17, S.Y + S.h * .125, S.w * .66, S.w * .86] }),
    *arma(v) {
      const { W, H, p, F, celu, d } = v, h = celu ? 740 : 652, w = h * .637, X = (celu ? W * .5 : W * .5) - w * .53, Y = celu ? 128 : 36, m = 46, T = new Trama((w + 2 * m) * p, h * p, ...celda(v)), [chica, qc] = hoja(w * p / 1.5, h * p / 1.6, true), ropa = a => g => { g.scale(p, p); gira(g, chica, 0, 0, chica.width, chica.height, m, 0, w, h, a, 40); }; qc.imageSmoothingQuality = 'high'; qc.drawImage(F.nadie, 0, 0, chica.width, chica.height);
      const [quieta, q] = hoja(T.c.width, T.c.height); q.drawImage(T.pinta(ropa(0), { negro: .03, blanco: .44, curva: .82 }), 0, 0);
      yield; const R = celu ? 322 : 470, tw = celu ? 9.4 : 10.6, th = celu ? 8.2 : 8.4, aros = [`${v.negocio} // invierno // doce prendas // `, 'una sola vez // ver la colección // '].map((s, j) => { const uno = enPuntos(s), n = Math.max(1, Math.round(2 * Math.PI * R / (tw * 6.3) / uno.length)), L = Array.from({ length: n }, () => uno).flat(), paso = 2 * Math.PI / L.length, a = Math.min(tw, paso * R / 6.1); return { h: (j ? 1 : -1) * th * 5.1, a, C: L.flatMap((g, i) => g.col ? g.col.map((b, c) => ({ g: i * paso + (c - 2) * a / R, b, t: g.tilde?.includes(c) })) : []) }; });
      return { T, ropa, quieta, X: X - m, Y, w, h, m, R, th, aros, cx: W / 2, cy: Y + h * .53 };
    },
    aro(x, S, fase, frente) { const { R, th, cx, cy } = S, F = R * 3.3, giro = -fase, seno = .155; x.fillStyle = frente ? ROJO : '#7c190b'; for (const A of S.aros) for (const { g, b, t: til } of A.C) { const q = g + giro, c = Math.cos(q); if (frente ? c < .05 : c > -.05) continue; const z = c * R, s = F / (F - z), X = cx + Math.sin(q) * R * s, w = A.a * .84 * s * Math.abs(c), y = cy + z * seno * s, d = th * s; for (let i = 0; i < 7; i++) if (b >> i & 1) x.fillRect(X - w / 2, y + (A.h - th * 3.5) * s + i * d, w, d * .8); if (til) x.fillRect(X - w / 2, y + (A.h - th * 3.5) * s - 1.7 * d, w, d * .8); } },
    pinta(x, t, v, S) {
      const { W, H, celu, p } = v, { T } = S, dx = quieto ? 0 : (1 - llega(tr(Math.floor(t * 14) / 14, 0, .7))) * (celu ? 130 : 240), giro = quieto ? 0 : v.mira * .24 + Math.sin(t * .6) * .09, nx = S.X + S.m + S.w * vuelta(.46, giro) + dx, ny = S.Y + S.h * .115; this.aro(x, S, v.fase, false);
      if (!quieto) { for (let i = 0; i < 3; i++) { const q = (t * .30 + i / 3) % 1; x.globalAlpha = .34 * (1 - q) ** 1.5 * tr(q, 0, .10); pega(x, S.quieta, S.X + dx + 18 + q * (celu ? 230 : 350), S.Y); } x.globalAlpha = 1; } // camina: lo que va dejando atrás
      { const q = x.createRadialGradient(nx, ny, 0, nx, ny, 74), a = .55 + .12 * Math.sin(t * 1.3); q.addColorStop(0, `rgba(255,70,24,${a})`); q.addColorStop(.45, `rgba(190,24,8,${a * .45})`); q.addColorStop(1, 'rgba(120,10,0,0)'); x.fillStyle = q; x.fillRect(nx - 80, ny - 80, 160, 160); }
      const y0 = (S.cy + S.R * .155 * 1.43 - S.Y) * p / T.cy, cae = 60 * p / T.cy; pega(x, T.pinta(S.ropa(giro), { negro: .03, blanco: .44, curva: .82, rojo: (i, j) => .85 * Math.exp(-(((j - y0) / cae) ** 2)) }), S.X + dx, S.Y); this.aro(x, S, v.fase, true);
      if (celu) { titulo(x, 'faltás', 92, 30, 104); titulo(x, 'vos.', 92, 30, 186); titulo(x, v.negocio, 34, 32, 984, { c: CREMA, ap: -.02, max: 330 }); etiqueta(x, 'ver la colección', 26, W - 32, 942, { al: 1, alto: 2.1, aire: .9 }); return; }
      titulo(x, 'faltás', 96, 36, 104); titulo(x, 'vos.', 96, 36, 188); letra(x, 'colección   contacto', mono(20), W - 40, 60, CREMA, 'right', -.3); titulo(x, v.negocio, 30, 40, 692, { c: CREMA, ap: -.02, max: 420 }); etiqueta(x, 'ver la colección', 20, W - 40, 640, { al: 1, alto: 2.7, aire: 1.3 });
    },
  },
  // La campera, tibia, y tres detalles fríos al costado. Alguien le cambia el precio.
  catálogo: {
    fotos: ['campera'], fps: 30, sale: v => v.celu ? null : [v.W, 1262], foco: (v, S) => ({ r: [S.X, S.Y, S.w, S.h], tela: 1 }),
    *arma(v) {
      const { W, H, p, F, d } = v, [base, x] = hoja(W * p, H * p), L = 396, C = F.campera; x.scale(p, p); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      const cel = (Y, h, dib, o) => { const t = new Trama(L * p, h * p, ...celda(v)).pinta(g => { g.scale(p, p); g.fillStyle = '#000'; g.fillRect(0, 0, L, h); dib(g); }, o); x.save(); x.beginPath(); x.rect(0, Y, L, h); x.clip(); pega(x, t, 0, Y); x.restore(); };
      cel(0, 470, g => g.drawImage(C, 1092, 4, 444, 507, -20, 6, 436, 498), { negro: .03, blanco: .56, curva: .9 }); yield;
      cel(474, 430, g => { g.drawImage(C, 411, 0, 378, 511, -46, 20, 488, 660); }, { negro: .03, blanco: .52, curva: .9 });
      for (const [a, b] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, -4], [4, 4], [-4, 4], [4, -4], [0, 0]]) titulo(x, v.negocio, 70, 200 + a, 744 + b, { al: 'center', c: a || b ? '#000' : CREMA, max: 236 }); yield; /* la marca, estampada en la espalda */
      cel(908, 442, g => g.drawImage(C, 849, 0, 196, 511, 66, 26, 262, 683), { negro: .03, blanco: .52, curva: .9 });
      yield; x.fillStyle = 'rgba(245,241,232,.24)'; x.fillRect(L, 0, 2, H); x.fillRect(0, 470, L, 2); x.fillRect(0, 904, L, 2);
      const w = 604, h = w * 511 / 391, hot = brasa(w * p, h * p, g => g.drawImage(C, 0, 0, 391, 511, 0, 0, w * p, h * p), { halo: 30 * d, base: .13, fuerza: 1.2 }); const [, m] = hoja(4, 4), an = s => titulo(m, s, 112, 0, 0); return { base, hot, w, h, X: L + (W - L) / 2 - w / 2 + 2, Y: 236, L, an: [an(plata(162000)), ...Array.from({ length: 8 }, (_, n) => an(plata(146000).slice(0, n + 1)))] };
    },
    pinta(x, t, v, S) {
      const { W, H, p } = v, { hot: [c, g, m], w, h, X, Y, L } = S, late = .62 + .16 * Math.sin(t * 1.15), a = quieto ? 0 : v.mira * .26 + Math.sin(t * .55) * .09; x.drawImage(S.base, 0, 0, W, H);
      if (!v.viaja) { x.save(); x.beginPath(); x.rect(L + 2, 0, W, H); x.clip(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = late; x.drawImage(g, X - m / p, Y - m / p, g.width / p, g.height / p); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; gira(x, c, 0, 0, c.width, c.height, X, Y, w, h, a, 60);
      { const nx = X + w * vuelta(.49, a), ny = Y + h * .13, q = x.createRadialGradient(nx, ny, 0, nx, ny, 130); x.globalCompositeOperation = 'lighter'; x.globalAlpha = late * tr(t, .45, .95); q.addColorStop(0, 'rgba(255,96,36,.75)'); q.addColorStop(.5, 'rgba(210,30,8,.35)'); q.addColorStop(1, 'rgba(120,10,0,0)'); x.fillStyle = q; x.fillRect(nx - 130, ny - 130, 260, 260); } x.restore(); }
      titulo(x, 'campera', 92, L + 34, 108); titulo(x, 'nylon.', 92, L + 34, 188); letra(x, 'talle', mono(29), L + 40, 1102, CREMA, 'left', -.4);
      ['s', 'm', 'l', 'xl'].forEach((s, i) => { const X = L + 40 + i * 66; if (i === 1) { x.fillStyle = CREMA; x.fillRect(X, 1126, 56, 46); } else { x.strokeStyle = 'rgba(245,241,232,.35)'; x.lineWidth = 2; x.strokeRect(X + 1, 1127, 54, 44); } letra(x, s, mono(27), X + 28, 1158, i === 1 ? '#000' : CREMA, 'center'); });
      const u = quieto ? 9 : t, viejo = plata(162000), nuevo = plata(146000); let s = viejo, sel = 0; if (u > .8) sel = lim((u - .8) / .26); if (u > 1.25) { sel = 0; s = nuevo.slice(0, Math.floor((u - 1.25) * 15)); } const px = 112, Yp = 1290; const en = u > 1.25, an = en ? s ? S.an[s.length] : 0 : S.an[0]; if (sel) { x.fillStyle = CREMA; x.fillRect(L + 36, Yp - 90, (an + 6) * sel, 106); }
      titulo(x, s, px, L + 38, Yp, { c: sel === 1 ? '#000' : en ? ROJO : CREMA }); if (u > .6 && u < 3.4 && sel < 1 && (u > 1.2 && u < 2 || Math.floor(u * 3) % 2 === 0)) { x.fillStyle = CREMA; x.fillRect(L + 48 + an, Yp - 84, 12, 96); }
    },
  },
  // Dos meses y un ticket. La reserva entra sola: se marca el día, se prende la puerta y sale el papel, hecho un bollo, con todo anotado.
  reservas: {
    fotos: ['prendas', 'papel', 'nadie', 'campera'], fps: 14, sale: v => v.celu ? null : [v.W, 214], foco: (v, S) => ({ r: S.dia.slice(0, 4), dia: 1 }),
    *arma(v) {
      const { W, H, p, F, celu, d, negocio } = v, D = turno(), k = celu ? 1.40 : 1, y = (H - 712 * k) / 2, [base, x] = hoja(W * p, H * p); x.scale(p, p); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); const X = celu ? [30, 510] : [26, 368]; for (let i = 0; i < 2; i++) { pega(x, afiche(F, new Date(D.getFullYear(), D.getMonth() + i, 1), !i, k * p, d, negocio), X[i], y); yield; }
      const [a, b] = lugarDia(D.getFullYear(), D.getMonth(), D.getDate()), dia = [X[0] + (a - 6) * k, y + (b - 19) * k, 34 * k, 26 * k, String(D.getDate())], puerta = [X[0] + 140 * k, y + (344 + 168) * k, 27 * k, 78 * k];
      const e = celu ? 1.06 : .765, [txt, t] = hoja(400 * e * p, 930 * e * p); t.scale(e * p, e * p); const N = '#12100e', M = (s, X, Y, al = 'left', z = 27) => letra(t, s, `400 ${z}px VT323`, X, Y, N, al), punteada = Y => { t.strokeStyle = N; t.lineWidth = 2; t.setLineDash([7, 5]); t.beginPath(); t.moveTo(26, Y); t.lineTo(374, Y); t.stroke(); };
      titulo(t, negocio, 74, 200, 92, { max: 320, al: 'center', c: N }); M('PRUEBA EN EL LOCAL', 200, 134, 'center'); M('TURNO CONFIRMADO', 200, 160, 'center'); punteada(182); M(`${SEMANA[D.getDay()].slice(0, 3)} ${dos(D.getDate())}/${dos(D.getMonth() + 1)}/${D.getFullYear()}`, 30, 214); M('18:30', 370, 214, 'right'); M('TURNO: 001', 30, 242); M('INÉS', 370, 242, 'right'); punteada(260);
      [['CAMPERA', 'M', 322], ['PANTALÓN', 'M', 350], ['PROBADOR', '2', 406], ['ESPEJO', 'SÍ', 434], ['SEÑA', '$ 0', 490]].forEach(([a, b, Y]) => { M(a, 30, Y); M(b, 370, Y, 'right'); }); M('<<< TE ESPERAMOS', 200, 748, 'center'); M(`EL ${SEMANA[D.getDay()]} >>>`, 200, 774, 'center'); { const r = azar(77); let X = 44; t.fillStyle = N; while (X < 356) { const w = 1.5 + Math.floor(r() * 4) * 1.6; t.fillRect(X, 794, Math.min(w, 356 - X), 74); X += w + 1.6 + Math.floor(r() * 3) * 1.8; } } M('1 1 9 5 8 6 9 3 0 1 1 4', 200, 896, 'center', 24);
      // las prendas impresas: tinta negra donde la tela está en sombra
      yield; const q = e * p, tinta = [[F.nadie, 0, 0, 637, 1000, 230], [F.campera, 0, 0, 391, 511, 290], [F.campera, 411, 0, 378, 511, 280], [F.campera, 849, 0, 196, 511, 150]].map(([im, a, b, w, h, an]) => { const al = an * h / w, c = Math.max(2, Math.round(1.6 * d)), gx = Math.ceil(an * q / c), gy = Math.ceil(al * q / c), [, g] = hoja(gx, gy, true); g.imageSmoothingQuality = 'high'; g.drawImage(im, a, b, w, h, 0, 0, gx, gy); const I = g.getImageData(0, 0, gx, gy), B = I.data, Q = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const o = (j * gx + i) * 4, on = B[o + 3] > 120 && B[o] / 255 * 1.55 < (Q[(j & 3) * 4 + (i & 3)] + .5) / 16 + .12; B[o] = 18; B[o + 1] = 16; B[o + 2] = 14; B[o + 3] = on ? 255 : 0; } g.putImageData(I, 0, 0); const [o, y] = hoja(gx * c, gy * c); y.imageSmoothingEnabled = false; y.drawImage(g.canvas, 0, 0, gx * c, gy * c); return [o, an, al]; });
      // el papel: las arrugas también son puntos
      const [papel, zp] = hoja(2520, 960), [, z] = hoja(420, 960, true), Q = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let n = 0; n < 6; n++) { yield; z.clearRect(0, 0, 420, 960); z.drawImage(F.papel, n * 420, 0, 420, 960, 0, 0, 420, 960); const I = z.getImageData(0, 0, 420, 960), B = I.data, T = n < 3 ? [58, 53, 47] : n < 5 ? [150, 144, 133] : [196, 190, 178]; for (let j = 0, o = 0; j < 960; j++) for (let i = 0; i < 420; i++, o += 4) { if (!B[o + 3]) continue; const l = B[o] / 255, u = n < 3 ? (l - .18) * 1.25 : (l - .30) * 1.45, on = u < (Q[(j >> 1 & 3) * 4 + (i >> 1 & 3)] + .5) / 16; B[o] = on ? T[0] : 245; B[o + 1] = on ? T[1] : 241; B[o + 2] = on ? T[2] : 232; B[o + 3] = B[o + 3] > 120 ? 255 : 0; } zp.putImageData(I, n * 420, 0); }
      return { base, dia, puerta, k, txt, e, tinta, papel, tx: celu ? 624 : 698, ty: celu ? 47 : 28 };
    },
    pinta(x, t, v, S) {
      const { W, H } = v, { e, dia, puerta: [px, py, pr, ph], k, tx, ty } = S, u = quieto ? 9 : t, abre = llega(tr(u, .62, .95)); x.drawImage(S.base, 0, 0, W, H);
      if (u > .22 && !v.viaja) { x.fillStyle = ROJO; x.fillRect(dia[0], dia[1], dia[2], dia[3]); letra(x, dia[4], `600 ${19 * k}px "Inter Tight"`, dia[0] + 6 * k, dia[1] + 19 * k, '#000'); x.strokeStyle = ROJO; x.lineWidth = 1.6; const a = dia[0] + dia[2] / 2, b = dia[1] + dia[3], c = py - 176 * k + 14, q = tr(u, .42, .72); x.beginPath(); x.moveTo(a, b); x.lineTo(a, mz(b, c, tr(q, 0, .35))); if (q > .35) x.lineTo(mz(a, px, tr(q, .35, .7)), c); if (q > .7) x.lineTo(px, mz(c, py - pr, tr(q, .7, 1))); x.stroke(); }
      if (abre) { const h = ph, A = x.createRadialGradient(px, py + h * .5, 0, px, py + h * .5, 150 * k); x.save(); x.globalCompositeOperation = 'lighter'; A.addColorStop(0, `rgba(255,52,24,${.55 * abre})`); A.addColorStop(.4, `rgba(190,24,8,${.2 * abre})`); A.addColorStop(1, 'rgba(120,10,0,0)'); x.fillStyle = A; x.fillRect(px - 150 * k, py - 130 * k, 300 * k, 300 * k); x.restore(); const w = pr * abre; x.fillStyle = '#ff4a24'; x.beginPath(); x.moveTo(px - w, py + h); x.lineTo(px - w, py); x.ellipse(px, py, w, pr, 0, Math.PI, 0); x.lineTo(px + w, py + h); x.fill();
        const s = quieto ? 1 : lim((u - 1.1) / 2.4), n = Math.floor((1 - s) * 9), fx = px + (n * 10 + 4) * k, fy = py + ph + (n * 9.4 + 2) * k, al = 26 * k, z = Math.floor(u * 6) % 2 && s < 1 ? 1 : 0; x.fillStyle = s < 1 || quieto ? '#000' : '#000'; x.beginPath(); x.arc(fx, fy - al * .9, al * .10, 0, 7); x.fill(); x.fillRect(fx - al * .13, fy - al * .78, al * .26, al * .42); x.fillRect(fx - al * .12, fy - al * .4, al * .1, al * (.4 - .05 * z)); x.fillRect(fx + al * .02, fy - al * .4, al * .1, al * (.35 + .05 * z)); }
      const M = [[.40, 0, -560], [.47, 1, -330], [.54, 0, -120], [.61, 1, 0], [.69, 0, -26], [.76, 1, 0], [.84, 2, 0], [.93, 3, 0], [1.02, 4, 0], [1.14, 5, 0]]; let q = null; for (const m of M) if (u >= m[0]) q = m; if (!q) return; const [, n, dy] = q, giro = [.1, -.3, -.05, .045, .03, .024][n], an = 400 * e, alto = 930 * e;
      x.save(); x.translate(tx + an / 2, ty + alto / 2 + dy); x.rotate(giro); const w = 420 * e, h = 960 * e; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'medium'; x.drawImage(S.papel, n * 420, 0, 420, 960, -w / 2, -h / 2, w, h);
      if (n > 2) { const [a, b] = { 3: [330 / 400, 590 / 930], 4: [385 / 400, 835 / 930], 5: [1, 1] }[n]; x.scale(a, b); x.drawImage(S.txt, -an / 2, -alto / 2, an, alto); if (n === 5 && u > 1.28) { const j = quieto ? 0 : u < 3.4 ? Math.floor((u - 1.28) / .3) : 7 + Math.floor((u - 3.4) / 1.6), [im, iw, ih] = S.tinta[[0, 1, 2, 3][j % 4]], z = Math.min(1, 236 / iw, (j % 4 ? 250 : 340) / ih); x.drawImage(im, (200 - iw * z / 2) * e - an / 2, (704 - ih * z) * e - alto / 2, iw * z * e, ih * z * e); } } x.restore();
    },
  },
  // La cámara del depósito, de noche. Las camperas siguen tibias; se vende una, se enfría, y la cuenta baja sola.
  inventario: {
    fotos: ['deposito', 'deposito-camperas'], fps: 24, sale: v => v.celu ? null : [v.W, 250], foco: (v, S) => { const b = S.hot[0].b; return { r: [b[0], b[1], b[2] - b[0], b[3] - b[1]], tela: 1 }; },
    cosas: [['buzo', 41, [704, 336, 844, 560]], ['buzo, xl', 12, [869, 312, 1006, 527]], ['remera', 82, [1026, 284, 1158, 474]], ['pantalón', 27, [1172, 236, 1309, 551]], ['bolso', 40, [1344, 211, 1430, 437]]], camperas: [['s', [127, 426, 316, 682]], ['m', [331, 393, 504, 640]], ['l', [516, 364, 678, 599]]],
    *arma(v) {
      const { W, H, p, F, celu, d } = v, [ox, oy, e] = celu ? [44, 250, 1.36] : [36, 90, W / 1480], c = celda(v), De = F.deposito, Ca = F['deposito-camperas'], entera = (vendida) => g => { g.scale(p * e, p * e); g.translate(-ox, -oy); g.fillStyle = '#000'; g.fillRect(0, 0, 1600, 1300); g.drawImage(De, 36, 90); if (vendida) g.drawImage(Ca, 580, 0, 220, 310, 310, 360, 220, 310); const q = g.createLinearGradient(0, 640, 0, 1015); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.92)'); g.fillStyle = q; g.fillRect(0, 640, 1600, 700); };
      const o = { negro: .07, blanco: .86, curva: 1.12, tope: .86 }, copia = c => { const [k, y] = hoja(c.width, c.height); y.drawImage(c, 0, 0); return k; }, T = new Trama(W * p, H * p, ...c), frio = copia(T.pinta(entera(false), o)); yield; const sin = copia(T.pinta(entera(true), o)); yield;
      const A = q => [(q[0] - ox) * e, (q[1] - oy) * e, (q[2] - ox) * e, (q[3] - oy) * e], hot = []; for (const [, q] of this.camperas) { const b = A(q), w = b[2] - b[0], h = b[3] - b[1]; hot.push({ b, t: brasa(w * p, h * p, g => g.drawImage(Ca, q[0] - 110, q[1] - 350, q[2] - q[0], q[3] - q[1], 0, 0, w * p, h * p), { halo: 20 * d }) }); yield; } return { frio, sin, hot, A };
    },
    pinta(x, t, v, S) {
      const { W, H, celu, p } = v, u = quieto ? 2.25 : t < 1.5 ? t : 1.5 + (t - 1.5) % 11, z = celu ? 28 : 17, g = celu ? 2.6 : 1.7, frio = llega(tr(u, 1.5, 2.2)), ido = tr(u, 2.3, 2.6), vuelve = llega(tr(u, 10.4, 11.4)), late = .60 + .16 * Math.sin(t * 1.5), n = u > 2.15 && u < 11 ? 2 : 3; x.drawImage(S.frio, 0, 0, S.frio.width / p, S.frio.height / p); const linea = (b, c, a = 1) => { x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = g; x.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); x.globalAlpha = 1; };
      if (ido && !(vuelve > 0)) { const b = S.hot[1].b, h = (b[3] - b[1] + 30) * ido; x.save(); x.beginPath(); x.rect(b[0] - 12, b[1] - 16, b[2] - b[0] + 24, h); x.clip(); x.drawImage(S.sin, 0, 0, S.sin.width / p, S.sin.height / p); x.restore(); }
      S.hot.forEach(({ b, t: [c, gl, m] }, i) => { const a = (i ? llega(tr(u, .14 + i * .10, .5 + i * .10)) : 1) * (i === 1 ? u < 10.4 ? 1 - frio : vuelve : 1); if (a <= 0 || !i && v.viaja) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * late; x.drawImage(gl, b[0] - m / p, b[1] - m / p, gl.width / p, gl.height / p); x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.drawImage(c, b[0], b[1], b[2] - b[0], b[3] - b[1]); x.restore(); });
      this.camperas.forEach(([s], i) => { if (u < .44 + i * .10) return; const b = S.hot[i].b, f = i === 1 && u > 1.5 && u < 10.4, B = [b[0] - 8, b[1] - 10, b[2] + 8, b[3] + 8]; if (f && u < 2.3 && Math.floor(u * 10) % 2) return; linea(B, f ? 'rgba(245,241,232,.4)' : CREMA); etiqueta(x, f ? (u < 2.3 ? 'vendida' : 'nada') : 'campera, ' + s, z, B[0] - g / 2, B[3], { fondo: f ? '#000' : CREMA, c: f ? CREMA : '#000', aire: .4, alto: 1.35 }); });
      this.cosas.forEach(([s, q, r], i) => { if (u < .74 + i * .07 || celu && i > 0) return; const b = S.A(r); linea([b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6], CREMA, .34); letra(x, `${s} ${q}`, mono(z), b[0] - 6, b[3] + 8 + z, '#bdb8ad'); });
      const px = celu ? 104 : 92, X = celu ? 34 : 34, Y = celu ? 118 : 106, w = titulo(x, 'quedan ', px, X, Y), cam = u > 2.05 && u < 2.2 || u > 10.9 && u < 11.05; if (cam) { x.fillStyle = CREMA; x.fillRect(X + w + px * .14, Y - px * .78, px * .66, px * .9); } titulo(x, n + '.', px, X + w + px * .16, Y, { c: cam ? '#000' : ROJO }); letra(x, 'campera de nylon', mono(z * 1.05), X + 5, Y + z * 2.1, CREMA);
      titulo(x, v.negocio, celu ? 34 : 24, X + 4, H - (celu ? 34 : 26), { c: CREMA, ap: -.02, max: W * .4 }); const h = new Date(); letra(x, quieto ? 'cámara 3' : `cámara 3   ${dos(h.getHours())}:${dos(h.getMinutes())}:${dos(h.getSeconds())}`, mono(z * .94), W - (celu ? 34 : 30), H - (celu ? 34 : 26), GRIS, 'right');
    },
  },
};

export class Ventana {
  /** lona: un <canvas> fijo que ocupa la pantalla. cosas: [{ nombre, medida }] en el orden de la fila. */
  constructor(lona, cosas) { this.c = lona; this.x = lona.getContext('2d'); [this.o, this.y] = hoja(4, 4); [this.o2, this.y2] = hoja(4, 4); this.cosas = cosas; this.negocio = 'tu marca'; this.i = 0; this.de = null; this.va = 1; this.t = 0; this.rect = [0, 0, 1, 1]; this.mira = this.fase = this.posada = 0; this.op = 1; this.q = ''; this.capas = {}; this.obra = {}; this.F = {}; }
  /** Trae las fotos. Se llama unas pantallas antes de llegar. */
  pide() { if (this.pedidas) return; this.pedidas = true; for (const { nombre } of this.cosas) for (const f of ESCENAS[nombre].fotos) foto(f).then(i => { this.F[f] = i; this.sucio = this.fresca = true; this.prepara(); }); }
  /** x0: donde arranca. y1: donde apoya. ancho y alto: lo más grande que puede ser. guias: se ven también las otras medidas. celu: los cuadros van parados. */
  mide(vw, vh, { x0, y1, ancho, alto, guias, celu }) {
    const d = Math.min(devicePixelRatio || 1, 2); this.d = d; this.W = vw; this.H = vh; if (this.c.width !== Math.round(vw * d) || this.c.height !== Math.round(vh * d)) { this.c.width = Math.round(vw * d); this.c.height = Math.round(vh * d); } this.guias = guias; this.celu = celu;
    this.medidas = celu ? CELU : MEDIDAS; this.marcos = Object.fromEntries(Object.entries(this.medidas).map(([k, [w, h]]) => { const e = Math.min(ancho / w, alto / h); return [k, { e, w, h, X: Math.round(Math.round(x0) * d) / d, Y: Math.round((Math.round(y1) - h * e) * d) / d, r: [Math.round(x0), Math.round(y1 - h * e), Math.round(x0 + w * e), Math.round(y1)] }]; })); this.rect = this.marco(this.i); this.va = 1; this.de = null; this.capas = {}; this.obra = {}; this.q = ''; this.sucio = this.fresca = true; this.prepara();
  }
  vista(i) { const m = this.marcos[this.cosas[i].medida]; return { W: m.w, H: m.h, p: m.e * this.d, d: this.d, F: this.F, celu: this.celu, negocio: this.negocio, mira: this.mira, fase: this.fase }; }
  /** Avanza un paso en las capas quietas de una escena, o las termina si entera. Devuelve si ya no queda nada por hacer. */
  arma(i, entera) { const { nombre } = this.cosas[i], E = ESCENAS[nombre]; if (this.capas[nombre] || !this.marcos || E.fotos.some(f => !this.F[f])) return true; const G = this.obra[nombre] ||= E.arma(this.vista(i)); do { const { value, done } = G.next(); if (done) { this.capas[nombre] = value; delete this.obra[nombre]; this.sucio = this.fresca = true; return true; } } while (entera); return false; }
  /** Arma las escenas de a una y de a partes, en los ratos libres: al llegar ya están. */
  prepara() { clearTimeout(this.reloj); const v = this.tanda = (this.tanda || 0) + 1, libre = f => self.requestIdleCallback ? requestIdleCallback(f, { timeout: 300 }) : setTimeout(f, 30), una = j => { if (v !== this.tanda) return; if (j >= this.cosas.length) return this.calienta(v, libre); const lista = this.arma(j); libre(() => una(lista ? j + 1 : j)); }; this.reloj = setTimeout(() => document.fonts.ready.then(() => libre(() => una(0))), 120); }
  /** Lo dibuja todo una vez antes de que se vea: la placa ya tiene las fotos y los cortes, y el primer cambio no se traba. */
  calienta(v, libre) {
    if (this.anda || this.cosas.some(c => !this.capas[c.nombre]) || !self.createImageBitmap) return; const { x, d, W, H } = this, pasos = this.cosas.flatMap((_, j) => [() => this.lleva([0, 0, 96, 64]), () => { if (j) { this.de = { i: j - 1, t: 0 }; this.desde = this.marco(j - 1); this.va = .5; this.rect = this.marco(j).map((q, k) => (q + this.desde[k]) / 2); } else { this.va = 1; this.rect = this.marco(0); } this.pinta(); }].map(f => () => { this.i = j; this.t = 0; f(); }));
    const sigue = () => { if (v !== this.tanda || this.anda) return; const paso = pasos.shift(); if (!paso) return; const { i, de, desde, va, t, rect } = this; x.setTransform(d, 0, 0, d, 0, 0); paso(); createImageBitmap(this.c, 0, 0, 1, 1).then(b => { b.close(); libre(sigue); }, () => {}); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); Object.assign(this, { i, de, desde, va, t, rect, previa: null, q: '', sucio: true, fresca: true }); }; libre(sigue);
  }
  marco(i) { return [...this.marcos[this.cosas[i].medida].r]; }
  llama(negocio) { if (negocio === this.negocio) return; this.negocio = negocio; const { inventario } = this.capas; this.capas = inventario ? { inventario } : {}; this.obra = {}; this.sucio = this.fresca = true; this.prepara(); }

  /** Un cuadro más. i: qué cosa toca. empuje: cuánto se movió el scroll, en pantallas; el cambio va por lo menos tan rápido como la mano. mira: hacia dónde está el cursor, de -1 a 1. viaja: el cuadro todavía se está abriendo. sale: la pantalla se va y lo de adentro se apaga; el contorno sigue solo. fija: la pantalla ya está quieta y se pueden ver las otras medidas. */
  avanza(dt, i, empuje, mira, viaja, fija, sale) { this.anda = true; { const op = quieto ? +!sale : lim(this.op + (sale ? -dt / .18 : dt / .3)); if (op !== this.op) { this.op = op; this.c.style.opacity = op; } }
    if (i !== this.i) { const antes = this.de && this.va < .5 ? this.de : { i: this.i, t: this.t }; this.de = quieto || viaja || !this.capas[this.cosas[i].nombre] ? null : antes; this.desde = this.rect; this.i = i; this.va = this.de ? 0 : 1; this.t = 0; this.n = -1; this.sucio = this.fresca = true; }
    if (this.va < 1) { this.va = Math.min(1, this.va + Math.max(dt / .48, Math.abs(empuje) / .32)); this.sucio = true; if (this.va === 1) this.de = null; }
    const b = this.marco(this.i), q = cruce(this.va); this.rect = this.va < 1 ? b.map((v, j) => mz(this.desde[j], v, q)) : b;
    const ya = viaja || !fija ? 0 : quieto ? 1 : Math.min(1, this.posada + dt / .22); if (ya !== this.posada) { this.posada = ya; this.sucio = true; }
    this.mira = mz(this.mira, mira, 1 - Math.exp(-dt * 5)); this.fase += dt * .30 + empuje * 1.7; this.arma(this.i);
    if (this.capas[this.cosas[this.i].nombre]) { this.t = quieto ? 9 : this.t + Math.min(dt, .05); const n = Math.floor(this.t * ESCENAS[this.cosas[this.i].nombre].fps); if (n !== this.n || this.t < 1.1 && !quieto) { this.n = n; this.sucio = this.fresca = true; } }
  }
  /** Dibuja, si algo cambió. lugar: dónde está el cuadro mientras se abre, o null si ya está en su sitio. */
  muestra(lugar) {
    const q = lugar ? lugar.map(v => v.toFixed(1)).join() : ''; if (q === this.q && !this.sucio) return; this.q = q; this.sucio = false; const { x, d, W, H } = this;
    x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = 1; { const [a, b, c, e] = this.previa || [0, 0, W, H]; this.previa ? x.clearRect(a - 2, b - 2, c - a + 4, e - b + 4) : x.clearRect(0, 0, W, H); } this.previa = lugar; lugar ? this.lleva(lugar) : this.pinta();
  }
  /** Una escena en su sitio. */
  dentro(i, t) { const { nombre, medida } = this.cosas[i], S = this.capas[nombre], { x } = this, m = this.marcos[medida]; if (!S) return; x.save(); x.beginPath(); x.rect(m.X, m.Y, m.w * m.e, m.h * m.e); x.clip(); x.translate(m.X, m.Y); x.scale(m.e, m.e); ESCENAS[nombre].pinta(x, t, this.vista(i), S); x.restore(); }
  /** Una escena en una hoja aparte, a su tamaño justo, para llevarla o para cortarla en renglones. viaja: la campera está pasando de una cosa a la otra y se dibuja aparte. */
  calca(o, g, i, t, viaja) { const { nombre, medida } = this.cosas[i], S = this.capas[nombre], m = this.marcos[medida], p = m.e * this.d, A = Math.round(m.w * p), B = Math.round(m.h * p); if (o.width !== A || o.height !== B) { o.width = A; o.height = B; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, A, B); if (!S) return; g.setTransform(p, 0, 0, p, 0, 0); g.save(); ESCENAS[nombre].pinta(g, t, { ...this.vista(i), viaja }, S); g.restore(); }
  /** La escena entera, más chica, mientras el cuadro se abre. */
  lleva([a, b, c, e]) { if (c - a < 1 || e - b < 1) return; const { x, o } = this; if (this.fresca) { this.fresca = false; this.calca(o, this.y, this.i, this.t); } x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(o, a, b, c - a, e - b); }
  pinta() {
    const { x, d, W, posada: ya } = this, n = v => (Math.round(v * d) + .5) / d, dato = Math.max(10.5, Math.min(14, W * .0072)), on = this.cosas[this.i].medida, r = this.rect, m = this.marcos[on], [mw, mh] = this.medidas[on]; x.lineWidth = Math.max(1, Math.round(d)) / d; x.textBaseline = 'alphabetic'; x.globalAlpha = ya;
    if (this.guias) for (const [k, q] of Object.entries(this.marcos)) if (k !== on) { x.strokeStyle = 'rgba(245,241,232,.13)'; x.strokeRect(n(q.r[0]), n(q.r[1]), q.r[2] - q.r[0], q.r[3] - q.r[1]); } // las otras medidas, apenas
    x.font = `400 ${dato}px "JetBrains Mono"`; x.fillStyle = CREMA; x.textAlign = 'right'; x.fillText(`${mw} × ${mh}`, r[2], r[1] - 7); x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    this.de ? this.cambio() : this.dentro(this.i, this.t);
    const p = this.sale; if (p && this.hasta && this.va === 1) { const k = Math.min(ya, tr(this.t, .25, .6)); if (k > 0) { const a = m.r[0] + p[0] * m.e, y = n(m.r[3] - (m.h - p[1]) * m.e); x.globalAlpha = 1; x.strokeStyle = ROJO; x.lineWidth = Math.max(1, Math.round(d)) / d; x.beginPath(); x.moveTo(a, y); x.lineTo(mz(a, this.hasta, llega(k)), y); x.stroke(); } } // una línea hasta lo que se cuenta al costado
  }
  /** De una cosa a la otra: la terminal escribe la nueva encima de la anterior, sin apagarla, mientras el cuadro toma la otra medida. */
  cambio() {
    const { x, va, de, d, o, o2 } = this, [X, Y0, X1, Y1] = this.rect, a = this.marcos[this.cosas[de.i].medida], b = this.marcos[this.cosas[this.i].medida], rh = 15, ancho = Math.max(a.r[2], b.r[2]) - X, N = Math.ceil((Y1 - Math.min(a.r[1], b.r[1])) / rh), A = this.foco(de.i), B = this.foco(this.i), viaja = !!(A && B && this.capas.catálogo), px = v => Math.round(v * d), x0 = px(b.X), ya = px(a.Y), yb = px(b.Y), todo = px(ancho), P = [];
    if (!de.quieta) { de.quieta = true; this.calca(o2, this.y2, de.i, de.t, viaja); } this.calca(o, this.y, this.i, this.t, viaja); this.fresca = true;
    x.save(); x.beginPath(); x.rect(X, Y0, X1 - X, Y1 - Y0); x.clip(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false;
    for (let j = 0; j < N; j++) { const q = lim((va * (N + 9) - j) / 9), l = Math.round(ancho * q / 9) * 9, y = Y1 - (N - j) * rh, f = px(y), t = px(y + rh) - f, c = px(l); if (c > 0) x.drawImage(o, 0, f - yb, c, t, x0, f, c, t); if (q < 1) x.drawImage(o2, c, f - ya, todo - c, t, x0 + c, f, todo - c, t); if (q > 0 && q < 1) P.push([j, X + l, y]); }
    x.restore(); x.font = '400 15px VT323'; x.textAlign = 'left'; x.textBaseline = 'middle'; for (const [j, l, y] of P) { const r = azar(j + 5); x.fillStyle = '#000'; x.fillRect(l, y, 62, rh); x.fillStyle = CREMA; x.fillRect(l, y, 8, rh); x.fillStyle = GRIS; x.fillText(Array.from({ length: 7 }, () => 'VERMELION#%+=:;·'[Math.floor(r() * 16)]).join(''), l + 11, y + rh / 2); }
    if (viaja) this.campera(A, B); x.restore();
  }
  /** Dónde está, en la pantalla, lo que queda caliente en cada cosa. */
  foco(i) { const { nombre, medida } = this.cosas[i], S = this.capas[nombre]; if (!S) return null; const { r, tela = 0, dia = 0 } = ESCENAS[nombre].foco(this.vista(i), S), m = this.marcos[medida]; return { tela, dia, r: [m.X + r[0] * m.e, m.Y + r[1] * m.e, r[2] * m.e, r[3] * m.e] }; }
  /** Lo caliente no se apaga nunca: es la misma campera, que pasa de la página al catálogo, se guarda en el día reservado y aparece colgada en el depósito. */
  campera(A, B) {
    const { x } = this, k = cruce(this.va), [X, Y, w, h] = A.r.map((v, j) => mz(v, B.r[j], k)), pasa = (a, b, s) => a === b ? a : b > a ? tr(k, s, s + .45) : 1 - tr(k, .55 - s, 1 - s), tela = pasa(A.tela, B.tela, 0), dia = pasa(A.dia, B.dia, .5), [c, g, m] = this.capas.catálogo.hot, e = w / c.width, f = h / c.height; x.save(); x.imageSmoothingQuality = 'medium';
    if (tela > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = tela * .62; x.drawImage(g, X - m * e, Y - m * f, g.width * e, g.height * f); x.globalCompositeOperation = 'source-over'; x.globalAlpha = tela; x.drawImage(c, X, Y, w, h); } if (dia > 0) { x.globalAlpha = dia; x.fillStyle = ROJO; x.fillRect(X, Y, w, h); } x.restore();
  }
  get sale() { return ESCENAS[this.cosas[this.i].nombre].sale?.(this.vista(this.i)); }
  /** A qué altura de la pantalla sale esa línea. */
  get altura() { const m = this.marcos[this.cosas[this.i].medida], p = this.sale; return p ? m.r[3] - (m.h - p[1]) * m.e : m.r[1]; }
}
