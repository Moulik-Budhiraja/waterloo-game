import {pages} from './pages.ts'
import {article,local,search} from './projects.ts'
export type {Publication,PageRef} from './pages.ts'
import {lessons,type Hosts} from './lessons.ts'
import {studyFact,visitFact,teacher,studySource,type Social} from './receipts.ts'
export type {Hosts,Meeting,Stage,Salvage,Assignment} from './lessons.ts'
import {check,freeze,integer,key,valid,type Inventory,type Data as InventoryData} from '../inventory-and-ownership/index.ts'
import type {Crafting,Known,Point} from '../crafting-system/index.ts'
import {producer} from '../crafting-system/record.ts'
import {accepts,identity,index,made,replay,type Data,type Fact} from './record.ts'
import {trials,type Inspection} from './trials.ts'
export type {Quote,Inspection} from './trials.ts'
export {accepts}

type Location={room:string,level:number,city:string}
export type Perception={
  kind:'world',revision:number,loaded:boolean,front:boolean,awake:boolean,present:boolean,
  observer:Location,object:Location,eye:Point,point:Point,x:number,y:number,depth:number,
  barrier:'clear'|'transmitting'|'blocked'
}
export type Profile={id:string,product:string,observe:(actor:string)=>Perception|undefined}
export type Change=Readonly<{type:'seen'|'learned'|'invalidated'|'unavailable',actor:string,revision:number,handle?:string,product?:string}>
type Options={hosts?:Hosts,confirmedSocial?:()=>Social|undefined,craft:Crafting,inventory:Inventory,minute:()=>number,signal?:AbortSignal,saved?:Data,
  confirmed?:()=>InventoryData|undefined,checkpoint?:()=>void,protected?:boolean,inspection?:()=>Inspection|undefined,actor?:(id:string)=>boolean}

export function visible(v:Perception,revision:number){
  const {observer:a,object:b,point:p,eye:e}=v
  if(v.kind!=='world'||v.revision!==revision||!v.loaded||!v.front||!v.awake||!v.present||
    !a||!b||a.city!==b.city||a.room!==b.room||a.level!==b.level||
    !['clear','transmitting'].includes(v.barrier))return false
  const d=Math.hypot(p.x-e.x,p.y-e.y,p.z-e.z)
  return d>0&&d<=3&&v.depth>0&&Number.isFinite(v.depth)&&Math.abs(v.x)<=.5&&Math.abs(v.y)<=.5
}

export function createDiscovery({hosts,confirmedSocial=()=>hosts?.residents.socialSource().events??[],craft:c,inventory:inv,minute,signal,saved,confirmed=inv.save,checkpoint=()=>{},
  protected:locked=false,inspection,actor:exists=valid}:Options){
  let stopped=false,delivering=false,ready=false,revision=0,sequence=0
  let durable:Data={cursor:0,facts:[]}
  const outlines=new Map<string,string>()
  function outline(actor:string,product:string){
    const k=key(actor,product)
    if(!outlines.has(k))outlines.set(k,'shape-'+(outlines.size+1))
    return outlines.get(k)!
  }
  const rows=new Map<string,Fact>(),pending=new Map<number,Fact>()
  const visits=new Map<number,Fact>()
  const listeners=new Set<{filter:Partial<Change>,fn:(event:Change)=>void}>()
  const profiles=new Map<string,{revision:number,records:Profile[],handle:ReturnType<typeof binding>}>()
  const live=()=>{signal?.throwIfAborted();if(stopped)throw new DOMException('Stopped','AbortError')}
  function write(){live();check(!delivering,'Nested discovery change')}
  function emit(event:Omit<Change,'revision'>){
    const e=freeze({...event,revision:++revision})
    delivering=true
    try{
      for(const s of [...listeners])if(listeners.has(s)&&Object.entries(s.filter).every(([k,v])=>e[k as keyof Change]===v))
        try{s.fn(e)}catch{listeners.delete(s)}
    }finally{delivering=false}
  }
  function read(actor:string,product:string):Known{
    live()
    if(actor!=='player'&&school?.author(actor,product))return 'known'
    const f=rows.get(key(actor,product)),p=f&&c.result(product)
    return ready&&p&&f.identity===identity(p)?f.state:'hidden'
  }
  function journal(actor:string){
    live()
    return freeze([...rows.values()].filter(f=>f.actor===actor&&read(actor,f.product)==='known')
      .map(({product,minute,source,producer})=>({product,minute,source,transcript:producer===teacher||producer===local?article(c.result(product)!).join(' '):c.result(product)!.name})))
  }
  function binding(owner:string,revision:number,records:Profile[]){
    function sight(actor:string,id:string){
      write()
      if(!ready||profiles.get(owner)?.handle!==handle||!exists(actor))return false
      const r=records.find(r=>r.id===id),p=r&&c.result(r.product)
      if(!r||!p||rows.has(key(actor,p.id)))return false
      const v=r.observe(actor)
      if(!v||!visible(v,revision)||profiles.get(owner)?.handle!==handle||read(actor,p.id)!=='hidden')return false
      const source=key(owner,id),receipt=key(actor,source,revision,++sequence)
      const f:Fact={actor,product:p.id,source,revision,minute:integer(minute()),receipt,sequence,producer:owner,state:'seen',identity:identity(p)}
      rows.set(index(f),f)
      durable.facts=durable.facts.filter(v=>index(v)!==index(f))
      durable.facts.push(f)
      attempts.withdraw(actor)
      emit({type:'seen',actor,handle:outline(actor,p.id)})
      checkpoint()
      return true
    }
    const handle=Object.freeze({sight,withdraw(){write();if(profiles.get(owner)?.handle===handle)profiles.delete(owner)}})
    return handle
  }
  function register(owner:string,revision:number,input:Profile[]){
    write()
    check(valid(owner)&&owner!==producer&&Array.isArray(input))
    integer(revision,1)
    const old=profiles.get(owner)
    if(old?.revision===revision){
      check(old.records.length===input.length&&input.every(({id,product,observe},i)=>{
        const r=old.records[i]
        return r.id===id&&r.product===product&&r.observe===observe
      }),'Conflicting sight provider')
      return old.handle
    }
    check(revision===(old?.revision??0)+1&&new Set(input.map(r=>r.id)).size===input.length)
    const records=input.map(({id,product,observe})=>{
      check(valid(id)&&!!c.result(product)&&typeof observe==='function')
      return {id,product,observe}
    })
    const handle=binding(owner,revision,records)
    profiles.set(owner,{revision,records,handle})
    return handle
  }
  function restore(data:InventoryData){
    if(locked||ready)return
    try{
      if(saved&&!accepts(saved))throw Error('Invalid discovery record')
      const events=confirmedSocial()
      if(!events)return
      const recovered=replay(c,data,saved,events)
      if(!recovered)return // The next durable owner snapshot may close a gap.
      for(const [id,f] of recovered.rows){rows.set(id,f);sequence=Math.max(sequence,f.sequence)}
      durable={cursor:recovered.cursor,facts:[...rows.values()]}
      const roles=hosts?.roles??saved?.roles
      if(roles)durable.roles=structuredClone(roles)
      ready=true
    }catch{locked=true}
  }
  function settle(){
    live()
    if(locked||ready&&!pending.size&&!visits.size)return
    const data=confirmed()
    if(!data)return
    if(!ready){restore(data);return}
    for(const entry of data.entries){
      if(!('request' in entry)||entry.request.producer!==producer)continue
      const q=entry.request
      if(q.serial<=durable.cursor)continue
      if(q.serial!==durable.cursor+1)break
      const f=pending.get(q.serial)
      if(f){
        if(JSON.stringify(f.producer===studySource?studyFact(c,q):made(c,q))!==JSON.stringify(f))break
        durable.facts=durable.facts.filter(v=>index(v)!==index(f))
        durable.facts.push(f)
        pending.delete(q.serial)
      }
      durable.cursor=q.serial
    }
    if(visits.size)for(const event of confirmedSocial()??[]){
      if(event.producer!==teacher||!visits.has(event.serial))continue
      const f=visits.get(event.serial)!
      if(JSON.stringify(visitFact(c,event))!==JSON.stringify(f))break
      durable.facts=durable.facts.filter(v=>index(v)!==index(f))
      durable.facts.push(f)
      visits.delete(event.serial)
    }
    checkpoint()
  }
  function promote(f:Fact){
    if(read(f.actor,f.product)==='known')return
    rows.set(index(f),f)
    const queue=f.producer===teacher?visits:pending
    queue.set(f.sequence,f)
    attempts.withdraw(f.actor)
    emit({type:'learned',actor:f.actor,product:f.product})
    settle()
  }
  function learn(actor:string,p:NonNullable<ReturnType<Crafting['result']>>,source:string,revision:number){
    if(!ready||read(actor,p.id)==='known')return
    const meaning=identity(p),time=integer(minute())
    const receipt=key(actor,source,revision,++sequence,time,meaning)
    const f:Fact={actor,product:p.id,source,revision,minute:time,receipt,sequence,producer:local,state:'known',identity:meaning}
    rows.set(index(f),f)
    durable.facts=durable.facts.filter(v=>index(v)!==index(f))
    durable.facts.push(f)
    attempts.withdraw(actor)
    emit({type:'learned',actor,product:p.id})
    checkpoint()
  }
  const library=pages(c,write,()=>ready,exists,learn)
  const school=hosts&&lessons(c,inv,hosts,read,promote,write,()=>ready,learn)
  live()
  const attempts=trials(c,inv,read,write,()=>ready)
  let off:(()=>void)|undefined
  function dispose(){
    if(stopped)return
    library.cancel();school?.cancel();stopped=true;off?.();attempts.dispose();listeners.clear();profiles.clear();signal?.removeEventListener('abort',dispose)
  }
  try{
    settle()
    off=c.observe(e=>{
      if(!ready||e.phase!=='terminal'||e.outcome!=='made'||!e.item||rows.get(key(e.actor,e.product))?.state==='known')return
      const event=inv.history(e.item).find(h=>h.producer===producer&&h.terms.changes.some(v=>v.kind==='issue'&&v.id===e.item))
      if(!event||event.terms.changes[0].cause!==JSON.stringify(e))return
      const f=made(c,event.terms)
      if(!f||f.receipt!==e.job||f.actor!==e.actor||f.source!==e.route||f.product!==e.product)return
      rows.set(index(f),f);pending.set(f.sequence,f)
      attempts.withdraw(e.actor)
      emit({type:'learned',actor:e.actor,product:e.product})
      settle()
    })
    signal?.addEventListener('abort',dispose,{once:true})
  }catch(error){dispose();throw error}
  const unavailable=Object.freeze({status:'refused' as const,reason:'unavailable'})
  const service=Object.freeze({read,journal,register,bindSources:library.bindSources,readSpread:library.spread,openPlan:library.plan,attend:school?.attend,
    search(term:string){live();return search(c,term).map(p=>p.name)},
    bindRoster:school?.bindRoster,bindSalvage:school?.bindSalvage,
    ask(encounter:string,project:string){write();return school?.ask(encounter,project)??unavailable},
    study(actor:string,station:string,unit:string){
      write()
      const point=inspection?.()
      if(inspection&&(!point||point.station!==station||!point.valid()))return unavailable
      return school?.study(actor,station,unit)??unavailable
    },
    quote:attempts.quote,withdraw:attempts.withdraw,
    attempt(id:string){
      write()
      const point=inspection?.()
      if(inspection&&!point)return Object.freeze({status:'refused' as const,reason:'inspection'})
      return attempts.attempt(id,point)
    },
    subscribe(filter:Partial<Change>,fn:(e:Change)=>void){
      write()
      const sub={filter,fn}
      listeners.add(sub)
      return ()=>{listeners.delete(sub)}
    }})
  return {service,school,library,dispose,settle,save(){
    live()
    if(ready&&hosts?.roles)durable.roles=structuredClone(hosts.roles)
    return structuredClone(!ready&&saved?saved:durable)
  },
    audit:()=>({ready,locked,revision,pending:pending.size+visits.size,listeners:listeners.size,providers:profiles.size})}
}
export type RecipeDiscovery=ReturnType<typeof createDiscovery>['service']
