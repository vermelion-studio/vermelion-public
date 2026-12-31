import { Motor, lim, mz, tr, tramo } from './motor.js?v=5';
import { encima, huecos } from './encima.js?v=5';
import { Sena } from './senas.js?v=5';

export const TT = 1.48, QU = .32, CAE = 1.5; // en pantallas de scroll. CAE: lo que dura la caída, antes de que entre el texto

export async function entrada(el, { ir, cambia: avisa, sigue, quieto }) {
  const M = await Motor.crear(new URL('.', import.meta.url).href), fija = el.querySelector('.fj'), ov = el.querySelector('#ov'), x = ov.getContext('2d'), band = el.querySelector('#banda'), xb = band.getContext('2d'), inp = el.querySelector('input');
  fija.prepend(M.c);
  M.c.className = 'capa';
  fija.style.background = 'transparent';
  fija.style.touchAction = 'pan-y pinch-zoom';
  const E = { nombre:'', modo:0, paso:1, esc:0, mano:[0,0,0], fz:0, fuerza:0, reloj:0, semilla:0, u:0 };
  let k=1, foto=null, celdas=[], hechas=0, u0=-1;
  const medir = () => {
    const W=fija.clientWidth, H=fija.clientHeight;
    k=Math.min(devicePixelRatio || 1, W<=760 ? 2.5 : 1.5);
    const s=M.sB;
    M.medir(W,H,k);
    if(s) M.ponNombre(s);
    ov.width=M.w; ov.height=M.h;
    for(const c of [M.c,ov]) { c.style.width=W+'px'; c.style.height=H+'px'; }
    foto=null;
    panel.style.top=(M.L.barra[1]+M.L.barra[3]+16)+'px';
  };
  const panel=document.createElement('div');
  panel.className='residual';
  panel.innerHTML='<span class="que">Rebranding</span><span class="de-que">identidad visual y verbal</span><label><i></i></label><span class="dicho">lo estábamos esperando.</span>';
  const mensaje=panel.querySelector('i');
  mensaje.setAttribute('role','status');
  inp.placeholder='[ escribí el nombre de tu marca ]';
  inp.enterKeyHint='done';
  panel.querySelector('label').prepend(inp);
  fija.append(panel);
  medir();
  M.cuadro(.7,{sinCubo:true}); M.corta(9,.5); M.limpia(); // todo lo que se va a usar se arma ahora, detrás de la carga
  const activo=()=>E.t>=.98 && E.u<.06;
  // Lo que falta hacer, sin sumar texto a la escena: el cuadrado rojo del renglón late, se arma en dos teclas y después cae (senas.js).
  // La palabra la dice solo el cursor, un momento (data-pide, mira.js). El aviso escrito queda para lectores de pantalla.
  const dedo=matchMedia('(pointer:coarse)').matches, lona=document.createElement('canvas'), sena=new Sena(lona,2); lona.setAttribute('aria-hidden','true'); panel.querySelector('label').append(lona); let pedido='';
  // «lo estábamos esperando.» es la respuesta: se escribe debajo del nombre cuando ya lo dejaron
  const resp=panel.querySelector('.dicho'); let dicho=false;
  const responde=v=>{ if(v===dicho||(!v&&!activo())) return; dicho=v; resp.style.opacity=v?1:0; const n=resp.textContent.length; if(v&&!quieto) resp.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:n*34,easing:`steps(${n})`}); };
  const pide=()=>{
    const p=!activo()?'':!E.nombre.trim()?(E.esc?'escribe':'marca'):E.esc?'doble':'baja'; if(p===pedido) return; pedido=p;
    const cursor={marca:'escribí',escribe:'escribí',doble:'doble enter',baja:'keep scrolling'}[p]; if(cursor) fija.dataset.pide=cursor; else delete fija.dataset.pide;
    sena.pon(p==='doble'&&dedo?'uno':p);
    mensaje.textContent={doble:'Doble enter para seguir.',baja:'Hay una coincidencia. Seguí bajando.'}[p]||'';
    responde(p==='baja');
    dispatchEvent(new Event('pide'));
  };
  const empieza=()=>inp.focus({preventScroll:true});
  const entra=()=>ir(TT+QU*.5,3.7);
  inp.onfocus=()=>{ E.esc=1; pide(); };
  inp.onblur=()=>{ E.esc=0; pide(); };
  inp.oninput=()=>{
    E.nombre=inp.value.replace(/[^\p{L}\p{N} .&'-]/gu,'').trimStart().slice(0,28);
    if(inp.value!==E.nombre) inp.value=E.nombre;
    E.paso=0; E.cambia=performance.now(); E.tecla=(E.tecla||0)+1; E.semilla=Array.from(E.nombre).reduce((h,c)=>(h*31+c.codePointAt(0))%997,0)/997;
    avisa(E.nombre.trim()); pide();
  };
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||(e.target!==inp && /INPUT|TEXTAREA|BUTTON|^A$/.test(e.target.tagName))) return;
    if(E.t<.02 && e.key.length===1){ e.preventDefault(); entra(); return; }
    if(!activo()) return;
    if(e.key==='Enter'||e.key==='Escape'){e.preventDefault(); if(E.esc) inp.blur(); else if(e.key==='Enter') sigue(); return;}
    if(!E.esc && (/^[\p{L}\p{N}]$/u.test(e.key)||e.key==='Dead'||e.key==='Backspace')) empieza();
  });
  const apunta=e=>{ E.meta=[e.clientX,e.clientY]; E.fz=1; };
  fija.onpointermove=apunta;
  fija.onpointerleave=()=>{ E.fz=0; E.pulsa=false; };
  fija.onpointerdown=e=>{
    if(!activo()||e.target===inp||e.clientY<M.L.barra[1]) return;
    apunta(e); E.pulsa=true;
  };
  const soltar=e=>{ E.pulsa=false; if(e.pointerType!=='mouse') E.fz=0; };
  for(const evento of ['pointercancel','pointerup','blur']) addEventListener(evento,soltar);
  fija.onclick=e=>{ if(E.t<.02) entra(); else if(activo() && e.clientY<M.L.barra[1]) empieza(); };
  const saca = () => { const b = M.L.titulo, w = Math.round(M.L.W * k), h = Math.round((b[1] + b[3] + 6) * k); if (!w) return; band.width = w; band.height = h; band.style.width = M.L.W + 'px'; band.style.height = b[1] + b[3] + 6 + 'px'; xb.drawImage(M.c, 0, 0, w, h, 0, 0, w, h); foto = document.createElement('canvas');
    foto.width = w;
    foto.height = h;
    foto.getContext('2d').drawImage(band,0,0);
    hechas = 0; celdas = []; const cw = E.celda[0], ch = E.celda[1]; for (let j = 0; j * ch < h; j++) for (let i = 0; i * cw < w; i++) celdas.push([i, j, (((i * 73856093 ^ j * 19349663) >>> 0) % 997 / 997) * .55 + (i * cw / w) * .45]); celdas.sort((a, c) => a[2] - c[2]); };
  const suelta = p => { const m = Math.round(lim(p) * celdas.length), [cw, ch] = E.celda; while (hechas > m) {
      const [i,j] = celdas[--hechas];
      xb.drawImage(foto,i*cw,j*ch,cw,ch,i*cw,j*ch,cw,ch);
    } for (; hechas < m; hechas++) { const [i, j] = celdas[hechas]; xb.clearRect(i * cw, j * ch, cw, ch); } };

  return { M,E,medir,empieza,
    pinta(y,q,dt) {
      const t=E.t=lim(y/TT), de=y-TT-QU-1-CAE, u=E.u=Math.max(0,1.38+de*(de<0?1.38/(1+CAE):1.38)), L=M.L, T=quieto?3:q/1000;
      const acerca=(a,b,v)=>mz(a,b,1-Math.exp(-dt*v));
      if(!activo() && E.esc) inp.blur();
      pide();
      E.modo=acerca(E.modo,E.nombre?1:0,11);
      E.paso=Math.min(1,E.paso+dt*4.5);
      if(E.meta) for(let i=0;i<2;i++) E.mano[i]=acerca(E.mano[i],E.meta[i],12);
      E.mano[2]=acerca(E.mano[2],E.fz,5);
      E.fuerza=acerca(E.fuerza,E.pulsa&&activo()?1:0,6);
      E.fase=acerca(E.fase||0,E.semilla,2);
      if(t>.82 && u<1 && !quieto) E.reloj+=dt*(E.esc ? .32 : 1);
      panel.style.opacity=tramo(t,.9,1)*(1-tramo(u,0,.23));
      panel.inert=!activo();
      fija.style.cursor=t<.02?'pointer':'';
      if(u<=0 || u<.44 && (!foto || q<(E.cambia||0)+900 || E.paso<1 || Math.abs(E.modo-(E.nombre?1:0))>.002)){ // el título se guarda al empezar a bajar; si escriben ahí, se vuelve a sacar
        const o={T,mano:E.mano,sub:1,modo:E.modo,paso:E.paso,nombre:E.nombre||undefined,luz:E.nombre?1:.35,inicio:!E.nombre,huecos:t<.06?huecos(L):0,umbral:M.umbral,latido:.56+.44*Math.cos(T*2.96),sinBarra:t>=1,sinCubo:true};
        const edge=L.barra[1]+L.barra[3], a=1-tramo(t,.765,.82); if(a<=0) o.solo=edge+36;
        const e=M.cuadro(t,o); E.nav=e.nav;
        if(a<1) M.corta(edge,a);
        const tapado=a>0?'':'inset(0 0 '+Math.max(0,L.H-edge-36)+'px)'; if(tapado!==E.tapado) M.c.style.clipPath=E.tapado=tapado;
        const escribe=t<1||E.fuerza>.02; // en la espera no hay nada que escribir encima: esa capa se guarda
        if(escribe!==E.escribe) ov.style.display=(E.escribe=escribe)?'':'none';
        if(escribe){
        x.setTransform(k,0,0,k,0,0); x.clearRect(0,0,L.W,L.H);
        encima(x,L,e,{...o,sinNav:1,nombre:E.nombre.trim(),sinInvitacion:true}); }
        // el cuadrado se achica hasta ser el de la tele: la cámara se aleja y aparece la pieza
        const v=tramo(t,.79,.945), tv=E.tv||[...e.centro,e.nucleo*.2]; E.lado=e.nucleo*Math.pow(tv[2]/e.nucleo,v); E.zoom=E.lado/tv[2]; E.pos=[mz(e.centro[0],tv[0],v),mz(e.centro[1],tv[1],v)];
        if(t>.66 && t<.985){
          const lado=E.lado;
          x.fillStyle='#ff3418'; x.globalAlpha=tramo(t,.66,.71)*(1-tramo(t,.95,.985));
          x.fillRect(E.pos[0]-lado/2,E.pos[1]-lado/2,lado,lado); x.globalAlpha=1;
        }
        if(E.fuerza>.02){
          const w=12*E.fuerza;
          x.fillStyle='#ff3418'; x.fillRect(E.mano[0]-w/2,E.mano[1]-w/2,w,w);
        }
        if(u>0) saca();
      }
      if((u>0)!==(u0>0)||u0<0){
        fija.classList.toggle('paso',u>0);
        ov.style.display=u>0?'none':''; E.escribe=undefined;
        if(u<=0) foto=null;
      }
      if(u>0){ E.nav=0; band.style.display=u<.31?'block':'none'; if(u<.31) suelta(tr(u,.01,.30)); }
      u0=u; return u;
    }
  };
}
