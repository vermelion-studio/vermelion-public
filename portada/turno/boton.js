// Los botones del cierre. Quietos son una orden de terminal. Con el cursor encima, el fondo queda rojo liso, de una,
// y lo único que se mueve es el texto: se deshace en signos desde donde entró el cursor y vuelve a formarse. Al salir, igual.
// Reglas de ../letra.js: un solo frente, ritmo parejo y lo que ya se formó queda quieto.
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), SIG = '#%/\\=+*<>[]{}|&$01XVAEKR7349?!:;-_';
const ROJO = '#ff3418', NEGRO = '#0a0504', PASO = 1 / 20, AIRE = .22;
let tecla = false; addEventListener('keydown', () => tecla = true, true); addEventListener('pointerdown', () => tecla = false, true); // con el teclado, el botón elegido también queda rojo
const vivos = new Set(); let corre = 0, antes = 0;
const vuelta = t => { const dt = Math.min(.05, (t - antes) / 1000); antes = t; for (const b of vivos) if (!b.paso(dt)) vivos.delete(b); corre = vivos.size ? requestAnimationFrame(vuelta) : 0; };
const mueve = b => { vivos.add(b); if (!corre) { antes = performance.now(); corre = requestAnimationFrame(vuelta); } };

export class Boton {
  /** cuadro: termina en el cuadrado rojo, y desde ahí se deshace el texto. fijo: un rótulo, no responde. */
  constructor(el, { cuadro = false, fijo = false } = {}) {
    Object.assign(this, { el, cuadro, s: el.textContent.trim(), n: 0, B: 0, meta: 0, ox: 0, k: -1, ve: false, barre: 9, sale: false, sig: [] }); const co = this.s.startsWith('[ '); if (co) this.s = '[' + this.s.slice(2, -2) + ']'; /* los corchetes van pegados a la palabra, con apenas aire */ this.xs = [...this.s].map((_, i) => i + (co ? i === 0 ? 0 : i === this.s.length - 1 ? AIRE * 2 : AIRE : 0)); this.n = this.s.length + (co ? AIRE * 2 : 0) + (cuadro ? 1.6 : 0);
    if (!el.hasAttribute('aria-label') && !fijo) el.setAttribute('aria-label', this.s.replace(/[[\]>↑]/g, '').trim());
    el.classList.add('bt'); this.c = document.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); el.append(this.c); this.x = this.c.getContext('2d');
    if (fijo) return;
    const entra = e => { if (e.pointerType && e.pointerType !== 'mouse') return; this.va(1, e.clientX); }, va = e => this.va(0, e.clientX);
    el.addEventListener('pointerenter', entra); el.addEventListener('pointerleave', va); el.addEventListener('focus', () => tecla && this.va(1)); el.addEventListener('blur', () => this.va(0));
  }
  mide() {
    if (!this.col || !this.el.matches(':hover')) this.col = getComputedStyle(this.el).color; /* quieto usa el color que le da la hoja de estilos: ahí se decide la jerarquía */
    const f = this.f = parseFloat(getComputedStyle(this.el).fontSize), k = this.dpr = Math.max(1, devicePixelRatio || 1); this.cw = f * .4; this.pad = Math.round(f * .55); this.w = Math.round(this.n * this.cw) + this.pad * 2; this.h = Math.round(f * 1.14);
    this.el.style.width = this.n * this.cw + 'px'; this.el.style.height = this.h + 'px'; Object.assign(this.c.style, { width: this.w + 'px', height: this.h + 'px', left: -this.pad + 'px' }); this.c.width = Math.round(this.w * k); this.c.height = Math.round(this.h * k); this.pinta();
  }
  va(m, x) { if (this.meta === m || !this.ve) return; this.meta = m; const r = this.el.getBoundingClientRect(); this.B = m; this.ox = m && this.cuadro ? this.w - this.pad - this.cw : x === undefined ? 0 : lim(x - r.left + this.pad, 0, this.w); this.barre = 0; this.sale = !m; if (quieto) { this.barre = 9; return this.pinta(); } mueve(this); }
  /** El texto se escribe solo, de izquierda a derecha. espera: segundos hasta que le toca. */
  aparece(espera = 0) { if (this.ve) return; this.ve = true; this.k = quieto ? 99 : -espera; quieto ? this.pinta() : mueve(this); if (this.el.matches(tecla ? ':focus' : ':hover') && (tecla || matchMedia('(hover:hover)').matches) && /^(A|BUTTON)$/.test(this.el.tagName)) this.va(1); }
  oculta() { if (!this.ve) return; this.ve = false; this.k = -1; this.B = this.meta = 0; this.barre = 9; vivos.delete(this); this.pinta(); }
  paso(dt) { this.k += dt; this.barre += dt; this.pinta(); return this.k < this.s.length * .03 + .3 || this.barre < .75; }
  pinta() {
    const { x, dpr: k, w, h, f, cw, pad } = this; if (!k) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.c.width, this.c.height); if (!this.ve) return;
    if (this.B) { x.fillStyle = ROJO; x.fillRect(0, 0, this.c.width, this.c.height); }
    x.setTransform(k, 0, 0, k, 0, 0); x.font = `${f}px VT323,monospace`; x.textBaseline = 'alphabetic'; const y = h / 2 + f * .29, D = Math.max(this.ox, w - this.ox);
    for (let i = 0; i < this.s.length; i++) {
      const X = pad + this.xs[i] * cw, m = X + cw / 2, e = this.k - i * .03; if (e < 0) continue; let g = this.s[i]; if (g === ' ') continue; const d = Math.abs(m - this.ox) / D, t = this.barre - (this.sale ? 1 - d : d) * .34;
      if (e < .16 || t > 0 && t < .2) { const q = Math.floor((e < .16 ? this.k : this.barre) / PASO); if (this.sig[i]?.[0] !== q) this.sig[i] = [q, SIG[Math.random() * SIG.length | 0]]; g = this.sig[i][1]; }
      x.fillStyle = this.B ? NEGRO : this.col; x.fillText(g, X, y);
    }
    if (this.cuadro && this.k > this.s.length * .03) { const l = Math.round(f * .42); x.fillStyle = ROJO; x.fillRect(Math.round(w - pad - l), Math.round((h - l) / 2 + f * .02), l, l); }
  }
}

/** Los botones que están sueltos en la página: se escriben cuando entran en pantalla. */
export function sueltos(lista) {
  const de = new Map(lista.map(e => { e.textContent = e.textContent.trim().replace(/\s*↗/, ''); return [e, new Boton(e, { cuadro: true })]; })), mide = b => b.el.offsetParent !== null && b.mide();
  const ve = new IntersectionObserver(l => { for (const { target, isIntersecting: si } of l) { const b = de.get(target); if (si) { b.mide(); b.aparece(); } else b.oculta(); } });
  document.fonts.load('20px VT323').then(() => { for (const [e, b] of de) { mide(b); ve.observe(e); } }); addEventListener('resize', () => de.forEach(mide));
}
