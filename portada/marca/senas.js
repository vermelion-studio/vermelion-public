// Señas hechas con el cuadrado de la marca, celda por celda. Una misma pieza cambia de forma:
// marca: el cuadrado late · doble / uno: una o dos teclas entre esquinas que se aprietan, tac-tac · baja: el cuadrado cae y atraviesa el marco.
const F = 15, ENTER = [[7, 1], [7, 2], [7, 3], [3, 3], [7, 4], [2, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [2, 6], [3, 7]], COLOR = ['', '#ff3418', '#8d877d', '#7c1c0e'];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export class Sena {
  /** cols: 21 (dos teclas) o 9 (una sola, para el cursor, que ya trae su marco) */
  constructor(c, cel, cols = 21) {
    this.c = c; this.cols = cols; this.solo = cols === 9; const k = this.k = Math.round(cel * Math.max(1, Math.min(3, devicePixelRatio || 1))); c.width = cols * k; c.height = F * k; c.style.width = cols * cel + 'px'; c.style.height = F * cel + 'px'; this.x = c.getContext('2d');
    this.va = new Uint8Array(cols * F); this.ord = Float32Array.from(this.va, (_, i) => (i % cols) / cols * .55 + ((i * 7919) % 101) / 101 * .45); this.tipo = ''; this.id = 0; this.q = -1;
  }
  pon(tipo) { if (tipo === this.tipo) return; this.tipo = tipo; this.t0 = performance.now(); this.q = -1; if (!this.id) this.id = requestAnimationFrame(t => this.anda(t)); }
  forma(t) {
    const { cols, solo, tipo } = this, m = new Uint8Array(cols * F), pinta = (x, y, v) => { if (x >= 0 && x < cols && y >= 0 && y < F) m[y * cols + x] = v; }, X = solo ? 0 : 12;
    const cuadro = (x, y, n, v = 1) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pinta(x + i, y + j, v); };
    const marco = x => { if (!solo) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [8, 0], [7, 0], [8, 1], [0, 8], [1, 8], [0, 7], [8, 8], [7, 8], [8, 7]]) pinta(x + i, 3 + j, 2); };
    const tecla = (x, baja) => { if (baja) cuadro(x, 3, 9); else marco(x); for (const [i, j] of ENTER) pinta(x + i, 3 + j, baja ? 0 : 1); };
    const c = t % 2.1, uno = c > .7 && c < .86, dos = c > 1.02 && c < 1.18;
    if (tipo === 'marca') { if (quieto || t % 1.2 < .6) cuadro(cols - 3, 6, 3); }
    else if (tipo === 'escribe') cuadro(cols - 3, 6, 3);
    else if (tipo === 'doble') { if (solo) tecla(0, uno || dos); else { tecla(0, uno); tecla(12, dos); } }
    else if (tipo === 'uno') tecla(X, uno);
    else if (tipo === 'baja') { marco(X); const b = t % 1.5, y = quieto ? 6 : Math.round(-4 + 20 * Math.min(1, b / 1.05) ** 1.7); for (let i = 1; i < 8; i++) if ((y - i) % 2) pinta(X + 4, y - i, 3); cuadro(X + 3, y, 3); }
    return m;
  }
  anda(ahora) {
    this.id = 0; const t = (ahora - this.t0) / 1000, q = Math.floor(t * 18);
    if (q !== this.q) { this.q = q; const { x, k, cols } = this, m = this.forma(Math.max(0, t - .4)), p = quieto ? 2 : t / .4; x.clearRect(0, 0, cols * k, F * k);
      for (let i = 0; i < m.length; i++) { if (p >= 1 || this.ord[i] <= p) this.va[i] = m[i]; const v = this.va[i]; if (v) { x.fillStyle = COLOR[v]; x.fillRect(i % cols * k, (i / cols | 0) * k, k, k); } } }
    if (this.tipo && !quieto || t < .5) this.id = requestAnimationFrame(t => this.anda(t));
  }
}
