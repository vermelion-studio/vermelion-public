(()=>{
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
function gl(canvas, frag, alpha) {
  const g = canvas.getContext('webgl', { alpha, antialias: false, premultipliedAlpha: true }); if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw g.getShaderInfoLog(o); return o; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); g.attachShader(pr, sh(g.FRAGMENT_SHADER, COMUN + frag)); g.linkProgram(pr); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  return { g, u: n => g.getUniformLocation(pr, n), dibuja() { g.viewport(0, 0, canvas.width, canvas.height); g.drawArrays(g.TRIANGLES, 0, 3); } };
}
const hero=document.querySelector('#inicio'),host=document.querySelector('#servicios'),portfolio=document.querySelector('#trabajos')
const cv=document.createElement('canvas')
cv.setAttribute('aria-hidden','true')
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;display:none'
const fragment=`
uniform vec2 R;
uniform vec4 layoutY;
uniform vec4 mapping;
uniform float T;
uniform sampler2D F,origin;
void main(){
 vec2 uv=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);
 float y=uv.y-layoutY.x, bottom=uv.y-layoutY.y;
 if(y<-.095||y>.52){gl_FragColor=vec4(0.);return;}
 float x=uv.x;
 float mobile=layoutY.w;
 vec2 top=vec2((x-mapping.x)/mapping.y,(y-mapping.z)/mapping.w);
 float a=R.x/R.y;
 vec2 q=vec2(top.x*5.5,(top.y+.5)*1.7-T*.16);
 vec2 warp=vec2(fs(q),fs(q*1.8+vec2(3.1,7.7)))-.5;
 vec3 c=vec3(0.);
 if(y<.52){
   vec2 coord=top+warp*vec2(.05,.035);
   float side=smoothstep(0.,.08,min(coord.x,1.-coord.x));
   vec3 fire=texture2D(F,coord).rgb;
   float power=mix(.47,.61,smoothstep(0.,.07,y))*(1.-smoothstep(.008,.43,y));
   power*=mix(1.,.33,mobile)*mix(1.,.28,smoothstep(.025,.14,y)*(1.-smoothstep(.45,.67,x)));
   float vy=.5+1.5625*(top.y-max(y,0.)/mapping.w);
   vec2 qq=vec2(top.x*5.5,vy*1.7-T*.16);
   vec2 dw=(vec2(fs(qq),fs(qq*1.8+vec2(3.1,7.7)))-.5)*vec2(.05,.035);
   vec3 seam=texture2D(origin,vec2(top.x,vy)+dw).rgb;
   seam=pow(seam*vec3(1.,.86,.85),vec3(1.12))*.47;
   seam*=smoothstep(0.,.16,min(x,1.-x))*.45+.55;
   c+=mix(seam*side,fire*side*power,smoothstep(0.,.13,y))*(mobile<.5?1.:smoothstep(0.,.18,y));
 }
 c+=(hs(gl_FragCoord.xy+fract(T*.37)*91.)-.5)*.036*smoothstep(.012,.15,c.r);
 float joinAlpha=(1.-smoothstep(.32,.51,y))*smoothstep(-.088,-.009,y)*smoothstep(.0,.09,1.-layoutY.x);gl_FragColor=vec4(c*joinAlpha,joinAlpha);
}`
let pass
try{pass=gl(cv,fragment,true)}catch(e){console.error(e)}
if(!pass)return
const g=pass.g,img=new Image(),still=matchMedia('(prefers-reduced-motion: reduce)')
const root=host.shadowRoot
const style=document.createElement('style')
style.textContent='#s0 figure{mask-image:linear-gradient(transparent,black 36%)}'
let pending=0,begin=0,end=0,stop=0,height=0
function measure(){
 const W=document.documentElement.clientWidth,H=innerHeight,hh=hero.offsetHeight,m=W<=600||(W<=900&&H>W)
 const iw=m?W*2.8:Math.max(W,hh*1.5)*.9
 const scale=Math.min(.85,1250/W)
 cv.width=Math.round(W*scale);cv.height=Math.round(H*scale)
 height=H;begin=host.getBoundingClientRect().top+scrollY;end=portfolio.getBoundingClientRect().top+scrollY;stop=begin+H*.52
 g.uniform2f(pass.u('R'),cv.width,cv.height)
 g.uniform4f(pass.u('mapping'),m?.5-iw*.6/W:1.012-iw/W,iw/W,m?-.04*W/H:((hh-iw/1.5)*.62-hh+iw/3)/H,iw*1600/1536/H)
 request()
}
function request(){if(!pending)pending=requestAnimationFrame(frame)}
function frame(now){
 pending=0
 const s=scrollY
 if(s+height<=begin||s>=stop||document.hidden){cv.style.display='none';return}
 cv.style.display='block'
 g.uniform4f(pass.u('layoutY'),(begin-s)/height,(end-s)/height,(stop-s)/height,innerWidth<760?1:0)
 g.uniform1f(pass.u('T'),still.matches?12:now*.001)
 pass.dibuja()
 if(!still.matches)request()
}
const original=new Image();original.src="piezas/hero-vermelion.webp?v=41";
Promise.all([original.decode(),new Promise(resolve=>img.onload=resolve)]).then(()=>{
 for(const [i,image] of [img,original].entries()){g.activeTexture(g.TEXTURE0+i);g.uniform1i(pass.u(i?"origin":"F"),i)
 g.bindTexture(g.TEXTURE_2D,g.createTexture())
 for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR)
 for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,image)}
 document.body.append(cv);root.append(style);host.style.mixBlendMode='screen'
 new ResizeObserver(measure).observe(document.body)
 addEventListener('scroll',request,{passive:true});addEventListener('resize',measure);document.addEventListener('visibilitychange',request);still.addEventListener('change',request);measure()
})
img.src='piezas/lava-larga.jpg'


})();
