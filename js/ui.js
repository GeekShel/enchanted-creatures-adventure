// Everything drawn on top of the 3D picture: hearts, wands, bubbles, buttons and the menu.
import {NAMES} from './data/lines.js';
import {RULES} from './data/levels.js';
import {VIEW_NAMES} from './view.js';
export const $=s=>document.querySelector(s);
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6C5 15.4 2.4 12 2.4 8.4 2.4 5.5 4.6 3.4 7.3 3.4c1.9 0 3.600 1 4.700 2.700 1.100-1.700 2.800-2.700 4.700-2.700 2.700 0 4.900 2.100 4.900 5 0 3.600-2.600 7-9.600 12.200z"/><path class="hi" d="M5.200 8.300c0-1.500 1-2.500 2.300-2.500"/></svg>';
export class UI{
  constructor(G){this.G=G;this.teachOn=null;this.tall=false}
  // The game is played sideways or upright (this.tall), as chosen in the menu. When the screen itself is held the other way, the stage is turned, so the game
  // always fills the screen. Touches are turned the same way. turn: 0, 1 (a quarter to the right) or -1 (to the left).
  fit(){const W=innerWidth,H=innerHeight,T=this.tall,s=$('#stage'),c=document.body.classList,off=H>W!==T&&W!==H,mouse=off&&T&&!!globalThis.matchMedia?.('(hover:hover) and (pointer:fine)').matches;
    // upright on a computer: a column in the middle of the window. On a phone lying on its side the top of the phone is at the left, or at the right the other way round
    const r=this.turn=!off||mouse?0:T&&globalThis.screen?.orientation?.angle!==270?-1:1;this.rot=r!==0;this.w=r?H:mouse?Math.round(H*.6):W;this.h=r?W:H;this.ox=mouse?(W-this.w)/2|0:0;
    c.toggle('rot',r===1);c.toggle('tor',r===-1);c.toggle('tall',T);s.style.width=this.w+'px';s.style.height=this.h+'px';s.style.transform=r===1?`translateX(${W}px) rotate(90deg)`:r?`translateY(${H}px) rotate(-90deg)`:this.ox?`translateX(${this.ox}px)`:''}
  pt(e){return this.turn===1?[e.clientY,innerWidth-e.clientX]:this.turn?[innerHeight-e.clientY,e.clientX]:[e.clientX-(this.ox||0),e.clientY]}
  play(on){document.body.classList.toggle('play',on)}
  stats(){const s=this.G.s;if(!s)return;const n=RULES.wandsPerHeart;$('#hearts').innerHTML=Array.from({length:RULES.hearts},(_,i)=>`<i class="${i<s.hearts?'':'off'}">${HEART}</i>`).join('');$('#hearts').setAttribute('aria-label',s.hearts+' hearts');$('#wn').textContent=s.wands;$('#fill').style.width=Math.min(1,s.meter/n)*100+'%';$('#wands').classList.toggle('full',s.meter>=n)}
  pop(q){const e=$(q);e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
  goal(t,ticks,meter){this.meter(meter);const g=$('#goal');this.goalText=t;g.hidden=!t;if(t){g.querySelector('span').textContent=t;$('#ticks').innerHTML=(ticks||[]).map(k=>`<i class="${k?'on':''}"></i>`).join('')}}
  bubble(L){const b=$('#bubble');b.hidden=!L;document.body.classList.toggle('talking',!!L);if(!L)return;b.querySelector('b').textContent=L.note?'The Princess’s note':NAMES[L.w]||L.w;const p=b.querySelector('p');p.textContent=L.t;b.dataset.w=L.w;b.classList.toggle('note',!!L.note)}
  big(t,s=1){const e=$('#big');e.textContent=t;e.hidden=false;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');clearTimeout(this.bt);this.bt=setTimeout(()=>{e.hidden=true},s*1000)}
  // small moving hints for the first steps
  teach(k){this.teachOn=k;$('#joy').classList.toggle('teach',k==='stick'||k==='both');$('#jump').classList.toggle('teach',k==='jump'||k==='both');const t=$('#tip');t.hidden=!k;t.textContent={stick:'Push the stick to walk',jump:'Press Jump',both:'Push the stick and press Jump together'}[k]||''}
  taught(k){if(this.teachOn===k)this.teach(null)}
  load(on,name){document.body.classList.toggle('loading',on);$('#bar').style.width='6%';this.lp=.06;if(name)$('#load b').textContent=name}
  tick(){this.lp+=(.96-this.lp)*.09;$('#bar').style.width=this.lp*100+'%'}
  async fade(f,ms=260){const e=$('#fade');e.classList.add('on');await new Promise(r=>setTimeout(r,ms));await f();await new Promise(r=>setTimeout(r,70));e.classList.remove('on')}
  hit(){const e=$('#hit');e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
  balls(list,f){const b=$('#balls');b.innerHTML='';this.ballList=list;if(!list)return;list.forEach((q,i)=>{const k=document.createElement('button');k.type='button';k.append(Object.assign(document.createElement('span'),{textContent:q.name}));k.dataset.ball=q.id;k.style.setProperty('--c',q.glow);k.onpointerdown=e=>{e.preventDefault();f(i)};k.onclick=e=>{if(e.detail===0)f(i)};b.append(k)});this.placeBalls(this.G.E,this.G.X.player.pos.clone())}
  placeBalls(E,v){if(!this.ballList)return;[...$('#balls').children].forEach((k,i)=>{v.copy(this.ballList[i].m.position).project(E.camera);k.style.left=(v.x*.5+.5)*this.w+'px';k.style.top=(-v.y*.5+.5)*this.h+'px'})}
  ask(title,text,btns){return new Promise(r=>{const c=$('#card');c.querySelector('h2').textContent=title;c.querySelector('p').textContent=text;const q=c.querySelector('.btns');q.innerHTML='';for(const[t,v,k]of btns){const b=document.createElement('button');b.type='button';b.textContent=t;b.className='big'+(k?' '+k:'');b.onclick=()=>{$('#cardwrap').hidden=true;this.G.A.fx('tap',.6);r(v)};q.append(b)}$('#cardwrap').hidden=false})}
  // the Princess's shoe: the forest is done, and the farm is next
  async shoe(){const G=this.G;await G.wait(3.4);if(G.place!=='beast')return;const s=G.s;await this.ask('You found the Princess’s shoe!',`You have ${s.wands} magic wands. Now Sarah goes to the farm.`,[['Go to the farm',1]]);if(G.place==='beast')G.go('farm',{cp:0})}
  async end(){const G=this.G,s=G.s;await G.wait(3);if(G.place!=='ending')return;const n=Math.max(1,Math.round(s.time/60)),v=await this.ask('Sunset is home!',`You finished level one with ${s.wands} magic wands, in ${n===1?'1 minute':n+' minutes'}. Well done!`,[['Play again','again'],['Title','title','two']]);if(v==='again')G.newGame();else G.title()}
  // the beast's health, at the bottom between the two thumbs
  boss(v,o={}){const b=$('#boss');b.hidden=v==null;if(v==null)return;b.querySelector('i').style.width=v+'%';b.classList.toggle('heal',!!o.heal);b.classList.toggle('low',v<=25);b.setAttribute('aria-valuenow',Math.round(v));if(o.hit){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}}
  // which thumbs' buttons are there: {joy,jump,act,bomb,milk,hint,cam}
  controls(o){if(!o.joy)this.G.dropStick?.();$('#joy').hidden=$('#thumb').hidden=!o.joy;for(const k of['jump','act','bomb','hint'])$('#'+k).hidden=!o[k];$('#mleft').hidden=$('#mright').hidden=!o.milk;$('#camb').hidden=!!o.noCam||(this.G.X?.views||[]).length<2}
  // the clock of a timed game, at the left under the hearts
  timer(t,total){const e=$('#timer');e.hidden=t==null;document.body.classList.toggle('timed',t!=null);if(t==null){this.lastN=-1;return}const n=Math.max(0,Math.ceil(t));e.style.setProperty('--p',Math.max(0,t/total));if(n===this.lastN)return;this.lastN=n;const b=e.querySelector('b');b.textContent=n>=60?`${n/60|0}:${String(n%60).padStart(2,'0')}`:n;b.classList.toggle('long',n>=60);e.classList.toggle('hurry',n<=10);if(n<=10&&n>0)this.G.A.fx('tick',.8)}
  milk(side,nope){for(const[i,q]of[[0,'#mleft'],[1,'#mright']]){const b=$(q);b.classList.toggle('next',side<0?i===0:side!==i);b.classList.toggle('done',side===i);if(nope&&side===i){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope')}}}
  meter(v){const g=$('#mb');g.parentNode.hidden=v==null;if(v!=null)g.style.width=v*100+'%'}
  viewName(k){$('#camb').setAttribute('aria-label','Switch the camera. Now: '+VIEW_NAMES[k])}
}
