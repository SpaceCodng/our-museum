// everything that is drawn on the big cinema screen
import {wrap} from './world.js';
const EM=',"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif';
const serif=s=>`${s}px "Instrument Serif"${EM}`,sans=(s,w='')=>`${w} ${s}px "Instrument Sans"${EM}`;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x);
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
// our own mascot: a little bear in glasses, holding a heart
export function bear(g,cx,cy,s,mood,t){
  g.save();g.translate(cx,cy+Math.sin(t*2.2)*2*s);g.scale(s,s);g.lineJoin=g.lineCap='round';g.strokeStyle='#4a3227';g.lineWidth=4;
  const f='#d9a878',e=(x,y,a,b,c,st=1)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=c;g.fill();if(st)g.stroke()};
  e(-26,92,17,12,f);e(26,92,17,12,f);e(0,58,40,38,f);e(0,64,24,24,'#f1d6b6',0);e(-41,-44,17,17,f);e(41,-44,17,17,f);e(-41,-43,8,8,'#eebda0',0);e(41,-43,8,8,'#eebda0',0);
  e(0,-8,56,48,f);e(0,10,22,16,'#f1d6b6',0);e(0,3,7,5,'#4a3227',0);
  e(-38,12,9,6,'rgba(228,110,100,.55)',0);e(38,12,9,6,'rgba(228,110,100,.55)',0);
  g.lineWidth=4;g.beginPath();
  if(mood==='happy'){g.moveTo(-11,12);g.quadraticCurveTo(0,28,11,12);g.closePath();g.fillStyle='#a8404a';g.fill();g.stroke()}
  else if(mood==='sad'){g.moveTo(-7,20);g.quadraticCurveTo(0,13,7,20);g.stroke()}else{g.moveTo(-8,13);g.quadraticCurveTo(-4,19,0,13);g.quadraticCurveTo(4,19,8,13);g.stroke()}
  for(const k of[-1,1]){const x=k*22;if(mood==='happy'){g.beginPath();g.moveTo(x-8,-9);g.quadraticCurveTo(x,-19,x+8,-9);g.stroke()}
    else{e(x,-11,7.5,mood==='sad'?9:8,'#33211a',0);e(x+2.5,-14.5,2.8,2.8,'#fff',0);if(mood==='sad'){e(x-2.5,-6.5,1.8,1.8,'#fff',0);g.beginPath();g.moveTo(x-k*8,-29);g.lineTo(x+k*6,-25);g.stroke()}}
    g.lineWidth=3.4;g.strokeStyle='#1e1a1c';rr(g,x-17,-27,34,31,11);g.stroke();g.strokeStyle='#4a3227';g.lineWidth=4}
  g.strokeStyle='#1e1a1c';g.lineWidth=3.4;g.beginPath();g.moveTo(-5,-15);g.quadraticCurveTo(0,-18,5,-15);g.stroke();g.strokeStyle='#4a3227';g.lineWidth=4;
  const b=1+Math.max(0,Math.sin(t*5))*.07;g.save();g.translate(0,58);g.scale(b,b);g.beginPath();g.moveTo(0,20);g.bezierCurveTo(-34,-4,-20,-26,0,-10);g.bezierCurveTo(20,-26,34,-4,0,20);g.fillStyle='#cf3556';g.fill();g.stroke();g.restore();
  e(-25,60,11,9,f);e(25,60,11,9,f);g.restore();
}
const NO=['are you sure? 👀','like… really sure? 🥺','the bear is getting emotional 🐻','okay but think about the ice cream 🍨','he rehearsed this and everything 😭','that button is broken, btw 🙃','last chance to press the other one 💗'];
export class Screen{
  constructor(W,photos,cfg){Object.assign(this,W.screen);this.W=W;this.p=photos;this.cfg=cfg;this.mode='idle';this.t0=0;this.no=0;this.hover='';this.last=0;
    this.reel=['20261122_231920','20261122_232308','20261122_230346','20261128_001516','20261128_010836','20261129_230614','20261206_233857','20261206_234008','20261206_234236'];
    this.lines=['one lantern-lit evening…','…and you, in every frame','a rose I still think about','one very loud night','and the best company in it','a flower as bright as you','us, always finding a mirror','a lake full of lights','and my favourite view: this one'];this.per=3;this.filmLen=2.4+this.reel.length*this.per+2.2}
  set(m,t){this.mode=m;this.t0=t;if(m==='ask')this.no=0;this.last=0}
  bg(id){const p=this.p[id];if(!p.tiny){const c=document.createElement('canvas');c.width=32;c.height=18;const g=c.getContext('2d'),s=Math.max(32/p.w,18/p.h);g.drawImage(p.img,16-p.w*s/2,9-p.h*s/2,p.w*s,p.h*s);p.tiny=c}return p.tiny}
  photo(id,k,a){const g=this.g,p=this.p[id];if(!p)return;g.globalAlpha=a;g.imageSmoothingQuality='high';g.drawImage(this.bg(id),-20,-20,1320,760);g.fillStyle='rgba(14,10,8,.5)';g.fillRect(0,0,1280,720);
    const s=Math.min(1080/p.w,660/p.h)*(1+k*.045),w=p.w*s,h=p.h*s;g.drawImage(p.img,640-w/2,352-h/2,w,h);g.globalAlpha=1}
  cream(){const g=this.g,r=g.createRadialGradient(640,330,120,640,360,800);r.addColorStop(0,'#fffaf1');r.addColorStop(1,'#eadcc3');g.fillStyle=r;g.fillRect(0,0,1280,720)}
  fit(txt,max,s){const g=this.g;g.font=serif(s);while(g.measureText(txt).width>max&&s>24)g.font=serif(--s);return s}
  rects(){const n=this.no,ys=1+Math.min(n,7)*.2,ns=Math.max(.5,1-n*.09),yw=250*ys,yh=88*Math.min(ys,1.75),nw=190*ns,nh=78*ns,gap=34,gone=n>=8;const tot=gone?yw:yw+gap+nw,x=640-tot/2,cy=n?572:560;
    return{yes:[x,cy-yh/2,yw,yh],no:gone?null:[x+yw+gap,cy-nh/2,nw,nh],ys,ns}}
  hit(u,v){if(this.mode!=='ask')return'';const x=u*1280,y=(1-v)*720,R=this.rects(),inn=(r,p=10)=>r&&x>r[0]-p&&x<r[0]+r[2]+p&&y>r[1]-p&&y<r[1]+r[3]+p;return inn(R.no,6)?'no':inn(R.yes)?'yes':''}
  draw(t){const fps=this.mode==='film'?30:24;if(t-this.last<1/fps)return;this.last=t;const g=this.g,q=t-this.t0,cfg=this.cfg;g.textAlign='center';g.globalAlpha=1;
    if(this.mode==='idle'){const n=this.reel.length,P=5,i=Math.floor(q/P)%n,f=(q%P)/P;this.photo(this.reel[i],f,1);const x=cl((f-.82)/.18);if(x>0)this.photo(this.reel[(i+1)%n],0,ease(x))}
    else if(this.mode==='film'){
      if(q<2.4){g.fillStyle='#100d0c';g.fillRect(0,0,1280,720);g.globalAlpha=ease(cl(q/.7))*ease(cl((2.4-q)/.5));g.fillStyle='#f5ecdf';g.font=serif(96);g.fillText('A little film about us',640,350);g.font=sans(28);g.fillStyle='#b5a794';g.fillText(`starring ${cfg.to} & ${cfg.from}`,640,412);g.globalAlpha=1}
      else{const r=(q-2.4)/this.per,i=Math.min(this.reel.length-1,Math.floor(r)),f=r-i;if(r<this.reel.length){this.photo(this.reel[i],f,1);const nx=cl((f-.84)/.16);if(nx>0&&i+1<this.reel.length)this.photo(this.reel[i+1],0,ease(nx));
          const a=ease(cl(f/.18))*ease(cl((1-f)/.16));const lg=g.createLinearGradient(0,560,0,720);lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=lg;g.fillRect(0,560,1280,160);g.globalAlpha=a;g.fillStyle='#fff7ea';g.font=serif(50);g.fillText(this.lines[i],640,684);g.globalAlpha=1;if(i===0&&f<.18){g.fillStyle=`rgba(16,13,12,${1-f/.18})`;g.fillRect(0,0,1280,720)}}
        else{const z=q-2.4-this.reel.length*this.per;this.photo(this.reel.at(-1),1,1);g.globalAlpha=ease(cl(z/.7));this.cream();g.globalAlpha=ease(cl((z-.5)/.5));g.fillStyle='#4a3a30';g.font=serif(92);g.fillText('one more thing…',640,385);g.globalAlpha=1}}
    }else if(this.mode==='ask'){this.cream();const n=this.no;bear(g,640,160,1.18,n?'sad':'shy',t);g.fillStyle='#43342b';const Q=cfg.question+' 🥺❤️';this.fit(Q,this.narrow?840:1120,104);g.fillText(Q,640,n?402:415);if(n){g.fillStyle='#8c7a6b';g.font=serif(46);g.fillText(NO[Math.min(n,NO.length)-1],640,466)}
      const R=this.rects(),bt=(r,c,sh,txt,tc,fs,hv)=>{if(!r)return;const[x,y,w,h]=r,l=hv?-3:0;g.fillStyle=sh;rr(g,x,y+7,w,h,h/2);g.fill();g.fillStyle=c;rr(g,x,y+l,w,h,h/2);g.fill();g.fillStyle=tc;g.font=sans(fs,'600');g.textBaseline='middle';g.fillText(txt,x+w/2,y+h/2+l+2);g.textBaseline='alphabetic'};
      bt(R.yes,this.hover==='yes'?'#d63f69':'#c93460','#94213f','Yes','#fff',42*Math.min(R.ys,1.8),this.hover==='yes');bt(R.no,this.hover==='no'?'#fff':'#fbf8f3','#d5c8b4','No','#5a4a40',36*R.ns,this.hover==='no')}
    else if(this.mode==='yes'){this.cream();const a=ease(cl(q/.7));bear(g,640,205,1.25*(.8+.2*a),'happy',t);g.globalAlpha=a;g.fillStyle='#43342b';const Q=cfg.yes+' ❤️';this.fit(Q,this.narrow?840:1120,124);g.fillText(Q,640,478);g.fillStyle='#8c7a6b';g.font=sans(38,'500');g.fillText(`${cfg.from} & ${cfg.to}`,640,556);g.globalAlpha=1}
    this.t.needsUpdate=true}
}
