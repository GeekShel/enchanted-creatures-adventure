// The practice path: walk, jump a log, jump a little river, and meet the first string. Nothing here costs a heart.
import * as THREE from 'three';
import {tree,bush,flower,clouds,hills,specks,beams,mesh,P,label,burst,mix,GREEN,GRASS,PATH,BARK} from '../props.js';
import {G0 as G,PI} from '../world.js';
import {rand} from '../rand.js';
import {DAY,PINKS,butterfly} from '../kit.js';
const U=.4,END=-43,mid=z=>Math.sin(z*.17)*1.9,HALF=1.75,RIVER=[-20.4,-19.2],LOGS=[-11.6,-26.2],STRING=-33;
export default {name:'Practice path',music:'forest',views:['behind','eyes','above'],open:'above',light:{...DAY,sun:{dir:[.5,.9,.28],col:'#fff0c8',int:3.3},hemi:['#cfeaff','#7aae58',.75],area:12,bloom:.22,fog:['#cfefff',26,85],far:140},
async build(X){const Q=X.G,s=Q.s,r=rand(31),g=X.vox({max:6,jitter:.035,seed:5,fewPads:true}),wet=z=>{const q=(z+.5)*U;return q>RIVER[0]&&q<RIVER[1]};
  for(let z=-122;z<26;z++)for(let x=-34;x<34;x++){const on=Math.abs((x+.5)*U-mid(z*U))<1.55&&z<9,w=wet(z);if(w){g.set(x,-5,z,'#e8d6a0');continue}g.set(x,-1,z,on?mix(['_#f0d49a','_#e8c888','#f5ddaa'],2)(x,0,z):mix(GRASS,4));if(wet(z-1)||wet(z+1)||z===-122||x===-34||x===33)for(let y=-5;y<-1;y++)g.set(x,y,z,'#b98552')}
  const v=X.vox({max:4,jitter:.05,seed:12,floor:0});
  // the cottage she comes from
  const hx=-8,hz=11;for(let y=0;y<9;y++)for(let x=0;x<16;x++)for(let z=0;z<11;z++)if(x===0||z===0||x===15||z===10){const door=z===0&&x>5&&x<10&&y<8,win=z===0&&(x===2||x===3||x===12||x===13)&&y>2&&y<6;v.set(hx+x,y,hz+z,door?'_wood!#8a5a34':win?'_glass!#bfe6ff':y===0?'#ffffff':mix(['#ffe3ee','#ffd9e6'],3)(x,y,z))}
  for(let i=0;i<7;i++)v.box(hx-1+i,9+i,hz-1,18-i*2,1,13,i%2?'#b67bff':'#a86cf5');v.set(hx+9,4,hz-1,'gold!#ffc53a');
  for(const s of[-1,1])for(let z=8;z>-1;z-=3)v.box(s>0?6:-7,0,z,1,3,1,'#ffffff');
  // trees, bushes and flowers on both sides
  for(let i=0;i<26;i++){const z=-2-i*4.4,sd=i%2?1:-1,x=mid(z*U)/U+sd*(9.5+r()*3);if(!wet(Math.round(z))&&z*U>END+2)tree(v,Math.round(x),0,Math.round(z),r()<.22?1:0);const z2=z-2,x2=mid(z2*U)/U-sd*(15+r()*10);if(!wet(Math.round(z2)))tree(v,Math.round(x2),0,Math.round(z2),r()<.3?1:0)}
  for(let i=0;i<34;i++){const z=Math.round(3-r()*108),sd=r()<.5?1:-1,x=Math.round(mid(z*U)/U+sd*(6.4+r()*1.5));if(wet(z)||wet(z-2)||wet(z+2)||v.has(x,0,z))continue;if(i%3)flower(v,x,0,z,PINKS[r()*5|0],1);else bush(v,x,0,z,1.6)}
  // the hedge of the forest, with an open gate
  const gx=Math.round(mid(END)/U),gz=Math.round(END/U);const side=mix(GREEN,2);for(let x=-34;x<34;x++)for(let z=0;z<3;z++)if(x<gx-3||x>=gx+3){const hh=8+((x*7+z)%3===0?1:0);for(let y=0;y<hh;y++)v.set(x,y,gz-z,side)}
  for(let i=-4;i<5;i++)if(Math.abs(i)>1)tree(v,gx+i*7,6,gz-2,i%2?1:0);
  for(const e of[-5,3])v.box(gx+e,0,gz+1,2,11,2,'wood!#8a5a34');v.box(gx-6,11,gz+1,12,2,2,'wood!#a8693a');v.box(gx-1,13,gz+1,2,2,1,'gold!#ffc53a');
  await X.putBig(g,20);await X.putBig(v,20);
  const sg=label('To the forest maze',{h:.44});sg.position.set((gx)*U,3.75,END+.9);X.add(sg);
  // the logs
  for(const z of LOGS){const x=mid(z),l=X.vox({u:.2,h:.14,seed:z*-1|0,max:4});l.box(-12,0,-1,24,3,3,mix(BARK,2));l.box(-13,0,-1,1,3,3,'_#e8c08a');l.box(12,0,-1,1,3,3,'_#e8c08a');X.put(l).position.set(x,G,z);X.solid(x-2.6,x+2.6,z-.2,z+.4,.42)}
  // the little river
  const wm=new THREE.MeshPhysicalMaterial({color:'#4fc0f5',roughness:.12,clearcoat:1,transparent:true,opacity:.88}),wp=new THREE.PlaneGeometry(28,1.24,70,4).rotateX(-PI/2),wo=mesh(wp,wm,[0,-.52,(RIVER[0]+RIVER[1])/2],{shadow:false});X.add(wo);const pa=wp.attributes.position;X.on((d,t)=>{for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i);pa.setY(i,Math.sin(x*2.2+t*2.4)*.04+Math.sin(z*5+t*3)*.02)}pa.needsUpdate=true;wp.computeVertexNormals()});
  X.floor=(x,z)=>z>RIVER[0]&&z<RIVER[1]?-3:0;X.limit=p=>{const h=p.z<END+1.4?.85:HALF,c=mid(Math.max(END,p.z));p.x=Math.max(c-h,Math.min(c+h,p.x));p.z=Math.min(1.7,p.z);if(p.y<-.12)p.z=Math.max(RIVER[0]+.2,Math.min(RIVER[1]-.2,p.z))};
  // wands
  const w=[];const add=(z,y=.78,dx=0)=>w.push({id:'p'+w.length,x:mid(z)+dx,y,z});for(const z of[-5,-6.2,-7.4])add(z);add(LOGS[0]+.1,2.1);for(const z of[-15,-16.2])add(z,.78,.5);add(-19.8,2.05);for(const z of[-23,-24])add(z,.78,-.5);add(LOGS[1]+.1,2.1);for(const z of[-37,-38.2,-39.4])add(z);X.putWands(w);
  specks(X,{n:70,cols:['#fff6b0','#ffd6ee'],box:[14,3,46],at:[0,.3,-20],size:.08});clouds(X,10,{r:80,y:22,dy:14});hills(X,['#6fcf56','#5cbf4c','#86dc62'],{n:12,r:56,h:6,y:-3});for(let i=0;i<5;i++)butterfly(X,[mid(-6-i*7)+1,1.2,-6-i*7],i);
  X.string({x:mid(STRING),z:STRING,alongX:true,kind:'one',warn:1.0,half:1.85,soft:()=>{burst(X,[X.player.pos.x,.8,X.player.pos.z],{n:20,cols:['#ffffff','#ffd23a'],size:.12});Q.A.fx('heartlost',.5);Q.ui.goal('In the maze, that costs a heart');Q.wait(4).then(()=>X.alive&&!going&&Q.ui.goal('Follow the path'))}});
  X.near(X.mark(gx*U,END-.4),40);
  X.camTall=[-99,99,-99,3.4];X.spawn=()=>({x:0,z:.9,ry:PI});let last=.9,going=false,fallen=0;const once={};const at=(z,k,f)=>{if(X.player.pos.z<z&&!once[k]){once[k]=1;f()}};
  X.begin=()=>{Q.ui.goal('Follow the path');Q.say('path-go',{once:true});if(!s.said['path-jump'])Q.ui.teach('stick')};
  X.on(()=>{const p=X.player;if(!p||!X.live)return;
    at(-3.2,'w',()=>Q.say('path-wands',{once:true}));at(-8.4,'l',()=>{Q.say('path-log',{once:true});Q.ui.teach('jump');s.said['path-jump']=1});at(-15.4,'r',()=>{Q.say('path-brook',{once:true});Q.ui.teach('both')});at(-28.6,'s',()=>Q.say('path-string',{once:true}));at(-39.6,'g',()=>Q.say('path-gate',{once:true}));
    if(p.pos.y<-.5&&!fallen){fallen=1;Q.A.fx('ice',.35);burst(X,[p.pos.x,-.3,p.pos.z],{n:50,cols:['#bfeaff','#ffffff','#7fd8ff'],speed:3,up:2.4,grav:7,add:false,size:.16});p.lock++;Q.say(s.said['path-splash']?'':'path-splash',{once:true});Q.fade(()=>{p.at(mid(-17.6),0,-17.6,PI);Q.view.snap(PI)}).then(()=>{p.lock--;fallen=0})}
    if(p.pos.z<END+.25&&!going){going=true;Q.go('maze',{cp:0})}})}};
