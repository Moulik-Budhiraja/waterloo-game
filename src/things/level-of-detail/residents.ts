import {SkinnedMesh} from 'three'
import type {Crowd,Resident} from '../../crowd.ts'
import type {Person} from '../../people.ts'
import {sample} from '../../paths.ts'

// These render bindings never enter the simulation pool, seating logic or
// encounter list. Sample a copy of each route so looking cannot advance it.
export function residents(crowd:Crowd,district:(x:number,z:number)=>boolean){
  const live=new Map<number,{person:Person,row:Resident,role:number}>()
  const release=(person:Person)=>{
    person.group.removeFromParent()
    person.model.traverse(o=>{
      if(o instanceof SkinnedMesh){o.skeleton.dispose();o.geometry.dispose()}
    })
    for(const m of [person.footShade,...person.shadow])m.geometry.dispose()
    person.material.dispose()
  }
  crowd.detailResidents=rows=>{
    const keep=new Set<number>()
    for(const r of rows){
      if(!district(r.x,r.z)||crowd.selected.some(s=>s.id===r.id))continue
      keep.add(r.id)
      const role=crowd.outfit(r),old=live.get(r.id)
      if(old?.role===role){old.row={...r};continue}
      if(old)release(old.person)
      const {palette,scale,width}=crowd.appearance(role,r.id)
      const person=crowd.createBody(role,palette).resident(['city',r.id])
      person.group.scale.set(scale*width,scale,scale)
      live.set(r.id,{role,person,row:{...r}})
    }
    for(const [id,b] of live)if(!keep.has(id)){release(b.person);live.delete(id)}
  }
  let last=-1
  return {live,update(time:number){
    if(last===time&&[...live.values()].every(b=>b.row===posed.get(b.person)))return
    last=time
    for(const [id,{person,row}] of live){
      const route=row.route&&{...row.route},plan=crowd.phys.plan
      if(route)sample(route,time)
      const guided=crowd.guidance.get(id),pose=guided??route??row
      const {x,z,a}=pose,y=guided?.y??(route?plan.floor(x,z):row.y)
      const phase=guided?.phase??(route?route.phase*2*Math.PI/(1.62*person.group.scale.y):id%63)
      person.ambient.value=id>=200000?1:crowd.air?.person(x,z)??0
      person.pose({x,y,z,heading:a,phase,elapsed:time+id%71*1.9643,moving:guided?.moving??route?.moving??0,
        land:0,vy:0,grounded:true,running:guided?.running??0},route?(u,v)=>plan.floor(u,v):()=>y,true,guided?'walk':row.action,row.terrace!==undefined)
      guided?.gesture?.(person)
      posed.set(person,row)
    }
  },dispose(){
    crowd.detailResidents=undefined
    for(const {person} of live.values())release(person)
    live.clear()
  }}
}
const posed=new WeakMap<Person,Resident>()
