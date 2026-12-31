// Los textos y las líneas que van sobre la trama. Se escriben y se borran con el scroll, cada uno en su momento.
import { lim, mz, tr, suave, tramo, tramos } from './motor.js?v=5';
export const ROJO = '#ff3418', CREMA = '#f5f1e8', G1 = '#a39e93', G2 = '#77736a', NEGRO = '#060505';
/** Escribe con un bloque adelante, de izquierda a derecha. p: 0 nada, 1 todo. */
export function escribe(x, s, X, Y, p, { f, c = CREMA, ls = 0, al = 'left', bloque = true, justo = false } = {}) {
  if (p <= 0) return; if (f) x.font = f; x.letterSpacing = ls + 'px'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const w = x.measureText(s).width, x0 = al === 'right' ? X - w : al === 'center' ? X - w / 2 : X, n = Math.min(s.length, Math.ceil(p * (s.length + 2))); x.fillStyle = c; x.fillText(s.slice(0, p >= 1 ? s.length : Math.max(0, n - 2)), x0, Y);
  if (p < 1 && bloque) { const a = x.measureText(s.slice(0, Math.max(0, n - 2))).width, b = x.measureText(s.slice(0, n)).width, h = parseFloat(x.font.match(/([\d.]+)px/)[1]); if (justo) { /* el bloque mide lo que una mayúscula y apoya en el mismo renglón, clavado a píxeles */ const H = x.measureText('H'), k = x.getTransform().a || 1, r = v => Math.round(v * k) / k, t = r(Y - H.actualBoundingBoxAscent), q = r(Y) - t; x.fillRect(Math.ceil((x0 + a - H.actualBoundingBoxLeft) * k) / k, t, q, q); return w; } x.globalAlpha *= .85; x.fillRect(x0 + a, Y - h * .70, Math.max(2, (b - a) * .55), h * .80); x.globalAlpha /= .85; } return w;
}
const renglones = (x, s, w) => { const o = ['']; for (const q of s.split(' ')) { const t = o.at(-1) ? o.at(-1) + ' ' + q : q; x.measureText(t).width > w && o.at(-1) ? o.push(q) : o[o.length - 1] = t; } return o; };
export function parrafo(x, s, X, Y, w, lh, p, o = {}) { if (o.f) x.font = o.f; x.letterSpacing = (o.ls || 0) + 'px'; const r = Array.isArray(s) ? s : renglones(x, s, w), n = r.join('').length; let a = 0; r.forEach((l, i) => { escribe(x, l, X + (i ? 0 : o.sangria || 0), Y + i * lh, lim((p * n - a) / l.length), o); a += l.length; }); return r.length; }

/** Los huecos que deja el hero para sus tres textos, en píxeles de pantalla. */
export const huecos = L => L.cel ? [[14, L.H * .855, 326, L.H * .918], [14, L.H * .94, 190, L.H * .974], [348, L.H * .945, 376, L.H * .974]] : [[28, 678, 258, 708], [660, 658, 1074, 710], [1478, 682, 1506, 708]].map(q => [q[0] * L.W / 1536, q[1] * L.H / 730, q[2] * L.W / 1536, q[3] * L.H / 730]);

export function encima(x, L, e, o = {}) {
  const { W, H, cel, pad, cx, cy, eje, c3 } = L, T = o.T ?? 0, late = (T % 1.06) < .53 || o.fijo, nombre = o.nombre || '', cara = o.cara ?? 0; x.save(); x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const tam = cel ? 1 : lim(W / 1536, .72, 1.4);
  // hero
  if (e.hero > 0) {
    const h = e.hero, y = cel ? H * .962 : H * .9635, f = `${22 * tam}px VT323`, s = cel ? 'Tocá la pantalla' : 'Apretá cualquier tecla'; const w = escribe(x, s, cel ? 19.5 : W * .022, y, h, { f, ls: .22 }); if (h > .98 && late) { x.fillStyle = CREMA; x.fillRect((cel ? 19.5 : W * .022) + w + 3, y - 15 * tam, 9 * tam, 17 * tam); }
    const g = cel ? { f: '500 16px "Inter Tight"', ls: -.224 } : { f: `500 ${17.51 * tam}px "Inter Tight"`, ls: -.245 }; parrafo(x, ['Somos un estudio de diseño y tecnología', 'construyendo el próximo internet.'], cel ? 19.5 : W * .434, cel ? H * .8775 : H * .9285, 0, cel ? 19.84 : 21.71 * tam, h, g);
    if (h > .5) { x.font = `italic 400 ${(cel ? 18.4 : 20.1) * tam}px Georgia`; x.fillStyle = CREMA; x.fillText('V.', cel ? 353.7 : W * .966, y); }
  }
  // El manifiesto ocupa el mismo renglón que la presentación del estudio.
  if (!e.hero && e.t > .12 && e.t < .83) {
    const p = tr(e.t, .12, .25) * (1 - tr(e.t, .62, .69));
    const px = cel ? 16 : 17.51 * tam;
    const frase = ['Construimos tecnología desde la nostalgia', 'que la tecnología nos prometió.'];
    parrafo(x, W < 360 ? frase.join(' ') : frase, cel ? 19.5 : W * .434, H - (W < 360 ? 3.7 : 2.9) * px,
      cel ? W - 39 : W * .325, 1.24 * px, p, { f: '500 ' + px + 'px "Inter Tight"', ls: -.224 });
    if (e.t > .69) parrafo(x, 'restaurando una versión anterior del futuro...',
      cel ? 19.5 : W * .434, H - 2.9 * px, cel ? W - 39 : W * .325, 1.24 * px,
      tr(e.t, .69, .73) * (1 - tr(e.t, .80, .83)), { f: (19 * tam) + 'px VT323' });
  }
  // el menú del sitio: se va cuando el cuerpo de la V pasa por encima
  if (e.nav > 0 && !o.sinNav) {
    x.save(); const b = cel ? 48 : 46; x.beginPath(); x.rect(0, 0, W, (b + 1) * suave(e.nav)); x.clip(); if (e.t < .02 || cel) { x.fillStyle = '#050403'; x.fillRect(0, 0, W, b); } x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(0, b, W, 1);
    x.fontStretch = 'expanded'; x.font = `900 ${cel ? 15 : 17.66 * tam}px Archivo`; x.letterSpacing = (cel ? -.825 : -.97 * tam) + 'px'; x.fillStyle = '#fff9ef'; const X = cel ? 19.5 : W * .022; x.fillText('VERMELION STUDIO.', X, cel ? 30 : 29); const w = x.measureText('VERMELION STUDIO.').width; x.fontStretch = 'normal';
    if (o.umbral) x.drawImage(o.umbral, X + w + 7, cel ? 19.5 : 17, cel ? 10.5 : 12, cel ? 10.5 : 12); if (cel) escribe(x, '[ MENÚ ]', W - 19.5, 30, 1, { f: '500 13px "JetBrains Mono"', c: '#ff3916', al: 'right' });
    else { const f = '550 13px "Inter Tight"', q = W / 1536, m = W / 2 - 768; escribe(x, '[ Inicio ]', 640 + m, 28, 1, { f, ls: -.26, c: '#ff3916' }); escribe(x, '[ Servicios ]', 713 + m, 28, 1, { f, ls: -.26, c: '#fff9ef' }); escribe(x, '[ Proyectos ]', 807 + m, 28, 1, { f, ls: -.26, c: '#fff9ef' }); escribe(x, '03', 888 + m, 22, 1, { f: '500 9.5px "JetBrains Mono"', c: '#fff9ef' }); escribe(x, '[ CONTACTO ]', 1502 * q - 24, 28, 1, { f, ls: -.26, c: '#fff9ef', al: 'right' }); x.strokeStyle = '#fff9ef'; x.lineWidth = 1.3; x.beginPath(); x.arc(1494 * q, 23.5, 6.6, 0, 7); x.stroke(); }
    x.restore();
  }
  // la barra: primero un filo que se abre con la trama, después el renglón entero
  const [bx, by, bw, bh] = L.barra, media = lim((e.claro - (cy - by - bh)) * 1.45, 0, bw / 2) * (e.t > .845 ? 1 : 1); const md = e.t > .845 ? bw / 2 : media;
  if (o.tapa) { x.fillStyle = '#000'; x.fillRect(0, by, W, o.tapa - by); }
  if (md > 1 && !o.sinBarra) {
    const al = mz(2, bh, e.barra), tr4 = tramos(L).filter(q => q[1]), corte = tramo(e.nombres, 0, .2); x.fillStyle = CREMA; x.fillRect(cx - md, by, md * 2, al); if (md < bw / 2 - 2) for (const [d, a] of [[6, 5], [15, 3], [27, 2]]) { x.fillRect(cx + md + d, by, a, 2); x.fillRect(cx - md - d - a, by, a, 2); }
    if (e.nombres > 0) { x.save(); x.beginPath(); x.rect(bx, by, bw, al); x.clip(); x.fillStyle = '#000'; for (const q of tr4.slice(1)) x.fillRect(bx + q[0] - 2, by, 2, bh * corte); // la línea se corta en tramos
      const d = L.dato, f = `400 ${d}px "Fragment Mono"`, ls = d * -.02, y = by + bh / 2 + d * .36, n = e.nombres, aire = L.aire, gris = '#6b6964', [a, b, c, z] = tramos(L); x.font = f;
      escribe(x, (nombre || 'Vermelion Studio').toUpperCase(), bx + aire, y, n * 1.3, { f, ls, justo: true, c: '#000' });
      const cs = cel ? ['Rebranding'] : ['Rebranding', 'Automatización', 'Software y apps']; cs.forEach((s, j) => escribe(x, s.toUpperCase(), bx + b[0] + aire + j * (b[1] - aire * 2) / cs.length, y, tr(n, .15 + j * .12, .6 + j * .12), { f, ls, justo: true, c: j ? gris : '#000' }));
      if (c[1]) { escribe(x, 'BUENOS AIRES', bx + c[0] + aire, y, tr(n, .4, .85), { f, ls, justo: true, c: gris }); escribe(x, new Date().toLocaleTimeString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }), bx + c[0] + c[1] - aire, y, tr(n, .45, .9), { f, ls, justo: true, c: gris, al: 'right' }); }
      { const X = bx + z[0] + aire, ch = d * .618, p = tr(n, .5, 1); escribe(x, '[ ]', X, y, p, { f, ls: 0, justo: true, c: '#000', bloque: false }); if (p > .3) { const q = Math.round(d * .42); x.fillStyle = '#000'; x.fillRect(X + ch * 1.5 - q / 2, by + (bh - q) / 2, q, q); } escribe(x, 'CONTACTO', X + ch * 3.6, y, p, { f, ls, justo: true, c: '#000' }); } x.restore(); }
  }
  if (e.pide > 0 && !o.sinInvitacion) invita(x, L, e.pide, late, o);
  x.restore(); return e;
}
/** La invitación: un comando entre corchetes y el cuadrado rojo como cursor. */
export function invita(x, L, p, late, o = {}) {
  const cel = L.cel, tam = cel ? 1 : lim(L.W / 1536, .72, 1.4), s = o.pide || 'escribí el nombre de tu marca', px = cel ? 21 : 25 * tam, y = L.cy + L.frente * .5 + (cel ? 62 : 66 * tam) * (cel ? 1 : 1), f = `${px}px VT323`; x.font = f; x.letterSpacing = '.2px'; const w = x.measureText(s).width, cu = px * .42, g = px * .42, tot = w + cu + g, X = L.cx - tot / 2;
  if (o.invertida) { x.fillStyle = CREMA; x.fillRect(X - 8, y - px * .78, tot + 16, px * 1.10); } escribe(x, s, X, y, p, { f, ls: .2, c: o.invertida ? '#050505' : CREMA }); if (p >= .98) { x.fillStyle = CREMA; x.fillText('[', X - px * (o.invertida ? 1.0 : .72), y); x.fillText(']', X + tot + px * (o.invertida ? .55 : .30), y); if ((late || o.latido) && !o.sinCursor) { x.globalAlpha = o.latido ?? 1; x.fillStyle = ROJO; x.fillRect(X + w + g * .55, y - px * .62, cu, px * .74); x.globalAlpha = 1; } }
}
