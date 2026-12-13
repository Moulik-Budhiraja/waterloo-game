import {local,clamp,lerp,type Pt} from './geo.ts'
import {STONE,STEEL,type Batch,type V} from './mesh.ts'
import type {Bounds} from './physics.ts'

// Descending, starting at the upper threshold. The landing and the
// widening of a flared run are common to rendering and locomotion.
export type Steps={
  origin:Pt,yaw:number,high:number,low:number,landing:number,run:number,n:number,
  w:number,flare?:number,center?:boolean,rail?:boolean,plinth?:number,pickets?:boolean,nosing?:number
}
export const stepPoint=(s:Steps,u:number,v:number)=>local(...s.origin,s.yaw,u,v)
export function onSteps(s:Steps,x:number,z:number,pad=.046){
  const [u,v]=local(0,0,-s.yaw,x-s.origin[0],z-s.origin[1])
  if(v< -pad||v>s.landing+s.run+pad)return
  const t=clamp((v-s.landing)/s.run,0,1)
  if(Math.abs(u)>s.w/2+(s.flare||0)*t+pad)return
  return lerp(s.high,s.low,t)
}
export function stepRails(s:Steps,b?:Bounds,m?:Batch){
  if(s.rail===false)return
  const {landing:L,high,low,w,run}=s,flare=s.flare||0
  for(const side of s.center?[-1,0,1]:[-1,1]){
    const start=side*(w/2-.106),end=start+side*flare
    const paths:V[]=[]
    const add=(x:number,y:number,z:number)=>{
      const [a,c]=stepPoint(s,x,z)
      const p:V=[a,y,c],prev=paths.at(-1)
      if(prev){
        b?.line([prev[0],prev[2]],[a,c],.049,Math.min(y,prev[1])-(side?.729:.044),Math.max(y,prev[1])+1.087,true)
        if(m){
          const colour=s.pickets?0x2f2e2c:0xb5b7b7
          for(const dh of [s.pickets?.146:.642,.977])m.tube([prev[0],prev[1]+dh,prev[2]],[a,y+dh,c],.026,.026,colour,9,STEEL)
          if(s.pickets){
            const count=Math.ceil(Math.hypot(prev[0]-a,prev[2]-c)/.146)
            for(let j=1;j<count;j++){
              const f=j/count
              m.post(lerp(prev[0],a,f),lerp(prev[1],y,f)+.124,lerp(prev[2],c,f),.849,.018,colour,5)
            }
          }
        }
      }
      if(m){
        m.post(a,y-.032,c,1.028,.029,s.pickets?0x292b2b:0x727677)
        m.post(a,y,c,.055,.073,0x57595b)
      }
      paths.push(p)
    }
    if(L>.385&&side){
      const a=Math.ceil((L-.095)/1.572)
      for(let i=0;i<a;i++)add(start,high,.095+(L-.095)*i/a)
    }
    const count=Math.ceil(run/1.553)
    for(let j=0;j<=count;j++)add(lerp(start,end,j/count),lerp(high,low,j/count),L+run*j/count)
    add(end,low,L+run+.302)
  }
}
export function drawSteps(m:Batch,s:Steps){
  const {origin:[x,z],yaw,high,low,landing,run,n,w}=s
  const h=(high-low)/n,d=run/n,flare=s.flare||0
  m.frame(x,high,z,yaw,()=>{
    const base=s.plinth??low-.334
    if(landing>.03)m.box(0,(base-high)*.5,landing/2,w,high-base,landing,0xafada9,STONE)
    for(let j=0;j<n;j++){
      const height=high-base-h*(j+.5),v=landing+d*(j+.5)
      const width=w+2*flare*(j+.5)/n
      m.box(0,base-high+height/2,v,width,height,d+.003,0xb7b5ae,STONE)
      m.box(0,-h*(j+.5)-.023,v+.5*d,width-.014,s.nosing?.064:.045,.032,s.nosing??0x52534f,STEEL)
      m.box(0,-h*(j+.5)+.003,v+d/2-.034,width-.077,.006,s.nosing?.064:.034,s.nosing??0xddd8c7,STONE)
    }
  })
  stepRails(s,undefined,m)
}
