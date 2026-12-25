// One place in the game: its scene, things to bump into, magic wands, string traps, gates and glowing marks.
import * as THREE from 'three';
import {Vox} from './bricks.js';
import {Char} from './chars.js';
import {starGeo,mesh,P,glint,label,burst} from './props.js';
export const G0=.04,PI=Math.PI;
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),EU=new THREE.Euler(),V3=new THREE.Vector3(),S3=new THREE.Vector3();
export class World{
  constructor(G){this.G=G;this.E=G.E;this.ups=new Set();this.chars=[];this.boxes=[];this.far=[];this.wands=[];this.traps=[];this.alive=true;this.see=true}
  on(f){this.ups.add(f);return()=>this.ups.delete(f)} add(...o){this.scene.add(...o);return o[0]} vox(o){return new Vox(o)} cue(n,v){if(this.ready)this.G.A.fx(n,v)}
  put(v){const m=v.build(this.mats);if(v._mini)m.add(v._mini.build(this.mats));this.scene.add(m);return m}
  async putBig(v,chunk,shadow=true){const o={chunk,shadow},t=()=>this.G.ui.tick();const m=await v.buildSlow(this.mats,o,t);if(v._mini)m.add(await v._mini.buildSlow(this.mats,{chunk:chunk*2,shadow:false},t));m.traverse(q=>{if(q.isMesh)q.geometry.computeBoundingSphere()});this.scene.add(m);return m}
  async char(n,as){const c=await Char.make(this.E,n);c.first=true;c.who=as||n;this.chars.push(c);this.scene.add(c.g);return c}
  who(w){return this.chars.find(c=>c.who===w)}
  solid(x0,x1,z0,z1,top=9,base){const b={x0,x1,z0,z1,top,base,on:true};this.boxes.push(b);return b} round(x,z,r,top=9){const b={x,z,r,top,on:true};this.boxes.push(b);return b}
  // things far from the hero are not drawn
  near(o,r=26){this.far.push([o,r]);return o}
  step(dt,t){for(const f of[...this.ups])f(dt,t);const p=this.player?.pos;if(p&&!(this.fc=(this.fc||0)+1&7))for(const[o,r]of this.far){o.getWorldPosition(V3);o.visible=(o.userData.show??true)&&(V3.x-p.x)**2+(V3.z-p.z)**2<r*r}}
  // ---- magic wands: drawn together, so there can be many ----
  putWands(list){const G=this.G,L=this.wands=list.filter(w=>!G.s.got[w.id]),C=['#ffd23a','#ff7fc0','#7fd8ff'],glow=['#ff9d00','#ff2f90','#1fa0ff'],n=Math.max(1,L.length);this.wandTotal=list.length;
    const st=new THREE.InstancedMesh(new THREE.CylinderGeometry(.021,.027,.40,8).translate(0,-.30,0),P('#ffffff'),n),sg=C.map((c,i)=>new THREE.InstancedMesh(starGeo().clone().scale(1.15,1.15,1.15),P(c,{emissive:glow[i],emissiveIntensity:.75}),n));for(const m of[st,...sg]){m.castShadow=true;m.frustumCulled=false;this.add(m)}
    const hide=(m,i)=>{M4.makeScale(0,0,0);m.setMatrixAt(i,M4);m.instanceMatrix.needsUpdate=true};L.forEach((w,i)=>{w.k=i%3;for(const m of[st,...sg])hide(m,i)});
    this.on((dt,t)=>{const p=this.player?.pos;if(!p)return;L.forEach((w,i)=>{if(w.gone)return;const dx=w.x-p.x,dz=w.z-p.z,d=dx*dx+dz*dz;if(d>900){if(w.drawn){hide(st,i);hide(sg[w.k],i);w.drawn=false}return}
        if(d<.36&&w.y-.55<p.y+1.25&&w.y+.2>p.y){w.gone=true;hide(st,i);hide(sg[w.k],i);G.wand(w.id);burst(this,[w.x,w.y,w.z],{n:16,speed:1.6,size:.11,life:.5});return}
        w.drawn=true;V3.set(w.x,w.y+Math.sin(t*2.2+i)*.06,w.z);Q.setFromEuler(EU.set(0,t*1.6+i,.25));S3.setScalar(1.05);M4.compose(V3,Q,S3);st.setMatrixAt(i,M4);sg[w.k].setMatrixAt(i,M4)});st.instanceMatrix.needsUpdate=true;for(const m of sg)m.instanceMatrix.needsUpdate=true})}
  // ---- a string on the ground. Step on it and arrows fly out of the trees ----
  string(o){ // {x,z,alongX,kind,warn,soft}
    const T={...o,state:'set',t:0,off:o.kind==='two'?[-.42,.42]:[0],move:0},G=this.G,g=new THREE.Group(),lines=[];g.position.set(o.x,0,o.z);if(!o.alongX)g.rotation.y=PI/2;const w=o.half||1.14;
    for(const f of T.off){const q=new THREE.Group();q.position.z=f;const s=mesh(new THREE.CylinderGeometry(.024,.024,w*2,6),'#fff3d0',[0,.15,0],{r:[0,0,PI/2]});s.material=strMat();q.add(s);for(let i=0;i<5;i++)q.add(mesh(new THREE.SphereGeometry(.058,10,8),goldMat(),[-w*.8+i*w*.4,.13,0]));for(const e of[-1,1]){q.add(mesh(new THREE.CylinderGeometry(.045,.06,.42,8),woodMat(),[e*w,.21,0]),mesh(new THREE.SphereGeometry(.07,12,8),redMat(),[e*w,.45,0]))}g.add(q);lines.push(q)}
    this.add(g);this.near(g,30);this.traps.push(T);T.g=g;const wn=label('!',{h:.62,bg:'#ff3b62',ink:'#fff',line:'#fff',depth:false});wn.visible=false;this.add(wn);
    this.on((dt,t)=>{const p=this.player;if(!p)return;if(o.kind==='move'){T.move=Math.sin(t*1.15+o.x)*.62;lines[0].position.z=T.move}
      const ax=p.pos.x-o.x,az=p.pos.z-o.z,along=o.alongX?az:-ax,across=o.alongX?ax:az; // along: down the passage, across: over the string
      T.t+=dt;if(T.state==='set'){if(p.ground&&p.pos.y<.1&&!p.lock&&!p.safe&&Math.abs(across)<w+.2)for(let i=0;i<T.off.length;i++)if(Math.abs(along-T.off[i]-T.move)<.17){T.state='warn';T.t=0;T.line=lines[i];G.A.bell(196,.6,.5);G.ui.big('Jump!',o.warn);G.sprung=(G.sprung||0)+1;break}}
      else if(T.state==='warn'){T.line.position.y=Math.sin(T.t*60)*.03;wn.visible=true;wn.position.set(p.pos.x,p.pos.y+2.0,p.pos.z);if(T.t>o.warn){T.line.position.y=0;wn.visible=false;T.state='fly';T.t=0;T.at=[p.pos.x,p.pos.z];this.volley(p.pos.x,p.pos.z,o.alongX);this.cue('arrow',1)}}
      else if(T.state==='fly'){if(!T.done&&T.t>.10&&T.t<.22&&!p.lock){const near=Math.hypot(p.pos.x-T.at[0],p.pos.z-T.at[1])<1.3;if(near&&p.pos.y<.42){T.done=true;T.hit=true;o.soft?o.soft():G.hurt('arrow')}}if(T.t>.24&&!T.done){T.done=true;burst(this,[p.pos.x,p.pos.y+.9,p.pos.z],{n:30,speed:2.2,size:.13});G.A.bell(880,.35,.6)}if(T.t>1.4&&Math.hypot(ax,az)>.7){T.state='set';T.done=false;T.hit=false}}});return T}
  volley(x,z,alongX){if(!this.arrows){this.arrows=[];for(let i=0;i<6;i++){const a=arrow(i);a.visible=false;this.add(a);this.arrows.push(a)}this.on(dt=>{for(const a of this.arrows)if(a.visible){a.userData.t+=dt;const q=a.userData.t/.32,u=a.userData;if(q<1){a.position.lerpVectors(u.a,u.b,q);a.position.y+=Math.sin(q*PI)*.25}else if(u.t>1.3)a.visible=false}})}
    this.arrows.forEach((a,i)=>{const s=i%2?1:-1,o=(i-2.5)*.22,h=.30+(i%3)*.14,u=a.userData;u.t=-(i*.012);u.a=alongX?new THREE.Vector3(x+s*3.2,3.0,z+o):new THREE.Vector3(x+o,3.0,z+s*3.2);u.b=alongX?new THREE.Vector3(x-s*1.0,h*.35,z+o):new THREE.Vector3(x+o,h*.35,z-s*1.0);a.position.copy(u.a);a.lookAt(u.b);a.visible=true})}
  // a soft shining spot that shows where to go next
  mark(x,z,col='#ffe27a'){const g=new THREE.Group(),m=mesh(starGeo(),P(col,{emissive:col,emissiveIntensity:.6}),[0,1.55,0]);m.scale.setScalar(1.7);const r=new THREE.Mesh(new THREE.RingGeometry(.36,.46,28).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85,depthWrite:false}));r.position.y=.10;const b=new THREE.Mesh(new THREE.CylinderGeometry(.36,.44,2.6,24,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(col)}},vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float h;void main(){gl_FragColor=vec4(c*.42*pow(max(0.,1.-h),1.6),1.);}'}));b.position.y=1.35;g.add(m,r,b);g.position.set(x,0,z);this.add(g);this.on((d,t)=>{m.position.y=1.55+Math.sin(t*2.6)*.10;m.rotation.y=t*2;const k=1+Math.sin(t*3)*.08;r.scale.set(k,1,k)});return g}
}
let SM,GM,WM,RM;const strMat=()=>SM??=P('#fff3d0',{emissive:'#ffe9a0',emissiveIntensity:.35}),goldMat=()=>GM??=P('#ffc53a',{metalness:.6}),woodMat=()=>WM??=P('#8a5a34'),redMat=()=>RM??=P('#ff5a5a');
function arrow(i){const a=new THREE.Group(),q=new THREE.Group();q.add(mesh(new THREE.CylinderGeometry(.018,.018,.62,8),woodMat(),[0,0,0],{r:[PI/2,0,0]}),mesh(new THREE.SphereGeometry(.06,12,8),redMat(),[0,0,.33]));for(const r of[0,2.1,4.2])q.add(mesh(new THREE.BoxGeometry(.01,.075,.15),i%2?goldMat():strMat(),[.045*Math.sin(r),.045*Math.cos(r),-.27],{r:[0,0,-r]}));a.add(q);return a}
