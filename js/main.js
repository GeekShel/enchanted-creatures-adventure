// Starts the game, moves between places, and looks after hearts, wands, talking and saving.
import * as THREE from 'three';
import {Engine} from './engine.js';
import {furry_t} from './chars.js';
import {Audio3,setLoops} from './audio.js';
import {World} from './world.js';
import {Player} from './player.js';
import {View} from './view.js';
import {UI,$} from './ui.js';
import {Save,setting,fresh} from './save.js';
import {Pace} from './pace.js';
import {LEVELS,HEROES,RULES} from './data/levels.js';
import {LINES} from './data/lines.js';
import title from './places/title.js';import home from './places/home.js';import path from './places/path.js';import maze from './places/maze.js';import beast from './places/beast.js';
import farm from './places/farm.js';import house from './places/house.js';import cafe from './places/cafe.js';import palace from './places/palace.js';import puzzle from './places/puzzle.js';import chase from './places/chase.js';import ending from './places/ending.js';
import {Powers} from './powers.js';
import {setup,installed,installedFull,onSite,VERSION} from './app.js';
const PLACES={title,home,path,maze,beast,farm,house,cafe,palace,puzzle,chase,ending},v3=new THREE.Vector3();
const A=new Audio3();A.music=setting.get('music',true);A.sounds=setting.get('sounds',true);
const G={A,save:new Save(),level:LEVELS[0],place:'title',X:null,time:0,paused:false,busy:0};window.__game=G;
Object.defineProperty(G,'s',{get:()=>G.save.s||(G.blank??=fresh())});
const ui=G.ui=new UI(G);ui.tall=setting.get('view','wide')==='tall';ui.fit();
try{G.E=new Engine($('#c'),setting.get('quality','high'));G.E.tall=ui.tall}catch(e){$('#load b').textContent='This browser can’t show 3D here. Try opening the page in Chrome.';throw e}
const E=G.E,view=G.view=new View(E),powers=G.powers=new Powers(G);
// ------- waiting that stops with the menu open -------
const waits=new Set();G.wait=s=>new Promise(r=>waits.add({t:s,r}));
G.fade=f=>ui.fade(f);
// ------- moving between places -------
G.go=async(name,o={})=>{const me=++G.busy,P=PLACES[name],first=!G.X;if(!first&&!o.now)await ui.fade(()=>ui.load(true,P.name));else ui.load(true,P.name);if(me!==G.busy)return;
  if(G.X){G.X.alive=false;G.X.live=false;G.X.leave?.()}hush(true);waits.clear();ui.balls(null);ui.boss(null);ui.goal(null);ui.teach(null);ui.timer(null);powers.clear();$('#big').hidden=true;await new Promise(r=>setTimeout(r,40));G.place=name;const s=G.s;
  if(name!=='title'){s.place=name;if(s.cam?.p!==name)delete s.cam;if(o.cp!==undefined)s.cp=o.cp;else if(name!=='maze')s.cp=0;if(name==='beast'&&s.beast&&!s.done&&!G.skipTo)G.skipTo='shoe';G.save.keep()}
  const X=new World(G);X.mats=E.materials();X.scene=E.start(P.light);G.X=null;
  try{await P.build(X)}catch(e){console.error('build',name,e);window.__err=name+': '+e.message;throw e}if(me!==G.busy)return;
  if(P!==title){const H=HEROES[G.level.hero],c=await X.char(H.model);X.hero=c;const at=X.spawn(s.cp),k=o.keep;X.player=new Player(G,X,c,H);X.player.at(k?k[0]:at.x,k?k[1]:0,k?k[2]:at.z,k?k[3]:at.ry);view.snap(k?k[3]:at.ry);X.views??=P.views;
    // every place opens with its own camera (open, or its first view). What the player picks with the camera button stays until the next place, also after a lost heart or a reload
    const pick=s.cam?.k;view.set(X.views.includes(pick)?pick:P.open||X.views[0]);view.k=9;ui.viewName(view.kind)}else view.cut=true;
  if(me!==G.busy)return;X.ready=true;G.X=X;ui.controls({joy:1,jump:1,noCam:X.still});X.lay?.(ui.tall);E.resize();for(const c of X.chars)c.update(.016,G.time);step(.016);E.render();ui.play(name!=='title');ui.stats();$('#title').hidden=name!=='title';if(name==='title'){$('#cont').hidden=!G.save.any||G.s.done;$('#start').textContent=G.save.any?'New game':'Play'}ui.load(false);A.play(P.music);window.__ready=name;slowN=fastN=0;look=1.2;
  if(name!=='title')setTimeout(()=>{if(me===G.busy){X.live=true;X.begin?.()}},350)};
G.newGame=()=>{G.save.start();G.go('home')};G.title=()=>G.go('title');
// ------- hearts and wands -------
const refill=()=>{const s=G.s;if(s.meter>=RULES.wandsPerHeart&&s.hearts<RULES.hearts){s.meter-=RULES.wandsPerHeart;s.hearts++;A.fx('heartback');ui.stats();ui.pop('#hearts');G.say('maze-heart',{once:true})}};
G.wand=id=>{const s=G.s;s.got[id]=1;s.wands++;if(s.wands===G.level.beast.need){A.fx('found');G.X?.enough?.()}s.meter=Math.min(RULES.wandsPerHeart,s.meter+1);A.fx('wand',.7);ui.stats();ui.pop('#wands');refill();dirty=true};
// a wand for every ten seconds left in a timed game
G.bonus=n=>{if(!n)return;const s=G.s;s.wands+=n;s.meter=Math.min(RULES.wandsPerHeart,s.meter+n);A.fx('wand');ui.stats();ui.pop('#wands');refill();G.save.keep()};
G.fillHearts=()=>{const s=G.s;if(s.hearts>=RULES.hearts)return false;s.hearts=RULES.hearts;A.fx('heartback');ui.stats();ui.pop('#hearts');G.save.keep();return true};
// time ran out in a timed game: one heart. Answers true when that was the last one
G.loseHeart=()=>{const s=G.s;s.hearts--;s.hits++;ui.stats();ui.pop('#hearts');ui.hit();A.fx('heartlost');const out=s.hearts<=0;if(!out)refill();G.save.keep();return out};
G.hurt=async why=>{const X=G.X,p=X?.player,s=G.s;if(!p||p.lock||p.safe)return;p.lock++;p.v=[0,0];s.hearts--;s.hits++;ui.stats();ui.pop('#hearts');ui.hit();A.fx('heartlost');view.shake=.5;p.c.is('sad');const out=s.hearts<=0;if(!out)refill();G.save.keep();hush(true);
  const back=(cp)=>{const a=X.spawn(cp);p.at(a.x,0,a.z,a.ry);p.c.is('idle');view.snap(a.ry);p.safe=1.6};
  if(!out){if(why==='heads')G.say('beast-heads',{once:true});else G.say('maze-ouch',{once:s.hits>2});await G.wait(1.25);if(!X.alive)return;await ui.fade(()=>back(s.cp));p.lock--;return}
  G.say('lost',{force:true});await ui.ask('All three hearts are gone','Let’s go back to the start of the maze, with three fresh hearts.',[['Try again',1]]);if(!X.alive)return;s.hearts=RULES.hearts;s.cp=0;delete s.fight;G.save.keep();ui.stats();
  if(G.place==='maze'){await ui.fade(()=>back(0));ui.goal('Find the way through');p.lock--}else G.go('maze',{cp:0})};
// ------- talking -------
let queue=[],now=null;
function hush(all){if(all)queue=[];const q=now;now=null;A.hush();for(const c of G.X?.chars||[])c.talking=false;ui.bubble(null);q?.r()}
G.say=(id,o={})=>{const s=G.s,L=LINES[id];if(!L)return Promise.resolve();if(o.once){if(s.said[id])return Promise.resolve();s.said[id]=1;dirty=true}else s.said[id]=1;return new Promise(r=>{if(o.force)hush(true);for(const q of queue)q.r();queue=[{id,L,r,X:G.X}];if(!now)nextLine()})};
async function nextLine(){const q=queue.shift();if(!q||!G.X||q.X!==G.X){if(q){q.r();nextLine()}return}now=q;const L=q.L,c=G.X.who(L.w),p=G.X.player;if(c){if(L.a&&(c!==G.X.hero||(!p?.moving&&!p?.own&&p?.ground!==false)))c.is(L.a);c.smile=L.m??0;c.talking=true}if(!L.quiet)ui.bubble(L);
  const done=()=>{if(now!==q)return;if(c)c.talking=false;G.wait(.55).then(()=>{if(now!==q)return;if(c===G.X?.hero&&c.state===L.a&&!p?.own)c.is('idle');if(c?.rest&&c.state===L.a)c.is(c.rest);now=null;ui.bubble(null);q.r();nextLine()})};
  if(L.roar){A.roar();view.shake=1.4;await G.wait(1.5);if(now!==q)return}
  const ok=await A.say(L.f,done);if(!ok)G.wait(.9+L.t.length*.058).then(done)}
$('#bubble').onclick=()=>{if(now){const q=now,w=G.X?.who(q.L.w);now=null;if(w?.rest&&w.state===q.L.a)w.is(w.rest);A.hush();for(const c of G.X?.chars||[])c.talking=false;if(G.X?.hero&&G.X.hero.state===q.L.a&&!G.X.player?.own)G.X.hero.is('idle');ui.bubble(null);q.r();nextLine()}};
// ------- touch: left thumb stick, right thumb jump, drag anywhere else to look -------
const P=()=>G.X?.player;let dirty=false;
{const j=$('#joy'),k=j.querySelector('i');let id=null,c0=null;const mv=e=>{const[a,b]=ui.pt(e);let x=(a-c0[0])/c0[2],y=(b-c0[1])/c0[2];const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}k.style.transform=`translate(${x*56}%,${y*56}%)`;const p=P();if(p){p.stick=l>.16?[x,y]:null;if(l>.3&&!p.lock)ui.taught('stick')}};
 const down=e=>{A.start();if(id!==null)return;e.preventDefault();id=e.pointerId;$('#thumb').setPointerCapture(id);const s=$('#stage').getBoundingClientRect(),r=j.getBoundingClientRect(),m=ui.pt({clientX:r.left+r.width/2,clientY:r.top+r.height/2}),t=ui.pt(e),R=j.offsetWidth*.42;
   // the stick may be a little off the middle: it starts where the thumb lands if that is close by
   c0=[m[0],m[1],R];if(Math.hypot(t[0]-m[0],t[1]-m[1])>j.offsetWidth*.62){c0=[t[0],t[1],R];j.style.translate=`${t[0]-m[0]}px ${t[1]-m[1]}px`}mv(e)};
 const up=e=>{if(e.pointerId!==id)return;id=null;k.style.transform='';j.style.translate='';const p=P();if(p)p.stick=null};
 const t=$('#thumb');t.onpointerdown=down;t.onpointermove=e=>{if(e.pointerId===id)mv(e)};t.onpointerup=t.onpointercancel=t.onlostpointercapture=up;G.dropStick=()=>{if(id!==null)up({pointerId:id})}}
const jump=()=>{A.start();const p=P();if(p&&!G.paused){p.jump();if(ui.teachOn==='jump'||(ui.teachOn==='both'&&p.stick))setTimeout(()=>ui.teach(null),500)}};$('#jump').onpointerdown=e=>{e.preventDefault();jump()};$('#jump').onclick=e=>{if(e.detail===0)jump()};
{const c=$('#look');let id=null,l=null,mv=0;c.onpointerdown=e=>{A.start();if(id!==null)return;id=e.pointerId;c.setPointerCapture(id);l=ui.pt(e);mv=0};c.onpointermove=e=>{if(e.pointerId!==id||!G.X?.player)return;const n=ui.pt(e);mv+=Math.abs(n[0]-l[0])+Math.abs(n[1]-l[1]);if(!G.X.still)view.turn(n[0]-l[0],n[1]-l[1]);l=n};c.onpointerup=c.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;if(e.type==='pointerup'&&mv<16&&!G.paused)G.X?.tap?.(...ui.pt(e))}}
// these act on finger down, because a tap right after a swipe may give no click
const press=(q,f)=>{const b=$(q);b.onpointerdown=e=>{e.preventDefault();f()};b.onclick=e=>{if(e.detail===0)f()}};
for(const[q,f]of[['#act',()=>G.X?.act?.()],['#bomb',()=>G.X?.boom?.()],['#hint',()=>G.X?.hint?.()],['#mleft',()=>G.X?.squeeze?.(0)],['#mright',()=>G.X?.squeeze?.(1)],['#speed',()=>powers.press('speed')],['#water',()=>powers.press('water')],['#spark',()=>powers.press('spark')]])press(q,()=>{A.start();if(!G.paused)f()});
press('#camb',()=>{A.start();A.fx('tap',.6);const o=G.X?.views;if(!o||G.X.shot)return;const k=o[(o.indexOf(view.kind)+1)%o.length];view.set(k);G.s.cam={p:G.place,k};dirty=true;look=Math.min(look,.9);if(k!=='above'&&k!=='room')view.fy=G.X.player.c.g.rotation.y;ui.viewName(k)});
// arrow keys and space help when testing on a computer
{const K=new Set(),ks=()=>{const p=P();if(!p)return;const x=(K.has('ArrowRight')?1:0)-(K.has('ArrowLeft')?1:0),y=(K.has('ArrowDown')?1:0)-(K.has('ArrowUp')?1:0),l=Math.hypot(x,y);p.stick=l?[x/l,y/l]:null;if(l)ui.taught('stick')};addEventListener('keydown',e=>{if(e.key==='Escape')return menu($('#menu').hidden);if(e.target.closest?.('#menu,#cardwrap,#title'))return;if(/^Arrow/.test(e.key)){K.add(e.key);ks()}else if(e.key===' '){e.preventDefault();if(!e.repeat)jump()}});addEventListener('keyup',e=>{if(K.delete(e.key))ks()})}
// ------- title and menu -------
$('#start').onclick=async()=>{A.start();A.fx('tap',.6);if(G.save.any&&!G.s.done){const v=await ui.ask('Start a new game?','Your saved game will be replaced.',[['New game',1],['Keep my game',0,'two']]);if(!v)return}G.newGame()};
$('#cont').onclick=()=>{A.start();A.fx('tap',.6);G.go(G.s.place,{cp:G.s.cp})};$('#hi').onclick=async()=>{A.start();if(now)return;await G.say('title-0');G.say('title-1')};
const menu=on=>{$('#menu').hidden=!on;G.paused=on;$('#gear').setAttribute('aria-expanded',on);$('#gohome').hidden=G.place==='title';if(on){G.dropStick();$('#close').focus({preventScroll:true})}if(A.on)on?A.vg.gain.setTargetAtTime(0,A.c.currentTime,.03):A.apply()};G.menu=menu;
press('#gear',()=>{A.start();A.fx('tap',.6);menu($('#menu').hidden)});$('#close').onclick=()=>{A.start();menu(false)};$('#gohome').onclick=()=>{menu(false);G.title()};
const sw=()=>{for(const k of['music','sounds'])document.querySelector(`[data-s=${k}]`).setAttribute('aria-checked',A[k])};sw();document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{A.start();const k=b.dataset.s;A[k]=!A[k];setting.put(k,A[k]);A.apply();if(k==='sounds'&&!A.sounds)A.hush();if(k==='sounds')A.vg?.gain.setTargetAtTime(0,A.c.currentTime,.03);sw()});
const qm=()=>document.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===E.q));qm();
const setQ=G.setQ=q=>{if(q===E.q&&!E.care)return;const p=P();E.care=0;E.setQuality(q);qm();return G.go(G.place,{now:true,cp:G.s.cp,keep:p&&!PLACES[G.place].noKeep?[p.pos.x,Math.max(0,p.pos.y),p.pos.z,p.c.g.rotation.y]:null})};document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{setting.put('quality',b.dataset.q);menu(false);setQ(b.dataset.q)});
// ------- the view: sideways or upright. The phone's own screen is held that way where it is allowed (full screen, or installed), and otherwise the stage is turned -------
const hold=async()=>{try{await Promise.race([screen.orientation.lock(ui.tall?'portrait':'landscape'),new Promise(r=>setTimeout(r,1200))])}catch{}};
const vm=()=>document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.view==='tall')===ui.tall));vm();
let turning=false;const setView=G.setView=async v=>{const tall=v==='tall';if(turning||tall===ui.tall)return;turning=true;setting.put('view',v);G.dropStick();const was=G.paused;G.paused=true;
  await ui.fade(async()=>{ui.tall=E.tall=tall;vm();if(isFull()||installed)await hold();fit(true)});G.paused=was;turning=false};document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{A.start();menu(false);setView(b.dataset.view)});
// ------- full screen: asked for on the first tap, and by its own button. The app around the page may say no. -------
const isFull=()=>installedFull||!!(document.fullscreenElement||document.webkitFullscreenElement);
const goFull=async()=>{const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(isFull())return true;if(!f)return false;try{await Promise.race([f.call(d,{navigationUI:'hide'}),new Promise((_,no)=>setTimeout(no,1500))])}catch{}if(!isFull())return false;fullUI();await hold();return true};
const fullUI=()=>{const f=isFull();document.body.classList.toggle('full',f);const b=$('#full');if(b)b.textContent=f?'Leave full screen':'Full screen'};
const askFull=async()=>{A.start();if(await goFull())return;menu(false);G.paused=true;await ui.ask('Full screen is not allowed here',onSite?'Add the game to your home screen from the browser’s menu, and open it from there.':'The app you opened this in keeps its own bars around the game. Open the same page in Chrome, then press this button again.',[['OK',1]]);G.paused=false};
if(installedFull||(installed&&!document.documentElement.requestFullscreen)){$('#fs').remove();$('#full').remove();hold()}
else{$('#full').onclick=()=>isFull()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):askFull();$('#fs').onclick=askFull}
for(const e of document.querySelectorAll('.ver'))e.textContent='Version '+VERSION;setup($('#install'),()=>G.place==='title'&&!A.on);
// a touch counts as a tap for the browser only when the finger lifts
{let tries=0;const first=e=>{if(isFull()||tries>1||e.target.closest?.('#fs,#full'))return;tries++;goFull()};document.addEventListener('click',first,true);document.addEventListener('pointerup',first,true)}
// ------- every frame -------
function step(dt){G.time+=dt;furry_t.value=G.time;const X=G.X,lv=A.level();if(!X)return;for(const w of[...waits]){w.t-=dt;if(w.t<=0){waits.delete(w);w.r()}}
  if(X.live&&!G.s.done)G.s.time+=dt;X.player?.update(dt);for(const c of X.chars){c.loud=c.talking?(A.voice?lv:Math.max(0,Math.sin(G.time*13)*.4+Math.sin(G.time*7.3)*.35)):0;c.update(dt,G.time)}X.step(dt,G.time);view.update(dt,X,G.time);powers.step(dt);if(X.player){const f=PLACES[G.place].sunAt;f?E.sunAt(...f):E.sunAt(X.player.pos.x+Math.sin(view.fy)*3,X.player.pos.z+Math.cos(view.fy)*3);ui.placeBalls(E,v3)}}
// ------- if the phone takes the drawing surface away, or the picture breaks, put it right -------
let look=9,lostAt=-1e9;const where=()=>{const p=P();return p&&!PLACES[G.place].noKeep?[p.pos.x,Math.max(0,p.pos.y),p.pos.z,p.c.g.rotation.y]:null};
let hiddenAt=-1e9;
E.onlost=async()=>{if(G.fixing)return;G.fixing=true;const keep=where(),t=performance.now(),away=document.hidden||t-hiddenAt<4000;G.save.keep();ui.load(true,'Fixing the picture…');G.lostCount=(G.lostCount||0)+1;
  if(!away){const again=t-lostAt<30000;lostAt=t;if(E.care<2)E.care++;else if(again&&E.q!=='low')E.q=E.q==='high'?'medium':'low'}
  while(document.hidden)await new Promise(r=>setTimeout(r,300));await new Promise(r=>setTimeout(r,700));
  try{E.setQuality(E.q);qm();G.fixing=false;await G.go(G.place,{now:true,cp:G.s.cp,keep})}catch(e){console.warn('no new picture',e);G.fixing=true;ui.load(false);await ui.ask('The picture stopped','Your game is saved. Open it again to go on.',[['Open again',1]]);location.reload()}};
let last=performance.now(),slowN=0,fastN=0,keepT=0;const auto=()=>setting.get('quality',null)===null;
const pace=G.pace=new Pace();
function loop(t){requestAnimationFrame(loop);if(!pace.draw(t))return;const raw=(t-last)/1000;last=t;if(window.__still||document.hidden)return;if(G.paused){return}const dt=Math.min(.05,raw);if(G.fixing)return;step(dt);if(G.X){E.render();look-=dt;if(look<0){look=12;if(E.check(G.fullCheck!==false)){G.repairs=(G.repairs||0)+1;look=1}}}G.frames=(G.frames||0)+1;keepT+=dt;if(keepT>4&&dirty){keepT=0;dirty=false;G.save.keep()}
  // keeps it smooth: a slow phone first gets a softer picture, then the next setting down
  if(raw<.5&&G.X){raw>.030?slowN++:fastN++;if(slowN+fastN>110){if(slowN>70){if(E.scale>.7){E.scale=Math.max(.65,E.scale-.15);E.resize()}else if(auto()&&E.q!=='low')setQ(E.q==='high'?'medium':'low')}slowN=fastN=0}}}
const fit=force=>{const w=ui.w,h=ui.h;ui.fit();if(force===true||w!==ui.w||h!==ui.h){E.resize();view.cut=true;look=Math.min(look,.9);
  // the drawing surface is empty after a new size: draw again at once, also while the menu is open
  const X=G.X;if(X&&!G.fixing){X.lay?.(ui.tall);view.update(0,X,G.time);if(X.player)ui.placeBalls(E,v3);E.render()}}};G.fit=fit;const refit=()=>{fit();setTimeout(fit,250);setTimeout(fit,900)};addEventListener('resize',fit);addEventListener('orientationchange',refit);try{screen.orientation.addEventListener('change',refit)}catch{}window.visualViewport?.addEventListener('resize',fit);for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,()=>{fullUI();refit()});
addEventListener('pagehide',()=>G.save.keep());document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=performance.now();G.save.keep();G.dropStick();A.c?.suspend()}else{A.c?.resume();last=hiddenAt=performance.now()}});document.addEventListener('contextmenu',e=>e.preventDefault());
G.tick=(sec,draw)=>{for(let t=0;t<sec-1e-6;t+=1/60)step(1/60);if(draw!==false)E.render();return[E.r.info.render.triangles,E.r.info.render.calls]};
fetch('audio/loops.json').then(r=>r.json()).then(setLoops).catch(()=>{}).finally(()=>Promise.all([document.fonts?.load('400 20px Lilita'),document.fonts?.load('700 20px Baloo'),document.fonts?.load('500 20px Baloo')]).catch(()=>{}).finally(()=>{G.go('title');requestAnimationFrame(loop)}));
