// The forest maze, drawn from the plan in mazegen.js: three parts, each a little trickier, with a checkpoint between them.
import * as THREE from 'three';
import {tree,clouds,specks,beams,mesh,P,label,burst,cloth,glint,mix,GREEN,GRASS,PATH,starGeo,heartGeo} from '../props.js';
import {G0 as G,PI} from '../world.js';
import {rand} from '../rand.js';
import {makeMaze,S,U} from '../mazegen.js';
import {DAY,PINKS,butterfly,tex} from '../kit.js';
const NOTES=[523.25,659.25,783.99],TOP=1.5;
export const COLOURS=[['#ff5fa8','heart'],['#ffc928','star'],['#38a8ff','moon'],['#4cc04a','leaf']];
const shape=(g,k,x,y,r)=>{g.beginPath();if(k==='heart'){g.moveTo(x,y+r*.9);g.bezierCurveTo(x-r*1.6,y-r*.1,x-r*.8,y-r*1.25,x,y-r*.35);g.bezierCurveTo(x+r*.8,y-r*1.25,x+r*1.6,y-r*.1,x,y+r*.9)}else if(k==='star'){for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.48:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}else if(k==='moon'){g.arc(x,y,r*.95,.9,5.4);g.quadraticCurveTo(x-r*.25,y,x+r*.60,y+r*.74);g.closePath()}else{g.moveTo(x-r*.9,y+r*.9);g.quadraticCurveTo(x-r,y-r*.9,x+r*.9,y-r*.9);g.quadraticCurveTo(x+r,y+r*.9,x-r*.9,y+r*.9)}g.fill()};
const plateTex=i=>tex(256,256,(g,w)=>{g.fillStyle=COLOURS[i][0];g.fillRect(0,0,w,w);g.fillStyle='#ffffff';shape(g,COLOURS[i][1],128,128,74)});
const signTex=o=>tex(768,320,(g,w,h)=>{g.fillStyle='#fff6dc';g.fillRect(0,0,w,h);g.strokeStyle='#8a5a34';g.lineWidth=20;g.strokeRect(10,10,w-20,h-20);o.forEach((c,i)=>{const x=140+i*244;g.fillStyle=COLOURS[c][0];g.beginPath();g.roundRect(x-88,72,176,176,40);g.fill();g.fillStyle='#fff';shape(g,COLOURS[c][1],x,160,56);if(i<2){g.fillStyle='#8a5a34';g.beginPath();g.moveTo(x+102,136);g.lineTo(x+142,160);g.lineTo(x+102,184);g.fill()}})});
const printTex=()=>tex(128,512,(g,w,h)=>{g.fillStyle='#c23f7f';for(let i=0;i<4;i++){const y=64+i*122,l=i%2,x=l?40:88;if(l){g.beginPath();g.ellipse(x,y-12,17,26,0,0,7);g.fill();g.beginPath();g.ellipse(x,y+30,9,9,0,0,7);g.fill()}else{g.beginPath();g.ellipse(x,y+4,14,28,0,0,7);g.fill();for(let k=0;k<5;k++){g.beginPath();g.arc(x-15+k*7.5,y-34+Math.abs(k-1.5)*2,4.6,0,7);g.fill()}}}});
export default {name:'Forest maze',music:'forest',views:['behind','eyes','above'],light:{...DAY,sun:{dir:[.5,.9,.28],col:'#fff0c8',int:3.4},hemi:['#cfeaff','#6aa848',.72],area:11,bloom:.24,fog:['#d3f3ff',22,72],far:110},
async build(X){const Q=X.G,s=Q.s,D=Q.level.maze,M=X.M=makeMaze(D),W=M.W*S+2,H=M.H*S+2,ox=-W/2,r=rand(12),px=gx=>(gx+ox)*U,pz=gz=>-gz*U;
  // hedges
  const v=X.vox({max:4,jitter:.05,seed:17,floor:0}),top=mix(['leaf!#55c24a','leaf!#67cf52','leaf!#48b545'],3),side=mix(GREEN,2),tops=new Map();
  for(let x=0;x<W;x++)for(let z=0;z<H;z++)if(M.wall(x,z)){const h=6+((Math.sin(x*.7)+Math.sin(z*.9))>1.1?1:0);tops.set(x*1000+z,h);for(let y=0;y<h;y++)v.set(ox+x,y,-z-1,y===h-1?top:side)}
  X.tall=(x,z)=>M.wall(Math.floor(x/U-ox),Math.floor(-z/U))?TOP+.1:0;
  // what she bumps into: the hedges as long straight blocks, so she slides along them
  const run=(n,m,wall,put)=>{for(let j=0;j<=m;j++){let a=-1;for(let i=0;i<=n;i++){const w=i<n&&wall(i,j);if(w&&a<0)a=i;if(!w&&a>=0){put(a,i,j);a=-1}}}};
  run(W,M.H,(i,j)=>M.wall(i,j*S),(a,b,j)=>{if(b-a>2)X.solid(px(a),px(b),pz(j*S+2),pz(j*S))});run(H,M.W,(i,j)=>M.wall(j*S,i),(a,b,j)=>{if(b-a>2)X.solid(px(j*S),px(j*S+2),pz(b),pz(a))});
  for(let a=0;a<=M.W;a++)for(let b=0;b<=M.H;b++)if(M.wall(a*S,b*S))X.solid(px(a*S),px(a*S+2),pz(b*S+2),pz(b*S)); // every hedge corner
  // trees: around the outside, and beside every string
  const T=(gx,gz,k=0)=>{if(M.wall(gx,gz))tree(v,ox+gx+1,5,-gz-1,k)};
  for(let i=0;i<=M.W;i+=1){if(r()<.6)T(i*S,M.H*S,r()<.3?1:0);if(r()<.5&&Math.abs(i-M.parts[0].p.enter-.5)>2)T(i*S,0,1)}for(let i=1;i<M.H;i++){if(r()<.62)T(0,i*S,r()<.3?1:0);if(r()<.62)T(M.W*S,i*S,r()<.3?1:0)}
  for(const q of M.parts)for(const[n,t]of q.traps.entries()){const gx=Math.round(t.x/U-ox-1),gz=Math.round(-t.z/U-1);if(t.alongX){if(n%2||!q.i)T(gx-4,gz);if(n%2===0)T(gx+4,gz)}else if(n%2)T(gx,gz-4);else T(gx,gz+4)}
  for(let i=0;i<190;i++){const x=r()*W|0,z=r()*H|0,h=tops.get(x*1000+z);if(h&&!v.has(ox+x,h,-z-1))v.set(ox+x,h,-z-1,PINKS[r()*5|0])}
  await X.putBig(v,16);
  const g=X.vox({max:6,jitter:.035,seed:5,fewPads:true}),pa=mix(['_#f0d49a','_#e8c888','_#f5ddaa','#f0d49a'],2),gr=mix(GRASS,4);for(let x=-9;x<W+9;x++)for(let z=-12;z<H+14;z++){const on=(x>=0&&x<W&&z>=0&&z<H)||(Math.abs(x-W/2+.5)<3.2&&z<0)||(z>=H&&Math.abs(px(x)-M.mid(M.parts.at(-1).end)[0]+.2)<1.3);if(on&&x>=0&&M.wall(x,z)&&M.wall(x+1,z)&&M.wall(x-1,z)&&M.wall(x,z+1)&&M.wall(x,z-1))continue;g.set(ox+x,-1,-z-1,on?pa:gr)}
  await X.putBig(g,20,false);
  // gates
  const wood=mix(['wood!#a8693a','wood!#965c30'],2),gates=X.gates=M.parts.map((q,i)=>{const e=M.mid(q.end),z=pz((q.r1)*S+1),gv=X.vox({u:.2,h:.14,seed:i+4,max:4});gv.box(-6,0,0,12,13,1,(x,y)=>y===3||y===9?'gold!#ffc53a':wood(x,y,0));for(const x of[-4,-1,2])gv.box(x,13,0,2,1,1,'gold!#ffc53a');const o=X.put(gv);o.position.set(e[0],G,z);o.position.z=z;
      const fr=X.vox({u:.4,h:.24,seed:i+9});for(const x of[-4,3])fr.box(x,0,0,1,9,1,'wood!#6b432b').set(x,9,0,'lamp!#ffe08a');X.put(fr).position.set(e[0],0,z-.2);
      const box=X.solid(e[0]-1.3,e[0]+1.3,z-.25,z+.25,9),lamps=[];if(q.p.puzzle==='star'){const m=mesh(starGeo(),P('#ffd23a',{emissive:'#ff9d00',emissiveIntensity:.5}),[e[0],1.05,z+.27]);m.scale.setScalar(2.6);X.add(m);lamps.push(m)}else{const n=q.p.puzzle==='tune'?Math.max(...q.p.rounds):3;for(let k=0;k<n;k++){const m=mesh(new THREE.SphereGeometry(.13,16,12),P('#6d6480',{roughness:.2}),[e[0]+(k-(n-1)/2)*.42,1.05,z+.27]);X.add(m);lamps.push(m)}}
      const L={box,o,lamps,open:!!s.gates[i],y:0,x:e[0],z};if(L.open){box.on=false;L.y=1}X.on(d=>{L.y+=((L.open?1:0)-L.y)*Math.min(1,d*2.2);o.position.y=G-L.y*2.2;lamps.forEach(m=>{m.position.y=1.05-L.y*2.2;m.visible=L.y<.8});o.visible=L.y<.97});return L});
  // the goal line at the top says it all: after the first checkpoint it also asks for enough wands for the beast
  const NEED=Q.level.beast.need,WAY='Find the way through',MORE=`${WAY}, and get ${NEED} wands`,way=()=>Q.ui.goal(s.cp&&s.wands<NEED?MORE:WAY);X.enough=()=>{if(Q.ui.goalText===MORE)way()};
  const openGate=async i=>{const L=gates[i];if(L.open)return;L.open=true;L.box.on=false;s.gates[i]=1;Q.save.keep();Q.A.fx('win');burst(X,[L.x,1.2,L.z],{n:70,speed:3});stuck=0;const last=i===2;Q.ui.goal(last?'Go through the big gate':'Go through the gate');Q.say(last?'maze-out':'maze-open')};
  {const gv=X.vox({u:.4,h:.24,seed:3});gv.box(-3,0,0,6,4,1,wood);X.put(gv).position.set(0,0,-.6);X.solid(-1.4,1.4,-.7,0)} // the way in closes behind her
  // checkpoints
  const flags=[];for(const q of M.parts.slice(1)){const e=M.mid(q.start),z=pz(q.r0*S+2)-.5;const f=X.vox({u:.2,h:.14,seed:3});for(const sx of[-6,5]){f.box(sx,0,0,1,12,1,'#ffffff');f.box(sx>0?sx-3:sx+1,8,0,3,4,1,(x,y)=>(x+y)%2?'#ff7ac0':'#ffffff')}X.put(f).position.set(e[0],G,z);const l=label('Checkpoint',{h:.34});l.position.set(e[0],2.35,z);X.add(l);X.near(l,18);flags.push({x:e[0],z})}
  // strings
  for(const q of M.parts)for(const t of q.traps)X.string({...t,warn:q.p.warn});
  // clues
  const fe=mesh(new THREE.SphereGeometry(.1,12,8),'#ff7a2a',[0,0,0]);for(const q of M.parts)for(const c of q.clues){const a=M.mid(c.at),b=M.mid(c.to),dx=Math.sign(Math.round(b[0]-a[0])),dz=Math.sign(Math.round(b[1]-a[1])),o=new THREE.Group();o.userData.at=a;
      if(q.p.clue==='feather'){o.position.set(a[0]+dx*1.15,.85,a[1]+dz*1.15);for(const[k,cc]of[[0,'#ff7a2a'],[1,'#ffc629']]){const m=mesh(new THREE.SphereGeometry(.12,12,8),cc,[k*.05,k*.03,k*.02],{s:[.42,1.9-k*.5,.14]});o.add(m)}o.add(mesh(new THREE.CylinderGeometry(.012,.012,.5,6),'#fff3d0',[0,-.08,.02]));X.on((d,t)=>{o.position.y=.9+Math.sin(t*2)*.07;o.rotation.y=Math.sin(t)*.7;o.rotation.z=.35});X.near(glint(X,[o.position.x,.9,o.position.z],{s:.9,col:'#a87830'}))}
      else if(q.p.clue==='cloth'){const m=cloth();o.add(m);o.position.set(a[0]+dx*1.15+dz*.0,1.0,a[1]+dz*1.15);m.scale.setScalar(1.25);X.on((d,t)=>{o.position.y=1+Math.sin(t*2.1)*.06;o.rotation.y=Math.sin(t*1.4)*.5});X.near(glint(X,[o.position.x,1,o.position.z],{s:.9,col:'#a05080'}))}
      else{for(let k=0;k<2;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.75).rotateX(-PI/2),PM());m.position.set(a[0]+dx*(.55+k*1.8),.062,a[1]+dz*(.55+k*1.8));m.rotation.y=Math.atan2(-dx,-dz);m.renderOrder=1;o.add(m)}}
      X.add(o);if(q.p.clue!=='prints')X.near(o);c.kind=q.p.clue}
  // wands: along the way, with a small treasure at the end of some wrong turns
  const wl=[];for(const[n,q]of M.parts.entries()){const u=rand(q.p.seed+5),put=(x,z,y=.78)=>wl.push({id:`m${n}-${wl.length}`,x,z,y});const free=q.path.slice(1,q.first).filter((k,i)=>!q.traps.some(t=>t.from===k)&&k!==q.sign);let left=q.p.wands;
      for(const t of q.traps.filter((_,i)=>i%2===0)){put(t.x,t.z,2.0);left--}
      const dead=q.dead.filter(k=>k!==q.star&&!q.path.includes(k)).sort(()=>u()-.5).slice(0,2);for(const k of dead){const m=M.mid(k);for(let i=0;i<3&&left>0;i++){put(m[0]+Math.sin(i*2.1)*.55,m[1]+Math.cos(i*2.1)*.55);left--}}
      if(q.star){const m=M.path(q.star,q.end);const a=M.mid(m[1]);put(a[0],a[1]);left--}
      for(let i=0;left>0&&i<60;i++){const k=free[Math.floor((i+.5)*free.length/Math.max(1,Math.min(free.length,Math.ceil(left/2+i/2))))%free.length]??free[i%free.length];const m=M.mid(k);if(wl.some(w=>Math.hypot(w.x-m[0],w.z-m[1])<.5)){const f=free[(i*3)%free.length],m2=M.mid(f);if(wl.some(w=>Math.hypot(w.x-m2[0],w.z-m2[1])<.5))continue;put(m2[0],m2[1]);left--;continue}put(m[0],m[1]);left--}}
  X.putWands(wl);
  // ---- puzzle 1: the star button in a dead end ----
  const p1=M.parts[0],sm=M.mid(p1.star),mk=X.mark(sm[0],sm[1]);mk.userData.show=!gates[0].open;X.near(mk,34);const base=mesh(new THREE.CylinderGeometry(.52,.6,.12,28),'#b67bff',[sm[0],.06,sm[1]]);X.add(base);if(gates[0].open)mk.visible=false;
  // ---- puzzle 2: three colours in the order of the sign ----
  const p2=M.parts[1],p3=M.parts[2],mid2=q=>{const a=M.mid(q.end);return[a[0],a[1]+S*U/2]},c2=mid2(p2),sg=M.mid(p2.sign),order=p2.p.order;
  {const i=p2.path.indexOf(p2.sign),a=M.mid(p2.path[i-1]),n=M.mid(p2.path[i+1]),di=[sg[0]-a[0],sg[1]-a[1]],L=Math.hypot(...di),turn=Math.abs((n[0]-sg[0])*di[1]-(n[1]-sg[1])*di[0])>.1;const o=new THREE.Group(),b=mesh(new THREE.BoxGeometry(1.5,.66,.07),new THREE.MeshStandardMaterial({color:'#8a5a34'}),[0,1.12,0]),f=new THREE.Mesh(new THREE.PlaneGeometry(1.44,.60),new THREE.MeshStandardMaterial({map:signTex(order),roughness:.6}));f.position.set(0,1.12,.04);o.add(b,f,mesh(new THREE.CylinderGeometry(.05,.06,1.1,8),'#8a5a34',[-.5,.5,-.02]),mesh(new THREE.CylinderGeometry(.05,.06,1.1,8),'#8a5a34',[.5,.5,-.02]));
    // it faces the way she comes from; on a straight bit it stands at the side
    const u=[di[0]/L,di[1]/L],sd=turn?[0,0]:[-u[1]*.0,u[0]*.0];o.position.set(sg[0]+u[0]*1.02+sd[0],0,sg[1]+u[1]*1.02+sd[1]);if(!turn){o.position.set(sg[0]-u[1]*1.05,0,sg[1]+u[0]*1.05);o.rotation.y=Math.atan2(u[1],-u[0])}else o.rotation.y=Math.atan2(-u[0],-u[1]);X.add(o);X.near(o,30);X.round(o.position.x,o.position.z,.18,1.2)}
  const spots=[[-2.9,1.25],[-2.9,-1.25],[2.9,1.25],[2.9,-1.25]].map(([x,z],i)=>{const o=new THREE.Group(),b=mesh(new THREE.CylinderGeometry(.62,.7,.10,32),'#ffffff',[0,.05,0]),f=new THREE.Mesh(new THREE.CircleGeometry(.54,32).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:plateTex(i),roughness:.4,emissive:'#ffffff',emissiveMap:plateTex(i),emissiveIntensity:.12}));f.position.y=.105;o.add(b,f);o.position.set(c2[0]+x,.02,c2[1]+z);X.add(o);X.near(o,34);return{o,f,i,x:c2[0]+x,z:c2[1]+z,in:false,lit:false}});const STEP='Step on the three colours in order';let step2=0,miss=0;
  const lamp=(L,k,c)=>{const m=L.lamps[k].material;m.color.set(c||'#6d6480');m.emissive.set(c||'#000000');m.emissiveIntensity=.7};for(const L of gates)for(const m of L.lamps)m.material=m.material.clone();
  // ---- puzzle 3: the singing mushrooms ----
  const c3=mid2(p3),MC=['#ff5a6e','#ffb02e','#a06bff'],mush=[-2.3,0,2.3].map((x,i)=>{const o=new THREE.Group(),cap=mesh(new THREE.SphereGeometry(.72,28,14,0,6.2832,0,PI/2),P(MC[i],{emissive:MC[i],emissiveIntensity:0}),[0,.24,0],{s:[1,.62,1]});o.add(mesh(new THREE.CylinderGeometry(.30,.36,.28,18),'#fff3df',[0,.13,0]),cap);for(let k=0;k<6;k++){const a=k*1.05+i;o.add(mesh(new THREE.SphereGeometry(.10,10,8),'#ffffff',[Math.sin(a)*.44,.24+.34,Math.cos(a)*.44],{s:[1,.5,1]}))}const z=i===1?-.5:.35;o.position.set(c3[0]+x,0,c3[1]+z);X.add(o);X.near(o,34);X.round(c3[0]+x,c3[1]+z,.62,.60);return{o,cap,x:c3[0]+x,z:c3[1]+z,t:0,i}});
  X.on(d=>{for(const m of mush){m.t=Math.max(0,m.t-d*2.2);m.cap.material.emissiveIntensity=m.t*1.1;m.o.scale.set(1+m.t*.10,1-m.t*.16,1+m.t*.10)}});const ring=i=>{mush[i].t=1;Q.A.bell(NOTES[i],.75,1.1);burst(X,[mush[i].x,.9,mush[i].z],{n:14,speed:1.8,size:.12,life:.6,cols:[MC[i],'#ffffff']})};
  const TUNE='Repeat the mushroom tune';let round=0,tune=[],got=0,playing=0,quiet=0,inRoom=false,entered=false;const newTune=()=>{const n=p3.p.rounds[round];tune=[];while(tune.length<n){const k=Math.random()*3|0;if(k!==tune.at(-1))tune.push(k)}got=0;gates[2].lamps.forEach((m,k)=>lamp(gates[2],k,null))};
  const sing=async()=>{const me=++playing;quiet=0;got=0;gates[2].lamps.forEach((m,k)=>lamp(gates[2],k,null));await Q.wait(.7);for(const k of tune){if(me!==playing||!X.alive)return;ring(k);await Q.wait(.62)}quiet=0;if(me===playing&&X.alive&&!gates[2].open)Q.ui.goal(TUNE)};
  X.landed=p=>{if(gates[2].open)return;const m=mush.find(m=>Math.hypot(p.pos.x-m.x,p.pos.z-m.z)<.9&&p.pos.y>.4);if(!m||!tune.length||!entered)return;playing++;quiet=0;ring(m.i);if(m.i===tune[got]){if(Q.ui.goalText!==TUNE)Q.ui.goal(TUNE);lamp(gates[2],got,MC[m.i]);got++;if(got===tune.length){round++;if(round>=p3.p.rounds.length){openGate(2)}else{Q.A.fx('found');Q.ui.goal('Well done! Listen to one more tune');newTune();Q.wait(1.3).then(()=>X.alive&&sing())}}}else{Q.A.fx('heartlost',.35);Q.say('maze-wrong',{once:round>0});Q.ui.goal('Not that one. Listen again');Q.wait(1.1).then(()=>X.alive&&!gates[2].open&&sing())}};
  X.tune=()=>tune; // for the tests
  // ---- light and life ----
  const E3=M.mid(p3.end);beams(X,{n:9,at:[0,2.8,-20],box:[24,0,40],len:7,tilt:[.2,.5],a:.10});specks(X,{n:110,cols:['#fff6b0','#d8ff9a'],box:[30,3,68],at:[0,.3,-34],size:.07});clouds(X,10,{r:75,y:26,dy:14});for(let i=0;i<8;i++){const k=M.parts[i%3].path[3+i];const m=M.mid(k);butterfly(X,[m[0],1.3,m[1]],i)}
  // the helper butterfly comes when the way is hard to find
  const guide=new THREE.Group();X.add(guide);{const sc=X.scene;X.scene=guide;butterfly({...X,add:(...a)=>guide.add(...a),on:f=>X.on(f)},[0,0,0],2);X.scene=sc}guide.scale.setScalar(3.2);guide.add(glint({add:o=>guide.add(o),on:f=>X.on(f)},[0,0,0],{s:.8,col:'#c89a30'}));guide.visible=false;
  let stuck=0,best=1e9,goalKey='',think=0,aim=null;const part=()=>{const b=Math.max(0,Math.min(M.H-1,Math.floor((-X.player.pos.z/U-1)/S)));return M.parts.findIndex(q=>b>=q.r0&&b<q.r1)};
  const target=i=>{const q=M.parts[i];if(!gates[i].open){if(q.p.puzzle==='star')return q.star;if(q.p.puzzle==='colours'&&!s.clues.sign)return q.sign;return q.path[q.first]}return M.parts[i+1]?.start??q.end};
  X.on((dt,t)=>{const p=X.player;if(!p||!X.live)return;const i=part(),k=M.square(p.pos.x,p.pos.z);
    // help
    if(!p.lock)stuck+=dt;think-=dt;if(think<0){think=.4;const to=target(i),key=i+'/'+to,way=M.path(k,to);if(key!==goalKey){goalKey=key;best=1e9;stuck=0}if(way){if(way.length<best){best=way.length;stuck=Math.min(stuck,guide.visible?stuck:0)}aim=way;if(way.length<=1)stuck=0}if(M.room.has(k)&&!gates[i].open)stuck=0}
    const show=stuck>(Q.helpAfter||38)&&aim&&aim.length>1;if(show&&!guide.visible){guide.visible=true;guide.position.set(p.pos.x,1.7,p.pos.z);Q.say('maze-fly',{once:true})}if(!show)guide.visible=false;if(guide.visible){const n=M.mid(aim[Math.min(aim.length-1,1)]);tmp.set(n[0],1.75,n[1]).sub(guide.position);const L=tmp.length();if(L>.05)guide.position.addScaledVector(tmp,Math.min(1,dt*Math.min(2.6,1+L*.5)/L*2))}
    // clues, spoken about the first time
    for(const c of M.parts[i].clues)if(!s.said['maze-'+c.kind]&&Math.hypot(M.mid(c.at)[0]-p.pos.x,M.mid(c.at)[1]-p.pos.z)<2.0)Q.say('maze-'+c.kind,{once:true});
    for(const w of M.parts[0].traps.slice(0,1))if(!s.said['maze-1']&&Math.hypot(w.x-p.pos.x,w.z-p.pos.z)<4.2)Q.say('maze-1',{once:true});
    // checkpoints
    if(i>s.cp&&!p.lock&&gates[i-1].open&&-p.pos.z>(M.parts[i].r0*S+2)*U+.45){s.cp=i;Q.save.keep();Q.A.fx('checkpoint');const f=flags[i-1];burst(X,[f.x,1.5,f.z],{n:80,speed:3});Q.say('maze-check',{once:true});way()}
    // puzzle 1
    if(!gates[0].open){if(Math.hypot(p.pos.x-sm[0],p.pos.z-sm[1])<.62&&p.ground){mk.visible=false;mk.userData.show=false;base.position.y=.01;Q.A.fx('found');openGate(0)}else if(i===0&&Math.hypot(p.pos.x-gates[0].x,p.pos.z-gates[0].z)<2.6&&!X.g1){X.g1=1;Q.ui.goal('Find the star button');Q.say('maze-gate1',{once:true})}}
    // puzzle 2
    if(!s.clues.sign&&Math.hypot(p.pos.x-sg[0],p.pos.z-sg[1])<1.7){s.clues.sign=1;Q.save.keep();Q.say('maze-sign',{once:true})}
    if(!gates[1].open&&i===1&&M.room.has(k)){if(!X.g2){X.g2=1;Q.ui.goal(STEP);Q.say('maze-gate2',{once:true})}
      for(const q of spots){const on=Math.hypot(p.pos.x-q.x,p.pos.z-q.z)<.62&&p.pos.y<.12&&p.ground;if(on&&!q.in&&!q.lit){if(q.i===order[step2]){q.lit=true;q.f.material.emissiveIntensity=.75;lamp(gates[1],step2,COLOURS[q.i][0]);step2++;if(miss===1)Q.ui.goal(STEP);Q.A.fx('found');burst(X,[q.x,.4,q.z],{n:24,speed:2,cols:[COLOURS[q.i][0],'#ffffff']});if(step2===3)openGate(1)}else{step2=0;miss++;for(const o of spots){o.lit=false;o.f.material.emissiveIntensity=.12}[0,1,2].forEach(n=>lamp(gates[1],n,miss>1?COLOURS[order[n]][0]:null));Q.A.fx('heartlost',.35);Q.say('maze-wrong',{once:miss>1});Q.ui.goal(miss>1?'The gate shows the order now':'Start again with the first colour')}}q.in=on;q.o.position.y+=((on||q.lit?-.05:.02)-q.o.position.y)*Math.min(1,dt*14)}}
    // puzzle 3
    if(!gates[2].open&&i===2){const now=M.room.has(k);if(now&&!entered){entered=true;newTune();Q.ui.goal(TUNE);Q.say('maze-gate3',{once:true}).then(()=>X.alive&&sing())}quiet+=now?dt:0;if(now&&quiet>9)sing();if(now!==inRoom){inRoom=now;if(now&&entered&&quiet>3)sing()}}
    if(p.pos.z<pz(H)-.5&&!X.left){X.left=true;Q.go('beast')}});
  X.spawn=cp=>{const e=M.mid(M.parts[Math.min(cp,2)].start);return{x:e[0],z:e[1]-(cp?.7:.3),ry:PI}};
  X.begin=()=>{way();if(!s.said['maze-0'])Q.say('maze-0',{once:true})};X.skip=i=>{for(let k=0;k<i;k++)if(!gates[k].open){gates[k].open=true;gates[k].box.on=false;s.gates[k]=1}};X.room3=c3;X.room2=c2;X.on(()=>{const p=X.player?.pos;if(p)X.wide=[c2,c3].some(c=>Math.abs(p.x-c[0])<4&&Math.abs(p.z-c[1])<3)?1.35:1});X.star=sm;X.spots=spots;X.mush=mush;X.order=order}};
const tmp=new THREE.Vector3();let PMat;const PM=()=>PMat??=new THREE.MeshStandardMaterial({map:printTex(),transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4});
