import {createSkid,dt} from './skid.ts'
import type {Feel} from './resolve.ts'

// A bicycle's wheel pair with its rear wheel locked. There is no bicycle to
// ride yet, so this proves what the ground does to a narrow tyre.
export const bicycle=Object.freeze({mass:90,tyre:.8})
const every=12,most=4*dt,g=9.81
// Slip at which the tyre peaks, and the least speed it is measured against,
// both from the vehicle handling spec.
const peak=.1,least=3

export type Slide=Readonly<{
  distance:number,time:number,energy:number
  events:readonly Readonly<{phase:'skid-start'|'skid-end',time:number,distance:number,speed:number,slip:number,kind:Feel['kind']}>[]
}>
// `ground` answers for the spot this many metres along the way.
export function slide(ground:(distance:number,time:number)=>Feel,speed:number,limit=30):Slide{
  if(!(speed>0&&speed<60))throw Error('Invalid roller speed '+speed)
  const skid=createSkid(),events:Slide['events'][number][]=[]
  let feel=ground(0,0),grip=feel.tyre,distance=0,v=speed,energy=0,step=0
  let time=0
  while((v>0||skid.active)&&step*dt<limit){
    if(step&&step%every===0)feel=ground(distance,step*dt)
    grip+=Math.min(most,Math.max(-most,feel.tyre-grip))
    // All of the weight stands on the locked wheel, so no wheel rolls.
    const a=bicycle.tyre*grip*g,next=Math.max(0,v-a*dt),gone=(v+next)/2*Math.min(dt,v/a)
    distance+=gone;energy+=bicycle.mass*a*gone;v=next;step++
    if(v)time=step*dt
    const slip=v/(Math.max(v,least)*peak),phase=skid.step(slip)
    if(phase)events.push({phase,time:step*dt,distance,speed:v,slip,kind:feel.kind})
  }
  return Object.freeze({distance,time:time+dt,energy,events:Object.freeze(events)})
}
