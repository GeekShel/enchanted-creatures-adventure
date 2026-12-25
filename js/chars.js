// Loads the characters, dresses them in richer materials and moves them.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
// load the painted textures as ordinary pictures, because some page hosts block the other way
L.register(p=>{p.textureLoader=new THREE.TextureLoader(p.options.manager);return{name:'plain-pictures'}});const cache={};
export const load=n=>cache[n]??=L.loadAsync(`models/${n}.glb`).then(g=>g.scene);
const col=c=>new THREE.Color(c);
function dress(E,mat){const n=mat.name,P=E.Q.phys,b={name:n,map:mat.map||null,vertexColors:!mat.map,roughness:mat.roughness};let o,p={};
  if(n==='skin'){o={roughness:.52};p={sheen:.55,sheenRoughness:.45,sheenColor:col('#ff9c86'),clearcoat:.06,clearcoatRoughness:.5}}
  else if(n==='hair'){o={roughness:.38};p={sheen:.4,sheenRoughness:.35,sheenColor:col('#fff2cf'),clearcoat:.18,clearcoatRoughness:.35}}
  else if(n.startsWith('cloth')||n.startsWith('trim')){o={roughness:.82};p={sheen:.7,sheenRoughness:.5,sheenColor:col('#ffffff').multiplyScalar(.45)}}
  else if(n.startsWith('eye')){o={roughness:.12,emissive:col('#ffffff'),emissiveMap:mat.map,emissiveIntensity:.16};p={clearcoat:1,clearcoatRoughness:.03}}
  else if(n==='gold'){o={roughness:.2,metalness:.75,envMapIntensity:1.6}}
  else if(n==='gloss'){o={roughness:.32};p={clearcoat:.6,clearcoatRoughness:.15}}
  else if(n==='hide'){o={roughness:.55};p={sheen:.3,sheenRoughness:.5,sheenColor:col('#ffd9a0'),clearcoat:.12,clearcoatRoughness:.45}}
  else if(n==='fur'){o={roughness:.85};p={sheen:.8,sheenRoughness:.6,sheenColor:col('#ffe9a0')}}
  else if(n==='fairy'){o={roughness:.12,transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false,emissive:col('#a8d8ff'),emissiveIntensity:.35};p={iridescence:1,iridescenceIOR:1.6,clearcoat:1}}
  else if(n.startsWith('mouth')){return new THREE.MeshStandardMaterial({name:n,map:mat.map,transparent:true,roughness:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}
  else o={};
  const m=P?new THREE.MeshPhysicalMaterial({...b,...o,...p}):new THREE.MeshStandardMaterial({...b,...o});if(n.startsWith('cloth')||n.startsWith('trim')||n==='hair')m.side=THREE.DoubleSide;return m}
function furry(mesh,n,len,dens){ // real fur: thin shells grown out from the skin, each a little higher
  const g=[];for(let i=1;i<=n;i++){const h=i/n,m=mesh.material.clone();m.clearcoat=0;m.onBeforeCompile=s=>{s.uniforms.fh={value:h};s.uniforms.ft=furry.t;
      s.vertexShader='uniform float fh,ft;varying vec3 fp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nfp=position*${dens.toFixed(1)};vec3 fdir=normalize(normal+vec3(.0,-.55,-.25)*fh+vec3(sin(ft*2.+position.y*9.),0.,cos(ft*1.7+position.x*9.))*.10*fh);transformed+=fdir*fh*${len.toFixed(4)}*FURLEN;`).replace('FURLEN','smoothstep(.0,.05,length(position.xz-vec2(0.,.33)))');
      s.fragmentShader='uniform float fh;varying vec3 fp;float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 c0=floor(fp),q0=fract(fp)-.5;float hr=hh(c0);if(hr<fh*.92||length(q0)>.62*(1.15-fh))discard;diffuseColor.rgb*=mix(.50,1.22,fh)*(.88+.24*hh(c0+7.));')};
    m.customProgramCacheKey=()=>'fur'+len+dens;const k=new THREE.SkinnedMesh(mesh.geometry,m);k.bind(mesh.skeleton,mesh.bindMatrix);k.frustumCulled=false;k.receiveShadow=true;k.position.copy(mesh.position);k.quaternion.copy(mesh.quaternion);k.scale.copy(mesh.scale);g.push(k)}
  g.forEach(k=>mesh.parent.add(k))}
export const furry_t=furry.t={value:0};
const E3=new THREE.Euler(),Q0=new THREE.Quaternion();
export class Char{
  static async make(E,name){const c=new Char();c.name=name;const o=c.o=clone(await load(name));c.b={};c.t={};c.lid=[];const mats={};
    const list=[];o.traverse(n=>{if(n.isBone){const k=n.name;c.b[k]=n;n.userData.p0=n.position.clone()}if(n.isMesh)list.push(n)});
    for(const n of list){const mn=n.material.name;n.material=mats[mn]??=dress(E,n.material);n.castShadow=mn!=='fairy'&&!mn.startsWith('mouth');n.receiveShadow=true;n.frustumCulled=false;n.userData.keep=true;
      if(n.morphTargetInfluences&&n.morphTargetInfluences.length)c.lid.push(n);
      if(mn.startsWith('mouth')){n.material.map=n.material.map.clone();n.material.map.needsUpdate=true;c.mouth=n.material.map;n.renderOrder=2;n.castShadow=false}
      if(mn==='fairy'){(c.fairy??=[]).push(n);n.visible=false}
      if(mn==='fur'&&E.Q.shells)furry(n,E.Q.shells,.040,95)}
    c.g=new THREE.Group();c.g.add(o);c.state='idle';c.clock=Math.random()*9;c.bl=2+Math.random()*3;c.smile=0;c.loud=0;c.look=[0,0];c.v=1;c.mood={};return c}
  tint(o){this.o.traverse(n=>{const m=n.isMesh&&n.material;if(!m)return;const k=m.name;const c=k==='skin'?o.skin:k==='hair'?o.hair:k==='trim_a'||k==='cloth_guest'?o.a:k==='trim_b'||k==='gloss'?o.b:k==='trim'?o.a:0;if(c)m.color.set(c)});return this}
  at(x,y,z,ry=0,s=1){this.g.position.set(x,y,z);this.g.rotation.y=ry;this.g.scale.setScalar(s);return this}
  is(s,o={}){this.state=s;this.opt=o;this.clock=o.keep?this.clock:0;return this}
  R(n,x=0,y=0,z=0){if(this.b[n])this.t[n]=[x,y,z]}
  add(n,x=0,y=0,z=0){const t=this.t[n]||(this.t[n]=[0,0,0]);t[0]+=x;t[1]+=y;t[2]+=z}
  mouthCell(i){if(this.mouth)this.mouth.offset.set((i%4)*.25,i>3?.5:0)}
  update(dt,time){const c=this,t=(c.clock+=dt*c.v),S=Math.sin,Co=Math.cos;for(const k in c.t)c.t[k]=[0,0,0];c.lift=0;c.lean=0;
    (c.name==='sunset'?bird:c.name==='beast'?monster:c.name==='cow'?cattle:person)(c,t,time,S,Co);
    c.pose?.(c,t,time);
    const a=1-Math.exp(-dt*(c.snap||11));for(const n in c.t){const q=c.t[n],B=c.b[n];if(!B)continue;E3.set(q[0],q[1],q[2],'YXZ');Q0.setFromEuler(E3);B.quaternion.slerp(Q0,c.first?1:a)}
    c.o.position.y+=(c.lift-c.o.position.y)*(c.first?1:Math.min(1,dt*16));c.first=false;
    // face: blinking, half-closed lids, talking mouth
    c.bl-=dt;let b=0;if(c.bl<0){b=1-Math.abs(c.bl+.09)/.09;if(c.bl<-.18)c.bl=1.6+Math.random()*3.6}b=Math.max(0,b,c.mood.lids||0);for(const m of c.lid){m.morphTargetInfluences[0]=b<.5?b*2:2-b*2;m.morphTargetInfluences[1]=b<.5?0:b*2-1}
    if(c.mouth){const l=c.loud;c.mouthCell(c.talking?(l>.62?3:l>.36?2:l>.12?1:(c.smile)):c.smile)}
    if(c.b.browL){const w=c.mood.brow||0,u=(c.mood.up||0)+(c.talking?c.loud*.012:0);for(const[s,g]of[['L',1],['R',-1]]){const B=c.b['brow'+s];B.position.y=B.userData.p0.y+u;B.rotation.z=g*w}}}
  head(v=new THREE.Vector3()){(this.b.head||this.b.headB).getWorldPosition(v);return v}
}
function person(c,t,time,S,Co){const s=c.state,o=c.opt||{},R=(...a)=>c.R(...a),br=S(time*2.1+c.g.id);
  const arms=(L,Rr)=>{R('armL',...L);R('armR',...Rr)};
  R('spine',br*.012);R('chest',br*.02);R('head',c.look[0]-br*.012+S(time*.7+c.g.id)*.02,c.look[1]+S(time*.53+c.g.id*2)*.05,S(time*.9)*.02);
  arms([.05,0,-.36+br*.02],[.05,0,.36-br*.02]);R('foreL',-.22);R('foreR',-.22);
  let sw=S(time*1.9)*.02,hop=0;
  if(s==='run'){const f=t*(o.rate||11),a=S(f),b=Co(f);arms([-a*1.05,0,-.22],[a*1.05,0,.22]);R('foreL',-1.25);R('foreR',-1.25);R('legL',a*1.0);R('legR',-a*1.0);R('shinL',Math.max(0,b)*1.35+.12);R('shinR',Math.max(0,-b)*1.35+.12);R('footL',-a*.2);R('footR',a*.2);R('spine',.14,a*.10);R('chest',.04,a*.12);R('head',-.12+c.look[0],-a*.12+c.look[1]);hop=Math.abs(Co(f))*.06;sw=b*.14;c.lift=hop}
  if(s==='jump'){const q=o.air?Math.max(0,Math.min(.99,c.airq||0)):Math.min(1,t/.75);if(!o.air)c.lift=Math.sin(q*Math.PI)*(o.h||.75);arms([-.2,0,1.5],[-.2,0,-1.5]);R('legL',-.9);R('legR',-.25);R('shinL',1.3);R('shinR',.9);R('foreL',-.3);R('foreR',-.3);sw=-.28*Co(q*Math.PI);if(q>=1){c.is(o.then||'idle')}}
  if(s==='wave'){R('armR',-.15,0,-2.15);R('foreR',0,0,-.35+S(t*9)*.38);R('head',c.look[0],c.look[1],-.08)}
  if(s==='cheer'){const j=Math.abs(S(t*5.2));c.lift=j*.13;arms([-.1,0,2.0+S(t*10)*.14],[-.1,0,-2.0-S(t*10)*.14]);R('foreL',-.2);R('foreR',-.2);sw=-Co(t*10.4)*.1;R('legL',-j*.15);R('legR',-j*.15);R('shinL',j*.3);R('shinR',j*.3)}
  if(s==='talk'){R('armL',-.55+S(t*2.3)*.16,.2,-.25);R('foreL',-1.05+S(t*3.1)*.25);R('armR',-.25+S(t*1.9+1)*.14,-.1,.30);R('foreR',-.75+S(t*2.6)*.2);R('head',c.look[0]+S(t*2.7)*.045,c.look[1]+S(t*1.6)*.07,S(t*1.9)*.05)}
  if(s==='sad'){R('head',.30+c.look[0],c.look[1]+S(t*.9)*.12,.04);arms([-.75,.35,-.10],[-.75,-.35,.10]);R('foreL',-1.55,0,-.35);R('foreR',-1.55,0,.35);R('spine',.10)}
  if(s==='point'){R('armR',-1.45+(o.up||0),-.25+(o.side||0),.05);R('foreR',-.05);R('head',c.look[0],c.look[1]);R('armL',.05,0,.35);R('foreL',-1.7,0,-.5)}
  if(s==='hold'){arms([-1.02,.32,-.05],[-1.02,-.32,.05]);R('foreL',-.75);R('foreR',-.75)}
  if(s==='hips'){arms([.25,.1,.35],[.25,-.1,-.35]);R('foreL',-.35,0,-1.35);R('foreR',-.35,0,1.35);R('chest',-.06);R('head',-.08+c.look[0],c.look[1]+S(t*.8)*.1,.05)}
  if(s==='sit'||s==='milk'||s==='fly'){R('legL',-1.45,.12);R('legR',-1.45,-.12);R('shinL',1.35);R('shinR',1.35);c.lift=o.y??-.16;c.t.skirtF=[-1.05,0,0];c.t.skirtL=[-.45,0,.1];c.t.skirtR=[-.45,0,-.1];c.t.skirtB=[.25,0,0];
    if(s==='milk'){const h=c.hand||[0,0],a=S(Math.min(1,h[0])*Math.PI),b=S(Math.min(1,h[1])*Math.PI);arms([-1.05+a*.20,.18,-.30],[-1.05+b*.20,-.18,.30]);R('foreL',-.35-a*.40);R('foreR',-.35-b*.40);R('spine',.16);R('head',.10+c.look[0],c.look[1])}
    if(s==='fly'){arms([-1.15,.25,-.18],[-1.15,-.25,.18]);R('foreL',-.35);R('foreR',-.35);R('head',-.05+c.look[0],c.look[1]+S(time*1.1)*.08,S(time*1.7)*.05);sw=.1}}
  if(s==='cook'){const a=t*5;R('armR',-1.0+S(a)*.12,-.15+Co(a)*.18,.10);R('foreR',-.65);R('armL',-.55,.15,-.2);R('foreL',-1.0);R('head',.18+c.look[0],c.look[1]+S(t*.9)*.12)}
  if(s==='cast'){R('armR',-1.75+S(t*3.2)*.10,-.2,-.25);R('foreR',-.25+S(t*6.4)*.10);R('armL',.1,0,.55);R('foreL',-.3,0,-.4);R('chest',-.05,.12)}
  if(s==='give'){R('armR',-1.25,-.15,.12);R('foreR',-.15+S(t*2)*.05);R('head',.06+c.look[0],c.look[1],.06)}
  if(c.carry&&s!=='cheer'){arms([-1.02,.32,-.05],[-1.02,-.32,.05]);R('foreL',-.75);R('foreR',-.75)}
  // hair and skirt follow along
  const w=(c.wind||0),hw=S(time*2.4+c.g.id)*.05+sw;
  for(const n of['ponyL1','ponyR1','pony1']){if(c.b[n])R(n,-sw*1.3+w*.8+S(time*5)*w*.1,0,(n[4]==='L'?1:n[4]==='R'?-1:0)*(Math.abs(sw)*.8+S(time*1.8+1)*.035+w*.15))}
  for(const n of['ponyL2','ponyR2','pony2'])if(c.b[n])R(n,-sw*1.8+w*.7+S(time*6+1)*w*.14,0,S(time*2.1)*.04);for(const n of['ponyL3','ponyR3','pony3'])if(c.b[n])R(n,-sw*1.6+w*.5+S(time*7+2)*w*.2);
  if(c.b.hairB){R('hairB',hw*.6+w*.7+S(time*6)*w*.1);R('hairL',hw*.35+w*.6,0,S(time*2)*.02);R('hairR',hw*.35+w*.6,0,-S(time*2.2)*.02)}
  if(s!=='sit'&&s!=='milk'&&s!=='fly'){R('skirtF',-Math.abs(sw)*.9-hw*.4-(s==='run'?.30:0));R('skirtB',Math.abs(sw)*.9+hw*.4+(s==='run'?.35:0));R('skirtL',sw*.3,0,.02+hw*.4);R('skirtR',-sw*.3,0,-.02-hw*.4)}
  if(c.b.wingL&&c.fairy?.[0].visible){const f=S(time*(s==='fly'?26:11))*.32;R('wingL',0,-.25+f);R('wingR',0,.25-f)}}
function bird(c,t,time,S,Co){const s=c.state,R=(...a)=>c.R(...a),br=S(time*2.3);
  if(s==='fly'||s==='hover'){const f=t*(s==='hover'?7.5:5.2),a=S(f),b=S(f-.75),d=S(f-1.4);R('wingL1',0,.05,-.05+a*.62);R('wingR1',0,-.05,.05-a*.62);R('wingL2',0,0,b*.42);R('wingR2',0,0,-b*.42);R('wingL3',0,0,d*.38);R('wingR3',0,0,-d*.38);c.lift=-a*.09;R('body',s==='hover'?-.12+Co(f)*.03:.42);R('neck',s==='hover'?.0:-.25);R('head',(s==='hover'?.08:-.22)+c.look[0],c.look[1]+S(time*.8)*.1);R('legL',.75+S(time*2)*.05);R('legR',.75);R('tail',s==='hover'?-.35+S(f)*.1:.0)}
  else{const fl=c.flap?S(t*16)*.35:0;R('wingL1',.30,1.12+fl*.2,-.92+fl);R('wingR1',.30,-1.12-fl*.2,.92-fl);R('wingL2',0,.42,.15);R('wingR2',0,-.42,-.15);R('wingL3',0,.40,.1);R('wingR3',0,-.40,-.1);R('body',br*.015);R('neck',-br*.02);R('head',c.look[0]+S(time*1.3)*.04,c.look[1]+S(time*.6)*.28,S(time*.45)*.16);R('tail',.12+S(time*1.6)*.05,S(time*.9)*.1)}
  if(c.talking)R('jaw',.12+c.loud*.5);else if(c.cry)R('jaw',.45)}
function monster(c,t,time,S,Co){const s=c.state,R=(...a)=>c.R(...a),z=s==='sleep',f=s==='ice'?0:1,T=time*f;const br=S(T*(z?1.1:1.9));
  R('chest',br*.018);R('body',br*.012);
  const H=[['A',.25,0],['B',0,1.7],['C',-.25,3.1]];for(const[k,y,p]of H){if(z){R('neck'+k,.95,y*.6,0);R('head'+k,-.30+S(T*1.1+p)*.03,y*.4,(k==='B'?.12:k==='A'?-.2:.2));R('jaw'+k,.03)}else if(s==='dizzy'){R('neck'+k,.42+S(T*2.3+p)*.12,y*.5+Co(T*2.3+p)*.16,0);R('head'+k,.05+S(T*2.3+p+.6)*.16,Co(T*2.3+p)*.2,S(T*1.7+p)*.34);R('jaw'+k,.2+S(T*3+p)*.06)}else{const m=c.mad?1:.5;R('neck'+k,S(T*1.5+p)*.09*m,S(T*.9+p)*.14,0);R('head'+k,S(T*1.9+p)*.10*m,S(T*1.2+p*2)*.22+c.look[1]*.8,S(T*.8+p)*.12);R('jaw'+k,(c.talking?c.loud*.45:Math.max(0,S(T*2.2+p))*.26*m)+.05)}}
  for(let i=1;i<6;i++)R('tail'+i,0,S(T*(z?.5:1.6)-i*.7)*(z?.04:.15)*(1+i*.12));
  if(z){c.lift=-.36;for(const n of['FL','FR','BL','BR']){const g=n[1]==='L'?1:-1;R('leg'+n,0,0,g*.30);R('shin'+n,0,0,g*-.10)}c.mood.lids=1}else if(s==='dizzy'){c.lift=-.12+S(T*2.3)*.03;for(const n of['FL','FR','BL','BR'])R('leg'+n,0,0,(n[1]==='L'?1:-1)*(.12+S(T*2.3)*.04));c.mood.lids=.42}else c.mood.lids=0;
  if(s==='hop'){c.lift=Math.abs(S(t*7))*.35;for(const n of['FL','BR'])R('leg'+n,S(t*14)*.4);for(const n of['FR','BL'])R('leg'+n,-S(t*14)*.4)}}
function cattle(c,t,time,S,Co){const R=(...a)=>c.R(...a);R('head',.05+S(time*.9)*.06+c.look[0],c.look[1]+S(time*.5)*.14,S(time*.7)*.05);R('neck',S(time*.9)*.03);R('jaw',Math.max(0,S(time*3.4))*.1);R('tail1',.15,0,S(time*1.7)*.35);R('tail2',0,0,S(time*1.7-.8)*.5);R('earL',S(time*2.3)*.1,0,Math.max(0,S(time*.8)-.8)*2);R('earR',0,0,-Math.max(0,S(time*.9+2)-.8)*2);R('udder',S(time*7)*.05*(c.milked?1:0))}
