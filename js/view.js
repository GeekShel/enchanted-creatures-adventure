// The camera. "Behind" turns to look where the hero goes, "eyes" is closer and lower, "above" looks down like a map,
// "room" is a fixed view of a whole small place: the rooms, and the beast's clearing. It moves along a little with the hero (sway: to the sides, sz: to and fro). A place can also hold the camera for a moment (shot).
import * as THREE from 'three';
const v1=new THREE.Vector3(),v2=new THREE.Vector3(),tmp=new THREE.Vector3(),PI2=Math.PI*2;
export const VIEW_NAMES={room:'The whole place',behind:'From behind',eyes:'What Sarah sees',above:'From above'};
const KIND={behind:{R:4.3,pitch:.47,look:1.05,ahead:1.1,fov:50,turn:1.9},eyes:{R:2.35,pitch:.30,look:1.05,ahead:1.6,fov:60,turn:2.3}};
// The upright view has its own cameras: higher and a little further back, so the way ahead fills the tall picture.
// X.focus: something to keep in sight all the time (the beast), because a tall picture shows little to the left and right.
const TALL={behind:{R:5.6,pitch:.66,look:.9,ahead:1.7,fov:62,turn:1.9},eyes:{R:2.9,pitch:.36,look:1.05,ahead:1.7,fov:70,turn:2.3}};
// Fits a fixed picture to a tall screen. o may give another camera spot p and target t, and how many metres must be in sight at the target: w across and h up and down.
// Without them the middle of the sideways picture is kept: half its width, all its height. The camera steps back (at most `back` times as far) before the lens gets very wide.
const RAD=Math.PI/360;
function tallFit(p,t,fov,o,a){if(o?.p)p.set(...o.p);if(o?.t)t.set(...o.t);const d=p.distanceTo(t),f=Math.tan(fov*RAD)*d,w=(o?.w??f*16/9*2*.5)/2,h=(o?.h??f*2)/2,need=Math.max(w/a,h),k=Math.max(1,Math.min(o?.back??1.5,need/(d*Math.tan(29*Math.PI/180))));p.sub(t).multiplyScalar(k).add(t);return Math.min(95,Math.atan(need/(d*k))/RAD)}
export class View{
  constructor(E){this.E=E;this.kind='behind';this.fy=0;this.pit=0;this.lift=0;this.p=new THREE.Vector3();this.t=new THREE.Vector3();this.f=50;this.cut=true;this.shake=0;this.drag=0;this.k=9}
  set(kind){this.kind=kind;this.k=2.6;this.pit=0;this.side=0} snap(ry){this.fy=ry;this.cut=true;this.side=0;this.pit=0}
  turn(dx,dy){if(this.kind==='room'||this.kind==='above'){this.side=Math.max(-.9,Math.min(.9,(this.side||0)-dx*.004))}else{this.fy-=dx*.0062;this.drag=1.1}this.pit=Math.max(-.22,Math.min(.55,this.pit+dy*.0035))}
  update(dt,X,time){const P=X.player,g=P?.c.g,E=this.E,T=E.tall,asp=E.camera.aspect;let fov=50,free=false;this.drag=Math.max(0,this.drag-dt);
    if(X.shot){v1.set(...X.shot.p);v2.set(...X.shot.t);fov=X.shot.fov||44;if(T)fov=tallFit(v1,v2,fov,X.shot.tall,asp)}
    else if(this.kind==='room'&&X.room){const r=X.room,q=T&&r.tall||r,x=P?P.pos.x*(q.sway??r.sway??.25):0,z=P?P.pos.z*(q.sz??r.sz??0):0;v1.set(...r.p);v2.set(...r.t);fov=r.fov;if(T)fov=tallFit(v1,v2,fov,r.tall,asp);v1.x+=x;v2.x+=x*(q===r&&!z?1.5:1);v1.z+=z;v2.z+=z}
    else if(this.kind==='above'){v2.copy(P.pos);v2.y=0;v2.z-=.7;v1.set(v2.x,11.2,v2.z+4.4);fov=46;if(T){v2.z-=.5;v1.set(v2.x,14.5,v2.z+5);fov=tallFit(v1,v2,46,{w:9.5,h:13},asp)}}
    else{free=true;const KS=T?TALL:KIND,K=KS[this.kind]||KS.behind,moving=P.moving;const F=T&&this.kind==='behind'&&X.focus?.(),fx=F&&F[0]-P.pos.x,fz=F&&F[1]-P.pos.z;let d=(F?Math.atan2(fx,fz):g.rotation.y)-this.fy;d-=Math.round(d/PI2)*PI2;const back=Math.abs(d)>2.3;
      if(F){if(!this.drag&&Math.hypot(fx,fz)>1.3)this.fy+=d*Math.min(1,dt*2.6)}else if(!this.drag&&!(moving&&back)&&(moving||this.kind==='eyes'))this.fy+=Math.max(-1,Math.min(1,d*2))*dt*K.turn*(P.stick?Math.min(1,Math.hypot(...P.stick)*1.2):1);
      if(moving)this.pit*=1-Math.min(1,dt*1.5);
      const sx=Math.sin(this.fy),sz=Math.cos(this.fy),y0=P.pos.y*.55+K.look;let need=0;
      if(X.tall)for(let i=1;i<=9;i++){const s=.25+i*K.R*(T&&X.wide||1)*.09,h=X.tall(P.pos.x-sx*s,P.pos.z-sz*s);if(h>0)need=Math.max(need,Math.atan((h+.12-y0+.25)/s))}
      this.lift+=(Math.min(1.02,Math.max(0,need-K.pitch))-this.lift)*Math.min(1,dt*4.5);const e=Math.max(.06,Math.min(1.25,K.pitch+this.lift+this.pit));let R=K.R*(T&&X.wide||1);
      v2.set(P.pos.x+sx*K.ahead*Math.cos(e),y0,P.pos.z+sz*K.ahead*Math.cos(e));let x=P.pos.x-sx*R*Math.cos(e),z=P.pos.z-sz*R*Math.cos(e);const w=X.camBox||(T?X.camTall:null);if(w){x=Math.max(w[0],Math.min(w[1],x));z=Math.max(w[2],Math.min(w[3],z))}v1.set(x,y0+R*Math.sin(e),z);fov=T&&asp<.46?Math.atan(Math.tan(K.fov*RAD)*.46/asp)/RAD:K.fov}
    if(!Number.isFinite(this.p.x+this.p.y+this.p.z+this.t.x+this.t.y+this.t.z+this.f+this.fy+this.lift+this.k)){this.p.set(0,3,6);this.t.set(0,1,0);this.f=50;this.lift=this.pit=this.side=0;this.k=9;if(!Number.isFinite(this.fy))this.fy=0;this.cut=true}
    this.k+=((free?11:3.6)-this.k)*Math.min(1,dt*1.8);const k=this.cut?1:1-Math.exp(-dt*this.k);this.p.lerp(v1,k);this.t.lerp(v2,k);this.f+=(fov-this.f)*k;this.cut=false;
    const c=E.camera;c.position.copy(this.p);if(!free&&!X.shot){tmp.copy(this.p).sub(this.t);const r=tmp.length(),a=Math.atan2(tmp.x,tmp.z)+(this.side||0),e=Math.max(.05,Math.min(1.5,Math.asin(tmp.y/r)+this.pit));c.position.set(this.t.x+Math.sin(a)*Math.cos(e)*r,this.t.y+Math.sin(e)*r,this.t.z+Math.cos(a)*Math.cos(e)*r)}
    if(this.shake>0){this.shake-=dt;c.position.x+=(Math.random()-.5)*.16*this.shake;c.position.y+=(Math.random()-.5)*.16*this.shake}
    c.lookAt(this.t);if(E.fov!==this.f){E.fov=this.f;E.fit()}
    if(P&&!X.shot&&X.see){tmp.copy(P.pos);tmp.y+=.8;E.look(tmp)}else E.look(null)}
}
