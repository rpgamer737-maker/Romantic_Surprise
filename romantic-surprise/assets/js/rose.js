'use strict';
// Scene 8: a three-dimensional rose, petal by petal, with translucent petals, soft shadowing and rim light.
Shows.rose=(()=>{
 const cv=document.getElementById('rose');let gl,prog,buf,ibuf,U,count=0,statics,verts;
 const NU=18,NV=18,NP=44;
 const vs=`attribute vec3 p,nr;attribute vec4 a;uniform mat4 M,R;varying vec3 n,w;varying vec4 q;void main(){vec4 m=R*vec4(p,1.);w=m.xyz;n=mat3(R)*nr;q=a;gl_Position=M*m;}`;
 const fs=`precision highp float;varying vec3 n,w;varying vec4 q;uniform float t;
 float h(vec2 p){return fract(sin(dot(p,vec2(27.6,57.3)))*4375.85);}
 float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){
  float u=q.x,v=q.y,layer=q.z,kind=q.w;
  vec3 N=normalize(n),E=normalize(vec3(0,0,6)-w);if(dot(N,E)<0.)N=-N;
  vec3 L=normalize(vec3(-.55,.75,.6)),B=normalize(vec3(.7,.25,-.7)),F=normalize(vec3(.8,-.1,.6));
  vec3 base,sss,rim;float ao;
  if(kind<.5){
   base=mix(vec3(.22,.0,.04),vec3(.62,.012,.11),smoothstep(0.,1.,layer*.6+v*.55));
   base=mix(base,vec3(.95,.27,.38),smoothstep(.76,1.,v)*layer*.6);
   float vein=nz(vec2(u*26.+nz(vec2(v*5.,u*3.))*3.,v*3.));base*=.86+.28*vein;
   base*=.94+.12*nz(vec2(u*90.,v*110.));
   ao=mix(.08,1.,smoothstep(.05,.95,v))*mix(.52,1.,smoothstep(0.,.75,layer+v*.22));ao*=1.-.22*pow(abs(u),4.)*(1.-layer);
   sss=vec3(1.,.12,.14);rim=vec3(1.,.6,.72);
  }else{
   float mid=exp(-abs(u)*26.),side=exp(-abs(fract(v*7.-abs(u)*2.2)-.5)*14.);
   base=mix(vec3(.02,.13,.07),vec3(.09,.36,.15),v*.6+nz(vec2(u*9.,v*14.))*.5)+vec3(.06,.16,.04)*(mid+side*.5*step(kind,1.5));
   ao=mix(.45,1.,v);sss=vec3(.4,.8,.15);rim=vec3(.55,.9,.6);
  }
  float diff=clamp((dot(N,L)+.45)/1.45,0.,1.),fill=max(dot(N,F),0.);
  float thin=smoothstep(.3,1.,v);
  float back=pow(max(dot(-N,B),0.),1.5)+.35*pow(max(dot(E,-B),0.),3.);
  float fr=pow(1.-max(dot(N,E),0.),3.2);
  float spec=pow(max(dot(N,normalize(L+E)),0.),22.);
  vec3 c=base*(vec3(1.35,1.15,1.05)*diff*ao+vec3(.25,.14,.36)*(.5+.5*N.y)*ao+vec3(.55,.3,.5)*fill*ao*.5);
  c+=base*sss*back*thin*1.5+sss*.045*thin*ao;
  c+=rim*fr*ao*(kind<.5?.34:.18)+vec3(1.,.82,.82)*spec*.13*ao;
  if(kind<.5)c+=vec3(1.,.55,.62)*smoothstep(.93,1.,v)*.34*(.35+.65*ao)+vec3(1.,.4,.5)*smoothstep(.88,1.,abs(u))*smoothstep(.55,1.,v)*.14;
  c=c/(1.+c*.28);c=pow(c*1.12,vec3(.86));
  gl_FragColor=vec4(c,1.);}`;
 // ---- geometry ----
 function surface(out,idx,fn,attr){
  const g=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++)g.push(fn(i/NU*2-1,j/NV));
  const at=(i,j)=>g[j*(NU+1)+i],off=out.length/10;
  for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){
   const p=at(i,j),a=at(Math.min(NU,i+1),j),b=at(Math.max(0,i-1),j),c=at(i,Math.min(NV,j+1)),d=at(i,Math.max(0,j-1));
   const ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2],vx=c[0]-d[0],vy=c[1]-d[1],vz=c[2]-d[2];
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;
   out.push(p[0],p[1],p[2],nx/l,ny/l,nz/l,i/NU*2-1,j/NV,attr[0],attr[1]);
  }
  for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const k=off+j*(NU+1)+i;idx.push(k,k+1,k+NU+1,k+1,k+NU+2,k+NU+1)}
 }
 const sm=(a,b,x)=>ease(clamp((x-a)/(b-a)));
 function petals(out,idx,bloom){
  for(let n=0;n<NP;n++){
   const f=n/(NP-1),open=ease(clamp(bloom*1.45-(1-f)*.45));
   const phi=n*2.39996,theta=.02+Math.pow(f,1.55)*1.12*(.2+.8*open);
   const len=.5+.78*Math.pow(f,.75),r0=.015+.2*f,h0=.02-.2*f;
   const span=(2.15-1.08*Math.pow(f,.6))*(1+(1-open)*.18),curl=sm(.3,1,f)*open*1.15;
   const spine=[];let r=r0,h=h0;
   for(let j=0;j<=NV;j++){const v=j/NV,ang=theta+.95*(1-f*.25)*(.55-v)-(1-f)*.16*v+curl*sm(.66,1,v);spine.push([r,h]);r+=Math.sin(ang)*len/NV;h+=Math.cos(ang)*len/NV}
   surface(out,idx,(u,v)=>{
    const j=Math.round(v*NV),s=spine[j],au=Math.abs(u);
    const w=Math.pow(Math.sin(Math.min(1,v*.9+.08)*1.5708),.7)*(1-Math.pow(v,7)*.34);
    const ang=phi+u*span*w*(1-.12*v*v);
    const edge=Math.pow(au,2.2)*sm(.45,1,v);
    const wave=Math.sin(u*7+n*1.7)*.022*v*v*f+Math.sin(u*13+n)*.008*sm(.8,1,v);
    const rr=Math.max(.004,s[0]+edge*curl*.17+wave+au*au*.035*f-(1-f)*.03*au);
    const hh=s[1]-Math.pow(v,6)*(au*au*.16+(1-Math.cos(u*3.1416))*.012)*len-edge*curl*.1+Math.sin(u*5+n*2.3)*.015*v*v;
    return[Math.cos(ang)*rr,hh,Math.sin(ang)*rr];
   },[f,0]);
  }
 }
 function greenery(){
  const out=[],idx=[];
  const stem=y=>[Math.sin(y*.9)*.12,y,-.02+y*.04];
  surface(out,idx,(u,v)=>{const y=-.2-v*3.4,c=stem(y),a=u*Math.PI,r=.075-v*.018+(v<.07?(.07-v)*1.6:0);return[c[0]+Math.cos(a)*r,y,c[2]+Math.sin(a)*r]},[0,2]);
  for(let i=0;i<5;i++){const a=i*TAU/5+.4;surface(out,idx,(u,v)=>{
    const w=.15*Math.sin(Math.min(.98,v+.12)*Math.PI)*(1-v*.5),r=.12+v*.95-v*v*.2,y=-.2-.1*v-v*v*.55+Math.abs(u)*w*.35;
    return[Math.cos(a)*r-Math.sin(a)*u*w,y,Math.sin(a)*r+Math.cos(a)*u*w]},[0,2])}
  for(const[a,y,len,droop]of[[-.45,-.45,2.05,.3],[3.55,-.5,2.1,.3],[.9,-1.9,1.2,.3],[2.3,-.6,1.5,.6]]){const o=stem(y);surface(out,idx,(u,v)=>{
    const w=len*.3*Math.pow(Math.sin(Math.PI*Math.min(.995,v*.92+.04)),.8)*(1-.25*v)*(1+.06*(((v*26)%1)-.5)*sm(.6,1,Math.abs(u))),r=.1+v*len;
    const yy=o[1]+Math.sin(v*2.2)*len*.22-v*v*droop+Math.abs(u)*w*.3+.02*Math.sin(v*18)*Math.abs(u);
    return[o[0]+Math.cos(a)*r-Math.sin(a)*u*w,yy,o[2]+Math.sin(a)*r+Math.cos(a)*u*w]},[0,1])}
  return{out,idx};
 }
 function init(){
  gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return false;
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s};
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));
  ['p','nr','a'].forEach((n,i)=>gl.bindAttribLocation(prog,i,n));gl.linkProgram(prog);
  U={M:gl.getUniformLocation(prog,'M'),R:gl.getUniformLocation(prog,'R'),t:gl.getUniformLocation(prog,'t')};
  buf=gl.createBuffer();ibuf=gl.createBuffer();statics=greenery();return true;
 }
 let built=-1;
 function build(bloom){
  const out=statics.out.slice(),idx=statics.idx.slice();petals(out,idx,bloom);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.DYNAMIC_DRAW);count=idx.length;built=bloom;
 }
 const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
 const rx=a=>[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1];
 const ry=a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1];
 const rz=a=>[Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1];
 function size(){const d=Math.min(devicePixelRatio||1,2);cv.width=V.W*d;cv.height=V.H*d}
 const glow=glowSprite('255,110,160',128);
 return{
  enter(){if(!gl&&!init())return;size();built=-1},
  leave(){if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}},
  resize:size,
  draw(c,t){
   const cx=V.W/2,cy=V.H*.32,R0=Math.min(V.W*.4,V.H*.25);
   c.globalCompositeOperation='lighter';c.globalAlpha=.28+.06*Math.sin(V.T*1.2);c.drawImage(glow,cx-R0*2.1,cy-R0*2.1,R0*4.2,R0*4.2);
   // slow halo of golden light behind the bloom
   c.strokeStyle='#ffd9a0';c.lineWidth=1;for(let i=0;i<3;i++){const a=V.T*(.08+i*.03)*(i%2?-1:1)+i*2;c.globalAlpha=.3-i*.06;c.beginPath();c.arc(cx,cy,R0*(1.18+i*.13),a,a+4.2-i*.5);c.stroke()}
   c.globalCompositeOperation='source-over';c.globalAlpha=1;
   if(!gl)return;
   const bloom=V.calm?1:ease(clamp((t-.3)/6.5));
   if(bloom!==built)build(bloom);
   gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(prog);
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf);
   for(const[i,n,o]of[[0,3,0],[1,3,12],[2,4,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)}
   const m=V.calm?0:1,arrive=ease(clamp(t/8));
   const model=mul(rz(m*Math.sin(V.T*.9)*.018),mul(rx(.8-.14*arrive+m*Math.sin(V.T*.23)*.03),ry(t*.035*m+Math.sin(V.T*.31)*.14*m+.5)));
   // perspective camera whose centre lands on the chosen screen point
   const f=4.6,dist=8.4,scale=R0/(V.H/2)*(.86+.14*arrive)/1.28,asp=V.W/V.H,oy=1-2*cy/V.H;
   const proj=[f*scale*dist/f/asp,0,0,0, 0,f*scale*dist/f,0,0, 0,-oy,-1.02,-1, 0,oy*dist,dist-.0,dist];
   proj[10]=-.12;proj[14]=0;
   gl.uniformMatrix4fv(U.M,false,new Float32Array(proj));gl.uniformMatrix4fv(U.R,false,model);gl.uniform1f(U.t,V.T);
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
  }};
})();
