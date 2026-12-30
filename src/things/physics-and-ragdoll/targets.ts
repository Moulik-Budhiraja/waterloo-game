import type {Resident} from '../../crowd.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Handle,PhysicsService,Vec} from './service.ts'
import {vec} from './shapes.ts'

type Actor={handle:Handle,remove:()=>void,resident?:Resident}
type Feet={x:number,y:number,z:number}

// Legacy sessions borrow a capsule. With live rigs only the thrower's
// clearance volume is needed, never a second bumper or resident target.
export class Targets {
  private actors=new Map<string,Actor>()
  residents?:Resident[]
  sync(service:PhysicsService,ctx:Context,seconds:number,paths:{position:Vec,velocity:Vec}[]){
    const keep=new Set<string>()
    const add=(id:string,feet:Feet,resident?:Resident)=>{
      const position:Vec=[feet.x,feet.y+.87,feet.z]
      let actor=this.actors.get(id)
      if(actor){
        const state=service.read(actor.handle)!
        const distance=vec(position).distanceTo(vec(state.position))
        if(distance>Math.max(2,seconds*15)){
          actor.remove();actor=undefined
        }else if(seconds&&distance>1e-7){
          service.drive(actor.handle,state,{position},service.time+seconds)
        }
      }
      if(!actor){
        const body=service.registerBody({owner:'throw-target',id,position,mode:'driven',
          group:'actor',accepts:resident?['thrown','car']:['thrown'],material:'flesh',
          parts:[{id:'body',shape:{kind:'capsule',radius:.29,halfLength:.58}}]})
        if(!body.ok)return
        this.actors.set(id,actor=body)
      }
      actor.resident=resident
      keep.add(id)
    }
    const car=ctx.city.drive.car
    if(paths.length||car){
      if(!car&&!service.falls?.player)add('player',ctx.player)
      for(const r of this.residents??ctx.people.selected){
        if(service.falls&&r.actor?.person.body||r.seat||ctx.people.encounters.active.get(r.id)?.mode==='down')continue
        // Include the swept reach of both the throw and a running target.
        if(car&&Math.hypot(car.x-r.x,car.z-r.z)<=3.5+seconds*(15+Math.abs(ctx.city.drive.speed))||paths.some(({position:[x,,z],velocity:[vx,,vz]})=>
          Math.hypot(r.x-x,r.z-z)<=2+seconds*(15+Math.hypot(vx,vz))))add(String(r.id),r,r)
      }
    }
    for(const [id,actor] of this.actors)if(!keep.has(id)){
      actor.remove();this.actors.delete(id)
    }
    return this.actors.get('player')?.handle
  }
  hit(handle:Handle){
    const target=this.actors.get(handle.id)
    return target?.handle===handle?target.resident:undefined
  }
  clear(){
    for(const actor of this.actors.values())actor.remove()
    this.actors.clear()
  }
}
