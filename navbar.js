(()=>{
const bar=document.querySelector('#vrm-bar'),btn=bar.querySelector('button'),home=bar.querySelector('.vrm-home')
function menu(open){btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'Cerrar':'Menú'}
btn.onclick=()=>menu(btn.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!bar.contains(e.target)||e.target.closest('a'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){menu(false);btn.focus()}})
bar.addEventListener('focusout',e=>{if(!bar.contains(e.relatedTarget))menu(false)})
/* logo vivo: una trama de celdas que pasa por todas las formas de la marca (logo-vivo.js). Si no está, quedan las imágenes */
const vivo=window.VrmLogo&&(()=>{const g=home.querySelector('.vrm-glyph'),cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;background:#000';g.append(cv);/* píxeles exactos: alto = mayúsculas de VERMELION redondeado a píxeles de pantalla, celdas de 2 px y el borde de abajo clavado en la línea de base */let celdas=0,l;const mide=()=>{let d=devicePixelRatio||1,fs=parseFloat(getComputedStyle(home).fontSize),b=(g.style.transform='',g.getBoundingClientRect().bottom*d),t=Math.round(b)-Math.round(b-fs*.6875*d),m=Math.max(5,Math.round(t/2));g.style.width=g.style.height=t/d+'px';g.style.transform='translateY('+(Math.round(b)-b)/d+'px)';if(cv.width!==t){cv.width=cv.height=t;cv.dataset.listo=''}if(m!==celdas){celdas=m;l?.parar();l=VrmLogo(cv,{n:m,quieto:2600,cambio:1700})}};document.fonts?.ready.then(mide);mide();addEventListener('resize',mide);home.addEventListener('pointerenter',()=>l.siguiente());return true})()
if(!vivo){
const glyph=home.querySelector('.vrm-glyph')
/* las imágenes se piden solo si falta el logo vivo: así no bajan 140 KB que nadie ve */
for(let i=0;i<4;i++){const im=new Image(32,32);im.alt='';im.src='piezas/vrm-'+i+'.svg';glyph.append(im)}
const layers=[...glyph.children],motion=matchMedia('(prefers-reduced-motion: reduce)')
let timer,index=0,visible=true,anim
function schedule(){
 clearTimeout(timer)
 if(motion.matches){anim?.cancel();index=0;layers.forEach((el,i)=>{el.style.zIndex=i?0:2;el.style.clipPath=i?'inset(50%)':'none'});return}
 if(!document.hidden&&visible)timer=setTimeout(step,index===0?3300:1750)
}
function step(){
 if(motion.matches||anim?.playState==='running')return
 clearTimeout(timer)
 const prev=layers[index],next=layers[index=(index+1)%layers.length]
 prev.style.zIndex=1;next.style.zIndex=2;next.style.clipPath='none'
 anim=next.animate([{clipPath:'inset(50%)'},{clipPath:'inset(32%)',offset:.35},{clipPath:'inset(0%)'}],{duration:820,easing:'cubic-bezier(.55,.02,.2,1)'})
 anim.onfinish=()=>{prev.style.zIndex=0;prev.style.clipPath='inset(50%)';schedule()}
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(bar)
document.addEventListener('visibilitychange',schedule)
motion.addEventListener('change',schedule)
home.addEventListener('pointerenter',step)}
const links=[...bar.querySelectorAll('nav a[href^="#"]')]
const sections=links.map(a=>document.querySelector(a.hash))
let active=-1
function update(){
 const current=sections.reduce((i,s,j)=>s.getBoundingClientRect().top<=innerHeight*.4?j:i,0)
 if(current===active)return
 active=current
 links.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
update()
/* barra de avance: sigue al scroll de Lenis cuadro por cuadro; sin Lenis (movimiento reducido), al scroll común */
const avance=bar.querySelector('.vrm-avance'),lenis=window.__lenis
const avanza=()=>{const t=document.documentElement.scrollHeight-innerHeight;avance.style.transform=`scaleX(${lenis?lenis.progress:t>0?Math.min(1,scrollY/t):0})`}
lenis?lenis.on('scroll',avanza):addEventListener('scroll',avanza,{passive:true})
addEventListener('resize',avanza)
avanza()
})()
