// Cursor: una mira cuadrada de 18 px. Sobre algo que se puede tocar se abre a 24 y dice qué pasa si hacés clic.
// En la pantalla de la marca dice qué falta hacer (lo pone marca/entrada.js en data-pide).
// La mira va pegada al puntero; la palabra llega un poco después. Solo con mouse.
import { Sena } from './marca/senas.js?v=5';
const fino = matchMedia('(hover:hover) and (pointer:fine)'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, raiz = document.documentElement;
const TOCA = 'a,button,[role=button],summary', video = e => e.querySelector('video');
/* de lo más preciso a lo más general; vacío = se abre pero no dice nada (ya lo dice el botón) */
const DICE = [
  ['.cu', () => 'play'], ['.carta,.respaldo a', () => 'ver'], ['.rueda span', () => 'ir'],
  ['.vp2', e => video(e).ended ? 'otra vez' : video(e).paused ? 'play' : 'pausa'], ['.vc,.tele', () => 'cerrar'], ['.room button', () => 'ampliar'],
  ['.vrm-son', e => e.getAttribute('aria-pressed') === 'true' ? 'silenciar' : 'escuchar'], ['.vrm-home,.otra,footer a', () => 'volver'],
  ['a[href*="wa.me"],a[href^="mailto:"]', () => 'escribir'], ['a[href*="instagram.com"]', () => 'ver'], ['.vrm-centro a,#barra a', () => 'ir'], ['#cambia,#placa', () => 'cambiar'],
];
function arranca() {
  const c = document.createElement('div'); c.id = 'mira'; c.setAttribute('aria-hidden', 'true'); c.popover = 'manual';
  c.innerHTML = '<div class="m-marco"><i></i><i></i><i></i><i></i><u></u><u></u><u></u><u></u><canvas></canvas></div><span class="m-dice"></span>'; document.body.append(c);
  const sena = new Sena(c.querySelector('canvas'), 2, 9), SENA = { 'doble enter': 'doble', 'keep scrolling': 'baja' }, SIG = '#%/\\=+*<>[]{}|&$01X?!:;-_'; let llega = 0;
  /* lo que pide la página se escribe como todo lo nuestro: llega en signos y se ordena de izquierda a derecha */
  const teclea = t => { const t0 = performance.now(); let q = -1; const va = h => { const f = (h - t0) / 34, n = f * 34 / 55 | 0; if (n !== q) { q = n; dice.textContent = [...t].map((l, i) => l === ' ' || i < f - 5 || quieto ? l : i < f ? SIG[Math.random() * SIG.length | 0] : '\u00a0').join(''); } if (f < t.length + 6) llega = requestAnimationFrame(va); }; llega = requestAnimationFrame(va); };
  const dice = c.lastChild, P = { x: 0, y: 0, tx: 0, ty: 0, hay: false }; let id = 0, antes = 0, texto = '', rev = 0, queda = 0, hasta = 0, suelta = false, sobre = null, hecha = null;
  /* va en la capa de arriba de todo; si se abre un diálogo, vuelve a ponerse encima */
  const arriba = () => { if (c.matches(':popover-open')) c.hidePopover(); c.showPopover(); }; arriba();
  for (const d of document.querySelectorAll('dialog')) new MutationObserver(() => d.open && arriba()).observe(d, { attributes: true, attributeFilter: ['open'] });
  raiz.classList.add('con-mira');

  const pon = (t, pide) => {
    if (t === texto) return; texto = t; cancelAnimationFrame(rev); cancelAnimationFrame(llega); sena.pon(pide && SENA[t] || ''); c.classList.toggle('sena', !!(pide && SENA[t])); if (!t && c.classList.contains('pide')) dice.textContent = ''; dice.classList.remove('ya'); if (!t) return;
    suelta = false; P.tx = P.x; P.ty = P.y; dice.style.transform = 'none';
    c.classList.toggle('pide', !!pide); if (pide) return teclea(t);
    dice.replaceChildren(...[...t].map((l, i) => { const a = document.createElement('span'), b = document.createElement('span'); b.textContent = l === ' ' ? '\u00a0' : l; b.style.setProperty('--d', i * 18 + 'ms'); a.append(b); return a; }));
    rev = requestAnimationFrame(() => rev = requestAnimationFrame(() => dice.classList.add('ya')));
  };
  /* deMouse: el mouse se fue de encima. La palabra queda un instante donde estaba la acción, sin seguir al cursor.
     Si lo que cambió es la página (scroll, clic, otra pantalla), se va en el acto. */
  const busca = (e, deMouse) => {
    e = e instanceof Element ? e : null; const escribe = !!e?.closest('input,textarea,select,[contenteditable=true]');
    let toca = e?.closest(TOCA), t = '', pide = false; for (const [s, f] of DICE) { const q = e?.closest(s); if (q) { t = f(q); toca = q; break; } }
    if (!toca && e?.closest('#inicio .fj')?.style.cursor === 'pointer') { toca = e; t = 'entrar'; }
    if (!t && !toca || escribe) { toca = null; t = performance.now() < hasta && e?.closest('.fj[data-pide]')?.dataset.pide || ''; pide = !!t; }
    c.classList.toggle('nada', escribe); c.classList.toggle('sobre-crema', !!e?.closest('#barra')); c.classList.toggle('sobre-rojo', !!e?.closest('.bt')); c.classList.toggle('toca', !!toca);
    if (toca !== sobre) hecha = null; if (toca) sobre = toca; if (hecha !== null && hecha === t) t = ''; const cumplida = hecha !== null;
    if (t || !deMouse || cumplida || !texto) { clearTimeout(queda); queda = 0; pon(t, pide); if (!toca) sobre = null; }
    else if (!queda) { suelta = true; queda = setTimeout(() => { queda = 0; sobre = null; pon(''); }, 700); }
  };
  const lado = () => { c.classList.toggle('abajo', P.y < 44); c.classList.toggle('derecha', P.x > innerWidth - 150); };
  const pinta = t => {
    id = 0; const dt = antes ? Math.min(t - antes, 64) : 16.7, k = quieto ? 1 : 1 - Math.pow(.9, dt / 16.7); antes = t; if (!suelta) { P.tx += (P.x - P.tx) * k; P.ty += (P.y - P.ty) * k; }
    c.style.transform = `translate3d(${P.x}px,${P.y}px,0)`; dice.style.transform = `translate3d(${P.tx - P.x}px,${P.ty - P.y}px,0)`;
    if (!suelta && Math.abs(P.x - P.tx) + Math.abs(P.y - P.ty) > .05) id = requestAnimationFrame(pinta); else antes = 0;
  };
  const revisa = () => P.hay && busca(document.elementFromPoint(P.x, P.y));
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; P.x = e.clientX; P.y = e.clientY; if (!P.hay) { P.tx = P.x; P.ty = P.y; P.hay = true; } c.classList.add('ve'); lado(); busca(e.target, true); id ||= requestAnimationFrame(pinta); }, { passive: true });
  document.addEventListener('pointerover', e => e.pointerType !== 'touch' && busca(e.target, true));
  addEventListener('pointerdown', e => e.pointerType !== 'touch' && c.classList.add('aprieta')); for (const q of ['pointerup', 'pointercancel']) addEventListener(q, () => c.classList.remove('aprieta'));
  addEventListener('click', () => { if (sobre && texto) hecha = texto; setTimeout(revisa, 60); }, true); /* ya se usó: no se repite hasta volver a entrar, salvo que ahora haga otra cosa (play, pausa) */ for (const q of ['play', 'pause', 'ended']) document.addEventListener(q, () => c.classList.contains('toca') && revisa(), true);
  /* al scrollear cambia lo que hay debajo aunque el mouse no se mueva: se mira como mucho 8 veces por segundo */
  let espera = 0; addEventListener('scroll', () => { if (queda) revisa(); espera ||= setTimeout(() => { espera = 0; revisa(); }, 120); }, { passive: true });
  let calla = 0; addEventListener('pide', () => { hasta = performance.now() + 2400; revisa(); clearTimeout(calla); calla = setTimeout(revisa, 2420); }); /* lo dice una vez y se va; si antes escriben o bajan, se va en el acto */
  const fuera = () => { clearTimeout(queda); queda = 0; sobre = hecha = null; P.hay = false; c.classList.remove('ve', 'toca', 'aprieta'); pon(''); }; raiz.addEventListener('pointerleave', fuera); addEventListener('blur', fuera);
}
if (fino.matches && 'popover' in HTMLElement.prototype) { const b = document.body, ya = () => !b.classList.contains('cargando') && (o.disconnect(), arranca(), true), o = new MutationObserver(ya); ya() || o.observe(b, { attributes: true, attributeFilter: ['class'] }); }
