// Music, voices and sound effects. Nothing plays until the first tap, because phones block it.
const F=n=>`audio/${n}.mp3`;
export class Audio3{
  constructor(){this.music=true;this.sounds=true;this.buf={};this.track=null;this.voice=null;this.loud=0;this.on=false}
  start(){if(this.on){this.c.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C();this.out=c.createDynamicsCompressor();this.out.threshold.value=-10;this.out.ratio.value=4;this.out.connect(c.destination);
    this.mg=c.createGain();this.duck=c.createGain();this.sg=c.createGain();this.vg=c.createGain();this.an=c.createAnalyser();this.an.fftSize=512;this.mg.connect(this.duck).connect(this.out);this.sg.connect(this.out);this.vg.connect(this.an).connect(this.out);this.data=new Float32Array(512);this.on=true;this.apply();c.resume?.();if(this.want)this.play(this.want)}
  apply(){if(!this.on)return;const t=this.c.currentTime;this.mg.gain.setTargetAtTime(this.music?.5:0,t,.08);this.sg.gain.setTargetAtTime(this.sounds?.8:0,t,.03);this.vg.gain.setTargetAtTime(this.sounds?1.15:0,t,.03)}
  get(n){return this.buf[n]??=fetch(F(n)).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(b=>this.c.decodeAudioData(b)).catch(()=>{delete this.buf[n];return null})}
  async play(name){this.want=name;if(!this.on||this.track?.name===name)return;const old=this.track,c=this.c;const me=this.track={name};if(old?.g){old.g.gain.setTargetAtTime(0,c.currentTime,.35);old.s.stop(c.currentTime+2)}const b=await this.get('m/'+name);if(!b||this.track!==me)return;
    const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.loopStart=.25;s.loopEnd=.25+(LOOPS[name]||b.duration-.5);g.gain.value=0;g.gain.setTargetAtTime(1,c.currentTime,.3);s.connect(g).connect(this.mg);s.start(0,.25);me.s=s;me.g=g}
  async fx(name,vol=1){if(!this.on||!this.sounds)return;const b=await this.get('s/'+name);if(!b)return;const s=this.c.createBufferSource(),g=this.c.createGain();s.buffer=b;g.gain.value=vol;s.connect(g).connect(this.sg);s.start();return s}
  // the roar stands on its own: the music steps back while it plays
  async roar(){if(!this.on||!this.sounds)return;this.duck.gain.setTargetAtTime(.12,this.c.currentTime,.05);const s=await this.fx('roar',1.25);if(!s){this.duck.gain.setTargetAtTime(1,this.c.currentTime,.2);return}s.onended=()=>{if(!this.voice)this.duck.gain.setTargetAtTime(1,this.c.currentTime,.4)}}
  hush(){this.token=null;if(this.voice){try{this.voice.stop()}catch{}this.voice=null}if(this.on)this.duck.gain.setTargetAtTime(1,this.c.currentTime,.25)}
  async say(name,end){this.hush();const tk=this.token={};if(!this.on||!this.sounds)return false;const b=await this.get('v/'+name);if(this.token!==tk)return true;if(!b)return false;const s=this.voice=this.c.createBufferSource();s.buffer=b;s.connect(this.vg);s.onended=()=>{if(this.voice===s){this.voice=null;this.duck.gain.setTargetAtTime(1,this.c.currentTime,.3);end?.()}};this.duck.gain.setTargetAtTime(.38,this.c.currentTime,.08);s.start();return true}
  // a soft bell for the musical mushrooms and small rewards, made on the spot
  bell(f,vol=.5,d=.9){if(!this.on||!this.sounds)return;const c=this.c,t=c.currentTime;for(const[k,g]of[[1,1],[2,.4],[3.01,.18],[4.8,.07]]){const o=c.createOscillator(),q=c.createGain();o.frequency.value=f*k;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vol*g,t+.008);q.gain.exponentialRampToValueAtTime(.0008,t+d/(1+.5*k));o.connect(q).connect(this.sg);o.start(t);o.stop(t+d+.1)}}
  level(){if(!this.voice||!this.on)return this.loud=0;this.an.getFloatTimeDomainData(this.data);let e=0;for(const v of this.data)e+=v*v;const l=Math.min(1,Math.sqrt(e/512)*5.2);return this.loud+=(l-this.loud)*(l>this.loud?.7:.35)}
}
export let LOOPS={};export const setLoops=l=>{LOOPS=l};
