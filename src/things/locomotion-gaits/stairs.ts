import {across,flights,half,tread,stepTop,stepWalk,foot} from '../../arts-steps.ts'
import {stairLength,type Physics} from '../../physics.ts'

export type Route={part:string,index:number,count:number,going:number,sign:number,remaining:number}
export function route(phys:Physics,x:number,y:number,z:number,dx:number,dz:number):Route|undefined{
  // Evaluate the actual curved nosings. Use a local tangent only for
  // preview distance, never to confirm that the player crossed an edge.
  if(!phys.current&&phys.upper===undefined&&x>-19&&x<3&&z>95&&z<118&&Math.abs(y-foot)<1.35){
    let nearest:Route|undefined
    for(const [i,o] of flights.entries()){
      const d=across(x-o,z)+half
      if(d< -1.51||d>2.51)continue
      const slope=(across(x-o+.02*dx,z+.02*dz)+half-d)/.02
      if(Math.abs(slope)<.01)continue
      const sign=Math.sign(slope),going=tread/Math.abs(slope)
      const index=Math.min(3,Math.max(0,Math.floor(d/tread)+1))
      const remaining=((sign>0?1:0)-d)/slope
      if(remaining<-.25||remaining-2*going>1.5)continue
      const probe=Math.max(0,remaining-2*going)+.02
      if(stepWalk(x+dx*probe,z+dz*probe)===undefined&&stepTop(x,z)===undefined)continue
      if(!nearest||remaining<nearest.remaining)nearest={part:'arts-'+i,index,count:3,going,sign,remaining}
    }
    if(nearest)return nearest
  }
  if(!phys.stairs.length)return
  for(const ahead of [0,.25,.5,.75,1,1.25,1.5]){
    const a=x+ahead*dx,b=z+ahead*dz,run=phys.flightAt(a,b,y)
    if(!run||!run.stair.treads||Math.abs(run.y-y)>.32)continue
    const {stair:s,t}=run,n=s.treads!,length=stairLength(s)-s.landing
    if(!s.rise||length<=0||Math.abs(s.rise)/n>.2)continue
    const next=phys.flightAt(a+.01*dx,b+.01*dz,y)
    if(next?.stair!==s||Math.abs(next.t-t)<1e-7)continue
    const rate=(next.t-t)/.01,sign=Math.sign(rate*s.rise)
    const split=s.landing?Math.round(n*(s.split??.5)):n
    const start=t*n>split?split:0,count=start?n-split:split
    const progress=(t-ahead*rate)*n-start
    const going=1/(n*Math.abs(rate))
    const remaining=((rate>0?count-1:0)-progress)/(n*rate)
    if(remaining<-.25||remaining-(count-1)*going>1.5)continue
    const index=Math.min(count,Math.max(0,Math.floor(progress)+1))
    return {part:'flight-'+phys.stairs.indexOf(s)+'-'+start,index:s.rise>0?index:count-index,count,going,sign,remaining}
  }
}
export function schedule(r:Route,paired:boolean,sprint:boolean){
  const double=sprint&&r.sign>0&&(paired||r.count-r.index>=2)
  return {double,limit:Math.min(1.25,r.going/.4)*(double?2:1)}
}
export function surface(phys:Physics,x:number,y:number,z:number){
  if(!phys.current&&phys.upper===undefined&&x>-17&&x<1.5&&z>96&&z<116.5&&Math.abs(y-foot)<1.35)
    return (u:number,v:number)=>stepTop(u,v)??stepWalk(u,v)
  if(!phys.stairs.length)return
  const flight=phys.flightAt(x,z,y)
  if(!flight?.stair.treads||Math.abs(flight.y-y)>.25)return
  const {stair}=flight,n=stair.treads!
  return (u:number,v:number)=>{
    const run=phys.flightAt(u,v,y)
    if(run?.stair!==stair)return
    return stair.y+stair.rise*Math.min(n,Math.floor(run.t*n)+1)/n+.005
  }
}
