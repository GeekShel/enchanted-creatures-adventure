// The camera. "Behind" turns to look where the hero goes, "eyes" is closer and lower, "above" looks down like a map,
// "room" is a fixed view for indoors. A place can also hold the camera for a moment (shot).
import * as THREE from 'three';
const v1=new THREE.Vector3(),v2=new THREE.Vector3(),tmp=new THREE.Vector3(),PI2=Math.PI*2;
export const VIEW_NAMES={room:'The whole room',behind:'From behind',eyes:'What Sarah sees',above:'From above'};
const KIND={behind:{R:4.3,pitch:.47,look:1.05,ahead:1.1,fov:50,turn:1.9},eyes:{R:2.35,pitch:.30,look:1.05,ahead:1.6,fov:60,turn:2.3}};
export class View{
  constructor(E){this.E=E;this.kind='behind';this.fy=0;this.pit=0;this.lift=0;this.p=new THREE.Vector3();this.t=new THREE.Vector3();this.f=50;this.cut=true;this.shake=0;this.drag=0;this.k=9}
  set(kind){this.kind=kind;this.k=2.6;this.pit=0;this.side=0} snap(ry){this.fy=ry;this.cut=true;this.side=0;this.pit=0}
  turn(dx,dy){if(this.kind==='room'||this.kind==='above'){this.side=Math.max(-.9,Math.min(.9,(this.side||0)-dx*.004))}else{this.fy-=dx*.0062;this.drag=1.1}this.pit=Math.max(-.22,Math.min(.55,this.pit+dy*.0035))}
  update(dt,X,time){const P=X.player,g=P?.c.g,E=this.E;let fov=50,free=false;this.drag=Math.max(0,this.drag-dt);
    if(X.shot){v1.set(...X.shot.p);v2.set(...X.shot.t);fov=X.shot.fov||44}
    else if(this.kind==='room'&&X.room){const r=X.room,x=P?P.pos.x*(r.sway??.25):0;v1.set(...r.p);v2.set(...r.t);v1.x+=x;v2.x+=x*1.5;fov=r.fov}
    else if(this.kind==='above'){v2.copy(P.pos);v2.y=0;v2.z-=.7;v1.set(v2.x,11.2,v2.z+4.4);fov=46}
    else{free=true;const K=KIND[this.kind]||KIND.behind,moving=P.moving;let d=g.rotation.y-this.fy;d-=Math.round(d/PI2)*PI2;const back=Math.abs(d)>2.3;
      if(!this.drag&&!(moving&&back)&&(moving||this.kind==='eyes'))this.fy+=Math.max(-1,Math.min(1,d*2))*dt*K.turn*(P.stick?Math.min(1,Math.hypot(...P.stick)*1.2):1);
      if(moving)this.pit*=1-Math.min(1,dt*1.5);
      const sx=Math.sin(this.fy),sz=Math.cos(this.fy),y0=P.pos.y*.55+K.look;let need=0;
      if(X.tall)for(let i=1;i<=9;i++){const s=.25+i*K.R*.09,h=X.tall(P.pos.x-sx*s,P.pos.z-sz*s);if(h>0)need=Math.max(need,Math.atan((h+.12-y0+.25)/s))}
      this.lift+=(Math.min(1.02,Math.max(0,need-K.pitch))-this.lift)*Math.min(1,dt*4.5);const e=Math.max(.06,Math.min(1.25,K.pitch+this.lift+this.pit));let R=K.R;
      v2.set(P.pos.x+sx*K.ahead*Math.cos(e),y0,P.pos.z+sz*K.ahead*Math.cos(e));let x=P.pos.x-sx*R*Math.cos(e),z=P.pos.z-sz*R*Math.cos(e);const w=X.camBox;if(w){x=Math.max(w[0],Math.min(w[1],x));z=Math.max(w[2],Math.min(w[3],z))}v1.set(x,y0+R*Math.sin(e),z);fov=K.fov}
    if(!Number.isFinite(this.p.x+this.p.y+this.p.z+this.t.x+this.t.y+this.t.z+this.f+this.fy+this.lift+this.k)){this.p.set(0,3,6);this.t.set(0,1,0);this.f=50;this.lift=this.pit=this.side=0;this.k=9;if(!Number.isFinite(this.fy))this.fy=0;this.cut=true}
    this.k+=((free?11:3.6)-this.k)*Math.min(1,dt*1.8);const k=this.cut?1:1-Math.exp(-dt*this.k);this.p.lerp(v1,k);this.t.lerp(v2,k);this.f+=(fov-this.f)*k;this.cut=false;
    const c=E.camera;c.position.copy(this.p);if(!free&&!X.shot){tmp.copy(this.p).sub(this.t);const r=tmp.length(),a=Math.atan2(tmp.x,tmp.z)+(this.side||0),e=Math.max(.05,Math.min(1.5,Math.asin(tmp.y/r)+this.pit));c.position.set(this.t.x+Math.sin(a)*Math.cos(e)*r,this.t.y+Math.sin(e)*r,this.t.z+Math.cos(a)*Math.cos(e)*r)}
    if(this.shake>0){this.shake-=dt;c.position.x+=(Math.random()-.5)*.16*this.shake;c.position.y+=(Math.random()-.5)*.16*this.shake}
    c.lookAt(this.t);if(E.fov!==this.f){E.fov=this.f;E.fit()}
    if(P&&!X.shot&&X.see){tmp.copy(P.pos);tmp.y+=.8;E.look(tmp)}else E.look(null)}
}
