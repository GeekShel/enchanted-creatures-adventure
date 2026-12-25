// Draws at most about 60 pictures a second, evenly spaced, to save battery. Phones with a fast screen (90, 120, 144 times a second)
// would otherwise do up to twice the work for almost no visible gain. Only whole steps of the screen are used: every 2nd at 120, so the motion stays even.
export class Pace{
  constructor(){this.gaps=[];this.last=-1e9;this.prev=0;this.r=16.7}
  // t: the time the browser gives each screen refresh. Answers true when this one should be drawn.
  draw(t){const g=t-this.prev;this.prev=t;if(g>3&&g<100){this.gaps.push(g);if(this.gaps.length>=24){const s=this.gaps.sort((a,b)=>a-b);this.r=s[s.length>>2];this.gaps=[]}}
    const hz=1000/this.r,k=hz<=80?1:Math.ceil(hz/62);if(t>this.last&&t-this.last<k*this.r-this.r*.45)return false;this.last=t;return true}
}
