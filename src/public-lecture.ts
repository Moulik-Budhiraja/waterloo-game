import {copy} from './things/localized-text-system/screen.ts'
// A short silent chalk talk for the Theatre of Ideas. Units are scaled to
// the screen. The orbit uses equal time intervals, and the lens diagram
// uses Einstein radii so the lens equation has no dimensional parameters.
const tau=Math.PI*2
const white='#fff9ee',amber='#ffb54b',blue='#7ce7ff',grey='#b3bfcd',coral='#fc7661'
export function orbitalHeading(t:number,e=.62){
  const m=t%tau
  let a=m
  for(let j=0;j<7;j++)a-=(a-e*Math.sin(a)-m)/(1-e*Math.cos(a))
  return a
}
export const lensPair=(b:number)=>[(b+Math.hypot(b,2))*.5,(b-Math.hypot(b,2))*.5]
export function talk(g:CanvasRenderingContext2D,n:number,t:number){
  const label=(s:string,x:number,y:number,size:number,col=white,bold=false)=>{
    g.font=(bold?'bold ':'')+size+'px Arial'
    g.fillStyle=col;g.fillText(s,x,y)
  }
  const round=(x:number,y:number,r:number,c:string,h=0)=>{
    g.beginPath();g.arc(x,y,r,0,tau)
    if(h){g.lineWidth=h;g.strokeStyle=c;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  const line=(x:number,y:number,u:number,v:number,c:string,w=2)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  const star=(x:number,y:number,r:number,c:string)=>{
    const light=g.createRadialGradient(x,y,0,x,y,r*4)
    light.addColorStop(0,c);light.addColorStop(.24,c+'a8');light.addColorStop(1,c+'00')
    g.fillStyle=light;g.fillRect(x-r*4,y-r*4,r*8,r*8)
    round(x,y,r,white)
  }
  g.fillStyle='#0e1623';g.fillRect(0,0,1024,544)
  const wash=g.createRadialGradient(752,267,34,752,267,379)
  wash.addColorStop(0,'#1d3a55');wash.addColorStop(1,'#0e1623')
  g.fillStyle=wash;g.fillRect(0,0,1024,544)
  for(let k=2;k<170;k++){
    round(416+Math.abs(Math.sin(k*627))*585,28+Math.abs(Math.cos(k**2))*489,.35+k%9*.098,k%7===0?'#c8dce6':'#73859c')
  }
  g.lineCap='round'
  label(copy('display.public-lecture.perimeter-institute'),48,56,20,white,true)
  line(48,83,366,83,'#486175',2)
  label([copy('display.public-lecture.motion'),copy('display.public-lecture.light'),copy('display.public-lecture.spacetime')][n],48,134,20,amber,true)
  label([copy('display.public-lecture.elliptical'),copy('display.public-lecture.bending'),copy('display.public-lecture.a-binary')][n],45,213,58,white,true)
  label([copy('display.public-lecture.orbits'),copy('display.public-lecture.starlight'),copy('display.public-lecture.inspiral')][n],45,273,58,white,true)
  const note=(a:string,b:string,c:string)=>{
    label(a,48,342,25,grey);label(b,48,378,25,grey);label(c,48,479,22,blue,true)
  }
  if(n===0){
    note(copy('display.public-lecture.equal-areas-are-swept'),copy('display.public-lecture.out-in-equal-times'),copy('display.public-lecture.kepler-s-second-law'))
    const e=.62,a=259,b=a*Math.sqrt(1-e*e),cx=710,cy=275,f=cx+a*e
    const p=(m:number):[number,number]=>{
      const u=orbitalHeading(m,e)
      return [cx+a*Math.cos(u),cy-b*Math.sin(u)]
    }
    g.beginPath();g.ellipse(cx,cy,a,b,0,0,tau);g.lineWidth=2;g.strokeStyle='#8caabd';g.stroke()
    const m=t*.594
    for(const offset of [0,Math.PI]){
      g.beginPath();g.moveTo(f,cy)
      for(let k=0;k<=45;k++)g.lineTo(...p(m+offset-.58*k/45))
      g.closePath();g.fillStyle=offset?'#f8b65d79':'#4cbce19e';g.fill()
      line(f,cy,...p(m+offset),offset?amber:blue)
    }
    star(f,cy,14,amber);star(...p(m),7,blue);round(...p(m+Math.PI),5,amber)
  }else if(n===1){
    note(copy('display.public-lecture.a-mass-can-make-one'),copy('display.public-lecture.star-appear-twice'),copy('display.public-lecture.gravitational-lensing'))
    const x=713,y=272,r=121,u=.992*Math.sin(t*.642),v=.095*Math.cos(t*.642),b=Math.hypot(u,v)
    round(x,y,r,'#95b7cc',1.6)
    round(x,y,39,'#0e1623');round(x,y,39,amber,3.68)
    line(x-213,y,x+213,y,'#577182')
    const a=Math.atan2(v,u),size=Math.min(1.515,.087/b)
    for(const p of lensPair(b)){
      const w=a+(p<0?Math.PI:0),z=r*Math.abs(p)
      g.beginPath();g.arc(x,y,z,w-size,w+size);g.lineWidth=10;g.strokeStyle=blue;g.stroke()
      star(x+z*Math.cos(w),y+z*Math.sin(w),7,blue)
    }
    round(x+u*r,y+v*r,7,coral)
    round(565,497,6,coral);label(copy('display.public-lecture.star'),581,504,20)
    round(713,497,6,blue);label(copy('display.public-lecture.images'),729,504,20)
  }else{
    note(copy('display.public-lecture.as-the-orbit-shrinks'),copy('display.public-lecture.the-signal-speeds-up'),copy('display.public-lecture.gravitational-waves'))
    const x=702,y=214
    // Leading-order circular inspiral. Stop before the coalescence regime.
    const signal=(s:number)=>{
      const remaining=1-.997*s
      return [remaining**.25,53*(1-remaining**.625)]
    }
    const phase=t%11/11,[a,w]=signal(phase),radius=a*121
    for(let k=1;k<=7;k++){
      const u=(t*38+k*21)%167
      round(x,y,u+21,'rgba(118,205,250,'+(.31*(1-u/167))+')',1.8)
    }
    for(const sign of [-1,1]){
      const dx=sign*radius*Math.cos(w),dy=sign*radius*Math.sin(w)
      star(x+dx,y+dy,12,sign>0?blue:amber)
    }
    line(435,451,971,451,'#546e81')
    g.beginPath()
    for(let j=0;j<=674*phase;j++){
      const [u,v]=signal(j/674)
      g.lineTo(435+536*j/674,451+18*Math.sin(2*v)/u)
    }
    g.strokeStyle=blue;g.lineWidth=3;g.stroke()
  }
}
