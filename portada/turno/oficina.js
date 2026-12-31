import {Boton,sueltos} from './boton.js?v=5'
const $=s=>document.querySelector(s),cl=x=>Math.max(0,Math.min(1,x)),sm=x=>cl(x)**2*(3-2*cl(x)),tau=2*Math.PI;
let seed=19
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const lashes=Array.from({length:94},()=>[rand(),rand(),rand()])
const noise=Array.from({length:500},()=>rand()-.5)
function eye(g,t,index,px,py,pos){
 const dx=(index===14?-1:1)*(px*innerWidth-pos.left-pos.width/2),dy=py*innerHeight-pos.top-pos.height/2
 const atten=Math.hypot(dx,dy,innerWidth*.25)
 const cx=99+dx/atten*43,cy=68+dy/atten*19
 const cycle=(t+index*1.37)%6.6-3;
 const open=sm((Math.abs(cycle)-.024)*(cycle<0?11:5.6))*(index===12?.74:.97);
 const tint=['#ee5c32','#ff5224','#fd471e'][index-12]
 const red=tint,black='#100101'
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
 // Pliegue superior, esclerótica y capilares.
 const shade=g.createLinearGradient(0,30,0,110)
 shade.addColorStop(0,'#250100');shade.addColorStop(.42,red);shade.addColorStop(.67,'#ff9865');shade.addColorStop(1,'#771505')
 g.fillStyle=shade;g.fillRect(0,0,192,144)
 for(let i=0;i<34;i++){
   const side=i%2?1:-1,x=96+side*89,y=75+noise[i]*55
   path('M'+x+' '+y+'q'+(-side*22)+' '+noise[i+30]*17+' '+(-side*(34+i*.6))+' '+noise[i+21]*22,'#5e0a0655',.55)
 }
 const radius=index===12?38:42
 dot(cx,cy,radius,black)
 dot(cx,cy,radius-3,'#5e1006')
 for(let n=0;n<204;n++){
   let a=n*tau/204,r=radius-4+noise[n]*4,s=16+noise[n+204]*10
   const P=(ang,d)=>[cx+Math.cos(ang)*d,cy+Math.sin(ang)*d]
   if(Math.sin(a)>.1+noise[n]*.48||Math.cos(a)<-.63)
    path('M'+P(a,s)+'L'+P(a,r)+'L'+P(a+.054,r)+'L'+P(a+.032,s+5),red)
 }
 for(let i=0;i<310;i++){
   const a=tau*i/310,r=radius-6+noise[i]*6
   g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)
   g.lineTo(cx+Math.cos(a+.025)*(16+noise[i]*7),cy+Math.sin(a+.025)*(16+noise[i]*7))
   g.strokeStyle=i%4?'#190000ab':'#ff9b6190';g.lineWidth=.48;g.stroke()
 }
 dot(cx,cy,15+1.6*Math.sin(t*1.4+index),black)
 const glare='#ffe1b5cd'
 for(let j=0;j<2;j++)g.fillStyle=glare,g.fillRect(cx-12+j*7,cy-14,5,8)
 path('M'+(cx-35)+' '+(cy-9)+'l19 -8 4 9 -9 9 -12 -2Z','#ff9a67')
 dot(cx-14,cy-15,3.7,'#ffbf83')
 g.restore()
 for(const up of [true,false]) {
   for(let i=0;i<6;i++){
     g.beginPath()
     for(let k=0;k<120;k++){
       const a=k/119, y=lid(a,up)+(up?-1:1)*(2+i+Math.sin(a*3.14)*i*1.7)
       g.lineTo(8+a*176,y)
     }
     g.strokeStyle=i===0?'#130000':'#fa471322';g.lineWidth=i===0?2:.9;g.stroke()
   }
 }
 for(let i=0;i<400;i++){
   let x=(noise[i]+.5)*192,y=(noise[i+51]+.5)*144
   g.fillStyle=i%4?black:red;g.fillRect(x,y,1+i%3,1+i%2)
 }
}

export function oficina(fin, lienzo, quieto) {
const room=fin.querySelector('.room'), tele=fin.querySelector('dialog'), ctxTele=tele.querySelector('canvas').getContext('2d')
let selected=-1,tx=.48,ty=.48,px=tx,py=ty,prog=0,brand='',sinModelo=false;
const fallbackImg=new Image();
const cta=fin.querySelector('.pregunta')
let charla=false;
cta.onpointerenter=cta.onfocus=()=>charla=true;
cta.onpointerleave=cta.onblur=()=>charla=false;
const events=[];
function log(text){
 events.push([new Date().toTimeString().slice(0,8),text]);
 if(events.length>7)events.shift()
}
log('connection established')
function identidad(){
 brand=fin.dataset.nombre||''
 fin.querySelector('.nota span').textContent=brand||'anon'
 const msg=brand?'Hola, quiero hablar de '+brand+'.':'Hola, quiero contarles mi proyecto.'
 for(const a of [cta,fin.querySelector('.redes a')])a.href='https://wa.me/5491154704701?text='+encodeURIComponent(msg)
}
identidad()
let timer;
new MutationObserver(()=>{identidad();clearTimeout(timer);timer=setTimeout(()=>log(brand||'anon'),650)}).observe(fin,{attributes:true,attributeFilter:['data-nombre']})
const labels=['Hora local','Archivo de correspondencia','Salvapantallas','Operación nocturna','Señal perdida','Sesión anterior','Cinta de la ruta','Hilo archivado','Borradores','Caída libre','Registro de actividad','Campo residual','Pupila III','Pupila I','Pupila II']
const coords=[[657,225,64,45,0],[773,186,92,73,0],[933,224,61,46,0],[1051,214,66,55,-2],[249,270,49,41,1],[1452,257,82,74,-3],[310,390,78,64,-1],[560,342,116,94,0],[450,432,120,86,-1],[751,406,119,92,3],[1005,351,141,111,2],[933,478,138,104,4],[1295,365,55,45,2],[87,475,164,148,-7],[1372,527,174,151,7]]
const screens=coords.map(([x,y,w,h,a],j)=>{
let el=document.createElement('canvas');el.width=384;el.height=288;const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','Ampliar '+labels[j]);btn.append(el)
Object.assign(btn.style,{left:x/16.72+'%',top:y/9.41+'%',width:w/16.72+'%',height:h/9.41+'%',transform:'rotate('+a+'deg)'})
btn.onclick=()=>zoom(j)
room.append(btn);return el.getContext('2d')})
const entradasV=[
 ['El futuro llegó','hace rato.'],
 ['Usted está aquí','para siempre.']
]
const mensajesV=[
 'actividad humana: 0','la máquina sigue trabajando.',
 'última conexión: mañana.','no apague el equipo.',
 'su presencia ya no es necesaria.','esperando instrucciones...',
 '¿seguís ahí?','sesión restaurada.'
]
let inicioV=null
function zoom(j){
 if(j===8&&!quieto)inicioV=performance.now()/1000
 selected=j
 tele.setAttribute('aria-label',labels[j])
 ctxTele.drawImage(screens[j].canvas,0,0)
 tele.showModal()
}
// Sólo en el monitor ampliado, una entrada de caché por toque.
const rastros=['.../cache/k-punk/06...','.../borderlinecarlito.blog...']
let rastro=0, hasta=0, borrar
function ampliar(){
 if(selected<0)return
 ctxTele.drawImage(screens[selected].canvas,0,0)
 if(selected!==8 || performance.now()>=hasta)return
 ctxTele.fillStyle='#210402'
 ctxTele.fillRect(14,245,208,28)
 ctxTele.font='16px VT323'
 ctxTele.fillStyle='#bc6547'
 ctxTele.fillText(rastros[(rastro-1)%rastros.length],18,265,200)
}
tele.onclick=e=>{
 if(selected===8 && e.target===ctxTele.canvas){
   const {left,top,width,height}=e.target.getBoundingClientRect()
   const x=(e.clientX-left)/width, y=(e.clientY-top)/height
   if(x>=.03 && x<.39 && y>.845 && y<.96){
     rastro++
     hasta=performance.now()+1450
     ampliar()
     clearTimeout(borrar)
     borrar=setTimeout(ampliar,1460)
     return
   }
 }
 tele.close()
}
tele.onclose=()=>{selected=-1;hasta=0;clearTimeout(borrar)}
let moved=performance.now();const gaze=[[.5,.5],[.5,.5],[.5,.5]];function apuntar(e){moved=performance.now();tx=e.clientX/innerWidth;ty=e.clientY/innerHeight}
addEventListener('pointermove',apuntar,{passive:true})
addEventListener('pointerdown',apuntar,{passive:true})
// Fondos tramados una sola vez para conservar el grano entre cuadros.
function negativo(w,h,pintar){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d')
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const pol=(color,...pts)=>{
   g.beginPath()
   for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
   g.closePath();g.fillStyle=color;g.fill()
 }
 pintar(g,rect,pol)
 for(let i=0;i<w*h*.7;i++)rect(rand()*w,rand()*h,1,1,rand()>.5?'#ff9a6330':'#07000058')
 return c
}
const bosque=negativo(384,288,(g,rect,pol)=>{
 const sky=g.createLinearGradient(0,0,0,288)
 sky.addColorStop(0,'#541009');sky.addColorStop(.47,'#ff5524');sky.addColorStop(.8,'#400702');sky.addColorStop(1,'#110000')
 rect(0,0,384,288,sky)
 for(let j=0;j<3;j++){
   const color=['#b42b11','#791708','#420a04'][j]
   for(let x=0;x<384;x++)rect(x,95+22*j+16*Math.sin(x*.019+j)+9*Math.cos(x*.038)+rand()*6,1,99,color)
 }
 function pino(x,y,h,color){
   rect(x-h*.012,y-h,h*.023,h,color)
   for(let i=0;i<52;i++){
     const a=i/64,b=y-h+a*h,r=(.04+rand()*.15)*a*h
     pol(color,x,b-h*.09,x-r,b+rand()*h*.08,x,b,x+r*.91,b+rand()*h*.07)
   }
 }
 for(let i=0;i<120;i++)pino(rand()*384,176+rand()*15,22+rand()*90,'#280400')
 rect(0,185,384,38,'#571007')
 rect(177,142,84,45,'#350601')
 pol('#100100',165,148,197,119,237,119,271,148)
 rect(241,115,6,23,'#140100')
 for(let y=150;y<185;y+=5)rect(178,y,82,1,'#a42a08')
 rect(188,156,17,30,'#080000')
 pol('#1a0201',0,177,80,184,148,198,296,182,384,158,384,288,0,288)
 for(let i=0;i<220;i++)rect(rand()*384,210+rand()*33,rand()*52,1,'#df391529')
 for(const x of [9,37,74,99,141,283,305,351,383])pino(x,194+rand()*36,136+rand()*137,'#100100')
})
const comentarios = new Map([
 [7,'PRIMERO LA PATRIA'],
 [9,'DESPUÉS EL MOVIMIENTO'],
 [10,'Y LUEGO LOS HOMBRES']
])
const codigo = [
 'static void restore(Frame *f) {',
 '  unsigned i = f->cursor;',
 '  while (i < f->length) {',
 '    char c = f->buffer[i++];',
 '    if (!c) break;',
 '    putchar(c);',
 '    wait_ms(16);',
 '  }',
 '  f->cursor = i;',
 '}',
 'int main(void) {',
 '  Frame f = load_last();',
 '  if (!f.buffer) return 1;',
 '  while (online()) {',
 '    restore(&f);',
 '    if (eof(&f)) rewind_frame(&f);',
 '    wait_ms(120);',
 '  }',
 '  return 0;',
 '}'
]
function linea(g,texto,y,color){
 g.font='500 8.5px "JetBrains Mono"'
 g.fillStyle=color
 g.fillText(texto,8,y,176)
}
const draw=(g,j,t)=>{
g.setTransform(2,0,0,2,0,0);g.fillStyle='#110100';g.fillRect(0,0,192,144)
let ink=['#ff8252','#f64820','#ff3114','#f86529','#983110','#eb5028','#df3616','#ff7441','#ff3818','#ff3011','#ff5621','#ff502c','#bc3112','#ff4923','#ff461b'][j]
const txt=(s,x,y,f=12,color=ink)=>{g.fillStyle=color;g.font=f+'px VT323';g.fillText(s,x,y,187-x)}
const rule=(y,x=9,w=173)=>{g.fillStyle=ink;g.fillRect(x,y,w,.65)}
const box=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
const blink=t%1<.6?'█':''
if(j===0){
 const hora=new Date().toLocaleTimeString('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hour12:false})
 txt('BUENOS AIRES          UTC−03',9,19);rule(26);txt(hora.slice(0,5),9,87,66);txt(hora.slice(-2),149,87,27);rule(105);txt('V.    HORA LOCAL',9,124)
}
if(j===1){
txt('A:/ ARCHIVE           04/95',8,17);rule(22);['correspondence','industrial_society.txt','cabin_01.bmp','███████.doc','readme'].forEach((s,i)=>{let active=i===Math.floor(t/4)%5;if(active)box(7,30+i*16,178,16);txt('0'+(i+1)+'  '+s,10,42+i*16,13,active?'#130200':ink)});rule(117);txt('ACCESS DENIED',9,132)}
if(j===2){for(let i=12;i>=0;i--){let n=t-i*.08;box(6+155*(.5+.5*Math.sin(n*.84)),6+106*(.5+.5*Math.cos(n*1.41)),23,23,'rgb('+Math.round(245*Math.exp(-.25*i))+',18,5)')}}
if(j===3){txt('OP. 03       /     AUTO',9,17);rule(23);['pedido ingresado','stock actualizado','retiro confirmado','etiqueta lista','cliente notificado'].forEach((s,i)=>{if(i<=Math.floor(t%8))txt('0'+i+'  '+s,8,42+14*i,13)});box(6,115,179,21);txt('actividad humana: 0',12,130,15,'#120000')}
if(j===4){for(let i=0;i<1300;i++)box(rand()*192,rand()*144,rand()*6,1,'#522217');box(51,59,91,25,'#100100');txt('NO SIGNAL',58,77,17)}
if(j===5&&charla){txt('> establishing',9,58,17);txt('human connection'+blink,9,83,18)}else if(j===5){txt('> session restored',8,20,14);txt('¿seguís',9,73,40);txt('ahí?',10,108,40);if(blink)box(81,89,14,20);rule(124)}
if(j===6){
 // Cinta de una cámara fija. Un auto pasa fuera de cuadro.
 const paso=(t%17)/17
 g.drawImage(bosque,0,0,192,144)
 const luz=sm((paso-.43)*9)*(1-sm((paso-.57)*9))
 if(luz>0){
   const x=(paso-.43)*970-16
   const haz=g.createRadialGradient(x,92,1,x,92,63)
   haz.addColorStop(0,'#ff9955ac');haz.addColorStop(1,'#f7370000')
   g.save();g.globalAlpha=luz;g.globalCompositeOperation='screen'
   g.translate(x,94);g.scale(1,.34);g.translate(-x,-94)
   box(0,0,192,160,haz);g.restore()
 }
 if(paso<.54||paso>.78){
   box(109,77,8,7,'#ffb36a');box(112,77,1,7,'#431104')
   box(109,80,8,1,'#431104')
   const halo=g.createRadialGradient(113,80,0,113,80,20)
   halo.addColorStop(0,'#ff7b3c88');halo.addColorStop(1,'#ff4a0000')
   box(92,61,42,42,halo)
 }
 for(let i=0;i<150;i++)box(rand()*192,rand()*144,rand()*2,.6,'#ffd4ac4a')
 if(paso<.12)txt('LINCOLN  /  MT',10,19,12,'#ffad74')
 txt('SP',10,132,12,'#ff9056')
 txt('02:53:'+String(Math.floor(t)%60).padStart(2,'0'),138,132,12,'#ff9558')
}
if(j===7){let alt=t%16>8;txt('anon                 03:41:07',8,19,12);rule(24);txt(alt?'> i miss the internet':'> alguien sigue acá?',8,45,16);txt('anon                 03:41:12',8,73);rule(79);txt(alt?"> you're on it":'> desde cuándo?',8,98,16);txt(alt?'> exactly':'[ hilo archivado ]',8,128,14)}
if(j===8){
 // Dos entradas de 10 s, separadas por una señal breve y un cursor en espera.
 if(inicioV===null)inicioV=t
 const reloj=Math.max(0,t-inicioV)
 const vuelta=Math.floor(reloj/17)
 const u=reloj%17
 const principal=u<10
 const edad=principal?u:u-10
 const mensaje=principal?entradasV[vuelta%2].join(' '):mensajesV[vuelta%mensajesV.length]
 const espera=!quieto && edad>=(principal?7.5:4.1)
 const letras=quieto?mensaje.length:Math.floor(edad*(principal?16:22))
 const comentario='  // '+(espera?'':mensaje.slice(0,letras))
 const fase=Math.floor(edad*2)
 for(let i=0;i<12;i++){
   const y=13+i*9
   if(i===6){
     linea(g,comentario,y,'#ffae79')
     if((espera||letras<mensaje.length)&&blink)box(8+g.measureText(comentario).width,y-7,4,8,ink)
   }else{
     const indice=(i-(i>6?1:0)+vuelta*5+(principal?0:10))%codigo.length
     linea(g,codigo[indice],y,i===fase%12?'#ff7846':'#ed4524')
   }
 }
 rule(120)
 txt('0 comentarios',9,133,11,ink)
 if(brand)txt(brand.slice(0,13),115,133,11,ink)
}
if(j===9){
 // Tomar el mismo cuadro WebGL antes de que el navegador libere el buffer.
 const src=sinModelo?fallbackImg:lienzo
 if(src.width&&src.height){
 const h=Math.min(src.height,src.width*.75)*(sinModelo?0.52:0.95)
 g.drawImage(src,(src.width-h*4/3)/2,(src.height-h)/2,h*4/3,h,0,0,192,144)
 }
}
if(j===10){
 txt('SYSLOG / 001          LOCAL',7,16);rule(22)
 events.forEach(([time,action],i)=>txt(time+' '+action,7,37+12*i,11))
 txt('> '+blink,8,133,14)
}
if(j===11){for(let z=0;z<38;z++)for(let x=3;x<192;x+=2){const k=Math.sin(x*.045+t*.6+z*.095);box(x,35+z*1.65+Math.cos(x*.045+z*.13-t*.34)*18+22*k,1.35,1,ink)}txt('RESIDUAL',8,135)}
if(j>=12){
 const r=(j===selected?ctxTele:g).canvas.getBoundingClientRect(),k=[.07,.53,.22][j-12],v=gaze[j-12],idle=performance.now()-moved>5800
 v[0]+=((idle?(r.left+r.width/2)/innerWidth:tx)-v[0])*k
 v[1]+=((idle?(r.top+r.height/2)/innerHeight:ty)-v[1])*k
 px=v[0];py=v[1];g.save();if(j===14){g.translate(192,0);g.scale(-1,1)}eye(g,t*(j===12?.52:1),j,px,py,r);g.restore()}
// La misma fila física de la oficina original, de izquierda a derecha.
if(comentarios.has(j)){
 const fase=quieto?2.5:t%16
 if(fase<5){
   const y=132-fase*12
   g.save()
   g.globalAlpha=sm(fase/.55)*sm((5-fase)/.55)
   box(0,y-17,192,29,'#160100ed')
   linea(g,codigo[j],y-9,'#c73517')
   linea(g,'// '+comentarios.get(j),y,'#ff995b')
   linea(g,codigo[j+1],y+9,'#db4022')
   g.restore()
 }
}
const grad=g.createRadialGradient(93,70,39,94,70,119);grad.addColorStop(0,'#ff24000c');grad.addColorStop(1,'#0a0000d0');g.fillStyle=grad;g.fillRect(0,0,192,144)
for(let y=0;y<144;y+=2)box(0,y,192,.6,'#12000080')
box(0,t*17%150,192,2,'#ffb69913')
// Persistencia del fósforo y reflejo en el cristal convexo.
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.18
 g.drawImage(g.canvas,-.55,0,193,144)
 g.restore()
 g.fillStyle='#ffe4c312';g.beginPath();g.ellipse(51,10,68,12,-.18,0,tau);g.fill()
}
const type=fin.querySelector('h2 canvas'),ctx=type.getContext('2d'),cells=[]
// Una sola rasterización del alfabeto para toda la superficie.
const atlas=document.createElement('canvas')
atlas.width=192;atlas.height=40
const tinta=atlas.getContext('2d')
function letters(){
tinta.font='700 15px "JetBrains Mono"'
for(const [i,l] of [...' .:+oVERM#%@'].entries()){
 tinta.fillStyle='#f5f0e7';tinta.fillText(l,16*i+2,15)
 tinta.fillStyle='#ff381b';tinta.fillText(l,16*i+2,35)
}
// Se lee en un lienzo aparte, en memoria: leer el de la pantalla frenaba la página.
const lona=document.createElement('canvas');lona.width=1500;lona.height=620
const lee=lona.getContext('2d',{willReadFrequently:true})
lee.font='900 369px Archivo';lee.letterSpacing='-19px';lee.fontStretch='expanded'
for(const [i,str] of ['otra vez,','el futuro.'].entries()){lee.save();lee.scale(1485/lee.measureText(str).width,.97);lee.fillText(str,0,270+i*325);lee.restore()}
const pix=lee.getImageData(0,0,1500,620).data
for(let y=7;y<620;y+=12)for(let x=4;x<1500;x+=8)if(pix[(y*1500+x)*4+3]>110)cells.push([x,y,rand()])
}
function title(n,t){
ctx.clearRect(0,0,1500,620)
for(const [x,y,h] of cells){
let phase=cl((n-.4)*3.8-.68*x/1500-.28*h-.2*y/620)
if(phase<.02)continue
let z=.5+.5*Math.sin(x*.012+y*.012+Math.sin(y*.026+t*.4)*2+t*.45)
ctx.globalAlpha=cl(phase*1.6)
const glyph=Math.floor((3+z*8)*(.4+phase*.6))
ctx.drawImage(atlas,glyph*16,phase<.29?20:0,16,20,Math.round(x-6+(1-phase)**2*(900-x*.18+h*210)),Math.round(y-9+(1-phase)*Math.sin(x*.004+y*.005)*100),16,20)
}ctx.globalAlpha=1
}

const pregunta=fin.querySelector('.canales'), encabezado=fin.querySelector('.encabezado')
const piezas=[pregunta,fin.querySelector('footer'),fin.querySelector('.humano')]
const nota=fin.querySelector('.nota'),hola=fin.querySelector('.llegada'),titular=fin.querySelector('h2')
let last=-200, lastType=-200, anterior=-1, alto, ancho, movil, preparar=true
const mide=()=>{
 ancho=fin.clientWidth;alto=fin.clientHeight;movil=ancho<=alto
 preparar=true
}
/* La barra de arriba y los botones: ./boton.js */
const arriba=[...encabezado.querySelectorAll('b,span,a')].map(e=>new Boton(e,{fijo:e.tagName!=='A'}))
const abajo=[new Boton(cta,{cuadro:true}),...[...fin.querySelectorAll('.redes a,footer a')].map(e=>new Boton(e))]
sueltos([...document.querySelectorAll('.cmd')])
let topOn=false,pieOn=false
function medidaBotones(){
 for(const b of [...arriba,...abajo])b.mide()
}
function prende(p){
 const a=p>.3,b=p>.84
 if(a!==topOn){topOn=a;arriba.forEach((q,i)=>a?q.aparece(i*.12):q.oculta())}
 if(b!==pieOn){pieOn=b;abajo.forEach((q,i)=>b?q.aparece(i?.2+i*.1:0):q.oculta())}
}
mide();medidaBotones()
new ResizeObserver(medidaBotones).observe(fin);document.fonts.load('20px VT323').then(medidaBotones)
new ResizeObserver(mide).observe(fin)
document.fonts.ready.then(()=>{letters();preparar=true})
const entradas=['#uno','#turno','#sistema','.estudio','.pozo']
const registro=new IntersectionObserver(items=>{
 for(const {target,isIntersecting} of items)if(isIntersecting){
   log(['identity loaded','auto online','system ready','studio','entering the void'][entradas.findIndex(s=>target.matches(s))])
   registro.unobserve(target)
 }
})
entradas.forEach(s=>{if($(s))registro.observe($(s))})
let confirmado=false
function pinta(p,t){
 const s=(a,b)=>sm((p-a)/(b-a))
 const q=s(.272,.965),arribo=s(.07,.355)
 const n=cl((p-.3)/.7)
 if(preparar||p!==anterior){
   fin.style.setProperty('--punto',s(.10,.163)*(1-s(.20,.27)))
   fin.style.setProperty('--barrido',s(.145,.195)*(1-s(.195,.265)))
   fin.style.setProperty('--ancho',24*s(.152,.234)+'%')
   const w=movil?Math.min(ancho*2.55,alto*1.32):Math.min(ancho*1.18,alto*2.45)
   const destino=movil?Math.min(ancho*1.16,alto*.715):Math.min(ancho*.608,alto*1.35)
   const width=(w*1.45-.45*w*arribo)*(1-q)+destino*q
   const x=ancho*.5+width*.015+q*(movil?0:ancho*.223)
   const y=alto*.5+width*.011+q*alto*(movil?.108:.004)
   room.style.width=width+'px';room.style.left=x+'px';room.style.top=y+'px'
   room.style.maskImage='linear-gradient(90deg,transparent,black '+(movil?9:5+q*11)+'%,black 94%,transparent)'
   room.style.opacity=s(.168,.325)
   // La caída se concentra en un punto rojo en el centro del tubo.
   const k=s(.025,.209)
   lienzo.style.transform='scale('+(1-.984*k)+')'
   lienzo.style.opacity=1-s(.154,.225)
   fin.style.visibility=p>.04?'visible':'hidden'
   fin.style.pointerEvents=p>.29?'auto':'none'
   room.inert=p<.29
   hola.style.opacity=s(.305,.455)
   nota.style.opacity=s(.735,.90)
   titular.inert=p<.86
   prende(p);encabezado.inert=p<.36
   for(const item of piezas){item.style.opacity=s(.79,.988);item.inert=p<.89}
   if(!confirmado&&p>.3){confirmado=true;log('welcome back')}
   anterior=p
 }
 if(p<.05)return
 const tick=t-last>63||preparar||quieto
 if(tick||p<.42){
   screens.forEach((g,i)=>{
     if(i!==9&&!tick)return
     if(i<9 && !comentarios.has(i) && i!==selected && !preparar && !quieto && p>.42 && Math.floor(t/125)%2!==i%2)return
     draw(g,i,quieto?5:t*.001)
     if(i===9&&p<.32){
       const size=16*(1-s(.216,.31))
       g.fillStyle='#ff3817';g.fillRect(96-size/2,72-size/2,size,size)
     }
   })
   if(tick)last=t
   if(selected>=0)ampliar()
 }
 if((n>.38||prog>.38)&&(preparar||Math.abs(prog-n)>.001||t-lastType>165)){
   title(n,t*.001);lastType=t;prog=n
 }
 preparar=false
}
function fallback(){
 sinModelo=true
 fallbackImg.onload=()=>pinta(1,4000)
 fallbackImg.src=new URL('./caida.jpg',import.meta.url)
 document.fonts.ready.then(()=>pinta(1,4000))
}
function salir(){
 if(tele.open)tele.close()
}
return {pinta,fallback,salir}
}
