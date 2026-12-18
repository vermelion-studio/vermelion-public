/* Cortina de carga. Corre apenas se lee el <div id="carga">, antes que el resto de la página.
   Lluvia de código en columnas a tres profundidades (rojas y algunas blancas, con brillo) y, al centro,
   el cubo de VERMELION: caras macizas en bermellón con su carácter grabado (· arriba, X a la izquierda, # a la derecha),
   un halo rojo como el Drop 004. Se llena de abajo hacia arriba, en ASCII, con la carga real.
   Al 100 % pierde la señal: se corre en franjas, se separa en rojo y azul, y la página aparece por las franjas. */
(() => {
  const el = document.getElementById('carga'); if (!el) return;
  const html = document.documentElement; html.classList.add('carga-on');
  const cv = el.querySelector('canvas'), x = cv.getContext('2d'), barra = el.querySelector('.c-barra b'), num = el.querySelector('.c-num'), pts = el.querySelector('.c-pts');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%#&<>[]:;!?'.split('');
  const hs = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
  const az = () => GL[(Math.random() * GL.length) | 0];
  /* caras del cubo: el rojo de las referencias (#ff3418) con una diferencia mínima de luz; el grabado, casi negro */
  const CARAS = [[1,0,0,0,0,1,0,1,0],[-1,0,0,0,0,1,0,1,0],[0,1,0,1,0,0,0,0,1],[0,-1,0,1,0,0,0,0,1],[0,0,1,1,0,0,0,1,0],[0,0,-1,1,0,0,0,1,0]].map(a => ({ n: a.slice(0,3), u: a.slice(3,6), v: a.slice(6) }));
  const CARA = ['#ff2e14', '#ff1f0a', '#d81806'], GRABA = ['·', 'X', '#'], ARISTA = 'rgb(70,12,7)';
  let W = 0, H = 0, k = 1, cfuente = '', ccw = 6, cch = 9, columnas = [];
  /* brillo: la escena entera se achica a un lienzo chico y se vuelve a pintar agrandada y sumada */
  const bc = document.createElement('canvas'), bx = bc.getContext('2d');

  const CAPAS = [ /* lejos, medio, cerca */
    { fs: 9, a: .38, vel: 8, dens: .45 },
    { fs: 14, a: .72, vel: 11, dens: .26 },
    { fs: 22, a: 1, vel: 15, dens: .06 }
  ];
  const columna = (c, arriba) => {
    const fs = c.fs * k, n = 10 + ((Math.random() * 34) | 0);
    return { c, fs, x: Math.random() * W, y: arriba ? -Math.random() * H * .6 : Math.random() * (H + n * fs), v: fs * c.vel * (.75 + Math.random() * .5),
      n, ch: Array.from({ length: n }, az), blanca: Math.random() < .2 };
  };
  const mide = () => {
    k = Math.min(devicePixelRatio || 1, 1.25);
    W = cv.width = Math.round(innerWidth * k); H = cv.height = Math.round(innerHeight * k);
    bc.width = Math.max(1, Math.round(W / 8)); bc.height = Math.max(1, Math.round(H / 8));
    const cfs = Math.round((innerWidth < 600 ? 8 : 9.5) * k);
    cfuente = `700 ${cfs}px "JetBrains Mono", ui-monospace, Consolas, monospace`; x.font = cfuente; x.textBaseline = 'top';
    ccw = x.measureText('M').width; cch = Math.ceil(cfs * 1.05);
    el.style.setProperty('--cubo-pie', (innerHeight * .46 + Math.min(innerWidth, innerHeight) * (innerWidth < 600 ? .17 : .165) * 1.75) + 'px');
    columnas = [];
    for (const c of CAPAS) { const n = Math.round(W / (c.fs * k) * c.dens * (innerWidth < 600 ? 1.3 : 1)); for (let i = 0; i < n; i++) columnas.push(columna(c)); }
  };
  mide(); addEventListener('resize', mide);
  document.fonts?.ready.then(mide);

  /* cubo: un rayo ortográfico por celda contra un cubo girado. C.tipo: 0 arriba, 1 izquierda, 2 derecha */
  const C = { tipo: 0, borde: 1 };
  let rot = null;
  const gira = t => { const ay = .78 + Math.sin(t * .55) * .34, ax = .6 + Math.sin(t * .37) * .05; rot = [Math.sin(ay), Math.cos(ay), Math.sin(ax), Math.cos(ax)]; };
  const cubo = (px, py, S, cx, cy) => {
    const X = (px - cx) / S, Y = -(py - cy) / S;
    if (X * X + Y * Y > 3.05) return false;
    const [sa, ca, sx, cx2] = rot;
    const o1 = [X, Y * cx2 + 5 * sx, -Y * sx + 5 * cx2], d1 = [0, -sx, -cx2];
    const o = [o1[0] * ca - o1[2] * sa, o1[1], o1[0] * sa + o1[2] * ca], d = [d1[0] * ca - d1[2] * sa, d1[1], d1[0] * sa + d1[2] * ca];
    let t0 = -1e9, t1 = 1e9, ej = 0;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-6) { if (Math.abs(o[i]) > 1) return false; continue; }
      let a = (-1 - o[i]) / d[i], b = (1 - o[i]) / d[i]; if (a > b) [a, b] = [b, a];
      if (a > t0) { t0 = a; ej = i; } if (b < t1) t1 = b; if (t0 > t1) return false;
    }
    const p = [o[0] + d[0] * t0, o[1] + d[1] * t0, o[2] + d[2] * t0], sg = Math.sign(p[ej]);
    const n = [0, 0, 0]; n[ej] = sg;
    const nw0 = n[0] * ca + n[2] * sa, nz0 = -n[0] * sa + n[2] * ca, nw1 = n[1] * cx2 - nz0 * sx;
    const [a1, a2] = ej === 0 ? [p[1], p[2]] : ej === 1 ? [p[0], p[2]] : [p[0], p[1]];
    C.tipo = nw1 > .45 ? 0 : nw0 < 0 ? 1 : 2;
    C.borde = Math.min(1 + a1, 1 - a1, 1 + a2, 1 - a2) / 2;
    return true;
  };

  /* preparar la página de verdad, mientras la cortina tapa: cada tarea suma a la barra cuando termina.
     1. letras: se bajan todas las que usa la página (sin saltos de tipografía después)
     2. imágenes: se bajan y se decodifican, también las portadas del portafolio que todavía no se ven
     3. la lava del hero: su shader compila y pinta el primer cuadro
     4. scroll: con todo cargado, ScrollTrigger mide la página una vez y el navegador la pinta detrás */
  let meta = .04, prog = 0, listo = false, t0 = performance.now(), sale = 0, franjas = null;
  const minimo = sessionStorage.getItem('vrm-carga') ? 400 : 1200;
  let total = 0, hechas = 0;
  const tarea = (peso, p) => { total += peso; return Promise.resolve(p).catch(() => {}).then(() => { hechas += peso; meta = Math.max(meta, .04 + .92 * hechas / total); }); };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const conTope = (p, ms) => Promise.race([p, espera(ms)]);
  const cargada = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));
  const prepara = () => {
    const letras = document.fonts ? Promise.all(['800 1em Archivo', '400 1em "Inter Tight"', '600 1em "Inter Tight"', '400 1em "JetBrains Mono"', '500 1em "JetBrains Mono"', '400 1em VT323']
      .map(f => document.fonts.load(f))) : null;
    const urls = new Set();
    for (const i of document.images) if (!el.contains(i)) { const u = i.currentSrc || i.getAttribute('src'); if (u) urls.add(new URL(u, location.href).href); }
    const hero = document.getElementById('inicio');
    if (hero) for (const e of [hero, ...hero.querySelectorAll('*')]) { const m = /url\(["']?([^"')]+)/.exec(getComputedStyle(e).backgroundImage); if (m) urls.add(m[1]); }
    const imgs = [...urls].map(u => { const im = new Image(); im.decoding = 'async'; im.src = u; return im.decode ? im.decode() : new Promise(r => { im.onload = im.onerror = r; }); });
    const lava = hero ? new Promise(r => {
      if (hero.classList.contains('gl')) return r();
      const mo = new MutationObserver(() => { if (hero.classList.contains('gl')) { mo.disconnect(); r(); } }); mo.observe(hero, { attributes: true, attributeFilter: ['class'] });
      cargada.then(() => espera(1500)).then(r); /* sin WebGL: no se espera más */
    }) : null;
    const todo = Promise.all([
      tarea(2, conTope(letras, 3000)),
      ...imgs.map(p => tarea(4 / Math.max(1, imgs.length), conTope(p, 4000))),
      tarea(1, cargada),
      tarea(2, lava)
    ]);
    tarea(1, todo.then(() => { window.ScrollTrigger?.refresh?.(); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }))
      .then(() => { listo = true; meta = 1; });
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', prepara, { once: true }) : prepara();
  setTimeout(() => { listo = true; meta = 1; }, 5000); /* tope: nunca más de 5 s */
  const calcula = () => {};

  const llueve = (g) => {
    let capa = null; /* las columnas vienen ordenadas por capa: la fuente se cambia tres veces por cuadro, no una por columna */
    for (const co of columnas) {
      if (co.c !== capa) { capa = co.c; x.font = `500 ${Math.round(capa.fs * k)}px "JetBrains Mono", ui-monospace, Consolas, monospace`; }
      const dx = g && Math.random() < g * .3 ? (Math.random() - .5) * 90 * k * g : 0, a = co.c.a;
      for (let j = 0; j < co.n; j++) {
        const y = co.y - j * co.fs * 1.02; if (y < -co.fs || y > H) continue;
        const f = 1 - j / co.n;
        if (j === 0) { x.globalAlpha = a; x.fillStyle = '#fff4f0'; }
        else { x.globalAlpha = a * Math.pow(f, 1.1) * (co.blanca ? .85 : 1); x.fillStyle = co.blanca ? (j < 4 ? '#f2f5ff' : '#c9d3ff') : (j < 3 ? '#ff7a5c' : '#ff3418'); }
        x.fillText(co.ch[j], co.x + dx, y);
      }
    }
    x.globalAlpha = 1;
  };

  /* g: interferencia 0–1. corte: franjas de la señal que ya dejan ver la página (0–1) */
  const pinta = (t, g, corte) => {
    gira(t + (g ? (Math.random() - .5) * .04 * g : 0));
    const S = Math.min(W, H) * (innerWidth < 600 ? .17 : .165), cx = W / 2, cy = H * .46, R = S * 1.75;
    const nivel = cy + R - 2 * R * Math.min(1, prog * 1.04);
    /* el frente del llenado es una línea de carga apenas ondulada */
    const ola = px => nivel + Math.sin(px / (ccw * 7) + t * 2.4) * cch * .5 + Math.sin(px / (ccw * 2.6) - t * 3.1) * cch * .22;
    const lleno = (px, py) => prog >= 1 || py > ola(px);
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    llueve(g);
    /* resplandor de toda la escena: la lluvia brilla; el cubo va después y queda rojo pleno */
    bx.clearRect(0, 0, bc.width, bc.height); bx.drawImage(cv, 0, 0, bc.width, bc.height);
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(bc, 0, 0, W, H);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';

    /* halo detrás del cubo */
    const hal = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
    hal.addColorStop(0, `rgba(255,52,24,${.16 * Math.min(1, prog * 1.3)})`); hal.addColorStop(1, 'rgba(255,52,24,0)');
    x.fillStyle = hal; x.fillRect(cx - R * 1.7, cy - R * 1.7, R * 3.4, R * 3.4);

    /* cubo: celda por celda. Lleno: celda maciza del color de su cara y su carácter grabado.
       Vacío: la arista en ASCII tenue y la lluvia que se ve a través. El frente del llenado son caracteres claros que cambian */
    /* cubo de la marca: caras macizas en vector (bordes limpios) y, encima, su retícula de caracteres
       grabados en el plano de cada cara, como el cubo de referencia. El llenado sube por debajo de la ola */
    const [sa, ca, sx, cx2] = rot;
    const P = (X, Y, Z) => { const x1 = X * ca + Z * sa, z1 = -X * sa + Z * ca; return [cx + x1 * S * .98, cy - (Y * cx2 - z1 * sx) * S * .98, Y * sx + z1 * cx2]; };
    const vis = [];
    for (const f of CARAS) {
      const nz = P(...f.n)[2] - P(0, 0, 0)[2]; if (nz <= .02) continue;
      const nx = P(...f.n)[0] - cx, ny = cy - P(...f.n)[1];
      const tipo = ny > S * .45 ? 0 : nx < 0 ? 1 : 2;
      const q = (a, b) => P(f.n[0] + f.u[0] * a + f.v[0] * b, f.n[1] + f.u[1] * a + f.v[1] * b, f.n[2] + f.u[2] * a + f.v[2] * b);
      vis.push({ f, tipo, q, esq: [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)] });
    }
    const poli = e => { x.beginPath(); x.moveTo(e[0][0], e[0][1]); for (let i = 1; i < 4; i++) x.lineTo(e[i][0], e[i][1]); x.closePath(); };
    /* aristas en ASCII tenue: el cubo ya está antes de llenarse */
    x.font = `500 ${Math.round(9 * k)}px "JetBrains Mono", ui-monospace, Consolas, monospace`; x.fillStyle = '#7d2216'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const c of vis) for (let i = 0; i < 4; i++) {
      const a = c.esq[i], b = c.esq[(i + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (8 * k));
      for (let j = 0; j <= n; j++) { const px = a[0] + (b[0] - a[0]) * j / n, py = a[1] + (b[1] - a[1]) * j / n; if (!lleno(px, py)) x.fillText(j % 3 ? '.' : '+', px, py); }
    }
    x.save();
    if (prog < 1) { /* recorte: todo lo que está por debajo de la ola */
      x.beginPath(); x.moveTo(cx - R - 20, H); for (let px = cx - R - 20; px <= cx + R + 20; px += 6 * k) x.lineTo(px, ola(px)); x.lineTo(cx + R + 20, H); x.closePath(); x.clip();
    }
    for (const c of vis) { x.fillStyle = CARA[c.tipo]; poli(c.esq); x.fill(); }
    /* retícula grabada: N×N caracteres por cara, ubicados en el plano de la cara */
    const N = 12, gf = Math.max(7, Math.round(S * 2 / N * .82));
    x.font = `700 ${gf}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
    const frente = [];
    for (const c of vis) {
      x.fillStyle = 'rgba(40,5,2,.8)';
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const [px, py] = c.q((i + .5) / N * 2 - 1, (j + .5) / N * 2 - 1);
        if (prog < 1 && py < ola(px) + gf * 1.3) { frente.push(px, py); continue; }
        x.fillText(GRABA[c.tipo], px, py);
      }
    }
    /* el frente del llenado: caracteres claros que cambian, la línea que va escribiendo el cubo */
    x.fillStyle = '#fff0ea'; for (let i = 0; i < frente.length; i += 2) x.fillText(az(), frente[i], frente[i + 1]);
    /* aristas oscuras entre caras, como en la referencia */
    x.strokeStyle = ARISTA; x.lineWidth = 1.6 * k; x.lineJoin = 'round';
    for (const c of vis) { poli(c.esq); x.stroke(); }
    x.restore();
    x.textAlign = 'left'; x.textBaseline = 'top';

    if (g) {
      /* pérdida de señal: copia corrida (sombra azul), franjas desplazadas y una línea que barre */
      x.globalAlpha = .38 * g; x.globalCompositeOperation = 'lighter';
      x.drawImage(cv, 9 * k * g, 0, W, H, 0, 0, W, H);
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      x.fillStyle = 'rgba(59,107,255,' + (.16 * g) + ')'; x.fillRect(0, (t * 900 % 1) * H, W, 2 * k);
      for (let i = 0; i < 4 + g * 12; i++) { const y = Math.random() * H, hh = (3 + Math.random() * 38) * k, d = (Math.random() - .5) * 220 * k * g; x.drawImage(cv, 0, y, W, hh, d, y, W, hh); }
      if (Math.random() < .35 * g) { x.fillStyle = '#ff3418'; x.globalAlpha = .5; x.fillRect(0, Math.random() * H, W, (1 + Math.random() * 2) * k); x.globalAlpha = 1; }
    }
    if (corte > 0) {
      /* la página entra por las franjas que se abren; las que están por abrirse se desgarran hacia el costado */
      for (const f of franjas) {
        const y = f.y * H, hh = f.h * H;
        if (f.s < corte) x.clearRect(0, y, W, hh + 1);
        else if (f.s < corte + .12) { x.drawImage(cv, 0, y, W, hh, f.d * W * .25, y, W, hh); x.fillStyle = '#ff3418'; x.fillRect(0, y, W, Math.max(1, k)); }
      }
    }
  };

  const lluvia = dt => {
    for (const co of columnas) {
      co.y += co.v * dt;
      if (Math.random() < .25) co.ch[(Math.random() * co.n) | 0] = az();
      if (Math.random() < .5) { co.ch.pop(); co.ch.unshift(az()); } /* la cabeza escribe caracteres nuevos */
      if (co.y - co.n * co.fs > H) Object.assign(co, columna(co.c, true));
    }
  };

  const termina = () => {
    try { sessionStorage.setItem('vrm-carga', '1'); } catch (e) {}
    html.classList.remove('carga-on'); window.__lenis?.start?.();
    el.remove(); dispatchEvent(new Event('vrm-cargado'));
  };
  /* franjas de alturas distintas, más finas cerca del centro; abren en orden aleatorio, primero las de los bordes */
  const armaFranjas = () => {
    franjas = []; let y = 0;
    while (y < 1) { const c = Math.abs(y - .5) * 2, h = (.008 + Math.random() * .05) * (.45 + c * .8); franjas.push({ y, h, s: Math.random() * .75 + (1 - c) * .25, d: (Math.random() - .5) * 2 }); y += h; }
  };

  let ult = 0, tick = 0;
  const lazo = now => {
    const dt = Math.min(.1, (now - (ult || now)) / 1000); ult = now;
    if (!listo) calcula();
    const tope = Math.min(1, (now - t0) / minimo); /* nunca más rápido que el mínimo: es un respiro, no un parpadeo */
    const objetivo = listo ? 1 : Math.min(meta, .96);
    prog += (Math.min(objetivo, tope) - prog) * Math.min(1, dt * (listo ? 9 : 5));
    if (listo && tope >= 1 && prog > .985) prog = 1;
    const pc = Math.round(prog * 100);
    barra.style.width = pc + '%'; num.textContent = String(pc).padStart(3, '0') + '%';
    if (pts && (tick++ % 20) === 0) pts.textContent = '.'.repeat(1 + (tick / 20 | 0) % 3);
    window.__lenis?.stop?.();
    if (prog === 1 && !sale) sale = now + 220; /* el cubo lleno se sostiene un instante */
    let g = 0, corte = 0;
    if (sale && now > sale) {
      const q = (now - sale) / 1000;
      if (!franjas) { armaFranjas(); el.classList.add('sale'); }
      g = Math.min(1, q / .2);                         /* 0–0,2 s: la señal se rompe */
      if (q > .2) { el.classList.add('abre'); corte = Math.min(1.13, (q - .2) / .45); } /* 0,2–0,7 s: la página entra por franjas */
      if (corte >= 1.13) return termina();
    }
    lluvia(dt); pinta(now / 1000, g, corte);
    requestAnimationFrame(lazo);
  };

  if (quieto) { /* sin movimiento: cubo quieto y lleno, barra y salida con fundido */
    const paso = () => { calcula(); const pc = Math.round(Math.min(meta, listo ? 1 : .96) * 100); barra.style.width = pc + '%'; num.textContent = String(pc).padStart(3, '0') + '%';
      prog = 1; pinta(2, 0, 0);
      if (listo) { el.style.transition = 'opacity .3s'; el.style.opacity = 0; setTimeout(termina, 320); } else setTimeout(paso, 150); };
    mide(); paso(); return;
  }
  requestAnimationFrame(lazo);
})();
