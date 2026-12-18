(()=>{
const bar=document.querySelector('#vrm-bar'),btn=bar.querySelector('button'),home=bar.querySelector('.vrm-home')
function menu(open){btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'Cerrar':'Menú'}
btn.onclick=()=>menu(btn.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!bar.contains(e.target)||e.target.closest('a'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){menu(false);btn.focus()}})
bar.addEventListener('focusout',e=>{if(!bar.contains(e.relatedTarget))menu(false)})
const glyph=home.querySelector('.vrm-glyph'),layers=[...glyph.children],motion=matchMedia('(prefers-reduced-motion: reduce)')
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
home.addEventListener('pointerenter',step)
})()
