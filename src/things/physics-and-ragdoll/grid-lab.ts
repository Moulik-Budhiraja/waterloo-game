import {Vector3 as V,type Group} from 'three'
import type {Resident} from '../../crowd.ts'
import type {Context} from '../feature-modules/index.ts'
import {sampleBody} from '../character-animation/rig.ts'
import {localPose} from './anatomy.ts'
import {prone} from './rise.ts'
import type {PhysicsService} from './service.ts'
import {check} from './shapes.ts'

// Borrow four real pooled actors. The encounter owner holds off standing
// during each one-second drop. The skin, inertia, joints and terrain are live.
export function dropGrid(ctx:Context,s:PhysicsService,origin:V,root:Group){
  const {people,player}=ctx
  const rows=Array.from({length:4},(_,i)=>{
    const p=origin.clone().add(new V(-3+2*i,1,-11))
    const r:Resident={id:901+i,x:p.x,y:p.y,z:p.z,a:Math.PI,rank:0,action:'walk'}
    check(!people.encounters.active.has(r.id),'busy resident')
    people.actor(r)
    const person=r.actor!.person
    root.add(person.group);person.group.visible=true
    person.resident(['city',r.id])
    const h=person.body!
    person.footShade.visible=false
    const site={p,heading:Math.PI,feet:[0,0] as [number,number],
      support:{owner:'world',id:'turf',generation:0},normal:new V(0,1,0),velocity:new V()}
    const pose=prone(h,localPose(h,sampleBody(h,0)),site,true)
    return {r,person,h,pose,p}
  })
  return {
    reset(){
      for(const {h} of rows)h.dropPhysics?.()
      s.falls!.prepare(0)
      for(const {r,person,h,pose,p} of rows){
        const {x,y,z}=p
        Object.assign(r,{x,y,z})
        people.encounters.active.set(r.id,{id:r.id,x,y,z,a:r.a,home:{x,y,z},mode:'down',speed:0,phase:0,
          hits:0,impact:player.elapsed,until:player.elapsed+2,counter:0,swung:false,dog:false})
        person.group.position.copy(p);person.group.quaternion.copy(pose.Actor.q)
        for(const [name,b] of Object.entries(h.bones)){
          b.position.copy(pose[name].p);b.quaternion.copy(pose[name].q);b.scale.copy(pose[name].s)
        }
        h.history.length=0
        const at=sampleBody(h,player.elapsed)
        person.group.position.add(p).sub(new V().setFromMatrixPosition(at.Hips))
        h.history.length=0
        check(s.bindRig(person,r)&&s.knockDown(h,undefined,true),'grid takeover failed')
      }
    },
    dispose(){
      for(const {r,person,h} of rows){
        h.dropPhysics?.()
        people.encounters.active.delete(r.id)
        person.releaseRig();r.actor!.used=false
        people.group.add(person.group);person.group.visible=false
      }
    }
  }
}
