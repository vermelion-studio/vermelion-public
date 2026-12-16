(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, toca = matchMedia('(hover: none)').matches;
const dos = n => String(n).padStart(2, '0');

/* ---------- Mapa de calor: fondo líquido del inicio y disco térmico de la V ---------- */
const COMUN = `precision highp float;
vec3 m2(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 m2(vec2 x){return x-floor(x*(1./289.))*289.;}vec3 pm(vec3 x){return m2(((x*34.)+1.)*x);}
float sn(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=m2(i);vec3 p=pm(pm(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*sn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return f*.5+.5;}
float fs(vec2 p){float f=0.,a=.5;for(int i=0;i<3;i++){f+=a*sn(p);p=p*1.9+vec2(1.7,9.2);a*=.5;}return f*.57+.5;}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 pal(float h){h=clamp(h,0.,1.);vec3 c=mix(vec3(.02,.016,.016),vec3(.16,.02,.05),smoothstep(0.,.12,h));
c=mix(c,vec3(.62,.03,.22),smoothstep(.10,.26,h));c=mix(c,vec3(.93,.10,.10),smoothstep(.24,.42,h));
c=mix(c,vec3(1.,.40,.06),smoothstep(.42,.60,h));c=mix(c,vec3(1.,.74,.16),smoothstep(.60,.74,h));
c=mix(c,vec3(.30,1.,.22),smoothstep(.76,.88,h));return mix(c,vec3(.86,1.,.86),smoothstep(.90,1.,h));}
`;
const FONDO = `uniform vec2 R,P;uniform float T,M;uniform vec4 I;uniform vec3 K;uniform sampler2D F;uniform vec4 C[32];uniform float NE;
vec3 tx(vec2 u){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec3(0.);return texture2D(F,u).rgb;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 u=(px-I.xy)/I.zw;
float le=1.-smoothstep(0.,.06,max(max(.43-u.x,u.x-.975),max(.35-u.y,u.y-.55)));
float dir=u.y<.45?-1.:1.;float fu=(1.-le)*(.55+.45*smoothstep(0.,.45,abs(u.y-.45)));
vec2 q=vec2(u.x*5.5,u.y*1.7-T*.16*dir);float n1=fs(q),n2=fs(q*1.8+vec2(3.1,7.7));
vec2 d=vec2(n1-.5,(n2-.5)*.7)*.05*fu;
vec2 s=gl_FragCoord.xy/R;float a=R.x/R.y;float corte=0.;vec2 cd=vec2(0.),td=vec2(0.);
for(int i=0;i<31;i++){if(float(i)>=NE)break;vec4 k0=C[i],k1=C[i+1];float k=min(k0.z,k1.z);if(k<=0.)continue;vec2 pa=(s-k0.xy)*vec2(a,1.),ba=(k1.xy-k0.xy)*vec2(a,1.);float hh=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);vec2 dv=pa-ba*hh;float r2=dot(dv,dv);float g=exp(-r2/.0032)*k;cd+=dv/(sqrt(r2)+.006)*g;td+=ba/max(length(ba),1e-4)*exp(-r2/.0034)*k;corte=max(corte,exp(-r2/.00004)*k);}
float pro=1.-le*.85;d-=(vec2(cd.x,-cd.y)*.0065+vec2(td.x,-td.y)*.011)*pro;
float foco=smoothstep(1.25+.05*sin(T*.5),.25,length((s-P)*vec2(a*.62,1.)));
float bl=smoothstep(.55,0.,foco)*.0055;vec3 c=tx(u+d);
if(bl>.0003){vec3 acc=c;for(int i=0;i<12;i++){float fi=float(i);float an=fi*2.39996;float rr=sqrt((fi+.5)/12.)*bl;acc+=tx(u+d+vec2(cos(an),sin(an))*rr*vec2(1.,1.5));}c=acc/13.;}
vec3 gr=pow(vec3(c.r,c.g*.86,c.b*.85),vec3(1.12))*.95;c=mix(gr,c,le);
c*=1.+(n2-.5)*.35*fu;
if(M>.5)c*=smoothstep(1.,.78,u.y);
c*=mix(.8,1.,foco);
vec2 e=min(s,1.-s);c*=smoothstep(0.,.16,e.x*(M>.5?2.:1.))*.45+.55;c*=smoothstep(0.,.22,e.y)*.5+.5;
float keep=smoothstep(.35,1.15,distance(vec2(s.x*a,s.y),vec2(K.x*a,K.y))/K.z);c*=mix(.3,1.,keep);
vec2 g=floor(gl_FragCoord.xy/1.5);float lu=dot(c,vec3(.3,.59,.11));
c+=step(.9984,hs(g))*(.45+.4*sin(T*1.7+hs(g+3.)*40.))*(1.-smoothstep(0.,.25,lu))*.7;
c+=(hs(gl_FragCoord.xy+fract(T*.37)*91.)-.5)*.05;gl_FragColor=vec4(c,1.);}`;
const DISCO = `uniform vec2 R;uniform float T;uniform sampler2D F;
void main(){vec2 uv=gl_FragCoord.xy/R;vec4 c=texture2D(F,uv);if(c.a<.004){gl_FragColor=vec4(0.);return;}
float m=smoothstep(.10,.32,c.r-max(c.g,c.b));float d=length(uv-vec2(.5,.495))/.39;float t=T*.05;
vec2 w=vec2(fs(uv*1.1+vec2(t,0.)),fs(uv*1.1+vec2(3.1,-t)));float n=fs(uv*1.3+1.4*w+vec2(0.,t*1.6));
float h=(.12+.6*smoothstep(.2,1.,d)+.6*(n-.5))*(.5+.7*c.r);
gl_FragColor=vec4(mix(c.rgb,pal(h),m)*c.a,c.a);}`;
function gl(canvas, frag, alpha) {
  const g = canvas.getContext('webgl', { alpha, antialias: false, premultipliedAlpha: true }); if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw g.getShaderInfoLog(o); return o; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); g.attachShader(pr, sh(g.FRAGMENT_SHADER, COMUN + frag)); g.linkProgram(pr); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  return { g, u: n => g.getUniformLocation(pr, n), dibuja() { g.viewport(0, 0, canvas.width, canvas.height); g.drawArrays(g.TRIANGLES, 0, 3); } };
}
const inicio = $('#inicio'), calor = $('#calor'), vi = $('#v');
let F = null, D = null, listo = false; try { F = gl(calor, FONDO, false); } catch (e) { console.warn(e); F = null; }
const arte = new Image(); arte.src = 'piezas/hero-vermelion.webp?v=41';
let px = .7, py = .62, mx = .7, my = .62, mov = false;
const lienzo = async () => {
  const cv = document.createElement('canvas'); cv.width = 1536; cv.height = 1024; cv.getContext('2d').drawImage(arte, 0, 0);
  return cv;
};
if (F) arte.decode().then(lienzo).then(cv => { const g = F.g; g.bindTexture(g.TEXTURE_2D, g.createTexture()); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach(k => g.texParameteri(g.TEXTURE_2D, k, g.LINEAR)); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(k => g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE)); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, cv); listo = true; inicio.classList.add('gl'); medir(); }).catch(() => {});
const estela = [], CU = new Float32Array(128);
addEventListener('pointermove', e => { const r = inicio.getBoundingClientRect(); const x = e.clientX / r.width, y = 1 - (e.clientY - r.top) / r.height; if (!toca) { mx = x; my = y; }
  cx = x; cy = y; if (fx < -1) { fx = x; fy = y; } }, { passive: true });
let cx = -9, cy = -9, fx = -9, fy = -9;
const medir = () => {
  if (!F || !listo) return; const k = Math.min(devicePixelRatio || 1, 1.5) * .75, r = inicio.getBoundingClientRect(), tx = $('.texto').getBoundingClientRect();
  const W = calor.width = Math.round(r.width * k), H = calor.height = Math.round(r.height * k);
  mov = innerWidth <= 600 || (innerWidth <= 900 && innerHeight > innerWidth);
  let iw, ih, ix, iy;
  if (mov) { iw = W * 1.8; ih = iw / 1.5; ix = (W - iw) * .95; iy = 0; py = my = 1 - ih * .45 / H; px = mx = .55; }
  else { const s = Math.max(W / 1536, H / 1024) * .9; iw = 1536 * s; ih = 1024 * s; ix = W - iw + W * .012; iy = (H - ih) * .62; px = mx = (ix + iw * .7) / W; py = my = 1 - (iy + ih * .45) / H; }
  const g = F.g; g.uniform2f(F.u('R'), W, H); g.uniform1f(F.u('M'), mov ? 1 : 0); g.uniform4f(F.u('I'), ix, iy, iw, ih);
  g.uniform3f(F.u('K'), (tx.left + tx.width / 2 - r.left) / r.width, 1 - (tx.top + tx.height / 2 - r.top) / r.height, Math.max(tx.width, tx.height) * (mov ? .62 : .55) / r.height);
  cuadro(performance.now());
};
const cuadro = now => {
  if (!F || !listo) return; const T = now / 1000;
  if (toca || mov) { mx = .55 + Math.sin(T / 2.6) * .2; }
  px += (mx - px) * .05; py += (my - py) * .05;
  if (fx > -1 && cy > -.1 && cy < 1.1) { fx += (cx - fx) * .07; fy += (cy - fy) * .07; const u = estela[estela.length - 1], dd = u ? Math.hypot((fx - u.x) * calor.width / calor.height, fy - u.y) : 1;
    if (dd > .005) { estela.push({ x: fx, y: fy, t: now, v: Math.min(1, dd / .018) }); if (estela.length > 32) estela.shift(); } }
  CU.fill(0); estela.forEach((p, i) => { const a = (now - p.t) / 1100, e = Math.max(0, 1 - a), sube = Math.min(1, (now - p.t) / 260); CU[i * 4] = p.x; CU[i * 4 + 1] = p.y; CU[i * 4 + 2] = e * e * (3 - 2 * e) * sube * (.5 + .5 * p.v); });
  F.g.uniform1f(F.u('NE'), Math.max(0, estela.length - 1)); F.g.uniform4fv(F.u('C'), CU); F.g.uniform1f(F.u('T'), quieto ? 12 : T); F.g.uniform2f(F.u('P'), px, py); F.dibuja();
};
let enVista = true, corre = false;
/* tapado del todo por la pantalla siguiente: no se dibuja (ahorra GPU) y retoma solo al volver */
const bucle = now => { if (!enVista || quieto) { corre = false; return; } if (inicio.style.visibility !== 'hidden') cuadro(now); requestAnimationFrame(bucle); };
const arranca = () => { if (!corre && enVista && !quieto) { corre = true; requestAnimationFrame(bucle); } };
new IntersectionObserver(e => { enVista = e[0].isIntersecting; arranca(); }).observe(inicio);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(medir, 120); });
document.fonts?.ready.then(medir); arranca();

/* ---------- Piezas 3D: giran apenas con el mouse (o con el scroll en el celular) ---------- */
function pieza(canvas, pre, N, base, pinta) {
  const x = pinta ? null : canvas.getContext('2d'), f = []; let pos = base, meta = base, ult = -1, ve = false, anda = false;
  pinta = pinta || (img => { x.clearRect(0, 0, canvas.width, canvas.height); x.drawImage(img, 0, 0, canvas.width, canvas.height); canvas.previousElementSibling.style.visibility = 'hidden'; });
  const cargar = () => { if (f.length || quieto) return; for (let i = 0; i < N; i++) { const g = new Image(); g.decoding = 'async'; g.src = `piezas/${pre}-${dos(i)}.webp`; f.push(g); } };
  const paso = () => {
    pos += (meta - pos) * .07; const i = Math.round(pos);
    if (i !== ult && f[i]?.complete && f[i].naturalWidth) { pinta(f[i]); ult = i; }
    if (ve && Math.abs(meta - pos) > .02) requestAnimationFrame(paso); else anda = false;
  };
  new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve) cargar(); }, { rootMargin: '30%' }).observe(canvas);
  return v => { if (quieto || !ve) return; meta = Math.max(0, Math.min(N - 1, v * (N - 1))); if (!anda) { anda = true; requestAnimationFrame(paso); } };
}
const gv = v => vi && vi.style.setProperty('--g', v.toFixed(3)), gt = pieza($('#tc'), 't', 25, 12);
if (!toca) addEventListener('pointermove', e => { const u = e.clientX / innerWidth; gv(1 - u); gt(u); }, { passive: true });

/* ---------- Avance 01 a 03 y giro por scroll en el celular ---------- */
const barra = $('.marcha b'), con = $('#contacto'); let pide = false;
const alMover = () => {
  pide = false; const tope = document.documentElement.scrollHeight - innerHeight, p = tope > 0 ? scrollY / tope : 0;
  barra.style.transform = `scaleX(${.333 + .667 * p})`;
  if (toca) { gv(.38 + scrollY / innerHeight * .6); const r = con.getBoundingClientRect(); gt(1 - (r.top + r.height / 2) / innerHeight); }
};
addEventListener('scroll', () => { if (!pide) { pide = true; requestAnimationFrame(alMover); } }, { passive: true }); alMover();

/* ---------- Trabajos: al pasar por arriba se enciende y se reproduce ---------- */
$$('.panel').forEach(o => {
  { const cc = $('canvas', o); cc.width = 640; cc.height = 400; }
  const N = +o.dataset.p, PASO = o.dataset.alto ? +o.dataset.alto * .625 / (N - 1) : 0, c = $('canvas', o), x = c.getContext('2d'), av = $('.avance', o); let f = null, viva = false, t = 0, ult = 0, pedido = 0;
  const cargar = () => { if (f) return; f = []; for (let i = 0; i < N; i++) { const g = new Image(); g.decoding = 'async'; g.src = `pantalla/${o.dataset.k}-p-${dos(i)}.webp`; f.push(g); } };
  const paso = now => {
    if (!viva) return; const dt = Math.min(.05, (now - ult) / 1000 || 0); ult = now;
    const q = t * (N - 1), i = Math.floor(q), k2 = Math.min(N - 1, i + 1), m = q - i; if (f[i].complete && f[i].naturalWidth) { const sc = c.height / 600, d = PASO * m; if (PASO && d > .3 && k2 > i && f[k2].complete && f[k2].naturalWidth) { x.drawImage(f[i], 0, d, 960, 600 - d, 0, 0, c.width, c.height - d * sc); x.drawImage(f[k2], 0, 600 - d, 960, d, 0, c.height - d * sc, c.width, d * sc); } else x.drawImage(f[i], 0, 0, c.width, c.height); av.style.transform = `scaleX(${t})`; t += dt / 9; if (t >= 1) t = 0; }
    pedido = requestAnimationFrame(paso);
  };
  const prende = () => { if (viva) return; cargar(); viva = true; ult = 0; x.drawImage(f[0].complete && f[0].naturalWidth ? f[0] : $('img', o), 0, 0, c.width, c.height); o.classList.add('viva'); if (!quieto) pedido = requestAnimationFrame(paso); };
  const apaga = () => { viva = false; cancelAnimationFrame(pedido); o.classList.remove('viva'); t = 0; av.style.transform = ''; };
  if (toca) new IntersectionObserver(e => e[0].intersectionRatio > .85 ? prende() : apaga(), { threshold: [0, .85, 1], rootMargin: '-10% 0px -10% 0px' }).observe($('.vidrio', o));
  else { o.addEventListener('pointerenter', prende); o.addEventListener('pointerleave', () => { if (!o.classList.contains('act')) apaga(); }); }
  o.addEventListener('prender', prende); o.addEventListener('apagar', apaga);
  o.addEventListener('focus', () => { if (o.matches(':focus-visible')) prende(); }); o.addEventListener('blur', apaga);
});
// El origen de la visita (?ref=ig1, utm_content o utm_source) va en el mensaje de WhatsApp: así se sabe qué aviso o publicación funcionó. Sin cookies.
const par = new URLSearchParams(location.search);
const origen = (par.get('ref') || par.get('utm_content') || par.get('utm_source') || 'web').replace(/[^\w-]/g, '').slice(0, 40) || 'web';
$$('[data-demo]').forEach(a => { a.href = 'https://wa.me/5491154704701?text=' + encodeURIComponent(`Hola, quiero mi demo (ref: ${origen})`); });
/* ---------- Logo: se inclina siguiendo al mouse (o se mece sola en el celular) ---------- */
{
  const pz = $('.pieza'); let mx = 0, my = 0, tx = 0, ty = 0;
  const pon = () => { mx += (tx - mx) * .08; my += (ty - my) * .08; pz.style.setProperty('--mx', mx.toFixed(4)); pz.style.setProperty('--my', my.toFixed(4)); };
  if (pz && !quieto) {
    if (!toca) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    const lazo = t => { if (toca) { tx = Math.sin(t / 2600) * .7; ty = Math.sin(t / 3700) * .45; } pon(); requestAnimationFrame(lazo); };
    requestAnimationFrame(lazo);
  }
}

/* ---------- Servicios: la lava del hero cae, muta a verde consola y desemboca detrás de las placas ---------- */
{
  const sv = $('.servicios');
  if (sv) {
    const hs = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    const lut = P => { const o = new Uint8ClampedArray(256 * 3); for (let k = 0; k < 256; k++) { const h = k / 255 * (P.length - 1), i = Math.min(P.length - 2, Math.floor(h)), f = h - i; for (let c = 0; c < 3; c++) o[k * 3 + c] = P[i][c] + (P[i + 1][c] - P[i][c]) * f; } return o; };
    const ROJO = lut([[1,0,1],[40,3,10],[120,8,26],[200,24,22],[240,90,26],[252,175,70],[255,236,190]]);
    const VERDE = lut([[0,2,1],[2,18,6],[4,55,18],[12,120,40],[40,210,86],[150,255,170],[228,255,234]]);
    const rgb = (L, h) => { const k = (Math.max(0, Math.min(1, h)) * 255 | 0) * 3; return `rgb(${L[k]},${L[k + 1]},${L[k + 2]})`; };
    const g = (h, a = 1) => { const k = (Math.max(0, Math.min(1, h)) * 255 | 0) * 3; return `rgba(${VERDE[k]},${VERDE[k + 1]},${VERDE[k + 2]},${a})`; };

    new IntersectionObserver(e => { if (e[0].isIntersecting) sv.classList.add('ve'); }).observe(sv);

    /* pantallas de las placas, en fósforo verde */
    const escena = (cv, dib) => {
      const x = cv.getContext('2d'); let w = 0, h = 0, ve = false, corre = false;
      const mide = () => { const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5); w = cv.width = Math.max(1, Math.round(r.width * k)); h = cv.height = Math.max(1, Math.round(r.height * k)); if (quieto) dib(x, w, h, 4); };
      const lazo = t => { if (!ve || quieto) { corre = false; return; } dib(x, w, h, t / 1000); requestAnimationFrame(lazo); };
      new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve && !corre && !quieto) { corre = true; requestAnimationFrame(lazo); } }, { rootMargin: '10%' }).observe(cv);
      addEventListener('resize', mide); mide(); document.fonts?.ready.then(mide);
    };
    /* pantallas de las ventanitas: matriz de puntos verdes en ondas, una figura distinta por servicio */
    const matriz = campo => (x, w, h, t) => {
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      const p = Math.max(4, Math.round(w / 64)), d = Math.max(2, Math.round(p * .5));
      for (let yy = 0; yy < h; yy += p) for (let xx = 0; xx < w; xx += p) {
        const o = campo(xx / w, yy / h, t, w / h);
        if (o > .4) { x.fillStyle = o > .82 ? '#b8ffc8' : o > .62 ? '#39ff6a' : '#127a32'; x.fillRect(xx, yy, d, d); }
      }
    };
    const pant = {
      liquido: matriz((u, v, t, a) => .5 + .5 * Math.sin(u * a * 7 + t * .9 + Math.sin(v * 5 + t * .6) * 2.4)),
      grilla: matriz((u, v, t, a) => { const m = Math.max(Math.abs(u - .5) * a, Math.abs(v - .5)); return .5 + .5 * Math.sin(m * 26 - t * 2.2); }),
      flujo: matriz((u, v, t, a) => .5 + .5 * Math.sin((u * a + v) * 8 - t * 1.4 + Math.sin(u * 4 + t * .5) * 1.6)),
      onda: matriz((u, v, t) => { const y = .55 + .22 * Math.sin(u * 5 + t * .8) + .08 * Math.sin(u * 13 - t * 1.3); return 1 - Math.abs(v - y) * (3.2 + u * 3); }),
      onda2: matriz((u, v, t) => { const y = .6 + .2 * Math.sin(u * 4.2 - t * .7 + 1.5) + .1 * Math.sin(u * 11 + t); return 1 - Math.abs(v - y) * (2.6 + (1 - u) * 3); })
    };
    /* pantallas del panel: cada escena es un campo de intensidad que se escribe con caracteres violetas */
    const VIO = ['#3a1670', '#6326c4', '#8f55ff', '#b892ff', '#ddccff', '#fbf7ff'], RAMPA2 = ' .:-=+*#%@', COD = '01<>{}[]/=+*$#ABCDEF'.split('');
    const codigo = campo => {
      let cols = 0, rows = 0, cw = 0, ch = 0, ultW = 0, extra = null;
      return (x, w, h, t) => {
        if (w + 'x' + h !== ultW) { ultW = w + 'x' + h; const f = Math.max(7, Math.round(h / 46)); x.font = '500 ' + f + 'px "JetBrains Mono", ui-monospace, Consolas, monospace';
          cw = x.measureText('M').width; ch = f * 1.02; cols = Math.ceil(w / cw); rows = Math.ceil(h / ch); extra = campo.prepara ? campo.prepara(cols, rows, x, f) : null; }
        x.fillStyle = '#07020d'; x.fillRect(0, 0, w, h); x.textBaseline = 'top';
        const filas = VIO.map(() => []);
        for (let v = 0; v < rows; v++) {
          const capa = VIO.map(() => Array(cols).fill(' ')); let alguna = false;
          for (let u = 0; u < cols; u++) {
            const o = campo(u / cols, v / rows, t, w / h, u, v, extra); if (o < .07) continue;
            const b = Math.min(5, Math.floor(o * 6)), mix = hs(u * 7.1 + v * 3.3 + Math.floor(t * 3 + hs(u + v * 9) * 5));
            capa[b][u] = o > .3 && o < .7 && mix < .18 ? COD[Math.floor(mix * 57) % COD.length] : RAMPA2[Math.min(9, 1 + Math.floor(o * 9))]; alguna = true;
          }
          if (alguna) capa.forEach((s, i) => filas[i].push([v, s.join('')]));
        }
        filas.forEach((f, i) => { x.fillStyle = VIO[i]; if (i === 5) { x.shadowColor = '#b48cff'; x.shadowBlur = ch * .6; } f.forEach(([v, s]) => x.fillText(s, 0, v * ch)); x.shadowBlur = 0; });
        if (campo.encima) campo.encima(x, w, h, t, ch);
      };
    };
    /* 01: MARCA con borde encendido, chorreando hacia abajo */
    const marca = (u, v, t, a, U, V, M) => {
      const k = V * M.c + U; if (M.m[k]) return M.borde[k] ? 1 : .64;
      const yb = M.fondo[U]; if (yb < 0 || V <= yb) return 0;
      const L = M.r * (.14 + .34 * (.55 + .45 * hs(U * 1.7 + 3)) * (.7 + .3 * Math.sin(t * .8 + U * .17))), d = (V - yb) / L;
      return d < 1 ? .12 + Math.pow(1 - d, .8) * .74 + (Math.sin(V * .7 - t * 5 + U * 1.3) > .9 ? .14 : 0) : 0;
    };
    marca.prepara = (c, r) => { const o = document.createElement('canvas'); o.width = c; o.height = r; const g = o.getContext('2d');
      g.font = '900 ' + (r * .5) + 'px "Inter Tight", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      const s = c * .88 / g.measureText('MARCA').width; g.setTransform(s, 0, 0, 1, c / 2, r * .5); g.fillStyle = '#fff'; g.fillText('MARCA', 0, 0);
      const d = g.getImageData(0, 0, c, r).data, m = new Uint8Array(c * r), borde = new Uint8Array(c * r), fondo = new Int16Array(c).fill(-1);
      for (let i = 0; i < c * r; i++) m[i] = d[i * 4 + 3] > 110;
      for (let v = 0; v < r; v++) for (let u = 0; u < c; u++) { const i = v * c + u; if (!m[i]) continue; fondo[u] = v;
        borde[i] = !(u > 0 && m[i - 1] && u < c - 1 && m[i + 1] && v > 0 && m[i - c] && v < r - 1 && m[i + c]); }
      return { m, borde, fondo, c, r }; };
    /* 02: túnel de grilla que avanza, con el estado del despliegue */
    const tunel = (u, v, t, a) => {
      const px = (u - .5) * 2, py = (v - .46) * 2, m = Math.max(Math.abs(px), Math.abs(py)), z0 = (t * .32) % 1; let o = 0;
      for (let i = 0; i < 12; i++) { const z = (i + 1 - z0) / 12, s = .07 / Math.max(.02, z), al = Math.max(0, Math.min(1, 1.3 - z));
        if (s < 1.4 && Math.abs(m - s) < .03 + s * .018) o = Math.max(o, .25 + .75 * al * al); }
      if (m > .1) { const an = Math.atan2(py, px * a), q = Math.PI / 8, dd = Math.abs(((an % q) + q) % q - q / 2); if (dd > q / 2 - .035 / (m + .1)) o = Math.max(o, .32); }
      return m < .08 ? 0 : o;
    };
    tunel.encima = (x, w, h, t, ch) => { x.textAlign = 'right'; x.fillStyle = '#e9dcff'; x.shadowColor = '#9b5cff'; x.shadowBlur = ch * .5;
      ['BUILD OK', 'API  ▲', 'DB   ●', 'DEPLOY ' + ('▸'.repeat(1 + Math.floor(t * 2) % 3))].forEach((s, i) => x.fillText(s, w - ch * 1.2, ch * (4.2 + i * 1.3)));
      x.shadowBlur = 0; x.textAlign = 'left'; };
    /* 03: franjas que fluyen en bucle, una más clara que recorre */
    const ondas = (u, v, t, a) => {
      const fase = v * 9 - (Math.sin(u * 5.2 + t * 1.1) * 1.2 + Math.sin(u * 2.1 - t * .6) * .9 + u * 1.5), n = Math.floor(fase), f = fase - n;
      if (v < .08 + .06 * Math.sin(u * 3 + t)) return 0;
      const clara = ((n % 6) + 6) % 6 === 2;
      return clara ? (f < .55 ? 1 : .3) : n % 2 ? .22 + .5 * f : .5 + .4 * (1 - f);
    };
    Object.assign(pant, { marca: codigo(marca), tunel: codigo(tunel), ondas: codigo(ondas) });
    $$('.s-pantalla canvas[data-fx]', sv).forEach(c => escena(c, pant[c.dataset.fx]));
  }
}

/* ---------- WebGL: lluvia de código dibujada por la placa de video.
   Atlas de glifos propio, brillo alrededor de las cabezas, dos capas de profundidad y tubo CRT.
   Si el navegador no tiene WebGL2, siguen los dibujos en canvas 2D de más abajo. ---------- */
const VG = window.VG = {};
{
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const COMUN = `#version 300 es
precision highp float;
uniform sampler2D A; out vec4 o;
float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h21(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float glifo(float id, vec2 f){ vec2 a = vec2(mod(id, 8.), floor(id / 8.)); return texture(A, (a + vec2(.18 + f.x * .64, .08 + f.y * .84)) / 8.).a; }
`;
  /* atlas: 64 caracteres de teclado inglés en una grilla de 8×8 */
  const atlas = () => {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'), G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%#&<>[]:;!?@^~|{}()_.,';
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '500 50px "JetBrains Mono", ui-monospace, Consolas, monospace';
    for (let i = 0; i < 64; i++) x.fillText(G[i], (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34);
    return c;
  };
  VG.gl = (cv, fs) => {
    const g = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!g) return null;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(o)); return null; } return o; };
    const v = sh(g.VERTEX_SHADER, VS), f = sh(g.FRAGMENT_SHADER, COMUN + fs); if (!v || !f) return null;
    const p = g.createProgram(); g.attachShader(p, v); g.attachShader(p, f); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const l = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    const tex = (img, unit, nombre) => { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, g.createTexture());
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.uniform1i(g.getUniformLocation(p, nombre), unit); };
    tex(atlas(), 0, 'A');
    const U = {}; const u = n => U[n] ?? (U[n] = g.getUniformLocation(p, n));
    return { g, u, tex, dib: () => { g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); } };
  };

  /* --- Lluvia --- */
  const FS_LLUVIA = `
uniform vec2 R; uniform float T, CS, K, I; uniform vec4 H;
float gota(float c, float r, float rows, float s){
  float sp = 5. + h11(c * 1.31 + s) * 11.;
  float L = 12. + h11(c * 7.13 + s) * 30.;
  float per = rows + L + h11(c * 3.77 + s) * rows * .8;
  float cab = mod(T * sp + h11(c + s * 1.9) * per, per);
  float d = cab - r;
  if (d < 0. || d > L) return 0.;
  return d < 1. ? 2. : pow(1. - d / L, 1.35);
}
float b2(vec2 cl, float rows, float s){ return max(max(gota(cl.x, cl.y, rows, s), gota(cl.x, cl.y, rows, s + 17.)), gota(cl.x, cl.y, rows, s + 41.)); }
vec3 capa(vec2 px, float cs, float s, float dim, float vel){
  float cw = cs * .64; vec2 q = vec2(px.x / cw, px.y / cs + T * vel); vec2 cl = floor(q), f = fract(q);
  float rows = R.y / cs, b = b2(cl, rows, s);
  vec3 col = vec3(0.);
  if (b > 0.) {
    float id = floor(h21(cl + s + floor(T * (b > 1.5 ? 16. : .6 + h21(cl * 1.7) * 2.2)) * .37) * 64.);
    float gl = glifo(id, f);
    vec3 c = b > 1.5 ? vec3(.94, 1., .95) : mix(vec3(.05, .46, .18), vec3(.45, 1., .62), b * b);
    col = c * gl * (b > 1.5 ? 1.2 : min(1., .22 + b * 1.25));
  }
  float gw = 0.;
  for (int dx = -1; dx <= 1; dx++) for (int dy = -2; dy <= 2; dy++) {
    vec2 n = cl + vec2(float(dx), float(dy));
    if (b2(n, rows, s) > 1.5) { vec2 d = (q - n - .5) * vec2(.64, 1.); gw += exp(-dot(d, d) * 1.6); }
  }
  col += vec3(.22, 1., .42) * gw * .3;
  return col * dim;
}
void main(){
  vec2 uv = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / R, cc = uv - .5;
  uv += cc * dot(cc, cc) * .035;               /* curvatura leve del tubo */
  vec2 px = uv * R;
  vec3 c = capa(px, CS * .6, 31., .42, .9) + capa(px, CS, 7., 1.05, 0.);   /* atrás chica y tenue, adelante nítida */
  vec2 d = max(max(H.xy - px, px - H.zw), 0.);
  c *= .4 + .6 * min(1., length(d) / (90. * K));  /* detrás del título baja, sin borde */
  c *= .86 + .14 * sin(px.y * 3.14159 / (1.5 * K)); /* líneas del CRT */
  c *= smoothstep(1.25, .35, length(cc * vec2(1., 1.5)));
  float a = clamp(max(c.g, max(c.r, c.b)), 0., 1.);
  o = vec4(min(c, vec3(a)), a);
}`;
  const cv = document.querySelector('.b-lluvia'), sec = document.querySelector('.b-fijo') || document.querySelector('.banner-vrm');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = cv && VG.gl(cv, FS_LLUVIA);
  if (G) {
    VG.lluvia = true;
    let k = 1, ve = false, corre = false;
    const mide = () => {
      const r = cv.getBoundingClientRect(); k = Math.min(devicePixelRatio || 1, 1.75);
      cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
      const t = (sec.querySelector('.b-titulo') || sec.querySelector('.ascii-vrm')).getBoundingClientRect();
      G.g.uniform2f(G.u('R'), cv.width, cv.height); G.g.uniform1f(G.u('K'), k);
      G.g.uniform1f(G.u('CS'), (r.width < 600 ? 11 : 13) * k);
      G.g.uniform4f(G.u('H'), (t.left - r.left) * k, (t.top - r.top) * k, (t.right - r.left) * k, (t.bottom - r.top) * k);
    };
    const tit = sec.querySelector('.b-titulo');
    const cuadro = t => { G.g.uniform1f(G.u('T'), t / 1000 + 40); G.dib(); };
    const lazo = t => { if (!ve) { corre = false; return; } cuadro(t); requestAnimationFrame(lazo); };
    mide(); cuadro(8000);
    if (!quieto) new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve && !corre) { corre = true; requestAnimationFrame(lazo); } }, { rootMargin: '10%' }).observe(cv);
    addEventListener('resize', () => { mide(); cuadro(performance.now()); });
    document.fonts?.ready.then(() => { mide(); cuadro(performance.now()); });
  }

}

/* ---------- Tarjetas de servicios: imagen de cada servicio animada por la placa de video.
   REBRANDING: los chorros siguen cayendo. SOFTWARE: tubo CRT y el cubo late. AUTOMATIZACION: el halo respira y la figura flota.
   Al pasar el mouse se intensifica. Sin WebGL queda la imagen quieta. ---------- */
{
  const FS = {
    rebranding: `
      float baja = smoothstep(.50, .95, uv.y);
      float n = fs(vec2(uv.x * 14., uv.y * 3. - T * .55)) - .5;
      float n2 = fs(vec2(uv.x * 30. + 4., uv.y * 6. - T * .9)) - .5;
      vec2 q = uv + vec2(n2 * .004, -(n * .05 + n2 * .02) * baja * (1. + H * 1.4));
      q.x += sin(uv.y * 40. - T * 3.) * .0025 * baja * H;
      vec3 c = tx(q);
      c += vec3(.9, .25, .15) * pow(max(0., n), 3.) * baja * .6;`,
    software: `
      vec2 d = uv - vec2(.5, .44); float r = length(d * vec2(1.5, 1.));
      float late = .5 + .5 * sin(T * 1.6);
      vec2 q = uv - d * smoothstep(.32, 0., r) * (.018 + .02 * H) * late;
      q.x += (hs(vec2(floor(uv.y * 90.), floor(T * 9.))) - .5) * .006 * step(.93, hs(vec2(floor(T * 4.), 3.)));
      float ab = .0025 + .003 * H;
      vec3 c = vec3(tx(q + vec2(ab, 0.)).r, tx(q).g, tx(q - vec2(ab, 0.)).b);
      c *= .9 + .1 * sin(uv.y * R.y * 1.6 + T * 6.);
      c += vec3(.5, .75, 1.) * smoothstep(.22, 0., r) * late * (.08 + .1 * H);`,
    automatizacion: `
      vec2 cen = vec2(.56, .36); vec2 d = uv - cen; float r = length(d * vec2(1.5, 1.));
      float resp = .5 + .5 * sin(T * 1.1);
      vec2 q = uv + vec2(0., sin(T * .7) * .006) + (P - .5) * .012;
      float anillo = smoothstep(.36, .30, r) * smoothstep(.16, .28, r);
      q += d * anillo * sin(r * 70. - T * 3.) * .0025;
      vec3 c = tx(q);
      float lu = dot(c, vec3(.3, .59, .11));
      c *= 1. + anillo * (.18 + .2 * H) * resp * smoothstep(.15, .6, lu);
      c += vec3(1., .35, .08) * anillo * resp * .05;`
  };
  const PIE = `
      c += (hs(gl_FragCoord.xy + fract(T * .37) * 91.) - .5) * .045;
      gl_FragColor = vec4(c, 1.);
    }`;
  const CAB = `uniform vec2 R, P; uniform float T, H; uniform sampler2D F;
    vec3 tx(vec2 u){ return texture2D(F, clamp(u, .001, .999)).rgb; }
    void main(){ vec2 uv = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / R;
      /* recorte tipo object-fit: cover de una imagen 3:2 */
      float ar = R.x / R.y; vec2 s = ar > 1.5 ? vec2(1., 1.5 / ar) : vec2(ar / 1.5, 1.); uv = (uv - .5) * s + .5;`;
  $$('.s-img').forEach(box => {
    const cv = $('canvas', box), img = $('img', box), n = box.dataset.img;
    if (quieto || !FS[n]) return;
    let G = null; try { G = gl(cv, CAB + FS[n] + PIE, false); } catch (e) { console.warn(e); }
    if (!G) return;
    const g = G.g; let ve = false, corre = false, h = 0, hm = 0, px = .5, py = .5, lista = false;
    const tex = g.createTexture();
    const carga = () => { g.bindTexture(g.TEXTURE_2D, tex); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img);
      [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(p => g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE));
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      lista = true; mide(); box.classList.add('gl'); };
    const mide = () => { const r = box.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.max(2, Math.round(r.width * k)); cv.height = Math.max(2, Math.round(r.height * k)); g.uniform2f(G.u('R'), cv.width, cv.height); };
    const cuadro = t => { h += (hm - h) * .08; g.uniform1f(G.u('T'), t / 1000); g.uniform1f(G.u('H'), h); g.uniform2f(G.u('P'), px, py); G.dibuja(); };
    const lazo = t => { if (!ve) { corre = false; return; } if (lista) cuadro(t); requestAnimationFrame(lazo); };
    img.loading = 'eager';
    if (img.complete && img.naturalWidth) carga(); else img.addEventListener('load', carga, { once: true });
    new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve && !corre) { corre = true; requestAnimationFrame(lazo); } }, { rootMargin: '15%' }).observe(box);
    const card = box.closest('.s-card') || box;
        card.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; });
    addEventListener('resize', () => lista && mide());
  });
}

/* ---------- Servicios: menú de videocasetera. Mouse, clic o flechas cambian de canal ---------- */
{
  const v = $('.vcr');
  if (v) {
    const bot = $$('.vcr-menu button', v), det = $$('.vcr-det', v), pan = $$('.vcr-monitor .s-pantalla', v), ch = $('.vcr-osd.der', v), bar = $('.vcr-barra b', v);
    let act = 0;
    const pon = i => {
      if (i === act && pan[i] && !pan[i].hidden) return; act = i;
      bot.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      det.forEach((d, k) => d.hidden = k !== i);
      pan.forEach((p, k) => p.hidden = k !== i);
      ch.textContent = 'CH 0' + (i + 1); bar.style.width = 'calc(' + (35 + i * 30) + '% - 4px)';
      dispatchEvent(new Event('resize'));
    };
    pan.forEach((p, k) => p.hidden = k !== 0);
    bot.forEach((b, k) => { b.tabIndex = k ? -1 : 0; b.addEventListener('click', () => pon(k)); if (!toca) b.addEventListener('mouseenter', () => pon(k)); });
    $('.vcr-menu', v).addEventListener('keydown', e => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault(); pon((act + d + 3) % 3); bot[act].focus();
    });
  }
}

/* ---------- Banner: VERMELION en ASCII 3D, con las letras del hero, visto de costado en una PC vieja.
   Al scrollear se deshace: cada carácter se suelta, se cambia por código y cae apagándose. Va y vuelve con el scroll. ---------- */
{
  const cv = $('.ascii-vrm');
  if (cv) {
    const x = cv.getContext('2d'), RAMPA = ' .,-~:;=!*#$@', TONOS = ['#06301a', '#0c5a26', '#16923a', '#2ad957', '#5cff86', '#b8ffc8'];
    let elegir = () => {}, pD = 0, tAnt = 0, P = [], cols = 0, rows = 0, cw = 0, ch = 0, fs = 12, ve = false, corre = false, ult = 0, lista = false, cu = 0, cvv = 0, movil = false;
    const im = new Image(); im.src = 'piezas/hero-vermelion.webp?v=41';
    im.onload = () => {
      const R = { x: 668, y: 362, w: 815, h: 136 }, MW = 210, MH = Math.round(MW * R.h / R.w);
      const c = document.createElement('canvas'); c.width = R.w; c.height = R.h;
      const g = c.getContext('2d'); g.drawImage(im, R.x, R.y, R.w, R.h, 0, 0, R.w, R.h);
      const d = g.getImageData(0, 0, R.w, R.h).data, M = [];
      const crema = (X, Y) => { const o = (Y * R.w + X) * 4; return d[o] > 195 && d[o + 1] > 170 && d[o + 2] > 120 && d[o] - d[o + 2] < 100; };
      for (let j = 0; j < MH; j++) { M[j] = []; for (let i = 0; i < MW; i++) {
        let n = 0; const x0 = Math.floor(i * R.w / MW), y0 = Math.floor(j * R.h / MH), x1 = Math.floor((i + 1) * R.w / MW), y1 = Math.floor((j + 1) * R.h / MH);
        for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) n += crema(X, Y);
        M[j][i] = n / Math.max(1, (x1 - x0) * (y1 - y0)) > .35; } }
      const m = (i, j) => j >= 0 && j < MH && i >= 0 && i < MW && M[j][i], D = 6;
      for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) if (m(i, j)) {
        const X = i - MW / 2, Y = j - MH / 2;
        for (const [a, b] of [[0, 0], [.5, 0], [0, .5], [.5, .5]]) { P.push([X + a, Y + b, -D, 0, 0, -1]); P.push([X + a, Y + b, D, 0, 0, 1]); }
        const nx = (m(i - 1, j) ? 0 : -1) + (m(i + 1, j) ? 0 : 1), ny = (m(i, j - 1) ? 0 : -1) + (m(i, j + 1) ? 0 : 1);
        if (nx || ny) { const l = Math.hypot(nx, ny); for (let z = -D; z <= D; z += .5) P.push([X, Y, z, nx / l, ny / l, 0]); }
      }
      const base = P; let Pd = base, Pm = base;
      /* la frase debajo, con el mismo volumen: se escribe con Archivo en un lienzo y cada píxel lleno es un bloque 3D más fino */
      const frase = (lineas, ancho, y0) => {
        const c2 = document.createElement('canvas'), g2 = c2.getContext('2d'), F = '900 100px Archivo, "Arial Black", sans-serif';
        g2.font = F; const mw = Math.max(...lineas.map(l => g2.measureText(l).width)), tam = 100 * ancho / mw, alto = Math.ceil(tam * .78), paso = Math.ceil(tam * 1.06);
        c2.width = Math.ceil(ancho); c2.height = paso * (lineas.length - 1) + alto + 4;
        g2.font = F.replace('100px', tam.toFixed(1) + 'px'); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'alphabetic';
        lineas.forEach((l, i) => g2.fillText(l, c2.width / 2, alto + 2 + i * paso));
        const dd = g2.getImageData(0, 0, c2.width, c2.height).data, W2 = c2.width, H2 = c2.height, Q = [], D2 = 3;
        const lleno = (i, k) => i >= 0 && k >= 0 && i < W2 && k < H2 && dd[(k * W2 + i) * 4 + 3] > 120;
        for (let k = 0; k < H2; k++) for (let i = 0; i < W2; i++) if (lleno(i, k)) {
          const X = i - W2 / 2, Y = y0 + k;
          Q.push([X, Y, -D2, 0, 0, -1], [X, Y, D2, 0, 0, 1]);
          const nx = (lleno(i - 1, k) ? 0 : -1) + (lleno(i + 1, k) ? 0 : 1), ny = (lleno(i, k - 1) ? 0 : -1) + (lleno(i, k + 1) ? 0 : 1);
          if (nx || ny) { const l = Math.hypot(nx, ny); for (let z = -D2; z <= D2; z += 1) Q.push([X, Y, z, nx / l, ny / l, 0]); }
        }
        return Q;
      };
      P = base; lista = true; mide(); dib(quieto ? 3 : performance.now() / 1000);
      (document.fonts ? document.fonts.load('900 40px Archivo') : Promise.resolve()).catch(() => {}).then(() => {
        P = movil ? Pm : Pd; elegir = () => { P = movil ? Pm : Pd; }; if (quieto) dib(3);
      });
    };
    const mide = () => {
      const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); movil = r.width < 600; elegir();
      cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
      fs = Math.max(3.4, Math.min(7, r.width / 235)) * k;
      x.font = `${fs}px VT323, ui-monospace, Consolas, monospace`; x.textBaseline = 'top';
      cw = x.measureText('MMMMMMMMMM').width / 10; ch = fs * .9;
      cols = Math.floor(cv.width / cw); rows = Math.floor(cv.height / ch);
      if (lista && quieto) dib(3);
    };
    const ban = cv.closest('.banner-vrm'), srv = $('.servicios'), GLD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%#&<>[]:;!?'.split(''), FRASE = '';
    const avance = () => { const r = ban.getBoundingClientRect(), largo = Math.max(1, r.height - cv.parentNode.offsetHeight); return Math.min(1, Math.max(0, (-r.top - largo * .08) / (largo * .84))); };
    const gv = document.createElement('canvas'); gv.className = 'ascii-gotas'; gv.setAttribute('aria-hidden', 'true'); document.body.append(gv);
    const gx = gv.getContext('2d'); let gk = 1, gfs = 12, gch = 12, gsucio = false;
    const midegotas = () => { gk = Math.min(devicePixelRatio || 1, 2); gv.width = Math.round(innerWidth * gk); gv.height = Math.round(innerHeight * gk);
      gfs = (innerWidth < 600 ? 10 : 11.5) * gk; gch = gfs * 1.08; gx.font = '500 ' + gfs + 'px "JetBrains Mono", ui-monospace, Consolas, monospace'; gx.textBaseline = 'top'; gx.textAlign = 'center'; };
    midegotas(); addEventListener('resize', midegotas); document.fonts?.ready.then(midegotas);
    const hs = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
    const dib = t => {
      if (!lista) return;
      const pm = quieto ? 0 : avance(), dt = Math.min(.1, Math.max(0, t - (tAnt || t))); tAnt = t;
      /* sigue al scroll pero con inercia propia: nunca salta, ni yendo ni volviendo */
      pD += (pm - pD) * Math.min(1, dt * 2.2);
      const ay = -.07 + Math.sin(t * .38) * .13, ax = .07 + Math.sin(t * .27) * .05, az = Math.sin(t * .17) * .012;
      const sy = Math.sin(ay), cy = Math.cos(ay), sx = Math.sin(ax), cx = Math.cos(ax), sz = Math.sin(az), cz = Math.cos(az);
      const N = cols * rows, zb = new Float32Array(N).fill(-1e9), lb = new Float32Array(N).fill(-1);
      let mnU = 1e9, mxU = -1e9, mnV = 1e9, mxV = -1e9; const esc = cols * (movil ? .84 : .6) / 210, K = 460, Lx = -.45, Ly = -.35, Lz = .82, barre = Math.sin(t * .5) * 120;
      for (let p = 0; p < P.length; p++) {
        const q = P[p];
        const X = q[0] * cy + q[2] * sy, Z = -q[0] * sy + q[2] * cy, Y = q[1];
        const Y2 = Y * cx - Z * sx, Z2 = Y * sx + Z * cx, X3 = X * cz - Y2 * sz, Y3 = X * sz + Y2 * cz;
        const nx0 = q[3] * cy + q[5] * sy, nz0 = -q[3] * sy + q[5] * cy, ny = q[4] * cx - nz0 * sx, nz = q[4] * sx + nz0 * cx;
        const f = K / (K - Z2), u = Math.round(cols / 2 + cu + X3 * esc * f), v = Math.round(rows / 2 + cvv + Y3 * esc * f * cw / ch);
        if (u < 0 || u >= cols || v < 0 || v >= rows) continue;
        const o = v * cols + u;
        if (u < mnU) mnU = u; if (u > mxU) mxU = u; if (v < mnV) mnV = v; if (v > mxV) mxV = v;
        if (Z2 > zb[o]) { zb[o] = Z2; const L = Math.max(0, nx0 * Lx + ny * Ly + nz * Lz);
          lb[o] = q[5] > .5 ? .58 + L * .26 + Math.exp(-Math.pow((q[0] - barre * 1.4) / 40, 2)) * .14 : L * .6 + .06; }
      }
      if (mxU > mnU) { cu += ((cols - 1 - mnU - mxU) / 2) * .5; cvv += ((rows - 1 - mnV - mxV) / 2) * .5; }
      const banda = ((t * .09) % 1.3 - .15) * rows, salto = Math.random() < .05 ? Math.floor(Math.random() * rows) : -1;
      x.clearRect(0, 0, cv.width, cv.height);
      const al = .965 + Math.random() * .035;
      const capas = TONOS.map(() => []), sueltas = [];
      for (let v = 0; v < rows; v++) {
        const fila = TONOS.map(() => Array(cols).fill(' ')); let alguna = false;
        const extra = Math.max(0, 1 - Math.abs(v - banda) / 3) * .16;
        for (let u = 0; u < cols; u++) {
          const L = lb[v * cols + u]; if (L < 0) continue;
          const b = Math.min(.999, L + extra);
          if (pD > 0) {
            const h1 = hs(u, v), q = Math.min(1, Math.max(0, (pD - (h1 * .42 + (1 - v / rows) * .1 + (u / cols) * .08)) / .58));
            if (q > 0) { if (q < 1) sueltas.push([u, v, q, h1, b]); continue; }
            if (pD - (h1 * .42 + (1 - v / rows) * .1 + (u / cols) * .08) > -.05 && Math.random() < .5) { sueltas.push([u, v, 0, h1, b]); continue; }
          }
          fila[Math.min(TONOS.length - 1, Math.floor(b * TONOS.length))][u] = RAMPA[1 + Math.floor(b * (RAMPA.length - 1))] || '@'; alguna = true;
        }
        const dx = v === salto || v === salto + 1 ? cw * (Math.random() < .5 ? -1 : 1) : 0;
        if (alguna) fila.forEach((s, i) => capas[i].push([v, s.join(''), dx]));
      }
      /* franja cromática roja y azul como un CRT viejo (el rojo es el bermellón de la marca) */
      x.globalAlpha = al * .32; x.fillStyle = '#E34234';
      capas.forEach(c => c.forEach(([v, s, dx]) => x.fillText(s, dx - cw * .9, v * ch)));
      x.fillStyle = '#3b6bff'; x.globalAlpha = al * .22;
      capas.forEach(c => c.forEach(([v, s, dx]) => x.fillText(s, dx + cw * .9, v * ch)));
      x.globalAlpha = al;
      capas.forEach((c, i) => { x.fillStyle = TONOS[i]; c.forEach(([v, s, dx]) => x.fillText(s, dx, v * ch)); });
      /* los que se soltaron: un instante de código en su lugar y se apagan */
      for (const [u, v, q, h1] of sueltas) {
        if (q > .22) continue;
        x.globalAlpha = al * (1 - q / .22);
        x.fillStyle = q < .05 ? '#e6ffea' : '#5cff86';
        x.fillText(GLD[Math.floor(hs(u + Math.floor(t * 14), v) * GLD.length)], u * cw, v * ch);
      }
      x.globalAlpha = 1;
      /* la frase: una línea en VT323, mucho más chica que la palabra; se rompe letra por letra con el mismo avance */
      if (mxU > mnU) {
        const k2 = cv.width / cv.offsetWidth, tf = (movil ? 15 : Math.min(26, Math.max(17, cv.offsetWidth / 54))) * k2;
        x.font = tf + 'px VT323, ui-monospace, Consolas, monospace';
        const cwF = x.measureText('M').width + tf * (movil ? .02 : .12), x0 = ((mnU + mxU + 1) / 2) * cw - cwF * FRASE.length / 2, y0 = (mxV + 1) * ch + tf * (movil ? .7 : .55);
        for (let i = 0; i < FRASE.length; i++) {
          const L = FRASE[i]; if (L === ' ') continue;
          const px = x0 + i * cwF, h1 = hs(i * 3.17, 91.3), q = pD > 0 ? Math.min(1, Math.max(0, (pD - (h1 * .38 + .04 + (i / FRASE.length) * .08)) / .5)) : 0;
          if (q >= .22) { if (h1 < .7) sueltas.push([px / cw, y0 / ch, q, h1 * .6]); continue; }
          const g = q > 0 ? GLD[Math.floor(hs(i + Math.floor(t * 14), 7) * GLD.length)] : L, a = al * (q > 0 ? 1 - q / .22 : .92);
          if (q > 0 && h1 < .7) sueltas.push([px / cw, y0 / ch, q, h1 * .6]);
          x.globalAlpha = a * .3; x.fillStyle = '#E34234'; x.fillText(g, px - k2, y0);
          x.globalAlpha = a * .22; x.fillStyle = '#3b6bff'; x.fillText(g, px + k2, y0);
          x.globalAlpha = a; x.fillStyle = q > 0 ? (q < .05 ? '#e6ffea' : '#5cff86') : '#b8ffc8'; x.fillText(g, px, y0);
        }
        x.globalAlpha = 1; x.font = fs + 'px VT323, ui-monospace, Consolas, monospace';
      }
      /* gotas: nacen en la letra y caen como la lluvia del fondo, con cabeza blanca y estela verde */
      if (sueltas.length || gsucio) {
        gx.clearRect(0, 0, gv.width, gv.height); gsucio = false;
        const rc = cv.getBoundingClientRect(), ox = rc.left * gk, oy = rc.top * gk, sk = gk / (cv.width / cv.offsetWidth), H = gv.height, colG = gch * .62;
        const vistas = new Set();
        for (const [u, v, q, h1] of sueltas) {
          if (q <= 0 || h1 > .46) continue;
          const x0 = ox + u * cw * sk, col = Math.round(x0 / colG); if (vistas.has(col)) continue; vistas.add(col);
          const y0 = oy + v * ch * sk, y = y0 + Math.pow(q, 1.25) * (H - y0) * (1.1 + hs(v, u) * .6);
          const fondo = 1 - Math.min(1, Math.max(0, (y - H * .55) / (H * .4))), vida = Math.min(1, (1 - q) * 2.4) * fondo * .85;
          if (vida <= .02) continue;
          const L = Math.min(Math.floor(8 + h1 * 90), Math.floor(q * 110)), xc = col * colG;
          for (let k = L; k >= 0; k--) {
            const yy = y - k * gch; if (yy < y0 - gch) continue;
            const g = GLD[Math.floor(hs(col + Math.floor(t * (k ? 3 : 16)), Math.floor(yy / gch)) * GLD.length)];
            if (k === 0) { gx.globalAlpha = vida; gx.fillStyle = '#f2fff4'; gx.shadowColor = '#7dffa0'; gx.shadowBlur = 10 * gk; gx.fillText(g, xc, yy); gx.shadowBlur = 0; }
            else { gx.globalAlpha = vida * Math.pow(1 - k / (L + 1), 1.2) * .9; gx.fillStyle = k < 3 ? '#a8ffbf' : k < L * .5 ? '#3df06f' : '#168a38'; gx.fillText(g, xc, yy); }
          }
          gsucio = true;
        }
        gx.globalAlpha = 1;
      }
    };
    const lazo = t => { if (!ve || quieto) { corre = false; return; } if (t - ult > 40) { ult = t; dib(t / 1000); } requestAnimationFrame(lazo); };
    new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve) cv.closest('.banner-vrm').classList.add('ve'); if (ve && !corre && !quieto) { corre = true; requestAnimationFrame(lazo); } }, { rootMargin: '10%' }).observe(cv);
    addEventListener('resize', mide); document.fonts?.ready.then(mide);
  }
}

/* ---------- Banner: lluvia de código (estilo Code Rain). Cada columna tiene gotas con cabeza blanca;
   cada celda guarda su brillo y se apaga despacio, así las colas quedan largas y naturales. Teclado inglés. ---------- */
{
  const cv = $('.b-lluvia'), sec = $('.b-fijo') || $('.banner-vrm');
  if (cv && sec && !VG.lluvia) {
    const x = cv.getContext('2d');
    const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%"#&<>[]:;.!?'.split('');
    let W = 0, H = 0, k = 1, fs = 12, cw = 8, ch = 12, cols = 0, rows = 0, luz, car, gotas = [], ult = 0, ve = false, corre = false, huecos = [], tenue;
    const gota = (u, arriba) => ({ u, y: arriba ? -Math.random() * rows * .8 : Math.random() * rows, v: 7 + Math.random() * 13 });
    const mide = () => {
      const r = cv.getBoundingClientRect(); k = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = Math.round(r.width * k); H = cv.height = Math.round(r.height * k);
      fs = Math.round((r.width < 600 ? 10 : 11.5) * k);
      x.font = `500 ${fs}px "JetBrains Mono", ui-monospace, Consolas, monospace`; x.textBaseline = 'top';
      cw = Math.ceil(x.measureText('M').width * 1.12); ch = Math.ceil(fs * 1.08);
      cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
      luz = new Float32Array(cols * rows); car = new Uint8Array(cols * rows).map(() => Math.random() * GL.length);
      gotas = [];
      for (let u = 0; u < cols; u++) { gotas.push(gota(u, false)); gotas.push(gota(u, false)); if (Math.random() < .5) gotas.push(gota(u, false)); }
      /* el texto queda delante: detrás de la palabra y del título la lluvia baja de intensidad, sin borde */
      huecos = ['.ascii-vrm', '.b-titulo'].filter(s => $(s, sec)).map(s => { const e = $(s, sec).getBoundingClientRect();
        return { x0: (e.left - r.left) * k, y0: (e.top - r.top) * k, x1: (e.right - r.left) * k, y1: (e.bottom - r.top) * k }; });
      tenue = new Float32Array(cols * rows);
      for (let v = 0; v < rows; v++) for (let u = 0; u < cols; u++) {
        const px = u * cw + cw / 2, py = v * ch + ch / 2; let a = 1;
        for (const h of huecos) { const dx = Math.max(h.x0 - px, px - h.x1, 0), dy = Math.max(h.y0 - py, py - h.y1, 0); a = Math.min(a, .38 + .62 * Math.min(1, Math.hypot(dx, dy) / (90 * k))); }
        tenue[v * cols + u] = a;
      }
    };
    const dib = dt => {
      /* las celdas se apagan; las cabezas encienden la celda en la que caen */
      const apaga = Math.pow(.42, dt);
      for (let i = 0; i < luz.length; i++) { luz[i] *= apaga; if (Math.random() < .004) car[i] = Math.random() * GL.length; }
      for (const g of gotas) {
        const antes = Math.floor(g.y); g.y += g.v * dt; const ahora = Math.floor(g.y);
        for (let v = Math.max(0, antes); v <= ahora && v < rows; v++) { const o = v * cols + g.u; luz[o] = 1; car[o] = Math.random() * GL.length; }
        if (g.y > rows + 4) Object.assign(g, gota(g.u, true));
      }
      x.clearRect(0, 0, W, H);
      const cabezas = new Set(gotas.map(g => Math.floor(g.y) * cols + g.u));
      const capas = [[], [], [], [], []];
      for (let v = 0; v < rows; v++) for (let u = 0; u < cols; u++) {
        const o = v * cols + u, l = luz[o] * tenue[o]; if (l < .04) continue;
        const c = cabezas.has(o) ? 0 : l > .8 ? 1 : l > .45 ? 2 : l > .2 ? 3 : 4;
        capas[c].push(o);
      }
      const COL = ['#f2fff4', '#a8ffbf', '#3df06f', '#22b84c', '#168a38'];
      capas.forEach((lista, c) => {
        x.fillStyle = COL[c];
        if (c === 0) { x.shadowColor = '#8dffaa'; x.shadowBlur = 8 * k; }
        for (const o of lista) { const u = o % cols, v = (o - u) / cols; x.globalAlpha = c === 0 ? tenue[o] : Math.min(1, Math.sqrt(luz[o]) * tenue[o]); x.fillText(GL[car[o]], u * cw, v * ch); }
        x.shadowBlur = 0;
      });
      x.globalAlpha = 1;
    };
    let previo = 0;
    const lazo = t => {
      if (!ve || quieto) { corre = false; return; }
      if (t - ult > 33) { const dt = previo ? Math.min(.1, (t - previo) / 1000) : .033; previo = t; ult = t; dib(dt); }
      requestAnimationFrame(lazo);
    };
    const precalienta = () => { for (let i = 0; i < 50; i++) dib(.05); }; /* que arranque llena, no vacía */
    mide(); precalienta();
    new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve && !corre && !quieto) { corre = true; previo = 0; requestAnimationFrame(lazo); } }, { rootMargin: '10%' }).observe(cv);
    addEventListener('resize', () => { mide(); precalienta(); }); document.fonts?.ready.then(() => { mide(); precalienta(); });
  }
}

/* ---------- Servicios: tres ventanas a la vista. La que está bajo el mouse (o elegida con F1 a F3) se enciende
   y el panel muestra su número y sus etiquetas. El título y el panel suben apenas al entrar. ---------- */
{
  const sec = $('.servicios');
  if (sec && $('.trk', sec)) {
    const slides = $$('.trk-slide', sec), teclas = $$('.trk-teclas button', sec), nro = $('.trk-n', sec), info = $('.trk-info-t', sec);
    const TAGS = slides.map(s => $$('.trk-tags span', s).map(e => e.textContent.replace(/[\[\]]/g, '')));
    const marca = k => { slides.forEach((s, i) => s.classList.toggle('act', i === k)); teclas.forEach((b, i) => b.classList.toggle('act', i === k)); };
    marca(0);
    slides.forEach((s, i) => { s.addEventListener('mouseenter', () => marca(i)); s.addEventListener('focus', () => marca(i)); });
    teclas.forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; marca(i);
      if (innerWidth < 760) { const y = slides[i].getBoundingClientRect().top + scrollY - 20; window.__lenis ? window.__lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' }); } }));
    if (window.gsap && window.ScrollTrigger && !quieto) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.fromTo($('.trk', sec), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top 85%', end: 'top 20%', scrub: .8 } });
      /* el comando se tipea letra por letra, como en la consola */
      const esc = $('.s-escribe', sec), TXT = esc.textContent; esc.textContent = '';
      ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: () => {
        let i = 0; const t = setInterval(() => { esc.textContent = TXT.slice(0, ++i); if (i >= TXT.length) clearInterval(t); }, 38); } });
    }
  }
}

/* ---------- Trabajos: la pantalla se fija y la fila de demos corre hacia la derecha con el scroll, continua y suave.
   La lava del hero no se corta: baja como capa de fondo, acompaña a las demos y se va antes del banner. ---------- */
{
  const sec = $('.trabajos'), pin = sec && $('.t-pin', sec), pista = sec && $('.t-pista', sec);
  if (pin && pista && window.gsap && window.ScrollTrigger && !quieto) {
    gsap.registerPlugin(ScrollTrigger);
    sec.classList.add('horiz');
    const ps = $$('.panel', pista), sala = $('.sala', sec); let act = -1;
    const dist = () => Math.max(0, pista.scrollWidth - sala.clientWidth);
    const centro = () => { const sr = sala.getBoundingClientRect(), w = ps[0].offsetWidth, d0 = dist(), pr = d0 ? Math.min(1, Math.max(0, -gsap.getProperty(pista, 'x') / d0)) : 0, c = sr.left + w / 2 + (sr.width - w) * pr; let k = 0, m = 1e9;
      ps.forEach((p, i) => { const r = p.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - c); if (d < m) { m = d; k = i; } });
      if (k !== act) { act = k; ps.forEach((p, i) => { p.classList.toggle('act', i === k); p.dispatchEvent(new Event(i === k ? 'prender' : 'apagar')); }); } };
    gsap.to(pista, { x: () => -dist(), ease: 'none', onUpdate: centro,
      scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + Math.round(dist() * 1.15 + innerHeight * .25), pin: true, scrub: true, invalidateOnRefresh: true, onRefresh: centro } });
    centro();
    /* continuación de la lava del hero (tira hecha con ChatGPT a partir del final del hero): mismo tamaño,
       misma posición, mismo flujo de ruido que el shader del hero, así los chorros siguen cayendo sin corte */
    const tl = $('.t-lava', sec), ini = $('.inicio');
    const SIGUE = `uniform vec2 R,P;uniform float T,Y,A,B,M;uniform vec4 I;uniform sampler2D F;uniform vec4 C[32];uniform float NE;
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 u=(px-I.xy)/I.zw;
float hy=.5+u.y*1.5625;vec2 q=vec2(u.x*5.5,hy*1.7-T*.16);float n1=fs(q),n2=fs(q*1.8+vec2(3.1,7.7));
vec2 d=vec2(n1-.5,(n2-.5)*.7)*.05;
/* la misma estela del cursor que el hero */
vec2 s=gl_FragCoord.xy/R;float a=R.x/R.y;vec2 cd=vec2(0.),td=vec2(0.);
for(int i=0;i<31;i++){if(float(i)>=NE)break;vec4 k0=C[i],k1=C[i+1];float k=min(k0.z,k1.z);if(k<=0.)continue;vec2 pa=(s-k0.xy)*vec2(a,1.),ba=(k1.xy-k0.xy)*vec2(a,1.);float hh=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);vec2 dv=pa-ba*hh;float r2=dot(dv,dv);float g=exp(-r2/.0032)*k;cd+=dv/(sqrt(r2)+.006)*g;td+=ba/max(length(ba),1e-4)*exp(-r2/.0034)*k;}
d-=vec2(cd.x,-cd.y)*.0065+vec2(td.x,-td.y)*.011;d.y/=1.5625;vec2 w=u+d;
float foco=smoothstep(1.25+.05*sin(T*.5),.25,length((s-P)*vec2(a*.62,1.)));
vec3 c=texture2D(F,clamp(w,0.,1.)).rgb;c*=1.-smoothstep(0.,.1,max(-w.x,w.x-1.));c*=1.-smoothstep(0.,.02,-w.y);
c=pow(vec3(c.r,c.g*.86,c.b*.85),vec3(1.12))*.95;c*=1.+(n2-.5)*.35;c*=mix(.8,1.,foco)*.95;
float ex=min(s.x,1.-s.x);c*=smoothstep(0.,.16,ex*(M>.5?2.:1.))*.45+.55;
float dy=px.y-Y;c*=smoothstep(0.,R.y*.22,dy)*.5+.5;

c*=mix(1.,smoothstep(R.y,R.y*.45,px.y),B);
c+=(hs(gl_FragCoord.xy+fract(T*.37)*91.)-.5)*.05;
gl_FragColor=vec4(c,1.)*clamp(px.y/A,0.,1.);}`;
    let L = null; try { L = tl && gl(tl, SIGUE, true); } catch (e) { console.warn(e); L = null; }
    if (L && ini) {
      const g = L.g, img = new Image(); img.src = 'piezas/lava-larga.jpg?v=43';
      let ok = false, W = 0, H = 0, k = 1, mov = false, ix = 0, iw = 0, ih = 0, y0 = 0, sobra = 0, ov = 0;
      img.decode().then(() => { g.bindTexture(g.TEXTURE_2D, g.createTexture()); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach(q => g.texParameteri(g.TEXTURE_2D, q, g.LINEAR)); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(q => g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE)); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); ok = true; mide(); });
      const mide = () => {
        k = Math.min(devicePixelRatio || 1, 1.5) * .45; mov = innerWidth <= 600 || (innerWidth <= 900 && innerHeight > innerWidth);
        const hw = ini.offsetWidth, hh = ini.offsetHeight; ov = mov ? 0 : Math.round(innerHeight * .2);
        tl.style.top = -ov + 'px'; tl.style.height = 'calc(100% + ' + ov + 'px)';
        W = tl.width = Math.round(tl.offsetWidth * k); H = tl.height = Math.round(tl.offsetHeight * k);
        if (mov) {
          /* en celular el hero apaga su lava antes del texto: acá vuelve a aparecer desde arriba */
          iw = hw * 2.8; ix = hw * .5 - iw * .6; ih = iw * 1600 / 1536; y0 = -iw * .06;
        } else {
          /* misma escala y posición que la imagen del hero; la fila del borde de abajo del hero queda arriba */
          const s = Math.max(hw / 1536, hh / 1024) * .9, hiw = 1536 * s, hih = 1024 * s, hix = hw - hiw + hw * .012, hiy = (hh - hih) * .62;
          iw = hiw; ix = hix; ih = hiw * 1600 / 1536; y0 = (hiy - hh) + hih * .5 + ov;
        }
        sobra = Math.max(0, (y0 + ih) - tl.offsetHeight);
        g.uniform2f(L.u('R'), W, H); g.uniform1f(L.u('M'), mov ? 1 : 0);
        g.uniform1f(L.u('Y'), ov * k * (mov ? 0 : 1)); g.uniform1f(L.u('A'), (mov ? innerHeight * .35 : ov) * k);
      };
      const est = [], CK = new Float32Array(128); let ex = -9, ey = -9, gx = -9, gy = -9, qx = .5, qy = .5, mqx = .5, mqy = .5;
      addEventListener('pointermove', e => { const r = tl.getBoundingClientRect(); ex = (e.clientX - r.left) / r.width; ey = 1 - (e.clientY - r.top) / r.height; if (!toca) { mqx = ex; mqy = ey; } if (gx < -1) { gx = ex; gy = ey; } }, { passive: true });
      let vis = false; new IntersectionObserver(e => { vis = e[0].isIntersecting; }, { rootMargin: '25% 0px' }).observe(sec);
      gsap.ticker.add(() => {
        if (!ok || !vis) return;
        const r = sec.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, sec.offsetHeight - innerHeight)));
        /* la cámara baja por la cascada mientras se recorre el portafolio */
        const baja = sobra * p;
        g.uniform4f(L.u('I'), ix * k, (y0 - baja) * k, iw * k, ih * k);
        g.uniform1f(L.u('B'), gsap.parseEase('power1.in')(Math.max(0, (p - .55) / .45)));
        const now = performance.now(), T = now / 1000;
        if (toca || mov) { mqx = .55 + Math.sin(T / 2.6) * .2; mqy = .55 + Math.cos(T / 3.1) * .15; }
        qx += (mqx - qx) * .04; qy += (mqy - qy) * .04; g.uniform2f(L.u('P'), qx, qy);
        if (gx > -1 && ey > -.1 && ey < 1.1) { gx += (ex - gx) * .07; gy += (ey - gy) * .07; const u = est[est.length - 1], dd = u ? Math.hypot((gx - u.x) * W / H, gy - u.y) : 1;
          if (dd > .005) { est.push({ x: gx, y: gy, t: now, v: Math.min(1, dd / .018) }); if (est.length > 32) est.shift(); } }
        CK.fill(0); est.forEach((p, i) => { const a = (now - p.t) / 1100, e = Math.max(0, 1 - a), sube = Math.min(1, (now - p.t) / 260); CK[i * 4] = p.x; CK[i * 4 + 1] = p.y; CK[i * 4 + 2] = e * e * (3 - 2 * e) * sube * (.5 + .5 * p.v); });
        while (est.length && now - est[0].t > 1200) est.shift(); g.uniform1f(L.u('NE'), Math.max(0, est.length - 1)); g.uniform4fv(L.u('C'), CK); g.uniform1f(L.u('T'), T);
        L.dibuja();
      });
      addEventListener('resize', () => ok && mide());
    }
    /* si se baja muy rápido desde las demos, el scroll frena en VERMELION entero antes de seguir */
    const ban = $('.banner-vrm');
    /* transición portafolio → VERMELION: la lluvia se descubre desde arriba a medida que el banner sube,
       y el portafolio se va hacia arriba y se apaga dentro de ella (todo atado al scroll, sin tiempos propios) */
    if (ban) {
      gsap.fromTo(ban, { '--lv': 0 }, { '--lv': 1, ease: 'none', scrollTrigger: { trigger: ban, start: 'top bottom', end: 'top 10%', scrub: true } });
      gsap.to([$('.cabeza', sec), $('.sala', sec)], { yPercent: -12, autoAlpha: 0, ease: 'power1.in', stagger: .08,
        scrollTrigger: { trigger: ban, start: 'top 92%', end: 'top 25%', scrub: true } });
    }
    if (ban) ScrollTrigger.create({ trigger: ban, start: 'top 85%', onEnter: s => {
      if (window.__lenis && Math.abs(s.getVelocity()) > 1300) window.__lenis.scrollTo(ban, { duration: 1.3, lock: true, force: true, easing: t => 1 - Math.pow(1 - t, 3) });
    } });
  }
}

/* ---------- Movimiento: Lenis (scroll suave con inercia) + GSAP ScrollTrigger (reemplazo de pantallas con scrub).
   Si las librerías no cargan, queda el reemplazo con el scroll común. ---------- */
const conGsap = window.gsap && window.ScrollTrigger;
if (conGsap && !quieto) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    document.documentElement.style.scrollBehavior = 'auto';
    const lenis = window.__lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  const pant = ['.servicios', document.querySelector('.trabajos.horiz') ? null : '.trabajos', '.contacto'].filter(Boolean).map(s => $(s)).filter(Boolean);
  const sig = p => { let n = p.nextElementSibling; while (n && n.tagName !== 'SECTION') n = n.nextElementSibling; return n; };
  const fija = () => pant.forEach(p => { p.style.top = Math.min(0, innerHeight - p.offsetHeight) + 'px'; });
  fija(); addEventListener('resize', fija); ScrollTrigger.addEventListener('refresh', fija);
  /* freno en "Qué hacemos": al bajar, la pantalla choca contra el piso (su final apoyado en el borde de abajo)
     y el scroll se corta; para seguir hay que hacer otro gesto, la inercia del anterior no la pasa de largo */
  const srv = $('.servicios'), L = window.__lenis;
  if (srv && L) {
    let frenado = false, quieto2 = 0, desde = 0;
    const suelta = () => { L.start(); removeEventListener('wheel', espera); removeEventListener('touchmove', espera); };
    const espera = () => { clearTimeout(quieto2); quieto2 = setTimeout(() => { if (performance.now() - desde > 450) suelta(); else espera(); }, 260); };
    /* se mira el destino del scroll (no la posición): si el gesto apunta más allá del piso, se recorta antes de llegar, sin pasarse y volver */
    const piso = ScrollTrigger.create({ trigger: srv, start: () => srv.offsetHeight > innerHeight ? 'bottom bottom' : 'top top' });
    L.on('scroll', l => {
      const S = piso.start;
      if (l.animatedScroll < S - 60) frenado = false;
      if (frenado || l.direction !== 1 || l.targetScroll <= S || l.animatedScroll > S + 2) return;
      frenado = true;
      L.scrollTo(S, { duration: Math.min(1.5, Math.max(.45, (S - l.animatedScroll) / 740)), lock: true, force: true, easing: t => 1 - Math.pow(1 - t, 2.2) /* sale suave desde el gesto y se apoya despacio: deja ver cómo llueve el logo */, onComplete: () => {
        L.stop(); desde = performance.now(); addEventListener('wheel', espera, { passive: true }); addEventListener('touchmove', espera, { passive: true }); espera(); } });
    });
  }
  pant.forEach(p => p.style.transform = 'none');
  pant.forEach(p => {
    const n = sig(p); if (!n) return;
    ScrollTrigger.create({ trigger: n, start: 'top bottom', end: 'top top', scrub: .3,
      onUpdate: s => { p.style.setProperty('--sale', s.progress.toFixed(3)); p.style.transform = s.progress > .001 ? '' : 'none'; p.style.visibility = s.progress > .995 ? 'hidden' : ''; } });
  });
  addEventListener('load', () => { fija(); ScrollTrigger.refresh(); });
} else {
{
  const pant = ['.servicios', document.querySelector('.trabajos.horiz') ? null : '.trabajos', '.contacto'].filter(Boolean).map(s => $(s)).filter(Boolean);
  const sig = p => { let n = p.nextElementSibling; while (n && n.tagName !== 'SECTION') n = n.nextElementSibling; return n; };
  const fija = () => pant.forEach(p => { p.style.top = Math.min(0, innerHeight - p.offsetHeight) + 'px'; });
  let pend = false;
  const mueve = () => {
    pend = false;
    for (const p of pant) {
      const n = sig(p); if (!n) continue;
      const t = n.getBoundingClientRect().top, v = Math.min(1, Math.max(0, 1 - t / innerHeight));
      p.style.setProperty('--sale', quieto ? 0 : v.toFixed(3));
      p.style.visibility = v > .995 ? 'hidden' : ''; /* tapada del todo: no se ve a través de la de adelante */
    }
  };
  fija(); mueve();
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mueve); } }, { passive: true });
  addEventListener('resize', () => { fija(); mueve(); });
  addEventListener('load', () => { fija(); mueve(); });
}

}
})();
