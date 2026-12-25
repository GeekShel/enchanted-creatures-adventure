// The timed games share one way of playing: a card to start, a clock, wands for the time left, and one heart when the time is up.
import {RULES} from './data/levels.js';
const many=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
/* D={name,how,time,total,start(),stop(won),goal(n),win(),place,free}
   place: what the last lost heart starts again, for example ['farm','the farm']. free: no heart is lost (the sky chase) */
export function timed(X,D){const Q=X.G,ui=Q.ui,A=Q.A,g=X.mini={on:false,t:D.time,n:0,tries:0};
  const stop=won=>{g.on=false;Q.dropStick();D.stop?.(won);ui.timer(null)};
  g.ask=async()=>{ui.goal(null);await ui.ask(D.name,D.how,[['Start',1]]);if(X.alive)g.begin()};
  g.begin=()=>{g.t=D.time;g.n=0;g.tries++;g.on=true;A.fx('wand');D.start();ui.timer(g.t,D.time);D.goal(0)};
  g.add=()=>{if(!g.on)return;g.n++;D.goal(g.n);if(g.n>=D.total){const left=Math.ceil(g.t),b=Math.floor(g.t/RULES.bonusEvery);stop(true);g.left=left;A.fx('win');ui.goal(null);ui.big('You did it!',1.5);if(b)Q.wait(.8).then(()=>X.alive&&Q.bonus(b));D.win()}};
  g.lose=async()=>{stop(false);ui.goal(null);if(D.free)return D.free();const out=Q.loseHeart(),h=Q.s.hearts;X.player.c.is(X.player.own?X.player.c.state:'sad');Q.say(out?'lost':'time-up',{force:true});
    if(!out){await ui.ask('The time is up!',`You lose a heart. ${many(h,'heart')} left.`,[['Try again',1]]);if(X.alive)g.begin();return}
    await ui.ask('All three hearts are gone',`Let’s start ${D.place[1]} again, with three fresh hearts.`,[['Start again',1]]);if(!X.alive)return;Q.s.hearts=RULES.hearts;Q.save.keep();Q.go(D.place[0],{cp:0})};
  X.on(dt=>{if(!g.on)return;g.t-=dt;ui.timer(g.t,D.time);if(g.t<=0)g.lose()});return g}
