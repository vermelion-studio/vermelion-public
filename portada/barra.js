// Navbar: los textos llegan en signos y se ordenan de izquierda a derecha; la sintonía prende el ambiente.
const bar = document.querySelector('#vrm-bar'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, raiz = document.documentElement;
const SIG = '#%/\\=+*<>[]{}|&$01XVAEKR7349?!:;-_', PASO = 50, andan = new Map();
/** Escribe un texto. desde: letras que ya tenía quedan ocupando su lugar, así la barra no se mueve. */
function escribe(el, s = el.dataset.s, espera = 0) {
  cancelAnimationFrame(andan.get(el)); el.dataset.s = s; if (quieto) return void (el.textContent = s); const t0 = performance.now() + espera; let q = -1;
  const va = t => { const k = Math.max(0, t - t0), n = Math.floor(k / PASO); if (n !== q) { q = n; const f = k / 28; el.textContent = [...s].map((c, i) => c === ' ' || i < f - 5 ? c : i < f ? SIG[Math.random() * SIG.length | 0] : '\u00a0').join(''); } if (k / 28 < s.length + 6) andan.set(el, requestAnimationFrame(va)); else el.textContent = s; };
  andan.set(el, requestAnimationFrame(va));
}
const textos = [...bar.querySelectorAll('.t')]; for (const e of textos) e.dataset.s = e.textContent;
const todos = () => textos.forEach((e, i) => escribe(e, e.dataset.s, i * 90));

/* llega al terminar la carga y cada vez que la barra vuelve a aparecer */
let ve = false; const mira = () => { const v = !document.body.classList.contains('cargando') && !raiz.classList.contains('en-marca'); if (v && !ve) { todos(); } ve = v; };
const ojo = new MutationObserver(mira); for (const e of [raiz, document.body]) ojo.observe(e, { attributes: true, attributeFilter: ['class'] }); mira();

/* al pasar por un botón, su texto se vuelve a escribir (el encuadre es del cursor: mira.js) */
for (const e of document.querySelectorAll('#barra .t')) e.dataset.s = e.textContent;
for (const a of document.querySelectorAll('.vrm-centro a,.vrm-q,#barra :is(nav a,.ct)')) {
  const entra = e => { if (e.type === 'pointerenter' && e.pointerType !== 'mouse' || e.type === 'focus' && !a.matches(':focus-visible')) return; tic(); const t = a.querySelector('.t'); if (t) escribe(t, t.dataset.s); };
  a.addEventListener('pointerenter', entra); a.addEventListener('focus', entra);
}

/* la hora de Buenos Aires */
const hora = bar.querySelector('.vrm-hora'), hora2 = document.querySelector('#barra time'), F = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const marca = () => { hora.textContent = hora2.textContent = F.format(new Date()); }; marca(); setInterval(() => document.hidden || marca(), 1000);

/* [■] sonido: un cuarto con monitores prendidos, hecho acá mismo, sin bajar ningún archivo. Arranca apagado y nunca suena solo.
   Zumbido grave que respira, un poco de aire y un tic de tecla al pasar por los botones. Se calla mientras suena una publicidad. */
const son = bar.querySelector('.vrm-son'); let ac = null, sale = null, prendido = false, callado = false;
function arma() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); sale = ac.createGain(); sale.gain.value = 0; sale.connect(ac.destination);
  for (const [f, g] of [[55, .16], [110.4, .07], [164.6, .025]]) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f; v.gain.value = g; o.connect(v).connect(sale); o.start(); }
  const n = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = n.getChannelData(0); let a = 0; for (let i = 0; i < d.length; i++) { a = a * .985 + (Math.random() * 2 - 1) * .015; d[i] = a; } const u = ac.sampleRate * .2 | 0; for (let i = 0; i < u; i++) { const w = i / u; d[d.length - u + i] = d[d.length - u + i] * (1 - w) + d[i] * w; }
  const r = ac.createBufferSource(), v = ac.createGain(); r.buffer = n; r.loop = true; r.loopStart = .2; v.gain.value = 1.1; r.connect(v).connect(sale); r.start();
  const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .07; lg.gain.value = .35; l.connect(lg).connect(v.gain); l.start();
}
const nivel = () => { if (!ac) return; const v = prendido && !callado && !document.hidden ? .5 : 0; if (v) ac.resume(); sale.gain.setTargetAtTime(v, ac.currentTime, .25); };
function tic() { if (!prendido || callado || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 1500 + Math.random() * 500; g.gain.setValueAtTime(.022, t); g.gain.exponentialRampToValueAtTime(.0001, t + .022); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .03); }
son.addEventListener('click', () => { if (!ac) arma(); prendido = !prendido; son.setAttribute('aria-pressed', prendido); son.title = prendido ? 'Apagar el sonido' : 'Prender el sonido'; nivel(); tic(); });
document.addEventListener('visibilitychange', nivel);
const mirav = e => { if (e.target.tagName === 'VIDEO') { callado = [...document.querySelectorAll('video')].some(v => !v.paused && !v.muted); nivel(); } }; for (const n of ['play', 'pause', 'ended', 'volumechange']) document.addEventListener(n, mirav, true);
