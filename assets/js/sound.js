'use strict';
// All sound effects are synthesised here; your MP3 is never touched.
const Sound=(()=>{
 let ac,out,noise,amb,ambId='',muted=false,level=.55,timer;
 const gain=()=>muted?0:level*1.4;
 function unlock(){
  if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
   out=ac.createGain();out.gain.value=gain();out.connect(ac.destination);
   noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   ambience(ambId,true)}
  if(ac.state==='suspended')ac.resume();
 }
 const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 function tone(f,d=1,v=.05,delay=0,to=f,type='sine',dest=out){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,.02,v,d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.1)}
 function hiss(d,v,f0,f1,delay=0,type='bandpass',q=1,a=.02){if(!ac)return;const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+delay;s.buffer=noise;s.loop=true;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,t,a,v,d);s.connect(fl).connect(g).connect(out);s.start(t,Math.random()*2);s.stop(t+a+d+.1)}
 function ambience(id,force){
  if(id===ambId&&!force)return;ambId=id;if(!ac)return;
  clearInterval(timer);if(amb){const a=amb;a.g.gain.setTargetAtTime(0,ac.currentTime,.5);setTimeout(()=>a.s.stop(),2500)}
  const cfg={opening:[500,.035,'bird'],heart:[220,.03],story:[350,.03,'cricket'],click:[420,.03,'drop'],newyear:[300,.02],wishes:[600,.025,'bird'],garden:[900,.03,'bird'],rose:[380,.025,'spark']}[id];
  if(!cfg)return;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();
  s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.value=cfg[0];l.frequency.value=.11;lg.gain.value=cfg[0]*.4;l.connect(lg).connect(f.frequency);l.start();
  g.gain.value=0;g.gain.setTargetAtTime(cfg[1],ac.currentTime,1);s.connect(f).connect(g).connect(out);s.start();amb={s,g};
  if(cfg[2])timer=setInterval(()=>{if(Math.random()>.55)return;const k=cfg[2],b=Math.random();
   if(k==='bird')for(let i=0;i<2+b*3;i++)tone(2400+b*1400,.09,.012,i*.13,3300+b*900);
   if(k==='cricket')for(let i=0;i<5;i++)tone(4300+b*300,.035,.006,i*.06);
   if(k==='drop')tone(700+b*500,.25,.02,0,1600+b*600);
   if(k==='spark')tone(1568+b*1500,1.4,.008);
  },1300);
 }
 return{unlock,ambience,
  volume(v){level=v;if(out)out.gain.value=gain()},mute(m){muted=m;if(out)out.gain.value=gain()},
  chime(){[784,988,1175,1568,1976].forEach((f,i)=>tone(f,2,.035,i*.13))},
  bloom(){[392,523,659,784,1047].forEach((f,i)=>tone(f,1.8,.035,i*.42,f,'triangle'))},
  sparkle(){for(let i=0;i<9;i++)tone(2600-i*170+Math.random()*200,.5,.015,i*.07);hiss(1.1,.05,6000,900,0,'bandpass',3)},
  whoosh(){hiss(.9,.09,300,2600,0,'bandpass',.8,.5);tone(660,1,.02,.2,990)},
  heartbeat(v=1){tone(75,.22,.5*v,0,42);tone(150,.1,.1*v,0,80);tone(66,.3,.35*v,.24,38)},
  flutter(){for(let i=0;i<6;i++)hiss(.05,.015,2500,1800,i*.08,'bandpass',2,.01)},
  launch(){hiss(.9,.035,900,3800,0,'bandpass',8,.1);tone(500,.9,.012,0,1500)},
  boom(){tone(95,1.1,.3,0,30);hiss(1.5,.22,1400,90,0,'lowpass',.5,.005);for(let i=0;i<14;i++)hiss(.04,.03+Math.random()*.04,5000,3000,.5+Math.random()*1.1,'highpass',1,.003)}
 };
})();
