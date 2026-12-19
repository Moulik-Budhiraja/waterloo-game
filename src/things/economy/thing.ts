import type {Context,Thing} from '../feature-modules/index.ts'
import type {SaveState,Snapshot} from '../save-state/service.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {reachable} from '../inventory-and-ownership/rights.ts'
import {Ledger,Shortfall,accepts,capital,cash,bank,owner,type Authorize,type Data,type Receipt,type Transfer,type Opening,type Refund} from './ledger.ts'
export * from './ledger.ts'

type Policy={authorize:Authorize,seed:[string,number][],instant:number}
type Change={owner:string,durability:Snapshot['status'],receipt?:Receipt,cash:number,card:number}
type Listener=(event:Change)=>void
const id='economy'
export const descriptor={version:1,scope:'world',accepts} as const

export function connect(ctx:Context,policy:Policy){
  const store=ctx.get<SaveState>('save-state'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const initial=store.snapshot(id)
  let durability=initial.status,busy=false
  const live=()=>ctx.signal.throwIfAborted()
  const ledger=new Ledger(ctx.saved as Data|undefined)
  const protectedRead=!ctx.saved&&durability!=='empty'
  if(durability==='empty'){
    const openings=new Map<string,number>([[capital,0],[cash,4500],[bank,0],...policy.seed])
    let serial=0
    for(const [id,cents] of openings)ledger.post({kind:'open',input:{producer:'opening',serial:++serial,
      actor:'world',reason:'opening',place:'offsite',instant:policy.instant,id,cents}},()=>true)
  }
  const listeners=new Map<string,Set<Listener>>()
  function emit(receipt?:Receipt){
    const targets=new Set(receipt?.entries.map(e=>owner(e.id))??listeners.keys())
    for(const [who,set] of [...listeners])if(targets.has(who)){
      const change:Change={owner:who,durability,cash:0,card:0}
      if(receipt){
        change.receipt=receipt
        for(const e of receipt.entries)if(owner(e.id)===who){
          const kind=JSON.parse(e.id)[1]
          if(kind==='cash'||kind==='till')change.cash+=e.delta
          if(['chequing','savings','prepaid'].includes(kind))change.card+=e.delta
        }
      }
      for(const fn of [...set])if(set.has(fn))try{fn(structuredClone(change))}catch{console.warn('economy listener failed')}
    }
  }
  ctx.onCleanup(()=>listeners.clear())
  ctx.onCleanup(store.watch(id,s=>{
    const prior=durability
    durability=s.status
    if(!busy&&prior!==durability){
      busy=true
      try{emit()}finally{busy=false}
    }
  }))
  // The instrument is the canonical inventory ID for a physical purse.
  // Only link immutable identity. Always evaluate custody and credentials live.
  const instruments=new Map<string,string>()
  ctx.onCleanup(inv.subscribe({},()=>instruments.clear()))
  const authorize:Authorize=(input,id,action,credential)=>{
    if(!policy.authorize(structuredClone(input),id,action,credential))return false
    const [,kind,instrument]=JSON.parse(id)
    if((kind==='cash'||kind==='till')&&instrument.startsWith('[')){
      let physical=instruments.get(instrument)
      if(!physical){
        physical=inv.get(instrument)?.id
        if(!physical)return false
        instruments.set(instrument,physical)
      }
      const unit=inv.get(physical)
      if(!unit)return false
      if(action==='open')return ![...ledger.positions.keys()].some(a=>JSON.parse(a)[2]===instrument)
      if(!reachable(unit,input.actor,inv.get))return false
      if(!inv.held(input.actor).some(u=>u.id===(unit.path.at(-1)??unit.id)))return false
      if(unit.path.length&&!inv.contents(unit.path[0]).some(u=>u.id===unit.id))return false
    }
    if(credential?.startsWith('[')){
      const access=inv.access(input.actor,credential,instrument,'pay',{minute:Math.floor(input.instant/60000)})
      return access.physical&&access.permission
    }
    return true
  }
  function run(request:Receipt['request']){
    live()
    if(busy)return {status:'busy',durability}
    if(protectedRead||durability==='conflict')return {status:'protected',durability}
    busy=true
    try{
      const {receipt,duplicate}=ledger.post(request,authorize)
      if(!duplicate){ctx.checkpoint();emit(receipt)}
      return {status:duplicate?'duplicate':'committed',receipt:structuredClone(receipt),durability}
    }catch(error){
      if(error instanceof Shortfall)return {status:error.message,available:error.available,total:error.total,shortfall:error.total-error.available,durability}
      return {status:error instanceof Error?error.message:'invalid',durability}
    }finally{busy=false}
  }
  const service={
    open:(input:Opening)=>run({kind:'open',input}),
    transfer:(input:Transfer)=>run({kind:'transfer',input}),
    refund:(input:Refund)=>run({kind:'refund',input}),
    balance(id:string){live();return ledger.positions.get(id)?.cents??'missing'},
    wallet(who:string){
      live()
      const rows=[...ledger.positions.values()].filter(p=>owner(p.id)===who)
      return rows.length?structuredClone(rows):'missing'
    },
    statement(id:string,before?:number,limit=100){
      live()
      if(!ledger.positions.has(id))return 'missing'
      if(!Number.isInteger(limit)||limit<1||limit>100||before!==undefined&&(!Number.isSafeInteger(before)||before<1))return 'invalid'
      return structuredClone([...ledger.bySequence.values()].reverse().filter(r=>
        (before===undefined||r.sequence<before)&&r.entries.some(e=>e.id===id)).slice(0,limit))
    },
    receipt(p:string,s:number){live();return structuredClone(ledger.lookup(p,s))},
    ack(p:string,s:number){
      live()
      if(busy||protectedRead||durability==='conflict')return false
      busy=true
      try{
        if(!ledger.ack(p,s))return false
        ctx.checkpoint()
        return true
      }finally{busy=false}
    },
    watch(who:string,fn:Listener){
      live()
      let set=listeners.get(who)
      if(!set)listeners.set(who,set=new Set())
      if(set.has(fn))throw Error('duplicate')
      set.add(fn)
      return ()=>{if(set.delete(fn)&&!set.size)listeners.delete(who)}
    }
  }
  return {service,...(!protectedRead?{save:()=>ledger.save()}:{})}
}
export type Economy=ReturnType<typeof connect>['service']

// City adoption and the production save descriptor must activate together.
export default {
  id:'economy',requires:['save-state','inventory-and-ownership'],
  setup(ctx){
    ctx.get<SaveState>('save-state')
    ctx.get<Inventory>('inventory-and-ownership')
    return {}
  }
} satisfies Thing
