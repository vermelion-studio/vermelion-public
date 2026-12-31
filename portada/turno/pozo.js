// Scroll de la escena del agujero. La escena (agujero.js) se baja recién al acercarse.
const sec = document.querySelector('.pozo'), lienzo = sec.querySelector('canvas'), fin = sec.querySelector('.contacto-fin');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, tactil = matchMedia('(pointer:coarse)').matches;
const v = new URL(import.meta.url).search;

let cierre, pedida; // la oficina se arma con el inicio ya a la vista, no durante la carga
const trae = () => pedida ||= import('./oficina.js?v=5').then(m => cierre = m.oficina(fin, lienzo, quieto));
{ const mira = () => document.body.classList.contains('cargando') ? setTimeout(mira, 250) : setTimeout(() => (window.requestIdleCallback || setTimeout)(trae, { timeout: 4000 }), 1500); mira(); }
const estado = { paso: 0 };
function recorrido(e) {
  const tl = gsap.timeline({ defaults: { ease: 'sine.inOut' }, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', invalidateOnRefresh:true,scrub: .68 } });
  // 1. pelea: se arrastra y pierde terreno
  tl.to(e, { s: 1.35, vel: 1.1, cx: -.8, cy: 2.0, cz: 6.3, tx: -1.3, ty: -.05, tz: 1.1, duration: 28 }, 0)
    .to(e, { s: .55, vel: 1.4, aire: .55, cod: .04, cx: -.5, cy: 2.6, cz: 5.0, tx: -1.2, ty: -.25, tz: .95, duration: 20 }, 28)
    .to(e, { resb: .85, duration: 10 }, 32).to(e, { resb: 0, duration: 10 }, 50)
  // 2. resbala y queda colgado del borde
    .to(e, { s: -.62, cuelga: 1, aire: 1, vel: 1.6, duration: 16 }, 48)
    .to(e, { cx: -.35, cy: 2.6, cz: 2.9, tx: -1.3, ty: -.75, tz: .85, duration: 22 }, 46)
    .to(e, { suelta: 1, s: -.74, duration: 8 }, 74)
  // 3. cae por el tubo de código; las paredes pasan hacia arriba aunque no se mueva el scroll
    .to(e, { cae: 1, ease: 'none', duration: 66 }, 84)
    .to(e, { gira: 5, ease: 'sine.out', duration: 66 }, 84)
    .to(e, { cod: 1, duration: 14 }, 82)
    .to(e, { sigue: 1, duration: 14 }, 83)
    .to(e, { vel: -3.2, duration: 14 }, 84)
    .to(e, { caudal: 1.5, duration: 14 }, 84)
  // 4. el tubo se apaga de abajo hacia arriba: queda solo en el negro, se aleja y se va
    .to(e, { ante: -9, duration: 36 }, 108)
    .to(e, { dist: 6.4, ease: 'power2.in', duration: 19 }, 120)
    // El personaje sigue animándose detrás del vidrio hasta el final.
    .to(e,{dist:2.55,duration:9},145)
    .to(estado,{paso:1, duration:64, ease:'none'},134)
  return tl
}
async function armar() {
  await trae();
  let m, anda = false, id = 0, n = 0, t0 = 0, lento = 0;
  const cuerpo = () => fetch(new URL('../../pozo/humanoide.bin' + v, import.meta.url)), opc = { tactil };
  let crear; try { const pide = cuerpo(); pide.catch(() => {}); [{ crear }] = await Promise.all([import('../../pozo/agujero.js?v=5' + v), document.fonts.load('700 58px "JetBrains Mono"')]); m = await crear(lienzo, pide, opc); } catch (er) { console.warn('agujero:', er); }
  if (!m) {
    cierre.fallback();
    if (!quieto) gsap.fromTo(fin,{autoAlpha:0},{autoAlpha:1,scrollTrigger:{trigger:sec,start:'top top',end:'+=200',scrub:true}});
    return;
  }
  window.__pozo = m; sec.classList.add('lista');
  // si el navegador pierde la placa de video, se arma de nuevo en el mismo punto
  lienzo.addEventListener('webglcontextlost', ev => { ev.preventDefault(); anda = false; cancelAnimationFrame(id); });
  lienzo.addEventListener('webglcontextrestored', async () => { try { m = window.__pozo = await crear(lienzo, cuerpo(), { ...opc, estado: m.e }); if (quieto) m.avanza(1.1); else if (sec.getBoundingClientRect().top < innerHeight && sec.getBoundingClientRect().bottom > 0) { anda = true; n = 0; id = requestAnimationFrame(lazo); } } catch (er) { console.warn('agujero:', er); } });
  let ultimo = -100, ultimoP = -1;
  const lazo = t => { if (!anda) return; id = requestAnimationFrame(lazo); const p = estado.paso;
    const mini = p > .4;
    if (mini !== lienzo.classList.contains('mini')) {
      lienzo.classList.toggle('mini',mini);
      m.medir();
    }
    if (!mini || t - ultimo > 43 || Math.abs(ultimoP-p) > .002) {
      m.cuadro(t);
      cierre.pinta(p,t);
      ultimo = t; ultimoP = p;
    }
    // si la compu no llega a 45 cuadros por segundo durante dos segundos, baja la resolución sola
    if (!n++) t0 = t; else if (n === 60) { lento = (t - t0) / 59 > 22 && document.visibilityState === 'visible' ? lento + 1 : 0; if (lento > 1) { m.bajar(); lento = 0; } n = 0; } };
  if (quieto) { cierre.fallback(); m.avanza(1.1); m.avanza(.02); addEventListener('resize', () => { m.medir(); m.avanza(0); }); return; }
  recorrido(m.e);
  new IntersectionObserver(([x]) => { if (x.isIntersecting === anda) return; anda = x.isIntersecting; if (!anda) cierre.salir(); cancelAnimationFrame(id); n = 0; if (anda) id = requestAnimationFrame(lazo); }, { rootMargin: '10% 0px' }).observe(sec);
  new ResizeObserver(() => m.medir()).observe(lienzo);
  if (!tactil) sec.addEventListener('pointermove', ev => m.puntero(ev.clientX / innerWidth * 2 - 1, ev.clientY / innerHeight * 2 - 1), { passive: true });
}
new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); armar(); } }, { rootMargin: '150% 0px' }).observe(sec);
