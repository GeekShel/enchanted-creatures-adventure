// The hero: walking, jumping, bumping into things and standing on things.
import * as THREE from 'three';
const RAD=.27,GRAV=13.2,UP=4.95,PI2=Math.PI*2,dir=new THREE.Vector3();export const LIFT=.04; // LIFT: feet stand on the small gems, not in them
export class Player{
  constructor(G,X,c,def){Object.assign(this,{G,X,c,def,pos:new THREE.Vector3(),v:[0,0],vy:0,ground:true,air:0,want:0,stick:null,lock:0,safe:0,moving:false})}
  at(x,y,z,ry){this.pos.set(x,y,z);this.v=[0,0];this.vy=0;this.ground=true;this.air=0;this.want=0;this.moving=false;this.c.g.rotation.y=ry;this.show();return this}
  face(x,z){this.c.g.rotation.y=Math.atan2(x-this.pos.x,z-this.pos.z)}
  show(){this.c.g.position.set(this.pos.x,this.pos.y+LIFT,this.pos.z)}
  jump(){this.want=.14}
  floorAt(x,z,y){const X=this.X;let f=X.floor?X.floor(x,z):0;for(const b of X.boxes)if(b.on&&b.top<=y+.16&&b.top>f&&this.over(b,x,z,.10))f=b.top;return f}
  over(b,x,z,m){return b.r?(x-b.x)**2+(z-b.z)**2<(b.r+m)**2:x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m}
  push(){const P=this.pos,X=this.X;for(let n=0;n<3;n++){let hit=false;const out=(px,pz)=>{let dx=P.x-px,dz=P.z-pz,d=Math.hypot(dx,dz);if(d<RAD&&d>1e-6){P.x=px+dx/d*RAD;P.z=pz+dz/d*RAD;hit=true}};
      const box=(x0,x1,z0,z1)=>{const cx=Math.max(x0,Math.min(x1,P.x)),cz=Math.max(z0,Math.min(z1,P.z));if(cx===P.x&&cz===P.z){const o=[P.x-x0,x1-P.x,P.z-z0,z1-P.z],m=o.indexOf(Math.min(...o));if(m===0)P.x=x0-RAD;else if(m===1)P.x=x1+RAD;else if(m===2)P.z=z0-RAD;else P.z=z1+RAD;hit=true}else out(cx,cz)};
      for(const b of X.boxes){if(!b.on||b.top<=P.y+.15||(b.base||-9)>P.y+1.2)continue;if(b.r){const dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz)||1e-6,R=b.r+RAD;if(d<R){P.x=b.x+dx/d*R;P.z=b.z+dz/d*R;hit=true}}else box(b.x0,b.x1,b.z0,b.z1)}
      X.grid?.(P,RAD,box);if(!hit)break}
    if(X.limit)X.limit(P)}
  update(dt){const{c,G,X}=this,fast=G.powers?.fast||1,sp=this.def.speed*(X.pace||1)*fast;this.safe=Math.max(0,this.safe-dt);this.want=Math.max(0,this.want-dt);let w=null;if(this.own){this.v=[0,0];this.moving=false;return}
    if(this.stick&&!this.lock){const[sx,sy]=this.stick,m=Math.min(1,Math.hypot(sx,sy));G.E.camera.getWorldDirection(dir);const a=Math.atan2(-dir.x,-dir.z),x=sx*Math.cos(a)+sy*Math.sin(a),z=-sx*Math.sin(a)+sy*Math.cos(a),l=Math.hypot(x,z)||1,k=Math.min(1,.25+m*.95);w=[x/l*k,z/l*k]}
    if(this.want&&!this.lock&&(this.ground||this.air<.10)&&this.vy<=0){this.want=0;this.vy=UP;this.ground=false;this.air=1;if(w)this.v=[w[0]*sp*1.04,w[1]*sp*1.04];G.A.fx('jump',.8);X.jumped?.(this)} // stick and jump together: off in that direction at once
    const k=1-Math.exp(-dt*(this.ground?16:4.5));this.v[0]+=((w?w[0]*sp:0)-this.v[0])*k;this.v[1]+=((w?w[1]*sp:0)-this.v[1])*k;
    const n=Math.max(1,Math.ceil(dt/.017)),h=dt/n,P=this.pos;
    for(let i=0;i<n;i++){P.x+=this.v[0]*h;P.z+=this.v[1]*h;const was=P.y;if(!this.ground){this.vy-=GRAV*h;P.y+=this.vy*h}this.push();const f=this.floorAt(P.x,P.z,was);
      if(this.ground){if(f<P.y-.02){if(P.y-f<.17)P.y=f;else{this.ground=false;this.vy=0;this.air=0}}else P.y=f}
      else if(this.vy<=0&&P.y<=f){P.y=f;this.ground=true;this.vy=0;this.air=0;X.landed?.(this)}}
    if(!this.ground)this.air+=dt;const s=Math.hypot(...this.v);this.moving=!!w&&s>.3;
    if(w){let d=Math.atan2(w[0],w[1])-c.g.rotation.y;d-=Math.round(d/PI2)*PI2;c.g.rotation.y+=d*Math.min(1,dt*13)}
    if(!this.own){if(!this.ground){c.airq=.5-this.vy/(2*UP);if(c.state!=='jump')c.is('jump',{air:1})}else if(w){if(c.state!=='run')c.is('run',{rate:this.def.run});c.opt.rate=this.def.run*(.45+.55*s/sp)*(fast>1?1.25:1)}else if(c.state==='run'||c.state==='jump')c.is('idle')}
    this.show()}
}
