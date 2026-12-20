import {Quaternion,Vector3} from 'three'
import {clamp,wrap} from '../../geo.ts'
import {type PhysicsService,type Vec} from '../physics-and-ragdoll/service.ts'
import {bindPhysics,Leaf,limit,owner,width,type Volume} from './hinge.ts'

// Hand a moving leaf to the free solver for the blocking contact. The
// fixed jamb stays attached. The controller absorbs the reaction at an
// upright capsule, while an actual loose body keeps its outgoing motion.
export function impact(solver:PhysicsService,l:Leaf,q:number,velocity:number,incident:number,actor?:Volume){
  if(!l.handle)return
  const other=actor&&solver.registerBody({owner,id:'stop/'+incident,group:'door-stop',mode:'static',
    level:1,material:'flesh',accepts:['solid'],position:[actor.x,actor.y+actor.h/2,actor.z],
    parts:[{id:actor.id,shape:{kind:'capsule',radius:actor.r,halfLength:actor.h/2-actor.r}}]})
  if(other&&!other.ok)return
  const pose=l.pose(q),omega=velocity*limit*l.sign
  const tangential=l.normal(q).multiplyScalar(-velocity*limit*width/2)
  const result=solver.release(l.handle,{...pose,transaction:owner+'/'+incident,
    velocity:tangential.toArray(),spin:[0,omega,0]})
  if(!result.ok){other?.remove();return}
  const transfer={incident,actor,impulse:undefined as Vec|undefined,
    dispose:()=>{other?.remove()},
    finish(){
      const solved=l.handle&&solver.read(l.handle)
      if(solved?.orientation&&solved.mode==='awake'){
        const axis=new Vector3(0,0,1).applyQuaternion(new Quaternion(...solved.orientation))
        const angle=wrap(Math.atan2(axis.x,axis.z)-l.at.yaw)
        const actual=clamp(angle*l.sign/limit,0,1)
        // The solver permits 1 mm of correction. Never take another
        // inward step on a blocked drive when projecting to the hinge.
        l.q=velocity>0?Math.min(q,actual):Math.max(q,actual)
      }
      other?.remove()
      l.dispose()
      bindPhysics(solver,l)
    }}
  return transfer
}
