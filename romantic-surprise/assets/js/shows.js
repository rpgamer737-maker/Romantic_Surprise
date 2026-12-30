'use strict';
const Shows={};

// ============ Scene 2: heart of light ============
Shows.heart=(()=>{
 let P=[],phase=0,cycle=0;
 const sprites=['255,70,130','255,120,185','255,60,90','255,190,120','190,120,255','120,190,255'].map(c=>glowSprite(c,32));
 const hx=a=>16*Math.pow(Math.sin(a),3),hy=a=>-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));
 function make(){
  const n=V.small?2400:5200;P=[];
  for(let i=0;i<n;i++){const a=R(0,TAU),kind=i/n;
   const s=kind<.42?R(.96,1.02):kind<.93?Math.pow(Math.random(),.42):R(1.04,1.28);
   const x=hx(a)*s+R(-.25,.25),y=hy(a)*s+R(-.25,.25)-2.5;
   const col=Math.random()<.07?3:clamp(Math.floor((x+16)/32*3+R(-.7,.7)),0,2);
   P.push({x,y,c:Math.random()<.1?4+(Math.random()<.5):[1,0,2][col]??0,fx:R(-.7,.7),fy:R(-.7,.7),d:R(0,1.6),r:kind>.93?R(1.5,3.5):R(2.2,kind<.42?4.6:6),a:R(0,TAU),halo:kind>.93});}
 }
 const bump=(p,c,w)=>Math.exp(-Math.pow((p-c)/w,2));
 return{
  enter(){make();phase=.6;cycle=0},resize:make,
  draw(c,t,dt){
   const u=Math.min(V.W*.86,V.H*.55)/33,cx=V.W/2,cy=V.H*.37,build=clamp(t/9);
   const period=1.35-build*.35;phase+=dt/period;
   if(phase>=1){phase-=1;if(t>2.6)Sound.heartbeat(.45+build*.55);cycle++}
   const on=clamp((t-2)/1.5),beat=(bump(phase,.04,.05)+.65*bump(phase,.27,.06)+bump(phase,1.04,.05))*on;
   const scale=1+beat*(.055+build*.04);
   c.globalCompositeOperation='lighter';
   const g=c.createRadialGradient(cx,cy,0,cx,cy,u*24);g.addColorStop(0,`rgba(255,70,140,${(.12+beat*.22)*on})`);g.addColorStop(1,'rgba(255,70,140,0)');c.fillStyle=g;c.fillRect(0,0,V.W,V.H);
   for(const p of P){
    const k=V.calm?1:ease(clamp((t-p.d*.8)/3.2));
    const lag=1+(scale-1)*(p.halo?2.4:1);
    let x=cx+p.x*u*lag,y=cy+p.y*u*lag;
    if(k<1){const sx=cx+p.fx*V.W,sy=cy+p.fy*V.H,sw=Math.sin(k*Math.PI)*u*7;x=sx+(x-sx)*k+Math.cos(p.a+k*5)*sw;y=sy+(y-sy)*k+Math.sin(p.a+k*5)*sw}
    else{x+=Math.sin(V.T*1.4+p.a)*(p.halo?u*.8:1.1);y+=Math.cos(V.T*1.1+p.a)*(p.halo?u*.8:1.1)}
    const d=p.r*(V.small?1.15:1.7)*(1+beat*.45);
    c.globalAlpha=clamp((.62+.3*Math.sin(V.T*2.3+p.a*3)+beat*.3)*(.35+k*.65));
    c.drawImage(sprites[p.c],x-d,y-d,d*2,d*2);
   }
   // rings of light released by each beat
   if(on&&phase<.7){const k=phase/.7;c.globalAlpha=(1-k)*.45*on;c.strokeStyle='#ffb6d5';c.lineWidth=1.5+(1-k)*3;c.beginPath();
    for(let i=0;i<=80;i++){const a=i/80*TAU,s=1.05+k*.55;c[i?'lineTo':'moveTo'](cx+hx(a)*u*s,cy+(hy(a)-2.5)*u*s)}c.stroke()}
   c.globalCompositeOperation='source-over';c.globalAlpha=1;
  }};
})();

// ============ Scene 5: fireworks over the lake ============
Shows.newyear=(()=>{
 const[layer,x]=canvas(2,2);let rockets=[],stars=[],queue=[],next=0;
 const HUES=[[345,95],[42,100],[190,95],[275,90],[130,80],[18,100],[315,95]];
 function size(){layer.width=V.W;layer.height=V.H}
 function launch(o={}){
  const tx=o.x??R(.08,.92),ty=o.y??R(.09,.36);
  rockets.push({x0:tx*V.W+R(-60,60),y0:Math.min(V.H*.8,Scenery.screenY(.56)),x1:tx*V.W,y1:ty*V.H,t:0,dur:R(.9,1.35),type:o.type??['peony','chrys','willow','ring','peony','chrys'][R(0,6)|0],hue:HUES[R(0,HUES.length)|0]});
  Sound.launch();
 }
 function explode(r){
  const k=(V.small?.6:1),unit=Math.min(V.W,V.H)/800+.35;
  const n=({peony:150,chrys:190,willow:130,ring:90}[r.type])*k|0,h2=HUES[R(0,HUES.length)|0];
  for(let i=0;i<n;i++){
   const a=R(0,TAU),z=R(-1,1);let v=Math.sqrt(1-z*z)*R(.9,1.05),life=R(1.3,2),drag=1.6,g=55,hue=r.hue,sp=300;
   if(r.type==='chrys'){life=R(1.6,2.4);sp=340;if(i%3===0){v*=.55;hue=h2}}
   if(r.type==='willow'){life=R(2.6,3.6);drag=1.15;g=75;hue=[40,100];sp=250;v*=R(.6,1)}
   if(r.type==='ring'){v=i%5?1:.45;hue=i%5?r.hue:h2;sp=270}
   const squash=r.type==='ring'?.5:1;
   stars.push({x:r.x1,y:r.y1,vx:Math.cos(a)*v*sp*unit,vy:Math.sin(a)*v*sp*unit*squash,age:0,life,drag,g,h:hue[0]+R(-8,8),s:hue[1],w:R(1.3,2.6),tw:r.type!=='peony'&&Math.random()<.35});
  }
  stars.push({x:r.x1,y:r.y1,vx:0,vy:0,age:0,life:.45,flare:r.hue});
  const c={345:[.3,.08,.14],42:[.3,.2,.06],190:[.06,.2,.3],275:[.18,.08,.3],130:[.08,.26,.12],18:[.32,.13,.05],315:[.28,.07,.24]}[r.hue[0]];
  Scenery.flash(...c);Sound.boom();
 }
 return{
  enter(){size();rockets=[];stars=[];queue=[];next=.5;V.fadeMusic(Math.min(V.level(),music.volume)*.75,1)},
  leave(){x.clearRect(0,0,layer.width,layer.height);if(!music.paused)V.fadeMusic(V.level(),2)},
  resize:size,
  volley(){[[.18,.2,'peony'],[.82,.16,'chrys'],[.5,.1,'willow'],[.32,.3,'ring'],[.7,.28,'peony'],[.5,.2,'chrys']].forEach(([X,Y,type],i)=>queue.push({at:V.t+i*.42,x:X,y:Y,type}))},
  draw(c,t,dt){
   next-=dt;if(next<0){launch();next=t<14?R(.7,1.5):R(1.6,2.8)}
   queue=queue.filter(q=>q.at>V.t?true:(launch(q),false));
   x.globalCompositeOperation='destination-out';x.fillStyle=`rgba(0,0,0,${1-Math.pow(.83,dt*60)})`;x.fillRect(0,0,V.W,V.H);
   x.globalCompositeOperation='lighter';x.lineCap='round';
   rockets=rockets.filter(r=>{
    const p=r.t/r.dur;r.t+=dt;const k=Math.min(1,r.t/r.dur),e=1-Math.pow(1-k,2),pe=1-Math.pow(1-p,2);
    x.strokeStyle='rgba(255,215,150,.9)';x.lineWidth=2.4;x.beginPath();x.moveTo(r.x0+(r.x1-r.x0)*pe,r.y0+(r.y1-r.y0)*pe);x.lineTo(r.x0+(r.x1-r.x0)*e,r.y0+(r.y1-r.y0)*e);x.stroke();
    if(k<1)return true;explode(r);return false});
   const heads=[];
   stars=stars.filter(s=>{
    s.age+=dt;const k=s.age/s.life;if(k>=1)return false;
    if(s.flare){const d=110*(1+k);const g=x.createRadialGradient(s.x,s.y,0,s.x,s.y,d);g.addColorStop(0,`hsla(${s.flare[0]},100%,88%,${.5*(1-k)})`);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(s.x-d,s.y-d,d*2,d*2);return true}
    const ox=s.x,oy=s.y,f=Math.exp(-s.drag*dt);s.vx*=f;s.vy=s.vy*f+s.g*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.tw&&k>.55&&Math.random()<.45)return true;
    x.strokeStyle=`hsla(${s.h},${s.s}%,${k<.18?92:66-k*14}%,${Math.pow(1-k,.8)})`;x.lineWidth=s.w*(1-k*.4);x.beginPath();x.moveTo(ox,oy);x.lineTo(s.x,s.y);x.stroke();
    if(k<.5)heads.push(s);return true});
   c.globalCompositeOperation='lighter';c.drawImage(layer,0,0);
   c.globalAlpha=.55;c.filter='blur(7px)';c.drawImage(layer,0,0);c.filter='none';
   c.globalAlpha=1;for(const s of heads){c.fillStyle=`hsl(${s.h},100%,92%)`;c.fillRect(s.x-1,s.y-1,2,2)}
   // rippled reflection in the lake
   const wl=Scenery.screenY(.58);
   if(wl<V.H)for(let y=wl;y<V.H;y+=4){const sy=wl-(y-wl)*1.25;if(sy<0)break;c.globalAlpha=.34*(1-(y-wl)/(V.H-wl));c.drawImage(layer,0,sy,V.W,4,Math.sin(y*.19+V.T*3)*(2+(y-wl)*.03),y,V.W,4)}
   c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }};
})();

// ============ Scene 7: the garden that draws her portrait ============
Shows.garden=(()=>{
 //  [shape, petals, inner colour, outer colour, heart colour]
 const SP=[['cup',7,'#d92b6b','#ffb3cf','#ffd36b'],['star',14,'#fff0b8','#ffffff','#f2a11f'],['star',8,'#8a2fc0','#e7b6ff','#ffe27a'],['rose',5,'#a30f3c','#ff6f91','#7a0a2a'],
  ['cup',5,'#f26a1b','#ffd07a','#a8420a'],['star',5,'#3f6fe0','#c4dcff','#fff3a0'],['rose',5,'#e9679a','#ffe0ec','#d94b80'],['star',6,'#ff3d6e','#ffc2d2','#ffe58a'],['tulip',3,'#c2185b','#ff8ab0','#ffd36b'],['tulip',3,'#e8a01e','#fff0a8','#fff']];
 const STAGES=12,S2=144;let sprites,flowers=[],blades=[],parts=[],order=0,box,settled,sctx,photo=new Image(),data,started=false,tint=new Map(),done=0;
 photo.src=PHOTO;
 function petal(x,len,wid,c1,c2,point){
  const g=x.createLinearGradient(0,0,0,-len);g.addColorStop(0,c1);g.addColorStop(.75,c2);g.addColorStop(1,'#fff8');
  x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-wid,-len*.3,-wid,-len*.92,point?0:-wid*.2,-len);x.bezierCurveTo(wid,-len*.92,wid,-len*.3,0,0);x.fill();
  x.strokeStyle='rgba(60,10,40,.22)';x.lineWidth=.8;x.stroke();x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(0,-len*.12);x.quadraticCurveTo(wid*.12,-len*.5,0,-len*.82);x.stroke();
 }
 function head([shape,n,c1,c2,heart],k){
  const[cv,x]=canvas(S2,S2),o=ease(clamp(k*1.15)),grow=.35+.65*clamp(k*1.6);x.translate(S2/2,S2/2);x.scale(grow,grow);
  if(shape==='tulip'){
   x.translate(0,34);for(const a of[-1,1,0]){x.save();x.rotate(a*(.12+o*.3));petal(x,78+(a?0:6),30-(1-o)*8,c1,c2,true);x.restore()}
  }else if(shape==='rose'){
   for(let L=0;L<5;L++){const r=(64-L*11)*(.45+.55*o),m=7-(L>2?1:0)-(L>3?1:0);for(let i=0;i<m;i++){x.save();x.rotate(i/m*TAU+L*.7+(1-o)*2);x.scale(1,.94);petal(x,r,r*.72,L%2?c1:'#3a0418'.length&&c1,L>2?c1:c2);x.restore()}}
   x.strokeStyle=heart;x.lineWidth=2.4;x.beginPath();for(let a=0;a<13;a+=.3)x.lineTo(Math.cos(a)*a,Math.sin(a)*a*.85);x.stroke();
  }else{
   const layers=2,len=66*(.35+.65*o),w=shape==='cup'?len*.62:n>9?11:len*.4;
   for(let L=0;L<layers;L++)for(let i=0;i<n;i++){x.save();x.rotate(i/n*TAU+L*Math.PI/n+(1-o)*1.4);petal(x,len*(1-L*.28),w*(1-L*.15),c1,c2,shape==='star');x.restore()}
   const g=x.createRadialGradient(-4,-4,1,0,0,18);g.addColorStop(0,'#fff6c8');g.addColorStop(.5,heart);g.addColorStop(1,'#5a3208');x.fillStyle=g;x.beginPath();x.arc(0,0,shape==='cup'?11:15,0,TAU);x.fill();
   x.fillStyle='#fff2b0';x.strokeStyle='#ffe9a0';x.lineWidth=1;for(let i=0;i<14;i++){const a=i/14*TAU,r=(shape==='cup'?22:13)*o;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*r,Math.sin(a)*r);x.stroke();x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,2,0,TAU);x.fill()}
  }
  return cv;
 }
 function plant(){
  const W=V.W,H=V.H,area=clamp(W/1400,.35,1.4);
  const nf=Math.round(V.small?150:300*area),nb=Math.round(V.small?650:1500*area);
  flowers=[];for(let i=0;i<nf;i++){const d=Math.pow(i/nf,1.25),base=H*(.65+d*.43)+R(-14,14),edge=Math.abs(R(-1,1));
   const fx=(.5+(Math.random()<.5?-1:1)*Math.pow(edge,.8)*.54)*W;
   flowers.push({x:fx,base,d,sp:R(0,SP.length)|0,h:(14+d*H*.1)*R(.45,1.25),size:(13+d*d*(V.small?50:74))*R(.75,1.2),delay:R(0,2.8)+d*1.2,a:R(0,TAU),tilt:R(.66,.94)})}
  blades=[];for(let i=0;i<nb;i++){const d=Math.pow(i/nb,1.1);blades.push({x:R(-.02,1.02)*W,base:H*(.64+d*.4)+R(0,26),h:(10+d*H*.11)*R(.5,1.3),lean:R(-.5,.5),a:R(0,TAU),w:.8+d*3.6,c:R(0,4)|0,d})}
 }
 function layout(){
  const ar=800/900;let h=V.H*(V.small?.6:.66),w=h*ar;if(w>V.W*.86){w=V.W*.86;h=w/ar}
  box={x:(V.W-w)/2,y:Math.max(68,V.H*.4-h/2),w,h};
  [settled,sctx]=canvas(Math.ceil((w+40)*V.dpr),Math.ceil((h+40)*V.dpr));sctx.scale(V.dpr,V.dpr);
  if(photo.complete&&photo.width)gather();
 }
 function sprite(r,g,b){
  const key=(r>>3)<<10|(g>>3)<<5|(b>>3);let s=tint.get(key);
  if(!s){let x;[s,x]=canvas(24,24);const col=`rgb(${r},${g},${b})`;x.fillStyle=col;x.beginPath();x.moveTo(12,23.5);x.bezierCurveTo(-1,17,0,3,7,1);x.quadraticCurveTo(12,0,17,1);x.bezierCurveTo(24,3,25,17,12,23.5);x.fill();
   x.strokeStyle='rgba(255,255,255,.14)';x.beginPath();x.moveTo(12,20);x.lineTo(12,6);x.stroke();tint.set(key,s)}
  return s;
 }
 function gather(){
  const cols=V.small?64:92,rows=Math.round(cols*900/800),[o,x]=canvas(cols,rows);x.drawImage(photo,0,0,cols,rows);
  data=x.getImageData(0,0,cols,rows).data;parts=[];const cell=box.w/cols,heads=flowers.filter(f=>f.d>.15);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=(j*cols+i)*4,f=heads[R(0,heads.length)|0],sp=SP[f.sp];
   const hex=Math.random()<.5?sp[2]:sp[3],n=parseInt(hex.slice(1),16);
   const tx=box.x+(i+.5)*cell,ty=box.y+(j+.5)*box.h/rows,radial=Math.hypot(i/cols-.5,j/rows-.45);
   parts.push({tx,ty,sx:f.x+R(-8,8),sy:f.base-f.h+R(-8,8),from:sprite(n>>16,n>>8&255,n&255),to:sprite(data[k],data[k+1],data[k+2]),
    start:6+radial*3.2+R(0,1.8),dur:R(2.4,3.6),r:R(-.5,.5),spin:R(-7,7),bend:R(-1,1),size:cell*R(1.75,2.15)})}
  parts.sort((a,b)=>a.start+a.dur-b.start-b.dur);order=0;started=true;
 }
 photo.onload=()=>{if(box&&scene.dataset.scene==='garden'&&!started)gather()};
 function drawGarden(c,t,dim){
  const wind=V.calm?0:Math.sin(V.T*.8)*.6+Math.sin(V.T*.33+2)*.4;
  const bed=c.createLinearGradient(0,V.H*.6,0,V.H);bed.addColorStop(0,'rgba(60,128,82,0)');bed.addColorStop(.2,'rgba(48,108,66,.92)');bed.addColorStop(1,'#0b2a20');c.fillStyle=bed;c.fillRect(0,V.H*.6,V.W,V.H*.4);
  const cols=['#79b866','#4f9a58','#2f7a4a','#9fce6e'];
  const grass=(lo,hi)=>{for(let q=0;q<4;q++){for(const w of[0,1]){c.strokeStyle=cols[q];c.beginPath();let lw=1;for(const b of blades){if(b.c!==q||b.d<lo||b.d>=hi||(b.d>(lo+hi)/2)!==!!w)continue;const s=Math.sin(V.T*1.7+b.x*.012+b.a*.3)*.12+wind*.22+b.lean*.5;lw=b.w;c.moveTo(b.x,b.base);c.quadraticCurveTo(b.x+s*b.h*.2,b.base-b.h*.7,b.x+s*b.h,b.base-b.h)}c.lineWidth=lw;c.stroke()}}};
  const bloom=(lo,hi)=>{for(const f of flowers){if(f.d<lo||f.d>=hi)continue;const k=clamp((t-f.delay)/3.2);if(!k)continue;
    const sway=V.calm?0:(Math.sin(V.T*1.3+f.x*.008+f.a)*.09+wind*.13)*f.h,hx=f.x+sway,hy=f.base-f.h*ease(k);
    c.strokeStyle='#2c6b3f';c.lineWidth=1+f.d*3;c.beginPath();c.moveTo(f.x,f.base);c.quadraticCurveTo(f.x+sway*.15,f.base-f.h*.6,hx,hy);c.stroke();
    if(f.d>.25){c.fillStyle='#3d8a4c';c.save();c.translate(f.x+sway*.15,f.base-f.h*.4);c.rotate((f.a>3?1:-1)*.9+sway*.01);c.beginPath();c.ellipse(0,-f.size*.24,f.size*.09,f.size*.3*k,0,0,TAU);c.fill();c.restore()}
    c.save();c.translate(hx,hy);c.rotate(sway*.008);c.scale(1,f.tilt);c.drawImage(sprites[f.sp][Math.min(STAGES-1,k*STAGES|0)],-f.size/2,-f.size/2,f.size,f.size);c.restore()}};
  for(const[a,b]of[[0,.3],[.3,.6],[.6,.85],[.85,1.01]]){grass(a,b);bloom(a,b);
   if(b<.9){const m=c.createLinearGradient(0,V.H*(.62+b*.25),0,V.H*(.74+b*.3));m.addColorStop(0,'rgba(190,230,210,0)');m.addColorStop(.5,'rgba(190,230,210,.1)');m.addColorStop(1,'rgba(190,230,210,0)');c.fillStyle=m;c.fillRect(0,V.H*(.62+b*.25),V.W,V.H*.18)}}
  if(dim){const g=c.createRadialGradient(V.W/2,box.y+box.h/2,box.w*.3,V.W/2,box.y+box.h/2,Math.max(V.W,V.H)*.8);g.addColorStop(0,`rgba(8,20,24,${.5*dim})`);g.addColorStop(1,`rgba(8,20,24,${.22*dim})`);c.fillStyle=g;c.fillRect(0,0,V.W,V.H)}
 }
 function petalAt(c,img,x,y,s,r){const k=V.dpr,cs=Math.cos(r)*k,sn=Math.sin(r)*k;c.setTransform(cs,sn,-sn,cs,x*k,y*k);c.drawImage(img,-s/2,-s/2,s,s)}
 return{
  enter(){sprites=sprites||SP.map(s=>Array.from({length:STAGES},(_,i)=>head(s,(i+1)/STAGES)));started=false;parts=[];done=0;plant();layout()},
  resize(){plant();layout()},
  draw(c,t){
   const T=V.calm?t+14:t;
   drawGarden(c,T,clamp((T-6)/3));
   if(!started)return;
   // settle finished petals once into their own layer
   const ox=box.x-20,oy=box.y-20;
   while(order<parts.length&&parts[order].start+parts[order].dur<=T){const p=parts[order++];sctx.save();sctx.translate(p.tx-ox,p.ty-oy);sctx.rotate(p.r);sctx.drawImage(p.to,-p.size/2,-p.size/2,p.size,p.size);sctx.restore()}
   const exact=ease(clamp((T-13.6)/2.6));
   Nature.avoid=T>9?{x:box.x-14,y:box.y-14,w:box.w+28,h:box.h+28}:null;
   const bx=box.x+box.w/2,by=box.y+box.h/2;
   if(T>9){const a=clamp((T-9)/4),g=c.createRadialGradient(bx,by,box.w*.2,bx,by,box.h*.85);g.addColorStop(0,`rgba(255,222,190,${.34*a})`);g.addColorStop(1,'rgba(255,222,190,0)');c.fillStyle=g;c.fillRect(0,0,V.W,V.H)}
   if(exact<1){c.drawImage(settled,ox,oy,settled.width/V.dpr,settled.height/V.dpr);
    c.save();
    for(let i=order;i<parts.length;i++){const p=parts[i],k=(T-p.start)/p.dur;
     if(k<=0){if(i%9===0&&T>p.start-2)petalAt(c,p.from,p.sx+Math.sin(V.T*3+i)*4,p.sy-clamp(T-p.start+2)*14,p.size*1.3,i);continue}
     const e=ease(k),lift=Math.sin(e*Math.PI),x=p.sx+(p.tx-p.sx)*e+(p.bend*box.w*.34+Math.sin(k*7+i)*9)*lift,y=p.sy+(p.ty-p.sy)*e-lift*box.h*.16*Math.abs(p.bend);
     petalAt(c,k>.55?p.to:p.from,x,y,p.size*(1+lift*1.1),p.r+(1-e)*p.spin)}
    c.restore();}
   if(exact){
    // the finished portrait is your untouched photograph
    c.save();c.globalAlpha=exact;c.shadowColor='rgba(255,190,215,.85)';c.shadowBlur=40;c.fillStyle='#fff4ea';c.fillRect(box.x-5,box.y-5,box.w+10,box.h+10);c.shadowBlur=0;c.imageSmoothingQuality='high';c.drawImage(photo,box.x,box.y,box.w,box.h);
    c.strokeStyle='#e9c47f';c.lineWidth=1.5;c.strokeRect(box.x-12,box.y-12,box.w+24,box.h+24);
    // blossoms growing around the frame
    const s=clamp(box.w*.17,44,96);for(const[u,v,sp,k]of[[0,0,6,1.15],[.13,-.02,1,.6],[-.02,.12,0,.7],[1,1,0,1.15],[.86,1.02,6,.7],[1.02,.87,1,.6],[1,0,2,.75],[0,1,7,.75]]){
     const g=ease(clamp((T-14-k)/2));if(!g)continue;c.save();c.translate(box.x+u*box.w,box.y+v*box.h);c.rotate(Math.sin(V.T+u*5+v)*.07);c.drawImage(sprites[sp][Math.min(11,g*12|0)],-s*k/2,-s*k/2,s*k,s*k);c.restore()}
    c.restore();
   }
  }};
})();
