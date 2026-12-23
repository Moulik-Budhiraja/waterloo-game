import {check,freeze,integer,key,valid,type Definition,type Place,type View} from '../inventory-and-ownership/graph.ts'
import {itemId,type Inventory,type Request,type Change} from '../inventory-and-ownership/index.ts'
import {reachable} from '../inventory-and-ownership/rights.ts'
import {LocalIndex} from '../interaction-arbitration/geometry.ts'
import {award,draw,equip,grade,level,markers,match,quality,risk,strokes,period,tolerance,type Discipline,type Marker,type Need} from './rules.ts'
import {checkMaterial,checkProduct,checkStation,fits,materials as baseMaterials,products as baseProducts,
  type Material,type Point,type Product,type Route,type Station,type Vessel} from './catalogue.ts'
import {apply,evidence,fresh,producer,progress,type Data,type Evidence} from './record.ts'
export type * from './catalogue.ts'
export type * from './record.ts'
export type {Discipline,Need,Tool} from './rules.ts'
export {producer} from './record.ts'

const reach=1.2,allowance=.45,shoulder=1.374,near=1.5,height=.75,tip=.02,recovery=.1
export type Body={feet:Point,city:string,room:string,level:number,ready:boolean}
// A player actor also claims the body for the length of the job.
export type Actor={read:()=>Body|undefined,hold?:(plan:Plan)=>Hold|undefined}
type Unit={slot:string,id:string,revision:number}
export type Plan={actor:string,station:string,product:string,route:string,beneficiary:string,units:Unit[],versions:[number,number],terms:string}
export type Shortage={slot:string,name:string,source:string}
export type Preview=Readonly<{
  status:'ready'|'blocked',reason?:string,product:string,name:string,route:string,method:string,verb:string,
  units:Unit[],shortages:Shortage[],tools:string[],missing:Need[],seconds:number,strokes:number,
  points:number,skill:number,failure:number,quality:number,grade:string,waste:number,loss:string,plan?:Plan
}>
export type Event=Readonly<{sequence:number,type:string,job?:string,actor:string,station?:string,route?:string,elapsed:number,
  ids:readonly string[],index?:number,reason?:string,result?:Evidence}>
// The interaction and activity owners hold the press and the body for the player.
export type Hold={
  contact?:()=>boolean,commit?:(effect:()=>boolean)=>boolean,miss?:()=>void,
  recover?:()=>void,finish?:()=>void,cancel?:(reason:string)=>void
}
type Entry<T>={value:T,version:number}
type Job={
  id:string,start:number,plan:Plan,terms:string,station:Entry<Station>,recipe:Entry<Product>,route:Route,tools:string[],compartment?:string,
  markers:Marker[],next:number,elapsed:number,total:number,hold:Hold,status:'working'|'recovering'|'missed',outcome?:Evidence
}
export type Status=Readonly<{id:string,actor:string,status:string,elapsed:number,total:number,progress:number,remaining:number,result?:Evidence,reason?:string}>
type Options={
  inventory:Inventory,minute:()=>number,clear:(a:Point,b:Point)=>boolean,saved?:Data,seed?:number,signal?:AbortSignal,
  checkpoint?:()=>void,
  // True when that owner's latest state is confirmed on disk.
  durable?:(owner:'crafting'|'inventory')=>boolean
}
const flat=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const units=(p:Plan)=>p.units.map(u=>u.id)

export function createCrafting({inventory,minute,clear,saved,seed=0,signal=new AbortController().signal,checkpoint=()=>{},durable=()=>true}:Options){
  let state:Data=structuredClone(saved??fresh(seed>>>0)),confirmed:Data|undefined
  let sequence=0,delivering=false,forced:number|undefined,visits=0
  const materials=new Map<string,Entry<Material>>(),products=new Map<string,Entry<Product>>(),stations=new Map<string,Entry<Station>>()
  const vessels=new Map<string,Vessel>(),actors=new Map<string,Actor>(),jobs=new Map<string,Job>(),ended=new Map<string,Status>()
  const selected=new Map<string,string>(),listeners=new Set<{filter:Partial<Event>,fn:(e:Event)=>void}>(),queue:Event[]=[]
  const index=new LocalIndex<Station>()
  const live=()=>signal.throwIfAborted()

  function emit(type:string,actor:string,extra:Partial<Event>={}){
    queue.push(freeze({elapsed:0,ids:[],...extra,sequence:++sequence,type,actor}))
  }
  function flush(){
    if(delivering)return
    delivering=true
    try{
      while(queue.length){
        const event=queue.shift()!
        for(const sub of [...listeners])if(listeners.has(sub)&&Object.entries(sub.filter).every(([k,v])=>event[k as keyof Event]===v))
          try{sub.fn(event)}catch(error){console.error('crafting listener',error)}
      }
    }finally{delivering=false}
  }
  const note=(job:Job,type:string,extra:Partial<Event>={})=>emit(type,job.plan.actor,{job:job.id,station:job.plan.station,route:job.plan.route,elapsed:job.elapsed,ids:units(job.plan),...extra})

  // Versioned batches. An identical repeat keeps the running jobs that use it.
  function registry<T extends {id:string}>(map:Map<string,Entry<T>>,validate:(v:T)=>void,moved:(next?:T,old?:T)=>void=()=>{}){
    const drop=(id:string)=>{moved(undefined,map.get(id)?.value);map.delete(id)}
    const owners=new Map<string,{revision:number,terms:string,ids:string[],remove:()=>void}>()
    return (owner:string,revision:number,rows:readonly T[])=>{
      live();check(!delivering,'busy');check(valid(owner));integer(revision,1)
      const old=owners.get(owner),terms=JSON.stringify(rows)
      if(old?.revision===revision){check(old.terms===terms,'conflict');return old.remove}
      check(revision===(old?.revision??0)+1,'gap')
      const ids=rows.map(r=>r.id)
      check(new Set(ids).size===ids.length,'duplicate')
      for(const row of rows){validate(row);check(!map.has(row.id)||old?.ids.includes(row.id),'owned')}
      for(const id of old?.ids??[])drop(id)
      for(const row of rows){
        const value=Object.freeze({...row})
        map.set(row.id,{value,version:revision});moved(value)
      }
      const entry={revision,terms,ids,remove(){
        if(owners.get(owner)!==entry)return
        owners.delete(owner)
        for(const id of ids)drop(id)
      }}
      owners.set(owner,entry)
      return entry.remove
    }
  }
  const registerMaterials=registry(materials,checkMaterial),registerRecipes=registry(products,checkProduct),registerStations=registry(stations,checkStation,(next,old)=>{
    if(old)index.remove(old)
    if(next)index.put(next,next.base,reach)
  })
  registerMaterials(producer,1,baseMaterials)
  registerRecipes(producer,1,baseProducts)
  function put<T>(map:Map<string,T>,id:string,value:T){
    live();check(valid(id)&&!map.has(id),'duplicate')
    map.set(id,value)
    return ()=>{if(map.get(id)===value)map.delete(id)}
  }

  const shoulderOf=(b:Body)=>({...b.feet,y:b.feet.y+shoulder})
  function stance(actor:string,s:Station,body=actors.get(actor)?.read()):string|undefined{
    if(!body?.ready)return 'actor'
    const {place,base,point}=s
    if(body.city!==place.city||body.room!==place.room||body.level!==place.level)return 'floor'
    if(flat(body.feet,base)>reach+tolerance||Math.abs(body.feet.y-base.y)>allowance+tolerance)return 'reach'
    if(!clear(shoulderOf(body),point))return 'blocked'
  }
  function open(id:string){
    const v=inventory.get(id)
    return !!v&&!v.sealedBy&&!['sealed','locked'].includes(v.def.closure??'')
  }
  // 0 carried, 1 in the open station store, 2 loose beside the work point.
  function access(actor:string,s:Station,v:View){
    if(v.def.fixed||v.sealedBy||v.thefts?.length||['sealed','locked'].includes(v.def.closure??'')||v.def.condition==='broken'||inventory.contents(v.id).length)return
    if(v.holder)return reachable(v,actor,inventory.get)?0:undefined
    const p=v.place
    if('parent' in p)return p.parent===s.input.unit&&p.slot===s.input.slot&&open(p.parent)?1:undefined
    if(!('xyz' in p)||p.anchor!==s.place.anchor||p.city!==s.place.city||p.room!==s.place.room||p.level!==s.place.level)return
    const [x,y,z]=p.xyz,at={x,y,z},body=actors.get(actor)?.read()
    if(!body||flat(at,s.point)>near+tolerance||Math.abs(y-s.point.y)>height+tolerance)return
    return clear(s.point,at)&&clear(shoulderOf(body),at)?2:undefined
  }
  function mayConvert(v:View,actor:string){
    return v.owner===actor||!!v.grants?.some(g=>g.actor===actor&&g.uses.includes('convert')&&(g.end===undefined||minute()<g.end))
  }
  function stock(actor:string,s:Station){
    const rank=['common','uncommon','rare'],busy=new Set([...jobs.values()].filter(j=>j.status==='working').flatMap(j=>units(j.plan)))
    const rows:{v:View,m:Material,order:(number|string)[],lawful:boolean}[]=[]
    for(const v of new Set([...inventory.held(actor),...inventory.contents(s.input.unit),...inventory.at(s.place.anchor)])){
      const m=materials.get(v.def.kind)?.value
      if(!m||busy.has(v.id))continue
      const where=access(actor,s,v)
      if(where!==undefined)rows.push({v,m,lawful:mayConvert(v,actor),order:[rank.indexOf(m.rarity),where,v.id]})
    }
    return rows.sort((a,b)=>{
      const i=a.order.findIndex((n,i)=>n!==b.order[i])
      return i<0?0:a.order[i]<b.order[i]?-1:1
    })
  }
  function sampled(s:Station,actor:string,stroke=0){
    return s.sample?s.sample(actor,stroke):{open:true,power:true,permitted:true}
  }
  function find(route:string){
    const [id,name]=JSON.parse(route) as string[]
    const recipe=products.get(id),found=recipe?.value.routes.find(r=>r.id===name)
    if(!recipe||!found)throw Error('missing')
    return {recipe,route:found}
  }
  function compartments(s:Station){
    const bin=inventory.get(s.output.unit)?.def.bins?.[s.output.slot]
    if(!bin||!open(s.output.unit))return []
    if(!bin.separate)return [undefined]
    const taken=new Set(inventory.contents(s.output.unit).flatMap(v=>'parent' in v.place&&v.place.slot===s.output.slot?[v.place.position]:[]))
    for(const j of jobs.values())if(j.status==='working'&&j.plan.station===s.id)taken.add(j.compartment)
    return Array.from({length:bin.count},(_,i)=>'c'+(i+1)).filter(c=>!taken.has(c))
  }
  const store=(s:Station,position?:string):Place=>({parent:s.output.unit,slot:s.output.slot,...(position?{position}:{})})
  function request(actor:string,changes:Change[]):{request?:Request,reason?:string}{
    const q:Request={producer,serial:inventory.serial(producer),actor,minute:minute(),expected:{},changes}
    const plan=inventory.preview(q)
    if(plan.status!=='valid')return {reason:plan.status==='refused'?plan.reason:plan.status}
    q.expected=plan.expected
    return {request:q}
  }
  function transact(actor:string,changes:Change[]){
    const {request:q,reason}=request(actor,changes)
    if(!q)return {status:'refused',reason} as const
    const r=inventory.commit(q)
    return r.status==='committed'?{status:'committed'} as const:{status:'refused',reason:r.status==='refused'?r.reason:r.status} as const
  }
  function made(p:Product,id:string,owner:string,place:Place,q:number,cause:string):Change{
    return {id,kind:'issue',owner,place,cause,def:{...p.def,use:producer,condition:`${grade(q)} ${q}/${q}`}}
  }
  function nextItem(p:Product,actor:string,start:number){return itemId(producer,key(p.id,actor,start),1)}

  function preview(actor:string,station:string,route:string,pins:Record<string,string>={}):Preview{
    live();visits++
    const entry=stations.get(station)
    check(entry,'missing')
    const s=entry.value,{recipe,route:r}=find(route),p=recipe.value
    const row=progress(state,actor,r.discipline),skill=level(row.points),now=sampled(s,actor)
    const rows=stock(actor,s),byId=new Map(rows.map(x=>[x.v.id,x]))
    const options=(lawful:boolean)=>r.slots.map(slot=>rows.filter(x=>x.lawful===lawful&&fits(slot,x.m,x.v.def)).map(x=>x.v.id))
    const picked=match(options(true),r.slots.map(slot=>pins[slot.id]))
    const chosen=r.slots.flatMap((slot,i):Unit[]=>picked[i]?[{slot:slot.id,id:picked[i]!,revision:byId.get(picked[i]!)!.v.revision}]:[])
    const shortages=r.slots.filter((_,i)=>!picked[i]).map(({id,name,source})=>({slot:id,name,source}))
    const reserved=new Set([...jobs.values()].filter(j=>j.plan.station===station).flatMap(j=>j.tools))
    const {chosen:tools,missing,surplus}=equip(r.needs,s.tools,t=>!!now?.permitted&&(!t.powered||now.power),slot=>{
      const unit=chosen.find(u=>u.slot===slot)
      return unit&&byId.get(unit.id)!.v.def.size[0]
    })
    const mass=chosen.reduce((n,u)=>n+byId.get(u.id)!.v.gross,0)
    const q=quality(r.difficulty,skill,surplus),failure=risk(r.difficulty,skill,surplus)
    const used=new Set(chosen.map(u=>u.id))
    const hands=inventory.held(actor).some(v=>v.grip&&!used.has(v.id))
    const running=[...jobs.values()].filter(j=>j.plan.station===station).length
    const reason=stance(actor,s)??(!now?'unavailable':!now.open?'closed':!now.permitted?'permission':!r.families.includes(s.family)?'station':
      [...jobs.values()].some(j=>j.plan.actor===actor)||running>=s.slots||tools.some(t=>reserved.has(t.id))?'busy':
      missing.length?'tools':shortages.length?options(false).some((list,i)=>!picked[i]&&list.length)?'authority':'stock':
      hands?'hands':mass<p.def.mass?'mass':!compartments(s).length?'output':undefined)
    const base={product:p.id,name:p.name,route,method:r.name,verb:r.verb,units:chosen,shortages,tools:tools.map(t=>t.id),missing,
      seconds:Math.round(strokes[r.difficulty-1]*period*10)/10,strokes:strokes[r.difficulty-1],points:row.points,skill,failure,
      quality:q,grade:grade(q),waste:Math.max(0,mass-p.def.mass),loss:r.slots.find(x=>x.id===r.loss)!.name}
    if(reason)return freeze({status:'blocked' as const,reason,...base})
    const plan:Plan={actor,station,product:p.id,route,beneficiary:actor,units:chosen,versions:[entry.version,recipe.version],
      terms:JSON.stringify([base.tools,failure,q,row.next])}
    return freeze({status:'ready' as const,...base,plan})
  }
  function list(actor:string,station:string){
    live()
    const family=stations.get(station)?.value.family
    const routes=[...products.values()].map(e=>e.value).sort((a,b)=>a.id<b.id?-1:1).flatMap(p=>
      [...p.routes].sort((a,b)=>a.id<b.id?-1:1).filter(r=>family!==undefined&&r.families.includes(family)).map(r=>key(p.id,r.id)))
    return freeze(routes.map(r=>preview(actor,station,r)))
  }

  const same=(a:Plan,b:Plan)=>JSON.stringify(a)===JSON.stringify(b)
  function describe(j:Job,status:string=j.status,reason?:string):Status{
    return freeze({id:j.id,actor:j.plan.actor,status,elapsed:j.elapsed,total:j.total,progress:Math.min(1,Math.max(0,j.elapsed/j.total)),
      remaining:Math.ceil(Math.max(0,j.total-j.elapsed)*10-tolerance)/10,...(j.outcome?{result:j.outcome}:{}),...(reason?{reason}:{})})
  }
  function job(id:string){
    live()
    const j=jobs.get(id),old=j?undefined:state.results.find(r=>r.job===id)
    return j?describe(j):ended.get(id)??(old&&freeze({id,actor:old.actor,status:old.outcome,elapsed:0,total:0,progress:1,remaining:0,result:structuredClone(old)}))
  }
  const nextStart=(actor:string)=>1+Math.max(state.starts[actor]??0,...[...jobs.values()].filter(j=>j.plan.actor===actor).map(j=>j.start))
  function start(input:Plan,serial:number):{status:'started'|'duplicate'|'refused',job?:Status,reason?:string}{
    live()
    const refuse=(reason:string)=>{emit('refusal',input.actor,{station:input.station,route:input.route,reason});flush();return {status:'refused' as const,reason}}
    if(delivering)return {status:'refused',reason:'busy'}
    const id=key(input.actor,serial),running=jobs.get(id)
    if(running)return same(running.plan,input)?{status:'duplicate',job:describe(running)}:refuse('conflict')
    if(terms.has(id))return terms.get(id)===JSON.stringify(input)?{status:'duplicate',job:job(id)}:refuse('conflict')
    if(serial!==nextStart(input.actor))return refuse('gap')
    if(!writable())return refuse('save')
    let now:Preview
    try{now=preview(input.actor,input.station,input.route,Object.fromEntries(input.units.map(u=>[u.slot,u.id])))}
    catch(error){return refuse((error as Error).message)}
    if(!now.plan)return refuse(now.reason!)
    if(!same(now.plan,input))return refuse('stale')
    const station=stations.get(input.station)!,{recipe,route}=find(input.route)
    const list=markers(route.difficulty),compartment=compartments(station.value)[0]
    const body=actors.get(input.actor)!
    const j:Job={id,start:serial,plan:freeze(structuredClone(now.plan)),terms:JSON.stringify(input),station,recipe,route,tools:now.tools as string[],compartment,
      markers:list,next:0,elapsed:0,total:list.at(-1)!.time,hold:{},status:'working'}
    // Both endings must fit the inventory now. Contact checks them again.
    const ready=batch(j,true,now.quality)
    if(!ready.request)return refuse(ready.reason??'output')
    const hold=body.hold?body.hold(j.plan):{}
    if(!hold)return refuse('activity')
    j.hold=hold
    jobs.set(id,j)
    note(j,'begin');note(j,'started')
    flush()
    return {status:'started',job:describe(j)}
  }
  const terms=new Map<string,string>()
  function close(j:Job,status:string,reason?:string){
    jobs.delete(j.id)
    ended.set(j.id,describe(j,status,reason));terms.set(j.id,j.terms)
    if(ended.size>256){const old=ended.keys().next().value!;ended.delete(old);terms.delete(old)}
    state.starts={...state.starts,[j.plan.actor]:Math.max(j.start,state.starts[j.plan.actor]??0)}
  }
  function interrupt(j:Job,reason:string){
    if(!jobs.has(j.id))return
    if(j.status!=='working'){finish(j,reason);return}
    close(j,'cancelled',reason)
    note(j,'cancel',{reason})
    j.hold.cancel?.(reason)
    flush()
  }
  function finish(j:Job,reason?:string){
    close(j,j.outcome?.outcome??'missed',reason)
    note(j,'finish',{reason})
    j.hold.finish?.()
    flush()
  }

  // Everything that must still hold just before each stroke.
  function fault(j:Job,stroke:number){
    const {plan,station}=j,s=station.value
    if(stations.get(plan.station)!==station)return 'station'
    if(products.get(plan.product)!==j.recipe)return 'recipe'
    const where=stance(plan.actor,s)
    if(where)return where
    const now=sampled(s,plan.actor,stroke)
    if(!now||!now.open)return 'closed'
    if(!now.permitted)return 'permission'
    if(j.tools.some(id=>{const t=s.tools.find(t=>t.id===id);return !t||t.powered&&!now.power}))return 'power'
    for(const u of plan.units){
      const v=inventory.get(u.id)
      if(!v||v.revision!==u.revision||!mayConvert(v,plan.actor)||access(plan.actor,s,v)===undefined)return 'stock'
    }
    if(!open(s.output.unit))return 'output'
  }
  function batch(j:Job,success:boolean,q:number){
    const {plan,route,recipe}=j,p=recipe.value,row=progress(state,plan.actor,route.discipline)
    const mass=plan.units.reduce((n,u)=>n+inventory.get(u.id)!.gross,0)
    const lost=plan.units.find(u=>u.slot===route.loss)!,item=nextItem(p,plan.actor,j.start)
    const e:Evidence={phase:'terminal',job:j.id,actor:plan.actor,start:j.start,discipline:route.discipline,ordinal:row.next,outcome:success?'made':'failed',
      before:row.points,points:award(row.points,success),station:plan.station,product:p.id,route:plan.route,quality:success?q:0,grade:success?grade(q):'failed',
      used:success?units(plan):[lost.id],waste:success?mass-p.def.mass:inventory.get(lost.id)!.gross,...(success?{item}:{lost:lost.id,operation:route.verb})}
    const cause=JSON.stringify(e)
    const changes:Change[]=success?[...units(plan).map((id):Change=>({id,kind:'retire',cause,successors:[item]})),
      made(p,item,plan.beneficiary,store(j.station.value,j.compartment),q,cause)]:[{id:lost.id,kind:'retire',cause}]
    return {evidence:e,...request(plan.actor,changes)}
  }
  function writable(){
    if(durable('crafting'))return true
    checkpoint()
    return durable('crafting')
  }
  // Save the exact request first. After a reload the inventory's own journal
  // decides whether it happened. Progress is projected only once that journal is on disk.
  function dispatch(q:Request,e:Evidence){
    if(!state.intents.length)confirmed=structuredClone(state)
    state.intents=[...state.intents,q]
    checkpoint()
    if(!durable('crafting')||inventory.commit(q).status!=='committed'){
      state.intents=state.intents.filter(x=>x!==q)
      settle()
      return false
    }
    apply(state,e,q.serial)
    settle()
    return true
  }
  function settle(){
    if(!state.intents.length||durable('inventory')){state.intents=[];confirmed=undefined}
    checkpoint()
  }
  function strike(j:Job){
    const {plan,route,station}=j,last=j.markers[j.next+1].kind==='end'
    const gap=sampled(station.value,plan.actor,j.markers[j.next].index)?.tip??0
    const index=j.markers[j.next].index
    if(!(gap<=tip+tolerance)){
      j.status='missed'
      j.total=j.elapsed+recovery
      note(j,'miss',{index});j.hold.miss?.()
      return
    }
    note(j,'stroke',{index})
    if(!last)return
    const row=progress(state,plan.actor,route.discipline)
    const [,failure,q]=JSON.parse(plan.terms) as [string[],number,number]
    const made=batch(j,true,q),lost=batch(j,false,q)
    if(!made.request||!lost.request){interrupt(j,made.reason??lost.reason??'output');return}
    if(j.hold.contact&&!j.hold.contact()){interrupt(j,'contact');return}
    note(j,'contact',{index})
    const roll=forced??draw(state.seed,plan.actor,route.discipline,row.next)
    const chosen=roll<failure?lost:made
    const effect=()=>dispatch(chosen.request!,chosen.evidence)
    if(!(j.hold.commit?j.hold.commit(effect):effect())){interrupt(j,'commit');return}
    j.status='recovering';j.outcome=freeze(chosen.evidence)
    const result=j.outcome,ids=result.item?[...result.used,result.item]:result.used
    note(j,'commit',{ids});note(j,'result',{result,ids});note(j,'practice',{result,ids})
    j.hold.recover?.()
    note(j,'recover')
  }
  function advance(dt:number){
    if(signal.aborted||!(dt>0)||!Number.isFinite(dt))return
    for(const j of [...jobs.values()].sort((a,b)=>a.plan.actor<b.plan.actor?-1:1)){
      const until=j.elapsed+dt
      while(jobs.has(j.id)){
        const mark=j.status==='missed'?{time:j.total,kind:'end' as const,index:0}:j.markers[j.next]
        if(j.status==='working'){
          const reason=fault(j,mark.index)
          if(reason){interrupt(j,reason);break}
        }
        if(mark.time>until+tolerance){j.elapsed=until;break}
        j.elapsed=mark.time
        if(mark.kind==='peak')note(j,'peak',{index:mark.index})
        else if(mark.kind==='stroke')strike(j)
        else{finish(j);break}
        if(j.status!=='missed')j.next++
        flush()
      }
    }
    flush()
  }

  function product(id:string){
    live()
    const v=inventory.get(id),p=v&&products.get(v.def.kind)?.value
    const wear=v?.def.condition?.match(/^(rough|standard|fine) (\d+)\/(\d+)$/)
    if(!v||!p||!wear)return
    const source=inventory.history(id).flatMap(e=>e.terms.changes).find(c=>c.id===id&&c.kind==='issue')?.cause
    return freeze({id,definition:p.id,owner:v.owner,holder:v.holder,mass:v.gross,grade:wear[1],uses:Number(wear[2]),quality:Number(wear[3]),
      history:source?JSON.parse(source) as Evidence:undefined})
  }
  function use(actor:string,id:string){
    live()
    const refuse=(reason:string)=>{emit('refusal',actor,{ids:[id],reason});flush();return {status:'refused' as const,reason}}
    if(delivering)return {status:'refused' as const,reason:'busy'}
    const v=inventory.get(id),item=product(id),body=actors.get(actor)?.read()
    if(!v||!item||v.holder!==actor||!v.grip)return refuse('hands')
    if(!item.uses)return refuse('repair')
    if(!body)return refuse('actor')
    const target=[...vessels.values()].map(vessel=>({vessel,now:vessel.read()})).filter(({now})=>now?.open&&flat(now.point,body.feet)<=reach+tolerance&&
      Math.abs(now.point.y-body.feet.y-shoulder)<=height+tolerance&&clear(shoulderOf(body),now.point))
      .sort((a,b)=>flat(a.now!.point,body.feet)-flat(b.now!.point,body.feet)||(a.vessel.id<b.vessel.id?-1:1))[0]?.vessel
    if(!target)return refuse('vessel')
    const def:Definition={...v.def,condition:`${item.grade} ${item.uses-1}/${item.quality}`}
    const done=transact(actor,[{id,kind:'update',def,cause:JSON.stringify({phase:'use',use:'stir',target:target.id,uses:item.uses-1})}])
    if(done.status!=='committed')return refuse(done.reason??'inventory')
    target.mix({actor,unit:id})
    emit('use',actor,{ids:[id,target.id]})
    flush()
    return {status:'used' as const,uses:item.uses-1}
  }
  function waiting(actor:string,station:string){
    const s=stations.get(station)?.value
    if(!s||stance(actor,s)||!open(s.output.unit))return
    return inventory.contents(s.output.unit).find(v=>v.owner===actor&&'parent' in v.place&&v.place.slot===s.output.slot&&products.has(v.def.kind))
  }
  const holding=(id:string):Change[]=>[{id,kind:'hold',holder:null,cause:'collect'}]
  // Recover attempts whose progress write was lost. A request the inventory never
  // kept leaves its stock untouched, so it is dropped rather than replayed.
  if(state.intents.length){
    const intents=state.intents
    state.intents=[]
    for(const q of intents){
      const found=inventory.preview(q)
      if(found.status==='duplicate')try{apply(state,evidence(q),q.serial)}
      catch(error){console.warn('crafting recovery',q.serial,(error as Error).message)}
    }
  }

  const service=Object.freeze({
    registerMaterials,registerRecipes,
    registerStations,
    registerVessel:(v:Vessel)=>put(vessels,v.id,v),registerActor:(id:string,a:Actor)=>put(actors,id,a),
    list,preview,job,product,use,
    start,nextStart,
    select(actor:string,station:string,route?:string){
      live()
      if(route===undefined)selected.delete(key(actor,station))
      else{find(route);selected.set(key(actor,station),route)}
    },
    // The chosen route, or the first one that can start here.
    offer(actor:string,station:string){
      const route=selected.get(key(actor,station)),known=route!==undefined&&products.has(JSON.parse(route)[0])
      if(!known)return list(actor,station).find(p=>p.plan)
      const p=preview(actor,station,route!)
      return p.plan?p:undefined
    },
    cancel(id:string){
      live()
      const j=jobs.get(id)
      if(j)interrupt(j,'cancelled')
      return job(id)
    },
    practice(actor:string,discipline:Discipline){
      live()
      const {points}=progress(state,actor,discipline)
      return freeze({points,of:100,level:level(points),levels:10,toNext:points===100?0:10-points%10})
    },
    stations:()=>{live();return freeze([...stations.keys()].sort())},
    near:(p:Point)=>index.near(p),
    station:(id:string)=>stations.get(id)?.value,
    result:(id:string)=>products.get(id)?.value,
    material:(id:string)=>materials.get(id)?.value,
    waiting(actor:string,station:string){
      live()
      const v=waiting(actor,station)
      return v&&inventory.held(actor).filter(h=>h.grip).length<2?v:undefined
    },
    collect(actor:string,station:string,id:string){
      live()
      return waiting(actor,station)?.id===id?transact(actor,holding(id)):{status:'refused',reason:'reach'} as const
    },
    give(actor:string,id:string,recipient:string,place:Place){
      live()
      return transact(actor,[{id,kind:'give',recipient,place,cause:'gift'}])
    },
    // A material owner issues stock here after its own purchase or salvage step.
    supply(actor:string,name:string,material:string,owner:string,place:Place,source:string,size?:Definition['size'],mass?:number){
      live();check(valid(source)&&valid(name))
      const m=materials.get(material)?.value
      check(m,'missing')
      const id=itemId(producer,key('stock',name),1)
      return {id,...transact(actor,[{id,kind:'issue',owner,place,def:{...m.def,...(size?{size}:{}),...(mass?{mass}:{})},cause:JSON.stringify({phase:'supply',source})}])}
    },
    subscribe(filter:Partial<Pick<Event,'job'|'station'|'actor'|'type'>>,fn:(e:Event)=>void){
      live()
      const sub={filter,fn}
      listeners.add(sub)
      return ()=>{listeners.delete(sub)}
    }
  })
  return {service,advance,settle,
    interrupt(actor:string,reason:string){for(const j of [...jobs.values()])if(j.plan.actor===actor)interrupt(j,reason)},
    running:(actor:string)=>[...jobs.values()].find(j=>j.plan.actor===actor)?.id,
    pending:()=>state.intents.length>0,
    save():Data{return structuredClone(confirmed?{...confirmed,intents:state.intents}:state)},
    dispose(){
      for(const j of [...jobs.values()]){jobs.delete(j.id);j.hold.cancel?.('unload')}
      listeners.clear();queue.length=0
    },
    // Loopback fixtures only. Nothing in play reaches these.
    test:{
      force(n?:number){forced=n},
      seed(actor:string,discipline:Discipline,points:number){
        const row=progress(state,actor,discipline)
        state.practice=[...state.practice.filter(p=>p!==row),{...row,points}]
      },
      audit:()=>({visits,stations:stations.size,jobs:jobs.size,listeners:listeners.size,actors:actors.size,products:products.size,sequence})
    }}
}
export type Runtime=ReturnType<typeof createCrafting>
export type Crafting=Runtime['service']
