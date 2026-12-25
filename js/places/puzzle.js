// Inside the palace: spot the five differences. The player taps, Sarah walks there, looks, and says if it is right.
// cp 1: all five found, the gate at the back is open and a plane is waiting.
import * as THREE from 'three';
import {burst,label,mix,specks,starGeo,P,glint,tree,bush,flower,clouds,hills,GRASS} from '../props.js';
import {G0 as G,PI} from '../world.js';
import {DAY,PINKS,room,ground,scatter,lampLight,sarahPlane} from '../kit.js';
import {timed} from '../minigame.js';
const FZ=-3.45,RX=2.55,OX=60; // OX: the flying field stands far to the side of the hall
// where the two pictures hang: side by side, or one above the other in the upright view
const HANG=[[[-RX,0],[RX,0]],[[0,3.2],[0,.3]]];
export default {name:'Inside the palace',music:'palace',noKeep:true,views:['room','behind','eyes','above'],light:{...DAY,sky:{top:'#4a86f0',mid:'#d9c8ff',low:'#ffe2f2',sun:[.3,.6,.6],glow:.6},sun:{dir:[.25,.8,.95],col:'#fff0d8',int:2.7},hemi:['#fff0ff','#c9a0b0',.85],env:.6,area:8,centre:[0,1.4,-2],bloom:.26,fog:['#d9d0ff',30,110]},
async build(X){const Q=X.G,s=Q.s,L=Q.level.puzzle,frames=[];let at=HANG[0],up=null;
  if(!s.cp){const v=room(X,{w:28,d:12,h:17,floor:(x,y,z)=>((x>>1)+(z>>1))&1?'_#ffffff':'_#f0c9dc',wall:(x,y,z)=>y<3?'#ffffff':((x+z+80)%6<1)?'#e9b8d6':'#f7d7e8',trim:'gold!#ffc53a',base:'#8f6be0'});for(const x of[-14,-1,12]){v.box(x,0,-12,2,16,1,'#ffffff');v.box(x,0,-12,2,1,2,'gold!#ffc53a');v.box(x,15,-12,2,1,2,'gold!#ffc53a')}X.put(v);
  // more wall, only for the upright view
  {const w=X.vox({max:4,jitter:.03,seed:12}),c=(x,y,z)=>(x+z+80)%6<1?'#e9b8d6':'#f7d7e8';w.box(-15,18,-13,30,13,1,c).box(-15,18,-12,1,13,12,c).box(14,18,-12,1,13,12,c).box(-15,31,-13,30,1,1,'gold!#ffc53a').box(-15,31,-12,1,1,12,'gold!#ffc53a').box(14,31,-12,1,1,12,'gold!#ffc53a');up=X.put(w)}
  // two little palace rooms in gold frames, the same but for five things
  for(const q of[0,1]){const d=X.vox({u:.2,h:.135,seed:5,max:4,jitter:.02,bevel:.013}),B=q===1;d.box(-11,0,0,22,1,9,(x,y,z)=>((x>>1)+(z>>1))&1?'_#8fd6cf':'_#ffffff');d.box(-11,1,0,22,15,1,mix(['#8f9cf0','#98a5f5'],3));d.box(-12,-1,0,1,18,10,'gold!#ffc53a').box(11,-1,0,1,18,10,'gold!#ffc53a').box(-12,17,0,24,1,10,'gold!#ffc53a').box(-12,-1,0,24,1,10,'gold!#ffc53a');
    d.box(-3,1,1,6,4,4,'#b57ae6');d.box(-3,5,1,6,6,1,'#8f55c9');d.box(-2,11,1,4,1,1,'gold!#ffc53a');d.box(-4,1,1,1,5,4,'gold!#ffc53a').box(3,1,1,1,5,4,'gold!#ffc53a');d.box(-1,5,2,2,1,3,B?'#7be26a':'#ff6f91');
    d.box(-9,8,1,4,5,1,'wood!#8a5a34');d.box(-8,9,1,2,3,1,'#ffe08a');if(!B)d.box(-8,9,2,2,1,1,'#ff8fc8');
    d.box(6,8,1,4,6,1,B?'glow!#2f3f90':'glow!#bfe8ff');d.box(8,8,2,1,6,1,'#ffffff');
    for(const x of[-9,8]){d.box(x,1,5,2,2,2,'#ffffff');d.box(x,3,5,1,x>0&&B?6:3,1,'leaf!#4cb944');d.set(x,x>0&&B?9:6,5,'#ff8fc8')}
    d.cyl(0,1,7,3,1,'#ff8fc8');if(!B)d.box(-6,1,6,2,1,2,'#ffd23a').box(-6,2,7,1,1,1,'#ff9a2e');frames.push(X.put(d))}
  lampLight(X,[-2.5,2.4,-1.4],'#fff0d0',7,7);lampLight(X,[2.5,2.4,-1.4],'#fff0d0',7,7);specks(X,{n:50,cols:['#ffe9b0','#ffffff'],box:[11,4,4],at:[0,.4,-2],size:.06})}
  else{ // the flying field behind the palace
    const g=ground(X,{x:-34,z:-40,w:68,d:62,c:(x,y,z)=>Math.abs(x+.5)<4.5?((z+80)%8<4&&Math.abs(x+.5)<.6?'#ffffff':mix(['#b9bccd','#c4c7d6'],3)(x,y,z)):mix(GRASS,4)(x,y,z)});g.fewPads=true;await X.putBig(g,24);const v=X.vox({seed:7,floor:0,max:4});for(const[x,z,k]of[[-14,-8,0],[15,-12,1],[-18,2,1],[17,3,0],[-13,-24,0],[13,-28,0],[-21,-16,0],[22,-20,1]])tree(v,x,0,z,k);for(const x of[-8,7])for(let i=0;i<7;i++){v.box(x,0,8-i*7,1,2,1,'#ffffff');v.set(x,2,8-i*7,i%2?'lamp!#ff8fc8':'lamp!#ffe9a0')}scatter(v,40,r=>{const x=(r()*46-23)|0,z=(r()*40-26)|0;if(Math.abs(x)>9&&!v.has(x,0,z))flower(v,x,0,z,PINKS[r()*5|0],1)},6);bush(v,-11,0,6,1.8);bush(v,11,0,7,1.8);await X.putBig(v,24);clouds(X,10,{r:85,y:16,dy:18});hills(X,['#6fcf56','#5cbf4c','#86dc62'],{n:14,r:52,h:5,y:-3})}
  const MK=[[.05,1.5,-2.9],[-1.5,2.0,-3.6],[1.58,2.25,-3.6],[1.8,1.7,-2.9],[-1.02,1.0,-2.6]],marks=X.marks=s.cp?[]:MK.map(p=>{const g=new THREE.Group();for(let k=0;k<2;k++){const t=new THREE.Mesh(new THREE.TorusGeometry(.38,.035,12,48),new THREE.MeshBasicMaterial({color:new THREE.Color('#ff2f7a').multiplyScalar(1.5),depthTest:false}));t.renderOrder=8;g.add(t)}g.visible=false;X.add(g);return g});
  const pin=label('?',{h:.52,bg:'#ffd23a',depth:false});pin.visible=false;X.add(pin);let job=null,flip=0,hintT=0,bored=0;const E=X.E,q1=new THREE.Vector3();const px=p=>{q1.copy(p).project(E.camera);return[(q1.x*.5+.5)*Q.ui.w,(-q1.y*.5+.5)*Q.ui.h]};
  if(!s.cp)X.lay=tall=>{at=HANG[tall?1:0];up.visible=tall;frames.forEach((f,i)=>f.position.set(at[i][0],.62+at[i][1],-4.1));marks.forEach((m,n)=>m.children.forEach((t,i)=>t.position.set(at[i][0]+MK[n][0],at[i][1]+MK[n][1],MK[n][2])));pin.visible=false;if(job&&job.t<0)job=null};
  // a tap on one of the two pictures: Sarah goes and looks
  X.tap=(x,y)=>{if(!M?.on)return;const ray=new THREE.Raycaster();ray.setFromCamera({x:x/Q.ui.w*2-1,y:-(y/Q.ui.h)*2+1},E.camera);const t=(FZ-ray.ray.origin.z)/ray.ray.direction.z;if(t<0)return;const p=ray.ray.at(t,new THREE.Vector3()),i=[0,1].find(i=>Math.abs(p.x-at[i][0])<=2.3&&p.y-at[i][1]>=.55&&p.y-at[i][1]<=3.1);if(i===undefined)return;
    let best=-1,bd=1;marks.forEach((m,i)=>m.children.forEach(r=>{const c=px(r.position),e=px(r.position.clone().add(new THREE.Vector3(.54,0,0))),d=Math.hypot(x-c[0],y-c[1])/Math.hypot(e[0]-c[0],e[1]-c[1]);if(d<bd){bd=d;best=i}}));
    if(best>=0&&marks[best].visible){Q.A.fx('tap',.5);for(const r of marks[best].children)burst(X,r.position.toArray(),{n:24,speed:.9,cols:['#ff2f7a','#ffffff'],size:.14,life:.8,grav:0});return}Q.A.fx('tap',.8);pin.position.set(p.x,p.y+.05,-2.7);pin.visible=true;job={x:Math.max(-4.4,Math.min(4.4,p.x)),hit:best,t:-1}};
  X.hint=()=>{if(!M?.on||hintT>0)return;hintT=L.hint;Q.A.fx('sparkle');const m=marks.find(m=>!m.visible);if(m)for(const r of m.children)burst(X,r.position.toArray(),{n:46,speed:.9,cols:['#fff2a0','#ffffff'],size:.2,life:1.4,grav:0})};
  const hb=document.querySelector('#hint');
  X.on((dt,t)=>{if(s.cp||!X.player)return;hintT=Math.max(0,hintT-dt);hb.disabled=hintT>0;const p=X.player,P=p.pos,h=p.c;if(!p.own)return;pin.position.y+=Math.sin(t*6)*.002;const turn=(a,k)=>{let d=a-h.g.rotation.y;d-=Math.round(d/6.2832)*6.2832;h.g.rotation.y+=d*Math.min(1,dt*k)};
    if(job){if(job.t<0){const dx=job.x-P.x,dz=-2.15-P.z,l=Math.hypot(dx,dz);if(l<.07){job.t=0;h.is('point')}else{if(h.state!=='run')h.is('run',{rate:11});const st=Math.min(l,dt*3.9);P.x+=dx/l*st;P.z+=dz/l*st;turn(Math.atan2(dx,dz),14)}}
      else{job.t+=dt;turn(PI,12);if(job.t>.75){const ok=job.hit>=0,k=flip=1-flip;if(ok)marks[job.hit].visible=true;job=null;pin.visible=false;h.is('idle');bored=0;Q.A.fx(ok?'found':'tap');const last=M.n+1>=marks.length;if(!ok||!last)Q.say('puzzle-'+(ok?1+k:3+k),{force:true});if(ok){burst(X,[P.x,1.8,P.z-.6],{n:40,speed:1.8});M.add()}}}}
    else{if(P.z<-.75)P.z=Math.min(-.75,P.z+dt*1.6);turn(0,7)}p.show()});
  const M=s.cp?null:timed(X,{name:'Spot the difference',how:'Tap what looks different. Sarah will go and check. Find all 5!',time:L.time,total:marks.length,place:['palace','the palace'],start(){marks.forEach(m=>m.visible=false);job=null;hintT=0;Q.ui.controls({hint:1,noCam:1})},stop(){job=null;pin.visible=false;Q.ui.controls({noCam:1})},goal(n){Q.ui.goal('Differences',marks.map((_,i)=>i<n))},win(){won()}});
  const won=async()=>{X.hero.is('cheer');await Q.wait(1.2);if(!X.alive)return;await Q.say('puzzle-5',{force:true});if(X.alive)Q.go('puzzle',{cp:1})};
  if(!s.cp){X.still=true;X.see=false;X.room={p:[0,1.9,5.6],t:[0,1.62,-2],fov:40,sway:0,tall:{p:[0,3.4,8.6],t:[0,2.85,-3.45],w:5.2,h:9,back:1}};X.spawn=()=>({x:0,z:-.9,ry:0});X.begin=async()=>{const p=X.player;Q.ui.controls({noCam:1});p.own=true;p.lock=1;Q.view.set('room');Q.view.cut=true;if(!s.said['puzzle-0'])await Q.say('puzzle-0');if(X.alive)M.ask()};return}
  // her own plane
  const A=await sarahPlane(X);A.position.set(0,1.0,-6.5);A.rotation.y=PI;A.userData.spin=.12;const wh=X.vox({u:.16,h:.1,seed:3});for(const x of[-5,5])wh.box(x-1,0,-1,2,4,3,'_#2a2433');wh.box(-1,0,-14,2,5,3,'_#2a2433');const wm=X.put(wh);A.add(wm);wm.position.y=-1;X.solid(-3,3,-7.1,-5.6,9);X.solid(-.8,.8,-8.6,-4.2,9);
  X.views=['behind','eyes','above'];X.limit=p=>{p.x=Math.max(-4,Math.min(4,p.x));p.z=Math.max(-9,Math.min(5,p.z))};X.spawn=()=>({x:0,z:3.6,ry:PI});X.putWands([[0,1.6],[0,.4],[-1.4,-.6],[1.4,-.6]].map(([x,z],i)=>({id:'field'+i,x,y:.78,z})));const mk=X.mark(-1.5,-3.6);let off=false;
  X.begin=()=>{Q.view.set('behind');Q.view.snap(PI);Q.ui.controls({joy:1,jump:1});Q.powers.show(['speed']);Q.ui.goal('Get into the plane')};
  X.on(async()=>{const p=X.player;if(!p||!X.live||off||p.lock||Math.hypot(p.pos.x,p.pos.z+5.6)>2.9)return;off=true;p.lock++;p.own=true;p.v=[0,0];mk.visible=false;Q.ui.goal(null);Q.powers.clear();Q.ui.controls({noCam:1});Q.A.fx('jump');
    await Q.fade(()=>{X.scene.remove(p.c.g);A.add(p.c.g);p.c.at(0,.34,-.12,0,1.15).is('fly',{y:-.1});p.c.look=[0,0];p.c.wind=.5;X.shot={p:[2.6,1.9,-1.2],t:[0,1.5,-6.6],fov:46};Q.view.cut=true});if(!X.alive)return;A.userData.spin=1;Q.A.fx('drop');let t=0;X.on(dt=>{t+=dt;if(t<.8)return;const k=t-.8;A.position.z-=k*3.4*dt;A.position.y+=Math.max(0,k-.8)*2.2*dt;A.rotation.x=-Math.min(.26,Math.max(0,k-.7)*.3);X.shot.t=[0,A.position.y+.5,A.position.z]});await Q.wait(3.9);if(X.alive)Q.go('chase')})}};
