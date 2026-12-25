// Renderer, light, sky, graphics settings (low, medium, high) and materials.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {N8AOPass} from '../lib/N8AO.js';
export const QUALITY={
  low:{dpr:1,simple:true,shadow:1024,post:false,ao:false,msaa:0,shells:0,phys:false,parts:.4},
  medium:{dpr:1.5,shadow:2048,post:true,ao:false,msaa:4,shells:8,phys:true,parts:.7},
  high:{dpr:2,shadow:3072,post:true,ao:true,msaa:4,shells:16,phys:true,parts:1}};
const Grade={uniforms:{tDiffuse:{value:null},vig:{value:.14},sat:{value:1.12},warm:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform float vig,sat,warm;varying vec2 u;void main(){vec4 c=texture2D(tDiffuse,u);float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(vec3(l),c.rgb,sat);c.rgb*=vec3(1.+warm*.06,1.,1.-warm*.07);c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.30);vec2 d=(u-.5)*vec2(1.05,1.);c.rgb*=1.-vig*smoothstep(.22,1.0,dot(d,d)*2.);gl_FragColor=c;}'};
export class Engine{
  constructor(canvas,quality){
    this.canvas=canvas;this.care=0;this.camera=new THREE.PerspectiveCamera(38,16/9,.12,400);this.setQuality(quality)}
  // Every graphics setting gets a brand new drawing surface, and the old one is given back at once, so nothing piles up in the phone's memory.
  create(){const old=this.r,c0=this.canvas;if(old){this.dropPost();this.pmrem.dispose();const c=this.canvas=c0.cloneNode();c0.replaceWith(c);old.dispose();old.forceContextLoss()}
    const c=this.canvas,r=this.r=new THREE.WebGLRenderer({canvas:c,antialias:!this.Q.post,powerPreference:'high-performance'});c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(c===this.canvas)this.onlost?.()});
    r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;this.pmrem=new THREE.PMREMGenerator(r);this.mats=null;this.scene=null;this.env=null;this.size='';this.resize()}
  // care: 0 all effects, 1 without the soft corner shading, 2 without any after-effects. It goes up only when the picture broke.
  tune(){const q={...QUALITY[this.q]};if(this.care>0){q.ao=false;q.shadow=Math.min(q.shadow,2048)}if(this.care>1){q.post=false;q.dpr=Math.min(q.dpr,1.5)}this.Q=q}
  setQuality(q){this.see??={value:new THREE.Vector4(0,0,-1,0)};this.scale=1;this.q=q;this.tune();this.create()}
  resize(){const w=this.canvas.offsetWidth||innerWidth,h=this.canvas.offsetHeight||innerHeight,pr=Math.min(devicePixelRatio||1,this.Q.dpr,Math.sqrt(3.4e6/(w*h)))*this.scale,k=[w,h,pr].join();if(k===this.size)return;this.size=k;this.w=w;this.h=h;this.r.setPixelRatio(pr);this.r.setSize(w,h,false);this.camera.aspect=w/h;this.fit();if(this.composer){this.composer.setPixelRatio(pr);this.composer.setSize(w,h)}}
  fit(){ // keep the sides of the picture in view when the screen is not wide. (For the upright view, view.js works out the whole picture.)
    const c=this.camera,f=this.fov||38,want=16/9;c.fov=!this.tall&&c.aspect<want?2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(want/c.aspect,2.1))*180/Math.PI:f;c.updateProjectionMatrix()}
  materials(){ if(this.mats)return this.mats;const P=this.Q.phys,M=(o,p)=>P?new THREE.MeshPhysicalMaterial({...o,...p}):new THREE.MeshStandardMaterial(o),v={vertexColors:true};
    return this.mats=this.window({simple:!!this.Q.simple,brick:M({...v,roughness:.42},{clearcoat:.35,clearcoatRoughness:.28}),wood:M({...v,roughness:.62},{clearcoat:.12,clearcoatRoughness:.5}),
      gold:M({...v,roughness:.24,metalness:.85,envMapIntensity:1.5}),glow:new THREE.MeshBasicMaterial({vertexColors:true}),lamp:M({...v,roughness:.5,emissive:'#ffb75a',emissiveIntensity:1.5}),
      glass:M({...v,roughness:.08,transparent:true,opacity:.42,depthWrite:false},{clearcoat:1,clearcoatRoughness:.05}),leaf:M({...v,roughness:.55},{clearcoat:.15,clearcoatRoughness:.4,sheen:.5,sheenRoughness:.5,sheenColor:new THREE.Color('#c9ff7a')})})}
  // anything standing between the camera and the hero turns into a fine mesh of dots, so the hero is always in view
  window(M){const H=this.see??={value:new THREE.Vector4(0,0,-1,0)};for(const k of['brick','wood','leaf','gold','lamp']){const m=M[k];m.onBeforeCompile=s=>{s.uniforms.seeH=H;s.fragmentShader='uniform vec4 seeH;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{vec3 sp=-vViewPosition;if(seeH.w>0.&&length(sp)<1.0+.5*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;float L=dot(seeH.xyz,seeH.xyz),k=dot(sp,seeH.xyz)/L;if(seeH.w>0.&&k<seeH.w){float d=length(sp-seeH.xyz*k)/(.30+.62*k);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(d<.72+.5*n)discard;}}')};m.customProgramCacheKey=()=>'see'+k}return M}
  look(p){if(!p){this.see.value.w=0;return}const v=this._v??=new THREE.Vector3();this.camera.updateMatrixWorld();v.copy(p).applyMatrix4(this.camera.matrixWorldInverse);const l=v.length();this.see.value.set(v.x,v.y,v.z,Math.max(0,1-.62/l))}
  // the sunlight's shadow follows the hero, in whole shadow dots so edges don't crawl
  sunAt(x,z){const d=this.sun,R=this.L.area||10,q=2*R/this.Q.shadow*8;x=Math.round(x/q)*q;z=Math.round(z/q)*q;const v=this._s??=new THREE.Vector3();v.set(...this.L.sun.dir).normalize();d.target.position.set(x,this.L.centre?.[1]||0,z);d.position.copy(d.target.position).addScaledVector(v,R*2.4)}
  /* sky:{top,mid,low,sun:[x,y,z],sunCol,glow} */
  sky(s){const g=new THREE.SphereGeometry(260,32,20),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(s.top)},b:{value:new THREE.Color(s.mid)},c:{value:new THREE.Color(s.low)},d:{value:new THREE.Vector3(...s.sun).normalize()},e:{value:new THREE.Color(s.sunCol||'#fff')},g:{value:s.glow??1},st:{value:s.stars||0}},
      vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}',
      fragmentShader:'uniform vec3 a,b,c,d,e;uniform float g,st;varying vec3 p;float H(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 n=normalize(p);float h=n.y;vec3 k=h>0.?mix(b,a,pow(min(h*1.35,1.),.65)):mix(b,c,min(-h*5.,1.));float s=max(dot(n,d),0.);k+=e*(pow(s,900.)*6.+pow(s,60.)*.35+pow(s,7.)*.22)*g;if(st>0.){vec3 q=floor(n*90.);float r=H(q);k+=st*step(.9965,r)*smoothstep(.5,.0,length(fract(n*90.)-.5))*(h>0.?1.:0.);}gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
    const o=new THREE.Mesh(g,m);o.renderOrder=-10;o.frustumCulled=false;return o}
  start(L){ // a new scene with its light: L={sky,sun:{dir,col,int},hemi:[sky,ground,int],env,fog:[col,near,far],exposure,bloom,area,centre,vig,sat,warm}
    this.dropPost();this.scene&&this.dispose(this.scene);this.see.value.w=0;this.camera.far=L.far||400;const s=this.scene=new THREE.Scene();this.L=L;this.r.toneMappingExposure=(L.exposure??1)*.86;
    const sk=this.sky(L.sky);s.add(sk);const es=new THREE.Scene(),k2=this.sky({...L.sky,glow:.6});k2.material.toneMapped=false;es.add(k2);if(L.envExtra)L.envExtra(es,THREE);this.env?.renderTarget?.dispose();this.env=this.pmrem.fromScene(es,.03,.1,400).texture;s.environment=this.env;s.environmentIntensity=L.env??.6;
    if(L.fog)s.fog=new THREE.Fog(L.fog[0],L.fog[1],L.fog[2]);s.add(new THREE.HemisphereLight(L.hemi[0],L.hemi[1],L.hemi[2]));
    const d=this.sun=new THREE.DirectionalLight(L.sun.col,L.sun.int),c=new THREE.Vector3(...(L.centre||[0,0,0])),v=new THREE.Vector3(...L.sun.dir).normalize(),R=L.area||10;d.position.copy(c).addScaledVector(v,R*2.4);d.target.position.copy(c);d.castShadow=true;const sc=d.shadow.camera;sc.left=sc.bottom=-R;sc.right=sc.top=R;sc.near=.5;sc.far=R*5;d.shadow.mapSize.set(this.Q.shadow,this.Q.shadow);d.shadow.radius=3;d.shadow.normalBias=R*.0028;d.shadow.bias=-.0004;s.add(d,d.target);return s}
  dropPost(){const c=this.composer;this.composer=null;if(!c)return;for(const p of c.passes){for(const k in p){const v=p[k];if(!v||typeof v!=='object')continue;if(v.isWebGLRenderTarget){v.depthTexture?.dispose();v.dispose()}else if(v.isTexture)v.dispose();else if(v._mesh)v.dispose?.()}p.dispose?.()}c.dispose()}
  makePost(){this.dropPost();const s=this.scene,Q=this.Q,L=this.L,pr=this.r.getPixelRatio(),t=new THREE.WebGLRenderTarget(this.w*pr,this.h*pr,{type:THREE.HalfFloatType,samples:Q.ao?0:Q.msaa,depthBuffer:!Q.ao}),c=this.composer=new EffectComposer(this.r,t);c.renderTarget1.samples=0;c.renderTarget1.depthBuffer=false;c.setPixelRatio(pr);c.setSize(this.w,this.h);
    if(Q.ao){const a=new N8AOPass(s,this.camera,this.w,this.h);a.configuration.aoRadius=.55;a.configuration.distanceFalloff=.6;a.configuration.intensity=2.1;a.configuration.gammaCorrection=false;a.configuration.halfRes=true;a.configuration.depthAwareUpsampling=true;a.configuration.color=new THREE.Color('#1a0f2e');a.setQualityMode('Medium');if(a.beautyRenderTarget)a.beautyRenderTarget.samples=Q.msaa;c.addPass(a)}else c.addPass(new RenderPass(s,this.camera));
    this.bloom=new UnrealBloomPass(new THREE.Vector2(this.w,this.h),L.bloom??.22,.55,L.bloomT??1.0);c.addPass(this.bloom);c.addPass(new OutputPass());const g=new ShaderPass(Grade);g.uniforms.vig.value=L.vig??.16;g.uniforms.sat.value=L.sat??1.12;g.uniforms.warm.value=L.warm??0;c.addPass(g)}
  render(){if(!this.scene)return;if(this.Q.post){if(!this.composer)this.makePost();this.composer.render()}else this.r.render(this.scene,this.camera)}
  // Looks at the picture now and then. If nearly all of it is one colour, and a tiny plain drawing of the same moment is not, the after-effects have gone wrong and are turned down.
  // Call it straight after render().
  check(full){const g=this.r.getContext();if(g.isContextLost()||!this.scene)return'';let bad=g.getError()===g.OUT_OF_MEMORY?'memory':'';if(!bad&&this.Q.post){const W=g.drawingBufferWidth,H=g.drawingBufferHeight,row=new Uint8Array(W*4),A=[];for(const y of[.25,.5,.75]){g.readPixels(0,H*y|0,W,1,g.RGBA,g.UNSIGNED_BYTE,row);for(let x=0;x<24;x++){const k=((x+.5)/24*W|0)*4;A.push([row[k],row[k+1],row[k+2]])}}
      const a=flat(A);if(full||a>.6){const b=a>.45?flat(this.plain()):0;this.seen=[a,b];if(a>.72&&b<a-.22)bad='picture'}}
    if(!bad)return'';this.care++;this.tune();if(this.care<=2){this.dropPost();this.sun.shadow.map?.dispose();this.sun.shadow.map=null;this.sun.shadow.mapSize.set(this.Q.shadow,this.Q.shadow);this.size='';this.resize()}return bad}
  plain(){const r=this.r,t=new THREE.WebGLRenderTarget(24,3,{colorSpace:THREE.LinearSRGBColorSpace,type:THREE.HalfFloatType}),b=new Uint16Array(24*3*4),A=[],au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(t);r.render(this.scene,this.camera);r.setRenderTarget(null);r.shadowMap.autoUpdate=au;r.readRenderTargetPixels(t,0,0,24,3,b);t.dispose();const e=r.toneMappingExposure;for(let i=0;i<72;i++)A.push([0,1,2].map(k=>{const v=Math.max(0,THREE.DataUtils.fromHalfFloat(b[i*4+k])*e)||0;return Math.min(1,v)**(1/2.2)*255}));return A}
  dispose(o){o.traverse(n=>{if(n.geometry&&!n.userData.keep)n.geometry.dispose();n.skeleton?.dispose();if(n.isInstancedMesh)n.dispose();if(n.isLight)n.dispose?.();for(const m of[n.material].flat()){if(!m||m===this.mats?.[n.name])continue;for(const k in m)if(m[k]?.isTexture&&!m[k].isRenderTargetTexture)m[k].dispose();m.dispose()}})}
}
// how much of the picture is one single colour, from 0 to 1
const flat=A=>Math.max(...A.map(p=>A.filter(q=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+Math.abs(p[2]-q[2])<42).length))/A.length;
