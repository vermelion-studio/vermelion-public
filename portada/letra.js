// Cómo aparece y cómo responde el texto: una máquina busca entre signos hasta encontrar cada letra.
// Va de izquierda a derecha, con un solo frente. Nada parpadea: lo ya encontrado queda quieto.
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, FPS = 18, SIG = [...'#%/\\=+*<>[]{}|&$01XVAEKR7349?!:;-_'], activas = new Set(), cola = []; let ultima = null; const saca = m => { const i = cola.indexOf(m); if (i >= 0) cola.splice(i, 1); return i >= 0; };
const mudar = (n, k, q) => { if (k === 'cs') { if (n.k !== k || (q + n.p) % 2 === 0) n.e.dataset.s = SIG[Math.random() * SIG.length | 0]; } if (n.k === k) return; n.k = k; n.e.className = k ? 'c ' + k : 'c'; };

export class Maquina {
  constructor(el) {
    this.el = el; this.n = []; this.dentro = null; const interno = el.querySelector('a,button');
    const texto = el.textContent.trim(), camina = p => [...p.childNodes].forEach(h => { if (h.nodeType === 1) return camina(h); if (h.nodeType !== 3 || !h.data.trim()) return; const f = document.createDocumentFragment();
      for (const parte of h.data.split(/(\s+)/)) { if (!parte.trim()) { f.append(parte); continue; } const w = document.createElement('span'); w.className = 'w'; for (const t of parte) { const e = document.createElement('i'); e.className = 'c'; e.textContent = t; w.append(e); this.n.push({ e, t, k: '', p: this.n.length }); } f.append(w); } h.replaceWith(f); });
    camina(el); el.querySelectorAll('button').forEach(b => { const s = b.nextSibling; if (s?.nodeType !== 1 || !/^[^\p{L}\p{N}]/u.test(s.textContent)) return; const j = document.createElement('span'); j.className = 'pega'; b.before(j); j.append(b, s); }); // la coma va con su palabra
    if (!interno && !el.closest('[aria-hidden=true]')) { const v = document.createElement('span'); v.setAttribute('aria-hidden', 'true'); v.append(...el.childNodes); const s = document.createElement('span'); s.className = 'sr'; s.textContent = texto; el.append(s, v); }
    this.pon(false);
  }
  /** Lo mismo, sobre letras ya partidas (títulos vivos). */
  static de(el, bs) { return Object.assign(Object.create(Maquina.prototype), { el, n: bs.map((e, p) => ({ e, t: e.textContent, k: '', p })), dentro: null }); }
  pon(ver) { this.dentro = ver; activas.delete(this); saca(this); for (const n of this.n) mudar(n, ver ? '' : 'co', 0); this.el.classList.toggle('dentro', !!ver); }
  corre(modo, dur) { this.modo = modo; this.t = 0; this.q = -1; const L = this.n.length; this.dur = dur ?? (modo === 'sale' ? .26 : Math.min(1.9, .5 + L * .016)); this.v = modo === 'golpe' ? 5 : Math.min(11, Math.max(5, L * .14)); if (quieto) return this.pon(modo !== 'sale'); activas.add(this); }
  /** Entrar es pedir turno: la máquina escribe un renglón después del otro, nunca todo junto. */
  entra() { if (this.dentro === true) return; if (quieto) return this.pon(true); this.dentro = true; activas.delete(this); this.prisa ? cola.unshift(this) : cola.push(this); }
  /** Un link enfocado con el teclado no espera turno. */
  primero(si) { this.prisa = si; if (si && saca(this)) this.arranca(); }
  arranca() { ultima = this; this.el.classList.add('dentro'); this.corre('entra'); }
  sale() { if (this.dentro === false) return; this.dentro = false; if (saca(this)) return; this.el.classList.remove('dentro'); this.corre('sale'); }
  golpe() { if (!this.dentro || quieto || activas.has(this) || cola.includes(this)) return; this.corre('golpe', Math.min(.8, .3 + this.n.length * .018)); }
  paso(dt) { this.t += dt; const q = Math.floor(this.t * FPS); if (q === this.q) return; this.q = q; const T = Math.min(1, q / FPS / this.dur), L = this.n.length;
    if (this.modo === 'sale') { const f = L * (1 - T); this.n.forEach((n, i) => { if (i >= f) mudar(n, 'co', q); else if (n.k) mudar(n, n.k === 'cs' ? '' : n.k, q); }); }
    else { const f = T * (L + this.v), antes = this.modo === 'entra' ? 'co' : ''; this.n.forEach((n, i) => { const d = f - i; mudar(n, d <= 0 ? antes : d >= this.v ? '' : 'cs', q); }); }
    if (T >= 1) { activas.delete(this); for (const n of this.n) mudar(n, this.modo === 'sale' ? 'co' : '', q); } }
}
const TURNO = .15, JUNTAS = 3; // segundos entre un renglón y el siguiente, y cuántos se escriben a la vez
export const pasoLetras = dt => { let n = 0; for (const m of activas) if (m.modo === 'entra') n++; while (cola.length && n < JUNTAS && (!ultima || !activas.has(ultima) || ultima.modo !== 'entra' || ultima.t > TURNO)) { cola.shift().arranca(); n++; } for (const m of activas) m.paso(dt); };

/** Títulos vivos: la letra que está cerca del cursor se angosta y le deja lugar. */
export class Viva {
  constructor(el) { this.el = el; const t = el.textContent; this.arma(t); this.base = 125; }
  arma(t) { this.t = t; this.el.innerHTML = `<span class="sr">${t}</span><span aria-hidden="true">${[...t].map(c => /\s/.test(c) ? c : `<b>${c}</b>`).join('')}</span>`; this.l = [...this.el.querySelectorAll('b')].map(b => ({ b, k: 0 })); this.quieta = false; }
  paso(dt, M) { const r = this.el.getBoundingClientRect(), cerca = M.f > .3 && M.y > r.top - 120 && M.y < r.bottom + 120 && r.bottom > 0 && r.top < innerHeight; if (!cerca && this.quieta && this.b0 === this.base) return; this.b0 = this.base; let mueve = false; const xs = this.l.map(l => { const q = l.b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    this.l.forEach((l, i) => { const d = Math.min(1, Math.hypot(M.x - xs[i][0], (M.y - xs[i][1]) * 1.3) / (r.height * 1.5)), m = cerca ? 1 - d * d * (3 - 2 * d) : 0; l.k += (m - l.k) * (1 - Math.exp(-dt * 8)); if (l.k < .004) l.k = 0; else mueve = true; const s = `"wght" ${Math.round(900 - l.k * 640)},"wdth" ${(this.base - l.k * (this.base - 62)).toFixed(1)}`; if (l.s !== s) l.b.style.fontVariationSettings = l.s = s; }); this.quieta = !mueve; }
}
