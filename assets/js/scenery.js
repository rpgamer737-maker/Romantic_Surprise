'use strict';
// Living paintings: each artwork gets its own camera move, water, clouds, wind, mist and light in WebGL.
const Scenery=(()=>{
 const cv=document.getElementById('bg'),gl=cv.getContext('webgl',{antialias:false,powerPreference:'high-performance'});
 // water: image height where water starts. sky: clouds drift above it. sway: wind in foliage. sun: [x,y,strength]
 const CFG={
  opening:{focus:[.5,.45],water:2,sky:.5,sway:1,sun:[.62,-.05,.5],ray:[1,.86,.62],fog:[1,.95,.92],fogY:.68,fogA:.22,tint:[1.05,.97,.92],dim:.94},
  heart:{focus:[.6,.5],water:.86,sky:.45,sway:.6,sun:[.56,.24,.3],ray:[1,.5,.78],fog:[.55,.62,.95],fogY:.72,fogA:.2,tint:[.95,.92,1.05],dim:.62},
  story:{focus:[.55,.5],water:.64,sky:.45,sway:.4,sun:[.65,.18,.22],ray:[.8,.85,1],fog:[.75,.85,1],fogY:.63,fogA:.18,tint:[.96,.98,1.05],dim:.88},
  click:{focus:[.66,.5],water:.56,sky:.4,sway:.4,sun:[.5,0,.22],ray:[.6,.9,1],fog:[.55,.8,.95],fogY:.55,fogA:.26,tint:[.95,1,1.04],dim:.92},
  newyear:{focus:[.36,.5],water:.58,sky:.3,sway:0,sun:[.32,.17,0],ray:[1,1,1],fog:[.5,.55,.8],fogY:.56,fogA:.16,tint:[.82,.86,1.1],dim:.58},
  wishes:{focus:[.55,.5],water:.62,sky:.4,sway:.35,sun:[.48,.34,.45],ray:[1,.68,.6],fog:[1,.75,.78],fogY:.6,fogA:.16,tint:[1.04,.97,.98],dim:.9},
  garden:{focus:[.6,.4],water:.58,sky:.35,sway:.3,sun:[.5,.3,.55],ray:[1,.92,.65],fog:[.9,1,.92],fogY:.56,fogA:.2,tint:[1.03,1.01,.95],dim:.95},
  rose:{focus:[.5,.45],water:2,sky:1,sway:0,sun:[.5,.3,.35],ray:[1,.55,.72],fog:[.5,.3,.6],fogY:.85,fogA:.22,tint:[1,.9,1.05],dim:.6}};
 const imgs={};let cur='opening',prev='opening',mix=1,time=0,flash=[0,0,0],px=0,py=0,tx=0,ty=0,prog,U={},tex={};
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
 const vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
 const fs=`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 ra,rb;uniform float t,mx,asp,water,sky,sway,fogY,fogA,dim;uniform vec3 sun,ray,fog,tint,flash;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fbm(vec2 p){return .55*n(p)+.3*n(p*2.1)+.15*n(p*4.3);}
 void main(){
  vec2 uv=ra.xy+v*ra.zw,q=uv;
  float s=1.-smoothstep(sky-.12,sky+.08,q.y);
  uv+=s*(vec2(fbm(q*3.+vec2(t*.05,0)),fbm(q*4.-vec2(t*.04,0)))-.5)*.007;
  float edge=smoothstep(.22,.5,abs(q.x-.5))+smoothstep(.82,1.,q.y);
  uv+=sway*clamp(edge,0.,1.)*vec2(sin(t*1.4+q.y*23.+q.x*9.),cos(t*1.1+q.x*19.))*.0022;
  float w=smoothstep(water,water+.04,q.y);
  uv.x+=w*(sin(q.y*260./(q.y-water+.35)-t*2.2)*.0017+(n(vec2(q.x*30.,q.y*120.-t*1.5))-.5)*.003);
  vec3 col=texture2D(A,uv).rgb;
  float glint=pow(n(vec2(q.x*90.+t*.6,q.y*320.-t*1.3)),14.)*w;
  col+=glint*vec3(1.,.95,.88)*.8;
  if(mx<1.){vec3 old=texture2D(B,rb.xy+v*rb.zw).rgb;float d=fbm(v*vec2(asp,1.)*3.5)*.8+v.x*.2,e=mx*1.3-.15;float k=smoothstep(d-.12,d+.12,e);
   col=mix(old,col,k)+vec3(1.,.72,.82)*(1.-smoothstep(0.,.13,abs(e-d)))*.5*sin(mx*3.14159);}
  col*=tint*dim;
  float f=fbm(vec2(q.x*4.-t*.06,q.y*11.+t*.01));col=mix(col,fog*(.35+.65*dim),exp(-pow((q.y-fogY)*8.,2.))*smoothstep(.35,.85,f)*fogA*2.);
  vec2 d=(v-sun.xy)*vec2(asp,1.);float a=atan(d.y,d.x),r=length(d);
  float g=n(vec2(a*9.+t*.12,1.))*n(vec2(a*23.-t*.17,4.));
  col+=ray*sun.z*(g*.45*exp(-r*1.9)+.11*exp(-r*5.));
  col+=flash*(1.-v.y*.55)*(.35+col);
  col*=1.-.42*pow(length((v-.5)*vec2(1.05,1.15)),2.6);
  gl_FragColor=vec4(col+(h(v*731.+t)-.5)/160.,1.);}`;
 function init(){
  if(!gl)return;
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s};
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  'A B ra rb t mx asp water sky sway fogY fogA dim sun ray fog tint flash'.split(' ').forEach(k=>U[k]=gl.getUniformLocation(prog,k));
  gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
  for(const k in imgs){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,imgs[k]);
   for(const[p,val]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,val);tex[k]=t}
 }
 // visible rectangle of an artwork: [x,y,w,h] in image coordinates
 function rect(id){
  const c=CFG[id],im=imgs[id],ia=im.width/im.height,sa=V.W/V.H,m=V.calm?0:1;
  const z=1.09+m*.035*Math.sin(time*.09);let w=sa>ia?1:sa/ia,h=sa>ia?ia/sa:1;w/=z;h/=z;
  const drift=m*(Math.sin(time*.055)*(sa<1?.09:.016)+px*.014);
  const x=Math.min(1-w,Math.max(0,c.focus[0]+drift-w/2)),y=Math.min(1-h,Math.max(0,c.focus[1]+m*(Math.cos(time*.07)*.012+py*.012)-h/2));
  return[x,y,w,h];
 }
 return{
  load(){return Promise.all(Object.keys(CFG).map(k=>new Promise(res=>{const i=new Image();i.onload=()=>{imgs[k]=i;res()};i.onerror=res;i.src=ART[k]}))).then(()=>{try{init()}catch(e){console.warn(e);prog=null}})},
  show(id){prev=mix<1?prev:cur;if(id!==cur){prev=cur;cur=id;mix=0;time=0}else mix=1;
   if(!prog){cv.style.display='none';document.body.style.background=`#05060f url(${ART[id]}) ${CFG[id].focus[0]*100}% 50%/cover`}},
  resize(){const d=Math.min(devicePixelRatio||1,1.4);cv.width=V.W*d;cv.height=V.H*d},
  flash(r,g,b){flash[0]=Math.min(.55,flash[0]+r);flash[1]=Math.min(.55,flash[1]+g);flash[2]=Math.min(.55,flash[2]+b)},
  screenY(iy){if(!imgs[cur])return V.H*.6;const r=rect(cur);return(iy-r[1])/r[3]*V.H},
  get water(){return CFG[cur].water},
  draw(dt){
   time+=dt;px+=(tx-px)*.03;py+=(ty-py)*.03;mix=Math.min(1,mix+dt/2.2);const k=Math.exp(-dt*3.2);flash=flash.map(f=>f*k);
   if(!prog||!imgs[cur])return;const c=CFG[cur];
   gl.viewport(0,0,cv.width,cv.height);
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[prev]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[cur]);
   const ra=rect(cur),held=time;const rb=rect(prev);
   gl.uniform4fv(U.ra,ra);gl.uniform4fv(U.rb,rb);gl.uniform1f(U.t,V.calm?0:held);gl.uniform1f(U.mx,mix);gl.uniform1f(U.asp,V.W/V.H);
   for(const u of['water','sky','sway','fogY','fogA','dim'])gl.uniform1f(U[u],c[u]);
   for(const u of['sun','ray','fog','tint'])gl.uniform3fv(U[u],c[u]);
   gl.uniform3fv(U.flash,flash);gl.drawArrays(gl.TRIANGLES,0,3);
  }};
})();
