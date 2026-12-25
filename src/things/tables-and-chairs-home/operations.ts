import type {Furniture,Owners,Placement} from '../furniture-asset-contract/index.ts'
import type {session} from './seating.ts'
import type {assemble} from './render.ts'
import type {Group} from './layout.ts'
import {design,family} from './catalogue.ts'
import {use,fresh,valid,type Joint,type Load} from './use.ts'
import type {Request} from '../inventory-and-ownership/index.ts'

type Entry={model:string,joint:Joint,serial:number,last:string}
export type Saved=Record<string,Entry>
export function accepts(s:unknown):s is Saved{
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.entries(s).every(([id,e])=>id&&e&&typeof e.model==='string'&&valid(e.joint)&&
  Number.isSafeInteger(e.serial)&&e.serial>=0&&typeof e.last==='string')
}
const evidence={profile:'adult',minute:720,clear:true,level:true,stance:true,reach:true,confirmed:true}
export function operations(api:Furniture,{inventory,damage}:Owners,seats:ReturnType<typeof session>,render:Awaited<ReturnType<typeof assemble>>,
 g:Group,room:string,floor:number,city:string,saved:Saved,change:()=>void){
 const off:(()=>void)[]=[]
 function bind(p:Group['pieces'][number]){
  const handle=seats.handles.get(p.id)
  if(!handle)return
  const {id,keys}=handle,m=design(p.name,p.era),producer=family+'/'+room+'/'+p.id
  off.push(damage.bindOwner(producer+'/impact'),damage.bindOwner(producer+'/repair'))
  const entry=saved[id]??={model:m.model,joint:fresh(),serial:0,last:''}
  if(entry.model!==m.model)throw Error('Conflicting furniture selection')
  const state=use(m,entry.joint),hidden=new Set<string>()
  let ticket:ReturnType<Furniture['reserve']>['token'],aim=false,down=false,debris=0
  function refresh(){
   const v=inventory.get(id)!,place=v.place
   const placed='xyz' in place
   state.away(!placed)
   const view=api.read(id,'player')
   state.occupied('occupants' in view&&!!view.occupants.length)
   let ok=true
   for(const [part,k] of Object.entries(keys)){
    const c=damage.readPart(k)!
    if(!c.cp&&/^(top$|leg-|foot-|post-|rail$|ring$)/.test(part))ok=false
    if(!c.blocking){if(!hidden.has(part))debris++;hidden.add(part)}else hidden.delete(part)
   }
   state.support(ok)
   const offset=placed?[place.xyz[0]-p.x/1000,place.xyz[1]-floor,place.xyz[2]-p.z/1000]:[0,-10,0]
   render.project(p.id,hidden,state.inspect().angle,entry.joint.inverted,offset)
  }
  refresh()
  off.push(api.subscribe({id},()=>{refresh();change()}))
  function inspect(){
   const v=inventory.get(id)!,q=state.inspect()
   return {...q,id,envelope:v.def.size,owner:v.owner,holder:v.holder,place:v.place,debris,hidden:[...hidden],serial:entry.serial,
    cp:Object.fromEntries(Object.entries(keys).map(([k,key])=>[k,damage.readPart(key)!.cp]))}
  }
  // Commit the inventory envelope at the same latch as the joint. Before
  // unfolding, reserve the full envelope before any leg can swing out.
  function resize(height:number){
   const v=inventory.get(id)!
   if(v.def.size[1]===height)return true
   const q:Request={actor:'player',producer,serial:inventory.serial(producer),minute:720,expected:{[id]:v.revision},
    changes:[{id,kind:'update',def:{...v.def,size:[800,height,800]}}]}
   const preview=inventory.preview(q)
   return preview.status==='valid'&&inventory.commit({...q,expected:preview.expected}).status==='committed'
  }
  function receipt(kind:string,serial:number,x=0,z=0){
   const terms=JSON.stringify([kind,x,z])
   if(serial===entry.serial)return entry.last===terms
   if(serial!==entry.serial+1||![x,z].every(Number.isFinite))return false
   const v=inventory.get(id)!,held=v.holder==='player'
   if(kind==='request'){
    const q=state.inspect().lift,view=api.read(id,'player')
    if(ticket||!q||q.hands>2||!('revision' in view))return false
    ticket=api.reserve({id,actor:'player',producer,operation:String(serial),target:q.hands===1?'single':'pair',grip:true,expected:view.revision},evidence).token
    if(!ticket)return false
   }else if(kind==='cancel'){
    if(ticket)api.release(ticket,'cancel')
    ticket=undefined;aim=down=false
   }else if(kind==='hold'){
    if(!ticket||!state.inspect().lift)return false
    const t=ticket;ticket=undefined
    if(!api.contact(t,{...evidence,actor:t.actor,target:t.target}).ok)return false
   }else if(kind==='aim'){
    if(!held||m.grams>8000||Math.max(...m.size)>950||m.name.startsWith('glass')||m.name==='folding'&&entry.joint.progress!==400)return false
    aim=true
   }else if(kind==='down'){if(!held||!aim)return false;down=true}
   else if(kind==='up'){aim=down=false}
   else if(kind==='throw'||kind==='settle'){
    if(kind==='throw'?(!held||!down||!aim):!('anchor' in v.place&&v.place.anchor==='flight'))return false
    const place:Placement['place']={city,room,level:0,anchor:'floor',support:'floor',xyz:[x,floor,z],q:[0,0,0,1]}
    const q:Request={actor:'player',producer,serial:inventory.serial(producer),minute:720,expected:{},
     changes:[{id,kind,place:kind==='throw'?{anchor:'flight',offsite:true}:place}]}
    const r=inventory.preview(q)
    if(r.status!=='valid'||inventory.commit({...q,expected:r.expected}).status!=='committed')return false
   }else return false
   entry.serial=serial;entry.last=terms;refresh();return true
  }
  return {inspect,receipt,claim:(q:Load)=>!ticket&&state.claim(q),release:state.release,
   invert(v:boolean){const ok=state.invert(v);refresh();return ok},
   fold(){
    if(ticket||!state.fold())return false
    return true
   },block:state.block,interrupt:state.interrupt,advance(ms:number){
    const was=entry.joint.progress
    state.advance(ms)
    if(m.name==='folding'&&(was===400)!==(entry.joint.progress===400)&&!resize(entry.joint.progress===400?57:750)){
     entry.joint.progress=was;state.interrupt()
    }
    refresh()
   },
   impact(part:string,dose:number,serial:number){
    const target=keys[part],key=producer+'/impact',c=damage.readPart(target)
    if(!c||damage.next(key)!==serial)return false
    return damage.applyBatch([{target,actor:'player',producer:key,serial,event:'impact'+serial,incident:'impact'+serial,
     revision:c.revision,point:[p.x/1000,floor+m.size[1]/1000,p.z/1000],normal:[0,1,0],zone:'torso',time:0,cause:'explicit',dose}]).status==='accepted'
   },
   repair(part:string,clear:boolean){
    const target=keys[part],key=producer+'/repair'
    const terms=()=>({target,revision:damage.readPart(target)!.revision,producer:key,actor:'player',authorizedBy:id,incident:'fix',
     serial:damage.next(key),job:'replace',receipt:'work'+damage.next(key)})
    if(!damage.readPart(target)?.job){
     if(damage.beginRepair(terms()).status!=='accepted'||damage.advanceRepair({...terms(),phase:'working'}).status!=='accepted')return false
    }
    seats.obstruct(!clear)
    try{return damage.finishRepair({...terms(),amount:100,replacement:true,clear}).status==='accepted'}finally{seats.obstruct(false)}
   },dispose(){if(ticket)api.release(ticket,'cancel')}}
 }
 let pieces:ReturnType<typeof bind>[]
 try{pieces=g.pieces.map(bind)}catch(error){for(const f of off)f();throw error}
 return {pieces,dispose(){for(const f of off)f();for(const p of pieces)p?.dispose()}}
}
