import type {PhysicsService,Pose} from '../physics-and-ragdoll/service.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Placement} from '../furniture-asset-contract/index.ts'

// The solver owns travel, Inventory owns the one original. Record both the
// release and the final supported pose, never a second copy of the dumbbell.
export function dropWeight(solver:PhysicsService,inventory:Inventory,p:Placement,id:string,actor:string,pose:Pose){
  const unit=inventory.get(id)
  if(!unit||unit.holder!==actor||unit.def.kind!=='dumbbell')return
  const anchor=p.key+'/loose/'+id
  function move(kind:'drop'|'settle',state:Pose){
    const producer=p.provider,place={...p.place,anchor,xyz:state.position,q:state.orientation??[0,0,0,1]}
    const req={producer,actor,minute:0,serial:inventory.serial(producer),expected:{},changes:[{id,kind,place}]}
    const plan=inventory.preview(req)
    return plan.status==='valid'&&inventory.commit({...req,expected:plan.expected}).status==='committed'
  }
  const registration=solver.registerBody({...pose,owner:'gym-equipment',id,level:p.place.level,mode:'awake',mass:unit.def.mass/1000,
    group:'thrown',material:'hard',persistenceOwner:'inventory-and-ownership',
    parts:[{id:'weight',shape:{kind:'box',half:[.16,.1,.1]}}]})
  if(!registration.ok)return
  if(!move('drop',pose)){registration.remove();return}
  let settled=false
  const {handle}=registration
  function sample(){
    const state=solver.read(handle)
    if(!settled&&state?.mode==='sleeping'&&state.support)settled=move('settle',state)
    return {state,settled}
  }
  return {sample,remove:registration.remove}
}
