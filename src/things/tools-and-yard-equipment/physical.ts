import {Box3,Matrix4,Vector3,Quaternion,type Mesh} from 'three'
import type {Person} from '../../people.ts'
import {fitContact} from '../character-animation/hands.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Pose} from './work.ts'
import type {Faults} from './custody.ts'

// Full part boxes, including the catch bag and control bar, against a
// transverse fixed obstacle. Check bearings separately at the floor edge.
export function rollingClear(d:Definition,p:Pose,f:Faults){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  const south=(x:number,z:number)=>p.z+s*x+c*z
  if(f.wall!==undefined)for(const part of d.asset.parts)for(const box of part.shapes){
    if(box.type!=='box')return false
    const front=south(box.center[0],box.center[2])-(Math.abs(s)*box.size[0]+Math.abs(c)*box.size[2])/2
    if(front< -f.wall)return false
  }
  if(f.edge!==undefined)for(const socket of d.asset.sockets){
    if(d.data.bearings.includes(socket.id)&&south(socket.center[0],socket.center[2])< -f.edge)return false
  }
  return true
}
export function condition(damage:DamageModel,target:string){
  const read=()=>damage.readPart(target)!
  function set(cp:number){
    const producer='equipment-damage'
    function next(){
      const serial=damage.next(producer)
      return {actor:'P',producer,serial,incident:'service',revision:read().revision,target,
        authorizedBy:'G',job:'grip',receipt:'work'+serial}
    }
    if(cp<read().cp){
      const q=next()
      const dose=(read().cp-cp)*(['metal','steel'].includes(read().profile)?2:1)
      damage.applyBatch([{...q,cause:'explicit',dose,event:'impact'+q.serial,point:[0,1,0],normal:[0,1,0],zone:'torso',time:0}])
    }else if(cp===100&&cp>read().cp){
      damage.beginRepair(next())
      damage.advanceRepair({...next(),phase:'working'})
      damage.finishRepair({...next(),amount:100,replacement:true,clear:true})
    }
    if(read().cp!==cp)throw Error('Grip condition '+read().cp+' expected '+cp)
  }
  return {set,read}
}
export function palms(actor:Person,mesh:Mesh,d:Definition,points?:Vector3[],pane?:Box3){
  const targets=points??d.asset.sockets.filter(o=>o.id.startsWith('palm')).slice(0,d.data.hands).map(o=>mesh.localToWorld(new Vector3(...o.center)))
  const q=actor.group.getWorldQuaternion(new Quaternion())
  const bounds=new Box3()
  return targets.map((point,i)=>{
    const side=targets.length===1||(points?i===1:['drill','chainsaw','shovel','spade','rake'].includes(d.asset.model)?i===0:i===1)?'R':'L'
    const frame=new Matrix4().makeRotationFromQuaternion(q).setPosition(point)
    const {status,position,angle}=fitContact(actor.body!,{side,socket:'palm',frame,object:d.asset.model,part:'palm'+i,
      revision:1,level:'garage',sweep:(a,b,r)=>pane&&bounds.setFromPoints([a,b]).expandByScalar(r).intersectsBox(pane)?0:undefined})
    return {side,status,position,angle,point:point.toArray()}
  })
}
