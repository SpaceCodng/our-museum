import * as THREE from 'three';import {Avatar} from './avatar.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';import data from '../assets/avatars.json';
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.style.margin=0;document.body.append(r.domElement);r.shadowMap.enabled=true;r.toneMapping=THREE.ACESFilmicToneMapping;
const s=new THREE.Scene();s.background=new THREE.Color('#cfccc5');s.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.5;
s.add(new THREE.HemisphereLight('#fff','#b8a999',1.4));const l=new THREE.DirectionalLight('#fff3e2',2);l.position.set(1.5,4,3);l.castShadow=true;s.add(l);
const f=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:'#c9bfae'}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;s.add(f);
const m=new Avatar(data,'M'),w=new Avatar(data,'F');m.pos.x=.5;w.pos.x=-.5;s.add(m.root,w.root);const c=new THREE.PerspectiveCamera(30,1,.1,50);
window.view=(st,yaw,cy,dist,o={})=>{innerWidth;r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();for(const a of[m,w]){a.speed=o.speed||0;a.state=(a===m?o.m:o.f)||st;a.yaw=yaw;a.mood=o.mood||'open';a.hold=null;for(let i=0;i<150;i++)a.update(.03);if(o.phase!=null){a.phase=o.phase;a.speed=0.0001;a.w={walk:1};a.update(0)}}
c.position.set(o.x||0,cy,dist);c.lookAt(o.x||0,o.ty??cy,0);r.render(s,c);return 'ok'};window.A={m,w,THREE};view('idle',0,.95,5);
