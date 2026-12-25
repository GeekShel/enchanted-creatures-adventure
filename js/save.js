// Progress and settings are kept on this device only. No account, and nothing is sent anywhere.
const get=(k,d)=>{try{const v=localStorage.getItem('eca-game-'+k);return v===null?d:JSON.parse(v)}catch{return d}},put=(k,v)=>{try{localStorage.setItem('eca-game-'+k,JSON.stringify(v))}catch{}};
export const setting={get:(k,d)=>get('set-'+k,d),put:(k,v)=>put('set-'+k,v)};
export const fresh=()=>({v:1,level:'level1',place:'home',cp:0,hearts:3,wands:0,meter:0,got:{},gates:{},said:{},clues:{},hits:0,time:0,done:false,open:{}});
export class Save{
  constructor(){const s=get('progress',null);this.s=s&&s.v===1?{...fresh(),...s}:null;
    // the first test of level one stopped after the shoe: those players go on at the farm
    if(this.s?.done&&this.s.place==='beast'){Object.assign(this.s,{done:false,place:'farm',cp:0,beast:1});this.keep()}}
  get any(){return!!this.s} start(){this.s=fresh();this.keep()} keep(){if(this.s)put('progress',this.s)}
}
