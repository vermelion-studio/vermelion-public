// El recorrido de la marca: carga, hero, entrada por la V, campo ASCII, escribir la marca y rebranding. Lo que sigue (el cartel VERMELION, automatización, software) es de ../pagina.js.
import { Campo } from './campo.js?v=5'; import { tramos, Motor } from './motor.js?v=5'; import { entrada, TT, QU, CAE } from './entrada.js?v=5';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tramo = (t, a, b) => lim((t - a) / (b - a)), su = x => x * x * (3 - 2 * x), mz = (a, b, t) => a + (b - a) * t, espera = ms => new Promise(r => setTimeout(r, ms));
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, SG = '#%/=+:;.01<>_', al = s => s[Math.random() * s.length | 0];
/** Busca el texto entre signos, de izquierda a derecha y por pasos: robótico, no nervioso. */
function busca(e, s, ms = 420) { clearInterval(e._b); if (quieto || e.textContent === s) { e.textContent = s; return; } const n = Math.ceil(ms / 38); let i = 0; e._b = setInterval(() => { i++; const k = Math.floor(s.length * i / n); e.textContent = s.slice(0, k) + [...s.slice(k, k + 3)].map(c => c === ' ' ? ' ' : al(SG)).join(''); if (i >= n) { clearInterval(e._b); e.textContent = s; } }, 38); }
/** len: el Lenis de la página. alCambiar(nombre): se escribió otra marca. antes(): lo que la página prepara mientras la carga está a la vista. */
export async function crearMarca({ len, alCambiar, antes }) {
for (const e of $$('[data-bloques]')) { const t = e.textContent; e.setAttribute('aria-label', t); e.innerHTML = [...e.childNodes].map(n => n.nodeName === 'BR' ? '<br class="solo-compu">' : n.textContent.trim().split(' ').map(p => `<span class="pal" aria-hidden="true"><span>${p}</span></span>`).join(' ')).join(' '); }
for (const s of $$('[data-foco]>span')) s.innerHTML = s.textContent.split(' ').map(p => `<span style="white-space:nowrap">${[...p].map(c => `<span class="lt" data-c="${c}"><b>${c}</b></span>`).join('')}</span>`).join(' ');
let W, H, k, C, Q, marca = 'vermelion', M = 0, ap = 0, sec = {}, fase = '';
const est = { vio: 0 };

// ——— la carga: un número que sube la pantalla y lo que se está preparando de verdad
const log = $('#log'), num = $('#num'), hilo = $('#hilo'); let meta = 0, va = 0;
const anota = s => { if (log.textContent === '> ' + s) return; log.textContent += (log.textContent ? '\n' : '') + '> ' + s; };
const pone = v => { num.firstElementChild.textContent = Math.round(v * 100); const y = -(innerHeight - (innerWidth < 760 ? 60 : 18)) * v; num.style.transform = `translateY(${y}px)`; hilo.style.transform = `translateY(${y}px)`; };
const sube = (async () => { let a = performance.now(); while (va < .999) { const n = performance.now(); va += (meta - va) * (1 - Math.exp(-(n - a) / (meta < 1 ? 110 : 60))); a = n; if (meta - va < .004) va = meta; pone(va); await new Promise(r => requestAnimationFrame(r)); } pone(1); })();
const escena = Campo.crear($('#campo'), new URL('humanoide.glb', import.meta.url).href); escena.catch(() => {}); Motor.crear(new URL('.', import.meta.url).href).catch(() => {}); // se va armando mientras baja lo demás
const T0 = performance.now(); anota('recuperando recuerdos del futuro…'); await Promise.all(['900 20px Archivo', '600 20px "Inter Tight"', '400 20px "JetBrains Mono"', '400 20px "Fragment Mono"', '500 20px "JetBrains Mono"', '700 20px "JetBrains Mono"', '20px VT323'].map(f => document.fonts.load(f, 'aáñ'))).catch(() => {}); meta = .3;
anota('conexión establecida.'); Q = await entrada($('#inicio'), { ir: (a, s) => ir(a * H, s), cambia: cambiaMarca, sigue: () => ir(sec.uno + H * .16, 2.1), quieto }); Q.E.celda = [8, 16]; meta = .56; anota('verificando actividad humana...'); const resto = antes(); C = await escena; meta = .84; anota('usted está aquí.'); await resto; meta = 1; setTimeout(() => C.figura().catch(e => window.__anota?.(e)).then(() => { if (!quieto && !navigator.connection?.saveData) setTimeout(() => C.pza.peliculas(), 300); }), 0); /* la caída se prepara mientras se mira el inicio */ anota('welcome back, anon.');
function medir() { W = document.documentElement.clientWidth; H = $('.fj').clientHeight; k = Math.min(devicePixelRatio || 1, 1.5); Q.medir(); const L = Q.M.L; C.pza.nombre(marca === 'vermelion' ? '' : marca); C.medir(W, C.c.clientHeight, k); Q.E.tv = C.pza.blanco(); if (W / C.c.clientHeight < .85 !== C.pza.alto) C.pza.carga(new URL('pieza/', import.meta.url).href, !C.pza.alto).then(() => { C.r.resetState(); medir(); }); Q.E.celda = [C.cx, C.cy]; const b = $('#barra'); b.style.width = L.barra[2] + 'px'; b.style.height = L.barra[3] + 'px'; b.style.setProperty('--t', L.dato + 'px'); b.style.setProperty('--aire', L.aire + 'px'); b.style.gridTemplateColumns = tramos(L).filter(q => q[1]).map(q => q[1] + 'px').join(' '); sec.cri = (TT + QU) * $('.fj').clientHeight; sec.cristal = sec.cri - QU * .5 * H; for (const id of ['uno', 'dos', 'fin', 'turno', 'tiempo', 'sistema', 'config']) sec[id] = $('#' + id).getBoundingClientRect().top + scrollY; }
medir(); C.calienta(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (document.documentElement.clientWidth !== W || Math.abs($('.fj').clientHeight - H) > 2) { medir(); midePases(); } }, 120); });
await sube; await espera(Math.max(0, 700 - (performance.now() - T0))); document.body.classList.remove('cargando'); scrollTo(0, 0);
$('#carga').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 120, fill: 'forwards', easing: 'steps(6)' });

// ——— escribir la marca: todo lo que viene después queda hecho con ella
const WA = s => 'https://wa.me/5491154704701?text=' + encodeURIComponent(s), escrita = () => marca !== 'vermelion', links = () => $$('.ct').forEach(a => { a.href = WA(escrita() ? `Hola, quiero hablar de la marca de ${marca}.` : 'Hola, me interesa rebranding. ¿Podemos hablar?'); });
const nombres = () => $$('.nt .nom').forEach(e => busca(e, marca)), rotulo = () => { $('#placa span').textContent = escrita() ? marca : 'Vermelion Studio'; }; links();
function cambiaMarca(v) { marca = v || 'vermelion'; est.vio = 0; C.pza.nombre(v || ''); clearInterval($('#placa span')._b); fase = '-'; rotulo(); links(); $('.nt .nom').textContent = marca; alCambiar(marca); }
let viaje = 0; const corta = () => { viaje = 0; }; for (const q of ['wheel', 'touchmove']) addEventListener(q, corta, { passive: true });
function ir(y, seg = 1.5) { if (len) return len.scrollTo(y, { duration: seg, easing: p => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2 }); if (quieto) return scrollTo(0, y); const d = scrollY, t0 = performance.now(), id = viaje = t0; const f = q => { if (viaje !== id) return; const p = lim((q - t0) / seg / 1000); scrollTo(0, mz(d, y, p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
const vuelve = () => { ir(sec.cristal, 1.8); setTimeout(() => Q.empieza(), quieto ? 0 : 1900); }; $('#cambia').onclick = vuelve; $('#placa').onclick = e => { e.preventDefault(); vuelve(); }; $('#barra .aca').onclick = e => { e.preventDefault(); ir(sec.uno + H * .16); };
if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { movio = performance.now(); viva && C.mouse(e.clientX, e.clientY); }, { passive: true });
// Cámara, objetivo, orientación y luz. El cuerpo nunca reinicia su animación.
const TOMAS = [
  () => [sec.uno - H * .6, [-.9,.1,3.2], [.3,1.1,0], [0,-.35,.12], .6],
  () => [sec.uno + H * .16, [-.5,.5,2.75], [-.48,1.05,0], [0,0,.06], .94],
  () => [sec.dos - H * .38, [.1,1.32,1.72], [-.14,1.2,0], [0,.28,0], .8],
  () => [sec.dos + H * .15, [.35,1.38,1.2], [-.02,1.17,0], [0,.6,.05], .58],
  () => [sec.turno, [.2,.7,3.8], [-.4,1,0], [.1,1.65,-.12], .97],
  () => [sec.tiempo, [.6,.7,4.8], [.68,1,0], [.35,2.65,.6], .88],
  () => [sec.sistema, [.5,.2,2.78], [.52,1.2,0], [.04,3.4,.15], .92],
  () => [sec.config, [-.2,1.15,2.6], [.52,1.1,0], [0,4.4,-.2], .7],
  () => [sec.config + H, [.3,.8,3.2], [.52,1,0], [0,5.1,.1], .78]];
const v3 = (a, b, t) => a.map((q, i) => mz(q, b[i], t));
function toma(y) { const T = TOMAS.map(f => f()); let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], t = su(tramo(y, a[0], b[0])); return { cam: v3(a[1], b[1], t), mira: v3(a[2], b[2], t), giro: v3(a[3], b[3], t), fig: mz(a[4], b[4], t) }; }
const cel = () => W < 760, FR = [[0, '', ''], ['uno', 'identidad encontrada.', '01/03'], ['dos', 'la memoria del logo', '01/03'], ['fin', 'otras versiones de vos.', '01/03'], ['turno', 'turno noche', '02/03'], ['tiempo', 'todo en orden.', '02/03'], ['sistema', 'sistema local', '03/03'], ['config', 'configuración', '03/03']];
const pals = $$('[data-bloques]').map(e => [e, [...e.querySelectorAll('.pal')], []]), lets = [...$$('.lt')]; const pon = (e, a, v) => { v = Math.round(v * 20) / 20; if (e[a] !== v) { e[a] = v; e.style.setProperty(a, v); } };
/* El paso de un servicio al otro: la terminal cierra lo anterior, escribe «abrir …» y esa misma palabra se agranda hasta ser el título. Todo sale del scroll. */
const PRE = '> abrir ', PASES = quieto ? [] : $$('.pase').map((e, n) => {
  const h = e.querySelector('h2'), s = h.textContent, p1 = e.querySelector('.p1'), p2 = e.querySelector('.p2'); h.setAttribute('aria-label', s);
  h.innerHTML = [...s].map(c => `<span class="lp" aria-hidden="true"><b>${c}</b><i>${c.toLowerCase()}</i></span>`).join('') + '<u aria-hidden="true"></u>';
  return { e, h, p1, p2, der: e.querySelector('.der'), ls: [...h.querySelectorAll('.lp')], cur: h.querySelector('u'), uno: () => n ? '> tareas pendientes: 0' : '> identidad guardada: ' + marca, q: 0, v: '' }; });
function midePases() { for (const P of PASES) { P.x = P.ls.map(l => l.offsetLeft); P.an = P.ls.map((l, i) => i + 1 < P.x.length ? P.x[i + 1] - P.x[i] : l.offsetWidth); P.px = parseFloat(getComputedStyle(P.h).fontSize); P.m = parseFloat(getComputedStyle(P.p2).fontSize); P.v = ''; } }
function pases(dt) { for (const P of PASES) {
  const top = P.e.getBoundingClientRect().top; if (top > H * 1.3 || top < -H) { P.q = top < 0 ? 1 : 0; if (top > 0 && P.v === '') continue; }
  const meta = tramo(top, H * .94, H * .4); P.q += (meta - P.q) * (1 - Math.exp(-dt * 10)); if (Math.abs(meta - P.q) < .002) P.q = meta;
  const q = P.q, uno = P.uno(), v = q + uno; if (v === P.v) continue; P.v = v;
  const a = Math.round(uno.length * tramo(q, 0, .26)), n = PRE.length + P.ls.length, b = Math.round(n * tramo(q, .28, .58)), borra = Math.round(PRE.length * tramo(q, .66, .78)), cw = P.m * .4, r = P.m / P.px, resta = PRE.length - borra;
  const t1 = uno.slice(0, a), t2 = PRE.slice(0, Math.min(b, resta)); if (P.p1.textContent !== t1) P.p1.textContent = t1 || '\u200b'; if (P.p2.textContent !== t2) P.p2.textContent = t2;
  let fx = 0, va = resta * cw * (1 - su(tramo(q, .74, .88))); P.ls.forEach((l, i) => { const u = su(tramo(q, .74 + .1 * i / P.ls.length, .88 + .1 * i / P.ls.length)), dx = va - (P.x[i] - P.x[0]), s = mz(r, 1, u), ve = b > PRE.length + i; l.style.transform = u >= 1 ? '' : `translateX(${dx.toFixed(2)}px) scale(${s.toFixed(4)})`; l.style.opacity = ve ? 1 : 0; l.classList.toggle('ya', u > .5); va += mz(cw, P.an[i], u); if (ve) fx = va; });
  if (b <= PRE.length) fx = b * cw; P.cur.style.transform = `translateX(${(fx + 2).toFixed(1)}px)`; P.cur.style.opacity = q > .27 && q < .97 ? 1 : 0;
  P.der.style.clipPath = `inset(0 ${(100 - 100 * tramo(q, .86, 1)).toFixed(1)}% 0 0)`;
} }
midePases();
const HU = [['.p1', 1], ['.titular', .9], ['.memoria', .9], ['.lee', 1], ['.nt', .86], ['.frase>span>span', 0], ['.consola', .9], ['.catalogo', .92], ['.pasos', .86], ['.cmd', .9], ['.cab h2', .7], ['.cab .der', .8], ['.ausente', .68], ['.registro', .98], ['.promesa', .9], ['.permiso', .92], ['.dice', .92]].flatMap(([q, f]) => $$(q).map(e => [e, f])).filter(q => q[1]); for (const [q, f] of [['.frase>span', .74], ['.cab>.d:not(.der)', .95]]) for (const e of $$(q)) { const g = document.createRange(); g.selectNodeContents(e); HU.push([{ getBoundingClientRect: () => g.getBoundingClientRect() }, f]); }
for (const e of $$('.cu')) HU.push([{ getBoundingClientRect: () => e.classList.contains('on') ? e.getBoundingClientRect() : new DOMRect() }, 1]); for (const e of $$('.estudio .ti,.cap')) HU.push([{ getBoundingClientRect: () => e.classList.contains('dentro') ? e.getBoundingClientRect() : new DOMRect() }, .9]);
const RES = $$('.residual>*').map(e => { if (e.tagName === 'LABEL') return e.querySelector('input'); const g = document.createRange(); g.selectNodeContents(e); return g; }); let ant = performance.now(), sv = 0, viva = true, pinto = 0, dtC = 0, movio = 0; const Hf = () => H;
/** y: scroll. sale: cuántos píxeles ya subió esta parte porque entra la que sigue. */
/** Lo que pasa de noche en una marca de ropa. Cada vuelta del registro cuenta una situación. La primera es la del HTML. */
const NOCHES = [registroDe(), [['04:02:31', 'cambio pedido: m por l'], ['04:02:32', 'talle l reservado'], ['04:02:33', 'retiro coordinado'], ['04:02:33', 'etiqueta lista'], ['04:02:34', 'cliente notificado'], ['04:02:35', 'actividad humana: 0']], [['05:48:10', 'campera xl: quedan 3'], ['05:48:11', 'ventas del mes revisadas'], ['05:48:12', 'faltan 20 para el invierno'], ['05:48:12', 'pedido al taller preparado'], ['05:48:13', 'espera tu aprobación'], ['05:48:14', 'actividad humana: 0']]];
function registroDe() { return $$('.registro li').map(l => [l.firstChild.textContent, l.lastChild.textContent]); }
let nocheAnterior = 0; const registro = $$('.registro li'), enlaces = $$('#barra nav a');
let pasoAnterior = -1, inicioRegistro = 0;
/** La pieza. imp: el golpe de luz de cada tecla. onda: hasta dónde llegó el nombre, en metros desde la tele. g: cuánto dio vuelta la cabeza. Al bajar, F es el cuadro de la caída. */
const pz = { tecla: 0, imp: 0, onda: 0, pulso: 9, ult: 0, g: 0, mano: [.5, .5, 0], de: 0, hora: 0, desde: 0 }, CUADROS = 120, PASE = [.90, 1.0], GIRA = [21, 47], HORA = 1.153;
function pieza(u, t, dt) {
  const E = Q.E, P = C.pza, e = P.e, llega = E.t < .985, n = [...E.nombre.trim()].length, a = 1 - Math.exp(-dt * 3), hay = P.hayCaida, F = hay ? CUADROS * tramo(u, 0, .95) : 0, pel = tramo(F, 0, 3);
  if (P.llega !== llega) { P.llega = llega; P.tele(); if (!llega) { pz.desde = t; if (n) pz.imp = .7; } } // mientras la cámara se aleja, en la tele está el cuadrado; el nombre entra después, como un canal
  e.uVe = u >= PASE[1] ? 0 : tramo(E.t, .802, .88) * (hay ? 1 : 1 - su(tramo(u, .2, .6))); e.uPase = hay ? tramo(u, ...PASE) : su(tramo(u, .45, .9)); e.uSale = hay ? e.uPase : 0; if (e.uVe <= .002) return;
  if (E.tecla && E.tecla !== pz.tecla) { pz.tecla = E.tecla; pz.imp = 1; pz.ult = t; pz.pulso = 0; }
  pz.imp *= Math.exp(-dt * 3.2); pz.pulso += dt * 3.8; pz.onda = quieto ? n ? 9 : 0 : lim(pz.onda + dt * (n ? 1.5 + pz.onda * .9 : -14), 0, 9);
  // la espera: la persona respira, el resplandor de la tele va y viene despacio y cada tanto pasa un auto por la calle. Los signos no se mueven solos: marean
  const zumba = quieto ? 0 : .06 * Math.sin(t * .8), roja = n && !llega ? 0 : 1 - su(tramo(F, 12, 40)), auto = quieto || llega || u > 0 ? 0 : tramo((t - pz.desde + 10.2) % 13, 0, 3.1); // el primero pasa a los tres segundos de llegar
  e.uLuz = [mz(mz(.9, 1.2, n ? 1 : 0) + pz.imp * .9, mz(1.5, .85, su(tramo(F, 60, 94))), pel), 1.1, roja, 0]; e.uFoto = [mz(.9, .5, pel), .22 * (1 + zumba), .10, .30]; e.uPar = quieto ? 0 : .035 * Math.sin(t * 11.3) * Math.sin(t * 4.7) + .025 * Math.sin(t * 1.7); /* la luz de un tubo nunca está del todo quieta */ e.uCar = [mz(.16, 1.12, auto), Math.sin(Math.PI * auto) ** .7, 0]; e.uRuido = quieto ? 0 : pz.imp ** 1.6;
  e.uOnda = [pz.onda, 1, pz.pulso, quieto ? 0 : lim(1.1 - pz.pulso / 6)]; e.uFase = pel; e.uTv = F < 46 ? 1 : 0; e.uHueco = su(P.alto ? tramo(F, 70, 90) : tramo(F, 84, 104)); 
  const mira = n > 1 && u < .01 && (quieto || t - pz.ult > .95); pz.g = quieto ? mira ? 1 : 0 : lim(pz.g + dt * (mira ? .85 : u > 0 ? -4 : -1.6)); const aire = quieto ? 0 : 10 - 10 * Math.cos(t * 1.37), g = GIRA[0] + (GIRA[1] - GIRA[0]) * su(pz.g) - (quieto ? 0 : .9 * (1 - Math.cos(t * 1.37)) * tramo(pz.g, .95, 1));
  if (pz.g > .14) P.giro(g); else { P.giro(aire); if (pz.g > 0 && P.hayGiro) e.uGi = [Math.round(aire), Math.round(g), pz.g / .14]; }
  P.caida(F); P.esquinas(F);
  const me = E.mano; pz.mano[0] += (me[0] / W - pz.mano[0]) * a; pz.mano[1] += (1 - me[1] / C.H - pz.mano[1]) * a; pz.mano[2] += ((quieto ? 0 : me[2]) - pz.mano[2]) * a; e.uMano = [...pz.mano, E.fuerza];
  P.encuadra(E.zoom || 1, E.pos, su(tramo(F, 24, 96))); e.uTope = u <= 0 ? (C.H - Q.M.L.barra[1]) * k : 1e5;
}
function cuadro(y, sale = 0) {
  const ahora = performance.now(), dt = Math.min(.05, (ahora - ant) / 1000), t = ahora / 1000; ant = ahora;
  if (!est.vio && y > H * 1.2) { est.vio = 1; nombres(); }
  const hs = []; for (const [e, f] of HU) { if (hs.length > 9) break; const r = e.getBoundingClientRect(); if (r.bottom > -40 && r.top < H + 40 && r.width) hs.push([r.left, r.top, r.right, r.bottom, f]); }
  if (y < sec.uno + H * .5) { sv += (y / Hf() - sv) * (Math.abs(y / Hf() - sv) < .0004 ? 1 : 1 - Math.exp(-dt * 16)); } else sv = y / Hf(); const u = Q.pinta(sv, ahora, dt), L = Q.M.L, b = $('#barra'), by = mz(L.barra[1], 10, su(tramo(u, .17, .40))); b.style.visibility = sv >= TT ? 'visible' : 'hidden'; if (sv >= TT) { b.style.transform = `translate(${L.barra[0]}px,${(by - sale).toFixed(1)}px)`; b.style.setProperty('--y', by.toFixed(1) + 'px'); b.style.setProperty('--o', su(tramo(u, .8, 1)).toFixed(2)); }
  if (u < .3 && Q.E.t > .9) hs.unshift(...RES.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, .93 * (1 - tramo(u, .17, .3)) * tramo(Q.E.t, .9, 1)]; }));
  pases(dt); C.huecos(hs);
  if (Q.E.t > .1 && !quieto && !navigator.connection?.saveData) C.pza.peliculas(); // se piden al empezar a bajar
  if (Q.E.t < .80) return;
  const s = toma(y), fl = quieto ? 0 : 1;
  // El cuerpo aparece donde la película dejó a la persona, con la misma postura. De ahí la cámara orbita hacia el perfil y sigue con el recorrido de los servicios.
  const entradaCuerpo = 1 - su(tramo(u, .96, 1.86));
  if (cel()) { s.cam[2] *= 1.65; s.mira[0] *= .55; }
  s.cam = v3(s.cam, C.pza.alto ? [3.66, 1, 5.10] : [2.218, 1, 2.654], entradaCuerpo);
  s.mira = v3(s.mira, [0, 1, 0], entradaCuerpo);
  s.giro = v3(s.giro, [0, 0, 0], entradaCuerpo);
  pieza(u, t, dt); if (u < PASE[0]) pz.de = 0; else if (!quieto) pz.de = (pz.de + dt * .22) % 4.5; const viva = su(tramo(u, PASE[0], 1.3)); pz.hora = ((HORA + (pz.de > 2.25 ? pz.de - 4.5 : pz.de) * viva) % 4.5 + 4.5) % 4.5;
  s.giro[1] += Math.max(0, sale / H) * .32; s.cam[0] += Math.sin(t * .23) * .05 * fl * (1 - entradaCuerpo); s.cam[1] += Math.sin(t * .31) * .035 * fl * (1 - entradaCuerpo);
  const calma = ahora - movio > 900 && pz.pulso > 7 && (pz.g <= 0 || pz.g >= 1) && (pz.onda <= 0 || pz.onda >= 9) && Q.E.fuerza < .01; dtC += dt; if (u <= 0 && Q.E.t >= 1 && !quieto && calma && ahora - pinto < 31) dtC = Math.min(dtC, .1); else { pinto = ahora; C.pinta({ fig: u < PASE[0] && C.pza.hayCaida ? 0 : s.fig + (cel() ? 2.35 : 1.48) * (1 - su(tramo(u, .85, 1.8))), sueltos: .85 * tramo(u, .9, 1.2), inclinacion: 2.52 * (1 - su(tramo(u, .96, 2.14))), pose: { cae: 1 }, hora: pz.hora, zoom: mz(1, 1 / C.pza.base0[3], entradaCuerpo), vel: 0, cam: s.cam, mira: s.mira, giro: s.giro, niebla: [mz(10, 1.6, tramo(u, 1, 1.5)), mz(18, 9, tramo(u, 1, 1.5))] }, quieto ? 3 : t, dtC); dtC = 0; } // si nadie toca nada, la espera va a 30 cuadros por segundo; con el mouse, al escribir y al bajar, a todos los que dé
  for (const [e, ps] of pals) { const r = e.getBoundingClientRect(); if (r.top > H * 1.1 || r.bottom < -60) { e.inicio = 0; continue; } // Si se detiene la lectura, terminar de escribir el párrafo que ya entró.
    if (r.top > H * .96) e.inicio = 0;
    else if (r.top < H * .9) e.inicio ||= ahora;
    const q = quieto ? 1 : Math.max(tramo(r.top, H * .96, H * .61), e.inicio ? tramo(ahora - e.inicio, 150, 950) : 0); ps.forEach((p, i) => { const u = i / ps.length; pon(p, '--bl', tramo(q, u * .35, u * .35 + .06) * (1 - tramo(q, .2 + u * .72, .27 + u * .72))); pon(p, '--tx', tramo(q, .2 + u * .72, .28 + u * .72)); }); }
  const qd = quieto ? 1 : tramo(y, sec.dos - H * .62, sec.dos - H * .08); if (y > sec.dos - H && y < sec.dos + H * 2) lets.forEach((l, i) => { const u = i / lets.length * .72; pon(l, '--f', tramo(qd, u, u + .12) * (1 - tramo(qd, u + .14, u + .28))); pon(l, '--n', tramo(qd, u + .12, u + .28)); });
  if (y < sec.turno - H * .4) inicioRegistro = t;
  if (y > sec.turno - H && y < sec.tiempo) {
    const paso = quieto ? 5 : Math.min(5, Math.floor((t - inicioRegistro) % 8)), noche = quieto ? 0 : Math.max(0, Math.floor((t - inicioRegistro) / 8)) % NOCHES.length;
    if (noche !== nocheAnterior) { nocheAnterior = noche; registro.forEach((l, i) => { l.firstChild.textContent = NOCHES[noche][i][0]; l.lastChild.textContent = NOCHES[noche][i][1]; }); }
    if (paso !== pasoAnterior) {
      registro.forEach((l, i) => {
        l.classList.toggle('hecho', i < paso);
        l.classList.toggle('actual', i === paso);
      });
      pasoAnterior = paso;
    }
  }
  let f = FR[0]; for (const q of FR) if (q[0] && y > sec[q[0]] - H * .35) f = q; if (f !== fase) { fase = f; enlaces.forEach((a, i) => a.classList.toggle('aca', i === (f[2] === '03/03' ? 2 : f[2] === '02/03' ? 1 : 0))); busca($('#placa span'), !f[0] ? (escrita() ? marca : 'Vermelion Studio') : f[1], 460); }
}
// La cámara sigue al mismo cuerpo hasta el umbral del pozo.
function pinta(y, sale, pozo) {
  const op = (1 - .46 * su(tramo(sale, 0, H))) * (1 - su(tramo(y, pozo - .54 * H, pozo)));
  if (!op) {
    if (viva) { viva = false; cuadro(y, sale); C.c.style.visibility = 'hidden'; }
    return;
  }
  if (!viva) { viva = true; ant = performance.now(); C.c.style.visibility = ''; sv = y / H; }
  // La silueta se aleja y se aproxima a la posición de entrada en el pozo.
  const borde = su(tramo(y, pozo - H, pozo - .1 * H));
  C.c.style.transform = borde ? 'translate(' + (-11 * borde) + '%, ' + (borde * (cel() ? 9 : 5)) + '%) scale(' + (1 - borde * .32) + ')' : '';
  C.c.style.opacity = op;
  const mezcla = sale > 0 ? 'screen' : 'normal'; if (mezcla !== C.mezcla) C.c.style.mixBlendMode = C.mezcla = mezcla; // solo hace falta cuando atrás hay algo: antes es todo negro
  cuadro(y, sale);
}
return { pinta, medir, ir, sec, C, Q, get nav() { return Q.E.nav ?? 1; }, get marca() { return marca; } };
}
