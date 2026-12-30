import type {PhysicsService,Handle} from '../physics-and-ragdoll/service.ts'
import type {DamageModel} from './model.ts'
import {animal,type Vec} from './body.ts'
import type {Physics} from '../../physics.ts'

// CampusProps is built before the world service. Look up this world's park
// dogs on each visible animation, never through a global current game.
const parkMass={retriever:30,collie:20}
type ParkDog=keyof typeof parkMass
type Visit=(name:ParkDog,x:number,y:number,z:number)=>boolean
export const parkDogs=new WeakMap<Physics,Visit>()
export function bindPark(physics:Physics,model:DamageModel,bodies:ReturnType<typeof animalContacts>){
  const off=Object.entries(parkMass).map(([name,mass])=>model.registerBody(animal('animal:park/'+name,mass)))
  const visit:Visit=(name,x,y,z)=>{
    const key='animal:park/'+name
    if(model.stateOf(key)!=='standing')return false
    bodies.pose(key,parkMass[name],x,y,z)
    return true
  }
  parkDogs.set(physics,visit)
  return ()=>{
    if(parkDogs.get(physics)===visit)parkDogs.delete(physics)
    for(const release of off)release()
  }
}

// The current dogs are animated by their walk owner, without a rig service.
// Borrow their already posed centres for vehicle and free-flight contacts only.
export function animalContacts(model:DamageModel){
  const live=new Map<string,{handle:Handle,release:()=>void}>()
  const posed=new Map<string,{position:Vec,mass:number,scale:number}>()
  let service:PhysicsService|undefined
  function clear(){
    for(const row of live.values())row.release()
    live.clear()
  }
  function pose(key:string,mass:number,x:number,y:number,z:number){
    const scale=mass<10?.6:1
    posed.set(key,{position:[x,y+.4*scale,z],mass,scale})
  }
  function sync(next:PhysicsService,dt:number){
    if(service!==next){clear();service=next}
    for(const [key,row] of live){
      const current=next.read(row.handle),goal=posed.get(key)
      if(current&&goal&&model.stateOf(key)==='standing'){
        const [x,y,z]=current.position,p=goal.position
        const gap=Math.hypot(x-p[0],y-p[1],z-p[2])
        if(gap<1e-6||gap<=Math.max(.5,dt*8)&&next.drive(row.handle,current,goal,next.time+dt).ok)continue
      }
      row.release();live.delete(key)
    }
    for(const [key,{mass,position,scale}] of posed){
      if(live.has(key)||model.stateOf(key)!=='standing')continue
      const row=next.registerBody({owner:'animals',id:key,group:'actor',mode:'driven',mass,position,
        material:'flesh',accepts:['car','thrown'],parts:[{id:'torso',shape:{kind:'sphere',radius:.28*scale}}]})
      if(!row.ok)continue
      const detach=model.bindPhysics(row.handle,key)
      live.set(key,{handle:row.handle,release(){detach();row.remove()}})
    }
    posed.clear()
  }
  return {pose,sync,clear}
}
