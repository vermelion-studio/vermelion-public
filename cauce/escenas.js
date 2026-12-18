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
title.style.left=Math.max(.025*vw,vw-.95*W*.552-title.offsetWidth*1.13-.01*vw)+'px'
title.querySelector('em').style.paddingLeft='3vw'
}
}else{s.querySelector('h2').removeAttribute('style')}
const step=innerWidth<700?5:7,m=document.createElement('canvas'),nx=m.width=Math.ceil(w/step),ny=m.height=Math.ceil(h/(step*1.38)),a=m.getContext('2d'),dx=w/nx,dy=h/ny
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
if(L>21){let boost=Math.min(3.3,1.5+60/L)
cells.push([i,x*w,y*h,'rgb('+[r,green,b].map(n=>Math.min(255,Math.round(n*boost))).join(',')+')',Math.floor(7*Math.sqrt(L/255))])}
}
g.font='bold '+Math.round(dy)+'px Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.imageSmoothingEnabled=false
const offsets=new Float32Array(nx*ny),angles=new Float32Array(nx*ny)
for(let i=0;i<angles.length;i++){
const x=(i%nx+.5)/nx,y=(Math.floor(i/nx)+.5)/ny
angles[i]=j===0?.26*(.45-radial[i])+.04*Math.sin(14*y+7*x):j===1?.21*(.5-x)+.055*Math.sin(13*x-8*y):.18*(.5-Math.abs(x-.74))+.022*Math.floor(y*11)-.13
}
g.drawImage(raw,0,0);let last=1
return (pos,ht)=>{
if((j===0&&pos>=0)||(j===2&&pos<=0)){if(last!==1){g.clearRect(0,0,w,h);g.drawImage(raw,0,0);last=1}return}
let p=1-ease((Math.abs(pos)-.11)/.86)
if(last===p)return
last=p


g.clearRect(0,0,w,h)
if(p>=.999){g.drawImage(raw,0,0);return}
for(let i=0;i<order.length;i++){
let [y,bias]=order[i]
let q=offsets[i]=p-.29+(pos<0?y-.5:.5-y)*.42+angles[i]-bias*.47
d[i*4+3]=255*ease((q-.18)/.16)
}
a.putImageData(pixels,0,0);g.drawImage(raw,0,0);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0,w,h);g.globalCompositeOperation='source-over'
for(let [i,x,y,col,l] of cells){
let q=offsets[i];if(q<0||q>.34)continue
const travel=(1-ease(q/.29)),seed=(i*317%991)/991
const drift=travel*step*(2+seed*7)
if(j===0){x-=drift*.8;y-=drift*(.5+seed)}
else if(j===1){y+=drift*(pos>0?1:-1);x+=Math.sin(y*.025)*drift*.35}
else{x+=drift*(x<w*.73?-1:1);y+=drift*.55}
g.globalAlpha=ease(q/.1)*ease((.34-q)/.16);g.fillStyle=col;g.fillText(chars[Math.max(0,l-Math.floor(Math.max(0,.14-q)*26))],x,y)
}g.globalAlpha=1
}}

function draw(){
sections.forEach((s,j)=>{
const r=s.getBoundingClientRect(),pos=(r.top+r.height/2-innerHeight/2)/r.height
nav[j].toggleAttribute('aria-current',Math.abs(pos)<.5)
if(r.bottom>0&&r.top<innerHeight){
 const phase=(j===0&&pos>=0)||(j===2&&pos<=0)?0:Math.sign(pos)*ease((Math.abs(pos)-.07)/.9)
 s.querySelector('h2').style.translate='0 '+(-phase*Math.min(54,innerHeight*.059))+'px'
 states[j](pos)
}
})}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
host.classList.add('live')
function init(){states=sections.map(build);draw()}
init()
function lava(){
 const hero=document.getElementById('inicio'),flow=new Image()
 flow.src='piezas/lava-larga.jpg'
 flow.alt=''
 flow.style.cssText='position:absolute;z-index:7;pointer-events:none;max-width:none;display:none'
 const shade=document.createElement('div');shade.style.cssText='position:absolute;pointer-events:none;z-index:6;left:0;right:0;background:linear-gradient(transparent,black)';document.body.append(shade,flow)
 const first=sections[0],art=first.querySelector('figure')
 function layout(){
 const w=hero.clientWidth,h=hero.offsetHeight,mobile=w<760
 const ext=mobile?w*2.8:Math.max(w,h*1.5)*.9,left=mobile?w*.5-ext*.6:w-ext+w*.012
 const start=mobile?-.04*w:(h-ext/1.5)*.62-h+ext/3
 const overlap=mobile?.04*h:Math.min(.16*h,-start*.88)
 Object.assign(shade.style,{top:(h-overlap)+'px',height:(overlap+1)+'px'});Object.assign(flow.style,{top:(h+start)+'px',left:left+'px',width:ext+'px',height:'auto',maskImage:'linear-gradient(transparent '+(-start-overlap)+'px,black '+(-start+(mobile?.12*h:0))+'px,transparent '+(.59*h-start)+'px)'})
 }
 function paint(){
 const t=(innerHeight-host.getBoundingClientRect().top)/innerHeight
 const on=t>0&&t<1&&scrollY>0
 shade.style.display=on?'block':'none';shade.style.opacity=ease(t/.09);flow.style.display=on?'block':'none'
 host.style.background=on?'transparent':'black'
 if(!on){art.style.maskImage='';return}
 flow.style.opacity=(innerWidth<760?.28:.81)*ease(t/.09)*(1-ease((t-.36)/.63))
 art.style.maskImage='linear-gradient(transparent,black '+Math.max(.01,34*(1-ease((t-.47)/.5)))+'%)'
 }
 layout();paint();addEventListener('resize',layout);addEventListener('scroll',paint,{passive:true})
}
lava()


window.addEventListener('resize',init)
window.addEventListener('scroll',draw,{passive:true})
})
function progress(){let r=document.getElementById('servicios').getBoundingClientRect();document.querySelector('.marcha').style.visibility=r.top<innerHeight-50&&r.bottom>0?'hidden':''}
addEventListener('scroll',progress);progress()
