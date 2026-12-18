/* Logo vivo de VERMELION: una sola trama de celdas que pasa por todas las formas de la marca.
   Cuadrado → Bloque → Umbral → Cubo → Escalera (volumen) → Escalera (cuadrado) → Cuadrado.
   Cada celda tiene dos valores: cuánto rojo la llena (r, 0–1) y qué signo lleva grabado en negro
   (g: 0 nada, 1 ·, 2 +, 3 X, 4 #, 5 □). Entre forma y forma cada celda cambia por su cuenta,
   con una onda que sale del centro y un leve desorden: el rojo crece o se achica y los signos se funden.
   Uso: VrmLogo(canvas, { n: 41, quieto: 2400, cambio: 1500 }). Devuelve { siguiente(), parar() }. */
(() => {
  const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10); /* smootherstep */
  const hs = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

  /* cobertura de una figura vectorial (en un lienzo de 100 × 100) sobre la trama de n × n */
  const cubre = (n, dibuja) => {
    const m = 6, c = document.createElement('canvas'); c.width = c.height = n * m;
    const x = c.getContext('2d'); x.scale(n * m / 100, n * m / 100); x.fillStyle = '#fff'; dibuja(x);
    const d = x.getImageData(0, 0, n * m, n * m).data, r = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let s = 0; for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) s += d[((j * m + b) * n * m + i * m + a) * 4 + 3];
      r[j * n + i] = s / (m * m * 255);
    }
    return r;
  };

  const formas = n => {
    const N = n * n, F = [];
    const nueva = () => ({ r: new Float32Array(N), g: new Float32Array(N) });
    const cada = (f, fn) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) fn((i + .5) / n, (j + .5) / n, j * n + i, i, j); return f; };

    /* 1. cuadrado pleno */
    { const f = nueva(); f.r.fill(1); F.push(f); }

    /* 2. bloque: rojo pleno y signos que se cargan en diagonal, de · arriba a la izquierda a □ abajo a la derecha */
    { const f = nueva(); cada(f, (u, v, k, i, j) => { f.r[k] = 1; const nv = 1 + Math.min(4, Math.floor((u + v) / 2 * 5.4)); f.g[k] = nv === 1 && (i + j) % 2 ? 0 : nv; }); F.push(f); }

    /* 3. umbral: anillos que convergen; afuera ·, después + # □ X y adentro el cuadrado rojo que abre otro espacio */
    { const f = nueva(); cada(f, (u, v, k, i, j) => {
        f.r[k] = 1; const d = Math.max(Math.abs(u - .5), Math.abs(v - .5)) * 2;
        f.g[k] = d > .88 ? ((i + j) % 2 ? 0 : 1) : d > .76 ? 2 : d > .64 ? 4 : d > .52 ? 5 : d > .4 ? 3 : d > .28 ? ((i + j) % 2 ? 0 : 1) : 0;
      }); F.push(f); }

    /* 4. cubo isométrico: arriba ·, izquierda X, derecha # y □ */
    { const f = nueva(), P = [[50, 0], [93.3, 25], [93.3, 75], [50, 100], [6.7, 75], [6.7, 25], [50, 50]]; /* de borde a borde en alto, como las demás */
      const cara = (q) => x => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...P[p]) : x.moveTo(...P[p])); x.closePath(); x.fill(); };
      const arr = cubre(n, cara([0, 1, 6, 5])), izq = cubre(n, cara([5, 6, 3, 4])), der = cubre(n, cara([6, 1, 2, 3]));
      cada(f, (u, v, k, i, j) => {
        f.r[k] = arr[k] + izq[k] + der[k] >= .5 ? 1 : 0; /* celda entera o nada: sin bordes rotos */
        const m = Math.max(arr[k], izq[k], der[k]);
        f.g[k] = m < .5 ? 0 : m === arr[k] ? ((i + j) % 2 ? 0 : 1) : m === izq[k] ? 3 : ((i + j) % 3 ? 4 : 5);
      }); F.push(f); }

    /* 5. escalera, volumen */
    { const f = nueva(), p1 = new Path2D('M50 0L94 24L79 32L50 16L21 32L6 24Z M6 30L20 38V66L44 80V96L6 74Z M94 30V74L56 96V80L80 66V38Z'),
        p2 = new Path2D('M47 23V34H40V41H33V48H26V36Z M53 23L74 35V48H67V41H60V34H53Z M26 55H34V49H41V43H48V37H54V53H47V59H40V65L26 58Z M74 55V64L50 78L41 72V69H48V63H55V57H62V51H68V55Z');
      f.vec = x => { x.save(); x.translate(50, 0); x.scale(100 / 96, 100 / 96); x.translate(-50, 0); x.fill(p1); x.fill(p2); x.restore(); }; /* llevada a todo el alto */ f.r.set(cubre(n, f.vec).map(v => v >= .5 ? 1 : 0)); F.push(f); }

    /* 6. escalera, cuadrado */
    { const f = nueva(), p = new Path2D('M0 0H66V7H54V14H42V21H30V28H0Z');
      f.vec = x => { for (let a = 0; a < 4; a++) { x.save(); x.translate(50, 50); x.rotate(a * Math.PI / 2); x.translate(-50, -50); x.fill(p); x.restore(); } };
      f.r.set(cubre(n, f.vec).map(v => v >= .5 ? 1 : 0)); F.push(f); }

    return F;
  };

  /* signos en negro, dibujados con líneas: · + X # □ */
  const signo = (x, g, cx, cy, c) => {
    const h = c * .3;
    switch (g) {
      case 1: { const s = c * .2; x.rect(cx - s / 2, cy - s / 2, s, s); return; }
      case 2: x.moveTo(cx - h, cy); x.lineTo(cx + h, cy); x.moveTo(cx, cy - h); x.lineTo(cx, cy + h); return;
      case 3: x.moveTo(cx - h, cy - h); x.lineTo(cx + h, cy + h); x.moveTo(cx + h, cy - h); x.lineTo(cx - h, cy + h); return;
      case 4: { const m = h * .45; x.moveTo(cx - h, cy - m); x.lineTo(cx + h, cy - m); x.moveTo(cx - h, cy + m); x.lineTo(cx + h, cy + m);
        x.moveTo(cx - m, cy - h); x.lineTo(cx - m, cy + h); x.moveTo(cx + m, cy - h); x.lineTo(cx + m, cy + h); return; }
      case 5: x.rect(cx - h, cy - h, h * 2, h * 2); return;
    }
  };

  window.VrmLogo = (cv, op = {}) => {
    const n = op.n || 41, quieto = op.quieto || 2400, cambio = op.cambio || 1500, rojo = op.rojo || '#ff310d';
    const x = cv.getContext('2d'), F = formas(n), N = n * n;
    const sinMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* retraso de cada celda: onda desde el centro y un poco de desorden, para que no cambie todo junto */
    const ret = new Float32Array(N);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = Math.hypot((i + .5) / n - .5, (j + .5) / n - .5) / .7071; ret[j * n + i] = d * .45 + hs(i, j) * .2; }
    let de = (op.desde || 0) % F.length, a = (de + 1) % F.length, t0 = performance.now(), fase = 'quieto', vivo = true, pedido = false;

    const pinta = p => {
      const W = cv.width, c = W / n; x.clearRect(0, 0, W, W);
      const A = F[de], B = p <= 0 ? A : F[a]; /* quieta: solo la forma actual */
      /* cada celda está en la forma que se va (q = 0), en la que llega (q = 1) o en camino.
         Las escaleras son vector: donde la celda todavía es (o ya es) una escalera, se ve el dibujo nítido;
         solo las celdas en camino se vuelven trama. Así el borde nunca queda serruchado */
      const ks = new Float32Array(N), clipA = new Path2D(), clipB = new Path2D(); let hayA = false, hayB = false;
      for (let k = 0; k < N; k++) {
        const q = p <= 0 ? 0 : p >= 1 ? 1 : ss((p - ret[k]) / .35); ks[k] = q;
        const i = k % n, j = (k / n) | 0;
        if (q < .002 && A.vec) { clipA.rect(i * c - .5, j * c - .5, c + 1, c + 1); hayA = true; }
        else if (q > .998 && B.vec) { clipB.rect(i * c - .5, j * c - .5, c + 1, c + 1); hayB = true; }
      }
      const enTrama = k => !((ks[k] < .002 && A.vec) || (ks[k] > .998 && B.vec));
      /* rojo: cada celda es un cuadrado que crece o se achica con su cobertura */
      x.fillStyle = rojo; x.beginPath();
      for (let k = 0; k < N; k++) {
        if (!enTrama(k)) continue;
        const q = ks[k], r = A.r[k] + (B.r[k] - A.r[k]) * q; if (r < .02) continue;
        const i = k % n, j = (k / n) | 0, s = r >= .985 ? c + .6 : c * Math.sqrt(r) * .96;
        x.rect(i * c + (c - s) / 2, j * c + (c - s) / 2, s, s);
      }
      x.fill();
      for (const [f, cl, hay] of [[A, clipA, hayA], [B, clipB, hayB]]) if (hay) { x.save(); x.clip(cl); x.fillStyle = rojo; x.scale(W / 100, W / 100); f.vec(x); x.restore(); }
      /* signos: si la celda tiene el mismo en las dos formas queda firme; si cambia, el viejo se apaga y achica
         mientras el nuevo aparece. Se agrupan por opacidad (8 niveles) para dibujar pocas veces por cuadro */
      const trazos = Array.from({ length: 9 }, () => new Path2D()), puntos = Array.from({ length: 9 }, () => new Path2D());
      const pone = (g, k, al, esc) => {
        const b = Math.round(al * 8); if (!b) return;
        const i = k % n, j = (k / n) | 0; signo(g === 1 ? puntos[b] : trazos[b], g, i * c + c / 2, j * c + c / 2, c * esc);
      };
      for (let k = 0; k < N; k++) {
        const ga = A.g[k], gb = B.g[k]; if (!ga && !gb) continue;
        const q = ks[k], r = A.r[k] + (B.r[k] - A.r[k]) * q; if (r < .3) continue;
        if (ga === gb) { pone(ga, k, 1, 1); continue; }
        if (ga) pone(ga, k, 1 - q, .55 + (1 - q) * .45);
        if (gb) pone(gb, k, q, .55 + q * .45);
      }
      x.strokeStyle = x.fillStyle = '#000'; x.lineWidth = Math.max(.6, c * .11);
      for (let b = 1; b <= 8; b++) { x.globalAlpha = b / 8; x.stroke(trazos[b]); x.fill(puntos[b]); }
      x.globalAlpha = 1;
    };

    const lazo = now => {
      if (!vivo) return;
      const e = now - t0;
      if (fase === 'quieto') {
        if (e > quieto || pedido) { pedido = false; fase = 'cambia'; t0 = now; }
        else if (!cv.dataset.listo) { pinta(0); cv.dataset.listo = 1; } /* quieto: se pinta una sola vez la forma actual */
      }
      if (fase === 'cambia') {
        const p = Math.min(1, (now - t0) / cambio) * 1.65; /* 1,65: deja terminar a las celdas que arrancaron tarde */
        pinta(p);
        if (p >= 1.65) { de = a; a = (a + 1) % F.length; fase = 'quieto'; t0 = now; cv.dataset.listo = ''; }
      }
      requestAnimationFrame(lazo);
    };
    if (sinMov) { a = de; pinta(0); return { siguiente() {}, parar() {} }; }
    pinta(0); cv.dataset.listo = 1; requestAnimationFrame(lazo);
    return { siguiente() { if (fase === 'quieto') pedido = true; }, parar() { vivo = false; } };
  };
})();
