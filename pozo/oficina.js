(function run(){

let visible=false, raf=0
new IntersectionObserver(([item])=>{visible=item.isIntersecting;cancelAnimationFrame(raf);if(visible)raf=requestAnimationFrame(frame)}).observe(document.querySelector('.room'))
const room=document.querySelector('.room'),portrait=document.querySelector('#portrait')

const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let px=.34,py=.45,targetX=px,targetY=py
function move(e){targetX=e.clientX/innerWidth;targetY=e.clientY/innerHeight}
addEventListener('pointermove',move,{passive:true});addEventListener('pointerdown',move,{passive:true})
const tau=Math.PI*2
function monitor(x,y,w,h,skew,tilt){
 const c=document.createElement('canvas');c.width=192;c.height=144
 Object.assign(c.style,{left:x/7.35+'%',top:y/8.90+'%',width:w/7.35+'%',height:h/8.90+'%',transform:'matrix(1,'+skew/w+','+tilt/h+',1,0,0)'})
 room.append(c);return c.getContext('2d')
}
const monitors=[monitor(70,420,106,76,-3,2),monitor(173,340,93,80,1,4),monitor(334,395,98,77,5,-4),monitor(552,350,133,99,3,5),monitor(484,458,122,96,9,1)]
const rear=[[208,239,82,66,-3,2],[321,284,109,81,1,1],[461,280,73,58,3,-1],[565,234,105,81,6,-2]]
for (const [x,y,w,h,k,m] of rear){
 const bezel=document.createElement('div')
 bezel.className='bezel'
 Object.assign(bezel.style,{left:(x-11)/7.35+'%',top:(y-11)/8.90+'%',width:(w+23)/7.35+'%',height:(h+53)/8.90+'%',transform:'matrix(1,'+k/w+','+m/h+',1,0,0)'})
 room.prepend(bezel)
 const g=monitor(x,y,w,h,k,m)
 g.canvas.className='back'
 g.canvas.style.opacity=monitors.length===7?.56:.78
 monitors.push(g)
}
let seed=19
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const lashes=Array.from({length:94},()=>[rand(),rand(),rand()])
const noise=Array.from({length:500},()=>rand()-.5)
function eye(g,t,index){
 const pos=g.canvas.getBoundingClientRect(),dx=px*innerWidth-pos.left-pos.width/2,dy=py*innerHeight-pos.top-pos.height/2
 const atten=Math.hypot(dx,dy,innerWidth*.25)
 const cx=99+dx/atten*43,cy=68+dy/atten*19
 const open=Math.min(1,Math.abs((t+index*1.37)%6.6-3)*8)
 const red='#ff4726',black='#100101'
 const path=(s,col,width=0)=>{let p=new Path2D(s);if(width){g.strokeStyle=col;g.lineWidth=width;g.stroke(p)}else{g.fillStyle=col;g.fill(p)}}
 function lid(a,up){
   let spread=Math.pow(Math.sin(Math.PI*a),.8)
   return 82+9*a+spread*(up?-49*open-4:22*open+2)-6*Math.sin(2.9*a)
 }
 function edge(up){let list=[];for(let n=0;n<=86;n++){let a=n/86;list.push([8+a*176,lid(a,up)+noise[n]*1.7])}return list}
 const top=edge(true),bottom=edge(false)
 path('M0 73Q70 -14 139 22L192 42 192 86 171 53Q95 -13 0 73',red)
 path('M21 60 Q72 14 131 27L173 53 117 30 110 44 99 27Q63 25 21 60',red)
 path('M65 117 Q146 117 180 82L176 104 146 103 127 136 77 138 111 126Z',red)
 for(const up of [true,false])for(const [a,l,k] of lashes){
    let x=8+a*176,y=lid(a,up)+(up?-4:4),w=(a-.61)*33-6,h=(up?-1:1)*(6+l*21)*Math.sin(Math.PI*a)
    path('M'+x+' '+y+'q'+w*.42+' '+h*.27+' '+(w+6*k)+' '+h+'q'+(-w*.48)+' '+(-h*.23)+' '+(-w-6*k+1.3)+' '+(-h),a>.68&&k<.6?black:red)
 }
 const gap=new Path2D('M'+top.join('L')+'L'+bottom.reverse().join('L')+'Z')
 g.fillStyle=red;g.fill(gap);g.save();g.clip(gap)
 path('M0 85L48 38 56 107Z M165 63L185 91 151 97Z',black)
 const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()}
 dot(cx,cy,44,black)
 for(let n=0;n<204;n++){
   let a=n*tau/204,r=38+noise[n]*5,s=20+noise[n+204]*14
   const P=(ang,d)=>[cx+Math.cos(ang)*d,cy+Math.sin(ang)*d]
   if(Math.sin(a)>.1+noise[n]*.48||Math.cos(a)<-.63)
    path('M'+P(a,s)+'L'+P(a,r)+'L'+P(a+.054,r)+'L'+P(a+.032,s+5),red)
 }
 dot(cx,cy,15,black)
 path('M'+(cx-35)+' '+(cy-9)+'l19 -8 4 9 -9 9 -12 -2Z','#ff9a67')
 dot(cx-14,cy-15,3.7,'#ffbf83')
 g.restore()
 for(let i=0;i<400;i++){
   let x=(noise[i]+.5)*192,y=(noise[i+51]+.5)*144
   g.fillStyle=i%4?black:red;g.fillRect(x,y,1+i%3,1+i%2)
 }
}
const lines=['SYS / VERMELION','int main(void) {','  if (signal == 0) return;','  read(input, buf, 64);','  while (awake) {','    render(frame++);','    wait(0x0010);','  }','  return 0;','}','// OTRA VEZ, EL FUTURO.','>> READY_','C:/ STUDIO/ARCHIVE/','// UN LUGAR PARA VOLVER','> LOAD TRACES','PASS 01 ... OK','> 100101 011001 010101']
const middleMessages=["PRIMERO LA PATRIA","DESPUES EL MOVIMIENTO","Y LUEGO LOS HOMBRES"]
function code(g,t,j){
 const middle=j>=1 && j<=3
 // Tres comentarios atraviesan la fila juntos, una vez por ciclo.
 const s=middle?16*((t+1)%16):t*19+j*88
 const row=Math.floor(s/8)
 g.font='bold 9px monospace'
 for(let i=0;i<20;i++){
  const k=(i+row+(middle?j*11:0))%lines.length,y=i*8-s%8
  const comment=middle && i+row===18
  g.fillStyle=comment || k%5?'#ff3314':'#ffa568'
  g.fillText(comment?'// '+middleMessages[j-1]:lines[k],4,y,comment?113:188)
  if(k%4)g.fillText(((k+1)*78213).toString(16).toUpperCase()+' '+((k+27)*12243).toString(16),121,y)
 }
}
const stamp=document.createElement('canvas');stamp.width=50;stamp.height=55
const sg=stamp.getContext('2d',{willReadFrequently:true})
function prepare(){
 sg.drawImage(portrait,128,95,770,910,0,0,50,55)
 const im=sg.getImageData(0,0,50,55),d=im.data
 for(let i=0;i<d.length;i+=4){
   const x=i/4%50,y=Math.floor(i/200),l=(d[i]+2*d[i+1]+d[i+2])/4
   const on=l<230&&l>149+(24-x)*1.9+noise[(i/4)%475]*18&&Math.hypot((x-25)/24,(y-27)/29)<1
   d[i]=on?255:10;d[i+1]=on?47:0;d[i+2]=on?13:0
 }
 sg.putImageData(im,0,0)
}
const label=document.createElement('canvas')
label.width=192;label.height=26
const ink=label.getContext('2d')
ink.font='900 26px monospace';ink.fillStyle='#ff3514'
ink.fillText('TED KACZYNSKI',4,22,184)
function interference(g,t){
 const beat=Math.floor(t*7), burst=Math.sin(t*9.2)>.72
 g.save()
 g.globalAlpha=.84
 for(let row=0;row<26;row+=3){
   const offset=noise[(beat*13+row)%500]
   const shift=Math.round(offset*(burst?48:14))
   const cut=14+Math.floor((.5+noise[(beat*7+row)%500])*110)
   const gap=burst?54:34
   if(offset<-.38)continue
   g.drawImage(label,0,row,cut,3,shift,114+row,cut,3)
   g.drawImage(label,cut+gap,row,192-cut-gap,3,cut+gap-shift,114+row,192-cut-gap,3)
 }
 for(let n=0;n<9;n++){
  const k=(beat*31+n*7)%490
  g.fillRect(5+160*(noise[k]+.5),118+17*(noise[k+1]+.5),4+20*(noise[k+2]+.5),2)
 }
 g.restore()
}
function record(g,t){
 g.imageSmoothingEnabled=false
 const phase=t%1.95, band=phase*89
 for(let y=0;y<55;y++){
  const gap=Math.abs(band-y)<4
  const jump=gap?Math.round(8*Math.sin(y*.45+t*4))*2:0
  g.drawImage(stamp,0,y,50,1,47+jump,2+y*2,100,2)
 }
 g.fillStyle='#fc300c'
 g.font='900 27px monospace';g.fillText('11',6,24);g.fillText('4',166,24)
 for(let n=0;n<31;n++){
  if(Math.sin(n*23+t*3)>.6)continue
  g.fillRect(6+(n%10)*5,n<10?38:n<20?72:91,4,3+n%5)
 }
 g.font='900 25px monospace';g.fillText('04',152,52)
 interference(g,t)
}
function crt(g,t,j){
 g.fillStyle='#100000';g.fillRect(0,0,192,144)
 if(j===0||j===4||j===6)eye(g,t,j)
 else if(j===7){
   const r=g.canvas.getBoundingClientRect()
   const over=targetX*innerWidth>=r.left-7 && targetX*innerWidth<=r.right+7 && targetY*innerHeight>=r.top-7 && targetY*innerHeight<=r.bottom+7
   if(over || t%11>3.6 && t%11<5.7)record(g,over?t:.11+t%11-3.6)
   else code(g,t,j)
 }
 else code(g,t,j)
 g.fillStyle='#13000045';for(let y=0;y<144;y+=3)g.fillRect(0,y,192,1)

 const light=g.createRadialGradient(96,67,42,96,67,119)
 light.addColorStop(0,'#f3000012');light.addColorStop(1,'#0d0000ad');g.fillStyle=light;g.fillRect(0,0,192,144); g.globalCompositeOperation="screen";g.filter="blur(3px)";g.globalAlpha=.62;g.drawImage(g.canvas,0,0);g.filter="none";g.globalAlpha=1;g.globalCompositeOperation="source-over"
}
let last=-100
function frame(now){
 if(now-last>40 && (visible || now===0)){
  last=now;px+=(targetX-px)*.37;py+=(targetY-py)*.37
  monitors.forEach((g,j)=>crt(g,reduced.matches?4.7:now/1000,j))
 }
 if(!reduced.matches && visible && now)raf=requestAnimationFrame(frame)
}
portrait.decode().then(()=>{prepare();frame(0);window.done=true})
reduced.addEventListener('change',()=>{if(!reduced.matches)requestAnimationFrame(frame)})
})();
(function canales(){
 const links=document.querySelectorAll('.redes a'),dest=document.querySelector('.destino')
 function update(a){
  dest.textContent=a?a.dataset.label:''
  for(const link of links)link.toggleAttribute('data-on',link===a)
 }
 for(const a of links){
  a.onpointerenter=a.onfocus=()=>update(a)
  a.onpointerleave=a.onblur=()=>update(null)
 }
})()