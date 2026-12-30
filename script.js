'use strict';
// ====== YOUR WORDS (edit here). [text, pause before it in seconds, style, effect] ======
const S=[
{id:'opening',start:2,l:[['Some moments are unexpected...',1],['Some surprises are unforgettable.',3],['Wait... this isn’t an ordinary night.',3,'','shoot'],['♥',3,'heart','beat'],['Someone has something special to tell you...',2],['A little surprise awaits...',4],['But first, I need to know something.',3],['Are you ready, Samruddhi? ♡',3,'gold']],btn:'YES, I’M READY ✨'},
{id:'heart',l:[['I wanna tell u something……❣️',4.5,'big']]},
{id:'story',l:[['Since 2025, from the moment I started talking with u...',1],['I thought u were a very <em>mischievous</em> and harami lil kid :), but after talking with u for a really long time and spending a lot of time with u on chat, I realised u were truly the most <em>adorable</em> person and also the most <em>unique</em> person in my life.',4],['We really match our vibes a lot. I love talking with u.',9],['Now it’s the ending of this year, and I wanna tell u something really, really important. Please don’t mind, but it’s something I thought was really important to share with u.',4]]},
{id:'click',l:[],btn:'CLICK HERE ✨'},
{id:'newyear',l:[['HAPPY NEW YEAR 2027',1.6,'year','boom'],['Now, there’s something I really want to wish for you...',2.5],['See, Samruddhi...',3.5],['This year is gonna be yours.',3],['Smash ur goals, enjoy ur life, be happy always, and just be surrounded by beautiful and good people like me. 😝',2.5],['Happpiest neww yearrrrr 😇🤗🤣',5,'big gold','boom']]},
{id:'wishes',l:[['And one more thing...',1,'gold'],['Whenever u will feel low or feel like u want someone to listen to ur things, I’m always there for u.',3],['I’ll not judge u in any situation, and our chat is always private, so don’t worry about sharing things with me, etc. 😇',6]]},
{id:'garden',l:[['A little garden, just for you 🌸',4,'','bloom'],['Every petal knew where to go.',13,'gold','chime']]},
{id:'rose',l:[['SAMRUDDHI',5.5,'sr','name'],['This is for you... 🌹',3.5],['Take this rose from me.',3,'','chime'],['With best wishes,\nBhavesh ❤️',3,'sign']],btn:'REPLAY ↻'}];

const $=s=>document.querySelector(s),scene=$('#scene'),music=$('#music'),shade=$('#shade'),controls=$('#controls'),nameSvg=$('#name');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fxC=$('#fx'),airC=$('#air'),fx=fxC.getContext('2d'),air=airC.getContext('2d');
const V={W:0,H:0,dpr:1,calm,small:false,t:0,T:0};

// readability veil, one per composition
const SHADE={
 opening:'radial-gradient(ellipse 58% 52% at 50% 52%,#140c2e99,#140c2e55 55%,transparent 100%)',
 heart:'radial-gradient(ellipse 46% 46% at 50% 38%,#0a0520e0,#0a052099 55%,transparent),linear-gradient(transparent 55%,#08051acc)',
 story:'radial-gradient(ellipse 70% 62% at 50% 52%,#090a24b3,#090a2466 60%,transparent)',
 click:'radial-gradient(ellipse at 50% 60%,transparent 30%,#04081aaa)',
 newyear:'radial-gradient(ellipse 66% 55% at 50% 58%,#08061c99,transparent)',
 wishes:'radial-gradient(ellipse 66% 52% at 50% 52%,#240d30b8,#240d3066 60%,transparent)',
 garden:'linear-gradient(transparent 70%,#07140fdd)',
 rose:'linear-gradient(transparent 52%,#0a0614cc 80%,#07040fee)'};

let n=0,busy=true,timers=[],act=[];
const later=(fn,s)=>timers.push(setTimeout(fn,s*1000));

function words(p){ // wrap words for animation without changing a single character
 const walk=el=>[...el.childNodes].forEach(node=>{
  if(node.nodeType===3){const f=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(w);return}const s=document.createElement('span');s.className='w';s.textContent=w;f.append(s)});node.replaceWith(f)}
  else walk(node)});
 walk(p);return p.querySelectorAll('.w');
}
function reveal(p){
 const w=p.querySelectorAll('.w');gsap.set(p,{visibility:'visible'});
 const slow=p.classList.contains('big')||p.classList.contains('year');
 gsap.fromTo(w,{opacity:0,y:calm?0:16,filter:calm?'none':'blur(9px)'},{opacity:1,y:0,filter:'blur(0px)',duration:slow?1.8:1.1,stagger:Math.min(slow?.22:.09,2.6/w.length),ease:'power2.out',clearProps:p.classList.contains('year')?'transform':'filter,transform'});
 if(p.classList.contains('year'))gsap.fromTo(p,{scale:.82},{scale:1,duration:3,ease:'power3.out'});
 const r=p.getBoundingClientRect();if(r.bottom>V.H-20)p.scrollIntoView({block:'end',behavior:'smooth'});
}

function writeName(){
 const W=V.W,H=V.H,size=Math.min(W*.092,H*.082,86),y=H*.575,half=Math.min(W*.47,size*4.6);
 nameSvg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 nameSvg.innerHTML=`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#fffbea"/><stop offset=".55" stop-color="#ffd27d"/><stop offset=".8" stop-color="#ff9fbe"/><stop offset="1" stop-color="#ffe6b8"/></linearGradient>
 <path id="arc" d="M${W/2-half-20} ${y-size*.35} Q${W/2} ${y+size*.75} ${W/2+half+20} ${y-size*.35}"/></defs>
 <path class="vine" d="M${W/2-half} ${y+size*.2} C${W/2-half*.6} ${y+size*1.05},${W/2-half*.2} ${y+size*.55},${W/2} ${y+size*.85} C${W/2+half*.2} ${y+size*.55},${W/2+half*.6} ${y+size*1.05},${W/2+half} ${y+size*.2}" fill="none" stroke="url(#g)" stroke-width="1.4" style="filter:drop-shadow(0 0 5px #ff8fb8)"/>
 <text font-size="${size}" fill="url(#g)" stroke="#fff1cc" stroke-width="1" style="filter:drop-shadow(0 0 10px #ff5f98) drop-shadow(0 3px 8px #14051c)"><textPath href="#arc" startOffset="50%" text-anchor="middle">SAMRUDDHI</textPath></text>`;
 const t=nameSvg.querySelector('text'),v=nameSvg.querySelector('.vine'),len=v.getTotalLength(),d=size*9;
 gsap.fromTo(t,{strokeDasharray:d,strokeDashoffset:d,fillOpacity:0},{strokeDashoffset:0,duration:3.2,ease:'power1.inOut'});
 gsap.to(t,{fillOpacity:1,duration:2,delay:1.8});
 gsap.fromTo(v,{strokeDasharray:len,strokeDashoffset:len},{strokeDashoffset:0,duration:3,delay:1.2,ease:'power2.inOut'});
 Nature.sparkle(W/2,y,half*2,size);
}

const effects={
 shoot(){Nature.shoot();Sound.sparkle()},
 beat(){Sound.heartbeat(.9);Nature.burst(V.W/2,V.H*.5,'#ff7fb0',70)},
 chime(){Sound.chime()},bloom(){Sound.bloom()},
 boom(){Shows.newyear.volley()},
 name(){writeName();Sound.chime()}};

function build(i){
 const s=S[i];n=i;timers.forEach(clearTimeout);timers=[];
 gsap.killTweensOf(scene);gsap.set(scene,{clearProps:'all'});nameSvg.innerHTML='';
 scene.dataset.scene=s.id;scene.innerHTML='<div class="box"></div>';scene.scrollTop=0;
 shade.style.background=SHADE[s.id];
 const box=scene.firstChild;let at=s.start||0;
 s.l.forEach(([text,wait,cls,effect])=>{
  const p=document.createElement('p');p.innerHTML=text;p.className=cls||'';words(p);box.append(p);at+=wait;
  later(()=>{reveal(p);effect&&effects[effect]()},at);
 });
 const b=document.createElement('button');b.className='btn';
 if(s.btn)b.textContent=s.btn;else b.innerHTML='NEXT ✨<i>›</i>';
 box.append(b);
 later(()=>{gsap.fromTo(b,{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:1.2});if(b.getBoundingClientRect().bottom>V.H)b.scrollIntoView({block:'end',behavior:'smooth'})},s.id==='click'?2.2:at+2);
 b.onclick=go;
}
function enter(i){
 const id=S[i].id;
 act.forEach(a=>a.leave&&a.leave());V.t=0;
 Scenery.show(id);Nature.enter(id);Sound.ambience(id);
 act=Shows[id]?[Shows[id]]:[];act.forEach(a=>a.enter&&a.enter());
 build(i);busy=false;
}
function go(){
 if(busy)return;busy=true;
 if(n===0){Sound.unlock();startMusic();Nature.burst(V.W/2,V.H/2,'#ffd9e8',150);Sound.heartbeat(1);Sound.chime()}else Sound.whoosh();
 const next=(n+1)%S.length;if(next===0)music.currentTime=0;
 Nature.sweep();
 gsap.to([scene,nameSvg,fxC,$('#rose')],{opacity:0,duration:.8,ease:'power1.in',onComplete(){
  timers.forEach(clearTimeout);enter(next);
  gsap.set([scene,nameSvg],{opacity:1});gsap.to([fxC,$('#rose')],{opacity:1,duration:1.2});
 }});
}

// ====== music controls ======
const vol=$('#vol'),level=()=>vol.value/100;
function fadeMusic(to,d=2){gsap.killTweensOf(music);gsap.to(music,{volume:to,duration:d,ease:'none'})}
function startMusic(){
 if(!music.paused)return;
 music.volume=0;music.play().then(()=>fadeMusic(level(),3)).catch(()=>{});
}
$('#play').onclick=()=>{Sound.unlock();if(music.paused)startMusic();else music.pause()};
music.onplay=()=>{controls.classList.add('playing');$('#play').setAttribute('aria-label','Pause music')};
music.onpause=()=>{controls.classList.remove('playing');$('#play').setAttribute('aria-label','Play music')};
$('#mute').onclick=()=>{Sound.unlock();music.muted=!music.muted;Sound.mute(music.muted);controls.classList.toggle('muted',music.muted);$('#mute').setAttribute('aria-label',music.muted?'Unmute sound':'Mute sound')};
vol.oninput=()=>{gsap.killTweensOf(music);music.volume=level();Sound.volume(level());if(music.muted&&level())$('#mute').click()};
addEventListener('pointerdown',()=>Sound.unlock(),{passive:true});
addEventListener('keydown',()=>Sound.unlock());

// ====== loop ======
function resize(){
 V.W=innerWidth;V.H=innerHeight;V.small=Math.min(V.W,V.H)<700;V.dpr=Math.min(devicePixelRatio||1,V.small?1.6:1.5);
 for(const[c,x]of[[fxC,fx],[airC,air]]){c.width=V.W*V.dpr;c.height=V.H*V.dpr;x.setTransform(V.dpr,0,0,V.dpr,0,0)}
 Scenery.resize();Nature.resize();act.forEach(a=>a.resize&&a.resize());
 if(S[n].id==='rose'&&nameSvg.firstChild)writeName();
}
let last=0,rt;
function frame(now){
 const T=now/1000,dt=Math.min(.05,T-last||.016);last=T;V.T=T;V.t+=dt;
 fx.clearRect(0,0,V.W,V.H);air.clearRect(0,0,V.W,V.H);
 Scenery.draw(dt);
 act.forEach(a=>a.draw(fx,V.t,dt));
 Nature.draw(air,dt);
 requestAnimationFrame(frame);
}
addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(resize,150)});
V.go=go;V.fadeMusic=fadeMusic;V.level=level;
const gate=$('#gate'),gateForm=$('#gate-form'),gatePassword=$('#gate-password'),gateError=$('#gate-error');
gateForm.addEventListener('submit',event=>{
 event.preventDefault();
 if(gatePassword.value!=='2027'){
  gateError.textContent='That passcode is not correct. Please try again.';
  gatePassword.select();
  return;
 }
 gate.hidden=true;
 resize();
 Scenery.load().then(()=>document.fonts.ready).then(()=>{enter(0);requestAnimationFrame(frame)});
});
