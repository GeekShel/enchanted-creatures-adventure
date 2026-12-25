// The café: Sarah is the waiter. See the order, take that dish from the right chef, serve that customer.
// cp 1: everyone has been served, and the Princess's sweet is waiting with Sam.
import * as THREE from 'three';
import {clouds,burst,label,mesh,glint,mix,dish,bin,dishPics,orderBubble} from '../props.js';
import {G0 as G,PI} from '../world.js';
import {DAY,room,garden,lampLight,candy,menuTex} from '../kit.js';
import {timed} from '../minigame.js';
import {visit} from '../visit.js';
const N=['jeffrey','tom','larry','rylan','sam'],DX=[-3.4,-1.7,0,1.7,3.4],SPOTS=[[-1.72,1.15],[-.57,1.15],[.57,1.15],[1.72,1.15]];
const LOOK=[['#ffffff','#5a3a22','#ff7a5a','#3f73c2'],['#f0c6a2','#241a18','#4cb944','#7a4d2b'],['#c98f66','#1c1412','#ffd23a','#8a3fd1'],['#ffffff','#e8a93a','#5fc8ff','#e0407a'],['#e3b48e','#3a2418','#b67bff','#2f8f8a'],['#a87250','#15100e','#ff8fc8','#35407a'],['#f6d3b4','#8a3a1c','#8fdc66','#c23b4e'],['#d9a57c','#2a1c16','#ff9a2e','#2a8d88']];
export default {name:'The café',music:'cafe',noKeep:true,views:['room','behind','eyes','above'],sunAt:[0,-.8],light:{...DAY,sun:{dir:[-.55,.9,.75],col:'#ffe8c4',int:2.5},hemi:['#fff0dc','#c99a72',.85],env:.6,area:8,centre:[0,.6,-.8],bloom:.26,warm:.3},
async build(X){const Q=X.G,s=Q.s,L=Q.level.cafe,v=room(X,{w:24,d:15,h:12,floor:(x,y,z)=>((x>>1)+(z>>1))&1?'_#ffffff':'_#8fd6cf',wall:(x,y,z)=>y<4?((x+40)%2?'#2f9a94':'#2a8d88'):mix(['#fff0d2','#ffe9c4'],4)(x,y,z),trim:'#ffffff',base:'#c9b08a'});X.pace=L.pace;
  v.box(-12,-1,1,24,1,7,(x,y,z)=>((x>>1)+(z>>1))&1?'_#ffffff':'_#8fd6cf');v.box(-13,-1,1,1,1,7,'#ffffff').box(12,-1,1,1,1,7,'#ffffff').box(-13,-1,8,26,1,1,'#ffffff');v.box(-15,-3,2,30,2,9,'#c9b08a');
  v.box(-10,0,-8,20,3,2,(x,y,z)=>y===0?'#ffffff':(x+40)%4<2?'#ff8a6a':'#ff9c7c');v.box(-11,3,-8,22,1,3,'_wood!#c98a52');v.box(-11,0,-13,22,1,5,'_#e9dcc6');
  v.box(-11,0,-15,22,4,2,'#ffffff');v.box(-11,4,-15,22,1,2,'_#c9d2e4');for(const x of[-8,-2,4])v.box(x,1,-13,4,2,1,'_#3a4256');
  v.box(-11,8,-15,5,1,2,'wood!#a8693a');for(let i=0;i<5;i++)v.box(-11+i,9,-15,1,1+(i%2),1,['#ffd23a','#ff8a6a','#8fd6cf','#ffffff','#b67bff'][i]);X.put(v);garden(X,{z:12,y:-.40});
  const board=new THREE.Mesh(new THREE.PlaneGeometry(1.85,.86),new THREE.MeshStandardMaterial({map:menuTex(),roughness:.9}));board.position.set(3.55,2.25,-5.5);X.add(board);lampLight(X,[0,2.4,-2.0],'#ffe6c4',3.5,8);
  // five chefs, each with one dish on the counter
  const chefs=X.chefs=[],dishes=[];for(let i=0;i<5;i++){const c=await X.char('chef',N[i]);c.at(DX[i],.34,-3.95,-DX[i]*.05,1).is('cook');c.rest='cook';c.clock=i*1.3;chefs.push(c);const l=label(N[i][0].toUpperCase()+N[i].slice(1),{h:.36,depth:true});l.position.set(DX[i],.50,-1.95);X.add(l);const d=dish(i);d.position.set(DX[i],1.0,-2.42);d.scale.setScalar(1.25);X.add(d);dishes.push(d)}
  const pics=await dishPics(X);X.leave=()=>pics.forEach(t=>t.renderTarget?.dispose());
  const tb=SPOTS.map(([x,z])=>{const t=X.vox({u:.13,h:.09,seed:7,bevel:.01,max:3});t.cyl(0,5,0,2.7,1,'_wood!#c98a52');t.box(-1,0,-1,2,5,2,'_wood!#a8693a');X.put(t).position.set(x,G,z+.56);return X.solid(x-.44,x+.44,z-.30,z+1.0)});X.tables=tb;
  // customers: two shapes, many looks
  const pool=X.guests=[];for(let i=0;i<6;i++){const g=await X.char(i%2?'ggirl':'gboy','guest'+i);g.g.visible=false;g.st='off';g.girl=i%2;const b=orderBubble(pics);b.g.visible=false;X.add(b.g);g.bub=b;g.plate=null;pool.push(g)}
  const seat=[null,null,null,null],wait=[0,0,0,0];let come=0,lk=0,lastD=-1;X.hold=-1;
  const order=()=>{let d;do d=Math.random()*5|0;while(d===lastD||seat.filter(g=>g&&g.want===d).length>1);return lastD=d},gone=g=>{if(g.plate){bin(g.plate);g.plate=null}};
  const enter=k=>{const g=pool.find(g=>g.st==='off');if(!g)return;const c=LOOK[lk++%LOOK.length];g.tint({skin:c[0],hair:c[1],a:c[2],b:c[3]});g.st='in';g.k=k;g.want=order();g.g.visible=true;const q=k<2?-1:1;g.at(q*6.3,G,SPOTS[k][1]-.55,-q*PI/2,.98);g.is('run',{rate:9});g.bub.set(g.want);seat[k]=g;come++};
  const carry=X.carry=i=>{const c=X.hero;if(X.tray){bin(X.tray);X.tray=null}X.hold=i;if(!c)return;c.carry=i>=0;if(i>=0){const d=dish(i);d.position.set(0,.60,.36);d.scale.setScalar(.95);c.g.add(d);X.tray=d}};
  X.on((dt,t)=>{for(const g of pool){const p=g.g.position;if(g.st==='in'){const q=SPOTS[g.k],d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<.08){g.st='wait';g.is('idle');g.wt=0}else{const a=Math.atan2(q[0]-p.x,q[1]-p.z);p.x+=Math.sin(a)*dt*2.9;p.z+=Math.cos(a)*dt*2.9;g.g.rotation.y=a}}
      else if(g.st==='wait'){g.wt+=dt;let d=-g.g.rotation.y;d-=Math.round(d/6.2832)*6.2832;g.g.rotation.y+=d*Math.min(1,dt*8)}
      else if(g.st==='happy'){g.wt+=dt;if(g.wt>1.15){g.st='out';g.is('run',{rate:9});gone(g);if(seat[g.k]===g){seat[g.k]=null;wait[g.k]=.25}}}
      else if(g.st==='out'){const sd=g.k<2?-1:1;g.g.rotation.y=sd*PI/2;p.x+=sd*dt*3.4;p.z+=(SPOTS[g.k][1]-.6-p.z)*Math.min(1,dt*4);if(Math.abs(p.x)>6.3){g.st='off';g.g.visible=false}}
      const b=g.bub.g;b.visible=g.st==='wait';if(b.visible){const k=Math.min(1,g.wt*5);b.position.set(p.x,(X.E.tall?1.95:1.80)+Math.sin(t*2+g.k)*.03,p.z);b.scale.setScalar((.2+.66*k)*(near?.g===g?1.12:1)*(X.E.tall?1.35:1));if(g.shake>0){g.shake-=dt;b.position.x+=Math.sin(g.shake*42)*.06}}}
    if(M.on)for(let k=0;k<4;k++)if(!seat[k]&&come<L.guests){wait[k]-=dt;if(wait[k]<=0)enter(k)}
    look();dishes.forEach((d,i)=>{const n=near?.kind==='take'&&near.i===i;d.position.y+=((n?1.16:1.0)-d.position.y)*Math.min(1,dt*12);d.rotation.y=n?Math.sin(t*3)*.4:0});
    if(M.on){const b=act,n=near?.kind==='take'?'Take':near?.kind==='serve'?'Serve':X.hold>=0?'Serve':'Take';if(b.textContent!==n)b.textContent=n;b.classList.toggle('dim',!near)}});
  const act=document.querySelector('#act');let near=null;
  // what Sarah can do where she stands: take a dish at the counter, or serve the customer beside her
  const look=()=>{near=null;const p=X.player?.pos;if(!p||!M.on)return;if(p.z<-1.0){let bd=.85;DX.forEach((x,i)=>{const d=Math.abs(x-p.x);if(d<bd){bd=d;near={kind:'take',i}}});if(near&&near.i===X.hold)near=null}else if(X.hold>=0){let bd=1.15;for(const g of pool){if(g.st!=='wait')continue;const d=Math.hypot(g.g.position.x-p.x,g.g.position.z+.25-p.z);if(d<bd){bd=d;near={kind:'serve',g}}}}};X.near=()=>near;
  const M=timed(X,{name:'Be the waiter',how:`See the order. Take that dish from the right chef. Serve ${L.guests} customers!`,time:L.time,total:L.guests,place:['cafe','the café'],
    start(){for(const g of pool){g.st='off';g.g.visible=g.bub.g.visible=false;gone(g)}seat.fill(null);carry(-1);come=0;for(let k=0;k<4;k++)wait[k]=.1+k*.7;const p=X.player;p.lock=0;p.at(0,0,-.35,PI);Q.ui.controls({joy:1,act:1});Q.powers.show(['speed'])},
    stop(){carry(-1);for(const g of pool)if(g.st!=='off'){g.st='out';g.is('run',{rate:9});gone(g)}seat.fill(null);X.player.lock=1;Q.powers.clear();Q.ui.controls({joy:0})},goal(n){Q.ui.goal(`Served ${n} / ${L.guests}`)},win(){won()}});
  X.act=()=>{if(!M.on||!near){Q.A.fx('tap',.3);return}const n=near;if(n.kind==='take'){carry(n.i);Q.A.fx('cook');chefs[n.i].is('wave');Q.wait(.9).then(()=>X.alive&&chefs[n.i].state==='wave'&&chefs[n.i].is('cook'));return}
    const g=n.g;if(g.want!==X.hold){g.shake=.6;g.is('hips');Q.wait(.9).then(()=>g.st==='wait'&&g.is('idle'));Q.A.fx('tap');said(g,2);return}
    const d=dish(X.hold),q=SPOTS[g.k];d.position.set(q[0],G+.55,q[1]+.56);X.add(d);g.plate=d;carry(-1);g.st='happy';g.wt=0;g.is('cheer');burst(X,[q[0],1.3,q[1]],{n:36,speed:1.9,cols:['#ff8fc8','#ffd23a','#ffffff'],grav:1});Q.A.fx('found');if(M.n+1<L.guests)said(g,0);M.add()};
  const said=(g,k)=>{for(const q of pool)q.who='guest'+pool.indexOf(q);g.who='guest';Q.say('guest-'+(k+g.girl),{force:true})};
  // the sweet
  const cn=candy();cn.position.set(DX[4],1.45,-2.35);cn.visible=false;X.add(cn);const gl=glint(X,[DX[4],1.45,-2.35],{col:'#ffb0dc',s:1.1});gl.visible=false;X.on((d,t)=>{cn.rotation.y=t*1.5;gl.position.copy(cn.position)});
  X.limit=p=>{p.x=Math.max(-4.3,Math.min(4.3,p.x));p.z=Math.max(-1.55,Math.min(2.75,p.z))};X.camBox=[-4.5,4.5,-1.9,7.4];X.see=false;X.room={p:[0,4.75,7.2],t:[0,.62,-1.15],fov:42,tall:{p:[0,8.6,7.6],t:[0,.2,-.7],w:8.1,sway:.04}};X.spawn=()=>({x:0,z:-.35,ry:s.visit?PI:0});
  let ex=null,going=false,busy=false;const won=async()=>{s.cp=1;Q.save.keep();chefs.forEach(c=>c.is('cheer'));X.hero.is('cheer');await Q.wait(1.8);if(!X.alive)return;chefs.forEach(c=>c.is('cook'));await Q.say('cafe-7',{force:true});if(X.alive)sweet(true)};
  const sweet=async talk=>{const p=X.player;p.lock=1;cn.visible=gl.visible=true;if(talk||!s.said['cafe-8'])await Q.say('cafe-8');if(!X.alive)return;p.lock=0;p.c.is('idle');Q.ui.controls({joy:1,jump:1});Q.powers.show(['speed']);Q.ui.goal('Take the sweet from Sam')},out=()=>{ex=X.mark(3.45,2.1);Q.ui.goal('Go out to the garden')};
  X.begin=async()=>{Q.ui.goal(null);if(s.visit===3){return visit(X,{at:[DX[0],-2.2],r:1.5,goal:'Say thank you to the chefs',lines:['thanks','ending-3'],next:'ending',stage:{x:-1.6,z:-1.3,ry:-.5,bird:[.0,-1.0],shot:{p:[-1.0,2.0,3.4],t:[-1.45,1.25,-2.6],fov:44}}})}
    if(s.cp){if(s.clues.sweet){Q.powers.show(['speed']);return out()}return sweet(false)}X.player.lock=1;X.player.c.g.rotation.y=PI;if(Q.skipTo==='game')Q.skipTo=null;else if(!s.said['cafe-6'])for(const k of[0,1,2,3,4,5,6]){await Q.say('cafe-'+k);if(!X.alive)return}M.ask()};
  X.on(async()=>{const p=X.player;if(!p||!X.live||p.lock||busy||s.visit||!s.cp)return;
    if(!s.clues.sweet&&cn.visible&&Math.hypot(p.pos.x-DX[4],p.pos.z+1.5)<.95){busy=true;s.clues.sweet=1;Q.save.keep();p.lock++;Q.A.fx('found');p.c.g.rotation.y=-.3;cn.position.set(p.pos.x,1.8,p.pos.z);Q.ui.goal(null);await Q.say('cafe-9');if(!X.alive)return;cn.visible=gl.visible=false;p.lock--;busy=false;out()}
    else if(ex&&!going&&Math.hypot(p.pos.x-3.45,p.pos.z-2.1)<.6){going=true;Q.go('palace')}})
  clouds(X,5,{r:70,y:16})}};
