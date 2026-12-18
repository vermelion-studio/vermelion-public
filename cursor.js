/* Cursor: el cubo de la cortina de carga, chico, sigue al mouse en toda la página.
   Gira solo y se inclina hacia donde se mueve. Sobre links crece apenas (como el puntero de mariasolpasini) y al hacer clic se aplasta.
   La mano del sistema no aparece nunca: cursor none en toda la página, también dentro del shadow DOM.
   Aparece cuando termina la cortina. En pantallas táctiles no se usa. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = 72; /* lado del lienzo en px CSS */
  const cv = document.createElement('canvas'), x = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `position:fixed;left:0;top:0;width:${T}px;height:${T}px;z-index:2147483001;pointer-events:none;opacity:0;transition:opacity .25s;will-change:transform`;
  const k = Math.min(Math.max(devicePixelRatio || 1, 2), 3); /* se dibuja a 2x o más: la retícula fina necesita definición */ cv.width = cv.height = Math.round(T * k);
  const CARA = ['#ff2e14', '#ff1f0a', '#d81806'], GRABA = 'rgba(40,5,2,.85)';
  const CARAS = [[1,0,0,0,0,1,0,1,0],[-1,0,0,0,0,1,0,1,0],[0,1,0,1,0,0,0,0,1],[0,-1,0,1,0,0,0,0,1],[0,0,1,1,0,0,0,1,0],[0,0,-1,1,0,0,0,1,0]].map(a => ({ n: a.slice(0,3), u: a.slice(3,6), v: a.slice(6) }));

  let mx = -200, my = -200, px = -200, py = -200, vx = 0, vy = 0, esc = 1, escM = 1, apl = 0, giro = 0, vel = .42, ult = 0, sobre = false, proyecto = false, visto = false;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    if (!visto) { px = mx; py = my; visto = true; }
    const t = e.target.closest ? e.target : null;
    sobre = !!(t && t.closest('a,button,[role="button"],label,summary,[data-demo]'));
    proyecto = !!(t && t.closest('.p-item'));
  }, { passive: true });
  /* al scrollear sin mover el mouse, lo que queda debajo del puntero cambia: se vuelve a mirar */
  let rs = 0;
  addEventListener('scroll', () => { if (rs || !visto) return; rs = requestAnimationFrame(() => { rs = 0;
    const t = document.elementFromPoint(mx, my); sobre = !!(t && t.closest('a,button,[role="button"],label,summary,[data-demo]')); proyecto = !!(t && t.closest('.p-item')); }); }, { passive: true });
  addEventListener('pointerdown', () => { apl = 1; });
  document.addEventListener('mouseleave', () => { cv.style.opacity = 0; });
  document.addEventListener('mouseenter', () => { if (activo) cv.style.opacity = 1; });

  const dibuja = t => {
    const W = cv.width, c = W / 2, S = W * .09;
    /* giro constante y lento, liminal: una vuelta cada 15 s. Sobre algo clickeable se apura a una cada 3,5 s y el cambio es gradual */
    const dt = Math.min(.05, (t - (ult || t)) / 1000); ult = t;
    vel += ((sobre ? 1.8 : .42) - vel) * Math.min(1, dt * 1.5);
    if (!quieto) giro += vel * dt;
    const cl = v => Math.max(-.45, Math.min(.45, v)), ay = .78 + giro + cl(vx * .006), ax = .6 - cl(vy * .005); /* mira hacia donde va */
    const sa = Math.sin(ay), ca = Math.cos(ay), sx = Math.sin(ax), cx2 = Math.cos(ax);
    const P = (X, Y, Z) => { const x1 = X * ca + Z * sa, z1 = -X * sa + Z * ca; return [c + x1 * S, c - (Y * cx2 - z1 * sx) * S * (1 - apl * .35), Y * sx + z1 * cx2]; };
    x.clearRect(0, 0, W, W);
    const o = P(0, 0, 0);
    for (const f of CARAS) {
      const n = P(...f.n); if (n[2] - o[2] <= .02) continue;
      const tipo = (c - n[1]) > S * .45 ? 0 : n[0] < c ? 1 : 2;
      const q = (a, b) => P(f.n[0] + f.u[0] * a + f.v[0] * b, f.n[1] + f.u[1] * a + f.v[1] * b, f.n[2] + f.u[2] * a + f.v[2] * b);
      const e = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)];
      x.beginPath(); x.moveTo(...e[0].slice(0, 2)); for (let i = 1; i < 4; i++) x.lineTo(...e[i].slice(0, 2)); x.closePath();
      x.fillStyle = CARA[tipo]; x.fill();
      /* retícula fina grabada en el plano de cada cara, como el cubo de la marca: · arriba, X a la izquierda, # a la derecha */
      x.strokeStyle = x.fillStyle = GRABA; x.lineWidth = k * .5;
      const N = 7, h = .34 / N; /* medio lado de cada signo, en unidades de la cara */
      const L = (a1, b1, a2, b2) => { const p = q(a1, b1), r2 = q(a2, b2); x.moveTo(p[0], p[1]); x.lineTo(r2[0], r2[1]); };
      x.beginPath();
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const a0 = (i + .5) / N * 2 - 1, b0 = (j + .5) / N * 2 - 1;
        if (tipo === 0) { const p = q(a0, b0); x.rect(p[0] - k * .45, p[1] - k * .45, k * .9, k * .9); }
        else if (tipo === 1) { L(a0 - h, b0 - h, a0 + h, b0 + h); L(a0 + h, b0 - h, a0 - h, b0 + h); }
        else { const m = h * .45; L(a0 - h, b0 - m, a0 + h, b0 - m); L(a0 - h, b0 + m, a0 + h, b0 + m); L(a0 - m, b0 - h, a0 - m, b0 + h); L(a0 + m, b0 - h, a0 + m, b0 + h); }
      }
      if (tipo === 0) x.fill(); else x.stroke();
      x.strokeStyle = 'rgb(70,12,7)'; x.lineWidth = Math.max(1, k * .8);
      x.beginPath(); x.moveTo(...e[0].slice(0, 2)); for (let i = 1; i < 4; i++) x.lineTo(...e[i].slice(0, 2)); x.closePath(); x.stroke();
    }
  };

  let activo = false;
  const lazo = t => {
    const nx = px + (mx - px) * .38, ny = py + (my - py) * .38;
    vx += ((nx - px) * 4 - vx) * .2; vy += ((ny - py) * 4 - vy) * .2; px = nx; py = ny;
    escM = proyecto ? 0 : sobre ? 1.15 : 1; /* en el portafolio manda la etiqueta VER: el cubo se esconde */ esc += (escM - esc) * .18; apl *= .82;
    const sube = 0;
    /* la punta de arriba del cubo queda en el puntero: el cubo cuelga debajo y no tapa lo que se señala */
    cv.style.transform = `translate3d(${px - T / 2}px,${py - T / 2 + 10 * esc + sube}px,0) scale(${esc})`;
    dibuja(t);
    requestAnimationFrame(lazo);
  };
  const arranca = () => {
    if (activo) return; activo = true;
    document.body.append(cv);
    document.documentElement.classList.add('cubo-cursor');
    const st = document.createElement('style');
    st.textContent = 'html.cubo-cursor,html.cubo-cursor *{cursor:none!important}';
    document.head.append(st);
    /* la mano no tiene que aparecer en ningún lado: también dentro de los componentes con shadow DOM (Servicios) */
    const sombras = () => document.querySelectorAll('*').forEach(e => { const r = e.shadowRoot; if (!r || r.__cubo) return; r.__cubo = 1;
      const s2 = document.createElement('style'); s2.textContent = ':host,:host *,*{cursor:none!important}'; r.append(s2); });
    sombras(); setTimeout(sombras, 1500); addEventListener('load', sombras);
    if (visto) cv.style.opacity = 1; else addEventListener('pointermove', () => { cv.style.opacity = 1; }, { once: true });
    requestAnimationFrame(lazo);
  };
  if (document.getElementById('carga')) addEventListener('vrm-cargado', arranca, { once: true });
  else if (document.body) arranca(); else addEventListener('DOMContentLoaded', arranca, { once: true });
})();
