import {Matrix4,Quaternion} from 'three'
import {descend,placement,type Flight,type Terrain} from '../held-props-and-grips/flight.ts'
import {validate,type Patch,type Profile} from '../held-props-and-grips/profiles.ts'
import type {Inventory,Request} from '../inventory-and-ownership/index.ts'
import type {SetHandle} from './index.ts'

// A detached wall panel stays upright on the cabinet. The existing downward
// sweep handles gravity and clearance. Only the issuing provider may unfix it.
export function releasePanel(h:SetHandle,inventory:Inventory,minute:number,terrain:Terrain){
  const item=inventory.get(h.id)
  if(!item||!item.def.fixed||!('xyz' in item.place)||!['full','compact'].includes(h.model))return
  const source=item.place,producer=JSON.parse(item.id)[0] as string
  const [w,height,d]=item.def.size.map(n=>n/1000)
  const patch=(sign:number):Patch=>({part:'shell',point:[sign*(w/2-.02),height/2,d/2],normal:[0,0,1],tangent:[1,0,0],
    rotation:[0,0,0,1],shape:'flat',pad:[.02,.02,.004],inferred:true})
  const profile:Profile={kind:item.def.kind,variant:h.model,mode:'tray',minimum:2,attachment:'hand',release:'free',
    centre:[0,0,0],parts:[{part:'shell',centre:[0,0,0],size:[w,height,d]}],patches:{L:patch(-1),R:patch(1)}}
  validate(profile)
  const pose=new Matrix4().makeRotationFromQuaternion(new Quaternion(...source.q)).setPosition(...source.xyz).toArray()
  const f:Flight={actor:item.owner,unit:h.id,revision:item.revision,profileRevision:1,variant:h.model,episode:'backing',
    generation:1,token:h.id,sequence:0,space:{room:source.room,level:source.level,city:source.city},anchor:source.anchor,
    start:pose,pose,elapsed:0,velocity:[0,0,0],spin:[0,0,0]}
  function change(kind:'detach'|'settle'){
    const q:Request={producer,serial:inventory.serial(producer),actor:f.actor,minute,expected:{[h.id]:f.revision},
      changes:[{id:h.id,kind,place:placement(f)}]}
    const preview=inventory.preview(q)
    if(preview.status!=='valid')return false
    const result=inventory.commit({...q,expected:preview.expected})
    if(result.status!=='committed')return false
    f.revision=result.revisions[h.id]
    return true
  }
  if(!change('detach'))return
  let settled=false
  return (dt:number)=>{
    if(!settled&&descend(f,profile,terrain,dt))settled=change('settle')
    return {centre:placement(f).xyz,settled}
  }
}
