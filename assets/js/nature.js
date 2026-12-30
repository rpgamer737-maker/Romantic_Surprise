'use strict';
// Butterflies, petals, fireflies, stars and sparkles (the layer closest to the camera).
const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=k=>k*k*(3-2*k);
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
function glowSprite(rgb,size=64){const[c,x]=canvas(size,size),r=size/2,g=x.createRadialGradient(r,r,0,r,r,r);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,`rgba(${rgb},.95)`);g.addColorStop(.45,`rgba(${rgb},.28)`);g.addColorStop(1,`rgba(${rgb},0)`);
 x.fillStyle=g;x.fillRect(0,0,size,size);return c}
function petalSprite(a,b){const[c,x]=canvas(64,64),g=x.createLinearGradient(32,60,32,4);g.addColorStop(0,a);g.addColorStop(1,b);
 x.fillStyle=g;x.beginPath();x.moveTo(32,60);x.bezierCurveTo(4,44,4,12,22,5);x.quadraticCurveTo(29,6,32,13);x.quadraticCurveTo(35,6,42,5);x.bezierCurveTo(60,12,60,44,32,60);x.fill();
 x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;for(const d of[-10,0,10]){x.beginPath();x.moveTo(32,56);x.quadraticCurveTo(32+d*.5,36,32+d,16);x.stroke()}return c}

const Nature=(()=>{
 // ---- butterflies: painted right-hand wings, mirrored and flapped in perspective
 const PAL={sakura:['#fff4fa','#ff9cc4','#c23b7c','#3a0d2c'],morpho:['#d9fbff','#3fb6ff','#2545c9','#070b2e'],amber:['#fff1c2','#ffab3d','#d9521c','#2b0d06'],violet:['#f6e9ff','#b48cff','#6a3fc4','#1c0b3d'],pearl:['#ffffff','#e4f1ff','#8fb4dc','#1d2c48']};
 function wing(p,front){
  const[c,x]=canvas(260,300);x.translate(10,160);
  const path=new Path2D();
  if(front){path.moveTo(0,-6);path.bezierCurveTo(30,-70,110,-150,222,-148);path.bezierCurveTo(250,-140,232,-100,214,-78);path.bezierCurveTo(206,-40,180,-14,142,-6);path.bezierCurveTo(90,4,30,6,0,4)}
  else{path.moveTo(0,0);path.bezierCurveTo(60,-12,150,2,160,44);path.bezierCurveTo(170,74,142,88,130,94);path.bezierCurveTo(122,128,82,132,62,112);path.bezierCurveTo(34,92,8,44,0,8)}
  path.closePath();
  const g=x.createRadialGradient(8,0,4,40,-10,front?220:150);g.addColorStop(0,p[3]);g.addColorStop(.14,p[2]);g.addColorStop(.46,p[1]);g.addColorStop(.72,p[0]);g.addColorStop(.92,p[1]);g.addColorStop(1,p[2]);
  x.fillStyle=g;x.fill(path);x.save();x.clip(path);
  x.strokeStyle=p[3];x.globalAlpha=.62;x.lineCap='round';
  const tips=front?[[218,-146],[232,-112],[212,-78],[186,-32],[146,-8],[160,-120]]:[[158,42],[140,86],[108,118],[70,110],[36,82],[150,16]];
  for(const[a,b]of tips){x.lineWidth=2.4;x.beginPath();x.moveTo(2,0);x.quadraticCurveTo(a*.42,b*.2,a,b);x.stroke();x.lineWidth=1.1;x.beginPath();x.moveTo(a*.48,b*.38);x.quadraticCurveTo(a*.7,b*.45,a*.82,b*1.02);x.stroke()}
  x.globalAlpha=.95;x.lineWidth=30;x.stroke(path);x.restore();
  x.strokeStyle=p[3];x.lineWidth=2;x.stroke(path);
  x.fillStyle='#fff';
  const dots=front?[[206,-139],[225,-134],[219,-108],[207,-90],[197,-66],[188,-46],[171,-28],[153,-18]]:[[151,38],[153,60],[140,77],[123,94],[113,113],[94,120],[76,113]];
  dots.forEach(([a,b],i)=>{x.beginPath();x.arc(a,b,i%2?2.6:4.2,0,TAU);x.fill()});
  return c;
 }
 const kinds={};for(const k in PAL)kinds[k]=[wing(PAL[k],true),wing(PAL[k],false),PAL[k]];
 const glows={gold:glowSprite('255,214,120'),pink:glowSprite('255,120,185'),blue:glowSprite('140,200,255'),white:glowSprite('230,235,255'),violet:glowSprite('190,140,255'),mint:glowSprite('160,255,220')};
 const petals=[petalSprite('#e0558f','#ffd9e8'),petalSprite('#ff7fae','#fff0f6'),petalSprite('#b8306a','#ff9fc2'),petalSprite('#d9c4ff','#ffffff'),petalSprite('#a8163f','#ff5f86')];
 //            butterflies            petals(kinds,count) fireflies stars
 const CFG={opening:[['sakura','amber','morpho','sakura','pearl','amber'],[0,1],40,['gold'],26,0],
  heart:[['violet','sakura'],[2,0],14,['pink'],30,60],
  story:[['pearl','morpho'],[3],14,['blue'],34,110],
  click:[['morpho','violet','sakura','morpho','pearl'],[1,3],30,['mint'],38,30],
  newyear:[[],[1],10,['gold'],14,90],
  wishes:[['sakura','violet','amber','sakura'],[0,1],30,['gold'],24,0],
  garden:[['amber','morpho','sakura','violet','amber','pearl','sakura'],[0,1,3],24,['gold'],22,0],
  rose:[['sakura','pearl','sakura'],[4,2,0],28,['pink'],34,80]};
 let B=[],P=[],F=[],St=[],Sp=[],shot=9,swept=9,id='opening';
 function newB(kind,i,n){const depth=R(.45,1);return{kind,depth,x:(i+.5)/n*V.W+R(-60,60),y:R(.15,.75)*V.H,vx:R(-30,30),vy:R(-20,20),tx:R(0,V.W),ty:R(0,V.H),wait:R(1,4),ph:R(0,9),rate:R(8,13),speed:R(38,95)*depth,a:R(-.4,.4),glide:0}}
 function target(b){const e=Math.random();b.tx=e<.5?R(.02,.24)*V.W:R(.76,.98)*V.W;if(Math.random()<.25)b.tx=R(.2,.8)*V.W;b.ty=R(.1,id==='garden'?.95:.82)*V.H;b.wait=R(2,5)}
 function drawB(c,b,dt){
  b.wait-=dt;if(b.wait<0||Math.hypot(b.tx-b.x,b.ty-b.y)<50)target(b);
  const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy)||1,turn=1-Math.exp(-dt*1.1);
  b.vx+=(dx/d*b.speed-b.vx)*turn+Math.sin(V.T*2.1+b.ph)*55*dt;b.vy+=(dy/d*b.speed-b.vy)*turn+Math.cos(V.T*2.7+b.ph*2)*60*dt;
  if(Math.random()<dt*.18)b.glide=R(.4,1.1);b.glide-=dt;
  if(b.glide<=0)b.ph+=dt*b.rate;
  const flap=b.glide>0?.42:(Math.sin(b.ph)*.5+.5)*1.38;
  const bob=Math.cos(b.ph)*5*b.depth;
  if(!V.calm){b.x+=b.vx*dt;b.y+=b.vy*dt}
  b.a+=(clamp(Math.atan2(b.vx,-b.vy+55),-.95,.95)-b.a)*turn*1.6;
  const s=(V.small?.135:.18)*b.depth*b.depth+.04,[fore,hind,pal]=kinds[b.kind],open=Math.cos(flap);
  c.save();c.translate(b.x,b.y+bob);c.rotate(b.a);c.scale(s,s);c.globalAlpha=.55+b.depth*.45;
  c.globalCompositeOperation='lighter';c.globalAlpha=.14;c.drawImage(glows[b.kind==='amber'?'gold':b.kind==='sakura'?'pink':b.kind==='violet'?'violet':'blue'],-260,-260,520,520);
  c.globalCompositeOperation='source-over';c.globalAlpha=.6+b.depth*.4;
  for(const side of[-1,1]){
   for(const[img,lag]of[[hind,.22],[fore,0]]){
    const o=Math.cos(clamp(flap-lag,0,1.45)),lift=Math.sin(flap-lag);
    c.save();c.transform(side*Math.max(.09,o),-lift*.34,0,1,0,0);c.drawImage(img,-10,-160);c.restore();
   }
  }
  // body, head, antennae
  c.fillStyle=pal[3];c.beginPath();c.ellipse(0,28,8,52,0,0,TAU);c.fill();c.beginPath();c.ellipse(0,-12,11,22,0,0,TAU);c.fill();c.beginPath();c.arc(0,-40,10,0,TAU);c.fill();
  c.strokeStyle=pal[3];c.lineWidth=3;for(const q of[-1,1]){c.beginPath();c.moveTo(q*4,-46);c.quadraticCurveTo(q*16,-96,q*(40+open*8),-118);c.stroke();c.beginPath();c.arc(q*(40+open*8),-118,5,0,TAU);c.fill()}
  c.restore();
 }
 function newP(kinds,anywhere){const depth=R(.35,1);return{img:petals[kinds[R(0,kinds.length)|0]],depth,x:R(-.1,1.1)*V.W,y:anywhere?R(0,V.H):-40,s:5+depth*depth*(V.small?15:21),r:R(0,TAU),vr:R(-1.3,1.3),f:R(0,TAU),vf:R(1,3),v:R(18,50)*depth,wind:R(8,42)}}
 return{
  enter(i){id=i;this.avoid=null;const c=CFG[i],k=V.small?.65:1;
   B=c[0].slice(0,V.small?Math.ceil(c[0].length*.7):9).map((t,j,a)=>newB(t,j,a.length));B.sort((a,b)=>a.depth-b.depth);B.forEach(target);
   P=Array.from({length:c[2]*k|0},()=>newP(c[1],true));P.kinds=c[1];
   F=Array.from({length:c[4]*k|0},()=>({x:R(0,1),y:R(.35,1),r:R(5,16),s:R(.2,.7),a:R(0,TAU),g:glows[c[3][0]]}));
   St=Array.from({length:c[5]*k|0},()=>({x:R(0,1),y:R(0,.46),r:R(.5,1.6),a:R(0,TAU),s:R(.6,2.2)}));},
  resize(){if(CFG[id])this.enter(id)},
  shoot(){shot=0},sweep(){swept=0;Sound.flutter()},
  burst(x,y,col,n){const g=glows.pink;for(let i=0;i<(V.small?n*.6:n);i++){const a=R(0,TAU),v=R(30,320);Sp.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:R(.8,2),age:0,r:R(3,12),g:i%3?g:glows.gold})}},
  sparkle(x,y,w,h){for(let i=0;i<70;i++)Sp.push({x:x+R(-.5,.5)*w,y:y+R(-.7,.7)*h,vx:R(-9,9),vy:R(-22,4),life:R(1,2.6),age:-i/24,r:R(3,11),g:i%2?glows.gold:glows.white})},
  draw(c,dt){
   const T=V.T,m=V.calm?0:1;
   // nothing ever flies across the portrait
   c.save();if(this.avoid){const a=this.avoid;c.beginPath();c.rect(0,0,V.W,V.H);c.rect(a.x,a.y,a.w,a.h);c.clip('evenodd')}
   c.globalCompositeOperation='lighter';
   for(const s of St){c.globalAlpha=.2+.8*Math.pow(Math.abs(Math.sin(T*s.s*.6+s.a)),3);const d=s.r*7;c.drawImage(glows.white,s.x*V.W-d/2,s.y*V.H-d/2,d,d)}
   shot+=dt;if(shot<1.5&&m){const k=shot/1.5,x=V.W*(1.02-k*.9),y=V.H*(.04+k*.24),g=c.createLinearGradient(x,y,x+190,y-52);g.addColorStop(0,'#fff');g.addColorStop(1,'transparent');c.globalAlpha=Math.sin(k*Math.PI);c.strokeStyle=g;c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+190,y-52);c.stroke();c.drawImage(glows.white,x-16,y-16,32,32)}
   for(const f of F){const x=(f.x*V.W+Math.sin(T*f.s+f.a)*46*m),y=f.y*V.H+Math.cos(T*f.s*1.3+f.a*2)*34*m;c.globalAlpha=Math.pow(Math.abs(Math.sin(T*f.s*1.7+f.a)),2)*.9;c.drawImage(f.g,x-f.r,y-f.r,f.r*2,f.r*2)}
   Sp=Sp.filter(p=>(p.age+=dt)<p.life);
   for(const p of Sp){if(p.age<0)continue;const k=1-p.age/p.life;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy=p.vy*.97+14*dt;c.globalAlpha=k;c.drawImage(p.g,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
   c.globalCompositeOperation='source-over';
   for(let i=0;i<P.length;i++){const p=P[i];p.y+=p.v*dt*m;p.x+=(p.wind+Math.sin(T*.7+p.f)*26)*dt*m;p.r+=p.vr*dt*m;p.f+=p.vf*dt*m;
    if(p.y>V.H+40||p.x>V.W*1.15){P[i]=newP(P.kinds,false);if(Math.random()<.4){P[i].x=-30;P[i].y=R(0,V.H*.7)}continue}
    c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(Math.cos(p.f)*.85+.15,1);c.globalAlpha=.45+p.depth*.5;c.drawImage(p.img,-p.s/2,-p.s/2,p.s,p.s);c.restore()}
   for(const b of B)drawB(c,b,dt);
   // a gust of petals between scenes
   swept+=dt;if(swept<2&&m){for(let i=0;i<(V.small?45:90);i++){const h=(i*73%97)/97,v=(i*37%89)/89,k=swept*(.9+v*.7)-h*.5;if(k<0||k>1.2)continue;
     const s=14+v*34;c.save();c.translate(-80+k*(V.W+160),V.H*(h*1.1-.05)+Math.sin(k*6+i)*50-k*V.H*.12);c.rotate(k*7+i);c.scale(Math.cos(k*9+i)*.8+.2,1);c.globalAlpha=.92;c.drawImage(petals[i%3],-s/2,-s/2,s,s);c.restore()}}
   c.restore();c.globalAlpha=1;
  }};
})();
