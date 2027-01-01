import {check,freeze,integer,key,valid,type Definition,type Place,type View} from '../inventory-and-ownership/graph.ts'
import {itemId,type Inventory,type Request,type Change} from '../inventory-and-ownership/index.ts'
import {reachable} from '../inventory-and-ownership/rights.ts'
import {LocalIndex} from '../interaction-arbitration/geometry.ts'
import {award,draw,equip,grade,level,markers,match,quality,risk,runs,setup,strokes,period,tolerance,type Discipline,type Marker,type Need} from './rules.ts'
import {grounded} from './sources.ts'
import {checkMaterial,checkProduct,checkStation,fits,forbidden,properties,purpose,suspect,materials as baseMaterials,products as baseProducts,
  type Bay,type Binding,type Material,type Point,type Product,type Property,type Route,type Slot,type Station,type Vessel,type Work} from './catalogue.ts'
import {apply,evidence,fresh,producer,progress,restore,type Cause,type Data,type Deposit,type Evidence,type Machine,type Plan} from './record.ts'
import type {Rentals} from './rentals.ts'
export type * from './catalogue.ts'
export type * from './record.ts'
export type {Discipline,Need,Tool} from './rules.ts'
export {producer} from './record.ts'

const reach=1.2,allowance=.45,shoulder=1.374,near=1.5,height=.75,tip=.02,recovery=.1
export type Body={feet:Point,city:string,room:string,level:number,ready:boolean}
// A player actor also claims the body for the length of the job.
// Food reaches the person through feel, when somebody keeps score of that.
export type Actor={read:()=>Body|undefined,hold?:(plan:Plan)=>Hold|undefined,feel?:(event:Work)=>void}
export type Known='hidden'|'seen'|'known'
// Who has learned what. A token lets one attempt run at something not yet known.
export type Knowledge={read:(actor:string,product:string)=>Known,allow?:(actor:string,token:string,route:string)=>boolean,spend?:(actor:string,token:string)=>void}
export type Silhouette=Readonly<{status:'seen',silhouette:string,outline?:symbol,product?:undefined,route?:undefined,plan?:undefined,reason?:undefined}>
type Unit=Plan['units'][number]
// One accessible piece of stock. It is taken when this actor stole it and forbidden when they have no right to use it.
export type Eligible=Readonly<{unit:View,right:'own'|'taken'|'none'}>
// The owner of a material catalogue judges the state of its own units, and chooses
// among them when every piece that fits a route is its own.
export type Steward={
  refuse?:(unit:View)=>string|undefined,
  pick?:(options:readonly (readonly string[])[],pins:readonly (string|undefined)[],unit:(id:string)=>Eligible)=>(string|undefined)[]|undefined
}
export type Requirement=Readonly<{id:string,revision:number,known:Known,product:string,slots:readonly Slot[]}>
export type Shortage={slot:string,name:string,source:string}
export type Preview=Readonly<{
  status:'ready'|'blocked',reason?:string,product:string,name:string,route:string,method:string,verb:string,
  units:Unit[],shortages:Shortage[],tools:string[],missing:Need[],seconds:number,strokes:number,
  points:number,skill:number,failure:number,quality:number,grade:string,waste:number,loss:string,machine:boolean,
  // Units taken from somebody else, and the deposit this station still wants.
  stolen:string[],deposit?:number,plan?:Plan
}>
export type Event=Readonly<{sequence:number,type:string,work?:Work,job?:string,actor:string,station?:string,route?:string,elapsed:number,
  ids:readonly string[],index?:number,reason?:string,result?:Evidence}>
// The interaction and activity owners hold the press and the body for the player.
export type Hold={
  contact?:()=>boolean,commit?:(effect:()=>boolean)=>boolean,miss?:()=>void,
  recover?:()=>void,finish?:()=>void,cancel?:(reason:string)=>void
}
type Entry<T>={value:T,version:number}
type Job={
  guard?:{contact:()=>boolean,release:()=>void},
  id:string,start:number,plan:Plan,terms:string,station:Entry<Station>,recipe:Entry<Product>,route:Route,tools:string[],compartment?:string,
  markers:Marker[],next:number,elapsed:number,total:number,hold:Hold,status:'working'|'recovering'|'missed',outcome?:Evidence,loaded?:boolean
}
// The physical owner judges the space and stands the result up. Nothing it stages
// may touch the world before commit.
export type Placement={
  check:(bay:Bay,p:Product,worker?:Point)=>string|undefined,
  stage:(id:string,p:Product,bay:Bay,quality:number)=>{commit:()=>void,dispose:()=>void}|undefined
}
export type Status=Readonly<{id:string,actor:string,status:string,elapsed:number,total:number,progress:number,remaining:number,result?:Evidence,reason?:string}>
type Options={
  inventory:Inventory,minute:()=>number,clear:(a:Point,b:Point)=>boolean,saved?:Data,seed?:number,signal?:AbortSignal,
  checkpoint?:()=>void,placement?:Placement,rentals?:Rentals,
  // True when that owner's latest state is confirmed on disk.
  durable?:(owner:'crafting'|'inventory')=>boolean
}
// Built vehicles share one inventory anchor, so their owner can list them.
export const vehicles='built-vehicles'
const flat=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const units=(p:Plan)=>p.units.map(u=>u.id)

export function createCrafting({inventory,minute,clear,saved,seed=0,signal=new AbortController().signal,checkpoint=()=>{},durable=()=>true,placement,rentals}:Options){
  let state:Data=saved?restore(saved):fresh(seed>>>0),confirmed:Data|undefined
  let sequence=0,delivering=false,forced:number|undefined,visits=0
  const materials=new Map<string,Entry<Material>>(),products=new Map<string,Entry<Product>>(),stations=new Map<string,Entry<Station>>()
  const vessels=new Map<string,Vessel>(),actors=new Map<string,Actor>(),jobs=new Map<string,Job>(),ended=new Map<string,Status>()
  const selected=new Map<string,string>(),listeners=new Set<{filter:Partial<Event>,fn:(e:Event)=>void}>(),queue:Event[]=[]
  const index=new LocalIndex<Station>(),bindings=new Map<string,Entry<Binding>>(),single=new Map<string,{revision:number,value:Station,remove:()=>void}>()
  const orders=new Map<string,string[]>(),spent=new Set<string>()
  let knowledge:Knowledge|undefined,steward:Steward|undefined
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
  function registry<T extends {id:string}>(map:Map<string,Entry<T>>,validate:(rows:readonly T[],others:readonly T[])=>void,moved:(next?:T,old?:T)=>void=()=>{},
    same:(v:T)=>string|undefined=()=>undefined){
    const drop=(id:string)=>{moved(undefined,map.get(id)?.value);map.delete(id)}
    const owners=new Map<string,{revision:number,terms:string,ids:string[],remove:()=>void}>()
    return (owner:string,revision:number,input:readonly T[])=>{
      live();check(!delivering,'busy');check(valid(owner));integer(revision,1)
      // The order of a batch means nothing, and one real machine has one record.
      const old=owners.get(owner),elsewhere=new Set([...map.values()].filter(e=>!old?.ids.includes(e.value.id)).map(e=>same(e.value)))
      const seen=new Set<string>(),given=[...input].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),rows=given.filter(row=>{
        const k=same(row)
        if(k===undefined)return true
        if(elsewhere.has(k)||seen.has(k))return false
        return !!seen.add(k)
      }),terms=JSON.stringify(given)
      if(old?.revision===revision){check(old.terms===terms,'conflict');return old.remove}
      check(revision===(old?.revision??0)+1,'gap')
      const ids=rows.map(r=>r.id)
      check(new Set(ids).size===ids.length,'duplicate')
      validate(rows,[...map.values()].map(e=>e.value).filter(v=>!old?.ids.includes(v.id)))
      for(const row of rows){check(!map.has(row.id)||old?.ids.includes(row.id),'owned')}
      for(const id of old?.ids??[])drop(id)
      for(const row of rows){
        const value=freezing(row)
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
  // Plain definitions are copied and locked all the way down. A station keeps its live readers.
  const freezing=<T extends {id:string}>(row:T):T=>'routes' in row||'properties' in row?freeze(structuredClone(row)):Object.freeze({...row})
  const registerMaterials=registry(materials,rows=>rows.forEach(checkMaterial))
  const registerRecipes=registry<Product>(products,(rows,others)=>{
    rows.forEach(checkProduct)
    const taken=new Set(others.map(purpose))
    for(const p of rows){check(!taken.has(purpose(p)),'same purpose');taken.add(purpose(p))}
    check(grounded(rows,[...materials.values()].map(e=>e.value),others),'source')
  },()=>orders.clear())
  const registerStations=registry(stations,rows=>rows.forEach(checkStation),(next,old)=>{
    if(old)index.remove(old)
    if(next)index.put(next,next.base,reach)
  },s=>s.equipment)
  const registerResults=registry(bindings,rows=>rows.forEach(b=>check(valid(b.id)&&products.has(b.id)&&typeof b.act==='function','result')))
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
    if(v.def.fixed||v.sealedBy||['sealed','locked'].includes(v.def.closure??'')||v.def.condition==='broken'||inventory.contents(v.id).length)return
    if(v.holder)return reachable(v,actor,inventory.get)?0:undefined
    const p=v.place
    if('parent' in p)return p.parent===s.input.unit&&p.slot===s.input.slot&&open(p.parent)?1:undefined
    if(!('xyz' in p)||p.anchor!==s.place.anchor||p.city!==s.place.city||p.room!==s.place.room||p.level!==s.place.level)return
    const [x,y,z]=p.xyz,at={x,y,z},body=actors.get(actor)?.read()
    if(!body||flat(at,s.point)>near+tolerance||Math.abs(y-s.point.y)>height+tolerance)return
    return clear(s.point,at)&&clear(shoulderOf(body),at)?2:undefined
  }
  // 0 by right, 1 because this actor already took it. Being near something never counts.
  function mayConvert(v:View,actor:string){
    if(v.owner===actor||v.grants?.some(g=>g.actor===actor&&g.uses.includes('convert')&&(g.end===undefined||minute()<g.end)))return 0
    if(v.thefts?.length&&inventory.history(v.id).some(e=>e.actor===actor&&e.terms.changes.some(c=>c.kind==='take'&&v.thefts!.includes(c.case!))))return 1
  }
  // External hand work uses the same stance, equipment guard and stock paths.
  const studies=new Map<string,{actor:string,unit:string,tool:string}>()
  function samples(actor:string,station:string){
    live()
    const s=stations.get(station)?.value
    if(!s||stance(actor,s))return []
    return [...new Set([...inventory.held(actor),...inventory.contents(s.input.unit),...inventory.at(s.place.anchor)])]
      .filter(v=>products.has(v.def.kind)&&access(actor,s,v)!==undefined&&mayConvert(v,actor)===0)
  }
  function reserveStudy(actor:string,station:string,unit:string,capability:string){
    live()
    const s=stations.get(station)?.value,v=samples(actor,station).find(u=>u.id===unit)
    if(!s||!v||delivering||studies.has(station)||[...studies.values()].some(h=>h.actor===actor||h.unit===unit)||
      [...jobs.values()].some(j=>j.plan.actor===actor||j.plan.station===station||units(j.plan).includes(unit))||
      state.machines.some(m=>m.deposit.station===station||units(m.deposit.plan).includes(unit)))return
    const tool=s.tools.find(t=>t.capability===capability&&t.level>=1&&!lent(s,t.id)&&(!t.powered||sampled(s,actor)?.power))
    if(!tool)return
    const guard=s.guard?.(actor,key('study',unit,v.revision))
    if(typeof guard==='string')return
    const lease={actor,unit,tool:tool.id}
    studies.set(station,lease)
    function valid(){
      return studies.get(station)===lease&&stations.get(station)?.value===s&&
        samples(actor,station).some(u=>u.id===unit&&u.revision===v!.revision)
    }
    return {valid,contact:()=>valid()&&(!guard||guard.contact()),
      release(){if(studies.get(station)===lease){studies.delete(station);guard?.release()}}}
  }
  function stock(actor:string,s:Station,all=false){
    const rank=['common','uncommon','rare'],busy=new Set([...[...jobs.values()].filter(j=>j.status==='working').map(j=>j.plan),...state.machines.map(m=>m.deposit.plan)].flatMap(units))
    const rows:{v:View,m:Material,order:(number|string)[],right?:0|1}[]=[]
    for(const v of new Set([...inventory.held(actor),...inventory.contents(s.input.unit),...inventory.at(s.place.anchor)])){
      const m=materials.get(v.def.kind)?.value
      if(!m||busy.has(v.id)||[...studies.values()].some(h=>h.unit===v.id)||!all&&steward?.refuse?.(v))continue
      const where=access(actor,s,v)
      if(where===undefined)continue
      const right=mayConvert(v,actor)
      rows.push({v,m,right,order:[right??2,rank.indexOf(m.rarity),where,v.id]})
    }
    return rows.sort((a,b)=>{
      const i=a.order.findIndex((n,i)=>n!==b.order[i])
      return i<0?0:a.order[i]<b.order[i]?-1:1
    })
  }
  const rights=['own','taken'] as const
  const offered=({v,right}:{v:View,right?:0|1}):Eligible=>freeze({unit:v,right:right===undefined?'none' as const:rights[right]})
  function requirement(actor:string,id:string):Requirement|undefined{
    const [product,name]=JSON.parse(id) as string[],recipe=products.get(product),route=recipe?.value.routes.find(r=>r.id===name)
    return recipe&&route&&freeze({id,revision:recipe.version,known:known(actor,product),product,slots:route.slots})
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
  function compartments(s:Station,except?:string){
    const bin=inventory.get(s.output.unit)?.def.bins?.[s.output.slot]
    if(!bin||!open(s.output.unit))return []
    if(!bin.separate)return [undefined]
    const taken=new Set(inventory.contents(s.output.unit).flatMap(v=>'parent' in v.place&&v.place.slot===s.output.slot?[v.place.position]:[]))
    for(const j of jobs.values())if(j.id!==except&&j.status==='working'&&j.plan.station===s.id)taken.add(j.compartment)
    for(const {id,deposit} of state.machines)if(id!==except&&deposit.station===s.id)taken.add(deposit.compartment)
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
  const floor=({place}:Station,{position:p,yaw}:Bay):Place=>({anchor:vehicles,city:place.city,room:place.room,level:place.level,
    xyz:[p.x,p.y,p.z],q:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]})
  function made(p:Product,id:string,owner:string,place:Place,q:number,cause:string,claims?:string[]):Change{
    return {id,kind:'issue',owner,place,cause,...(claims?{claims}:{}),def:{...p.def,use:producer,condition:`${grade(q)} ${p.effect.portions??q}/${q}`}}
  }
  function nextItem(p:Product,actor:string,start:number){return itemId(producer,key(p.id,actor,start),1)}

  // Why the result has nowhere to go right now.
  function room(s:Station,p:Product,actor:string,except?:string){
    if(p.output!=='bay')return compartments(s,except).length?undefined:'output'
    return s.bay&&placement?placement.check(s.bay,p,actors.get(actor)?.read()?.feet):'output'
  }
  // Registered definitions are locked, so each one needs reading only once.
  const clean=new WeakSet<object>()
  function allowed(p:Product,stuff:Material[]=[]){
    if(!clean.has(p)){if(forbidden(p))return false;clean.add(p)}
    return stuff.every(m=>clean.has(m)||!suspect(m)&&!!clean.add(m))
  }
  const known=(actor:string,product:string):Known=>knowledge?.read(actor,product)??'known'
  // One tool shared by two benches serves one of them at a time.
  function lent(s:Station,id:string){
    if(!s.tools.find(t=>t.id===id)?.exclusive)return false
    return [...studies].some(([station,h])=>station!==s.id&&h.tool===id)||
      [...jobs.values()].some(j=>j.plan.station!==s.id&&j.tools.includes(id))||state.machines.some(m=>m.deposit.station!==s.id&&m.deposit.tools.includes(id))
  }
  function preview(actor:string,station:string,route:string,pins:Record<string,string>={},token?:string,shared?:ReturnType<typeof stock>):Preview{
    live();visits++
    const product=JSON.parse(route)[0] as string
    if(knowledge&&known(actor,product)!=='known'&&!(token&&!spent.has(key(actor,token))&&knowledge.allow?.(actor,token,route)))
      return freeze({status:'blocked' as const,reason:'unknown',product:'',name:'',route:'',method:'',verb:'',units:[],shortages:[],tools:[],missing:[],seconds:0,strokes:0,
        points:0,skill:0,failure:0,quality:0,grade:'',waste:0,loss:'',machine:false,stolen:[]})
    const entry=stations.get(station)
    check(entry,'missing')
    const s=entry.value,{recipe,route:r}=find(route),p=recipe.value
    const row=progress(state,actor,r.discipline),skill=level(row.points),now=sampled(s,actor)
    const rows=shared??stock(actor,s),byId=new Map(rows.map(x=>[x.v.id,x]))
    const options=(lawful:boolean)=>r.slots.map(slot=>rows.filter(x=>(x.right!==undefined)===lawful&&fits(slot,x.m,x.v.def)).map(x=>x.v.id))
    const lists=options(true),wanted=r.slots.map(slot=>pins[slot.id])
    const picked=steward?.pick?.(lists,wanted,id=>offered(byId.get(id)!))??match(lists,wanted)
    const chosen=r.slots.flatMap((slot,i):Unit[]=>picked[i]?[{slot:slot.id,id:picked[i]!,revision:byId.get(picked[i]!)!.v.revision}]:[])
    const shortages=r.slots.filter((_,i)=>!picked[i]).map(({id,name,source})=>({slot:id,name,source}))
    // A loaded machine keeps its slot after the worker's own job is over.
    const here=[...jobs.values()].filter(j=>j.plan.station===station),loaded=state.machines.filter(m=>m.deposit.station===station)
    const reserved=new Set([...here.flatMap(j=>j.tools),...loaded.flatMap(m=>m.deposit.tools)])
    const {chosen:tools,missing,surplus}=equip(r.needs,s.tools,t=>!!now?.permitted&&(!t.powered||now.power),slot=>{
      const unit=chosen.find(u=>u.slot===slot)
      return unit&&byId.get(unit.id)!.v.def.size[0]
    },slot=>{
      const unit=chosen.find(u=>u.slot===slot)
      return unit&&byId.get(unit.id)!.m.properties.material as string|undefined
    })
    const mass=chosen.reduce((n,u)=>r.slots.find(x=>x.id===u.slot)!.retain?n:n+byId.get(u.id)!.v.gross,0)
    const stolen=chosen.filter(u=>byId.get(u.id)!.right===1).map(u=>u.id)
    const run=r.machine?s.run?.(p.id,route)??runs[r.difficulty-1]:0
    const q=quality(r.difficulty,skill,surplus),failure=risk(r.difficulty,skill,surplus)
    const used=new Set(chosen.map(u=>u.id))
    const hands=inventory.held(actor).some(v=>v.grip&&!used.has(v.id))
    const running=here.length+loaded.filter(m=>!here.some(j=>j.id===m.id)).length
    const deposit=s.rental&&!rentals?.held(actor,station)?s.rental.cents:undefined
    const reason=stance(actor,s)??(!now?'unavailable':!now.open?'closed':!now.permitted?'permission':deposit!==undefined?'rental':!r.families.includes(s.family)?'station':
      studies.has(station)||[...studies.values()].some(h=>h.actor===actor)||
      [...jobs.values()].some(j=>j.plan.actor===actor)||state.machines.some(m=>m.deposit.actor===actor&&m.deposit.discipline===r.discipline)||running>=s.slots||tools.some(t=>reserved.has(t.id)||lent(s,t.id))?'busy':
      !allowed(p,chosen.map(u=>byId.get(u.id)!.m))?'prohibited':missing.length?'tools':shortages.length?options(false).some((list,i)=>!picked[i]&&list.length)?'authority':'stock':
      hands?'hands':mass<p.def.mass?'mass':!r.machine||Number.isInteger(run)&&run>=1&&run<=86400?room(s,p,actor):'run')
    const base={product:p.id,name:p.name,route,method:r.name,verb:r.verb,units:chosen,shortages,tools:tools.map(t=>t.id),missing,
      seconds:Math.round((r.machine?period+run:strokes[r.difficulty-1]*period)*10)/10,strokes:r.machine?1:strokes[r.difficulty-1],machine:!!r.machine,stolen,
      ...(deposit===undefined?{}:{deposit}),points:row.points,skill,failure,
      quality:q,grade:grade(q),waste:Math.max(0,mass-p.def.mass),loss:r.slots.find(x=>x.id===r.loss)!.name}
    if(reason)return freeze({status:'blocked' as const,reason,...base})
    const process=s.process?.({actor,station,product:p.id,route,units:chosen.map(u=>u.id)})
    if(process&&'reason' in process)return freeze({status:'blocked' as const,reason:process.reason,...base})
    const plan:Plan={actor,station,product:p.id,route,beneficiary:process?.beneficiary??actor,units:chosen,versions:[entry.version,recipe.version],...(token?{experiment:token}:{}),
      terms:JSON.stringify([base.tools,failure,q,row.next,run,stolen,...(process?[process.drawing]:[])])}
    return freeze({status:'ready' as const,...base,plan})
  }
  const byName=(a:{id:string},b:{id:string})=>a.id<b.id?-1:1
  function routes(station:string){
    const family=stations.get(station)?.value.family
    if(family===undefined)return []
    let list=orders.get(family)
    if(!list)orders.set(family,list=[...products.values()].map(e=>e.value).sort(byName).flatMap(p=>
      [...p.routes].sort(byName).filter(r=>r.families.includes(family)).map(r=>key(p.id,r.id))))
    return list
  }
  // An opaque name for an outline. It gives away nothing about what the thing is.
  function silhouette(product:string){
    let n=0
    for(const byte of new TextEncoder().encode(key(state.seed,product)))n=(Math.imul(n,31)+byte)>>>0
    return 'shape-'+n.toString(16)
  }
  function list(actor:string,station:string,outlines?:ReadonlyMap<string,symbol>):readonly (Preview|Silhouette)[]{
    live()
    const s=stations.get(station)?.value
    if(!s)return []
    const rows=stock(actor,s),seen=new Set<string>(),shapes=new Set<string>()
    return freeze(routes(station).flatMap((r):(Preview|Silhouette)[]=>{
      const id=JSON.parse(r)[0] as string,state=known(actor,id)
      if(state==='known')return [preview(actor,station,r,{},undefined,rows)]
      if(state==='hidden'||seen.has(id))return []
      seen.add(id)
      const base=silhouette(id),outline=outlines?.get(id)
      let shape=base
      while(shapes.has(shape))shape+='-'
      shapes.add(shape)
      return [{status:'seen',silhouette:shape,...(outline?{outline}:{})}]
    }))
  }
  // The first route that can start, without working out the ones after it. Reading
  // the stock once and skipping routes with nothing to use keeps a full bench cheap.
  function first(actor:string,station:string){
    const s=stations.get(station)?.value
    if(!s||stance(actor,s))return
    const rows=stock(actor,s),forms=new Set(rows.map(x=>x.m.properties.form))
    if(!rows.length)return
    for(const r of routes(station)){
      const {slots}=find(r).route
      if(slots.some(x=>x.require.form!==undefined&&!forms.has(x.require.form as string))||known(actor,JSON.parse(r)[0])!=='known')continue
      const p=preview(actor,station,r,{},undefined,rows)
      if(p.plan)return p
    }
  }

  const same=(a:Plan,b:Plan)=>JSON.stringify(a)===JSON.stringify(b)
  function describe(j:Job,status:string=j.status,reason?:string):Status{
    return freeze({id:j.id,actor:j.plan.actor,status,elapsed:j.elapsed,total:j.total,progress:Math.min(1,Math.max(0,j.elapsed/j.total)),
      remaining:Math.max(0,Math.ceil(Math.max(0,j.total-j.elapsed)*10-tolerance))/10,...(j.outcome?{result:j.outcome}:{}),...(reason?{reason}:{})})
  }
  const machine=(id:string)=>state.machines.find(m=>m.id===id)
  function status(m:Machine):Status{
    const total=setup.end+m.deposit.run
    return freeze({id:m.id,actor:m.deposit.actor,status:m.paused?'paused':m.phase,elapsed:m.elapsed,total,progress:Math.min(1,m.elapsed/total),
      remaining:Math.max(0,Math.ceil(Math.max(0,total-m.elapsed)*10-tolerance))/10,...(m.paused?{reason:m.paused}:{})})
  }
  function job(id:string){
    live()
    const j=jobs.get(id),m=machine(id),old=j||m?undefined:state.results.find(r=>r.job===id)
    return j&&!j.loaded?describe(j):m?status(m):ended.get(id)??(old&&freeze({id,actor:old.actor,status:old.outcome,elapsed:0,total:0,progress:1,remaining:0,result:structuredClone(old)}))
  }
  const nextStart=(actor:string)=>1+Math.max(state.starts[actor]??0,...[...jobs.values()].filter(j=>j.plan.actor===actor).map(j=>j.start))
  function start(input:Plan,serial:number):{status:'started'|'duplicate'|'refused',job?:Status,reason?:string}{
    live()
    const refuse=(reason:string)=>{emit('refusal',input.actor,{station:input.station,route:input.route,reason});flush();return {status:'refused' as const,reason}}
    if(delivering)return {status:'refused',reason:'busy'}
    const id=key(input.actor,serial),running=jobs.get(id)?.plan??machine(id)?.deposit.plan
    if(running)return same(running,input)?{status:'duplicate',job:job(id)}:refuse('conflict')
    if(terms.has(id))return terms.get(id)===JSON.stringify(input)?{status:'duplicate',job:job(id)}:refuse('conflict')
    if(serial!==nextStart(input.actor))return refuse('gap')
    if(!writable())return refuse('save')
    let now:Preview
    try{now=preview(input.actor,input.station,input.route,Object.fromEntries(input.units.map(u=>[u.slot,u.id])),input.experiment)}
    catch(error){return refuse((error as Error).message)}
    if(!now.plan)return refuse(now.reason!)
    if(!same(now.plan,input))return refuse('stale')
    const station=stations.get(input.station)!,{recipe,route}=find(input.route)
    const list=markers(route.difficulty,route.machine),compartment=recipe.value.output==='bay'?undefined:compartments(station.value)[0]
    const body=actors.get(input.actor)!
    const j:Job={id,start:serial,plan:freeze(structuredClone(now.plan)),terms:JSON.stringify(input),station,recipe,route,tools:now.tools as string[],compartment,
      markers:list,next:0,elapsed:0,total:list.at(-1)!.time,hold:{},status:'working'}
    // The next inventory step must fit now. Contact checks it again.
    const ready=route.machine?load(j):batch(j,true,now.quality)
    if(!ready.request)return refuse(ready.reason??'output')
    const guard=station.value.guard?.(input.actor,id)
    if(typeof guard==='string')return refuse(guard)
    let hold:Hold|undefined
    try{hold=body.hold?body.hold(j.plan):{}}
    finally{if(!hold)guard?.release()}
    j.guard=guard
    if(!hold)return refuse('activity')
    j.hold=hold
    jobs.set(id,j)
    if(input.experiment){spent.add(key(input.actor,input.experiment));knowledge?.spend?.(input.actor,input.experiment)}
    note(j,'begin');note(j,'started')
    flush()
    return {status:'started',job:describe(j)}
  }
  const terms=new Map<string,string>()
  function close(j:Job,status:string,reason?:string){
    jobs.delete(j.id)
    j.guard?.release()
    if(!j.loaded)ended.set(j.id,describe(j,status,reason))
    terms.set(j.id,j.terms)
    while(terms.size>256){const old=terms.keys().next().value!;ended.delete(old);terms.delete(old)}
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

  function drawing(plan:Plan):string|undefined{
    try{return JSON.parse(plan.terms)[6]}catch{return ''}
  }
  function inspect(s:Station,plan:Plan,loaded=false){
    const pinned=drawing(plan)
    if(pinned===undefined)return
    const {actor,station,product,route}=plan
    const result=s.process?.({actor,station,product,route,units:units(plan),pinned,loaded})
    if(result&&'reason' in result)return result.reason
    if(!result||result.drawing!==pinned||(result.beneficiary??actor)!==plan.beneficiary)return 'inspection'
  }
  // Everything that must still hold just before each stroke.
  function fault(j:Job,stroke:number){
    const {plan,station}=j,s=station.value
    if(stations.get(plan.station)!==station)return 'station'
    if(products.get(plan.product)!==j.recipe)return 'recipe'
    if(!allowed(j.recipe.value))return 'prohibited'
    const where=stance(plan.actor,s)
    if(where)return where
    const now=sampled(s,plan.actor,stroke)
    if(!now||!now.open)return 'closed'
    if(!now.permitted)return 'permission'
    if(j.tools.some(id=>{const t=s.tools.find(t=>t.id===id);return !t||t.powered&&!now.power}))return 'power'
    for(const u of plan.units){
      const v=inventory.get(u.id)
      if(!v||v.revision!==u.revision||mayConvert(v,plan.actor)===undefined||access(plan.actor,s,v)===undefined)return 'stock'
    }
    if(!open(s.output.unit))return 'output'
    return inspect(s,plan)
  }
  type Attempt={id:string,start:number,plan:Plan,station:Entry<Station>,recipe:Entry<Product>,route:Route,compartment?:string}
  function batch(j:Attempt,success:boolean,q:number){
    const {plan,route,recipe}=j,p=recipe.value,s=j.station.value,row=progress(state,plan.actor,route.discipline)
    const whole=new Set(route.slots.filter(x=>x.retain).map(x=>x.id))
    const kept=plan.units.filter(u=>whole.has(u.slot)),spent=plan.units.filter(u=>!whole.has(u.slot))
    const mass=spent.reduce((n,u)=>n+inventory.get(u.id)!.gross,0)
    const lost=plan.units.find(u=>u.slot===route.loss)!,item=nextItem(p,plan.actor,j.start)
    // Theft follows the material. The first affected owner holds the disputed title.
    const taken=(success?spent:[lost]).map(u=>inventory.get(u.id)!).filter(v=>v.owner!==plan.beneficiary&&v.thefts?.length).sort((a,b)=>a.id<b.id?-1:1)
    const claims=taken.length?[...new Set(taken.flatMap(v=>v.thefts!))]:undefined
    const e:Evidence={phase:'terminal',job:j.id,actor:plan.actor,start:j.start,discipline:route.discipline,ordinal:row.next,outcome:success?'made':'failed',
      before:row.points,points:award(row.points,success),station:plan.station,product:p.id,route:plan.route,quality:success?q:0,grade:success?grade(q):'failed',
      used:success?units(plan):[lost.id],waste:success?mass-p.def.mass:inventory.get(lost.id)!.gross,
      ...(success&&kept.length?{kept:kept.map(u=>u.id)}:{}),...(claims?{claims}:{}),...(success?{item}:{lost:lost.id,operation:route.verb})}
    if(success&&drawing(plan)!==undefined)e.drawing=drawing(plan)
    const cause=JSON.stringify(e),spare=p.output==='bay'?[]:compartments(s,j.id)
    const place=p.output==='bay'?s.bay&&floor(s,s.bay):spare.length?store(s,spare.find(c=>c===j.compartment)??spare[0]):undefined
    if(success&&!place)return {evidence:e,reason:'output'}
    const changes:Change[]=success?[...spent.map(({id}):Change=>({id,kind:'retire',cause,successors:[item]})),
      made(p,item,taken[0]?.owner??plan.beneficiary,place!,q,cause,claims),
      ...kept.map(({slot,id}):Change=>({id,kind:'attach',place:{parent:item,slot},cause}))]:[{id:lost.id,kind:'retire',cause}]
    return {evidence:e,...request(plan.actor,changes)}
  }
  // The deposit batch carries the whole job, so a machine can be rebuilt from it alone.
  function load(j:Job){
    const {plan,route,station:{value:s}}=j,at=s.deposit??s.input,row=progress(state,plan.actor,route.discipline)
    const [,failure,q,,run]=JSON.parse(plan.terms) as [string[],number,number,number,number]
    const e:Deposit={phase:'setup',job:j.id,actor:plan.actor,start:j.start,discipline:route.discipline,ordinal:row.next,station:plan.station,
      product:plan.product,route:plan.route,quality:q,plan,tools:j.tools,run,failure,store:at,...(j.compartment?{compartment:j.compartment}:{})}
    const bin=inventory.get(at.unit)?.def.bins?.[at.slot],inside=inventory.contents(at.unit).filter(v=>'parent' in v.place&&v.place.slot===at.slot)
    if(!bin||!open(at.unit))return {evidence:e,reason:'deposit'}
    const taken=new Set(inside.map(v=>'parent' in v.place?v.place.position:undefined))
    const spare=Array.from({length:bin.separate?bin.count:0},(_,i)=>'c'+(i+1)).filter(c=>!taken.has(c)),cause=JSON.stringify(e)
    return {evidence:e,...request(plan.actor,plan.units.map(({id}):Change=>{
      const old=inside.find(v=>v.id===id)
      return {id,kind:'move',cause,place:old?.place??{parent:at.unit,slot:at.slot,...(bin.separate?{position:spare.shift()??'full'}:{})}}
    }))}
  }
  function writable(){
    if(durable('crafting'))return true
    checkpoint()
    return durable('crafting')
  }
  // Save the exact request first. After a reload the inventory's own journal
  // decides whether it happened. Progress is projected only once that journal is on disk.
  function dispatch(q:Request,e:Cause){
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
  const nothing={commit(){},dispose(){}}
  function stage(e:Evidence,p:Product,s:Station){
    return e.item&&p.output==='bay'?s.bay&&placement?.stage(e.item,p,s.bay,e.quality):nothing
  }
  // Only a synchronous, single transfer counts. An owner cannot save the
  // callback for a later frame or manufacture a receipt by returning true.
  function settleStation(s:Station,actor:string,receipt:{item:string}|{drawing:string},transfer:()=>boolean){
    if(!s.settle)return transfer()
    let committed=false,open=true
    try{
      s.settle(actor,receipt,()=>{
        if(!open)return false
        open=false
        return committed=transfer()
      })
    }catch(error){console.warn('Station settlement',error)}
    finally{open=false}
    return committed
  }
  function strike(j:Job){
    const {plan,route,station}=j,last=j.markers[j.next+1].kind==='end'
    const gap=sampled(station.value,plan.actor,j.markers[j.next].index)?.tip??0
    const index=j.markers[j.next].index
    if(!(gap<=tip+tolerance)){
      j.guard?.release();j.guard=undefined
      j.status='missed'
      j.total=j.elapsed+recovery
      note(j,'miss',{index});j.hold.miss?.()
      return
    }
    if(j.guard){
      if(!j.guard.contact()){interrupt(j,'contact');return}
      j.guard.release();j.guard=undefined
    }
    note(j,'stroke',{index})
    if(!last)return
    if(route.machine){
      const {request:q,evidence:e,reason}=load(j)
      if(!q){interrupt(j,reason??'deposit');return}
      if(j.hold.contact&&!j.hold.contact()){interrupt(j,'contact');return}
      note(j,'contact',{index})
      const pinned=drawing(plan)
      const effect=()=>pinned===undefined?dispatch(q,e):settleStation(station.value,plan.actor,{drawing:pinned},()=>dispatch(q,e))
      if(!(j.hold.commit?j.hold.commit(effect):effect())){interrupt(j,'commit');return}
      j.status='recovering';j.loaded=true
      note(j,'commit');j.hold.recover?.();note(j,'recover')
      return
    }
    const row=progress(state,plan.actor,route.discipline)
    const [,failure,q]=JSON.parse(plan.terms) as [string[],number,number]
    const made=batch(j,true,q),lost=batch(j,false,q)
    if(!made.request||!lost.request){interrupt(j,made.reason??lost.reason??'output');return}
    const full=room(station.value,j.recipe.value,plan.actor,j.id)
    if(full){interrupt(j,full);return}
    if(j.hold.contact&&!j.hold.contact()){interrupt(j,'contact');return}
    note(j,'contact',{index})
    const roll=forced??draw(state.seed,plan.actor,route.discipline,row.next)
    const chosen=roll<failure?lost:made
    const staged=stage(chosen.evidence,j.recipe.value,station.value)
    if(!staged){interrupt(j,'output');return}
    const effect=()=>dispatch(chosen.request!,chosen.evidence)
    if(!(j.hold.commit?j.hold.commit(effect):effect())){staged.dispose();interrupt(j,'commit');return}
    staged.commit()
    j.status='recovering';j.outcome=freeze(chosen.evidence)
    const result=j.outcome,ids=facts(result)
    note(j,'commit',{ids});note(j,'result',{result,ids});note(j,'practice',{result,ids})
    j.hold.recover?.()
    note(j,'recover')
  }
  const facts=(e:Evidence)=>e.item?[...e.used,e.item]:e.used
  // Machines work from the saved deposit. They need the station and its stock, never the worker.
  const told=new Set<string>(),rest=new Map<string,number>()
  const tell=(m:Machine,type:string,extra:Partial<Event>={})=>emit(type,m.deposit.actor,{job:m.id,station:m.deposit.station,route:m.deposit.route,
    elapsed:m.elapsed,ids:units(m.deposit.plan),...extra})
  const stocked=({deposit:{plan,store}}:Machine)=>units(plan).filter(id=>{
    const p=inventory.get(id)?.place
    return p&&'parent' in p&&p.parent===store.unit&&p.slot===store.slot
  })
  function halted({deposit:d,phase}:Machine){
    const entry=stations.get(d.station),recipe=products.get(d.product)
    if(!entry)return 'station'
    if(!recipe||recipe.version!==d.plan.versions[1])return 'recipe'
    if(phase==='clearance')return
    const s=entry.value,now=sampled(s,d.actor),route=find(d.route).route
    if(!now)return 'station'
    const reason=inspect(s,d.plan,true)
    if(reason)return reason
    if(now.run===false)return 'permission'
    const tools=s.tools.filter(t=>d.tools.includes(t.id))
    if(tools.some(t=>t.powered)&&!now.power)return 'power'
    if(tools.length!==d.tools.length||equip(route.needs,tools,()=>true,()=>undefined).missing.length)return 'tools'
  }
  function release(m:Machine,reason:string){
    const ids=stocked(m),e:Cause={phase:'cancel',job:m.id,actor:m.deposit.actor,start:m.deposit.start,reason}
    // Moving the stock to where it already lies is the durable end of the job.
    const q=ids.length?request(m.deposit.actor,ids.map((id):Change=>({id,kind:'move',place:inventory.get(id)!.place,cause:JSON.stringify(e)}))).request:undefined
    if(q){
      if(!writable()||!dispatch(q,e)){rest.set(m.id,1);return false}
    }else{
      state.machines=state.machines.filter(x=>x!==m)
      checkpoint()
    }
    forget(m)
    ended.set(m.id,freeze({...status({...m,paused:undefined}),status:'cancelled',reason}))
    tell(m,'cancel',{reason,ids})
    return true
  }
  function forget(m:Machine){told.delete(m.id);rest.delete(m.id);terms.set(m.id,JSON.stringify(m.deposit.plan))}
  // The outcome is fixed at the last marker. A full store only delays it.
  function complete(m:Machine){
    const {deposit:d}=m,station=stations.get(d.station)!,{recipe,route}=find(d.route)
    const attempt={id:m.id,start:d.start,plan:d.plan,station,recipe,route,compartment:d.compartment}
    if(!allowed(recipe.value)){release(m,'prohibited');return}
    const {request:q,evidence:e}=batch(attempt,m.made!,d.quality)
    const staged=q&&!(m.made&&room(station.value,recipe.value,d.actor,m.id))&&stage(e,recipe.value,station.value)
    if(!q||!staged){
      if(!told.has(m.id)){told.add(m.id);tell(m,'clearance');checkpoint()}
      return
    }
    if(!writable()||!dispatch(q,e)){staged.dispose();rest.set(m.id,1);return}
    staged.commit();forget(m)
    const result=freeze(e),ids=facts(e)
    for(const type of ['commit','result','practice'])tell(m,type,{ids,...(type==='commit'?{}:{result})})
  }
  function operate(m:Machine,dt:number){
    const wait=rest.get(m.id)
    if(wait!==undefined){
      if(wait>dt){rest.set(m.id,wait-dt);return}
      rest.delete(m.id)
    }
    if(stocked(m).length!==m.deposit.plan.units.length){release(m,'stock');return}
    const why=halted(m)
    if(why!==m.paused){
      if(why)m.paused=why;else delete m.paused
      tell(m,why?'paused':'resumed',{reason:why});checkpoint()
    }
    if(why)return
    const before=m.elapsed,total=setup.end+m.deposit.run
    if(m.phase!=='clearance'){
      m.elapsed=Math.min(total,before+dt)
      if(m.phase==='setup'&&m.elapsed>=setup.end-tolerance){m.phase='running';tell(m,'running',{elapsed:setup.end});checkpoint()}
      if(m.elapsed<total-tolerance){
        // A crash may cost a few seconds of running time, never the job.
        if(Math.floor(m.elapsed/5)>Math.floor(before/5))checkpoint()
        return
      }
      m.elapsed=total;m.phase='clearance'
      m.made=(forced??draw(state.seed,m.deposit.actor,m.deposit.discipline,m.deposit.ordinal))>=m.deposit.failure
      tell(m,'contact')
    }
    complete(m)
  }
  function advance(dt:number){
    // Machines look empty while the inventory can't be read.
    if(signal.aborted||inventory.paused||!(dt>0)||!Number.isFinite(dt))return
    const idle=new Set(state.machines.map(m=>m.id)),carry=new Map<string,number>()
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
        else if(mark.kind==='stroke'){strike(j);if(j.loaded)carry.set(j.id,until-j.elapsed)}
        else{finish(j);break}
        if(j.status!=='missed')j.next++
        flush()
      }
    }
    for(const m of [...state.machines].sort((a,b)=>a.deposit.station<b.deposit.station?-1:a.deposit.station>b.deposit.station?1:a.id<b.id?-1:1)){
      const seconds=idle.has(m.id)?dt:carry.get(m.id)??0
      if(seconds>0&&state.machines.includes(m))operate(m,seconds)
      flush()
    }
    flush()
  }

  const origin=(id:string)=>{
    const source=inventory.history(id).flatMap(e=>e.terms.changes).find(c=>c.id===id&&c.kind==='issue')?.cause
    return source?JSON.parse(source) as Evidence:undefined
  }
  function product(id:string){
    live()
    const v=inventory.get(id),p=v&&products.get(v.def.kind)?.value
    const wear=v?.def.condition?.match(/^(rough|standard|fine) (\d+)\/(\d+)$/)
    if(!v||!p||!wear)return
    return freeze({id,definition:p.id,owner:v.owner,holder:v.holder,mass:v.gross,grade:wear[1],uses:Number(wear[2]),quality:Number(wear[3]),
      thefts:v.thefts??[],history:origin(id)})
  }
  function use(actor:string,id:string){
    live()
    const refuse=(reason:string)=>{emit('refusal',actor,{ids:[id],reason});flush();return {status:'refused' as const,reason}}
    if(delivering)return {status:'refused' as const,reason:'busy'}
    const v=inventory.get(id),item=product(id),body=actors.get(actor)?.read()
    if(!v||!item||v.holder!==actor||!v.grip)return refuse('hands')
    if(!item.uses)return refuse('repair')
    if(!body)return refuse('actor')
    const p=products.get(item.definition)!.value,own=bindings.get(p.id)?.value
    if(!allowed(p))return refuse('prohibited')
    const work:Work=freeze({actor,unit:id,use:p.use,effect:p.effect,quality:item.quality,grade:item.grade})
    const cause=(uses:number,target:string)=>JSON.stringify({phase:'use',use:p.use,target,uses})
    const less=(uses:number,target:string):Change=>({id,kind:'update',def:{...v.def,condition:`${item.grade} ${uses}/${item.quality}`},cause:cause(uses,target)})
    // Commit first, so nothing is felt, worn or worked on that the bag did not record.
    const act=(changes:Change[],ids:string[],uses:number,then:()=>void)=>{
      const done=changes.length?transact(actor,changes):{status:'committed'}
      if(done.status!=='committed')return refuse(('reason' in done?done.reason:undefined)??'inventory')
      then()
      emit('use',actor,{ids,work})
      flush()
      return {status:'used' as const,uses}
    }
    if(own){
      const no=own.refuse?.(work),uses=own.wear===false?item.uses:item.uses-1
      return no?refuse(no):act(own.wear===false?[]:[less(uses,p.id)],[id],uses,()=>own.act(work))
    }
    if(p.use==='eat'){
      const left=item.uses-1
      return act([left?less(left,'self'):{id,kind:'retire',cause:cause(0,'self')}],[id],left,()=>actors.get(actor)?.feel?.(work))
    }
    if(p.use==='wear'){
      if(inventory.held(actor).some(x=>'actor' in x.place&&x.place.slot===p.def.socket))return refuse('worn')
      return act([{id,kind:'move',place:{actor,slot:p.def.socket!},cause:cause(item.uses,p.def.socket!)}],[id],item.uses,()=>{})
    }
    if(p.use==='store'){
      const rank=['left','right','pocket2'],slot=(x:View)=>'actor' in x.place?rank.indexOf(x.place.slot):-1
      const other=inventory.held(actor).filter(x=>x.id!==id&&slot(x)>=0).sort((a,b)=>slot(a)-slot(b))[0]
      return other?act([{id:other.id,kind:'move',place:{parent:id,slot:'main'},cause:cause(item.uses,other.id)}],[id,other.id],item.uses,()=>{}):refuse('contents')
    }
    const target=[...vessels.values()].filter(t=>(t.use??'stir')===p.use&&(t.on===undefined||t.on===p.effect.on)).map(vessel=>({vessel,now:vessel.read()})).filter(({now})=>now?.open&&flat(now.point,body.feet)<=reach+tolerance&&
      Math.abs(now.point.y-body.feet.y-shoulder)<=height+tolerance&&clear(shoulderOf(body),now.point))
      .sort((a,b)=>flat(a.now!.point,body.feet)-flat(b.now!.point,body.feet)||(a.vessel.id<b.vessel.id?-1:1))[0]?.vessel
    if(!target)return refuse('vessel')
    return act([less(item.uses-1,target.id)],[id,target.id],item.uses-1,()=>target.mix(work))
  }
  function waiting(actor:string,station:string){
    const s=stations.get(station)?.value
    if(!s||stance(actor,s)||!open(s.output.unit))return
    const now=sampled(s,actor)
    if(!now||!(now.collect??(now.open&&now.permitted)))return
    // The maker may carry off a piece whose title is disputed. The claim goes with it.
    return inventory.contents(s.output.unit).find(v=>(v.owner===actor||!!v.thefts?.length&&origin(v.id)?.actor===actor)&&'parent' in v.place&&v.place.slot===s.output.slot&&products.has(v.def.kind))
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

  function select(test:(p:Product,r:Route)=>boolean){
    return freeze([...products.values()].map(e=>e.value).sort(byName).flatMap(p=>[...p.routes].sort(byName).filter(r=>test(p,r)).map(r=>key(p.id,r.id))))
  }
  const service=Object.freeze({
    registerMaterials,registerRecipes,samples,reserveStudy,
    registerStations,
    registerVessel:(v:Vessel)=>put(vessels,v.id,v),registerActor:(id:string,a:Actor)=>put(actors,id,a),
    // One bench at a time, for an owner whose equipment comes and goes.
    registerStation(value:Station){
      const old=stations.has(value.id)?single.get(value.id):undefined
      if(old)check(JSON.stringify(old.value)===JSON.stringify(value),'conflict')
      else single.set(value.id,{revision:1,value,remove:registerStations(key('station',value.id),1,[value])})
      return ()=>{if(stations.has(value.id))single.get(value.id)?.remove();single.delete(value.id)}
    },
    updateStation(id:string,change:Partial<Omit<Station,'id'>>){
      live()
      const old=stations.has(id)?single.get(id):undefined
      check(old,'missing')
      const revision=old.revision+1,value={...old.value,...change}
      single.set(id,{revision,value,remove:registerStations(key('station',id),revision,[value])})
    },
    registerResults,
    registerKnowledge(k:Knowledge){
      live();check(!knowledge,'duplicate')
      knowledge=k
      return ()=>{if(knowledge===k)knowledge=undefined}
    },
    registerSteward(s:Steward){
      live();check(!steward,'duplicate')
      steward=s
      return ()=>{if(steward===s)steward=undefined}
    },
    // All the stock this actor can reach from here, also what its steward would refuse.
    eligible(actor:string,station:string){
      live()
      const s=stations.get(station)?.value
      return s&&freeze(stock(actor,s,true).map(offered))
    },
    requirement(actor:string,route:string){live();return requirement(actor,route)},
    requirements(actor:string){live();return freeze([...products.values()].map(e=>e.value).sort(byName).flatMap(p=>[...p.routes].sort(byName).map(r=>requirement(actor,key(p.id,r.id))!)))},
    list,job,product,use,
    preview:(actor:string,station:string,route:string,pins?:Record<string,string>,experiment?:string)=>preview(actor,station,route,pins,experiment),
    matches(slot:Slot,unit:string){
      live()
      const v=inventory.get(unit),m=v&&materials.get(v.def.kind)?.value
      return !!m&&fits(slot,m,v.def)
    },
    // Every route this stock can go into, in result and route order.
    uses(material:string){
      live()
      const m=materials.get(material)?.value
      return m?select((p,r)=>r.slots.some(s=>fits(s,m,m.def))):freeze<string[]>([])
    },
    // Routes with a slot that asks for nothing these properties contradict or leave out.
    candidates(have:Partial<Record<Property,string|number|boolean>>){
      live()
      return select((p,r)=>r.slots.some(s=>Object.entries(s.require).every(([name,want])=>{
        const value=have[name as Property]
        return value!==undefined&&(typeof want==='object'?typeof value==='number'&&value>=(want.min??-Infinity)&&value<=(want.max??Infinity):value===want)
      })))
    },
    // Finished attempts only, for whoever teaches recipes.
    observe(fn:(e:Evidence)=>void){
      live()
      const sub={filter:{type:'result'},fn:(e:Event)=>{if(e.result)fn(e.result)}}
      listeners.add(sub)
      return ()=>{listeners.delete(sub)}
    },
    start,nextStart,
    selection:(actor:string,station:string)=>selected.get(key(actor,station)),
    select(actor:string,station:string,route?:string){
      live()
      if(route===undefined)selected.delete(key(actor,station))
      else{find(route);selected.set(key(actor,station),route)}
    },
    // The chosen route, or the first one that can start here.
    offer(actor:string,station:string){
      const route=selected.get(key(actor,station)),available=route!==undefined&&products.has(JSON.parse(route)[0])
      if(!available)return first(actor,station)
      const p=preview(actor,station,route!)
      return p.plan?p:undefined
    },
    cancel(id:string){
      live()
      const j=jobs.get(id)
      if(j)interrupt(j,'cancelled')
      const m=machine(id)
      if(m)release(m,'cancelled')
      flush()
      return job(id)
    },
    // Loaded machines here, or everywhere.
    machines:(station?:string)=>{live();return freeze(state.machines.filter(m=>station===undefined||m.deposit.station===station)
      .map(m=>({...status(m),station:m.deposit.station,product:m.deposit.product,...(drawing(m.deposit.plan)===undefined?{}:{drawing:drawing(m.deposit.plan)})})))},
    // The machine itself is gone for good. Whatever it held can be picked up again.
    destroyed(station:string){
      live()
      for(const j of [...jobs.values()])if(j.plan.station===station)interrupt(j,'station')
      for(const m of state.machines.filter(m=>m.deposit.station===station))release(m,'destroyed')
      flush()
    },
    // Late news from a machine that has since been replaced does nothing.
    attach(station:string){
      live()
      const entry=stations.get(station)
      check(entry,'missing')
      return Object.freeze({ready(id:string){
        const m=machine(id)
        if(signal.aborted||stations.get(station)!==entry||m?.deposit.station!==station||m.phase!=='clearance'||halted(m))return false
        complete(m);flush()
        return !machine(id)
      }})
    },
    // A deposit buys access and nothing else. It never changes the price of the work.
    rent(actor:string,station:string,cents:number,serial:number){
      live()
      const s=stations.get(station)?.value
      return s&&rentals?rentals.pay(actor,s,cents,serial):{status:'missing'}
    },
    rental(actor:string,station:string){live();const h=rentals?.held(actor,station);return h&&freeze({...h})},
    nextRental:(actor:string)=>rentals?.next(actor)??1,
    returnDeposit(actor:string,station:string,serial?:number){
      live()
      const s=stations.get(station)?.value
      if(!s||!rentals)return {status:'missing'}
      const used=[...jobs.values()].some(j=>j.plan.actor===actor&&j.plan.station===station)||state.machines.some(m=>m.deposit.actor===actor&&m.deposit.station===station)
      return used?{status:'busy'}:rentals.giveBack(actor,s,serial)
    },
    practice(actor:string,discipline:Discipline){
      live()
      const {points}=progress(state,actor,discipline)
      return freeze({points,of:100,level:level(points),levels:10,toNext:points===100?0:10-points%10})
    },
    // Everywhere, or in one city, building, room or level.
    stations(place?:string,level?:number){
      live()
      return freeze([...stations.values()].map(e=>e.value).filter(({place:p})=>(place===undefined||[p.anchor,p.room,p.city].includes(place))&&(level===undefined||p.level===level)).map(s=>s.id).sort())
    },
    // What stands between this person and the bench, wherever it is.
    availability(actor:string,station:string){
      live()
      const s=stations.get(station)?.value
      if(!s)return
      const now=sampled(s,actor),used=new Set([...[...jobs.values()].filter(j=>j.plan.station===station).map(j=>j.id),...state.machines.filter(m=>m.deposit.station===station).map(m=>m.id)]).size
      return freeze({place:{...s.place},open:!!now?.open,power:!!now?.power,permitted:!!now?.permitted,collect:!!now&&(now.collect??(now.open&&now.permitted)),
        free:studies.has(station)?0:Math.max(0,s.slots-used),tools:s.tools.map(t=>({capability:t.capability,level:!now?.permitted||t.powered&&!now.power?0:t.level})),
        ...(s.rental?{deposit:rentals?.held(actor,station)?0:s.rental.cents}:{})})
    },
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
      if(waiting(actor,station)?.id!==id)return {status:'refused',reason:'reach'} as const
      const s=stations.get(station)!.value
      if(!s.settle)return transact(actor,holding(id))
      const committed=settleStation(s,actor,{item:id},()=>waiting(actor,station)?.id===id&&transact(actor,holding(id)).status==='committed')
      return committed?{status:'committed'} as const:{status:'refused',reason:'settlement'} as const
    },
    give(actor:string,id:string,recipient:string,place:Place){
      live()
      return transact(actor,[{id,kind:'give',recipient,place,cause:'gift'}])
    },
    // The taking owner has already judged the theft. This moves the unit and marks the case.
    take(actor:string,id:string,evidence:{case:string,location:string}){
      live()
      return transact(actor,[{id,kind:'take',...evidence,place:{actor,slot:'right'},cause:'taken'}])
    },
    // Exact delivery terms for the money owner to settle.
    delivery(seller:string,id:string,buyer:string,cents:number,place:Place):Request|{reason?:string}{
      live()
      const q:Request={producer,serial:inventory.serial(producer),actor:seller,minute:minute(),expected:{},receipt:'economy',
        sale:{seller,buyer,currency:'CAD',cents},changes:[{id,kind:'sell',place}]}
      const plan=inventory.preview(q)
      return plan.status==='valid'?{...q,expected:plan.expected}:{reason:plan.status==='refused'?plan.reason:plan.status}
    },
    // The vehicle owner reports where a built vehicle came to rest.
    parked(id:string,xyz:[number,number,number],q:number[],where:{city:string,room:string,level:number}){
      live()
      const v=inventory.get(id)
      if(!v||products.get(v.def.kind)?.value.output!=='bay')return false
      return transact(v.owner,[{id,kind:'settle',place:{anchor:vehicles,...where,xyz,q},cause:'parked'}]).status==='committed'
    },
    // A material owner issues stock here after its own purchase or salvage step.
    supply(actor:string,name:string,material:string,owner:string,place:Place,source:string,size?:Definition['size'],mass?:number,condition?:string){
      live();check(valid(source)&&valid(name))
      const m=materials.get(material)?.value
      check(m,'missing')
      const id=itemId(producer,key('stock',name),1)
      return {id,...transact(actor,[{id,kind:'issue',owner,place,def:{...m.def,...(size?{size}:{}),...(mass?{mass}:{}),...(condition?{condition}:{})},cause:JSON.stringify({phase:'supply',source})}])}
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
      for(const j of [...jobs.values()]){jobs.delete(j.id);j.guard?.release();j.hold.cancel?.('unload')}
      rentals?.dispose()
      listeners.clear();queue.length=0
    },
    // Loopback fixtures only. Nothing in play reaches these.
    test:{
      force(n?:number){forced=n},
      seed(actor:string,discipline:Discipline,points:number){
        const row=progress(state,actor,discipline)
        state.practice=[...state.practice.filter(p=>p!==row),{...row,points}]
      },
      audit:()=>({visits,stations:stations.size,jobs:jobs.size,machines:state.machines.length,listeners:listeners.size,actors:actors.size,products:products.size,sequence})
    }}
}
export type Runtime=ReturnType<typeof createCrafting>
export type Crafting=Runtime['service']
