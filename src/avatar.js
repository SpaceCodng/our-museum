import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const u8=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};

// ---------- faces, painted on canvas ----------
function faceTexture(o){
  const mk=(mode)=>{
    const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
    const P=(x,y)=>[512+x*3900,470-y*3900]; // head-local metres -> px
    g.fillStyle=o.skin;g.fillRect(0,0,1024,1024);
    const blob=(x,y,rx,ry,col,a)=>{const [px,py]=P(x,y);g.save();g.translate(px,py);g.scale(rx*3900,ry*3900);const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,col);r.addColorStop(1,col+'00');g.globalAlpha=a;g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()};
    for(const s of[-1,1]){blob(s*.04,-.036,.026,.018,o.blush,o.fem?.5:.3);blob(s*.031,.004,.026,.02,o.shade,.32)}
    blob(0,-.075,.02,.007,o.shade,.45);blob(0,-.034,.013,.006,o.shade,.55);
    for(const s of[-1,1]){
      const [ex,ey]=P(s*.0315,.0005);g.save();g.translate(ex,ey);g.scale(s*1.17,1.22);
      const w=o.fem?60:54,h=o.fem?35:30;
      if(mode==='open'){
        const shape=()=>{g.beginPath();g.moveTo(-w*.95,9);g.bezierCurveTo(-w*.6,-h*1.12,w*.45,-h*1.3,w,-5);g.bezierCurveTo(w*.6,h*.95,-w*.5,h*1.0,-w*.95,9);g.closePath()};
        shape();g.fillStyle='#fbf8f4';g.fill();g.save();shape();g.clip();
        const ir=o.fem?31:28;let r=g.createRadialGradient(-2,-1,4,-2,-1,ir);r.addColorStop(0,'#120a07');r.addColorStop(.5,'#25140d');r.addColorStop(1,'#5a3522');g.fillStyle=r;g.beginPath();g.arc(-2,-1,ir,0,7);g.fill();
        g.fillStyle='#0b0605';g.beginPath();g.arc(-2,-1,ir*.46,0,7);g.fill();
        g.fillStyle='rgba(150,95,60,.5)';g.beginPath();g.ellipse(-2,12,ir*.6,ir*.34,0,0,7);g.fill();
        g.fillStyle='rgba(40,20,15,.28)';g.fillRect(-w,-h*1.3,w*2,h*.75);g.restore();
        g.fillStyle='#fff';g.beginPath();g.arc(-2+9*s,-12,8,0,7);g.fill();g.beginPath();g.arc(-2-9*s,9,3.6,0,7);g.fill();
        g.strokeStyle='#160c0a';g.lineCap='round';g.lineWidth=o.fem?11:8;g.beginPath();g.moveTo(-w*.95,8);g.bezierCurveTo(-w*.6,-h*1.14,w*.45,-h*1.32,w,-6);g.stroke();
        if(o.fem){g.lineWidth=6;for(const [a,b,c2,d]of[[w*.98,-6,w*1.24,-22],[w*.82,-18,w*1.04,-36],[w*.6,-27,w*.74,-46]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c2)/2+4,b-2,c2,d);g.stroke()}}
        g.lineWidth=2.5;g.globalAlpha=.4;g.beginPath();g.moveTo(-w*.7,-h*.9);g.bezierCurveTo(-w*.3,-h*1.75,w*.5,-h*1.75,w*.9,-h*.72);g.stroke();
        g.beginPath();g.moveTo(-w*.4,h*.78);g.quadraticCurveTo(w*.2,h*1.05,w*.8,h*.35);g.stroke();g.globalAlpha=1;
      }else{
        g.strokeStyle='#160c0a';g.lineCap='round';g.lineWidth=o.fem?11:9;g.beginPath();const k=mode==='happy'?-1:1;
        g.moveTo(-w*.9,k*-4);g.quadraticCurveTo(0,k*30,w*.95,k*-6);g.stroke();
        if(o.fem&&k>0){g.lineWidth=6;g.beginPath();g.moveTo(w*.85,-2);g.lineTo(w*1.12,8);g.stroke()}
      }
      g.restore();
      const [bx,by]=P(s*.0325,o.fem?.0225:.0235);g.save();g.translate(bx,by-(mode==='happy'?8:0));g.scale(s,1);g.strokeStyle=o.hair;g.globalAlpha=o.fem?.75:.92;g.lineCap='round';
      g.lineWidth=o.fem?11:19;g.beginPath();g.moveTo(-52,8);g.quadraticCurveTo(6,-15,50,-4);g.stroke();g.lineWidth=o.fem?6:11;g.beginPath();g.moveTo(44,-5);g.lineTo(68,5);g.stroke();g.restore();
    }
    for(const s of[-1,1]){const [nx,ny]=P(s*.0062,-.0335);g.fillStyle=o.shade;g.globalAlpha=.7;g.beginPath();g.ellipse(nx,ny,9,4.5,s*.3,0,7);g.fill();g.globalAlpha=1}
    const [mx,my]=P(0,-.0625),mw=o.fem?72:86;
    if(mode==='happy'){
      g.fillStyle='#5b1f22';g.beginPath();g.moveTo(-mw+mx,my-12);g.quadraticCurveTo(mx,my+4,mw+mx,my-12);g.quadraticCurveTo(mx+mw*.55,my+38,mx,my+39);g.quadraticCurveTo(mx-mw*.55,my+38,mx-mw,my-12);g.fill();
      g.save();g.clip();g.fillStyle='#fff';g.fillRect(mx-mw,my-16,mw*2,23);g.fillStyle='#d4686c';g.beginPath();g.ellipse(mx,my+40,34,14,0,0,7);g.fill();g.restore();
      g.strokeStyle=o.lipLine;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(mx-mw-3,my-15);g.quadraticCurveTo(mx,my+4,mx+mw+3,my-15);g.stroke();
    }else{
      g.fillStyle=o.lip;g.beginPath();g.moveTo(mx-mw,my-7);g.quadraticCurveTo(mx-20,my-16,mx,my-10);g.quadraticCurveTo(mx+20,my-16,mx+mw,my-7);g.quadraticCurveTo(mx+20,my+24,mx,my+23);g.quadraticCurveTo(mx-20,my+24,mx-mw,my-7);g.fill();
      g.strokeStyle=o.lipLine;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(mx-mw-5,my-11);g.quadraticCurveTo(mx,my+13,mx+mw+5,my-11);g.stroke();
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
  };
  return{open:mk('open'),shut:mk('shut'),happy:mk('happy')};
}
function squiggles(){ // his sweater
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#17171a';g.fillRect(0,0,512,512);
  g.strokeStyle='#eceae4';g.lineCap='round';g.lineWidth=6;let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<16;i++){let x=R()*512,y=R()*512,a=R()*6.3,t=0;const p=[[x,y]];for(let k=0;k<30;k++){t=t*.86+(R()-.5)*.62;a+=t;x+=Math.cos(a)*12;y+=Math.sin(a)*12;p.push([x,y])}
    for(const ox of[-512,0,512])for(const oy of[-512,0,512]){g.beginPath();p.forEach((q,k)=>k?g.lineTo(q[0]+ox,q[1]+oy):g.moveTo(q[0]+ox,q[1]+oy));g.stroke()}}
  return c;
}
function dots(){ // her dress
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#4a2a22';g.fillRect(0,0,256,256);g.fillStyle='#f3e4d8';
  for(const [x,y]of[[40,40],[168,40],[104,104],[232,104],[40,168],[168,168],[104,232],[232,232]])for(const ox of[-256,0,256])for(const oy of[-256,0,256]){g.beginPath();g.arc(x+ox+((x*7+y*3)%13)-6,y+oy+((x*5+y*11)%13)-6,9,0,7);g.fill()}
  return c;
}
function triplanar(mat,canvas,scale){
  const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  mat.onBeforeCompile=s=>{s.uniforms.tTri={value:t};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBP;varying vec3 vBN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBP=position;vBN=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBP;varying vec3 vBN;uniform sampler2D tTri;').replace('#include <map_fragment>',
    `vec3 bw=pow(abs(normalize(vBN)),vec3(22.));bw/=bw.x+bw.y+bw.z;vec3 q=vBP*${scale.toFixed(2)};
     diffuseColor*=texture2D(tTri,q.zy+vec2(.37,0.))*bw.x+texture2D(tTri,q.xz+vec2(0.,.21))*bw.y+texture2D(tTri,q.xy)*bw.z;`)};
  mat.customProgramCacheKey=()=>'tri'+scale;return mat;
}
const LOOK={
  M:{skin:'#7d5138',shade:'#4d2c1d',blush:'#94452f',lip:'#7d4538',lipLine:'#4b251c',hair:'#15110f',fem:false},
  F:{skin:'#b27f60',shade:'#7c4a33',blush:'#c4604c',lip:'#b45a52',lipLine:'#74322d',hair:'#17110f',fem:true}};

// pose layout: vectors stored flat so states can be blended
const K=['pel','pelR','spR','chR','neR','heR','hL','pL','rL','hR','pR','rR','fL','tL','kL','fR','tR','kR'];
const N=K.length*3,IX=Object.fromEntries(K.map((k,i)=>[k,i*3]));

export class Avatar{
  constructor(data,sex,tex){
    this.sex=sex;const d=this.d=data[sex],L=LOOK[sex];this.root=new THREE.Group();
    this.bones=d.order.map(n=>{const b=new THREE.Bone();b.name=n;return b});this.b={};
    const J=this.J={};d.order.forEach((n,i)=>{J[n]=V(...d.joints[i]);this.b[n]=this.bones[i]});
    d.order.forEach((n,i)=>{const p=d.parents[i];this.bones[i].position.copy(J[n]);if(p>=0){this.bones[i].position.sub(J[d.order[p]]);this.bones[p].add(this.bones[i])}});
    this.root.add(this.bones[0]);this.root.updateMatrixWorld(true);const sk=new THREE.Skeleton(this.bones);
    const face=this.face=faceTexture(L),hs=d.head[3],ho=this.headO=V(d.head[0],d.head[1],d.head[2]);this.hs=hs;
    const std=(c,r=.8,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.55,...x});
    const skin=std(L.skin,.62);this.headMat=new THREE.MeshStandardMaterial({map:face.open,roughness:.6,envMapIntensity:.55});
    const mats={head:this.headMat,hand:skin,skin,hair:std('#1a1311',.56,{envMapIntensity:.7}),
      upper:triplanar(std('#ffffff',.95),squiggles(),3.1),jeans:std('#45474d',.95),dress:triplanar(std('#ffffff',.72),dots(),4.4),
      shoe:sex==='M'?std('#ffffff',.75,{vertexColors:true}):std('#231a18',.5)};
    this.meshes=[];
    for(const k in d.parts){const q=d.parts[k],g=new THREE.BufferGeometry();
      const pi=new Int16Array(u8(q.p).buffer),pos=new Float32Array(pi.length);for(let i=0;i<pi.length;i++)pos[i]=pi[i]/32767*2;
      g.setAttribute('position',new THREE.BufferAttribute(pos,3));
      const ni=new Int8Array(u8(q.nm).buffer),nn=new Float32Array(ni.length);for(let i=0;i<ni.length;i++)nn[i]=ni[i]/127;g.setAttribute('normal',new THREE.BufferAttribute(nn,3));
      g.setAttribute('skinIndex',new THREE.BufferAttribute(u8(q.si),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(u8(q.sw),4,true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(u8(q.ix).buffer),1));
      if(k==='head'){const uv=new Float32Array(q.n*2);for(let i=0;i<q.n;i++){const x=(pos[i*3]-ho.x)/hs,y=(pos[i*3+1]-ho.y)/hs,z=(pos[i*3+2]-ho.z)/hs;
        if(z<.0){uv[i*2]=.02;uv[i*2+1]=.98}else{uv[i*2]=(512+x*3900)/1024;uv[i*2+1]=1-(470-y*3900)/1024}}g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
      if(k==='shoe'&&sex==='M'){const c=new Float32Array(q.n*3),a=new THREE.Color('#cdbf9f'),b=new THREE.Color('#f3f1ea');for(let i=0;i<q.n;i++){const e=pos[i*3+1]<.033?b:a;c.set([e.r,e.g,e.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3))}
      const m=new THREE.SkinnedMesh(g,mats[k]);m.bind(sk,new THREE.Matrix4());m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;this.root.add(m);this.meshes.push(m)}
    this.glasses();
    if(sex==='F'){const br=new THREE.Mesh(new THREE.TorusGeometry(.0265,.0035,8,28),std('#b3202a',.6));br.quaternion.setFromUnitVectors(V(0,0,1),V(-.7071,-.7071,0));br.position.set(-.018,-.018,0);this.b.handR.add(br);
      const ne=new THREE.Mesh(new THREE.TorusGeometry(.058,.0013,6,40),std('#d9ae5c',.25,{metalness:.9}));ne.position.set(0,-.028,.018);ne.rotation.x=Math.PI/2-.62;this.b.neck.add(ne);ne.scale.set(1,1.12,1)}
    // contact shadow
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(30,22,16,.55)');r.addColorStop(1,'rgba(30,22,16,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
    this.blob=new THREE.Mesh(new THREE.PlaneGeometry(.95,.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));this.blob.rotation.x=-Math.PI/2;this.blob.position.y=.006;this.root.add(this.blob);
    // state
    this.pos=this.root.position;this.yaw=0;this.speed=0;this.phase=0;this.w={idle:1};this.state='idle';this.t=Math.random()*9;this.blink=2;this.mood='open';this.look=null;this.hold=null;
    this.lh=0;this.lp=0;this.hw=0;this.spark=0;this.sparkOn=false;this.sparkSide='R';this.uaL=J.armUL.distanceTo(J.armFL);this.faL=J.armFL.distanceTo(J.handL);this.thL=J.legUL.distanceTo(J.legLL);this.shL=J.legLL.distanceTo(J.footL);
    this.scale=J.pelvis.y/.93;this.P={};this.out=new Float32Array(N);
    this.bd={U:{L:V(.70711,-.70711,0),R:V(-.70711,-.70711,0)}};this.crossfade=1;
  }
  glasses(){
    const F=this.sex==='F',g=new THREE.Group(),m=new THREE.MeshStandardMaterial(F?{color:'#17161a',roughness:.3}:{color:'#8d8a86',roughness:.3,metalness:.85});
    const ring=(rx,ry,n)=>{const p=[];for(let i=0;i<56;i++){const a=i/56*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=2/n;p.push(V(Math.sign(c)*Math.abs(c)**e*rx,Math.sign(s)*Math.abs(s)**e*ry-(F?.0008:0),0))}return new THREE.CatmullRomCurve3(p,true)};
    const rx=F?.0235:.0255,ry=F?.0165:.0185,r=F?.0019:.00115,cx=F?.0305:.0315,z=.103;
    for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*cx,-.001,z-.003);h.rotation.y=s*.16;
      h.add(new THREE.Mesh(new THREE.TubeGeometry(ring(rx,ry,F?2.7:3.6),72,r,8,true),m));
      const sh=new THREE.Shape(ring(rx,ry,3).getPoints(40).map(q=>new THREE.Vector2(q.x,q.y)));
      h.add(new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.09,roughness:.05,metalness:.2,depthWrite:false})));g.add(h);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s*(cx+rx-.001),.006,z-.007),V(s*.066,.007,z-.026),V(s*.0815,.004,.04),V(s*.0845,.001,.0),V(s*.083,-.012,-.018)]),24,F?.0018:.0011,6),m))}
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-cx+rx,.003,z),V(0,.008,z+.004),V(cx-rx,.003,z)),12,r,6),m));
    g.scale.setScalar(this.hs);g.position.copy(this.headO).sub(this.J.head);this.b.head.add(g);
  }
  set(P,k,x,y,z){const i=IX[k];P[i]=x;P[i+1]=y;P[i+2]=z}
  base(P){P.fill(0);const J=this.J,s=this.scale;for(const c of['L','R']){const e=c==='L'?1:-1;
    this.set(P,'h'+c,e*(Math.abs(J.armUL.x)+.075*s),J.armUL.y-(this.uaL+this.faL)*.965,.035);this.set(P,'p'+c,e*.35,-.1,-1);
    this.set(P,'f'+c,e*J.footL.x*1.02,J.footL.y,J.footL.z);this.set(P,'t'+c,0,e*.13,0);this.set(P,'k'+c,e*.1,0,1)}}
  poses(t){
    const J=this.J,s=this.scale,F=this.sex==='F',mk=n=>this.P[n]||(this.P[n]=new Float32Array(N));let P;
    {P=mk('idle');this.base(P);const b=Math.sin(t*1.7),w=Math.sin(t*.55);
      P[0]=w*.012;P[1]=-.008+b*.002;this.set(P,'pelR',0,w*.03,w*.018);this.set(P,'chR',b*.012,-w*.02,-w*.02);this.set(P,'heR',.02+Math.sin(t*.8)*.015,w*.05,.02*Math.sin(t*.43));
      P[IX.hL+1]+=b*.003;P[IX.hR+1]+=b*.003;P[IX.hL]+=w*.012;P[IX.hR]+=w*.012}
    {P=mk('walk');this.base(P);const u=this.phase,run=clamp((this.speed-1.7)/1.6),S=this.stride=lerp(1.12,1.75,run)*s*(F?.94:1),du=lerp(.62,.48,run);
      for(const [c,o,e]of[['L',0,1],['R',.5,-1]]){let f=(u+o)%1;let z,y=0,p=0;const hs=S*du/2;
        if(f<du){const q=f/du;z=lerp(hs,-hs,q);p=lerp(-.3,0,smooth(0,.16,q))+smooth(.62,1,q)*.62}
        else{const q=(f-du)/(1-du),e2=q*q*(3-2*q);z=lerp(-hs,hs,e2);y=Math.sin(Math.PI*q)*lerp(.055,.13,run);p=lerp(.62,-.3,smooth(0,.85,q))}
        const L=J.footL.y;this.set(P,'f'+c,e*J.footL.x*.72,L+y+Math.max(0,Math.sin(p))*.105*s+Math.max(0,-Math.sin(p))*.045,z*.98+J.footL.z);this.set(P,'t'+c,p,e*.07,0);
        const a=Math.cos((u+o)*Math.PI*2),sw=lerp(.17,.27,run)*(F?.85:1);
        P[IX['h'+c]+2]=.03-a*sw;P[IX['h'+c]+1]+=.012+a*a*.03+run*.1;P[IX['h'+c]]-=e*.012}
      const c2=Math.cos(u*Math.PI*4+.5),s1=Math.cos(u*Math.PI*2);P[1]=-.034-.016*c2-run*.03;P[0]=Math.sin(u*Math.PI*2+.6)*.014;
      this.set(P,'pelR',.02+run*.07,-s1*.07,Math.sin(u*Math.PI*2+.6)*(F?.045:.025));this.set(P,'spR',.02,s1*.05,0);this.set(P,'chR',.01,s1*.07,-Math.sin(u*Math.PI*2+.6)*.02);this.set(P,'heR',-.02-run*.05,-s1*.04,0)}
    {P=mk('sit');this.base(P);const hy=.47+.085*s,dy=hy-J.legUL.y,b=Math.sin(t*1.6);
      this.set(P,'pel',0,dy,-.02);this.set(P,'pelR',-.1,0,0);this.set(P,'spR',.09,0,0);this.set(P,'chR',.04+b*.01,0,0);this.set(P,'heR',-.03,Math.sin(t*.5)*.04,0);
      for(const e of[1,-1]){const c=e>0?'L':'R';this.set(P,'f'+c,e*(F?.07:.12),J.footL.y,this.thL*.93);this.set(P,'t'+c,0,e*.1,0);this.set(P,'k'+c,e*.08,.25,1);
        this.set(P,'h'+c,e*(F?.065:.13),hy+.085+b*.002,this.thL*(F?.62:.72));this.set(P,'p'+c,e*.8,-.35,-.8);this.set(P,'r'+c,.5,0,0)}}
    {P=mk('drive');P.set(this.P.sit);const y=P[IX.pel+1]+J.armUL.y-.2; // hands on the wheel
      for(const e of[1,-1]){const c=e>0?'L':'R';this.set(P,'h'+c,e*.14,y,.43);this.set(P,'p'+c,e*.9,-.7,-.2);this.set(P,'r'+c,-.3,0,0)}}
    {P=mk('swim');P.set(this.P.idle);const k=smooth(.15,1,this.speed/.9),q=t*(2.1+k*1.5),pt=1.12*k,sn=Math.sin(pt),cs=Math.cos(pt),up=.1*k+Math.sin(t*1.9)*.02,py=J.pelvis.y+up,A=J.armUL.y-J.pelvis.y,L=(this.thL+this.shL)*.93;
      this.set(P,'pel',0,up,-.12*k);this.set(P,'pelR',pt,0,0);this.set(P,'chR',.04,0,0);this.set(P,'heR',-.95*k-.05,0,Math.sin(t*.9)*.03);
      for(const[c,e]of[['L',1],['R',-1]]){const u=q%6.283,o=Math.max(0,Math.sin(u)),r=.5+.5*Math.cos(u),sy=py+A*cs,sz=A*sn-.12*k,w=Math.sin(t*2.4+(e>0?0:1.2));
        this.set(P,'h'+c,lerp(e*(.42+w*.07),e*(.12+o*.42),k),lerp(J.armUL.y-.12+w*.03,sy-.08-(1-r)*.1,k),lerp(.24+Math.cos(t*2.4)*.08,sz+.16+r*.4,k));this.set(P,'p'+c,e,-.5,-.3);this.set(P,'r'+c,-.2,0,0);
        const f=Math.sin(t*(3+k*7)+(e>0?0:Math.PI)),hy=py;this.set(P,'f'+c,e*(.1+.05*(1-k)),lerp(J.footL.y+.16+Math.max(0,f)*.13,hy-L*cs+f*.1,k),lerp(J.footL.z+f*.14,-.12-L*sn,k));this.set(P,'t'+c,lerp(.5,2.3,k),0,0);this.set(P,'k'+c,e*.1,-sn,Math.max(.15,cs))}}
    {P=mk('kneel');this.base(P);const b=Math.sin(t*1.8);const py=-(J.pelvis.y-.56);
      this.set(P,'pel',0,py,-.05);this.set(P,'pelR',.05,0,0);this.set(P,'chR',.03+b*.012,0,0);this.set(P,'heR',-.3,0,0);
      this.set(P,'fL',.11,J.footL.y,.36);this.set(P,'tL',0,.05,0);this.set(P,'kL',.12,.2,1);
      this.set(P,'fR',-.11,.115,-.47);this.set(P,'tR',1.15,0,0);this.set(P,'kR',-.05,-.9,.6);
      this.set(P,'hR',-.055,J.armUL.y+py-.2+b*.004,.40);this.set(P,'pR',-.75,-1,-.2);this.set(P,'rR',.1,0,0);
      this.set(P,'hL',.05,J.armUL.y+py-.245+b*.004,.385);this.set(P,'pL',.75,-1,-.2);this.set(P,'rL',.1,0,0)}
    {P=mk('shy');P.set(this.P.idle);const b=Math.sin(t*3.2)*.004,hc=this.headO.y;
      this.set(P,'hL',.062,hc-.165+b,.135);this.set(P,'pL',.55,-1,.1);this.set(P,'rL',-.35,0,-.1);
      this.set(P,'hR',-.062,hc-.165+b,.135);this.set(P,'pR',-.55,-1,.1);this.set(P,'rR',-.35,0,.1);this.set(P,'heR',.2,0,.05+Math.sin(t*1.1)*.03);this.set(P,'chR',.05,0,0);P[1]-=.012;P[IX.kL]=-.35;P[IX.kR]=.2}
    {P=mk('hug');P.set(this.P.idle);const y=J.armUL.y;const sw=Math.sin(t*1.1)*.02;
      if(F){this.set(P,'hL',.13,1.46,.30);this.set(P,'hR',-.13,1.46,.30);this.set(P,'pL',1,-.45,.1);this.set(P,'pR',-1,-.45,.1);this.set(P,'rL',0,0,0);this.set(P,'heR',.08,.42,.16);this.set(P,'chR',.05,0,0)}
      else{this.set(P,'hL',.1,1.1,.34);this.set(P,'hR',-.1,1.2,.35);this.set(P,'pL',1,-.35,-.1);this.set(P,'pR',-1,-.35,-.1);this.set(P,'heR',.24,.34,.12);this.set(P,'chR',.08,0,0)}
      P[IX.pelR+2]+=sw}
    {P=mk('cheer');P.set(this.P.idle);const b=Math.abs(Math.sin(t*5.2)),w=Math.sin(t*5.2)*.03; // arms up
      for(const[c,e]of[['L',1],['R',-1]]){this.set(P,'h'+c,e*(.27*s)+w,J.armUL.y+.4*s+b*.05,.12);this.set(P,'p'+c,e,-.3,-.2);this.set(P,'r'+c,0,0,0)}P[1]=-.02+b*.018;this.set(P,'heR',-.22,0,w);this.set(P,'chR',-.06,0,0)}
    {P=mk('ears');P.set(this.P.idle);const hc=this.headO.y,b=Math.sin(t*7)*.004; // too loud!
      for(const[c,e]of[['L',1],['R',-1]]){this.set(P,'h'+c,e*(.088*this.hs+.045),hc-.1+b,.03);this.set(P,'p'+c,e,-.55,.25);this.set(P,'r'+c,-.2,0,-e*.25)}this.set(P,'heR',.12,0,Math.sin(t*2)*.03);this.set(P,'chR',.08,0,0);P[1]-=.02}
    {P=mk('dance');P.set(this.P.idle);const w=Math.sin(t*1.9),y=J.armUL.y; // slow dance
      if(F){this.set(P,'hL',.15,1.40,.34);this.set(P,'hR',-.15,1.40,.34);this.set(P,'pL',1,-.6,-.1);this.set(P,'pR',-1,-.6,-.1);this.set(P,'heR',-.12,0,w*.05)}
      else{this.set(P,'hL',.15,1.0,.33);this.set(P,'hR',-.15,1.0,.33);this.set(P,'pL',1,-.35,-.3);this.set(P,'pR',-1,-.35,-.3);this.set(P,'heR',.16,0,-w*.05)}
      const o=F?-1:1;P[0]=w*.035*o;this.set(P,'pelR',0,0,w*.05*o);P[IX.fL+1]+=Math.max(0,w*o)*.03;P[IX.fR+1]+=Math.max(0,-w*o)*.03}
    {P=mk('wave');P.set(this.P.idle);this.set(P,'hR',-.34*s-Math.sin(t*9)*.05,J.armUL.y+.2,.17);this.set(P,'pR',-1,-1,-.1);this.set(P,'rR',0,0,0)}
  }
  ik(up,lo,len1,len2,dirB,poleB,S,T,pole,parentQ){ // two-bone IK in root space
    const d=T.clone().sub(S);let l=d.length();const mx=(len1+len2)*.9985;l=clamp(l,Math.abs(len1-len2)+.02,mx);d.normalize();
    const p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),ca=(len1*len1+l*l-len2*len2)/(2*len1*l),a=Math.acos(clamp(ca,-1,1));
    const d1=d.clone().multiplyScalar(Math.cos(a)).addScaledVector(p,Math.sin(a)),E=S.clone().addScaledVector(d1,len1),d2=S.clone().addScaledVector(d,l).sub(E).normalize();
    const B=(dir,po)=>{const y=dir.clone(),z=po.clone().addScaledVector(y,-po.dot(y)).normalize(),x=y.clone().cross(z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
    const bi=B(dirB,poleB).invert();const q1=B(d1,p).multiply(bi),q2=B(d2,p).multiply(bi);
    up.quaternion.copy(parentQ.clone().invert().multiply(q1));lo.quaternion.copy(q1.clone().invert().multiply(q2));return q2;
  }
  update(dt){
    this.t+=dt;const t=this.t;if(this.stride)this.phase=(this.phase+this.speed*dt/this.stride)%1;else this.stride=1.1;
    this.poses(t);
    const mv=clamp(this.speed/.55),tw={};if(this.state==='idle'){tw.walk=mv;tw.idle=1-mv}else tw[this.state]=1;
    let sum=0;for(const k in this.P){const a=this.w[k]||0;this.w[k]=a+((tw[k]||0)-a)*(1-Math.exp(-dt*(this.state==='idle'&&this.w.idle+this.w.walk>.98?11:5.2)));sum+=this.w[k]}
    const o=this.out;o.fill(0);for(const k in this.P){const w=this.w[k]/sum;if(w>.0005)for(let i=0;i<N;i++)o[i]+=this.P[k][i]*w}
    const g=k=>V(o[IX[k]],o[IX[k]+1],o[IX[k]+2]),b=this.b,J=this.J,E=(k,m=1)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(o[IX[k]]*m,o[IX[k]+1]*m,o[IX[k]+2]*m,'YXZ'));
    // head look-at
    let ly=0,lp=0;if(this.look){const h=V(0,this.headO.y,0).add(this.pos),d=this.look.clone().sub(h);let a=Math.atan2(d.x,d.z)-this.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<2){ly=clamp(a,-1.05,1.05);lp=clamp(-Math.atan2(d.y,Math.hypot(d.x,d.z)),-.45,.45)}}
    const kk=1-Math.exp(-dt*5);this.lh+=(ly-this.lh)*kk;this.lp+=(lp-this.lp)*kk;
    b.pelvis.position.copy(J.pelvis).add(g('pel'));b.pelvis.quaternion.copy(E('pelR'));b.spine.quaternion.copy(E('spR'));
    b.chest.quaternion.copy(E('chR')).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,this.lh*.18,0)));b.neck.quaternion.copy(E('heR',.4)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(this.lp*.4,this.lh*.32,0,'YXZ')));
    b.head.quaternion.copy(E('heR',.6)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(this.lp*.6,this.lh*.5,0,'YXZ')));
    const pq=b.pelvis.quaternion.clone(),cq=pq.clone().multiply(b.spine.quaternion).multiply(b.chest.quaternion);
    const pp=b.pelvis.position,cp=pp.clone().add(b.spine.position.clone().applyQuaternion(pq));cp.add(b.chest.position.clone().applyQuaternion(pq.clone().multiply(b.spine.quaternion)));
    this.spark+=((this.sparkOn?1:0)-this.spark)*(1-Math.exp(-dt*6));this.hw+=((this.hold?1:0)-this.hw)*(1-Math.exp(-dt*7));if(this.hold)this.lastHold=this.hold;
    for(const c of['L','R']){const e=c==='L'?1:-1;
      const S=cp.clone().add(b['armU'+c].position.clone().applyQuaternion(cq)),T=g('h'+c),pl=g('p'+c);
      if(this.lastHold&&this.lastHold.side===c&&this.hw>.01){const q=this.lastHold.at.clone().sub(this.pos).applyAxisAngle(V(0,1,0),-this.yaw);T.lerp(q,this.hw)}
      if(this.spark>.01&&this.sparkSide===c){T.lerp(V(e*(.27+Math.cos(t*2.6)*.09),J.armUL.y+.05+Math.sin(t*2.6)*.09,.36),this.spark);pl.lerp(V(e*.5,-1,-.35),this.spark)}
      const q2=this.ik(b['armU'+c],b['armF'+c],this.uaL,this.faL,V(e*.70711,-.70711,0),V(0,0,-1),S,T,pl,cq);b['hand'+c].quaternion.copy(E('r'+c));
      const H=pp.clone().add(b['legU'+c].position.clone().applyQuaternion(pq)),l1=V(0,J.legLL.y-J.legUL.y,J.legLL.z).normalize();
      const s2=this.ik(b['legU'+c],b['legL'+c],this.thL,this.shL,V(0,-1,0),V(0,0,1),H,g('f'+c),g('k'+c),pq);
      b['foot'+c].quaternion.copy(s2.invert().multiply(E('t'+c)))}
    this.root.rotation.y=this.yaw;
    this.blink-=dt;if(this.blink<-.13)this.blink=1.6+Math.random()*3.8;const f=this.mood==='happy'?'happy':this.blink<0?'shut':'open';if(this.headMat.map!==this.face[f])this.headMat.map=this.face[f];
  }
  // glass bangles, one colour or none
  bangles(c){if(!this.bg){this.bg=['L','R'].map(s=>{const g=new THREE.Group(),d=this.J['hand'+s].clone().sub(this.J['armF'+s]),l=d.length();g.quaternion.setFromUnitVectors(V(0,0,1),d.clone().normalize());g.position.copy(d);const m=new THREE.MeshStandardMaterial({roughness:.12,metalness:.35,envMapIntensity:2}),au=new THREE.MeshStandardMaterial({color:'#e9b84e',roughness:.2,metalness:.9,envMapIntensity:2}),t=new THREE.TorusGeometry(.0375,.0042,8,26);for(let i=0;i<7;i++){const r=new THREE.Mesh(t,i%6?m:au);r.position.z=-.012-i*.0092;r.scale.setScalar(1+i*.012);r.rotation.x=(i%2?1:-1)*.05;g.add(r)}g.userData.m=m;this.b['armF'+s].add(g);return g})}for(const g of this.bg){g.visible=!!c;if(c)g.userData.m.color.set(c)}}
  top(){return V(this.pos.x,this.pos.y,this.pos.z).add(V(0,this.headO.y+.22+(this.b.pelvis.position.y-this.J.pelvis.y),0))}
}
