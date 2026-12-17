import {insideWorld} from './geo.ts'
import type {Physics} from './physics.ts'
import {onboardBus} from './terminal-plan.ts'

// Test the outdoor floor even when the player is currently upstairs.
export function landing(phys:Physics,x:number,z:number){
  if(!insideWorld(x,z))return
  function clear(a:number,b:number){
    if(!insideWorld(a,b,.65)||phys.plan.at(a,b)||phys.wet(a,b)||onboardBus(a,b))return false
    const y=phys.plan.floor(a,b)
    if(phys.blocked(a,y+.14,b,.48,1.72))return false
    for(const [u,v] of [[.55,0],[-.55,0],[0,.55],[0,-.55]]){
      if(phys.plan.at(a+u,b+v)||phys.wet(a+u,b+v)||Math.abs(phys.plan.floor(a+u,b+v)-y)>.22)return false
    }
    return true
  }
  if(clear(x,z))return {x,z,offset:0}
  for(let r=1;r<=110;r+=r<12?1:2){
    const steps=Math.ceil(2*Math.PI*r/1.6)
    for(let i=0;i<steps;i++){
      const angle=i*Math.PI*2/steps
      const a=x+r*Math.cos(angle),b=z+r*Math.sin(angle)
      if(clear(a,b))return {x:a,z:b,offset:r}
    }
  }
}
