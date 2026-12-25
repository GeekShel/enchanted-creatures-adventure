// What the magic chocolates and Sandra's wand can do: run very fast, bring water, shoot sparkles.
// A place says which ones work there (powers.show). Each button shows how long until it can be used again.
import * as THREE from 'three';
import {POWERS} from './data/levels.js';
import {burst,starGeo} from './props.js';
import {$} from './ui.js';
const v=new THREE.Vector3(),KEYS=['speed','water','spark'];
export class Powers{
  constructor(G){this.G=G;this.t={speed:0,water:0,spark:0};this.on=0;this.list=[]}
  get fast(){return this.on>0?POWERS.speed.times:1}
  clear(){this.on=0;for(const k in this.t)this.t[k]=0;this.show([])}
  show(l){this.list=l;for(const k of KEYS){$('#'+k).hidden=!l.includes(k);$('#'+k).style.setProperty('--p',1)}}
  press(k){const G=this.G,X=G.X,p=X?.player;if(!p||!X.live||p.lock||!this.list.includes(k)||this.t[k]>0||(k==='speed'&&this.on>0))return false;const D=POWERS[k];
    if(k==='speed'){this.on=D.lasts;G.A.fx('sparkle',.8);burst(X,[p.pos.x,.7,p.pos.z],{n:30,cols:['#ffd23a','#ffffff'],speed:2.2,size:.13,life:.6});}
    if(k==='water'){this.t.water=D.rest;this.water(X,p)}
    if(k==='spark'){this.t.spark=D.rest;this.spark(X,p)}
    X.used?.(k);return true}
  step(dt){const X=this.G.X,p=X?.player,D=POWERS;if(this.on>0){this.on-=dt;if(p?.moving&&(this.tr=(this.tr||0)-dt)<0){this.tr=.09;burst(X,[p.pos.x,p.pos.y+.35,p.pos.z],{n:6,cols:['#ffd23a','#fff2b0'],speed:.6,size:.14,life:.45})}if(this.on<=0){this.on=0;this.t.speed=D.speed.rest}}
    for(const k of this.list){if(this.t[k]>0)this.t[k]=Math.max(0,this.t[k]-dt);const q=k==='speed'&&this.on>0?this.on/D.speed.lasts:1-this.t[k]/D[k].rest,b=$('#'+k),n=Math.round(q*40);if(b._n!==n){b._n=n;b.style.setProperty('--p',n/40)}b.classList.toggle('busy',k==='speed'&&this.on>0);b.classList.toggle('dim',this.t[k]>0&&!(k==='speed'&&this.on>0))}}
  // the nearest thing in front of her that this power works on: X.targets=[{kind,x,y,z,done,hit()}]
  aim(X,p,kind){const a=p.c.g.rotation.y,R=POWERS[kind].reach;let best=null,bd=1e9;for(const q of X.targets||[]){if(q.kind!==kind||q.done)continue;const dx=q.x-p.pos.x,dz=q.z-p.pos.z,d=Math.hypot(dx,dz);if(d>R)continue;let t=Math.atan2(dx,dz)-a;t-=Math.round(t/6.2832)*6.2832;const s=d+Math.abs(t)*1.2;if((Math.abs(t)<1.9||d<1.6)&&s<bd){bd=s;best=q}}return best}
  // a small cloud comes and rains
  water(X,p){const q=this.aim(X,p,'water'),a=p.c.g.rotation.y,x=q?q.x:p.pos.x+Math.sin(a)*1.7,z=q?q.z:p.pos.z+Math.cos(a)*1.7,g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#e6f4ff',roughness:.9,transparent:true});if(q)p.face(q.x,q.z);p.c.is('cast');this.G.wait(.7).then(()=>{if(p.c.state==='cast'&&!p.own)p.c.is('idle')});
    for(const[b,c,r]of[[0,0,.42],[-.42,-.08,.3],[.42,-.06,.32]]){const s=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);s.position.set(b,c,0);s.scale.y=.7;g.add(s)}g.position.set(x,2.75,z);g.scale.setScalar(.01);X.add(g);this.G.A.fx('milk',.9);let t=0,n=0;
    const off=X.on(dt=>{t+=dt;g.scale.setScalar(Math.min(1,t*5)*Math.min(1,Math.max(.01,(1.6-t)*4)));if(t>.2&&t<1.25&&(n-=dt)<0){n=.07;burst(X,[x+(Math.random()-.5)*.7,2.5,z+(Math.random()-.5)*.4],{n:14,cols:['#58c4ff','#bfeaff','#2f9bf0'],speed:.35,up:-1.6,grav:7,size:.15,life:.75,add:false,boost:1})}if(t>.75&&q&&!q.done&&!q.wet){q.wet=1;this.G.A.fx('ice',.4);q.hit()}if(t>1.6){off();X.scene.remove(g);for(const c of g.children)c.geometry.dispose();m.dispose()}})}
  // a star flies from the wand
  spark(X,p){const q=this.aim(X,p,'spark'),G=this.G,a=p.c.g.rotation.y;if(q)p.face(q.x,q.z);p.c.is('cast');G.wait(.4).then(()=>{if(p.c.state==='cast'&&!p.own)p.c.is('idle')});(p.c.b.handR||p.c.g).getWorldPosition(v);const s=v.clone();s.y+=.35;const e=q?new THREE.Vector3(q.x,q.y,q.z):new THREE.Vector3(p.pos.x+Math.sin(a)*3,1.3,p.pos.z+Math.cos(a)*3),m=new THREE.Mesh(starGeo(),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffe27a').multiplyScalar(1.6)}));m.scale.setScalar(1.3);m.position.copy(s);X.add(m);G.A.fx('sparkle',.7);burst(X,s.toArray(),{n:26,speed:1.6,size:.12,boost:2,life:.6});let t=0;const T=Math.max(.18,s.distanceTo(e)/9);
    const off=X.on(dt=>{t+=dt;const k=Math.min(1,t/T);m.position.lerpVectors(s,e,k);m.rotation.z+=dt*12;burst(X,m.position.toArray(),{n:3,speed:.4,size:.10,life:.4,boost:2});if(k>=1){off();X.scene.remove(m);m.material.dispose();burst(X,e.toArray(),{n:q?60:24,speed:q?2.6:1.4,size:.14,boost:2});if(q&&!q.done){q.done=true;q.hit()}}})}
}
