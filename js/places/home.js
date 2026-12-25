// Sarah's home: Sunset is gone. Two clues to find, then out of the door.
import * as THREE from 'three';
import {load} from '../chars.js';
import {tree,bush,flower,clouds,hills,wands,specks,beams,mesh,cloth,glint,burst,mix,GRASS,PATH,BARK} from '../props.js';
import {G0 as G,PI} from '../world.js';
import {DAY,PINKS,ground,scatter,room,castle,noteTex} from '../kit.js';
export default {name:'Home',sunAt:[0,-1.6],music:'home',views:['room','behind','eyes','above'],light:{...DAY,sun:{dir:[.75,.85,.55],col:'#ffe9c4',int:3.0},hemi:['#dff0ff','#d9a878',.8],area:7.5,centre:[0,1,-1.6],bloom:.2},
async build(X){const g=ground(X,{x:-26,z:-24,w:52,d:66,c:(x,y,z)=>x>=-13&&x<13&&z>=-17&&z<2?undefined:mix(GRASS,4)(x,y,z)});tree(g,-17,0,-8);tree(g,17,0,-9);tree(g,-20,0,3,1);tree(g,20,0,4);bush(g,-13,0,4,2);scatter(g,30,(r)=>{const x=(r()*46-23)|0,z=(r()*10)|0;if(Math.abs(x)>13||z>4)flower(g,x,0,z,PINKS[r()*5|0],1)},4);g.box(-2,-1,2,4,1,34,mix(PATH,2));
  // the front garden, for when Sarah looks out
  for(const[x,z,k]of[[-8,19,0],[9,18,1],[-15,24,1],[16,25,0],[-5,33,0],[6,34,1],[-21,17,0],[22,15,1],[-12,36,0],[13,37,0],[-20,32,1],[21,34,1]])tree(g,x,0,z,k);for(const[x,z]of[[-5,16],[5,15],[-9,28],[10,28],[-4,25],[5,24]])bush(g,x,0,z,2);scatter(g,34,r=>{const x=(r()*46-23)|0,z=(r()*26+12)|0;if(Math.abs(x)>3)flower(g,x,0,z,PINKS[r()*5|0],1)},9);X.put(g);
  const v=room(X,{w:20,d:14,h:11,floor:(x,y,z)=>'_wood!'+(((z+40)>>1)%2?'#d8975a':'#cc8a4e'),wall:(x,y,z)=>y<3?'#fff2dc':((x+z)&3)<2?'#ffd9e6':'#ffe3ee',trim:'#ffffff'});
  v.box(3,4,-15,5,5,1,null);for(let j=0;j<7;j++)for(const x of[2,8])v.set(x,3+j,-14,'#ffffff');v.box(2,3,-14,7,1,1,'#ffffff');v.box(2,9,-14,7,1,1,'#ffffff');   // open window
  v.box(-10,0,-14,6,2,9,'#b57ae6');v.box(-10,2,-13,6,1,8,'_#ffffff');v.box(-10,3,-9,6,1,4,mix(['_#ff8fc8','_#ffb0d8'],2));v.box(-10,2,-14,6,4,1,'#8f55c9');v.box(-9,3,-13,4,1,2,'_#ffffff'); // bed
  v.box(7,0,-9,3,3,5,'wood!#a8693a');v.box(7,3,-9,3,1,5,'_wood!#c98a52');v.box(8,4,-8,1,2,1,'#5fd0ff');v.box(8,4,-6,2,1,1,'#ffd23a');v.box(8,5,-6,1,1,1,'#ff7a7a');   // drawers
  for(let i=0;i<5;i++)v.box(-3+i,7+((i*5)%2),-14,1,1,1,['#ffd23a','#5fd0ff','#ff8fc8','#7be26a','#b67bff'][i]);X.put(v);
  // Sunset's empty nest on a perch
  const n=X.vox({u:.2,h:.14,seed:3,pads:false,bevel:.014});n.box(-1,0,-1,2,7,2,mix(BARK,1));n.cyl(0,7,0,4.4,1,mix(['#c89a5a','#a87a42'],1));n.cyl(0,8,0,5.2,2,mix(['#d8aa66','#b88a4c','#e6c07c'],1));n.cyl(0,8,0,3.4,2,'_#ffe9b8');const nm=X.put(n);nm.position.set(.55,G,-3.9);
  const rug=X.vox({u:.3,h:.08,seed:2,max:3});rug.cyl(0,0,0,7,1,(x,y,z)=>Math.hypot(x+.5,z+.5)>5?'#ff8fc8':Math.hypot(x+.5,z+.5)>3?'#fff':'#b67bff');X.put(rug).position.set(.3,0,-1.7);
  for(let i=0;i<7;i++){const f=mesh(new THREE.SphereGeometry(.1,10,6),i%2?'#ff7a2a':'#ffc629',[-.9+i*.33,.12,-2.9+Math.sin(i*3)*.5],{s:[.38,.10,1.35],r:[0,i*1.3,0]});X.add(f)}

  // things to find: the note, and the bit of pink dress by the window
  const nt=new THREE.Mesh(new THREE.PlaneGeometry(.46,.34),new THREE.MeshStandardMaterial({map:noteTex(),side:THREE.DoubleSide,roughness:.8}));nt.position.set(1.05,.42,-1.55);nt.rotation.set(-.35,-.25,.08);nt.castShadow=true;X.add(nt);const ng=glint(X,[1.05,.42,-1.75],{s:1.15,col:'#8a7640'});X.on((d,t)=>{nt.position.y=.44+Math.sin(t*2)*.03});
  const c=cloth();c.position.set(2.0,1.08,-5.25);c.rotation.z=.3;X.add(c);X.on((d,t)=>{c.rotation.y=Math.sin(t*2.2)*.25});const cg=glint(X,[2.0,1.08,-5.3],{s:.8,col:'#ffb0dc'});
  const mat=X.vox({u:.3,h:.07,seed:9,max:3});mat.box(-4,0,-1,8,1,3,(x,y,z)=>x===-4||x===3||z===-1||z===1?'#4cb944':'#fff6dc');X.put(mat).position.set(0,0,.05);
  specks(X,{n:40,cols:['#fff0c0'],box:[7,2.6,5],at:[0,.2,-2.6],size:.045});beams(X,{n:3,at:[2.2,2.0,-3.6],box:[1.4,0,1.2],len:5,tilt:[.5,.25],a:.14});clouds(X,7,{r:70,y:16,from:-1.2,span:2.4});hills(X,['#6fcf56','#5cbf4c'],{n:9,r:44,from:-1.3,span:2.6,y:-3});hills(X,['#6fcf56','#5cbf4c'],{n:10,r:40,from:1.7,span:2.9,y:-3})
  // ---- play ----
  for(const q of[[-4.4,-1.35,-6,-1.9],[2.6,4.4,-3.9,-1.4]])X.solid(...q);X.round(.55,-3.9,.62);X.limit=p=>{p.x=Math.max(-3.7,Math.min(3.7,p.x));p.z=Math.max(-5.0,Math.min(.75,p.z))};X.camBox=[-3.75,3.75,-5.4,4.2];X.see=false;
  X.room={p:[1.3,2.2,5.1],t:[.35,.98,-1.7],fov:40,tall:{p:[.9,3.9,5.2],t:[.25,.35,-1.7],w:4.6,sway:.6}};X.spawn=()=>({x:-.45,z:-1.15,ry:.28});const Q=X.G,s=Q.s;let ex=null,going=false;
  const both=()=>{if(s.clues.note&&s.clues.cloth&&!ex){ex=X.mark(0,.35);Q.ui.goal('Go out of the door');Q.say('home-5')}else if(!ex)Q.ui.goal('Look for clues',[!!s.clues.note,!!s.clues.cloth])};
  X.begin=async()=>{Q.ui.goal(null);if(s.clues.note){nt.visible=ng.visible=false}if(s.clues.cloth){c.visible=cg.visible=false}if(!s.said['home-1']){await Q.say('home-0');await Q.say('home-1');if(!X.alive)return}both();if(!s.clues.note)Q.ui.teach('stick')};
  X.on(async(dt,t)=>{const p=X.player;if(!p||p.lock||!X.live)return;
    if(!s.clues.note&&Math.hypot(p.pos.x-1.05,p.pos.z+1.55)<.85){s.clues.note=1;Q.save.keep();p.lock++;Q.A.fx('found');p.face(1.05,-1.55);await Q.say('home-2');nt.visible=ng.visible=false;await Q.say('home-3');p.lock--;if(X.alive)both()}
    else if(!s.clues.cloth&&Math.hypot(p.pos.x-2.0,p.pos.z+5.2)<1.15){s.clues.cloth=1;Q.save.keep();p.lock++;Q.A.fx('found');p.face(2.0,-5.6);await Q.say('home-4');c.visible=cg.visible=false;p.lock--;if(X.alive)both()}
    else if(ex&&!going&&p.pos.z>.05&&Math.abs(p.pos.x)<.8){going=true;Q.go('path')}})}};
