// El recorrido entero. Una sola función, cuadro(), mira por dónde va el scroll y le dice a cada pantalla qué dibujar.
// Las piezas grandes son las de los pins (../pins/) y usan el mismo lienzo que el inicio.
import { crear } from './senal.js?v=5';
import { Maquina, Viva, pasoLetras } from './letra.js?v=5';

import { Ventana } from './ventana.js?v=5';
import { Lienzo } from '../pins/base.js?v=5';
import { crearMarca } from './marca/marca.js?v=5';

import { Publicidades, crearVisor, viaje, vuelve } from './publicidad.js?v=5';

const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)], AQUI = new URL('.', import.meta.url).href, PINS = new URL('../pins/', import.meta.url).href;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, tactil = matchMedia('(hover:none)').matches, cel = () => innerWidth <= 760, raiz = document.documentElement;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tramo = (t, a, b) => { const k = lim((t - a) / (b - a)); return k * k * (3 - 2 * k); }, tr = (t, a, b) => lim((t - a) / (b - a)), suave = x => x * x * (3 - 2 * x), cruce = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2, mz = (a, b, k) => a + (b - a) * k;
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); /* la barra del celular no vuelve a medir todo */ gsap.ticker.lagSmoothing(0);
let lenis = null; if (!quieto) { lenis = window.__lenis = new Lenis({ lerp: .125, anchors: true }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); lenis.stop(); }
const senalLista = crear($('#senal')); senalLista.catch(() => {}); // la placa de video va armando lo suyo mientras bajan las letras
history.scrollRestoration = 'manual'; scrollTo(0, 0);
{ const s = document.createElement('script'); s.src = 'navbar.js?v=9'; document.body.append(s); }
await Promise.all(['18px VT323', '400 16px "JetBrains Mono"', '900 expanded 100px Archivo', '900 100px Archivo', '900 extra-condensed 100px Archivo', '700 40px Archivo', '650 40px Archivo', '750 semi-condensed 40px Archivo', '450 16px "Inter Tight"', '400 11px "JetBrains Mono"'].map(f => document.fonts.load(f, 'Vé'))).catch(() => {});
// primero la marca, que muestra la carga; mientras, se arma lo que sigue
let marcaLista, sigue; const armado = new Promise(r => marcaLista = r), termina = new Promise(r => sigue = r), sinGL = e => { window.__emergencia(e); lenis?.start(); throw e; };
const MARCA = crearMarca({ len: lenis, alCambiar: n => {
  document.querySelector('.contacto-fin').dataset.nombre = n === 'vermelion' ? '' : n;
  VEN.llama(n);
}, antes: () => (marcaLista(), termina) }); MARCA.catch(() => {}); await Promise.race([armado, MARCA]).catch(sinGL);
const S = await senalLista; if (!S) sinGL(new Error('sin WebGL2'));

// ——— las piezas de los pins dibujan en el mismo lienzo: miden lo mismo y al terminar dejan todo como estaba
class Comun extends Lienzo { mide() { this.w = S.W / S.D; this.h = S.H / S.D; this.d = S.D; } }
const L = new Comun($('#senal')), gl = S.gl, suelta = () => { gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST); }; suelta();
const pieza = f => { gl.bindVertexArray(L.vao); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); f(); suelta(); };

// ——— las pantallas, en orden, con cómo entra y cómo sale cada una. 'baja' es la página que baja; 'paso', un paso trabajado con las dos pantallas fijas
const SEC = { mar: ['#rebranding', '', 'baja'], sol: ['.solo', 'baja', 'baja'], sie: ['.siempre', 'baja', 'paso'], cod: ['.codigo', 'baja', 'paso'], est: ['.estudio', 'paso', 'paso'], tra: ['.portfolio', 'paso', 'baja'], poz: ['.pozo', '', 'baja'] };
const sec = Object.fromEntries(Object.entries(SEC).map(([k, [s]]) => [k, $(s)])), caja = {}; let H = innerHeight, vw = innerWidth;
const ini = k => caja[k][0], largo = k => caja[k][1] - H * (SEC[k][2] === 'paso' ? 2 : 1); // largo: cuánto scroll dura la pantalla quieta
const avance = (k, y) => (y - ini(k)) / largo(k), donde = (k, p) => ini(k) + largo(k) * p;
const PEGADAS = Object.keys(SEC).filter(k => SEC[k][1] === 'paso').map(k => ({ k, f: $('.fija', sec[k]), s: 0 })); // las que entran con un paso no suben desde abajo: ya están en su lugar

// ——— texto: cada cosa que dice la página entra y sale como la escribiría una máquina. data-en vacío: mientras su pantalla está
const vivas = $$('.viva').map(e => new Viva(e)), viva = e => vivas.find(v => v.el === e), deLetras = (el, bs) => Maquina.de(el, bs), deQuien = el => Object.keys(sec).find(k => sec[k].contains(el));
const textos = $$('[data-en]').map(el => { const [a, b] = el.dataset.en ? el.dataset.en.split(' ').map(Number) : [], m = new Maquina(el); m.pon(false); return { m, a, b, k: deQuien(el) }; });
const maquina = el => textos.find(t => t.m.el === el)?.m;
const toca = (t, y) => { if (t.a !== undefined) { const p = avance(t.k, y); return p >= (quieto ? (t.a < .5 ? 0 : .70) : t.a - .0001) && p <= t.b; } const [, entra, sale] = SEC[t.k]; return y >= ini(t.k) - (entra === 'baja' ? H * .55 : quieto ? H * .5 : 2) && y <= ini(t.k) + caja[t.k][1] - (sale === 'baja' ? H * .2 : quieto ? H * 1.5 : H * 1.96); };
const irA = (Y, d = 1.2) => lenis ? lenis.scrollTo(Y, { duration: d }) : scrollTo(0, Y), vaA = (k, p, d) => irA(donde(k, p), d);
$$('.link').forEach(e => { const m = maquina(e), k = deQuien(e); e.addEventListener('focus', () => { if (!e.matches(':focus-visible')) return; m.primero(true); vaA(k, SEC[k][1] === 'baja' ? 0 : .08, .9); }); e.addEventListener('blur', () => m.primero(false)); for (const q of ['pointerenter', 'focus']) e.addEventListener(q, () => m.golpe()); });
$$('.pa').forEach(e => e.addEventListener('pointerenter', () => maquina(e).golpe()));

// ——— una fila de palabras: el scroll elige una, y pasar por encima o tocarla elige otra hasta que el scroll siga
class Fila {
  constructor(k, ol, [a, b]) { this.k = k; this.r = [a, b]; this.b = $$('button', ol); this.mano = -1; this.p = -2; ol.addEventListener('pointerleave', v => { if (v.pointerType === 'mouse') this.mano = -1; }); this.b.forEach((e, i) => { e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') this.mano = i; }); e.addEventListener('click', () => { this.mano = i; }); e.addEventListener('focus', () => e.matches(':focus-visible') && vaA(k, mz(a, b, (i + .5) / this.b.length), .9)); }); }
  cual(p) { const n = this.b.length, t = tr(p, ...this.r) * n, i = p < this.r[0] ? -1 : Math.min(n - 1, Math.floor(t)); if (i !== this.p) { this.p = i; this.mano = -1; } const q = this.mano >= 0 ? this.mano : i, a = q === i ? lim(t - i) : 1;
    this.b.forEach((e, j) => { clase(e, 'on', j === q); if (e.getAttribute('aria-pressed') !== String(j === q)) e.setAttribute('aria-pressed', j === q); const v = j === q ? a.toFixed(2) : '0'; if (e._a !== v) e.closest('li').style.setProperty('--a', e._a = v); }); return q; }
}
const clase = (el, c, si) => { if (el['_' + c] !== si) el.classList.toggle(c, el['_' + c] = si); }, pone = (el, o) => { /* opacidad por escalones de 2 % */ const s = String(Math.round(o * 50) / 50); if (el._o !== s) { el._o = s; el.style.opacity = s; el.style.visibility = o < .01 ? 'hidden' : 'visible'; } };
const filaC = new Fila('cod', $('.codigo .pasos'), [0, 1]);

// ——— las piezas se arman de a una, cuando el inicio ya está andando
let PUB = null; const cuA = $('.a'), cuB = $('.b'), capA = $('.ca'), capB = $('.cb'), visor = crearVisor(`${AQUI}pantalla/`, lenis), abreFilm = e => visor.abre(e, e.dataset.nombre);
$('.ca').addEventListener('click', () => abreFilm(cuA)); $('.cb').addEventListener('click', () => abreFilm(cuB)); for (const [c, n] of [['.ca', 0], ['.cb', 1]]) $(c).addEventListener('pointerenter', v => { if (PUB && v.pointerType === 'mouse') PUB.mano = n; });

const plano = $('#plano'), VEN = new Ventana(plano, filaC.b.map(e => ({ nombre: e.dataset.cosa, medida: e.dataset.medida })));

const ARMA = [

  () => { PUB = new Publicidades(L, S, `${AQUI}pantalla/`, [cuA, cuB]); PUB.alTocar = i => abreFilm([cuA, cuB][i]); }];
const arma = () => { const f = ARMA.shift(); if (!f) return; pieza(f); geometria(); setTimeout(() => (window.requestIdleCallback || setTimeout)(arma, { timeout: 300 }), 60); };

// ——— proyectos
const obras = $$('.carta').map((e, i) => { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; return { e, i, v, d: e.dataset, n: e.textContent, t: S.textura(null), listo: false }; }), N = obras.length;
// cada captura se pide antes de llegar, de a una, y se decodifica fuera del hilo de la página; el video, recién al verla quieta
const pide = o => { if (o.pide) return; o.pide = 1; fetch(`${AQUI}pantalla/${o.d.k}.webp`).then(r => r.blob()).then(b => createImageBitmap(b)).then(i => { S.subir(o.t, i); i.close(); o.listo = true; }).catch(() => {}); if (!quieto) o.v.src = `${AQUI}pantalla/${o.d.k}${cel() ? '-celu' : ''}.mp4`; }; let pedidas = false; const pideTodas = () => { if (pedidas) return; pedidas = true; obras.forEach((o, i) => setTimeout(pide, i * 300, o)); };

// ——— medidas
const cua = $('.cuadro'), dice = $('.dice'), LUG = {};
/** El lugar de un elemento adentro de su pantalla fija: [x0, y0, x1, y1]. */
const lugarDe = e => { const f = e.closest('.fija').getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left - f.left, r.top - f.top, r.right - f.left, r.bottom - f.top]; };
function geometria() {
  const c = cel(), lado = vw * (c ? .041 : .022), D = S.D, alto = c ? 88 : 95; L.mide();

  LUG.pal = [vw * .5 - 4, H * .5 - 4, vw * .5 + 4, H * .5 + 4]; PUB?.mide(vw, H);
  plano.style.height = H + 'px';
  const abajo = !c && vw < 1100;
  const x0 = c ? lado : vw * .352, ancho = c ? vw - 2 * lado : abajo ? vw - x0 - lado : Math.min(vw * .525, vw - x0 - lado - 155);
  const y1 = H * (c ? .86 : abajo ? .85 : .875);
  const techo = Math.max(lugarDe($('.catalogo'))[3], lugarDe($('.pasos'))[3]);
  const hueco = c ? Math.max(90, y1 - techo - 26) : y1 - 99; LUG.lista = c ? techo : 0;
  VEN.hasta = abajo ? 0 : x0 + ancho + 12;
  VEN.mide(vw, H, { x0, y1, ancho, alto: hueco, guias: !c, celu: c });
  dice.style.width = c ? '' : (abajo ? ancho : vw - lado - VEN.hasta - 8) + 'px';
}
const medir = () => { S.medir(cel() ? 2 : 1.25); H = $('#inicio .fj').clientHeight; vw = raiz.clientWidth; geometria(); const y0 = scrollY, D = S.D; for (const k in sec) { const r = sec[k].getBoundingClientRect(); caja[k] = [r.top + y0, r.height]; } LUG.texto = $('#sistema .lee').getBoundingClientRect().bottom + y0; };
medir(); { let ant = ''; const f = $('#inicio .fj'), cambio = () => { const q = innerWidth + 'x' + f.clientHeight + '@' + devicePixelRatio; if (q !== ant) { ant = q; medir(); } }; cambio(); addEventListener('resize', cambio); } new ResizeObserver(medir).observe($('main')); document.fonts.ready.then(medir); setTimeout(arma, quieto ? 0 : 900);

// ——— cursor
const M = { x: innerWidth * .7, y: innerHeight * .3, tx: 0, ty: 0, f: 0, tf: 0 }; M.tx = M.x; M.ty = M.y;
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; M.tx = e.clientX; M.ty = e.clientY; M.tf = 1; }, { passive: true }); raiz.addEventListener('pointerleave', () => M.tf = 0);
// ——— ruedas de datos de los proyectos
const LH = 1.24, ruedas = [['.r1', o => String(o.i + 1), 2], ['.r2', o => o.d.hizo, 2], ['.r3', o => o.n, 5], ['.r4', o => o.d.es + (o.d.donde ? ', ' + o.d.donde : ''), 2]].map(([s, f, n]) => ({ e: $(s), f, n, sp: Array.from({ length: n }, () => $(s).appendChild(document.createElement('span'))) }));
const irObra = i => irA(ini('tra') + (caja.tra[1] - H) * (.17 + .80 * i / (N - 1))); ruedas[2].sp.forEach(s => s.addEventListener('click', () => irObra(((s._v % N) + N) % N))); obras.forEach(o => o.e.addEventListener('focus', () => o.e.matches(':focus-visible') && irObra(o.i)));
const nom = $('.portfolio .nombre'), vn = viva(nom), TITULO = vn.t; let act = -9, mn = null; vn.l.forEach(l => l.b.className = 'c co'); const nombra = i => { if (i === act) return; act = i; mn?.pon(false); nom.style.fontSize = ''; vn.arma(i < 0 ? TITULO : obras[i].n); { const a = nom.lastChild.getBoundingClientRect().width, m = vw * (cel() ? .90 : .956); if (a > m) nom.style.fontSize = parseFloat(getComputedStyle(nom).fontSize) * m / a + 'px'; } mn = deLetras(nom, vn.l.map(l => l.b)); mn.pon(false); mn.entra(); };
const rot = $('.rotulo'), vp = $('.vp'); let sobre = null; obras.forEach(o => { for (const q of ['pointerenter', 'focus']) o.e.addEventListener(q, () => sobre = o); for (const q of ['pointerleave', 'blur']) o.e.addEventListener(q, () => sobre === o && (sobre = null)); }); const mrot = new Maquina(rot); mrot.pon(true); let rotOn = false, rx = 0, ry = 0;
// ——— navegación de servicios

addEventListener('click', v => { const a = v.target.closest?.('a[href^="#"]:not(#barra a,[data-ir])'); if (!a || v.ctrlKey || v.metaKey) return; const h = a.getAttribute('href'), e = $(h); if (!e) return; v.preventDefault(); if (h === '#servicios') return marca.ir(marca.sec.uno + H * .16, 1.6); if (h === '#trabajos') return irA(ini('est') + H * .02, 1.6); irA(e.getBoundingClientRect().top + (lenis ? lenis.animatedScroll : scrollY)); }, true); // la página usa <base>: los # se resuelven acá

$$('[data-ir]').forEach(a => a.addEventListener('click', v => { v.preventDefault(); if (a.dataset.ir === 'cod') marca.ir(marca.sec.sistema, 1.6); else vaA(a.dataset.ir, 0, 1.6); }));
let marca = null, dormida = false;
const acceso = $('.acceso'), consulta = $('.consulta'), permiso = $('.permiso');
acceso.addEventListener('click', () => {
  acceso.hidden = true;
  permiso.textContent = 'administrator privileges granted.';
  consulta.hidden = false;
  consulta.focus({preventScroll:true});
});
const umbral = $('.pozo-fijo'); let menu = null, menuO = -1;
let zAnt = 0, comba = 0, t0 = performance.now(), tAnt = t0, apagado = false, diceI = -1, mdice = null, vel = 0, yAnt = 0; const R = [0, 0, 0, 0];
const corta = quieto ? x => +(x >= .5) : x => x, mezclaR = (A, B, t, c = [0, .16, .22, .04]) => { for (let i = 0; i < 4; i++) R[i] = mz(A[i], B[i], cruce(tr(t, c[i], c[i] + .74))); return R; };
// Cada intervención reutiliza la caja y la máquina de escritura de su sección.
const dialogos = textos.filter(t => t.m.el.dataset.luego).map(t => {
  const el = t.m.el, original = el.querySelector('.sr')?.textContent || el.textContent;
  return { t, el, frases: [original, ...el.dataset.luego.split('|')], pasos: el.dataset.paso.split(' ').map(Number), actual: 0 };
});
const foro = $('#foro');
function guion(y) {
  for (const d of dialogos) {
    const p = avance(d.t.k, y);
    let i = 0;
    while (i < d.pasos.length && p >= d.pasos[i]) i++;
    if (i === d.actual) continue;
    d.actual = i;
    d.t.m.pon(false);
    d.el.textContent = d.frases[i];
    d.t.m = new Maquina(d.el);
    // En Estudio el tramo entre frases es corto. No dejar una frase a medio leer.
    if (d.t.k === 'est' && toca(d.t, y)) d.t.m.pon(true);
  }
  const p = avance('poz', y);
  const s = p < .04 || p > .72 ? '' : p < .25 ? '1 user browsing this thread.' :
    p < .44 ? '¿Seguís ahí?' : '2 users browsing this thread.';
  if (foro.textContent !== s) foro.textContent = s;
}
/** Cuánto se abrió la ventana al llegar, de 0 a 1. Sube pegada al scroll, justo abajo del último texto que tiene encima. */
const llegada = y => { if (quieto) return +(y >= ini('cod') - H * .5); const [, b, , y1] = VEN.marco(0), tope = LUG.lista ? LUG.lista + ini('cod') : LUG.texto; return lim((y1 - (tope - y) - 26) / (y1 - b)); };
function cuadro() {
  const ah = performance.now(), dt = Math.min(.05, (ah - tAnt) / 1000); tAnt = ah; const T = quieto ? 1 : (ah - t0) / 1000, y = lenis ? lenis.animatedScroll : scrollY, vh = H, sale = y - (ini('est') - H), D = S.D, c = cel(), lado = vw * (c ? .041 : .022);
  // La misma barra acompaña los tres servicios hasta la entrada al estudio.
  marca.pinta(y, Math.max(0, sale), ini('poz')); { const saliendo = tramo(sale, 0, H * .47), nav = Math.max(marca.nav, saliendo); clase(raiz, 'en-marca', nav <= 0); const o = nav >= 1 ? 1 : Math.round(nav * 100) / 100; if (o !== menuO && (menu ||= $('#vrm-bar'))) menu.style.setProperty('--barra-hero', menuO = o); } // solo en el menú: puesto en toda la página, el navegador recalculaba todos los textos en cada cuadro
  const temprano = y < ini('cod') - H * 1.1;
  if (temprano && dormida) return;
  dormida = temprano;
  const distancia = Math.max(0, ini('poz') - y);
  umbral.style.transform = distancia > 0 && distancia < H ? 'translateY(' + (-distancia) + 'px)' : '';
  umbral.style.opacity = 1 - suave(tr(distancia, 0, H * .65));
  umbral.style.pointerEvents = distancia > 0 ? 'none' : '';
  const k = 1 - Math.exp(-dt * 9); M.x = mz(M.x, M.tx, k); M.y = mz(M.y, M.ty, k); M.f = mz(M.f, M.tf, k * .5); pasoLetras(dt); if (!tactil && !quieto) for (const v of vivas) v.paso(dt, M); const salto = Math.abs(y - yAnt) < vh * .3 ? (y - yAnt) / vh : 0; vel = mz(vel, Math.abs(y - yAnt) / Math.max(dt, .004), Math.min(1, dt * 6)); yAnt = y;
  const paso = key => corta(tr(y, ini(key) - vh, ini(key))); // el tramo en que una pantalla reemplaza a la anterior, con las dos fijas
  const arriba = key => { const a = ini(key), z = a + caja[key][1] - vh; return Math.round((y < a ? (SEC[key][1] === 'paso' ? 0 : a - y) : y > z ? z - y : 0) * D) / D; }, zona = key => ({ x: 0, y: arriba(key), w: vw, h: vh });
  for (const p of PEGADAS) { const a = ini(p.k), s = y > a - vh && y < a ? Math.round((y - a) * D) / D : 0; if (s !== p.s) { p.s = s; p.f.style.transform = s ? `translate3d(0,${s}px,0)` : ''; } }
  guion(y);
  clase(raiz, 'pozo-ya', y > ini('poz') - 60); for (const t of textos) toca(t, y) ? t.m.entra() : t.m.sale();
  if (y > ini('poz')) { if (!apagado) { PUB?.para(); S.negro(); apagado = true; cua.style.visibility = 'hidden'; clase(rot, 'on', false); obras.forEach(o => o.v.pause()); } return; } apagado = false; S.negro();
  const solo = 1 - M.f, luzX = mz(M.x, vw * (.5 + .34 * Math.sin(T * .31)), solo) * D, luzY = mz(M.y, vh * (.34 + .12 * Math.sin(T * .47)), solo) * D, mano = f => [M.x * D, M.y * D, M.f * f];
  const aCod = llegada(y), aEst = paso('est'), aTra = paso('tra'), fin = corta(tr(y, ini('poz') - vh * 1.05, ini('poz') - vh * .1));


  const wc = c ? vw * .82 : Math.min(vw * .41, (vh - 150) * .82 * 1.6), hc = wc / 1.6, cyc = vh * (c ? .47 : .565), MARGEN = 11, CARTA = [(vw - wc) / 2 - MARGEN, cyc - hc / 2 - MARGEN, (vw + wc) / 2 + MARGEN, cyc + hc / 2 + MARGEN];
  // 3 · software y apps
  sec.cod.firstElementChild.style.opacity = 1 - tr(aEst, 0, .32); if (y > ini('cod') - H * 4) VEN.pide();
  const pC = avance('cod', y), iC = Math.max(0, filaC.cual(aCod >= 1 ? Math.max(0, pC) : pC)), ultimo = filaC.b.length - 1, viaja = aCod < 1; if (aCod > 0) VEN.avanza(dt, aCod < 1 ? 0 : aEst > 0 ? ultimo : iC, salto, (M.x / vw * 2 - 1) * M.f, viaja, pC > -.04, aEst >= .06); else { VEN.t = 0; VEN.anda = false; }
  { const cuenta = pC > -.02 && aEst < .06 ? VEN.i : -1; if (cuenta !== diceI) { diceI = cuenta; mdice?.pon(false); mdice = null; if (cuenta < 0) dice.textContent = ''; else { const [a, b] = filaC.b[cuenta].dataset.dice.split('|'); dice.innerHTML = `<span>${a}</span><br><span class="g">${b || ''}</span>`; const px = parseFloat(getComputedStyle(dice).fontSize); const al = VEN.marco(cuenta), abajo = !VEN.hasta; dice.style.left = c ? '' : (abajo ? al[0] : VEN.hasta + 8) + 'px'; dice.style.top = (abajo ? al[3] + 12 : VEN.altura - px * .70) + 'px'; mdice = new Maquina(dice); mdice.dentro = true; mdice.arranca(); } } }
  const pE = aEst < 1 ? 0 : aTra > 0 ? 1 : viaje(avance('est', y)), enE = PUB && aEst > 0 && aTra < 1, elegido = () => PUB?.p[0].r && PUB.p[1].r ? mezclaR(PUB.p[0].r, PUB.p[1].r, PUB.va, [0, .06, .20, .06]) : PUB?.vidrio() ?? LUG.pal; if (PUB) { if (aCod > .5) PUB.pide(); if (enE) PUB.paso(dt, pE, aEst, aTra, aEst >= 1 && aTra < .25 && !visor.abierto, M); else PUB.para(); }
  let r = R; if (aCod <= 0) r = LUG.pal; else if (aCod < 1) { const [a, b, x1, y1] = VEN.marco(0); R[0] = a; R[1] = mz(y1, b, aCod); R[2] = mz(a, x1, aCod); R[3] = y1; } else if (aEst <= 0) r = VEN.rect; else if (aEst < 1) r = mezclaR(VEN.marco(ultimo), PUB?.vidrio() ?? LUG.pal, tr(aEst, 0, .9), [.0, .10, .20, .06]); else if (pE < .7) r = PUB?.vidrio() ?? LUG.pal; else if (aTra <= 0) r = elegido(); else if (fin <= 0) r = mezclaR([...elegido()], CARTA, aTra, [.10, .0, .0, .10]); else r = [mz(CARTA[0], lado, cruce(tr(fin, 0, .6))), mz(CARTA[1], cyc, cruce(tr(fin, 0, .6))), mz(CARTA[2], vw - lado, cruce(tr(fin, 0, .6))), mz(CARTA[3], cyc, cruce(tr(fin, 0, .6)))];
  { const op = aCod <= 0 ? 0 : aEst >= 1 && aTra <= 0 ? (pE < .7 ? 1 - tr(pE, .02, .10) : tr(pE, .84, .87)) : 1 - tr(fin, .7, 1); cua.style.visibility = op > 0 ? 'visible' : 'hidden'; if (op > 0) { cua.style.transform = `translate3d(${r[0]}px,${r[1]}px,0)`; cua.style.width = r[2] - r[0] + 'px'; cua.style.height = Math.max(1, r[3] - r[1]) + 'px'; clase(cua, 'cruces', aTra > .5); pone(cua, op); } }
  // al irse, lo de adentro se apaga en su lugar y viaja solo el contorno
  { const on = aCod > 0 && aEst < 1 && VEN.op > 0; plano.style.visibility = on ? 'visible' : 'hidden'; if (on) VEN.muestra(viaja ? [...r] : null); }

  // el estudio: el viaje hacia adentro
  if (enE) { pieza(() => PUB.dibuja()); PUB.p.forEach((p, i) => { const e = p.e, [x, y0, X, Y] = p.r, cap = i ? capB : capA, hay = p.lista; clase(e, 'on', hay); if (!hay) return; e.style.transform = `translate3d(${x}px,${y0}px,0)`; e.style.width = X - x + 'px'; e.style.height = Y - y0 + 'px'; const izq = c && i; cap.style.transform = `translate3d(${izq ? x - 12 : X + 14}px,${Y}px,0) translate(${izq ? '-100%' : '0'},-100%)`; }); } else if (PUB) { clase(cuA, 'on', false); clase(cuB, 'on', false); }

  // proyectos
  if (aEst >= 1) pideTodas();
  if (aTra > .3) { const pT = lim(avance('tra', y)), g = tr(pT, .15, .97) * (N - 1), fr = g % 1, z = quieto ? Math.round(g) : g >= N - 1 ? N - 1 : Math.floor(g) + cruce(tr(fr, .22, .78)), vz = (z - zAnt) / Math.max(dt, .008); zAnt = z; comba = mz(comba, lim(vz * .10, -.16, .16), 1 - Math.exp(-dt * 7)); if (quieto || Math.abs(comba) < .0004) comba = 0; const armada = quieto ? 1 : tr(aTra, .56, 1) * .45 + tr(pT, 0, .07) * .55;
    const kp = .62, gap = c ? 22 : 26, dist = d => Math.sign(d) * (Math.min(1, Math.abs(d)) * (hc * (.5 + kp / 2) + gap) + Math.max(0, Math.abs(d) - 1) * (hc * kp + gap)), cent = Math.round(z), bajo = c && vh < 826;
    for (let v = Math.floor(z) - 1; v <= Math.floor(z) + 2; v++) { const o = obras[((v % N) + N) % N], d = v - z, a = suave(1 - lim(Math.abs(d))), w = wc * mz(kp, 1, a), h = w / 1.6, x1 = (vw - w) / 2, yy = cyc + dist(d) - h / 2; if (yy > vh || yy + h < 0) continue;
      pide(o); if (!o.listo) continue;
      if (v === cent) { const juega = !quieto && a > .9 && armada > .6 && fin < .2; if (juega && o.v.paused && Math.abs(lenis?.velocity || 0) < 3) o.v.play().catch(() => {}); if (!juega && !o.v.paused) o.v.pause(); if (o.v.readyState > 2 && o.v.currentTime !== o.tv && !o.v.paused) { o.tv = o.v.currentTime; S.subir(o.t, o.v); } } else if (Math.abs(d) > .6 && !o.v.paused && o !== obras[((cent % N) + N) % N]) o.v.pause();
      const ex = w * .2, cer = v === cent ? 1 : 0; S.dibujar('carta', { uT: T, uImg: o.t, uZona: [x1 * D, yy * D, w * D, h * D], uComba: comba, uGris: 1 - a, uOp: bajo ? a : mz(.42, 1, a) * (c ? 1 - tr(Math.abs(d), 1, 1.35) : 1), uArma: (v === cent ? armada : tr(pT, .09, .15)) * (1 - tr(fin, 0, .6)), uMano: mano(sobre && cer ? 1 : 0) }, [(x1 - ex) * D, yy * D, (w + ex * 2) * D, h * D]);
      if (v >= 0 && v < N) { const act2 = v === cent && armada === 1; o.e.style.cssText = `width:${w}px;height:${h}px;transform:translate3d(${x1}px,${yy}px,0);pointer-events:${act2 ? 'auto' : 'none'}`; } }
    const raya = $('.raya'), fila = $('.fila'), lh = parseFloat(getComputedStyle(fila).fontSize) * LH, vis = cruce(tr(aTra, .5, 1)); raya.style.top = fila.style.top = vp.style.top = (c ? vh - 104 : cyc) + 'px'; raya.style.transform = `scaleX(${vis})`; fila.style.clipPath = `inset(-10px 0 -200px 0)`; pone(fila, tr(pT, .10, .13) * (1 - tr(fin, 0, .3)));
    for (const u of ruedas) u.sp.forEach((s, i) => { const v = Math.floor(z) + i - (u.n > 2 ? 1 : 0), o = obras[((v % N) + N) % N], d = v - z; if (s._v !== v) { s._v = v; s.textContent = u.f(o); } s.style.transform = `translate3d(0,${d * lh}px,0)`; s.style.opacity = u.n > 2 ? (d < -.99 || d > 2.5 ? 0 : .26 + .74 * (1 - lim(Math.abs(d)))) : 1 - lim(Math.abs(d)); });
    if (aTra > .70 && fin < .3) { nombra(pT < .10 ? -1 : lim(cent, 0, N - 1)); if (!mn.dentro) mn.entra(); } else if (mn?.dentro) mn.sale(); }
  else { obras.forEach(o => { if (!o.v.paused) o.v.pause(); o.e.style.pointerEvents = 'none'; }); pone($('.fila'), 0); $('.raya').style.transform = 'scaleX(0)'; if (mn?.dentro) mn.sale(); }
  const ro = !!sobre && !tactil; if (ro !== rotOn) { clase(rot, 'on', ro); if (ro) { mrot.golpe(); rx = M.tx; ry = M.ty; } rotOn = ro; } if (ro) { rx = mz(rx, M.tx, 1 - Math.exp(-dt * 14)); ry = mz(ry, M.ty, 1 - Math.exp(-dt * 14)); rot.style.transform = `translate3d(${rx + 24}px,${ry + 14}px,0)`; }
}
sigue(); marca = await MARCA.catch(sinGL); medir(); marca.medir(); lenis?.start(); let fallos = 0; gsap.ticker.add(() => { if (document.hidden || fallos > 30) return; try { cuadro(); fallos = 0; } catch (e) { if (!fallos++) window.__anota(e); if (fallos > 30) window.__emergencia(e); } }); raiz.classList.add('listo'); raiz.classList.remove('sin-gl');
window.__t = { viaje, vuelve, S, L, SEC, caja, medir, textos, cuadro, donde, avance, LUG, marca, get PUB() { return PUB; }, visor, VEN, get listas() { return !ARMA.length; } };
// Si la placa de video corta el dibujo, la página vuelve a cargar y sigue en el mismo lugar. Una vez por minuto como mucho.
{ const K = 'vrm-vuelve'; let g = null; try { g = JSON.parse(sessionStorage.getItem(K)); } catch {}
  if (g && Date.now() - g.t < 20000 && g.y > 0) setTimeout(() => { const y = g.y * raiz.scrollHeight; if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else scrollTo(0, y); }, 300);
  const cae = () => { if (g && Date.now() - g.t < 60000) return; try { sessionStorage.setItem(K, JSON.stringify({ t: Date.now(), y: scrollY / raiz.scrollHeight })); } catch { return; } location.reload(); };
  gl.canvas.addEventListener('webglcontextlost', cae); if (gl.isContextLost()) cae(); }
