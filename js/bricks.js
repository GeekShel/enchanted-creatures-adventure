// The brick world. Everything is drawn on a grid of little cells, then packed into real bricks
// (with joints, bevels, soft contact shading and our own little gem on top, never a round stud) and merged into a few meshes.
import * as THREE from 'three';
const K=(x,y,z)=>((x+512)<<20)|((y+512)<<10)|(z+512);
import {rand} from './rand.js';export {rand};
const C=new THREE.Color();
export class Vox{
  constructor(o={}){Object.assign(this,{u:.4,h:.24,jitter:.05,max:4,bevel:.022,seed:7,floor:null,aoDist:1,pads:true},o);this.m=new Map();this.pal=[];this.ix=new Map();this.r=rand(this.seed)}
  col(c){ if(Array.isArray(c))c=c[this.r()*c.length|0]; let i=this.ix.get(c); if(i===undefined){let s=c,smooth=false,mat='brick'; const k=s.indexOf('!'); if(k>0){mat=s.slice(0,k);s=s.slice(k+1)} if(s[0]==='_'){smooth=true;s=s.slice(1)} C.set(s);i=this.pal.length;this.pal.push({r:C.r,g:C.g,b:C.b,smooth,mat});this.ix.set(c,i)} return i}
  set(x,y,z,c){ if(typeof c==='function')c=c(x,y,z); if(c===undefined)return this; if(c===null)this.m.delete(K(x,y,z)); else this.m.set(K(x,y,z),this.col(c)); return this}
  has(x,y,z){return this.m.has(K(x,y,z))}
  box(x,y,z,w,h,d,c){for(let j=0;j<h;j++)for(let k=0;k<d;k++)for(let i=0;i<w;i++)this.set(x+i,y+j,z+k,c);return this}
  walls(x,y,z,w,h,d,c){for(let j=0;j<h;j++)for(let k=0;k<d;k++)for(let i=0;i<w;i++)if(i===0||k===0||i===w-1||k===d-1)this.set(x+i,y+j,z+k,c);return this}
  ball(cx,cy,cz,rx,ry,rz,c,noise=0){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const d=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2+((z+.5-cz)/rz)**2; if(d<=1-noise*this.r())this.set(x,y,z,c)}return this}
  cyl(cx,y,cz,r,h,c,r2=r){for(let j=0;j<h;j++){const q=r+(r2-r)*(h>1?j/(h-1):0);for(let z=Math.floor(cz-q);z<=cz+q;z++)for(let x=Math.floor(cx-q);x<=cx+q;x++)if((x+.5-cx)**2+(z+.5-cz)**2<=q*q)this.set(x,y+j,z,c)}return this}
  each(f){for(const[k,c]of this.m)f((k>>>20)-512,((k>>>10)&1023)-512,(k&1023)-512,c)}
  merge(o,dx,dy,dz){o.each((x,y,z,c)=>{const p=o.pal[c];let n=this.ix.get('m'+o.uid()+c);if(n===undefined){n=this.pal.length;this.pal.push(p);this.ix.set('m'+o.uid()+c,n)}this.m.set(K(x+dx,y+dy,z+dz),n)});return this}
  mini(){return this._mini??=new Vox({u:this.u/2,h:this.h/2,seed:this.seed+50,jitter:.05,bevel:this.bevel*.6,floor:0})} // half-size bricks for small things like flowers
  uid(){return this._u??=(Vox.n=(Vox.n||0)+1)+'_'}
  build(mats,o={}){const g=this.steps(mats,o);let r;do r=g.next();while(!r.done);return r.value}
  // the same work in small slices, so a loading bar can move and the phone never freezes
  async buildSlow(mats,o={},tick){const g=this.steps(mats,o);let t=performance.now(),r;for(;;){r=g.next();if(r.done)return r.value;if(performance.now()-t>24){tick?.(r.value);await new Promise(q=>setTimeout(q));t=performance.now()}}}
  *steps(mats,{shadow=true,chunk=0}={}){
    const simple=!!mats.simple,{m,pal,u,h,bevel:b0}=this,out=new Map(),r=rand(this.seed+99),opaque=c=>c!==undefined&&pal[c].mat!=='glass';
    const solid=(x,y,z)=>opaque(m.get(K(x,y,z)))||(this.floor!==null&&y<this.floor);
    const layers=new Map(); this.each((x,y,z,c)=>{let l=layers.get(y);if(!l)layers.set(y,l=[]);l.push([x,z,c])});
    const bin=(n,x=0,z=0)=>{const k=chunk?n+'|'+Math.floor(x/chunk)+'|'+Math.floor(z/chunk):n;let o=out.get(k);if(!o)out.set(k,o={p:[],n:[],c:[],i:[],v:0,m:n});return o};
    // hemisphere sample directions for the soft contact shading
    const D=[];for(let i=0;i<14;i++){const t=Math.acos(1-2*(i+.5)/14),f=i*2.39996;D.push([Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)])}
    const S=1/u,H=1/h,ao=(px,py,pz,nx,ny,nz)=>{let o=0,w=0;for(const d of D){let dx=d[0],dy=d[1],dz=d[2],k=dx*nx+dy*ny+dz*nz;if(k<0){dx-=2*k*nx;dy-=2*k*ny;dz-=2*k*nz;k=-k}k+=.15;w+=k;for(let q=0;q<3;q++){const L=(.35+q*.62)*u*this.aoDist*1.15;if(solid(Math.floor((px+nx*.04*u+dx*L)*S),Math.floor((py+ny*.04*h+dy*L)*H),Math.floor((pz+nz*.04*u+dz*L)*S))){o+=k*(1-q*.27);break}}}return 1-.78*Math.min(1,o/w*1.12)};
    const sizes=[[4,2],[2,4],[3,2],[2,3],[2,2],[4,1],[1,4],[3,1],[1,3],[2,1],[1,2],[1,1]].filter(s=>s[0]<=this.max&&s[1]<=this.max);
    if(this.max>=6)sizes.unshift([6,4],[4,6],[4,4]);
    const face=(o,c,h2,ax,s,col,uniform,nb)=>{ // one bevelled face
      const a=(ax+1)%3,b=(ax+2)%3,base=o.v,t=[-1,-1,1,1];
      if(simple){const n=[0,0,0];n[ax]=s;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const P=[...c];P[ax]+=s*h2[ax];P[a]+=i*h2[a];P[b]+=j*h2[b];const A=uniform?1:ao(P[0],P[1],P[2],...n);o.p.push(...P);o.n.push(...n);o.c.push(col[0]*A,col[1]*A,col[2]*A);o.v++}s>0?o.i.push(base,base+1,base+2,base,base+2,base+3):o.i.push(base,base+2,base+1,base,base+3,base+2);return}
      const b1=Math.min(b0,h2[0]*.3,h2[1]*.3,h2[2]*.3);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){const p=[0,0,0];p[ax]=s*h2[ax];p[a]=t[i]*(i===1||i===2?h2[a]-b1:h2[a]);p[b]=t[j]*(j===1||j===2?h2[b]-b1:h2[b]);
        const q=p.map((v,k)=>Math.max(-(h2[k]-b1),Math.min(h2[k]-b1,v)));let n=[p[0]-q[0],p[1]-q[1],p[2]-q[2]];const L=Math.hypot(...n)||1;n=n.map(v=>v/L);
        const P=[c[0]+q[0]+n[0]*b1,c[1]+q[1]+n[1]*b1,c[2]+q[2]+n[2]*b1];
        // where another brick touches, run the bevel right to the joint so no light shows through
        let dn=0;if((i===0||i===3)&&nb[a*2+(i?0:1)]){P[a]=c[a]+t[i]*h2[a];dn=1}if((j===0||j===3)&&nb[b*2+(j?0:1)]){P[b]=c[b]+t[j]*h2[b];dn=1}if(dn)P[ax]=c[ax]+s*(h2[ax]-b1);const A=uniform?1:ao(P[0],P[1],P[2],n[0],n[1],n[2])*((i===0||i===3||j===0||j===3)?.80:1);
        o.p.push(...P);o.n.push(...n);o.c.push(col[0]*A,col[1]*A,col[2]*A);o.v++}
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){const e=base+j*4+i;s>0?o.i.push(e,e+1,e+5,e,e+5,e+4):o.i.push(e,e+5,e+1,e,e+4,e+5)}};
    // our own top: a small cut gem, turned a quarter, with four sloping sides
    const Q4=[[1,0],[0,1],[-1,0],[0,-1]],gem=(o,x,y,z,col)=>{const R=.36*u,r=.21*u,gh=.20*h,A=ao(x,y+gh,z,0,1,0),k=v=>o.c.push(col[0]*v,col[1]*v,col[2]*v);
      for(let i=0;i<4;i++){const a=Q4[i],b=Q4[(i+1)%4],e=o.v,nx=(a[0]+b[0])*.5,nz=(a[1]+b[1])*.5;for(const[q,rr,yy,sh]of[[a,R,0,.70],[b,R,0,.70],[b,r,gh,1.02],[a,r,gh,1.02]]){o.p.push(x+q[0]*rr,y+yy,z+q[1]*rr);o.n.push(nx,.707,nz);k(A*sh);o.v++}o.i.push(e,e+2,e+1,e,e+3,e+2)}
      const e=o.v;for(const q of Q4){o.p.push(x+q[0]*r,y+gh,z+q[1]*r);o.n.push(0,1,0);k(A*1.10);o.v++}o.i.push(e,e+2,e+1,e,e+3,e+2)};
    let count=0;
    for(const[y,L]of layers){const used=new Set(),odd=((y%2)+2)%2;yield y;L.sort((a,b)=>odd?(a[1]-b[1]||a[0]-b[0]):(a[0]-b[0]||a[1]-b[1]));
      let nb0=0;for(const[x,z,c]of L){if(!(++nb0&255))yield y;const k0=K(x,y,z);if(used.has(k0))continue;const P=pal[c];let pick=[1,1];
        const st=r()<.25?(r()*3|0):0;
        for(let q=st;q<sizes.length;q++){let[w,d]=sizes[q];if(odd&&w!==d&&w>d&&this.has(x,y,z+1))[w,d]=[d,w];let ok=true;for(let i=0;i<w&&ok;i++)for(let j=0;j<d;j++){const k=K(x+i,y,z+j);if(m.get(k)!==c||used.has(k)){ok=false;break}}if(ok){pick=[w,d];break}}
        const[w,d]=pick;let ex=[0,0,0,0,0,0],nb=[0,0,0,0,0,0];
        for(let i=0;i<w;i++)for(let j=0;j<d;j++){used.add(K(x+i,y,z+j));if(!solid(x+i,y+1,z+j))ex[2]=1;if(!solid(x+i,y-1,z+j))ex[3]=1;if(i===0&&!solid(x-1,y,z+j))ex[1]=1;if(i===w-1&&!solid(x+w,y,z+j))ex[0]=1;if(j===0&&!solid(x+i,y,z-1))ex[5]=1;if(j===d-1&&!solid(x+i,y,z+d))ex[4]=1;
          if(solid(x+i,y+1,z+j))nb[2]=1;if(solid(x+i,y-1,z+j))nb[3]=1;if(i===0&&solid(x-1,y,z+j))nb[1]=1;if(i===w-1&&solid(x+w,y,z+j))nb[0]=1;if(j===0&&solid(x+i,y,z-1))nb[5]=1;if(j===d-1&&solid(x+i,y,z+d))nb[4]=1}
        if(!ex.some(Boolean))continue;count++;
        const o=bin(P.mat,x,z),v=1+(r()-.5)*2*this.jitter,col=[P.r*v,P.g*v*(1+(r()-.5)*this.jitter*.5),P.b*v],g=P.mat==='glow'||P.mat==='glass',hw=[w*u/2,h/2,d*u/2],ce=[(x+w/2)*u,(y+.5)*h,(z+d/2)*u];
        for(let a=0;a<3;a++){if(ex[a*2])face(o,ce,hw,a,1,col,g,nb);if(ex[a*2+1])face(o,ce,hw,a,-1,col,g,nb)}
        if(!P.smooth&&this.pads&&!(simple&&this.fewPads))for(let i=0;i<w;i++)for(let j=0;j<d;j++)if(!this.has(x+i,y+1,z+j))gem(o,(x+i+.5)*u,(y+1)*h,(z+j+.5)*u,col)}}
    const G=new THREE.Group();G.userData.bricks=count;
    for(const o of out.values()){const n=o.m;yield 0;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Int8BufferAttribute(new Int8Array(o.n.map(v=>v*127)),3,true));
      g.setAttribute('color',new THREE.Uint16BufferAttribute(new Uint16Array(o.c.map(v=>Math.max(0,Math.min(1,v))*65535)),3,true));g.setIndex(o.i);const me=new THREE.Mesh(g,mats[n]||mats.brick);me.castShadow=shadow&&n!=='glass'&&n!=='glow';me.receiveShadow=true;me.name=n;if(n==='glass')me.renderOrder=3;G.add(me)}
    return G}
}
