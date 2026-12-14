import {local,clamp,type Pt,type Ring} from './geo.ts'
import {PAINT,type Batch,type V} from './mesh.ts'

export type Band={x:number,z:number,xRun:number,zRun:number}
export const bowl:Band={x:80.06,z:136.905,xRun:9.36,zRun:22.6}
export const loop:Band={x:78.912,z:84.296,xRun:14.815,zRun:2.16}
export const track={centre:16.657,lane:1.205,lanes:4}
export const walk={centre:4.069,lane:1.007,lanes:2}
export const lap=(band:Band,rad:number)=>4*(band.xRun+band.zRun)+2*Math.PI*rad
export function trackPosition(b:Band,r:number,section:number,t:number){
  const i=Math.floor(section/2),angle=Math.PI-i*Math.PI*.5,d=section%2
  const run=i%2?b.zRun:b.xRun,other=i%2?b.xRun:b.zRun
  const x=-run+(d?0:(1-t)*run*2)
  const a=d?Math.PI*.5*t:0
  return {p:local(b.x,b.z,angle,x-r*Math.sin(a),other+r*Math.cos(a)),angle:angle-a}
}
export const signedDistance=(x:number,z:number,b=bowl)=>{
  const u=Math.abs(x-b.x)-b.xRun,v=Math.abs(z-b.z)-b.zRun
  return Math.min(0,Math.max(u,v))+Math.hypot(Math.max(0,u),Math.max(0,v))
}
export function roundBand(b:Band,r:number,steps=12):Ring{
  const points:Ring=[]
  for(let s=0;s<8;s++){
    const n=s%2?steps:1
    for(let i=0;i<n;i++)points.push(trackPosition(b,r,s,i/n).p)
  }
  return points
}
export function curve(m:Batch,b:Band,inside:number,outside:number,y:number,col:number,style=PAINT,n=32){
  for(let s=0;s<8;s++){
    const k=s%2?n:1
    const position=(r:number,t:number):V=>{
      const [x,z]=trackPosition(b,r,s,t/k).p
      return [x,y,z]
    }
    for(let j=0;j<k;j++)m.quad(position(inside,j),position(inside,j+1),position(outside,j+1),position(outside,j),col,style)
  }
}
export function offsetBarrier(b:Band,s:number,t:number,width:number,r:number){
  const q=trackPosition(b,r,s,clamp(t,0,1))
  return [local(...q.p,q.angle,width/2,0),local(...q.p,q.angle,-width/2,0)] as [Pt,Pt]
}
