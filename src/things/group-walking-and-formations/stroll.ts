import type {Stroll} from '../../paths.ts'
import type {Guidance} from '../../crowd.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Navigation} from '../navigation/index.ts'
import {sweep,type Point} from './formation.ts'

// The ambient route's clock keeps running during an outing. Rebase it only
// when this body has physically returned to the same polyline.
export function closest(route:Stroll,p:Point){
  let best={x:0,z:0,station:0,heading:0,gap:Infinity}
  for(let i=1;i<route.points;i++){
    const [x,z]=route.path[i-1],dx=route.path[i][0]-x,dz=route.path[i][1]-z
    const length=Math.hypot(dx,dz)
    if(!length)continue
    const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(length*length)))
    const gap=Math.hypot(x+dx*t-p.x,z+dz*t-p.z)
    if(gap<best.gap)best={x:x+dx*t,z:z+dz*t,station:route.times[i-1]+length*t,heading:Math.atan2(-dx,-dz),gap}
  }
  return best
}

export function retime(route:Stroll,at:ReturnType<typeof closest>,heading:number,elapsed:number){
  const cycle=route.span/route.speed+2.7
  const t=Math.cos(heading-at.heading)>=0?at.station/route.speed:cycle+(route.span-at.station)/route.speed
  route.time=((t-elapsed)%(2*cycle)+2*cycle)%(2*cycle)
}

export class Returns{
  private pending=new Map<Stroll,Guidance>()
  handoff(route:Stroll,g:Guidance,ctx:Context){
    if(ctx.signal.aborted||ctx.people.guidance.has(route.tag))return
    g.moving=0
    ctx.people.guidance.set(route.tag,g)
    this.pending.set(route,g)
  }
  update(ctx:Context,nav:Navigation,dt:number,elapsed:number){
    for(const [route,g] of this.pending){
      const {tag}=route
      if(ctx.people.guidance.get(tag)!==g){this.pending.delete(route);continue}
      const at=closest(route,g)
      if(at.gap<1e-6){
        retime(route,at,g.a,elapsed)
        ctx.people.guidance.delete(tag);this.pending.delete(route)
        continue
      }
      g.moving=0
      if(dt<=0||ctx.people.hold===tag||ctx.people.encounters.active.has(tag))continue
      // Only allow a short, clear lateral return to the original pavement.
      // A distant replacement trip must acquire its own itinerary.
      if(at.gap>1.6||!nav.clear([g.x,g.z],[at.x,at.z],{mode:'walk'}))continue
      const distance=Math.min(at.gap,.6*dt)
      const dx=(at.x-g.x)*distance/at.gap,dz=(at.z-g.z)*distance/at.gap
      const [x,z]=ctx.physics.move(g.x,g.z,g.y,dx,dz)
      if(Math.hypot(x-g.x-dx,z-g.z-dz)>1e-7||sweep(g,{x,z},ctx.player)<.69||
        ctx.people.selected.some(a=>a.id!==tag&&Math.abs(g.y-a.y)<1.74&&sweep(g,{x,z},a)<.6))continue
      g.x=x;g.z=z;g.y=ctx.plan.floor(x,z);g.moving=1;g.phase+=distance*2*Math.PI/1.62
    }
  }
  dispose(ctx:Context){
    for(const [route,g] of this.pending)if(ctx.people.guidance.get(route.tag)===g)ctx.people.guidance.delete(route.tag)
    this.pending.clear()
  }
}
