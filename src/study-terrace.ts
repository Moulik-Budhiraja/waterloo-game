import {local,random,smooth} from './geo.ts'
import {pacPoint,gridAngle,green,lifeYaw} from './union-plan.ts'
import {reach,wrist} from './gestures.ts'
import type {Person} from './people.ts'

// Subset of unionSite's terrace frames. Only these benches have the measured
// model heights below. Keep three of four interaction points free per table.
export const tabletop=.8195
export const seatLift=.524-.461
export const terraceSeats=[
  ...[[-34.092,49.213],[-28.127,49.213],[-22.004,49.213],[-16.418,56.628]].map(([u,v])=>({center:pacPoint(u,v),a:gridAngle})),
  ...[[-29.144,101.789,.749],[-25.746,105.626,.749],[-22.763,98.437,.741],[-12.676,85.232,0],[-12.513,90.432,0]].map(([u,v,t])=>({center:green(u,v),a:t+lifeYaw}))
].map(({center,a},i)=>{
  const side=i%2?1:-1
  const [x,z]=local(...center,a,i%3?.45:-.45,side*.686)
  return {center,x,z,a:side>0?a:a+Math.PI,green:i>=4}
})

// Fictional routines, not occupancy data. Fewer outdoor students near dusk,
// more lunch breaks at midday and more paper reading on the green.
export function terraceActivity(index:number,hour:number){
  const seat=terraceSeats[index]
  const rng=random(9137+index*3571)
  const shift=rng()*.9
  if(hour<8+shift||hour>=19+shift)return
  if(hour>=11.65+shift&&hour<12.8+shift&&rng()<.72)return 'dining'
  return random(14291+index*733)()<(seat.green?.66:.36)?'reading':'typing'
}

export function studyPose(actor:Person,typing:boolean,t:number){
  const b=actor.bones,scale=actor.group.scale
  const pause=smooth(.49,.87,Math.sin(t*.93))
  const scan=Math.sin(t*.89)
  b.Spine.rotation.x=-.21
  b.Head.rotation.set(typing?-.24+.16*pause:-.48+.035*scan,typing?.024*scan:.134*scan,.018*scan)
  for(const s of [-1,1]){
    const tap=(1-pause)*(.5+.5*Math.sin(t*(s>0?19:16)+s))
    const trace=s>0?.5+.5*scan:0
    const x=typing?.107+.012*Math.sin(t*3+s):.159-.048*trace
    const y=typing?.082+.019*tap:.107+.002*trace
    const z=typing?.378+.018*Math.cos(t*4+s):.354+.098*trace
    // Guide the elbows above the near slat. Shorter rigs need a steeper wrist to reach the keys.
    reach(actor,s>0,s*x/scale.x,(tabletop+y)/scale.y,-z/scale.z,1,-.12)
    const pitch=typing?1.38+.015*tap-.6*Math.max(0,.97-scale.y):1.39
    wrist(actor,s>0,pitch,s*(typing?.24:.15))
  }
}
