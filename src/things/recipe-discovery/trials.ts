import {freeze,key,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Crafting,Known,Plan} from '../crafting-system/index.ts'
import {forbidden,properties} from '../crafting-system/catalogue.ts'
import {match} from '../crafting-system/rules.ts'
import {decode} from '../3d-printing/venue.ts'
import {specialists} from './record.ts'

type Approve=(plan:Plan,serial:number)=>ReturnType<Crafting['start']>
export type Inspection={station:string,valid:()=>boolean,confirm:Approve}
type Part={kind:string,name:string,number:number,source:'carried'|'bench'|'nearby',condition:string,grams:number,taken:boolean}
type Terms={parts:Part[],operation:string,tools:string[],destination:'bay'|'tray',seconds:number,cents:number,
  skill:number,failure:number,loss:number,waste:number,quality:number}
export type Quote=Readonly<{status:'ready',id:string,revision:number,terms:Terms}|{status:'refused',reason:string}>
type Trial={actor:string,station:string,units:string[],serial:number,plan:Plan,terms:Terms,revision:number,stamp:string,instance:ReturnType<Crafting['station']>}
const refused=(reason:string)=>Object.freeze({status:'refused' as const,reason})
let generation=0

export function stock(c:Crafting,actor:string,station:string){
  const counts=new Map<string,number>()
  return (c.eligible(actor,station)??[]).flatMap(({unit:v,right})=>{
    const m=c.material(v.def.kind)
    if(!m||right==='none'||v.def.fixed||v.def.authorization||v.def.locks?.length)return []
    const number=(counts.get(m.name)??0)+1
    counts.set(m.name,number)
    const part:Part={kind:m.id,name:m.name,number,source:v.holder?'carried':'parent' in v.place?'bench':'nearby',
      condition:v.def.condition?.replace(/^materials \d+: /,'')??'intact',grams:v.gross,taken:right==='taken'}
    return [{id:v.id,part,v,m}]
  })
}

// The only time Crafting may see permission is inside these two synchronous calls.
// The view holds a replaceable quote ID, never the route, the plan or its token.
export function trials(c:Crafting,inv:Inventory,read:(actor:string,id:string)=>Known,write:()=>void,ready:()=>boolean){
  const epoch=++generation,pending=new Map<string,Trial>(),byActor=new Map<string,string>()
  let nonce=0,permission:string|undefined
  function scoped<T>(actor:string,route:string,token:string,fn:()=>T){
    if(permission)throw Error('Nested trial')
    permission=key(actor,route,token)
    try{return fn()}finally{permission=undefined}
  }
  const off=c.registerKnowledge({read,allow:(a,t,r)=>permission===key(a,r,t),spend:()=>{permission=undefined}})
  function choose(actor:string,station:string,units:string[],revision:number,prior?:Plan):Trial|string{
    if(!ready())return 'unavailable'
    if(!Array.isArray(units)||!units.length||units.length>32||new Set(units).size!==units.length)return 'selection'
    const s=c.station(station),access=c.availability(actor,station)
    if(!s||!access?.open||!access.permitted)return 'access'
    if(access.deposit)return 'deposit'
    if(!access.free)return 'busy'
    const available=new Map(stock(c,actor,station).map(row=>[row.id,row]))
    if(units.some(id=>!available.has(id)))return 'stock'
    const chosen=units.map(id=>available.get(id)!),ordered=[...units].sort()
    const lists=chosen.map(({m,v})=>new Set(c.candidates(properties(m,v.def))))
    for(const route of lists[0]){
      if(!lists.every(set=>set.has(route)))continue
      const req=c.requirement(actor,route)
      if(!req||req.known==='known'||specialists.includes(req.product)||req.slots.length!==units.length)continue
      const p=c.result(req.product)!,r=p.routes.find(r=>key(p.id,r.id)===route)!
      if(!r.families.includes(s.family)||forbidden(p))continue
      const fit=match(req.slots.map(slot=>ordered.filter(id=>c.matches(slot,id))))
      if(fit.some(id=>!id))continue
      const pins=Object.fromEntries(req.slots.map((slot,i)=>[slot.id,fit[i]!]))
      const token=prior?.route===route?prior.experiment!:key('trial',epoch,++nonce)
      const view=scoped(actor,route,token,()=>c.preview(actor,station,route,pins,token))
      const plan=view.plan
      if(!plan||plan.units.length!==units.length||plan.units.some(u=>pins[u.slot]!==u.id||inv.get(u.id)?.revision!==u.revision))continue
      // The printer pins the venue's quote in its signed-off drawing. A bare
      // route (including the isolated printer) has no venue charge.
      const print=s.family==='3d-printer'?decode(JSON.parse(plan.terms)[6]):undefined
      const cents=print?.cents??0
      if(!Number.isSafeInteger(cents)||cents<0||print&&print.route!==route)continue
      const terms:Terms={parts:chosen.map(v=>v.part),operation:r.discipline,tools:r.needs.map(n=>n.capability),
        destination:p.output==='bay'?'bay':'tray',seconds:view.seconds,cents,skill:view.skill,failure:view.failure,
        loss:units.indexOf(pins[r.loss]),waste:view.waste,quality:view.quality}
      const stamp=JSON.stringify([req.known,access,chosen.map(({v,m})=>[v,m]),s.tools,s.output])
      return {actor,station,units:[...units],serial:c.nextStart(actor),plan,terms,revision,stamp,instance:s}
    }
    return 'combination'
  }
  function withdraw(actor:string){
    write()
    const id=byActor.get(actor)
    if(id)pending.delete(id)
    byActor.delete(actor)
  }
  function quote(actor:string,station:string,units:string[]):Quote{
    withdraw(actor)
    const revision=++nonce,id=key(epoch,revision)
    const trial=choose(actor,station,units,revision)
    if(typeof trial==='string')return refused(trial)
    pending.set(id,trial);byActor.set(actor,id)
    return freeze({status:'ready' as const,id,revision,terms:trial.terms})
  }
  function attempt(id:string,point?:Inspection){
    write()
    const old=pending.get(id)
    if(!old)return refused('expired')
    const {actor,station,units,revision,plan,serial}=old
    withdraw(actor)
    if(old.instance!==c.station(station))return refused('stale')
    if(point&&(point.station!==station||!point.valid()))return refused('stale')
    const next=choose(actor,station,units,revision,plan)
    if(JSON.stringify(next)!==JSON.stringify(old))return refused('stale')
    const result=scoped(actor,plan.route,plan.experiment!,()=>(point?.confirm??c.start)(plan,serial))
    return result.status==='started'?Object.freeze({status:'started' as const,job:result.job!.id}):refused(result.reason??'stale')
  }
  return {quote,attempt,withdraw,dispose(){pending.clear();byActor.clear();off()}}
}
