import {BicycleService} from '../bicycle-riding/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Vec} from '../furniture-asset-contract/index.ts'

// The route owner sweeps the handler, fork and both wheels together. Store
// each accepted movement on the original world object, never in the rental fleet.
export function walkingBike(inv:Inventory,id:string,actor:string,minute:()=>number,
  clear:(from:Vec,to:Vec)=>boolean,unlocked:()=>boolean){
  const bike=new BicycleService()
  bike.profile='hybrid'
  let speed=0,controlled=false
  function grounded(){return !bike.air&&bike.wheels.every(w=>w.down)}
  function move(distance:number){
    const v=inv.get(id)
    if(!controlled||!v||!('xyz' in v.place)||!unlocked()||!grounded())return false
    const place=v.place,[x,y,z]=place.xyz,xyz:Vec=[x,y,z-distance]
    if(!clear(place.xyz,xyz))return false
    const producer=JSON.parse(id)[0]
    const plan={actor,minute:minute(),producer,serial:inv.serial(producer),expected:{[id]:v.revision},
      changes:[{id,kind:'move' as const,place:{...place,xyz}}]}
    const candidate=inv.preview(plan)
    if(candidate.status!=='valid'||inv.commit({...plan,expected:candidate.expected}).status!=='committed')return false
    bike.motion(speed,distance,Number(bike.stopping))
    return true
  }
  return {
    take(){
      if(controlled||!unlocked()||!grounded())return false
      controlled=true;return true
    },
    step(seconds:number,walkingSpeed:number){
      if(!controlled||!(seconds>0&&Number.isFinite(seconds)&&Number.isFinite(walkingSpeed)))return
      let travel=0
      bike.advance(seconds,()=>{
        if(walkingSpeed>0){speed=walkingSpeed;travel+=speed/120}
        else if(speed){
          bike.stop()
          const next=bike.step(speed,{pedal:0,steer:0,brake:1},speed)
          speed=next.speed;travel+=next.travel;bike.commit(speed,0)
        }
      })
      if(travel&&!move(travel)){speed=0;bike.commit(0,0)}
    },
    park(){
      const v=inv.get(id)
      if(!controlled||speed||!grounded()||!v||!('xyz' in v.place)||!clear(v.place.xyz,v.place.xyz))return false
      controlled=false;return true
    },
    state:()=>({speed,controlled,grounded:grounded(),turn:bike.wheels[0].roll/(2*Math.PI)})
  }
}
