import {materials} from '../crafting-system/catalogue.ts'
import {freeze,itemId,key,valid,type Inventory,type Place,type Request} from '../inventory-and-ownership/index.ts'
import type home from '../home-electronics/thing.ts'

type Home=ReturnType<typeof home.setup>['service']
type Manifest={model:'monitor'|'keyboard',points:number,circuitGrams:number,working:'backlight'|'switches',
  disconnected:boolean,confirmed:boolean,parts:string[]}
export type Teardown={actor:string,donor:string,revision:number,producer:string,receipt:string,location:string,place:Place}
const owner='crafting-system'
const reclaimed={monitor:['led-strip','backlight'],keyboard:['switch-kit','switches']} as const

// The receiving shop adapter is read-only. Only the seller and its ledger
// can transfer a paid unit. Keep the actual sale in the unit's history.
export function purchase(inv:Inventory,actor:string,id:string,receipt:string){
  const unit=inv.get(id)
  if(!unit||unit.owner!==actor||unit.thefts?.length||!materials.some(m=>m.id===unit.def.kind))return
  const sale=[...inv.history(id)].reverse().find(e=>e.terms.changes.some(c=>c.id===id&&['sell','take','give'].includes(c.kind)))
  if(sale?.terms.receipt===receipt&&sale.terms.sale?.buyer===actor&&!sale.terms.sale.illicit&&
    sale.terms.changes.some(c=>c.kind==='sell'&&c.id===id))return unit
}

export function sources(inv:Inventory,home:Pick<Home,'read'|'catalogue'>,now:()=>number){
  const providers=new Map<string,(request:Teardown)=>Manifest|undefined>()
  function bindSource(producer:string,read:(request:Teardown)=>Manifest|undefined){
    if(!valid(producer)||providers.has(producer))throw Error('Invalid source')
    providers.set(producer,read)
    return ()=>{if(providers.get(producer)===read)providers.delete(producer)}
  }
  function recover(input:Teardown){
    const q=freeze(structuredClone(input))
    if(![q.receipt,q.producer,q.location,q.actor,q.donor].every(valid))return
    // A stable successor key also prevents reuse after the strip was consumed.
    const id=itemId(owner,key('recovered',q.producer,q.receipt),1)
    if(inv.history(id).length)return
    const unit=inv.get(q.donor),minute=now()
    if(!unit||unit.def.fixed||unit.revision!==q.revision||unit.sealedBy||inv.contents(unit.id).length||
      unit.holder&&unit.holder!==q.actor||unit.owner!==q.actor&&!unit.grants?.some(g=>g.actor===q.actor&&
        g.uses.includes('convert')&&(g.end===undefined||minute<g.end)))return
    // Never retire a mounted home binding. Its owner supplies the pre-release
    // condition and manifest for a released portable unit.
    if(home.read(unit.id,q.actor))return
    const m=providers.get(q.producer)?.(q)
    if(!m||!m.confirmed||!m.disconnected||!Object.hasOwn(reclaimed,m.model)||!Number.isInteger(m.points)||
      m.points<25||m.points>100||!Number.isSafeInteger(m.circuitGrams))return
    const [kind,working]=reclaimed[m.model],mass=home.catalogue()[m.model].grams
    const def=materials.find(v=>v.id===kind)!.def
    if(unit.def.kind!==m.model||unit.def.mass!==mass||m.working!==working||m.parts?.length!==1||m.parts[0]!==kind||
      m.circuitGrams<def.mass||m.circuitGrams>Math.floor(.4*mass))return
    const cause=JSON.stringify({phase:'recovery',donor:unit.id,producer:q.producer,receipt:q.receipt,location:q.location,
      waste:mass-def.mass,circuit:m.circuitGrams-def.mass,other:mass-m.circuitGrams})
    const request:Request={producer:owner,serial:inv.serial(owner),actor:q.actor,minute,expected:{[unit.id]:q.revision},
      changes:[{kind:'retire',id:unit.id,successors:[id],cause},{kind:'issue',id,owner:unit.owner,def,place:q.place,cause,
        ...(unit.thefts?.length?{claims:unit.thefts}:{})}]}
    const plan=inv.preview(request)
    if(plan.status!=='valid')return
    request.expected=plan.expected
    if(inv.commit(request).status==='committed')return inv.get(id)
  }
  return {bindSource,recover,purchase:(actor:string,id:string,receipt:string)=>purchase(inv,actor,id,receipt)}
}
