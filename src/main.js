const ORIG=(()=>{const c=JSON.parse(document.getElementById('cfg').textContent);return c.sealed?null:'<!doctype html>\n'+document.documentElement.outerHTML})();
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Avatar} from './avatar.js';import {buildWorld,HALL,SCREEN,BENCH,STAGE} from './world.js';import {Screen} from './screen.js';import {Music} from './music.js';
const $=(s,r=document)=>r.querySelector(s),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),es=x=>x*x*(3-2*x);
const cfg=JSON.parse($('#cfg').textContent);if(!cfg.sealed){try{Object.assign(cfg,JSON.parse(localStorage.getItem('our-museum')||'{}'))}catch{}}
const store=()=>{if(cfg.sealed)return;try{const{song,sealed,...r}=cfg;localStorage.setItem('our-museum',JSON.stringify(r))}catch{}};
const names=()=>{document.title=cfg.title;document.querySelectorAll('[data-f]').forEach(e=>e.textContent=cfg[e.dataset.f])};names();
const DATA=JSON.parse($('#data').textContent),pct=p=>{$('.bar b').style.width=p+'%';$('#pct').textContent=Math.round(p)+'%'};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(pointer: coarse)').matches;
const nextFrame=()=>new Promise(r=>setTimeout(r,16));
(async()=>{
  const canvas=$('#c');let R;try{R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{$('.pc span').textContent='This browser can’t show 3D. Please open it in Chrome or Safari.';return}
  let ratio=Math.min(devicePixelRatio||1,touch?1.75:2);R.setPixelRatio(ratio);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#f1ebe0');scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
  const cam=new THREE.PerspectiveCamera(50,1,.08,90);
  await Promise.all([document.fonts.load('40px "Instrument Serif"'),document.fonts.load('40px "Instrument Sans"'),document.fonts.load('600 40px "Instrument Sans"')]).catch(()=>{});
  // photos, decoded one by one: the progress bar is real
  const ids=Object.keys(DATA.photos),photos={};let n=0;
  for(const id of ids){const p=DATA.photos[id],img=new Image();img.src=p.src;await img.decode().catch(()=>{});const mx=touch?1024:1280,k=Math.min(1,mx/Math.max(p.w,p.h));let srcImg=img;if(k<1){const c=document.createElement('canvas');c.width=p.w*k;c.height=p.h*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);srcImg=c}
    const t=new THREE.Texture(srcImg);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;photos[id]={t,img:srcImg,w:srcImg.width,h:srcImg.height};pct(++n/ids.length*78);if(n%3===0)await nextFrame()}
  const W=buildWorld(scene,photos,cfg);pct(86);await nextFrame();
  const him=new Avatar(DATA.avatars,'M');pct(92);await nextFrame();const her=new Avatar(DATA.avatars,'F');pct(97);scene.add(him.root,her.root);DATA.avatars=null;
  const hemi=new THREE.HemisphereLight('#fff6e8','#a3937c',1.12);scene.add(hemi);const sun=new THREE.DirectionalLight('#ffeccf',1.25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-3.4;sc.right=sc.top=3.4;sc.near=.5;sc.far=14;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=5;scene.add(sun,sun.target);scene.environmentIntensity=.42;
  const scr=new Screen(W,photos,cfg),music=new Music();
  // what he is holding
  const gift=new THREE.Group();scene.add(gift);gift.visible=false;const mm=(c,r=.5,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const ringG=new THREE.Group();{const vel=mm('#8c1f33',.7),b=new THREE.Mesh(new THREE.BoxGeometry(.075,.032,.075),vel);b.castShadow=true;const l=new THREE.Mesh(new THREE.BoxGeometry(.075,.026,.075),vel);l.position.set(0,.05,-.044);l.rotation.x=-1.25;const cu=new THREE.Mesh(new THREE.BoxGeometry(.062,.006,.062),mm('#f4ece0',.9));cu.position.y=.017;const r=new THREE.Mesh(new THREE.TorusGeometry(.017,.0026,10,30),mm('#e8c06a',.18,1));r.position.y=.034;const d=new THREE.Mesh(new THREE.OctahedronGeometry(.0095),new THREE.MeshStandardMaterial({color:'#fff',roughness:0,metalness:.2,envMapIntensity:4,emissive:'#cfe4ff',emissiveIntensity:.5}));d.position.y=.057;ringG.add(b,l,cu,r,d)}
  const roseG=new THREE.Group();{const st=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.3,8),mm('#3c6132',.8));st.position.y=.08;roseG.add(st);for(let i=0;i<9;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8),mm(i>4?'#b3263f':'#cf3b52',.7));p.scale.set(1,1.1,.4);const a=i*2.4;p.position.set(Math.sin(a)*(.004+.0016*(9-i)),.245+i*.001,Math.cos(a)*(.004+.0016*(9-i)));p.rotation.set(.2,a,0,'YXZ');roseG.add(p)}}
  gift.add(ringG,roseG);
  // petals
  const PN=170,hs=new THREE.Shape();hs.moveTo(0,-.05);hs.bezierCurveTo(-.085,.01,-.05,.07,0,.03);hs.bezierCurveTo(.05,.07,.085,.01,0,-.05);const pet=new THREE.InstancedMesh(new THREE.ShapeGeometry(hs,6),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7}),PN);pet.frustumCulled=false;pet.visible=false;scene.add(pet);
  const PC=['#d8365f','#f08aa6','#f7c9d3','#b61f47'].map(c=>new THREE.Color(c)),PP=[];for(let i=0;i<PN;i++){pet.setColorAt(i,PC[i%4]);PP.push({p:V(),s:.7+Math.random()*.9,v:.5+Math.random()*.5,a:Math.random()*6.3,b:Math.random()*6.3})}
  const petals=()=>{pet.visible=true;PP.forEach(q=>q.p.set((Math.random()-.5)*9,HALL.h+Math.random()*7,-31.8+Math.random()*7));petT=0};let petT=0;const O3=new THREE.Object3D();
  // ------------ state ------------
  let mode='outside',me=her,you=him,T=0,tw=null,view=null,action=null,holding=true,side=1,goTo=null,stuck=0,askT=0,done=false,quiet=0;
  const cc={yaw:0,pitch:.12,dist:3.7,cur:3.7,tgt:V(0,1.3,-4.5)},keys={},joy={x:0,y:0,on:false},seen=new Set(),trail=[];
  him.pos.set(.3,0,-4.6);her.pos.set(-.3,0,-4.6);him.yaw=her.yaw=Math.PI;cam.position.set(0,1.8,13);cam.lookAt(0,2.4,0);
  const size=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<.8?68:cam.aspect<1.2?58:50;cam.updateProjectionMatrix();scr.narrow=cam.aspect<1;if(mode==='outside'){cam.position.z=Math.max(12,fit(7.2,6.4)+1)}};
  const fit=(w,h)=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/t,w/2/(t*cam.aspect))};
  addEventListener('resize',size);size();
  // ------------ helpers ------------
  const blocked=(p,r=.3)=>{p.x=cl(p.x,-HALL.x+r+.12,HALL.x-r-.12);p.z=cl(p.z,HALL.z1+r+.2,HALL.z0-r-.2);for(const s of W.solids){const x0=s.x0-r,x1=s.x1+r,z0=s.z0-r,z1=s.z1+r;if(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1){const d=[p.x-x0,x1-p.x,p.z-z0,z1-p.z],m=Math.min(...d),i=d.indexOf(m);if(i===0)p.x=x0;else if(i===1)p.x=x1;else if(i===2)p.z=z0;else p.z=z1}}return p};
  const segHit=(a,b,r=.24)=>W.solids.some(s=>{let t0=0,t1=1;for(const[k,l,h]of[['x',s.x0-r,s.x1+r],['z',s.z0-r,s.z1+r]]){const d=b[k]-a[k];if(Math.abs(d)<1e-6){if(a[k]<l||a[k]>h)return false}else{let u=(l-a[k])/d,v=(h-a[k])/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}return true});
  const camFree=(o,d,dist)=>{let t=dist;const lim=(p,v,l,h)=>{if(v>1e-5)t=Math.min(t,(h-p)/v);else if(v<-1e-5)t=Math.min(t,(l-p)/v)};lim(o.x,d.x,-HALL.x+.25,HALL.x-.25);lim(o.z,d.z,HALL.z1+.25,HALL.z0-.25);lim(o.y,d.y,.25,HALL.h-.3);
    for(const z of[-9.5,-19]){const b=[[-4.05,4.05,'x'],[z-.5,z+.5,'z'],[-1,4.65,'y']];let a=0,e=t,ok=true;for(const[l,h,k]of b){if(Math.abs(d[k])<1e-6){if(o[k]<l||o[k]>h){ok=false;break}}else{let u=(l-o[k])/d[k],v=(h-o[k])/d[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);e=Math.min(e,v);if(a>e){ok=false;break}}}if(ok&&a>0)t=Math.min(t,a)}return Math.max(.55,t)};
  const tween=(pos,look,dur,cb)=>{tw={p0:cam.position.clone(),q0:cam.quaternion.clone(),p1:pos.clone(),q1:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(pos,look,V(0,1,0))),t:0,d:calm?Math.min(dur,.35):dur,cb}};
  const say=(txt,dur=4.2)=>{const s=$('.say');s.textContent=txt;s.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>s.classList.remove('on'),dur*1000);quiet=T+dur+1.2};
  const tip=(h,dur=7)=>{const t=$('#tip');t.innerHTML=h;t.style.opacity=1;clearTimeout(tip.t);tip.t=setTimeout(()=>t.style.opacity=0,dur*1000)};
  const count=()=>{$('#cnt span').textContent=`${seen.size} / ${W.frames.length}`};count();const hud=on=>$('#hud').classList.toggle('off',!on);
  const fade=async f=>{const e=$('#fade');e.style.opacity=1;await new Promise(r=>setTimeout(r,600));f();e.style.opacity=0};
  const later=[];const at=(s,f)=>later.push([T+s,f]);
  const L=()=>you===him?{hello:'i made this for you 🥹',us:'every photo in here is us ❤️',rose:'remember this rose? 🌹',ball:'you were brighter than the mirror ball ✨',lake:'look at us 😭',sun:'sunflowers, because you’re one 🌻',cine:'come sit with me? there’s one more thing 🥺',v:['i love this one','you’re so pretty here 😭','best day','can we go back?','okay, this one’s my favourite']}
    :{hello:'wait… you made this?? 😭',us:'that’s us on every wall 🥹',rose:'the rose!! 🌹🥹',ball:'that night!! ✨',lake:'look at us 😭',sun:'my sunflower 🌻',cine:'what’s on the big screen? 👀',v:['i love this one','okay this one’s cute','best day','can we go back?','your face here 😂']};
  const zones=[{k:'us',x:0,z:-7.2,r:3},{k:'rose',x:-4.9,z:-14.3,r:2.3},{k:'ball',x:4.9,z:-14.3,r:2.8},{k:'lake',x:.9,z:-17,r:2.6},{k:'sun',x:5.5,z:-23.4,r:2.3},{k:'cine',x:0,z:-24.6,r:3.4}];
  const setHold=b=>{holding=b;$('#hold').setAttribute('aria-pressed',b);$('#hold .lbl').textContent=b?'Let go':'Hold hands'};
  // ------------ entering ------------
  document.querySelectorAll('.who button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.who button').forEach(x=>x.setAttribute('aria-pressed',x===b));me=b.dataset.w==='F'?her:him;you=me===her?him:her});
  const enter=()=>{if(mode!=='outside')return;mode='entering';music.start(cfg.song);$('#door').style.opacity=0;setTimeout(()=>$('#door').hidden=true,500);const s=me===her?-1:1;me.pos.set(s*.27,0,-4.6);you.pos.set(-s*.27,0,-4.6);side=me===her?-1:1;T0=T;$('.tag').textContent=you===him?cfg.from:cfg.to;canvas.focus({preventScroll:true})};let T0=0,fromZ=13;
  $('#open').onclick=enter;
  // ------------ viewing ------------
  const open=f=>{if(!f)return;view=f;mode='view';goTo=null;hud(false);const land=cam.aspect>1,d=fit(f.w*1.12,(f.h+.1)*(land?1.36:1.3));const dn=Math.min(d,7.5);const p=f.pos.clone().addScaledVector(f.n,dn);p.y=f.cy-(land?.12*f.h:.03);tween(p,V(f.pos.x,p.y,f.pos.z),1.05);
    $('#view').hidden=false;const b=$('.cap b');b.textContent=cfg.captions[f.id]||f.title;$('.cap small').textContent=f.date;if(!cfg.sealed)b.contentEditable='plaintext-only';seen.add(f.id);count();me.look=you.look=f.pos};
  const rename=()=>{if(!view||cfg.sealed)return;const t=$('.cap b').textContent.trim().slice(0,60);if(t&&t!==(cfg.captions[view.id]||view.title)){cfg.captions[view.id]=t;store();if(view.label)W.redraw(view.label)}};
  $('.cap b').addEventListener('blur',rename);$('.cap b').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.target.blur()}});
  const shut=()=>{if(!view)return;rename();$('#view').hidden=true;view=null;mode='back';him.root.visible=her.root.visible=true;hud(true);const c=freeCam(0,true);tween(c.p,c.l,.9,()=>{mode='free'});if(T>quiet&&Math.random()<.75){const v=L().v;say(v[Math.floor(Math.random()*v.length)],3)}};
  const step=d=>{rename();const i=W.frames.indexOf(view);open(W.frames[(i+d+W.frames.length)%W.frames.length])};
  $('#shut').onclick=shut;$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
  // ------------ bench, film, question ------------
  const sit=()=>{mode='sit';goTo=null;hud(false);me.speed=you.speed=0;const s=me===her?1:-1;sitP={t:0,a:me.pos.clone(),b:you.pos.clone(),ay:me.yaw,by:you.yaw,pa:V(s*.36,0,BENCH.z+.02),pb:V(-s*.36,0,BENCH.z+.02)};scr.set('film',T);
    const d=fit(SCREEN.w*.98,4.4);tween(V(.25,1.95,Math.min(SCREEN.z+Math.max(d,9.8),-20.1)),V(0,1.95,SCREEN.z),1.8);$('#skip').hidden=false;$('#skip').textContent='Skip';action=null;filmEnd=T+scr.filmLen};let sitP=null,filmEnd=0;
  const stand=()=>{if(mode!=='sit')return;$('#skip').hidden=true;me.state=you.state='idle';me.pos.z=you.pos.z=BENCH.z-.75;scr.set('idle',T);mode='back';hud(true);cc.yaw=0;const c=freeCam(0,true);tween(c.p,c.l,1,()=>mode='free')};
  const shotA=()=>{const wide=cam.aspect>1.1;return wide?[V(-.55,1.62,-25.1),V(-.75,1.62,-32)]:[V(-1.75,1.5,-24.9),V(-1.95,1.6,-32)]};
  const ask=()=>{$('#skip').hidden=true;mode='ask0';fade(()=>{mode='ask';askT=T;scr.set('ask',T);him.state=her.state='idle';him.speed=her.speed=0;him.pos.set(STAGE.him[0],0,STAGE.him[1]);her.pos.set(STAGE.her[0],0,STAGE.her[1]);him.yaw=Math.PI/2;her.yaw=-Math.PI/2;him.w={idle:1};her.w={idle:1};him.look=her.look=null;
      const[p,l]=shotA();cam.position.copy(p).add(V(.5,.25,1.2));cam.lookAt(l);tween(p,l,3.2);const b=/marry/i.test(cfg.question);ringG.visible=b;roseG.visible=!b;
      at(1,()=>{him.state='kneel'});at(1.7,()=>{gift.visible=true;gift.userData.t=T});at(2.3,()=>{her.state='shy';say2(him,'please say yes 🥺',6)});at(3.2,()=>{$('#yn').hidden=false;$('#skip').textContent='Close';$('#skip').hidden=false});at(7.2,()=>{if(mode==='ask')closeUp()})})};
  const closeUp=()=>{const d=fit(cam.aspect>1?SCREEN.w*1.06:SCREEN.w*.72,SCREEN.h*1.14);tween(V(SCREEN.x,SCREEN.y,SCREEN.z+d),V(SCREEN.x,SCREEN.y,SCREEN.z),1.9)};
  const answer=a=>{if(mode!=='ask'||T-askT<2.4)return;if(a==='no'){scr.no++;return}if(a!=='yes')return;later.length=0;mode='yes';$('#skip').hidden=true;$('#yn').hidden=true;scr.set('yes',T);her.mood=him.mood='happy';petals();$('.say').classList.remove('on');
      at(3.4,()=>{const[p,l]=shotA();tween(p,l,1.7)});at(4.4,()=>{him.state='idle';gift.visible=false;her.state='idle'});at(5.6,()=>{hugging=T;him.state=her.state='hug';say2(you,you===him?'i love you ❤️':'yes yes yes ❤️',5)});
      at(12.5,()=>{him.state=her.state='idle';hugging=0;done=true;him.mood=her.mood='open';mode='back';const s=me===her?1:-1;him.pos.x=-2.6;her.pos.x=-1.9;him.yaw=her.yaw=0;cc.yaw=Math.PI;side=me===her?-1:1;him.w={idle:1};her.w={idle:1};hud(true);const c=freeCam(0,true);tween(c.p,c.l,1.6,()=>{mode='free'});tip('Stay as long as you like',6)})};let hugging=0;
  const leave=()=>{later.length=0;$('#skip').hidden=$('#yn').hidden=true;mode='leaving';fade(()=>{scr.set('idle',T);scr.hover='';him.state=her.state='idle';him.w={idle:1};her.w={idle:1};gift.visible=false;tagOn=null;$('.tag').textContent=you===him?cfg.from:cfg.to;$('.say').classList.remove('on');me.pos.set(-.3*side,0,-24.6);you.pos.set(.3*side,0,-24.6);him.yaw=her.yaw=Math.PI;cc.yaw=0;tw=null;freeCam(0,true);mode='free';hud(true)})};
  $('#skip').onclick=()=>{if(mode==='sit')ask();else if(mode==='ask')leave()};document.querySelectorAll('#yn button').forEach(b=>b.onclick=()=>answer(b.dataset.a));
  let tagOn=null;const say2=(who,t,d)=>{tagOn=who;$('.tag').textContent=who===him?cfg.from:cfg.to;say(t,d)};
  // ------------ input ------------
  const doAct=()=>{if(action)action.run()};$('#act button').onclick=doAct;
  addEventListener('keydown',e=>{if($('#set').open||e.target.isContentEditable||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(k==='escape'){if(view)shut();else if(mode==='sit')stand();else if(mode==='ask'&&T-askT>3.2)leave();return}
    if(mode==='outside'&&k==='enter'&&e.target===canvas)return enter();
    if(view){if(k==='arrowleft'||k==='a')step(-1);if(k==='arrowright'||k==='d')step(1);if(k==='e'||k===' ')shut();return}
    if(mode==='sit'){if(k==='f')stand();if(k===' '&&e.target.tagName!=='BUTTON')ask();return}
    if(mode==='ask'&&(k==='y'||k==='n'))return answer(k==='y'?'yes':'no');
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&e.target.tagName!=='BUTTON')e.preventDefault();
    keys[k]=true;if(mode==='free'&&!e.repeat){if((k==='e'||k==='f')&&action&&action.key===k)doAct();if(k==='h')setHold(!holding);if(k==='m')$('#snd').click()}});
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),pick=(x,y)=>{ndc.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(ndc,cam);return ray};
  const hits=W.frames.flatMap(f=>[f.mesh,f.hit]),wallHit=()=>ray.intersectObjects(W.S.children,true).find(h=>!h.object.material.transparent);
  const ptr=new Map();let pinch=0;
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);const o={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),mv:0,joy:false};
    if(e.pointerType==='touch'&&!joy.on&&mode==='free'&&e.clientX<innerWidth*.46&&e.clientY>innerHeight*.42)o.joy=true;ptr.set(e.pointerId,o);if(document.activeElement&&document.activeElement!==canvas)document.activeElement.blur()});
  canvas.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o){if(mode==='ask'){const h=pick(e.clientX,e.clientY).intersectObject(scr.mesh)[0];scr.hover=h?scr.hit(h.uv.x,h.uv.y):'';canvas.style.cursor=scr.hover?'pointer':''}else if(mode==='free'){const h=pick(e.clientX,e.clientY).intersectObjects(hits)[0];canvas.style.cursor=h&&h.distance<14?'pointer':'grab'}else canvas.style.cursor=mode==='outside'?'pointer':'';return}
    const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;o.mv=Math.max(o.mv,Math.hypot(o.x-o.sx,o.y-o.sy));
    if(o.joy){if(o.mv>7||joy.on){if(!joy.on){joy.on=true;const j=$('#joy');j.hidden=false;j.style.left=o.sx+'px';j.style.top=o.sy+'px'}let x=(o.x-o.sx)/52,y=(o.y-o.sy)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;$('#joy i').style.transform=`translate(${x*32}px,${y*32}px)`;goTo=null}return}
    if(ptr.size===2&&![...ptr.values()].some(p=>p.joy)){const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)cc.dist=cl(cc.dist*pinch/d,1.8,6.5);pinch=d;return}
    if(mode==='free'){cc.yaw-=dx*(touch?.0062:.0042);cc.pitch=cl(cc.pitch+dy*.0032,-.28,.75);cc.man=T}});
  const up=e=>{const o=ptr.get(e.pointerId);ptr.delete(e.pointerId);pinch=0;if(!o)return;if(o.joy){joy.on=false;joy.x=joy.y=0;$('#joy').hidden=true}if(e.type!=='pointerup'||o.mv>9||performance.now()-o.t>600)return;
    if(mode==='outside')return enter();pick(e.clientX,e.clientY);if(mode==='ask'){const h=ray.intersectObject(scr.mesh)[0];if(h)answer(scr.hit(h.uv.x,h.uv.y));return}if(mode==='view')return shut();
    if(mode==='free'){const h=ray.intersectObjects(hits)[0],w=wallHit();if(h&&w&&h.distance<=w.distance+.12&&h.distance<16)return open(h.object.userData.frame);if(w&&w.object===W.floor)goTo={p:blocked(w.point.clone().setY(0),.35),t:T}}};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('wheel',e=>{e.preventDefault();cc.dist=cl(cc.dist*(1+Math.sign(e.deltaY)*.08),1.8,6.5)},{passive:false});
  $('#hold').onclick=()=>setHold(!holding);$('#snd').onclick=()=>{$('#snd .w').style.opacity=music.toggle()?1:0};
  // ------------ make it yours ------------
  if(cfg.sealed)$('#edit').remove();else{const D=$('#set'),F=$('form',D);$('#edit').onclick=()=>{for(const k of['from','to','plaque','question','yes'])F[k].value=cfg[k];D.showModal()};
    F.addEventListener('input',e=>{const k=e.target.name;if(!k||k==='song')return;const v=e.target.value.trim();if(!v)return;cfg[k]=v;store();names();W.texts.forEach(W.redraw);$('.tag').textContent=you===him?cfg.from:cfg.to});
    F.song.onchange=()=>{const f=F.song.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{cfg.song=r.result;if(music.el)music.el.pause();if(music.iv){clearInterval(music.iv);music.c.close();music.m=null}music.started=false;music.start(cfg.song)};r.readAsDataURL(f)};
    window.__gift=()=>{const j=JSON.stringify({...cfg,sealed:true}).replace(/</g,'\\u003c');return ORIG.replace(/(<script id="cfg"[^>]*>)[\s\S]*?(<\/script>)/,(_,a,b)=>a+j+b).replace(/<title>[^<]*/,()=>'<title>'+cfg.title.replace(/[<&]/g,''))};
    $('#save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([window.__gift()],{type:'text/html'}));a.download=`${cfg.title} - for ${cfg.to}.html`.replace(/[\\/:*?"<>|]/g,'');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);tip('Saved to your downloads',5);D.close()}}
  // ------------ loop ------------
  const freeCam=(dt,snap)=>{const m=me.pos,y=you.pos,near=m.distanceTo(y)<2.5?.42:0,t=V(m.x+(y.x-m.x)*near,1.28,m.z+(y.z-m.z)*near);if(snap)cc.tgt.copy(t);else{cc.tgt.x=damp(cc.tgt.x,t.x,9,dt);cc.tgt.z=damp(cc.tgt.z,t.z,9,dt);cc.tgt.y=t.y}
    const cp=Math.cos(cc.pitch),d=V(Math.sin(cc.yaw)*cp,Math.sin(cc.pitch)+.06,Math.cos(cc.yaw)*cp).normalize(),want=cc.dist*(cam.aspect<.8?1.12:1),f=camFree(cc.tgt,d,want);cc.cur=snap?f:f<cc.cur?damp(cc.cur,f,16,dt):damp(cc.cur,f,4,dt);return{p:cc.tgt.clone().addScaledVector(d,cc.cur),l:cc.tgt.clone().add(V(0,.12,0))}};
  const nearFrame=()=>{let b=null,bd=3.1;for(const f of W.frames){const dx=me.pos.x-f.pos.x,dz=me.pos.z-f.pos.z,fr=dx*f.n.x+dz*f.n.z;if(fr<.2)continue;const d=Math.hypot(dx,dz)+Math.abs(dx*f.n.z-dz*f.n.x)*.5;if(d<bd){bd=d;b=f}}return b};
  const moveFree=dt=>{
    let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,iy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.y;let l=Math.hypot(ix,iy),dir=null,sp=0;if(l>1){ix/=l;iy/=l;l=1}
    if(l>.08){goTo=null;const s=Math.sin(cc.yaw),c=Math.cos(cc.yaw);dir=V(ix*c+iy*s,0,-ix*s+iy*c).normalize();sp=(keys.shift||(joy.on&&l>.97)?2.9:1.75)*(joy.on?Math.max(.45,l):1);if(!(cc.man&&T-cc.man<1.2))cc.yaw-=ix*dt*(joy.on?1.25:.95)}
    else if(goTo){const d=goTo.p.clone().sub(me.pos);d.y=0;const r=d.length();if(r<.12||stuck>.5){goTo=null}else{dir=d.normalize();sp=Math.min(r>3.5?2.5:1.75,r*2.6+.25)}}
    me.speed=damp(me.speed,sp,sp?7:10,dt);if(!sp&&me.speed<.03)me.speed=0;if(dir)me.yaw+=wrapA(Math.atan2(dir.x,dir.z)-me.yaw)*(1-Math.exp(-9*dt));
    if(me.speed){const o=me.pos.clone(),d=dir||V(Math.sin(me.yaw),0,Math.cos(me.yaw));me.pos.addScaledVector(d,me.speed*dt);blocked(me.pos);const mv=me.pos.distanceTo(o)/dt;if(mv<me.speed*.3){stuck+=dt;me.speed=Math.max(mv,me.speed*.6)}else stuck=0;const L=trail[trail.length-1];if(!L||L.distanceTo(me.pos)>.35){trail.push(me.pos.clone());if(trail.length>90)trail.shift()}}
    // the other one keeps you company
    const gap=.54,off=s=>V(me.pos.x+Math.cos(me.yaw)*gap*s,0,me.pos.z-Math.sin(me.yaw)*gap*s);let tg=off(side),q=blocked(tg.clone(),.24);if(q.distanceTo(tg)>.16){const o2=off(-side),q2=blocked(o2.clone(),.24);if(q2.distanceTo(o2)<.05){side=-side;tg=o2;q=q2}}tg=q;
    let to=tg.clone().sub(you.pos);to.y=0;let r=to.length();const locked=holding&&r<.45;
    if(r>1&&segHit(you.pos,tg)){for(let i=trail.length-1;i>=0;i--)if(!segHit(you.pos,trail[i])){to=trail[i].clone().sub(you.pos);to.y=0;break}}
    if(r>14){you.pos.copy(tg);r=0}
    const want=r<.07?0:Math.min(3.5,locked?me.speed+r*4.5:me.speed*.75+r*2.1);you.speed=damp(you.speed,want<.12?0:want,11,dt);if(you.speed<.04&&r<.1)you.speed=0;
    if(you.speed&&r>.004){const u=to.clone().normalize();const st=Math.min(you.speed*dt,Math.max(r,to.length()));const o=you.pos.clone();you.pos.addScaledVector(u,st);blocked(you.pos,.22);if(!locked||me.speed<.1){if(r>.25)you.yaw+=wrapA(Math.atan2(u.x,u.z)-you.yaw)*(1-Math.exp(-8*dt))}else you.yaw+=wrapA(me.yaw-you.yaw)*(1-Math.exp(-10*dt));if(locked)you.speed=Math.max(you.pos.distanceTo(o)/dt,0)}
    if(r<=.25&&me.speed<.1)you.yaw+=wrapA(me.yaw-you.yaw)*(1-Math.exp(-4*dt));
    const f=nearFrame(),still=me.speed<.2;me.look=still&&f?f.pos:null;you.look=still?(f&&Math.sin(T*.45)>-.45?f.pos:me.pos.clone().setY(me.headO.y)):Math.sin(T*.4)>.5?me.pos.clone().setY(me.headO.y):null;
    // hands
    const near=holding&&me.pos.distanceTo(you.pos)<.72;if(near){const loc=you.pos.clone().sub(me.pos).applyAxisAngle(V(0,1,0),-me.yaw),s=loc.x>0,mid=me.pos.clone().lerp(you.pos,.5);const sw=me.speed>.2?Math.cos(me.phase*Math.PI*2)*.07:0;mid.addScaledVector(V(Math.sin(me.yaw),0,Math.cos(me.yaw)),.03+sw);mid.y=.80+Math.abs(sw)*.15;const loc2=me.pos.clone().sub(you.pos).applyAxisAngle(V(0,1,0),-you.yaw).x>0;me.hold={side:s?'L':'R',at:mid};you.hold={side:loc2?'L':'R',at:mid};if(me.speed>.3){const d=wrapA((me.phase-you.phase)*6.283)/6.283;you.phase+=d*Math.min(1,dt*5)}}else me.hold=you.hold=null;
    // what can we do here
    action=null;const db=Math.hypot(me.pos.x-BENCH.x,me.pos.z-BENCH.z);if(db<2.3)action={key:'f',label:done?'Watch it again':'Sit together',run:sit,at:V(BENCH.x,.95,BENCH.z)};else if(f&&still)action={key:'e',label:'View',run:()=>open(f),at:V(f.pos.x,f.cy-f.h/2+.12,f.pos.z).addScaledVector(f.n,.1)};
    if(T>quiet)for(const z of zones)if(!z.done&&Math.hypot(me.pos.x-z.x,me.pos.z-z.z)<z.r){z.done=true;if(!(z.k==='cine'&&done))say(L()[z.k],z.k==='cine'?6:4.2);break}};
  const pin=(el,p)=>{const v=p.clone().project(cam);const ok=v.z<1&&Math.abs(v.x)<1.15&&Math.abs(v.y)<1.15;el.style.visibility=ok?'':'hidden';el.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px,${((1-v.y)/2*innerHeight).toFixed(1)}px)`};
  let last=performance.now(),slow=0,frames=0;
  const tick=dt=>{T+=dt;for(let i=later.length-1;i>=0;i--)if(later[i]&&T>=later[i][0]){const f=later.splice(i,1)[0][1];f()}
    if(mode==='outside'){fromZ=cam.position.z;const a=calm?0:Math.sin(T*.35)*.35;cam.position.x=a;cam.position.y=1.8;cam.lookAt(0,cam.aspect<.8?2.9:2.75,0)}
    else if(mode==='entering'){const q=T-T0,o=es(cl(q/1.5));for(const[d,s]of W.doors)d.rotation.y=-s*1.72*o;const c=freeCam(dt,true),k=calm?es(cl(q/.8)):es(cl((q-.55)/3.4)),lk=es(cl((q-1.6)/2.3));cam.position.set(c.p.x*k,1.8+(c.p.y-1.8)*k,fromZ+(c.p.z-fromZ)*k);cam.lookAt(c.l.x*lk,2.75+(c.l.y-2.75)*lk,Math.min(0,c.l.z*lk+(cam.position.z-8)*(1-lk)*(k>.4?1:0)));
      if(k>=1){mode='free';W.outside.visible=false;for(const[d]of W.doors)d.rotation.y=0;hud(true);tip(touch?'Left thumb to walk, right thumb to look around':'Walk <kbd>W A S D</kbd> &nbsp; Look <kbd>drag</kbd> &nbsp; Run <kbd>Shift</kbd>',9);at(.8,()=>say(L().hello,4.5))}}
    else if(mode==='free')moveFree(dt);
    else if(mode==='sit'&&sitP){sitP.t+=dt;const k=es(cl(sitP.t/1.1));me.pos.lerpVectors(sitP.a,sitP.pa,k);you.pos.lerpVectors(sitP.b,sitP.pb,k);me.yaw=sitP.ay+wrapA(Math.PI-sitP.ay)*k;you.yaw=sitP.by+wrapA(Math.PI-sitP.by)*k;if(sitP.t>.45)me.state=you.state='sit';me.hold=you.hold=null;me.look=you.look=Math.sin(T*.5)>.93?null:V(SCREEN.x,SCREEN.y-.3,SCREEN.z);if(T>filmEnd)ask()}
    else if(mode==='ask'){him.look=her.pos.clone().setY(1.5);her.look=null}
    if(mode==='yes'){him.look=her.look=null;if(hugging){const k=es(cl((T-hugging)/1.2));him.pos.x=STAGE.him[0]+.34*k;her.pos.x=STAGE.her[0]-.34*k}}
    if(mode!=='free'){me.speed=you.speed=0;if(mode!=='entering'&&mode!=='view')me.hold=you.hold=null;action=null}
    if(mode==='view'){for(const a of[him,her]){const d=a.pos.clone().sub(view.pos),fr=d.dot(view.n),la=Math.abs(d.x*view.n.z-d.z*view.n.x);a.root.visible=!(fr>-.2&&fr<cam.position.distanceTo(view.pos)+.7&&la<2.6)}}
    him.update(dt);her.update(dt);
    if(tw){tw.t+=dt;const k=es(cl(tw.t/tw.d));cam.position.lerpVectors(tw.p0,tw.p1,k);cam.quaternion.slerpQuaternions(tw.q0,tw.q1,k);if(tw.t>=tw.d){const c=tw.cb;tw=null;c&&c()}}
    else if(mode==='free'){const c=freeCam(dt);cam.position.copy(c.p);cam.lookAt(c.l)}
    // gift sits in his hands
    if(gift.visible){him.root.updateMatrixWorld(true);const a=him.b.handR.getWorldPosition(V()),b=him.b.handL.getWorldPosition(V());const f=V(Math.sin(him.yaw),0,Math.cos(him.yaw));gift.position.copy(a.lerp(b,.5)).addScaledVector(f,.085);gift.position.y+=.045;gift.rotation.y=him.yaw;gift.scale.setScalar(1.35*es(cl((T-gift.userData.t)/.5)))}
    if(pet.visible){petT+=dt;PP.forEach((q,i)=>{q.p.y-=q.v*dt;const fl=q.p.y<.02;if(fl){if(petT<13)q.p.y=HALL.h+Math.random();else q.p.y=.012}const m=fl&&petT>=13;O3.position.set(q.p.x+(m?0:Math.sin(T*1.1+q.a)*.25),q.p.y,q.p.z+(m?0:Math.cos(T*.9+q.b)*.2));m?O3.rotation.set(-Math.PI/2,0,q.a):O3.rotation.set(T*1.3+q.a,T*.9+q.b,q.a);O3.scale.setScalar(q.s);O3.updateMatrix();pet.setMatrixAt(i,O3.matrix)});pet.instanceMatrix.needsUpdate=true}
    // lights go down for the film
    const dm=mode==='sit'?.42:mode==='ask'||mode==='ask0'?.78:1;dimK=damp(dimK,dm,2.2,dt);R.toneMappingExposure=1.02*(.25+.75*dimK);if(Math.abs(dimK-dimL)>.002){dimL=dimK;for(const m of W.dim.mats)m.color.setScalar(m.userData.b??1).multiplyScalar(dimK);for(const m of W.dim.pools)m.opacity=m.userData.o*dimK;W.glow.material.opacity=.22+(1-dimK)*.35}
    const fp=mode==='view'?me.pos:me.pos.clone().lerp(you.pos,.5);sun.target.position.set(fp.x,0,fp.z);sun.position.set(fp.x+2.2,6.2,fp.z+2.6);
    if(cam.position.z<-15.5||mode==='sit'||mode[0]==='a'||mode==='yes')scr.draw(T);if(cam.position.z<-5&&!calm)W.sparkle(T);
    // floating labels
    const who=mode==='ask'||mode==='yes'?tagOn||him:you;const tg=$('#tag');tg.hidden=!['free','back','ask','yes','sit'].includes(mode)||(mode==='sit');if(!tg.hidden)pin(tg,who.top());
    const ac=$('#act');ac.hidden=!action||mode!=='free';if(action){const b=$('button',ac),h=action.label+(touch?'':`<kbd>${action.key.toUpperCase()}</kbd>`);if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}pin(ac,action.at)}
    R.render(scene,cam)};let dimK=1,dimL=1;W.dim.mats.forEach(m=>m.userData.b=m.color.r);
  const loop=now=>{requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(window.__pause)return;tick(Math.min(raw,.05));frames++;if(frames>40&&raw<.4){slow=slow*.96+raw*.04;if(slow>.03&&ratio>.8){ratio=Math.max(.8,ratio*.82);R.setPixelRatio(ratio);size();slow=0;frames=0}}};
  if(cfg.debug||location.hash==='#dev')window.__m={W,him,her,cc,cam,scr,R,get mode(){return mode},set mode(v){mode=v},enter,open,shut,sit,ask,answer,closeUp,at,seen,run:s=>{for(let i=0;i<s*30;i++)tick(1/30);return mode},me:()=>me,you:()=>you,keys,goTo:(x,z)=>goTo={p:V(x,0,z),t:T}};
  R.compile(scene,cam);tick(.016);pct(100);await new Promise(r=>setTimeout(r,350));$('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),900);$('#door').hidden=false;requestAnimationFrame(t=>{last=t;loop(t)});
})();
