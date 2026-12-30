import type {Incident} from '../../repairs.ts'
import type {State as Fleet} from '../../fleet.ts'
import type {DamageModel} from './model.ts'
import type {PartRegistration,Repair} from './parts.ts'

const shop='lester',fleet='fleet'
export const lesterParts:PartRegistration[]=[
  {kind:'wall',profile:'drywall',key:'lester:2100280112/1/kitchen/wall',owner:shop,source:'kitchen-fire/1'},
  {kind:'glass',profile:'glass',key:'lester:2100280112/1/kitchen/screen',owner:shop,source:'kitchen-fire/1'},
  {kind:'furniture',profile:'wood',key:'lester:2100280112/1/dining/table',owner:shop,source:'kitchen-fire/1'}
]
export const fleetPanel=(vin:string):PartRegistration=>({
  kind:'vehicle',profile:'metal',key:'fleet:'+vin+'/body/panel',owner:fleet,source:'recovery/1'
})

// These owners have already committed the guard, footprint, inventory and
// invoice. Reconcile their receipts only. Never call settle, pay or refresh.
export function transactions(model:DamageModel){
  const bound=new Set<string>()
  model.bindOwner(shop)
  model.bindOwner(fleet)
  function bind(r:PartRegistration){
    if(!bound.has(r.key)){model.registerPart(r);bound.add(r.key)}
    return model.readPart(r.key)!
  }
  function restore(r:PartRegistration,id:string){
    const p=bind(r),job=id+'/'+p.key
    if(p.cp===100||model.completedReceipt(job+'/finished'))return
    const serial=model.next(r.owner)
    const work:Repair[]=(['booked','working','finished'] as const).map((phase,i)=>({
      producer:r.owner,actor:r.owner,authorizedBy:r.owner,target:p.key,revision:p.revision,
      cause:'repair',job,phase,serial:serial+i,receipt:job+'/'+phase,incident:id,
      ...(i===2?{amount:100,replacement:!p.cp,clear:true}:{})
    }))
    const result=model.applyBatch(work)
    if(result.status!=='accepted')throw Error('Unreconciled repair '+job+' '+result.reason)
  }
  function lester(j?:Incident){
    if(!j)return
    const incident='lester/kitchen-fire'
    const lost=lesterParts.map(bind).filter(p=>!p.revision)
    if(lost.length){
      const serial=model.next(shop)
      const result=model.applyBatch(lost.map((p,i)=>({
        target:p.key,revision:0,producer:shop,actor:'environment',serial:serial+i,incident,
        event:incident+'/'+p.key,cause:'fire',dose:100,zone:'torso',time:model.now,point:[0,0,0],normal:[0,1,0]
      })))
      if(result.status!=='accepted')throw Error('Unreconciled fire')
    }
    if(j.phase==='fire'||j.phase==='secured')return
    for(const r of lesterParts.slice(0,2))restore(r,incident)
    if(j.step>=2||j.kit==='installed')restore(lesterParts[2],incident)
  }
  let seen:Fleet|undefined,revision=-1
  function vehicle(s?:Fleet){
    if(!s||s===seen&&s.revision===revision)return
    const r=fleetPanel(s.vin)
    const p=bind(r)
    for(const {command:c} of s.receipts){
      if(c.action!=='recover'&&c.action!=='repair')continue
      const incident=fleet+'/'+s.vin+'/'+c.revision
      if(c.action==='recover'&&!p.revision){
        const result=model.applyBatch([{producer:fleet,serial:model.next(fleet),incident,actor:fleet,target:p.key,
          revision:0,event:incident,cause:'explicit',dose:100,zone:'torso',point:[0,0,0],normal:[1,0,0],time:model.now}])
        if(result.status!=='accepted')throw Error('Unreconciled vehicle recovery')
      }
      if(c.action==='repair'&&!s.lien&&s.order?.total)restore(r,incident)
    }
    seen=s;revision=s.revision
  }
  return {lester,vehicle}
}
