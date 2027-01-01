import {arrange,settle} from "../../device-market.ts"
import {install} from './live.ts'
import {bindCity,outfit} from "./city.ts"
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState,Snapshot} from '../save-state/service.ts'
import {links} from '../game-clock/live.ts'
import {accepts,count,createInventory,folded,profiles,key,itemId,check,tail,type Data,type Inventory,type Request} from './index.ts'

const id='inventory-and-ownership',source='resident-model'
// Each of these keeps a record about things in this one, and lets go of what it
// can't find here: a print in progress, a queue for the printer, a bank card,
// an advertised bike, something in the hands, in the air or out on the snow.
const paired=['3d-printing','banking-and-cards','classifieds-and-marketplace','crafting-system','held-props-and-grips',
  'physics-and-ragdoll','sleds-and-toboggans','smoking-and-vaping']
const services=new WeakMap<object,Inventory>()
export function primary(city:object,punch:()=>void){
  const inv=services.get(city)
  if(!inv)return punch()
  inv.dispatch('player',punch)
}
type Possession=ReturnType<Residents['possessions']>[number]
function bind(ctx:Context,inv:Inventory,r:Residents,store:SaveState){
  const batch=r.adoption(id)
  const names=batch.records.map(row=>key(row.id,row.sequence))
  const town=links.get(ctx.city)?.homes.town
  let fleetCount=town?.fleet.length??0
  const items=batch.values as Possession[]
  inv.adopt({people:r.walletOwners(),fleet:town?.fleet??[],marks:names,items})
  let through=batch.records.length?batch.through:0
  function confirm(snapshot:Snapshot){
    if(snapshot.status!=='durable'||!through)return
    const saved=snapshot.record?.data as Data
    if(!saved||count(saved)!==count(inv.save()))return
    const point=through
    through=0
    r.acknowledgePossessions(point)
  }
  ctx.onCleanup(r.attachPossessions({
    arrive(people){
      inv.adopt({people,marks:[],items:[]})
      queueMicrotask(()=>{
        if(ctx.signal.aborted||!town||fleetCount===town.fleet.length)return
        inv.adopt({people:[],fleet:town.fleet.slice(fleetCount),marks:[],items:[]})
        fleetCount=town.fleet.length
      })
    },
    item(k){
      const v=inv.get(itemId(source,k))
      if(!v)return
      return {id:k,holder:v.holder,owner:v.owner,permitted:v.permitted??[],revision:v.revision,
        ...('anchor' in v.root?{location:v.root.anchor}:{})}
    },
    prepare(rows,marks,minute){
      if(!rows.length)return ()=>{}
      const request:Request={actor:rows[0].owner,producer:source,serial:inv.serial(source),minute,marks,expected:{},
        changes:rows.map(row=>{
          const k=itemId(source,row.id),old=inv.get(k)
          check(old&&old.owner===row.owner&&old.revision+1===row.revision)
          return {kind:'move',id:k,place:row.holder===null?{anchor:row.location!,offsite:true}:{actor:row.holder,slot:old.def.kind==='car'?'control':'pocket1'}}
        })}
      const plan=inv.preview(request)
      check(plan.status==='valid')
      request.expected=plan.expected
      return ()=>{
        through=JSON.parse(marks[0])[1]
        check(inv.commit(request).status==='committed')
      }
    }
  }))
  ctx.onCleanup(store.watch(id,confirm))
  confirm(store.snapshot(id))
}
const barriers=new WeakMap<object,{pending:Promise<void>,start:()=>void}>()
function probe(ctx:Context,service:Inventory,r:Residents,store:SaveState){
  let active=service
  const events:unknown[]=[],writes:string[]=[]
  let off=active.subscribe({},e=>events.push(e))
  const write=Storage.prototype.setItem
  let denied=false
  Storage.prototype.setItem=function(k,v){
    if(k==='waterloo.thing.1.'+id){writes.push(k);if(denied)throw Error('Denied inventory write')}
    write.call(this,k,v)
  }
  ctx.onCleanup(()=>{off();Storage.prototype.setItem=write})
  function command(input:Partial<Request>&Pick<Request,'changes'>){
    const producer=input.producer??'fixture'
    const request={producer,actor:'player',serial:active.serial(producer),minute:r.minute(),expected:{},...input}
    if(!input.expected){
      const plan=active.preview(request)
      if(plan.status!=='valid')return plan
      request.expected=plan.expected
    }
    return active.commit(request)
  }
  return {arrange,settle,observe(enabled:boolean){
    off()
    if(enabled)off=active.subscribe({},e=>events.push(e))
  },get service(){return active},command,profiles,seed:(...args:Parameters<Inventory["register"]>)=>active.register(...args),
    reset(isolated=true){
      off();events.length=writes.length=0
      active=isolated?createInventory(undefined,()=>{},ctx.signal):service
      off=active.subscribe({},e=>events.push(e))
      return active
    },
    contact(input:Parameters<typeof command>[0],clear:boolean){return clear?command(input):{status:'interrupted'}},
    fault(name='write'){
      if(name==='adoption'){
        let release!:()=>void
        let start!:()=>void
        const started=new Promise<void>(done=>start=done)
        barriers.set(ctx.city,{pending:new Promise<void>(done=>release=done),start})
        return {release,started}
      }
      denied=true
    },release(){denied=false;ctx.checkpoint()},
    trace:()=>({events,writes,status:store.snapshot(id).status,snapshot:active.save()}),audit:()=>active.audit(),
    renderPair(wide:boolean,render:()=>void){
      const camera=ctx.camera,old=camera.clone()
      try{
        if(wide){
          camera.position.set(-19.7,9.2,37.9);camera.lookAt(-24.45,8.15,38.69)
          camera.fov=76;camera.updateProjectionMatrix();camera.updateMatrixWorld()
        }
        render()
      }finally{camera.copy(old);camera.updateMatrixWorld()}
    }}
}
const probes=new WeakMap<object,ReturnType<typeof probe>>()
export function inventoryQA(city:object,render:()=>void){
  const p=probes.get(city)
  if(p)return {...p,get service(){return p.service},renderPair:(wide:boolean)=>p.renderPair(wide,render)}
}
export default {
  id:'inventory-and-ownership',requires:['save-state','resident-model'],version:2,scope:'world',accepts,
  // Version 1 kept every entry for good. Those records still replay as they are
  // and get folded at the next save. An older game can't read a folded record,
  // so the version makes it leave the record alone.
  migrations:{1:{accepts:data=>!(data as Data)?.base&&accepts(data),up:data=>data}},
  async setup(ctx){
    const store=ctx.get<SaveState>('save-state'),r=ctx.get<Residents>(source)
    const pending=barriers.get(ctx.city)
    if(pending){
      barriers.delete(ctx.city)
      pending.start()
      await pending.pending
      ctx.signal.throwIfAborted()
    }
    const inv=createInventory(ctx.saved as Data,ctx.checkpoint,ctx.signal)
    const status=store.snapshot(id,'status').status
    let due=status==='upgraded'
    const readable=['empty','durable','upgraded','pending','unavailable','conflict'].includes(status)
    if(readable){
      bind(ctx,inv,r,store)
      const state=ctx.city.state
      ctx.onCleanup(()=>{delete state.property})
      bindCity(state,inv,r.minute,n=>r.resolve("city",n)??key("city",n),
        ()=>store.snapshot(id,'status').status==='durable'?folded(store.snapshot(id).record!.data as Data):undefined)
      due||=state.data.property!.receipts.length>=tail
      install(ctx,inv,r)
      services.set(ctx.city,inv)
      ctx.onCleanup(()=>services.delete(ctx.city))
    }else outfit(inv)
    if(typeof window!=='undefined'){
      window.addEventListener('pagehide',event=>{if(event.persisted)inv.pause(true)},{signal:ctx.signal})
      window.addEventListener('pageshow',event=>{
        if(event.persisted&&services.get(ctx.city)===inv){
          inv.pause(false)
          inv.adopt({people:r.walletOwners(),marks:[],items:[]})
        }
      },{signal:ctx.signal})
    }
    if(links.get(ctx.city)?.qa){
      probes.set(ctx.city,probe(ctx,inv,r,store))
      ctx.onCleanup(()=>probes.delete(ctx.city))
    }
    return {service:inv,save(){inv.fold();return inv.save()},...(readable?{}:{holds:paired}),update(){
      // A damaged record, or one from a newer game, stays as it is in storage.
      // Nothing changes hands until a game that can read it is back. Pausing any
      // earlier stops features that set up their own things, and with them the game.
      if(!readable)inv.pause(true)
      // Shrink an old save on the first frame, before the player spends
      // anything. The small inventory has to land before the city lets go of
      // the receipts behind it.
      if(!due)return
      due=false
      ctx.checkpoint()
      ctx.city.state.save()
    }}
  }
} satisfies Thing
