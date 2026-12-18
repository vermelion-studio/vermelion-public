window.addEventListener('load',()=>{
const host=document.getElementById('servicios'),root=host.shadowRoot
root.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();const el=root.querySelector(a.hash)||document.querySelector(a.hash);if(window.__lenis)window.__lenis.scrollTo(el);else el.scrollIntoView()})

const sections=[...root.querySelectorAll('section')],nav=[...root.querySelectorAll('nav a')],cl=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=cl(x),x*x*(3-2*x))
let states=[],target=0,current=0,raf=0
let spark=[.54,.4]
function build(s,j){
const im=s.querySelector('figure img'),f=im.parentNode,c=f.querySelector('canvas')||f.appendChild(document.createElement('canvas')),g=c.getContext('2d'),style=getComputedStyle(im)
let w=c.width=im.offsetWidth,h=c.height=im.offsetHeight
if(!w||!h)return ()=>{};Object.assign(c.style,{left:im.offsetLeft+'px',top:im.offsetTop+'px',maskImage:style.maskImage})
let scale=Math[style.objectFit==='contain'?'min':'max'](w/im.naturalWidth,h/im.naturalHeight),W=im.naturalWidth*scale,H=im.naturalHeight*scale,[u,v]=style.objectPosition.split(' ').map(t=>parseFloat(t)/100)
let raw=document.createElement('canvas');raw.width=w;raw.height=h;raw.getContext('2d').drawImage(im,(w-W)*u,(h-H)*v,W,H)

if(matchMedia('(min-width:801px) and (min-aspect-ratio:6/5)').matches){
const title=s.querySelector('h2'),rect=f.getBoundingClientRect(),vw=s.clientWidth
if(j===0){
const scan=raw.getContext('2d').getImageData(0,0,w,h).data
let x=0,n=0
for(let k=0;k<scan.length;k+=4)if(scan[k]>242&&scan[k+1]>242&&scan[k+2]>249){x+=(k/4)%w;n++}
title.style.left=Math.max(.025*vw,rect.left+.95*(n?x/n:w*.55)-title.offsetWidth*1.13-.012*vw)+'px'
}
if(j===1){
title.style.transform='scaleX('+((vw*.963-rect.width*.955)/title.offsetWidth)+')'
}
if(j===2){
// Mantener la caja tipográfica independiente del desplazamiento lateral de la escalera.
const corner=.90*vw-rect.width*W/w*.556
const left=.05*vw
const fit=Math.min(1.13,(corner-left-.018*vw)/title.offsetWidth)
title.style.transform='scaleX('+fit+')'
}
}else{s.querySelector('h2').removeAttribute('style')}
const step=innerWidth<700?5:7,m=document.createElement('canvas'),nx=m.width=Math.ceil(w/step),ny=m.height=Math.ceil(h/(step*1.38)),a=m.getContext('2d'),dx=w/nx,dy=h/ny
// Disolver la base en la misma retícula del ASCII. No desplazar el halo.
if(j===0){
  const ink=raw.getContext('2d'), start=Math.floor(.77*h)
  const strip=ink.getImageData(0,start,w,h-start), data=strip.data
  const salt=n=>{n=Math.imul(n^(n>>>16),0x45d9f3b);return (Math.imul(n^(n>>>16),0x45d9f3b)>>>0)/4294967296}
  for(let y=start;y<h;y++){
    const t=(y-start)/(h-start), row=Math.floor(y/dy)*nx
    for(let x=0;x<w;x++){
      const k=4*((y-start)*w+x)
      const cell=salt(row+Math.floor(x/dx))
      const grain=salt((k>>2)+y*113)
      const edge=ease((t-.09-.26*cell)/.64)
      data[k+3]*=(1-edge)*(grain<edge*.86?0:1)
    }
  }
  ink.putImageData(strip,0,start)
}
a.drawImage(raw,0,0,nx,ny)
const pixels=a.getImageData(0,0,nx,ny),d=pixels.data,order=[],cells=[],chars='.:+=x%#@'
if(!j){let X=0,Y=0,N=0;for(let k=0;k<nx*ny;k++)if(d[4*k]>225&&d[4*k+2]>235){X+=k%nx+.5;Y+=Math.floor(k/nx)+.5;N++}
if(N)spark=[X/N/nx,Y/N/ny]}
const radial=[]
for(let i=0;i<nx*ny;i++){
radial.push(Math.hypot(((i%nx+.5)/nx-spark[0])*1.18,(Math.floor(i/nx)+.5)/ny-spark[1]))
let x=(i%nx+.5)/nx,y=(Math.floor(i/nx)+.5)/ny,k=i*4,r=d[k],b=d[k+2],green=d[k+1],L=Math.max(r,b,green)
let t=j===0?Math.hypot(x-(innerWidth<700?.19:.5),y-.39):j===1?(.65*y+.35*x+.055*Math.sin(13*x+6*y)):(1-y)*.77+Math.abs(x-.73)*.35
order.push([y,(t-.45)*.27+.075*Math.sin(x*11+y*6)+.10*((i*16807%997)/997-.5)])
if(L>21 && d[k+3]>12){let boost=Math.min(3.3,1.5+60/L)
cells.push([i,x*w,y*h,'rgb('+[r,green,b].map(n=>Math.min(255,Math.round(n*boost))).join(',')+')',Math.floor(7*Math.sqrt(L/255)),d[k+3]/255])}
}
g.font='bold '+Math.round(dy)+'px Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.imageSmoothingEnabled=false
const offsets=new Float32Array(nx*ny),angles=new Float32Array(nx*ny)
for(let i=0;i<angles.length;i++){
const x=(i%nx+.5)/nx,y=(Math.floor(i/nx)+.5)/ny
angles[i]=j===0?.26*(.45-radial[i])+.04*Math.sin(14*y+7*x):j===1?.21*(.5-x)+.055*Math.sin(13*x-8*y):.18*(.5-Math.abs(x-.74))+.022*Math.floor(y*11)-.13
}
// Mantener la silueta en caracteres antes de recuperar la textura.
const noise=n=>{n=Math.imul(n^(n>>>16),0x45d9f3b);return (Math.imul(n^(n>>>16),0x45d9f3b)>>>0)/4294967296}
const glyphs='.:;+/=x%#@01<>*'
const rows=new Float32Array(ny)
let last=-1, tick=-1, level, previous=0, direction=1
return (pos,now)=>{
 const stable=(j===0&&pos>=0)||(j===2&&pos<=0)
 // La escalera termina de resolverse con un cuarto de pantalla por recorrer.
 const settle=j===2?.26:.12
 const goal=stable?1:cl((.90-Math.abs(pos))/(.90-settle))
 // Ceder el cuadro antes de que el siguiente título tome protagonismo.
 const distance=Math.abs(pos)
 const visibility=stable?1:pos<0?1-ease((distance-.33)/.31):1-ease((distance-.44)/.29)
 const article=s.querySelector('article')
 const ink=stable?1:j===2?1-ease((distance-.35)/.22):pos<0?1-ease((distance-.31)/.25):1-ease((distance-.48)/.25)
 article.style.opacity=ink
 article.style.pointerEvents=ink<.15?'none':''
 c.style.opacity=visibility
 // En un gesto rápido, dejar que la trama se asiente incluso al soltar la rueda.
 const elapsed=Math.min(80,now-previous)
 previous=now
 if(level==null || goal<=level)level=goal
 else {
   const delay=j===2?680:980
   level=Math.max(goal-.28,Math.min(goal,level+elapsed/delay))
 }
 if(!visibility){last=-1;return false}
 if(!stable)direction=Math.sign(pos)
 const frame=Math.floor(now/112)
 if(last===level&&(tick===frame||level===1||level===0))return false
 last=level;tick=frame
 g.clearRect(0,0,w,h)
 if(level===1){g.drawImage(raw,0,0);return false}
 if(!level)return false
 const strength=Math.min(1,level*5,(1-level)*6)
 for(let row=0;row<ny;row++){
   const band=noise(Math.floor(row/3)+frame*733)
   rows[row]=(band>.84?(band-.92)*54:0)+(noise(row+frame*151)-.5)*.48
 }
 for(let i=0;i<order.length;i++){
   const [y,bias]=order[i]
   const wave=(direction<0?y-.5:.5-y)*.25+angles[i]*.82-bias*.55
   const q=offsets[i]=level+strength*(wave+(noise(i)-.5)*.22)
   d[i*4+3]=255*ease((q-.70)/.28)
 }
 if(level>.32){
   a.putImageData(pixels,0,0);g.drawImage(raw,0,0)
   g.globalCompositeOperation='destination-in';g.drawImage(m,0,0,w,h)
   g.globalCompositeOperation='source-over'
 }
 for(let [i,x,y,col,l,alpha] of cells){
   const q=offsets[i]
   if(q<=0||q>=.98)continue
   const signal=ease(q/.24)*(1-ease((q-.70)/.28))
   const row=rows[Math.floor(i/nx)], seed=noise(i+frame*1543)
   const broken=Math.abs(row)>.6
   const shift=strength*(1-ease((q-.53)/.42))
   const drift=(1-ease(q/.48))*step*(1+noise(i)*4)
   if(j===0){x-=drift*.8;y-=drift}
   else if(j===1)y+=drift*direction
   else{x+=drift*(x<w*.73?-1:1);y+=drift*.55}
   x+=Math.round(row*shift)*dx
   const glitch=seed<(broken?.78:.27)*shift
   const mark=glitch?glyphs[Math.floor(noise(i+frame*313)*glyphs.length)]:chars[l]
   g.globalAlpha=alpha*signal*(glitch?.4+.6*noise(i+frame):1)
   g.fillStyle=col;g.fillText(mark,x,y)
 }
 g.globalAlpha=1
 return level<goal || strength>.05
}}

let pending=0, idle=0
function schedule(){clearTimeout(idle);if(!pending)pending=requestAnimationFrame(draw)}
function draw(now){
pending=0;let active=false
let selected=-1, nearest=Infinity
sections.forEach((s,j)=>{
const r=s.getBoundingClientRect(),pos=(r.top+r.height/2-innerHeight/2)/r.height
if(r.bottom>0&&r.top<innerHeight){
 const distance=Math.abs(pos*r.height)
 if(Math.abs(pos)<.5 && distance<nearest){selected=j;nearest=distance}
 const phase=(j===0&&pos>=0)||(j===2&&pos<=0)?0:Math.sign(pos)*ease((Math.abs(pos)-.07)/.9)
 s.querySelector('h2').style.translate='0 '+(-phase*Math.min(54,innerHeight*.059))+'px'
 if(states[j](pos,now))active=true
}else states[j](pos,now)
})
nav.forEach((link,j)=>link.toggleAttribute('aria-current',j===selected))
if(active)idle=setTimeout(schedule,Math.min(45,112-now%112))
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
host.classList.add('live')
function init(){states=sections.map(build);schedule()}
init()



// Cada elemento empieza a revelarse cuando ya está dentro del cuadro.
if(window.gsap && window.ScrollTrigger && window.SplitText){
 gsap.registerPlugin(ScrollTrigger,SplitText)
 function entrada(element, start){
   return gsap.timeline({scrollTrigger:{
     trigger:element,start:'top '+start+'%',end:'bottom top',
     toggleActions:'play complete restart reverse'
   },defaults:{ease:'power2.out'}})
 }
 sections.forEach(s=>{
   const title=s.querySelector('h2'), copy=s.querySelector('p')
   const note=s.querySelector('aside'), signature=note.querySelector('.firma')
   // El primer título y el halo entran juntos, ya en foco.
   if(s.id!=='s0') entrada(title,s.id==='s2'?76:85).fromTo(title,
     {opacity:0,filter:'blur(7px)',clipPath:'inset(-18% 0 100% -5%)'},
     {opacity:1,filter:'blur(0px)',clipPath:'inset(-18% -5% -18% -5%)',duration:1.02})
   SplitText.create(copy,{
     type:'lines',autoSplit:true,linesClass:'linea',
     onSplit(split){
       return entrada(copy,84).fromTo(split.lines,
         {opacity:0,y:12,filter:'blur(3px)',clipPath:'inset(0 0 100% 0)'},
         {opacity:1,y:0,filter:'blur(0px)',clipPath:'inset(-15% -2% -15% -2%)',
          duration:.78,stagger:.135,ease:'power2.out'},.08)
     }
   })
   const cierre=entrada(note,88).fromTo(note,{opacity:0,filter:'blur(4px)'},
     {opacity:1,filter:'blur(0px)',duration:.82},.22)
   if(signature)cierre.fromTo(signature,{opacity:0},{opacity:1,duration:.52},.85)
 })
 ScrollTrigger.refresh()
}
/* al cambiar el tamaño se rearma una sola vez, cuando termina (en celular, la barra del navegador dispara muchos resize al scrollear) */
let rz=0;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(init,150)})
window.addEventListener('scroll',schedule,{passive:true})
})
function progress(){let r=document.getElementById('servicios').getBoundingClientRect();document.querySelector('.marcha').style.visibility=r.top<innerHeight-50&&r.bottom>0?'hidden':''}
addEventListener('scroll',progress);progress()
