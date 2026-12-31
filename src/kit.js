// small building tools shared by the 2027 room and the town
import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),es=x=>x*x*(3-2*x);
export const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
export const glowTex=()=>{const[c,g]=cv(64,64),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return tex(c)};
// pointed arch, standing on y=0
export const archShape=(w,h,k=.55)=>{const s=new THREE.Shape(),a=w/2,m=h*k;s.moveTo(-a,0);s.lineTo(-a,m);s.quadraticCurveTo(-a,m+(h-m)*.62,0,h);s.quadraticCurveTo(a,m+(h-m)*.62,a,m);s.lineTo(a,0);s.closePath();return s};
const M4=THREE.Matrix4,cache=new Map(),memo=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
// thousands of little pieces, baked into a few meshes so that phones stay smooth
export class Batch{
  constructor(){this.b={};this.st=[new M4()]}
  get m(){return this.st[this.st.length-1]}
  at(x,y,z,ry,f){const q=new M4().makeRotationY(ry||0).setPosition(x,y,z);this.st.push(this.m.clone().multiply(q));f();this.st.pop()}
  add(g,c,{x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1}={},k='matte'){const m=new M4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz)).premultiply(this.m),w=V().setFromMatrixPosition(m),key=k+(k==='matte'?`|${Math.floor((w.x+300)/50)},${Math.floor((w.z+300)/50)}`:'');(this.b[key]||(this.b[key]=[])).push([g,new THREE.Color(c),m]);return this}
  box(w,h,d,c,x,y,z,k,ry=0){return this.add(memo('b',()=>new THREE.BoxGeometry(1,1,1)),c,{x,y,z,ry,sx:w,sy:h,sz:d},k)}
  cyl(r0,r1,h,c,x,y,z,k,n=14){return this.add(memo(`c${(r0/r1).toFixed(3)},${n}`,()=>new THREE.CylinderGeometry(r0/r1,1,1,n)),c,{x,y,z,sx:r1,sy:h,sz:r1},k)}
  ball(r,c,x,y,z,k,n=14,sy=1){return this.add(memo('s'+n,()=>new THREE.SphereGeometry(1,n,Math.ceil(n*.7))),c,{x,y,z,sx:r,sy:r*sy,sz:r},k)}
  arch(w,h,c,x,y,z,ry=0,k='matte'){return this.add(memo(`a${(h/w).toFixed(2)}`,()=>new THREE.ShapeGeometry(archShape(1,h/w),5)),c,{x,y,z,ry,sx:w,sy:w},k)}
  bar(a,b,r,c,k='matte',n=5){const d=b.clone().sub(a),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),m=new M4().compose(a.clone().lerp(b,.5),q,V(r,l,r)),s=this.m;this.st.push(s.clone().multiply(m));this.add(memo('t'+n,()=>new THREE.CylinderGeometry(1,1,1,n)),c,{},k);this.st.pop();return this}
  build(parent,mats){const n3=new THREE.Matrix3(),v=V();for(const key in this.b){const L=this.b[key],k=key.split('|')[0];let n=0;for(const[g]of L)n+=g.index?g.index.count:g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
      for(const[g,c,m]of L){const p=g.attributes.position,q=g.attributes.normal,ix=g.index,cnt=ix?ix.count:p.count;n3.getNormalMatrix(m);for(let i=0;i<cnt;i++,o+=3){const j=ix?ix.getX(i):i;v.fromBufferAttribute(p,j).applyMatrix4(m);P[o]=v.x;P[o+1]=v.y;P[o+2]=v.z;const sh=k==='matte'?.74+.26*cl(v.y/3):1;v.fromBufferAttribute(q,j).applyMatrix3(n3).normalize();N[o]=v.x;N[o+1]=v.y;N[o+2]=v.z;C[o]=c.r*sh;C[o+1]=c.g*sh;C[o+2]=c.b*sh}}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));const M=new THREE.Mesh(G,mats[k]);if(k!=='glow'){M.castShadow=true;M.receiveShadow=true}parent.add(M)}this.b={};return parent}
}
export const mats=()=>({matte:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,envMapIntensity:.45,side:THREE.DoubleSide}),plain:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.3}),shine:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.25,envMapIntensity:1.5}),glow:new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide})});
