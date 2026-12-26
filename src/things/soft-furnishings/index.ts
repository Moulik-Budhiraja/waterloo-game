import {joinSlots,census} from './supply.ts'
import {windows,type Sight} from './window-view.ts'
import {Mesh,Group} from 'three'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import type {Furniture,Pose,Placement,Providers} from '../furniture-asset-contract/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {models,stock,supported,type Model,type Support} from './catalogue.ts'
import {decorate} from './weave.ts'
export * from './catalogue.ts'

export type Request={id:string,city:string,building:string,unit:string,level:number,room:string,slot:string,
 beneficiary:string,date:string,confidence:string,model:Model,pattern:number,phase:[number,number],
 pose:Pose,wear:'clean'|'used'|'worn',exposure?:0|250|600}
export type Context=Support&{parent:Group,consent:()=>boolean,issued?:{placement:Placement,providers:Providers},
 afterBinding?:()=>Promise<void>,adopt?:(id:string)=>()=>void}
type Change={fraction?:number,endpoint?:number,pattern:number,receipt:string,revision:number}
type Saved=[string,Change][]
const valid=(n:number)=>Number.isInteger(n)&&n>=0&&n<=192
export function accepts(x:unknown):x is Saved{
 return Array.isArray(x)&&x.every(row=>Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&row[0]&&
  row[1]&&[row[1].fraction,row[1].endpoint].every(f=>f===undefined||Number.isFinite(f)&&f>=0&&f<=1)&&valid(row[1].pattern)&&Number.isSafeInteger(row[1].revision)&&row[1].revision>=2&&
  typeof row[1].receipt==='string'&&row[1].receipt)&&new Set(x.map(r=>r[0])).size===x.length
}
type Event={event:'ready'|'changed'|'removed'|'failed',id:string,cause:string,old:number,revision:number,receipt:string}
export function furnishings(api:Furniture,open:()=>Materials,signal:AbortSignal,saved:Saved=[],checkpoint=()=>{}){

 const defs=new Map(models.map(m=>[m,stock(api,m)]))
 const overrides=new Map(saved)
 const openings=windows(api,open,signal,overrides,checkpoint)
 const listeners=new Set<{event:string,fn:(e:Event)=>void}>()
 let busy=false,generation=0
 function emit(e:Event){
  busy=true
  try{for(const l of listeners)if(l.event===e.event)try{l.fn(freeze(e))}catch{/* independent observers */}}
  finally{busy=false}
 }
 function plan(input:Request,context:Context){
  const def=defs.get(input.model)
  if(!def||!input.id||!valid(input.pattern)||!context.consent()||!input.phase.every(Number.isFinite)||
   !supported(api,def,input.pose,context))return
  return {request:freeze(structuredClone(input)),context,def}
 }
 type Plan=NonNullable<ReturnType<typeof plan>>
 const pending=new Map<string,AbortController>()
 const active=new Map<string,Ticket>()
 const staged=new Set<Ticket>()
 async function stage(p:Plan,external:AbortSignal){
  const {request:r,def,context}=p,id=r.id,serial=++generation
  pending.get(id)?.abort()
  const ctrl=new AbortController()
  pending.set(id,ctrl)
  const combined=AbortSignal.any([external,ctrl.signal,signal])
  const cleanup:(()=>void)[]=[]
  let dead=false
  function dispose(){
   if(dead)return
   dead=true
   if(pending.get(id)===ctrl)pending.delete(id)
   for(const f of cleanup.reverse())f()
  }
  try{
   combined.throwIfAborted()
   const materials=open()
   cleanup.push(materials.release)
   await materials.ready
   combined.throwIfAborted()
   const level=await loadLevel(def.asset,'stock',0,combined)
   cleanup.push(level.release)
   combined.throwIfAborted()
   const mesh=level.parts.get('cloth') as Mesh
   const prior=overrides.get(id)
   const size=def.data.size
   const binding=decorate(mesh,materials,id,prior?.pattern??r.pattern,r.model==='drape'?[400,30,800]:size,
    r.model.startsWith('panel')?30:r.model.startsWith('rug')?20:4,r.phase,r.wear)
   cleanup.push(binding.release)
   if(context.afterBinding)await context.afterBinding()
   combined.throwIfAborted()
   const root=level.scene
   root.position.fromArray(r.pose.center)
   root.quaternion.fromArray(r.pose.rotation)
   function fold(exposure:number){
    if(![0,250,600].includes(exposure)||!mesh.morphTargetInfluences)throw Error('Missing fold')
    mesh.morphTargetInfluences[0]=Number(exposure===250)
    mesh.morphTargetInfluences[1]=Number(exposure===600)
   }
   if(r.model.startsWith('panel'))fold(r.exposure??0)
   const ticket={p,root,mesh,fold,set:binding.set,cleanup,combined,dispose,
    record:freeze({...r,pattern:prior?.pattern??r.pattern,support:context.room.support.id,dimensions:size,
     finish:'fabric',bounds:def.asset.levels[0].bounds,contacts:def.data.bearings,clearance:def.data.installation,
     fraction:0,generation:serial,revision:prior?.revision??1}),
    cost:costFor(def.asset,'stock',0,{instance:id},1)}
   staged.add(ticket)
   const abort=()=>{if(staged.delete(ticket))dispose()}
   combined.addEventListener('abort',abort,{once:true})
   cleanup.push(()=>combined.removeEventListener('abort',abort))
   return ticket
  }catch(e){
   dispose()
   if(!combined.aborted)emit({event:'failed',id,cause:String(e),old:active.get(id)?.record.revision??0,revision:0,receipt:''})
   throw e
  }
 }
 type Ticket=Awaited<ReturnType<typeof stage>>
 function publish(t:Ticket){
  const {request:r,context:c,def}=t.p,id=r.id,old=active.get(id)
  t.combined.throwIfAborted()
  if(busy||!staged.has(t)||!plan(r,c)||t.record.revision!==(overrides.get(id)?.revision??1))throw Error('Stale placement')
  try{
   if(c.issued)t.cleanup.push(api.bind(def,c.issued.placement,c.issued.providers).release)
   if(c.adopt)t.cleanup.push(c.adopt(id))
   c.parent.add(t.root)
  }catch(e){staged.delete(t);t.dispose();throw e}
  pending.delete(id);staged.delete(t);active.set(id,t);old?.dispose()
  emit({event:'ready',id,cause:'publish',old:old?.record.revision??0,revision:t.record.revision,receipt:''})
  return t.record
 }
 function release(t:Ticket){
  if(busy)return
  if(staged.delete(t)){t.dispose();return}
  const {id,revision}=t.record
  if(active.get(id)!==t)return
  active.delete(id);t.dispose()
  emit({event:'removed',id,cause:'release',old:revision,revision:0,receipt:''})
 }
 function apply(id:string,expected:number,receipt:string,patch:{pattern:number}){
  const t=active.get(id),old=overrides.get(id)
  if(!t||busy||!receipt||!valid(patch.pattern)||!t.p.context.consent())return
  if(old?.receipt===receipt)return old.pattern===patch.pattern&&old.revision===expected+1?t.record:undefined
  if(expected!==t.record.revision||[...overrides.values()].some(x=>x.receipt===receipt))return
  const revision=expected+1
  t.set(patch.pattern)
  overrides.set(id,{pattern:patch.pattern,revision,receipt})
  t.record=freeze({...t.record,pattern:patch.pattern,revision})
  emit({event:'changed',id,cause:'pattern',old:expected,revision,receipt})
  checkpoint()
  return t.record
 }
 function clear(){
  for(const c of pending.values())c.abort()
  for(const t of [...staged,...active.values()])release(t)
  openings.clear();listeners.clear()
 }
 return {joinSlots,census,openings,plan,stage,publish,release,apply,clear,
  catalogue:(filter?:Parameters<Furniture['catalogue']>[0])=>api.catalogue({...filter,family:'soft-furnishings'}),
  read:(id:string,observer:(id:string)=>boolean)=>observer?.(id)?active.get(id)?.record:undefined,
  sample:(id:string,ray:Sight)=>active.has(id)?{direct:1,diffuse:1}:openings.sample(id,ray),
  audit:(city:string)=>freeze([...active.values()].map(t=>t.record).filter(r=>r.city===city).sort((a,b)=>a.id.localeCompare(b.id))),
  stats:()=>({active:active.size,pending:pending.size,listeners:listeners.size}),
  on(event:Event['event'],fn:(e:Event)=>void){const l={event,fn};listeners.add(l);return ()=>listeners.delete(l)},
  save:()=>structuredClone([...overrides].sort(([a],[b])=>a.localeCompare(b)))}
}
export type SoftFurnishings=ReturnType<typeof furnishings>
export * from './hosts.ts'
