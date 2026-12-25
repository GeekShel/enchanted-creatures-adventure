// The title screen.
import * as THREE from 'three';
import {load} from '../chars.js';
import {tree,bush,flower,clouds,hills,wands,specks,beams,mesh,cloth,glint,burst,mix,GRASS,PATH,BARK} from '../props.js';
import {G0 as G,PI} from '../world.js';
import {DAY,PINKS,ground,scatter,room,castle,noteTex} from '../kit.js';
export default {music:'title',light:{...DAY,sky:{top:'#3a7be8',mid:'#ffd9a8',low:'#ffe9c9',sun:[-.45,.20,-.8],sunCol:'#ffd890',glow:1.1},sun:{dir:[-.55,.62,.55],col:'#ffe2b0',int:3.2},hemi:['#ffe6cf','#8aa85a',.9],fog:['#ffe0bd',26,120],warm:.6,exposure:.95,bloom:.28,area:8,centre:[0,1,0]},
async build(X){const g=ground(X,{x:-16,z:-8,w:32,d:34});g.box(-5,0,-3,10,1,7,mix(GRASS,3));g.box(-4,1,-2,8,1,5,mix(GRASS,3));tree(g,-11,0,-3);tree(g,12,0,-5);tree(g,-14,0,2,1);bush(g,9,0,1,2.2);bush(g,-8,0,3,1.8);scatter(g,26,(r)=>{const x=(r()*28-14)|0,z=(r()*11-2)|0;if(Math.abs(x)>6)flower(g,x,0,z,PINKS[r()*5|0],1+(r()*2|0))},9);X.put(g);
  hills(X,['#6fcf56','#5cbf4c','#86dc62'],{n:14,r:42,h:5,from:2.1,span:2.1,y:-3});clouds(X,9,{r:85,y:14,dy:16,from:-1.4,span:2.8});
  const c=X.vox({u:.9,h:.6,seed:4,bevel:.05});castle(c);const cm=X.put(c);cm.position.set(17,-1.2,-46);
  const l=(await load('logo')).clone();l.traverse(m=>{if(m.isMesh){m.castShadow=true;m.material=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.24,clearcoat:.8,clearcoatRoughness:.1});m.userData.keep=true}});l.position.set(0,2.72,-.55);l.scale.setScalar(1.0);X.add(l);X.on((d,t)=>{l.position.y=2.62+Math.sin(t*1.1)*.04;l.rotation.y=Math.sin(t*.5)*.05});
  const s=X.hero=await X.char('sarah');s.at(-.62,.52,1.75,.22,1.12);const b=await X.char('sunset');b.at(1.25,.95,1.35,-.35,1.0).is('hover');b.smile=0;specks(X,{n:70,cols:['#ffe9a8','#ffc4e4','#fff'],box:[14,6,8],at:[0,.3,1],size:.09,vy:.12});wands(X,[[-3.2,1.3,1.6],[3.3,1.0,1.9]])
 X.shot={p:[0,1.75,7.7],t:[0,1.72,0],fov:37,tall:{p:[.1,2.5,9],t:[.32,1.55,0],w:4.3}};X.see=false}};
