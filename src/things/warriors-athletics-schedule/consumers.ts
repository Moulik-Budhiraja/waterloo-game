import {freeze} from '../game-clock/calendar.ts'
import {grounds} from '../sports-rules/grounds.ts'
import {minute,owner,type Slot} from './edition.ts'
import type {Cue,Permission,Plan} from './admission.ts'

// Each venue hears about its own site. The rest serve the whole schedule.
export const owners:Readonly<Record<string,string|undefined>>=freeze({'physical-activities-complex':'pac','columbia-icefield':'cif',
 'feridun-hamdullahpur-field-house':'field-house','warrior-field':'warrior-field','north-campus-playing-fields':'north-fields','public-address-announcements':undefined})
export type Sheet={season:string,sport:string,squad:'a'|'b',match:string}
type Row=Omit<Slot,'reason'>&{site:string,status:string,withdrawn:boolean,reason:string|null,kickoff:number,doors:number}
type Frame={revision:number,instant:number,sessions:readonly Row[]}
type Change={previous:Frame|null,next:Frame,cause:string,instant:number,receipt:string}
export type Adapter<C=Change>={
 change?:(change:C)=>void
 applyBooking?:(revision:number,record:object)=>void
 announce?:(cue:Cue)=>void
 credential?:(actor:string,site:string,instant:number)=>Permission|undefined
 route?:(plan:Plan)=>number|null
 roster?:(sheet:Sheet)=>readonly string[]|null
 members?:(sport:string,division:string)=>readonly string[]
}
const equipment=(r:Row)=>({sport:r.sport,fittings:grounds.find(g=>g.id===r.ground)?.fittings??null,size:r.size??null})
export function createConsumers<C extends Change>(cues:()=>Cue[],keep:(c:Cue)=>void,local:(t:number)=>string){
 const adapters=new Map<string,{adapter:Adapter<C>,sent:Map<string,string>}>()
 const guard=(fn:()=>void)=>{try{fn()}catch(error){console.error(owner,error)}}
 function bookings(entry:{adapter:Adapter<C>,sent:Map<string,string>},next:Frame){
  const live=new Set<string>()
  for(const r of next.sessions.filter(r=>r.site==='field-house')){
   live.add(r.id)
   const mark=JSON.stringify([r.start,r.end,r.status,r.reason,r.resources,r.roster])
   if(entry.sent.get(r.id)===mark)continue
   entry.sent.set(r.id,mark)
   guard(()=>entry.adapter.applyBooking!(next.revision,freeze({...r,equipment:equipment(r),staffing:r.kind==='closure'?0:1,assignments:r.roster??[]})))
  }
  for(const id of entry.sent.keys())if(!live.has(id))entry.sent.delete(id)
 }
 function send(name:string,c:C){
  const entry=adapters.get(name)
  if(!entry)return
  const {adapter}=entry,site=owners[name]
  if(adapter.change){
   const at=(f:Frame|null)=>f&&site?freeze({...f,sessions:f.sessions.filter(r=>r.site===site)}):f
   const previous=at(c.previous),next=at(c.next)!
   if(!site||!c.previous||next.sessions.length||previous?.sessions.length)guard(()=>adapter.change!({...c,previous,next}))
  }
  if(adapter.applyBooking)bookings(entry,c.next)
 }
 // One receipt for each real transition. Only a call made as it happens is voiced.
 // A cancellation or delay has no time of its own, so it takes the time it was noticed.
 function announce(rows:readonly Row[],instant:number,arriving=false,noticed=instant){
  const known=new Set(cues().map(c=>c.id))
  for(const r of rows){
   if(r.kind!=='varsity'||!r.fixtureId)continue
   const moments:[Cue['kind'],number,string?][]=r.withdrawn?[['cancelled',noticed]]:
    [['doors',r.doors],['kickoff',r.kickoff],['finish',r.end],...r.delay?[['delay',noticed,String(r.start)] as [Cue['kind'],number,string]]:[]]
   for(const [kind,at,detail] of moments){
    const id=[r.fixtureId,r.date,kind,...detail?[detail]:[]].join('/')
    if(at>instant||known.has(id))continue
    const cue:Cue=freeze({id,kind,site:r.site,instant:at,local:local(at),teams:[...r.teams??[]],reason:r.reason,voiced:!arriving&&instant-at<=minute})
    keep(cue)
    if(cue.voiced)for(const {adapter} of adapters.values())if(adapter.announce)guard(()=>adapter.announce!(cue))
   }
  }
 }
 return {announce,send:(c:C)=>{for(const name of [...adapters.keys()])send(name,c)},
  hook:<K extends 'credential'|'route'|'roster'|'members'>(k:K)=>{
   for(const {adapter} of adapters.values())if(adapter[k])return (adapter[k] as Function).bind(adapter) as NonNullable<Adapter<C>[K]>
  },
  attach(name:string,adapter:Adapter<C>,first:C){
   const entry={adapter,sent:new Map<string,string>()}
   adapters.set(name,entry);send(name,first)
   return ()=>{if(adapters.get(name)===entry)adapters.delete(name)}
  },
  // Say plainly which installed parts of the city are missing.
  unbound:()=>freeze([...Object.keys(owners).filter(n=>!adapters.has(n)),
   ...(['credential','route','roster'] as const).filter(k=>![...adapters.values()].some(a=>a.adapter[k])).map(k=>({credential:'watcard',route:'resident routes',roster:'sport-intramurals'})[k])]),
  size:()=>adapters.size,clear:()=>adapters.clear()}
}
