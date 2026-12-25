// Plans a maze from a few numbers in the level data. No drawing here, so the tests can use it too.
// The maze is a grid of squares; row 0 is the south side, where the hero walks in. One square is 8 bricks: 2 of hedge and 6 of path.
import {rand} from './rand.js';
export const S=8,U=.4;
const K=(a,b)=>b*100+a,E=(p,q)=>p<q?p+'-'+q:q+'-'+p;
export function makeMaze(D){
  const W=D.cols,H=D.parts.reduce((s,p)=>s+p.rows,0),open=new Set(),room=new Set(),parts=[],N=[[1,0],[-1,0],[0,1],[0,-1]];
  let r0=0;const isOpen=(p,q)=>open.has(E(p,q)),inside=(a,b)=>a>=0&&b>=0&&a<W&&b<H,xy=k=>[k%100,k/100|0];
  const near=k=>{const[a,b]=xy(k),o=[];for(const[x,y]of N)if(inside(a+x,b+y)&&isOpen(k,K(a+x,b+y)))o.push(K(a+x,b+y));return o};
  const path=(from,to,shut)=>{const prev=new Map([[from,-1]]),q=[from];for(let i=0;i<q.length;i++){if(q[i]===to)break;for(const n of near(q[i]))if(!prev.has(n)&&!shut?.has(E(q[i],n))){prev.set(n,q[i]);q.push(n)}}if(!prev.has(to))return null;const o=[];for(let k=to;k!==-1;k=prev.get(k))o.unshift(k);return o};
  for(const[i,p]of D.parts.entries()){const r=rand(p.seed),r1=r0+p.rows,start=K(p.enter,r0),end=K(p.exit,r1-1),seen=new Set([start]),st=[start];
    while(st.length){const[a,b]=xy(st[st.length-1]),q=N.map(d=>[a+d[0],b+d[1]]).filter(([x,y])=>x>=0&&x<W&&y>=r0&&y<r1&&!seen.has(K(x,y)));if(!q.length){st.pop();continue}const c=q[r()*q.length|0],k=K(...c);open.add(E(K(a,b),k));seen.add(k);st.push(k)}
    const R=[];if(p.room)for(let a=p.exit-1;a<=p.exit+1;a++)for(let b=r1-2;b<r1;b++){R.push(K(a,b));room.add(K(a,b))}
    for(const k of R)for(const n of R)if(n-k===1||n-k===100)open.add(E(k,n));
    for(let n=0,t=0;n<(p.loops||0)&&t<400;t++){const a=r()*W|0,b=r0+(r()*p.rows|0),d=N[r()*4|0],c=[a+d[0],b+d[1]];if(c[0]<0||c[0]>=W||c[1]<r0||c[1]>=r1||isOpen(K(a,b),K(...c)))continue;open.add(E(K(a,b),K(...c)));n++}
    if(i)open.add(E(parts[i-1].end,start));parts.push({i,r0,r1,start,end,room:R,p});r0=r1}
  const M={W,H,open,room,parts,near,path,xy,K,E,isOpen,
    // middle of a square, in metres
    mid(k){const[a,b]=xy(k);return[(a*S+5-(W*S+2)/2)*U,-(b*S+5)*U]},
    // the passage between two squares
    pass(k,n){const p=M.mid(k),q=M.mid(n);return{x:(p[0]+q[0])/2,z:(p[1]+q[1])/2,alongX:Math.abs(p[0]-q[0])<.01}}, // alongX: a string across it lies east-west
    square(x,z){return K(Math.floor((x/U+(W*S+2)/2-1)/S),Math.floor((-z/U-1)/S))},
    wall(gx,gz){const T=W*S+2,V=H*S+2;if(gx<0||gz<0||gx>=T||gz>=V)return false;const a=gx/S|0,b=gz/S|0,fx=gx%S,fz=gz%S;
      if(fx<2&&fz<2)return!(room.has(K(a,b))&&room.has(K(a-1,b))&&room.has(K(a,b-1))&&room.has(K(a-1,b-1)));
      if(fx<2)return a===0||a===W||!isOpen(K(a-1,b),K(a,b));
      if(fz<2)return b===0?a!==D.parts[0].enter:b===H?a!==D.parts.at(-1).exit:!isOpen(K(a,b-1),K(a,b));return false}};
  for(const q of parts){const p=q.p,r=rand(p.seed+77);q.path=path(q.start,q.end);
    q.dead=[];for(let b=q.r0;b<q.r1;b++)for(let a=0;a<W;a++){const k=K(a,b);if(near(k).length===1&&k!==q.start&&k!==q.end&&!room.has(k))q.dead.push(k)}
    // strings lie across passages on the way through, never beside a checkpoint, a puzzle or each other
    const L=q.path,ok=[];for(let i=2;i<L.length-1;i++)if(!room.has(L[i]))ok.push(i);const want=Math.min(p.traps.length,Math.floor((ok.length+1)/2));q.traps=[];
    for(let n=0;n<want;n++){const i=ok[Math.round((n+.5)*(ok.length-1)/want)];if(q.traps.some(t=>Math.abs(t.i-i)<2))continue;q.traps.push({i,from:L[i-1],to:L[i],kind:p.traps[n],...M.pass(L[i-1],L[i])})}
    // the star button waits in a dead end near the gate
    if(p.puzzle==='star'){const c=q.dead.filter(k=>!L.includes(k)).map(k=>[k,path(k,q.end).length]).filter(c=>c[1]>=(p.starFar?.[0]||4)&&c[1]<=(p.starFar?.[1]||9)).sort((x,y)=>x[1]-y[1]);q.star=c.length?c[c.length>>1][0]:null}
    // the sign with the colours stands where nobody can miss it, a few squares before the puzzle
    if(p.puzzle==='colours'){const f=L.findIndex(k=>room.has(k));q.sign=L[Math.max(1,f-2)]}
    q.first=p.room?L.findIndex(k=>room.has(k)):L.length-1;
    // junctions on the way: places where a clue helps
    q.turns=[];for(let i=1;i<q.first;i++)if(near(L[i]).length>2)q.turns.push(i);
    q.clues=q.turns.filter((_,n)=>r()<p.clues||n===0).map(i=>({i,at:L[i],to:L[i+1]}))}
  return M}
export function draw(M){ // a map in letters, for checking
  const o=[];const mark=new Map();for(const q of M.parts){q.path.forEach(k=>mark.set(k,'.'));q.dead.forEach(k=>mark.set(k,mark.get(k)==='.'?'.':'d'));if(q.star)mark.set(q.star,'*');if(q.sign)mark.set(q.sign,'S')}
  const T=new Map();for(const q of M.parts)for(const t of q.traps)T.set(M.E(t.from,t.to),t.kind[0]);
  for(let b=M.H-1;b>=0;b--){let l1='',l2='';for(let a=0;a<M.W;a++){const k=M.K(a,b),up=M.K(a,b+1),r=M.K(a+1,b);l1+='+'+(M.isOpen(k,up)||(b===M.H-1&&M.parts.at(-1).end===k)?' '+(T.get(M.E(k,up))||' ')+' ':'---');l2+=(a===0?'|':'')+' '+(mark.get(k)||(M.room.has(k)?'r':' '))+' '+(a<M.W-1?(M.isOpen(k,r)?(T.get(M.E(k,r))||' '):'|'):'|')}o.push(l1+'+',l2)}return o.join('\n')}
