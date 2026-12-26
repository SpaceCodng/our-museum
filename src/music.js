// a small original piano-like loop, synthesised so the file needs no audio
export class Music{
  constructor(){this.on=true;this.started=false;this.level=.5}
  start(song){if(this.started)return;this.started=true;
    if(song){this.el=new Audio(song);this.el.loop=true;this.el.volume=this.on?.6:0;this.el.play().catch(()=>{});return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A();const m=this.m=c.createGain();m.gain.value=this.on?this.level:0;m.connect(c.destination);
    const cv=c.createConvolver(),L=c.sampleRate*3,b=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.8)}cv.buffer=b;const wet=c.createGain();wet.gain.value=.55;cv.connect(wet).connect(m);this.dry=c.createGain();this.dry.connect(m);this.dry.connect(cv);
    this.next=c.currentTime+.2;this.step=0;this.iv=setInterval(()=>this.sched(),120);c.resume&&c.resume()}
  note(f,t,v,d){const c=this.c,g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(5200,f*7),t);lp.frequency.exponentialRampToValueAtTime(f*1.6,t+d*.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(v*.32,t+.32);g.gain.exponentialRampToValueAtTime(.0004,t+d);lp.connect(g).connect(this.dry);
    for(const [k,a,ty]of[[1,1,'triangle'],[2,.22,'sine'],[3.01,.07,'sine']]){const o=c.createOscillator(),x=c.createGain();o.type=ty;o.frequency.value=f*k;x.gain.value=a;o.connect(x).connect(lp);o.start(t);o.stop(t+d+.1)}}
  sched(){if(document.hidden){this.next=Math.max(this.next,this.c.currentTime+.1);return}const hz=n=>440*2**((n-69)/12),B=.43;
    const ch=[[41,60,65,69,72],[43,59,62,67,74],[40,59,64,67,71],[45,60,64,69,72],[41,57,60,65,72],[43,59,62,67,71],[36,60,64,67,72],[36,58,64,67,76]],mel=[[76,0,0,74,72,0],[74,0,71,0,67,0],[71,0,0,72,74,0],[72,0,0,0,69,0],[69,0,72,0,76,0],[74,0,0,71,67,0],[67,0,0,72,0,0],[0,0,76,0,74,0]];
    while(this.next<this.c.currentTime+.6){const s=this.step,bar=Math.floor(s/6)%8,k=s%6,C=ch[bar],h=()=>(Math.random()-.5)*.018,t=this.next+Math.max(0,h());if(k===0)this.note(hz(C[0]),t,.17,4);this.note(hz(C[[1,2,3,4,3,2][k]]),t,.055+Math.random()*.02,2.4);const n=mel[bar][k];if(n&&Math.floor(s/48)%3!==0)this.note(hz(n+(Math.floor(s/48)%3===2?12:0)),t+.01,.1,3);this.step++;this.next+=B}}
  toggle(){this.on=!this.on;if(this.el)this.el.volume=this.on?.6:0;if(this.m)this.m.gain.linearRampToValueAtTime(this.on?this.level:0,this.c.currentTime+.3);return this.on}
}
