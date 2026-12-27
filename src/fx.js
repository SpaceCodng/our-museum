// cracker sounds, all synthesised
export class Fx{
  constructor(){this.on=true}
  start(){if(this.c){this.c.resume&&this.c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A(),cp=c.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=8;this.m=c.createGain();this.m.gain.value=this.on?.8:0;this.m.connect(cp).connect(c.destination);
    const L=c.sampleRate*2,b=this.nb=c.createBuffer(1,L,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1;c.resume&&c.resume()}
  set(on){this.on=on;if(this.m)this.m.gain.linearRampToValueAtTime(on?.8:0,this.c.currentTime+.15)}
  get ok(){return this.c&&this.on&&!document.hidden}
  noise(t,dur,type,f0,f1,v,q=.7,att=.004){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(f).connect(g).connect(this.m);s.start(t,Math.random()*1.5);s.stop(t+dur+.05);return g}
  tone(t,dur,f0,f1,v,ty='sine'){const c=this.c,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0004,t+dur);o.connect(g).connect(this.m);o.start(t);o.stop(t+dur+.05)}
  boom(v=1){if(!this.ok)return;const t=this.c.currentTime+.09;this.tone(t,.7,95,32,.55*v);this.noise(t,1.5,'lowpass',900,70,.5*v);this.noise(t+.28,1.1,'lowpass',420,60,.13*v)}
  launch(v=1){if(!this.ok)return;const t=this.c.currentTime;this.noise(t,.9,'bandpass',500,2400,.07*v,1.4,.08);if(Math.random()<.5)this.tone(t+.05,1,700+Math.random()*300,2300,.022*v)}
  crackle(n=26,over=1.1,v=1){if(!this.ok)return;const t=this.c.currentTime+.1;for(let i=0;i<n;i++)this.noise(t+Math.random()*over,.035,'highpass',2600,1800,(.05+Math.random()*.09)*v,.5,.001)}
  pop(v=1){if(!this.ok)return;const t=this.c.currentTime;this.noise(t,.09,'bandpass',1500+Math.random()*900,300,.55*v,.6,.001);this.tone(t,.07,240,70,.24*v)}
  hiss(dur,v=1){if(!this.ok)return;const t=this.c.currentTime;this.noise(t,dur,'bandpass',3600,2500,.085*v,.5,.6)}
  match(){if(!this.ok)return;this.noise(this.c.currentTime,.55,'highpass',1800,4200,.1,.5,.02)}
  chime(i=0){if(!this.ok)return;const t=this.c.currentTime,s=[72,76,79,84,88][i%5];this.tone(t,2.2,440*2**((s-69)/12),440*2**((s-69)/12),.06);this.tone(t,1.2,880*2**((s-69)/12),880*2**((s-69)/12),.02)}
}
