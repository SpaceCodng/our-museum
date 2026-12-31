import * as THREE from 'three';
export const HALL={x:10,z0:0,z1:-33,h:5.2};
export const SCREEN={x:0,y:2.45,z:-32.86,w:6.4,h:3.6};
export const BENCH={x:0,z:-26.6,w:2.3,d:.52,h:.47};
export const EXIT={x:7,z:-33},DOOR27={x:-7,z:-33};
export const STAGE={him:[-2.75,-29.9],her:[-1.75,-29.9]};
// id, title, date   (titles are editable inside the app)
export const PHOTOS={
 left:{title:'A day to remember',sub:'22 November 2026',items:[['20261122_230236','Across the table from you'],['20261122_230301','The whole room, and you'],['20261122_230346','You and a rose'],['20261122_230400','Looking away'],['20261122_230404','That look'],['IMG-20261123-WA0009','Still my favourite view'],['20261122_231920','Selfie under the lantern'],['20261122_232054','You, outside the Roastery'],['20261122_232308','Under the fairy lights']],date:'22 Nov 2026'},
 right:{title:'Mirror ball night',sub:'28 November 2026',items:[['20261128_001516','Lost in the crowd, together'],['20261128_010836','All dressed up'],['20261128_010929','Matching glasses'],['20261128_011013','Holding on'],['20261128_011317','Brighter than the mirror ball'],['20261128_011337','That dress'],['20261128_011516','Glitter everywhere'],['20261128_011526','Lost in the lights'],['20261129_230614','You and your sunflower','29 Nov 2026']],date:'28 Nov 2026'},
 hero:[['20261206_234236','Us, by the lake','6 Dec 2026']],
 aBack:[['20261122_231838','Standing next to you','22 Nov 2026'],['20261122_232251','Dressed up, smiling','22 Nov 2026']],
 bFront:[['20261206_233857','Mirror, mirror','6 Dec 2026'],['20261206_234050','City lights behind you','6 Dec 2026']],
 bBack:[['20261206_234008','You and the whole lake','6 Dec 2026']],
 front:[['Screenshot_20261108_130339_Instagram','Pretty in pink',''],['20261123_140250','The whole day on one page','22 Nov 2026'],['Snapchat-673952653','Ice cream first','']]
};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,s=true)=>{const t=new THREE.CanvasTexture(c);if(s)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export const wrap=(g,text,w)=>{const L=[];let l='';for(const k of text.split(/\s+/)){const n=l?l+' '+k:k;if(g.measureText(n).width>w&&l){L.push(l);l=k}else l=n}if(l)L.push(l);return L};
export function buildWorld(scene,photoTex,cfg){
  const S=new THREE.Group();scene.add(S);const solids=[],frames=[],dim={mats:[],pools:[]},W={S,solids,frames,dim};
  const std=(c,r=.95,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.35,...x});
  const box=(w,h,d,m,x,y,z,p=S)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.receiveShadow=true;p.add(b);return b};
  const {x:X,z1:Z1,h:H}=HALL,len=-Z1,mz=Z1/2;
  const wallM=std('#d8d5cf'),blackM=std('#1d1d20',.9),plinthM=std('#ecebe8',.85),dark=std('#131316',.6);
  // floor
  {const [c,g]=cv(1024,1024);g.fillStyle='#cfc3ae';g.fillRect(0,0,1024,1024);for(let i=0;i<26000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,248,232':'120,98,70'},${Math.random()*.05})`;g.fillRect(Math.random()*1024,Math.random()*1024,2+Math.random()*5,2)}
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){g.fillStyle=`rgba(${(a+b)%2?'255,250,238':'110,90,64'},.035)`;g.fillRect(a*512,b*512,512,512)}
   g.strokeStyle='rgba(96,78,54,.28)';g.lineWidth=2.4;for(const q of[0,512,1024]){g.beginPath();g.moveTo(q,0);g.lineTo(q,1024);g.moveTo(0,q);g.lineTo(1024,q);g.stroke()}
   const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(X*2/3.2,len/3.2);const f=new THREE.Mesh(new THREE.PlaneGeometry(X*2,len),std('#ffffff',.52,{map:t,envMapIntensity:.5}));f.rotation.x=-Math.PI/2;f.position.set(0,0,mz);f.receiveShadow=true;S.add(f);W.floor=f}
  // ceiling grid
  {const [c,g]=cv(512,512);g.fillStyle='#24252b';g.fillRect(0,0,512,512);const r=g.createLinearGradient(0,0,512,512);r.addColorStop(0,'rgba(255,255,255,.035)');r.addColorStop(1,'rgba(0,0,0,.1)');g.fillStyle=r;g.fillRect(0,0,512,512);g.strokeStyle='#5b5d66';g.lineWidth=7;g.strokeRect(0,0,512,512);
   const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(X*2/2.5,len/2.5);const f=new THREE.Mesh(new THREE.PlaneGeometry(X*2,len),new THREE.MeshBasicMaterial({map:t,color:'#c9c9d2'}));f.rotation.x=Math.PI/2;f.position.set(0,H,mz);S.add(f);dim.mats.push(f.material)}
  // walls
  const door=1.5,dh=3.4;
  box(.4,H,len+.8,wallM,-X-.2,H/2,mz);box(.4,H,len+.8,wallM,X+.2,H/2,mz);box(X*2,H,.4,wallM,0,H/2,Z1-.2);
  box(X-door,H,.4,wallM,-(X+door)/2,H/2,.2);box(X-door,H,.4,wallM,(X+door)/2,H/2,.2);box(door*2,H-dh,.4,wallM,0,(H+dh)/2,.2);
  // ambient occlusion strips
  const [ac,ag]=cv(4,128),gr=ag.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(40,30,20,0)');gr.addColorStop(.55,'rgba(40,30,20,.05)');gr.addColorStop(1,'rgba(40,30,20,.3)');ag.fillStyle=gr;ag.fillRect(0,0,4,128);const aoT=tex(ac),aoM=new THREE.MeshBasicMaterial({map:aoT,transparent:true,depthWrite:false});
  const ao=(w,d,x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),aoM);m.rotation.set(-Math.PI/2,ry,0,'YXZ');m.position.set(x,.004,z);S.add(m)};
  // (dark edge of the strip points to local +z)
  const aoUp=(w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),aoM);m.rotation.y=ry;m.position.set(x,y,z);S.add(m)};
  const E=.012;aoUp(len,.3,-X+E,.15,mz,Math.PI/2);aoUp(len,.3,X-E,.15,mz,-Math.PI/2);aoUp(X*2,.3,0,.15,Z1+E,0);
  ao(len,.9,-X+.45,mz,-Math.PI/2);ao(len,.9,X-.45,mz,Math.PI/2);ao(X*2,.9,0,Z1+.45,Math.PI);
  for(const s of[-1,1])ao(X-door,.9,s*(X+door)/2,-.45,0);
  const solid=(x,z,w,d,h=9)=>solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});
  const around=(x,z,w,d)=>{const e=.42,K=64,[c,g]=cv(256,256);const W2=w+e*2,D2=d+e*2,sx=256/W2,sy=256/D2;g.filter='blur(10px)';g.fillStyle='rgba(36,27,18,.62)';g.fillRect(e*.62*sx,e*.62*sy,256-e*1.24*sx,256-e*1.24*sy);const m=new THREE.Mesh(new THREE.PlaneGeometry(W2,D2),new THREE.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.005,z);S.add(m)};
  // free-standing black walls on white plinths
  const fw=7.6;
  const FA={z:-9.5},FB={z:-19};
  for(const F of[FA,FB]){box(fw,4.4,.5,blackM,0,2.2,F.z);box(fw+1.1,.42,2.1,plinthM,0,.21,F.z);box(fw+1.12,.03,2.12,dark,0,.015,F.z);solid(0,F.z,fw+1.1,2.1);around(0,F.z,fw+1.1,2.1)}
  // light pool
  const [pc,pg]=cv(256,384);{const im=pg.createImageData(256,384);for(let y=0;y<384;y++)for(let x=0;x<256;x++){const v=y/384,u=(x-127.5)/127.5,w=.16+.72*Math.pow(v,.62),e=Math.exp(-Math.pow(Math.abs(u)/w,2.6)*1.9),f=Math.min(1,v*9)*Math.pow(1-v,1.15)*(.5+.9*Math.exp(-Math.pow((v-.2)/.24,2)));const a=e*f*(1-Math.pow(Math.abs(u),6));im.data.set([255,238,208,Math.min(255,a*255)],(y*256+x)*4)}pg.putImageData(im,0,0)}
  const poolT=tex(pc);const pool=(g,w,h,y,o,z=.014)=>{const m=new THREE.MeshBasicMaterial({map:poolT,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});m.userData.o=o;dim.pools.push(m);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(0,y,z);g.add(p)};
  const spotG=new THREE.CylinderGeometry(.045,.06,.2,14),tipM=new THREE.MeshBasicMaterial({color:'#fff3d6',toneMapped:false});
  const spot=(g,y,z)=>{box(.03,H-y,.03,dark,0,(H+y)/2,z,g);const s=new THREE.Mesh(spotG,dark);s.position.set(0,y-.02,z-.05);s.rotation.x=.75;g.add(s);const t=new THREE.Mesh(new THREE.CircleGeometry(.05,14),tipM);t.position.set(0,y-.095,z-.122);t.rotation.x=Math.PI/2+.75;g.add(t)};
  const text=(w,h,draw,pw=1024)=>{const [c,g]=cv(pw,Math.round(pw*h/w));draw(g,c.width,c.height);const t=tex(c),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.userData={draw,c,g,t};dim.mats.push(m.material);return m};
  W.redraw=m=>{const {draw,c,g,t}=m.userData;g.clearRect(0,0,c.width,c.height);draw(g,c.width,c.height);t.needsUpdate=true};W.texts=[];
  const serif=(s,i='')=>`${i} ${s}px "Instrument Serif"`,sans=(s,w='')=>`${w} ${s}px "Instrument Sans"`;
  // hang one photo. (x,z) on wall, ry = facing
  const hang=(it,x,z,ry,opt={})=>{const [id,title,date]=it,p=photoTex[id];if(!p)return;const ar=p.w/p.h;const {ph=1.62,cy=1.82,black=false,label=true,poolO=black?.17:.3}=opt;
    let h=ph,w=h*ar;const mxw=opt.maxW||2.35;if(w>mxw){w=mxw;h=w/ar}
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const mat=.075,fr=black?.0:.024;
    const fm=new THREE.Mesh(new THREE.BoxGeometry(w+mat*2+fr*2,h+mat*2+fr*2,.05),black?plinthM:dark);fm.position.set(0,cy,.03);g.add(fm);
    const mt=new THREE.Mesh(new THREE.PlaneGeometry(w+mat*2,h+mat*2),new THREE.MeshBasicMaterial({color:'#f6f4ef'}));mt.position.set(0,cy,.0565);g.add(mt);dim.mats.push(mt.material);
    const im=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:p.t,toneMapped:false}));im.position.set(0,cy,.0585);g.add(im);dim.mats.push(im.material);
    // soft shadow behind the frame
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(w+.6,h+.6),new THREE.MeshBasicMaterial({map:shadowT,transparent:true,depthWrite:false,opacity:black?0:.6}));sh.position.set(.03,cy-.07,.006);g.add(sh);
    pool(g,Math.max(2.5,w+1.7),3.7,2.9,poolO);if(!opt.noSpot)spot(g,opt.spotY||4.35,1.05);
    const f={id,title,date:date??opt.date??'',mesh:im,g,w:w+mat*2,h:h+mat*2,cy,pos:new THREE.Vector3(x,cy,z),n:new THREE.Vector3(Math.sin(ry),0,Math.cos(ry)),src:p.src,hit:fm};im.userData.frame=f;fm.userData.frame=f;mt.userData.frame=f;
    if(label){const lm=text(.36,.15,(c,W0,H0)=>{c.fillStyle='#fbfaf7';c.fillRect(0,0,W0,H0);c.fillStyle='#26231f';let q=52;c.font=serif(q);const ti=cfg.captions[id]||title;while(c.measureText(ti).width>W0-48&&q>20)c.font=serif(--q);c.fillText(ti,24,f.date?84:116);c.fillStyle='#857d72';c.font=sans(28);c.fillText(f.date,24,140)},512);
      if(opt.labelBelow)lm.position.set(-w/2+.12,cy-h/2-mat-.16,.02);else lm.position.set(w/2+mat+.3,cy-h/2+.02,.012);g.add(lm);f.label=lm}
    frames.push(f);return f};
  const [sc,sg]=cv(128,128);sg.filter='blur(12px)';sg.fillStyle='rgba(20,14,8,.75)';sg.fillRect(24,24,80,80);const shadowT=tex(sc);
  const title=(t,s,x,z,ry,w=2.5,y=2.15,col='#2b2722',c2='#7d756a')=>{const m=text(w,w*.62,(g,W0,H0)=>{g.fillStyle=col;g.font=serif(150);const L=wrap(g,t,W0-20);let y0=130;for(const l of L){g.fillText(l,6,y0);y0+=134}g.font=sans(42);g.fillStyle=c2;g.fillText(s,10,y0-42)});const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;m.position.set(0,y,.012);g.add(m);S.add(g)};
  // long walls, evenly spaced
  const run=(R,x,ry,dir)=>{const A=[{t:1,w:2.4},...R.items.map(i=>{const p=photoTex[i[0]];return{i,w:Math.min(2.35,1.62*(p?p.w/p.h:1))+.2+.42}})];const za=-1.6,zb=-24.6,tot=A.reduce((a,b)=>a+b.w,0),gap=(za-zb-tot)/(A.length-1);let z=za;for(const a of A){const c=z-a.w/2;z-=a.w+gap;a.t?title(R.title,R.sub,x,c,ry):hang(a.i,x,c,ry,{date:R.date})}};
  run(PHOTOS.left,-X+.001,Math.PI/2);run(PHOTOS.right,X-.001,-Math.PI/2);
  hang(PHOTOS.hero[0],-.75,FA.z+.251,0,{ph:2.55,cy:2.35,black:true,label:false,maxW:4,poolO:.2,noSpot:true});
  for(const s of[-1,1])hang(PHOTOS.aBack[(s+1)/2],s*1.75,FA.z-.251,Math.PI,{ph:2.1,cy:2.25,black:true,labelBelow:true,maxW:3,noSpot:true});
  for(const s of[-1,1])hang(PHOTOS.bFront[(s+1)/2],s*1.25+1.1,FB.z+.251,0,{ph:2.1,cy:2.25,black:true,labelBelow:true,maxW:3,noSpot:true});
  title('By the lake','6 December 2026',-2.5,FB.z+.252,0,1.9,2.5,'#f3efe8','#a8a197');
  hang(PHOTOS.bBack[0],0,FB.z-.251,Math.PI,{ph:2.3,cy:2.3,black:true,labelBelow:true,maxW:3.3,noSpot:true});
  hang(PHOTOS.front[0],-7.6,-.001,Math.PI);hang(PHOTOS.front[1],-4.4,-.001,Math.PI);hang(PHOTOS.front[2],5.4,-.001,Math.PI);
  title('Little moments','the ones in between',7.6,-.001,Math.PI,2.1);
  // plaque on the plinth, as in "For Emma"
  {const g=new THREE.Group();g.position.set(2.25,0,FA.z+1.55);S.add(g);box(1.7,.95,.62,plinthM,0,.475,0,g).castShadow=true;box(1.72,.03,.64,dark,0,.015,0,g);solid(2.25,FA.z+1.55,1.7,.62);
   const slab=new THREE.Group();slab.position.set(0,1.22,.02);slab.rotation.x=-.2;g.add(slab);box(1.5,.72,.05,new THREE.MeshBasicMaterial({color:'#1a1a1d'}),0,0,0,slab);
   const m=text(1.5,.72,(c,w,h)=>{c.textAlign='center';c.fillStyle='#b7ad9d';c.font=sans(27);c.fillText('A permanent collection',w/2,82);c.fillStyle='#fbf7ef';let s=104;c.font=serif(s);while(c.measureText('For '+cfg.to).width>w-120)c.font=serif(--s);c.fillText('For '+cfg.to,w/2,192);c.fillStyle='#d9d2c5';c.font=serif(39);wrap(c,cfg.plaque,w-170).slice(0,4).forEach((l,i)=>c.fillText(l,w/2,264+i*46));c.fillStyle='#a49a8a';c.font=sans(27);c.fillText('from '+cfg.from,w/2,h-26)});m.position.z=.027;slab.add(m);W.texts.push(m);const pg2=new THREE.Group();g.add(pg2)}
  // exhibits
  const ped=(x,z,h=1.02)=>{const b=box(.62,h,.62,plinthM,x,h/2,z);b.castShadow=true;box(.64,.03,.64,dark,x,.015,z);solid(x,z,.62,.62);around(x,z,.62,.62);return h};
  const sprite=(x,y,z,s)=>{};
  const glass=new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.13,roughness:.03,metalness:.1,envMapIntensity:2.2,depthWrite:false,side:THREE.DoubleSide});
  {const x=-4.9,z=-14.3,h=ped(x,z),g=new THREE.Group();g.position.set(x,h,z);S.add(g); // the rose under glass
   const base=new THREE.Mesh(new THREE.CylinderGeometry(.21,.23,.045,40),std('#3b2417',.45));base.position.y=.022;g.add(base);
   const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push(new THREE.Vector2(t<.62?.185:.185*Math.cos((t-.62)/.38*Math.PI/2)+.0001,.045+(t<.62?t*.72:.4464+.185*Math.sin((t-.62)/.38*Math.PI/2))))}g.add(new THREE.Mesh(new THREE.LatheGeometry(pts,44),glass));
   const r=new THREE.Group();g.add(r);r.rotation.z=.09;const green=std('#3c6132',.8);const st=new THREE.Mesh(new THREE.CylinderGeometry(.006,.007,.36,8),green);st.position.y=.225;r.add(st);
   const pet=(col,n,rad,tilt,s,y)=>{for(let i=0;i<n;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10,0,Math.PI),new THREE.MeshStandardMaterial({color:col,roughness:.7,side:THREE.DoubleSide}));q.scale.set(s,s*1.15,s*.42);const a=i/n*6.283+y*40;const o=new THREE.Group();o.rotation.y=a;q.position.set(0,y,rad);q.rotation.x=tilt;o.add(q);r.add(o)}};
   pet('#e8a48e',5,.026,.42,1,.43);pet('#dd7a6d',5,.019,.24,.86,.437);pet('#c9525a',4,.011,.1,.7,.443);pet('#b23a4b',3,.004,0,.52,.447);
   for(const [y,a]of[[.2,.4],[.28,3.4]]){const l=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8),green);l.scale.set(.5,.12,1);l.position.set(Math.sin(a)*.045,y,Math.cos(a)*.045);l.rotation.set(-.5,a,0,'YXZ');r.add(l)}
   for(const [a,b]of[[.09,.04],[-.06,.1],[.02,-.11]]){const f=new THREE.Mesh(new THREE.SphereGeometry(.026,10,8),std('#d9776c',.7));f.scale.set(1,.12,.75);f.position.set(a,.05,b);g.add(f)}}
  {const x=4.9,z=-23.4,h=ped(x,z),g=new THREE.Group();g.position.set(x,h,z);S.add(g); // sunflower bouquet
   const cone=new THREE.Mesh(new THREE.CylinderGeometry(.19,.05,.4,26,1,true),new THREE.MeshStandardMaterial({color:'#efe6cf',roughness:.9,side:THREE.DoubleSide}));cone.position.y=.2;g.add(cone);const rb=new THREE.Mesh(new THREE.TorusGeometry(.082,.012,8,24),std('#c79a4c',.4));rb.rotation.x=Math.PI/2;rb.position.y=.1;g.add(rb);
   const fl=(px,py,pz,rx,rz,s)=>{const f=new THREE.Group();f.position.set(px,py,pz);f.rotation.set(rx,0,rz);f.scale.setScalar(s);g.add(f);const c=new THREE.Mesh(new THREE.SphereGeometry(.055,20,12),std('#3b2210',.95));c.scale.y=.4;f.add(c);for(let k=0;k<2;k++)for(let i=0;i<15;i++){const a=(i+k*.5)/15*6.283,p=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),std(k?'#f2b01e':'#f7c630',.8));p.scale.set(.32,.1,1);p.position.set(Math.sin(a)*.088,-.006*k,Math.cos(a)*.088);p.rotation.set(k?.05:-.18,a,0,'YXZ');f.add(p)}};
   fl(0,.45,.05,.55,0,1.05);fl(-.12,.43,-.03,.1,.45,.78);fl(.12,.43,-.03,.1,-.45,.78);const lf=std('#4d7a3a',.85);for(let i=0;i<7;i++){const a=i/7*6.283,l=new THREE.Mesh(new THREE.SphereGeometry(.08,10,6),lf);l.scale.set(.4,.08,1);l.position.set(Math.sin(a)*.15,.4,Math.cos(a)*.15);l.rotation.set(-.6,a,0,'YXZ');g.add(l)}}
  {const x=4.9,z=-14.3; // mirror ball
   const r=.46,b=new THREE.Group();b.position.set(x,3.05,z);S.add(b);const geo=new THREE.PlaneGeometry(1,1),n=[];const st=24;for(let i=1;i<st;i++){const p=i/st*Math.PI,c=Math.max(4,Math.round(Math.sin(p)*st*2));for(let j=0;j<c;j++)n.push([p,j/c*6.283,Math.sin(p)*6.283*r/c])}
   const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:'#e9edf5',roughness:.08,metalness:1,envMapIntensity:2.6}),n.length),o=new THREE.Object3D();n.forEach(([p,a,w],i)=>{const v=new THREE.Vector3(Math.sin(p)*Math.sin(a),Math.cos(p),Math.sin(p)*Math.cos(a));o.position.copy(v).multiplyScalar(r);o.lookAt(v.clone().multiplyScalar(2).add(new THREE.Vector3((Math.random()-.5)*.09,(Math.random()-.5)*.09,0)));o.scale.set(w*.9,Math.PI*r/st*.9,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});b.add(im);
   b.add(new THREE.Mesh(new THREE.SphereGeometry(r*.985,24,16),std('#3a3c44',.4)));box(.015,H-3.05,.015,dark,x,(H+3.5)/2,z);W.ball=b;
   const N=150,sp=new THREE.InstancedMesh(new THREE.CircleGeometry(.05,8),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),N);const dirs=[];for(let i=0;i<N;i++){const y=-.98+Math.random()*1.3,a=Math.random()*6.283,s=Math.sqrt(Math.max(0,1-y*y));dirs.push(new THREE.Vector3(Math.sin(a)*s,y,Math.cos(a)*s))}sp.frustumCulled=false;S.add(sp);W.sparks=sp;const pal=['#ffffff','#ff9ec2','#ffd58a','#a9c6ff','#ffffff','#d6b0ff'].map(c=>new THREE.Color(c));for(let i=0;i<N;i++)sp.setColorAt(i,pal[i%6]);
   const v=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),O=b.position;W.sparkle=t=>{b.rotation.y=t*.32;for(let i=0;i<N;i++){v.copy(dirs[i]).applyAxisAngle(Y,t*.32);let k=1e9,nx=0,ny=0,nz=0;if(v.y<0){const q=-O.y/v.y;if(q<k){k=q;nx=0;ny=1;nz=0}}if(v.y>0){const q=(H-O.y)/v.y;if(q<k){k=q;ny=-1}}if(v.x>0){const q=(X-O.x)/v.x;if(q<k){k=q;nx=-1;ny=0}}
     let ok=k<7.5;const px=O.x+v.x*k,py=O.y+v.y*k,pz=O.z+v.z*k;if(pz<-18||pz>-10.6||px<-1)ok=false;o.position.set(px+nx*.02,py+ny*.02,pz+nz*.02);o.lookAt(px+nx,py+ny,pz+nz);const s=ok?(.6+k*.14)*(W.sparkK||1):0;o.scale.set(s,s,1);o.updateMatrix();sp.setMatrixAt(i,o.matrix)}sp.instanceMatrix.needsUpdate=true}}
  // a door to the night garden
  {const [c,g]=cv(512,768),q=g.createLinearGradient(0,0,0,768);q.addColorStop(0,'#0a0d2c');q.addColorStop(.62,'#33205a');q.addColorStop(.8,'#8a4258');q.addColorStop(.805,'#141432');q.addColorStop(1,'#0c0c22');g.fillStyle=q;g.fillRect(0,0,512,768);for(let i=0;i<130;i++){g.fillStyle=`rgba(255,244,224,${Math.random()*.9})`;g.fillRect(Math.random()*512,Math.random()*480,2,2)}
   for(let x=0;x<512;){const w=14+Math.random()*30,h=20+Math.random()*70;g.fillStyle='#17132f';g.fillRect(x,616-h,w+1,h);g.fillStyle='rgba(255,208,130,.85)';for(let i=0;i<5;i++)g.fillRect(x+3+Math.random()*(w-7),616-h+5+Math.random()*(h-10),3,3);x+=w}
   g.globalCompositeOperation='lighter';for(const[x,y,r,a]of[[170,190,120,'255,86,130'],[352,300,92,'255,190,86'],[330,110,62,'120,150,255']])for(let i=0;i<40;i++){const t=i/40*6.283,k=r*(.86+Math.random()*.2),l=g.createLinearGradient(x,y,x+Math.sin(t)*k,y+Math.cos(t)*k+r*.1);l.addColorStop(0,`rgba(${a},0)`);l.addColorStop(1,`rgba(${a},.95)`);g.strokeStyle=l;g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.sin(t)*k*.7,y+Math.cos(t)*k*.7,x+Math.sin(t)*k,y+Math.cos(t)*k+r*.12);g.stroke()}g.globalCompositeOperation='source-over';
   const {x,z}=EXIT,m=new THREE.Mesh(new THREE.PlaneGeometry(2,3),new THREE.MeshBasicMaterial({map:tex(c),toneMapped:false}));m.position.set(x,1.5,z+.03);S.add(m);W.exit=m;box(.13,3.1,.16,dark,x-1.06,1.55,z+.06);box(.13,3.1,.16,dark,x+1.06,1.55,z+.06);box(2.25,.13,.16,dark,x,3.08,z+.06);
   const s=text(2.4,.42,(g,w,h)=>{g.textAlign='center';g.fillStyle='#2b2722';g.font=serif(118);g.fillText('The night garden',w/2,h*.68)});s.position.set(x,3.45,z+.014);S.add(s);
   const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:poolT,color:'#b58cff',transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.set(x,.008,z+1.3);S.add(fl)}
  // a door to the 2027 room
  {const [c,g]=cv(512,768),q=g.createRadialGradient(256,300,30,256,380,480);q.addColorStop(0,'#fff3d8');q.addColorStop(.5,'#efc48c');q.addColorStop(1,'#8a4a4a');g.fillStyle=q;g.fillRect(0,0,512,768);g.fillStyle='#5b2740';g.beginPath();g.moveTo(0,768);g.lineTo(0,640);g.quadraticCurveTo(256,560,512,640);g.lineTo(512,768);g.fill();
   ['#3f6fa8','#c23a5e','#b8478f','#dc8f2c','#d1a72e','#2f8a86','#5a8048','#7357ad','#c4632c','#a8432f','#7f2c49','#262d49'].forEach((k,i)=>{const a=(i-5.5)/5.5,x=256+Math.sin(a*1.32)*222,h=190+Math.abs(a)**2*190,w=9+Math.cos(a*1.32)*25,y=596+Math.abs(a)**2*34;g.fillStyle='#fbf1dd';g.fillRect(x-w/2-3,y-h-4,w+6,h+4);g.fillStyle=k;g.fillRect(x-w/2,y-h,w,h);g.fillStyle='rgba(255,226,160,.9)';g.fillRect(x+w*.2,y-h*.48,3,3)});g.fillStyle='#7a2743';g.textAlign='center';g.font=serif(168);g.fillText('2027',256,186);
   const {x,z}=DOOR27,m=new THREE.Mesh(new THREE.PlaneGeometry(2,3),new THREE.MeshBasicMaterial({map:tex(c),toneMapped:false}));m.position.set(x,1.5,z+.03);S.add(m);W.exit27=m;box(.13,3.1,.16,dark,x-1.06,1.55,z+.06);box(.13,3.1,.16,dark,x+1.06,1.55,z+.06);box(2.25,.13,.16,dark,x,3.08,z+.06);
   const s=text(2.4,.42,(g,w,h)=>{g.textAlign='center';g.fillStyle='#2b2722';g.font=serif(118);g.fillText('Twelve doors',w/2,h*.68)});s.position.set(x,3.45,z+.014);S.add(s);
   const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:poolT,color:'#ffc07a',transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.set(x,.008,z+1.3);S.add(fl);
   const o=text(3,.46,(g,w,h)=>{g.textAlign='center';g.fillStyle='#2b2722';g.font=serif(112);g.fillText('Out to Hyderabad',w/2,h*.7)});o.position.set(0,3.78,-.014);o.rotation.y=Math.PI;S.add(o)}
  // cinema
  {const {x,y,z,w,h}=SCREEN;box(w+.24,h+.24,.12,dark,x,y,z-.075);const [c,g]=cv(1280,720);const t=tex(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,z);S.add(m);W.screen={mesh:m,c,g,t};
   const [gc,gg]=cv(256,256),rg=gg.createRadialGradient(128,128,10,128,128,128);rg.addColorStop(0,'rgba(255,240,220,.6)');rg.addColorStop(1,'rgba(255,240,220,0)');gg.fillStyle=rg;gg.fillRect(0,0,256,256);const gm=new THREE.Mesh(new THREE.PlaneGeometry(w*1.75,h*2),new THREE.MeshBasicMaterial({map:tex(gc),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}));gm.position.set(x,y,z-.12);S.add(gm);W.glow=gm;
   const fl=new THREE.Mesh(new THREE.PlaneGeometry(w*1.3,5),new THREE.MeshBasicMaterial({map:gm.material.map,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.set(x,.007,z+2.2);S.add(fl)}
  {const B=BENCH,wood=std('#b9976a',.6);const s=box(B.w,.075,B.d,wood,B.x,B.h-.037,B.z);s.castShadow=true;for(const k of[-1,1]){box(.07,B.h-.07,B.d*.82,dark,B.x+k*(B.w/2-.28),(B.h-.07)/2,B.z).castShadow=true}solids.push({x0:B.x-B.w/2,x1:B.x+B.w/2,z0:B.z-B.d/2,z1:B.z+B.d/2,h:.5,bench:true});around(B.x,B.z,B.w-.2,B.d-.1)}
  // -------- outside --------
  const stone=std('#ebe4d8',.9),X2=new THREE.Group();S.add(X2);W.outside=X2;
  {const [c,g]=cv(1024,1024);g.fillStyle='#ece6da';g.fillRect(0,0,1024,1024);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,250':'150,134,108'},${Math.random()*.06})`;g.fillRect(Math.random()*1024,Math.random()*1024,3+Math.random()*20,2)}for(let r=0;r<8;r++){g.fillStyle='rgba(120,104,80,.35)';g.fillRect(0,r*128,1024,4);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(0,r*128+4,1024,3);for(let k=0;k<4;k++){const x=k*256+(r%2)*128;g.fillStyle='rgba(120,104,80,.28)';g.fillRect(x,r*128,4,128)}}
   const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
   const mk=()=>{const G=new THREE.Group(),fm=(w,h)=>{const q=t.clone();q.repeat.set(w/4.4,h/4.4);q.needsUpdate=true;return std('#ffffff',.92,{map:q})};const b=(w,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||stone);q.position.set(x,y,z);G.add(q);return q};
     b(13.2,7,.3,-8.4,3.5,.62,fm(13.2,7));b(13.2,7,.3,8.4,3.5,.62,fm(13.2,7));b(3.6,3.3,.3,0,5.35,.62,fm(3.6,3.3));
     for(const s of[-1,1]){b(.62,3.75,.5,s*2.12,1.875,.9);b(.78,.16,.62,s*2.12,.08,.94);b(.78,.14,.62,s*2.12,3.72,.94);b(.22,3.5,.34,s*1.64,1.75,.72)}
     b(5.3,.72,.56,0,4.13,.92);b(5.7,.16,.82,0,4.57,1.0);b(5.5,.09,.7,0,4.69,.95);b(3.06,.2,.34,0,3.46,.72);b(31,.3,.7,0,7.1,.85);b(31,.14,.95,0,7.3,.95);for(const s of[-1,1])b(13.4,.5,.45,s*9.1,.25,.75);
     return G};
   const F=mk();X2.add(F);const M=mk();M.scale.y=-1;M.position.y=-.02;X2.add(M);W.mirror=M;
   for(const m of[M])m.traverse(q=>{if(q.isMesh){q.material=q.material.clone();q.material.side=THREE.DoubleSide;q.material.color.multiplyScalar(.93)}});
   for(let i=0;i<2;i++){const w=6.4-i*.9;const s=new THREE.Mesh(new THREE.BoxGeometry(w,.12,2.1-i*.5),std('#e9e2d5',.8));s.position.set(0,.06+i*.12-.12,1.9-i*.25);X2.add(s)}
   const [gc,gg]=cv(1024,1024);gg.fillStyle='#d8cbb4';gg.fillRect(0,0,1024,1024);for(let i=0;i<5000;i++){gg.fillStyle=`rgba(${Math.random()<.5?'255,250,240':'130,110,80'},${Math.random()*.06})`;gg.fillRect(Math.random()*1024,Math.random()*1024,8+Math.random()*30,2)}gg.strokeStyle='rgba(110,92,66,.35)';gg.lineWidth=3;for(let i=0;i<=4;i++){gg.beginPath();gg.moveTo(i*256,0);gg.lineTo(i*256,1024);gg.moveTo(0,i*256);gg.lineTo(1024,i*256);gg.stroke()}
   const gt=tex(gc);gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(8,8);const gd=new THREE.Mesh(new THREE.PlaneGeometry(44,40),std('#ffffff',.3,{map:gt,transparent:true,opacity:.8}));gd.rotation.x=-Math.PI/2;gd.position.set(0,.001,20.4);X2.add(gd);
   const sign=text(3.4,.6,(g,w,h)=>{g.textAlign='center';g.fillStyle='#4a4035';let s=128;g.font=serif(s);while(g.measureText(cfg.title).width>w-60)g.font=serif(--s);g.fillText(cfg.title,w/2,h*.7)});sign.position.set(0,4.13,1.21);X2.add(sign);W.texts.push(sign);
   // doors
   const [dc,dg]=cv(512,1160);{dg.fillStyle='#7c4322';dg.fillRect(0,0,512,1160);for(let i=0;i<520;i++){dg.strokeStyle=`rgba(${Math.random()<.5?'44,18,6':'196,118,66'},${.05+Math.random()*.12})`;dg.lineWidth=1+Math.random()*3;const x=Math.random()*512;dg.beginPath();dg.moveTo(x,0);dg.bezierCurveTo(x+18*Math.random(),400,x-18*Math.random(),800,x+8,1160);dg.stroke()}
    const pn=(x,y,w,h)=>{dg.fillStyle='rgba(30,12,4,.5)';dg.fillRect(x,y,w,h);dg.fillStyle='rgba(214,140,84,.35)';dg.fillRect(x+10,y+10,w-10,h-10);dg.fillStyle='#874b27';dg.fillRect(x+16,y+16,w-32,h-32);dg.fillStyle='rgba(40,16,6,.35)';dg.fillRect(x+36,y+36,w-72,h-72);dg.fillStyle='#8d5029';dg.fillRect(x+42,y+42,w-80,h-80);for(let i=0;i<60;i++){dg.strokeStyle=`rgba(50,20,6,${Math.random()*.16})`;const q=x+42+Math.random()*(w-84);dg.beginPath();dg.moveTo(q,y+42);dg.lineTo(q+4,y+h-42);dg.stroke()}};pn(56,60,400,330);pn(56,440,400,330);pn(56,820,400,280)}
   const dt=tex(dc),dm=std('#ffffff',.5,{map:dt}),br=std('#c39a4b',.28,{metalness:.9,envMapIntensity:1.6});W.doors=[];
   for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*1.5,0,.5);const d=new THREE.Mesh(new THREE.BoxGeometry(1.498,3.39,.09),dm);d.position.set(-s*.749,1.69,0);p.add(d);const ri=new THREE.Mesh(new THREE.TorusGeometry(.12,.017,12,32),br);ri.position.set(-s*1.27,1.55,.085);p.add(ri);const kn=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),br);kn.position.set(-s*1.27,1.67,.075);p.add(kn);S.add(p);W.doors.push([p,s]);W.doorHit=(W.doorHit||[]).concat(d)}
   for(const s of[-1,1]){const x=s*3.7;const pot=new THREE.Mesh(new THREE.CylinderGeometry(.36,.27,.62,24),std('#d6ccba',.9));pot.position.set(x,.31,1.7);X2.add(pot);for(const [y,r]of[[.98,.42],[1.62,.33],[2.12,.23]]){const q=new THREE.Mesh(new THREE.SphereGeometry(r,30,22),std('#4f6b3c',1));const a=q.geometry.attributes.position;for(let i=0;i<a.count;i++){const k=1+(Math.sin(a.getX(i)*43)*Math.sin(a.getY(i)*41+1)*Math.sin(a.getZ(i)*47))*.07;a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k)}q.geometry.computeVertexNormals();q.position.set(x,y,1.7);X2.add(q)}}
  }
  return W;
}
