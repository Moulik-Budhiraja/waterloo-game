import {timeline,type Save,type Receipt} from './run.ts'
import type {Residents} from '../resident-model/index.ts'
export type {Sample,Driver,Save,Receipt} from './run.ts'
type ID=number|string
export type Frame={x:number,y:number,z:number,yaw:number}
export type Slot={id:string,frame:Frame,approaches:Record<string,Frame>,exits:Frame[],clearance:number,resources:string[]}
export type Placement={id:ID,platform?:string,level:ID,part:string,revision:number,tags:string[],slots:Slot[],verbs:string[]}
export type Track={ms:number,markers:Record<string,number>,sample?:(ms:number)=>void}
export type Action={id:string,sets?:string[][],resources?:string[],stay:[number,number],entry:Track,loop:Track,exit:Track,
  permit:(q:Query)=>boolean|undefined,continue?:(q:Query)=>boolean,result?:(token:string,mode:'commit'|'query',actor?:string)=>Receipt,prop?:(token:string)=>void,cap?:boolean,earlyExit?:string,
  available?:(q:Query,key:string)=>boolean,end?:(token:string,q:Query)=>void,
  work?:(token:string,q:Query,o:Offer,t:number,marker?:string,cycle?:number)=>boolean}
export type Query={actor:string,origin:Frame,level:ID,radius:number,destination?:string,verb?:string,tags?:string[],
  home?:number,assigned?:boolean,minute?:number,weather?:import('../../weather.ts').Conditions,trip?:string,platform?:string,
  access?:boolean,hands?:number,book?:string,portion?:string,consume?:boolean,stay?:number,windowMs?:number,group?:string[],deadlineMinute?:number,fallback?:boolean,
  route:(slot:Slot,approach:Frame,level:ID)=>number|undefined}
export type Geometry={ready:()=>boolean,clear:(slots:string[],approach:string,phase:'approach'|'contact'|'exit')=>boolean}
export type Offer={generation:number,key:string,revision:number,registration:number,definition:number,slots:string[],verb:string,approach:string,frame:Frame,
  distance:number,resources:string[],stay:number,total:number,access:true}
export type Decision={query:Query,choice:Offer,producer:string,serial:number,tick:number,appointment?:boolean}
type Event={generation:number,sequence:number,tick:number,ms:number,phase:string,key:string,revision:number,slots:string[],
  actor?:string,verb?:string,attempt?:string,reason?:string,marker?:string,cycle?:number,receipt?:string}
type Site={data:Placement,registration:number,geometry?:Geometry,owner:string}
const cmp=(a:string,b:string)=>a<b?-1:a>b?1:0
const valid=(x:ID)=>typeof x==='string'?!!x.trim():Number.isSafeInteger(x)
const distinct=(xs:string[])=>xs.every(x=>typeof x==='string'&&valid(x))&&xs.length===new Set(xs).size
const frame=(f:Frame)=>[f.x,f.y,f.z,f.yaw].every(Number.isFinite)
const requireKey=(ok:unknown,key:string)=>{if(!ok)throw new RangeError('Invalid smart object '+key)}
export const keyOf=(owner:string,p:Placement)=>JSON.stringify([owner,p.id,p.level,p.part])
const resource=(key:string,id:string)=>JSON.stringify([key,id])
const sets=(p:Placement,a:Action)=>a.sets??p.slots.map(s=>[s.id])
const matches=(a:Offer,b:Offer)=>a.generation===b.generation&&a.definition===b.definition&&a.registration===b.registration&&a.key===b.key&&a.revision===b.revision&&a.verb===b.verb&&
  a.approach===b.approach&&JSON.stringify(a.slots)===JSON.stringify(b.slots)
function validate(p:Placement,key:string,actions:Map<string,Action>){
  const ids=p.slots.map(s=>s.id)
  requireKey(valid(p.id)&&valid(p.level)&&valid(p.part)&&ids.length&&distinct(ids)&&distinct(p.tags)&&p.verbs.length&&distinct(p.verbs),key)
  for(const s of p.slots)requireKey(frame(s.frame)&&Number.isFinite(s.clearance)&&s.clearance>0&&distinct(s.resources)&&
    s.exits.length&&s.exits.every(frame)&&Object.keys(s.approaches).length&&distinct(Object.keys(s.approaches))&&Object.values(s.approaches).every(frame),key)
  for(const v of p.verbs)requireKey(actions.get(v)?.sets?.every(set=>set.every(id=>ids.includes(id)))??true,key)
}
let generation=0
export function createActions(alive:(actor:string)=>boolean,residents?:Residents,checkpoint:()=>void|boolean=()=>{}){
  const world=++generation,sites=new Map<string,Site>(),actions=new Map<string,Action>(),locks=new Map<string,string>()
  const definitions=new WeakMap<Action,number>()
  const cells=new Map<string,Set<string>>(),listeners=new Set<(e:Event)=>void>()
  const queue=new Map<string,Decision>(),states=new Map<string,{phase:string,reason?:string,alternatives?:Offer[]}>()
  const holds=new Map<string,{offer:Offer,actor:string}>(),serials=new Map<string,number>()
  let registration=0,sequence=0,tick=0,ms=0,physical=0,stopped=false,dispatching=false
  let notifying=false
  const deferred:(()=>void)[]=[]
  const streamToken=(stream:string,n:number)=>JSON.stringify([stream,n])
  const runner=residents?timeline(residents,checkpoint,{
    alive,action:o=>actions.get(o.verb),
    geometry:o=>{const s=sites.get(o.key);return s?.data.revision===o.revision?s.geometry:undefined},
    publish(r,phase,time,detail){
      const {key,revision,slots,verb}=r.offer
      states.set(r.token,{phase,reason:detail?.reason})
      emit(phase,key,slots,{ms:time,revision,verb,attempt:r.token,actor:r.query.actor,...detail})
    },
    release(token,time){release(token,time)},
    acquire(r){
      const o=r.offer,s=sites.get(o.key),a=actions.get(o.verb),actor=r.query.actor
      if(!alive(actor)||!s?.geometry?.ready()||!a||!s.data.verbs.includes(o.verb)||s.data.revision!==o.revision)return false
      const slots=s.data.slots.filter(slot=>o.slots.includes(slot.id))
      const keys=resources(o.key,slots,[...a.resources??[],...(r.query.group??[actor]).map(id=>JSON.stringify(['actor',id]))])
      if(o.stay<a.stay[0]||o.stay>a.stay[1]||o.total!==Math.max(300,Math.ceil(1000*o.distance/1.28))+a.entry.ms+o.stay+a.exit.ms||
        !sets(s.data,a).some(set=>JSON.stringify(set)===JSON.stringify(o.slots))||!slots.every(slot=>Object.hasOwn(slot.approaches,o.approach))||
        !slots.length||slots.length!==o.slots.length||JSON.stringify(keys)!==JSON.stringify(o.resources)||keys.some(k=>locks.has(k)))return false
      for(const k of keys)locks.set(k,r.token)
      holds.set(r.token,{offer:o,actor});states.set(r.token,{phase:r.phase})
      return true
    }
  }):undefined
  function save():Save{
    return JSON.parse(JSON.stringify({time:ms,runs:runner?.snapshot()??[],streams:[...serials].map(([k,n])=>[k,n,states.get(streamToken(k,n))?.phase??'duplicate'])}))
  }
  function restore(data:Save){
    if(serials.size||stopped)throw Error('Already running')
    ms=data.time
    for(const [k,n,phase] of data.streams){serials.set(k,n);states.set(streamToken(k,n),{phase})}
    runner?.restore(data)
  }
  function emit(phase:string,key:string,slots:string[]=[],extra:Partial<Event>={}){
    const event={generation:world,sequence:++sequence,tick,ms,phase,key,revision:sites.get(key)?.data.revision??0,slots,...extra}
    notifying=true
    try{
      for(const fn of [...listeners])try{fn(structuredClone(event))}catch(e){console.warn('smart-object-actions',e)}
    }finally{notifying=false}
  }
  function subscribe(filter:Partial<Pick<Event,'actor'|'key'|'verb'|'phase'>>,listener:(e:Readonly<Event>)=>void){
    const fn=(e:Event)=>{if(Object.entries(filter).every(([k,v])=>e[k as keyof Event]===v))listener(e)}
    listeners.add(fn)
    return ()=>{listeners.delete(fn)}
  }
  function define(owner:string,batch:Action[]){
    requireKey(!stopped&&valid(owner)&&distinct(batch.map(a=>a.id)),owner)
    const entries=batch.map(a=>{
      const [lo,hi]=a.stay
      requireKey(!actions.has(a.id)&&a.id.startsWith(owner+'/')&&a.id.length>owner.length+1&&typeof a.permit==='function'&&
        Number.isInteger(lo)&&Number.isInteger(hi)&&lo>=1&&lo<=hi&&hi<=86400000&&distinct(a.resources??[])&&
        (!a.sets||a.sets.length&&a.sets.every(s=>s.length&&distinct(s))),a.id)
      for(const t of [a.entry,a.loop,a.exit]){
        let last=0
        requireKey(Number.isFinite(t.ms)&&t.ms>0&&Object.entries(t.markers).every(([name,n])=>valid(name)&&Number.isFinite(n)&&n>=last&&(last=n)<=t.ms),a.id)
      }
      for(const [key,s] of sites)if(s.data.verbs.includes(a.id))validate(s.data,key,new Map([[a.id,a]]))
      const copy=(t:Track)=>({...t,markers:{...t.markers}})
      return {...a,stay:[lo,hi],sets:structuredClone(a.sets),resources:a.resources?.slice(),entry:copy(a.entry),loop:copy(a.loop),exit:copy(a.exit)} as Action
    })
    for(const a of entries){actions.set(a.id,a);definitions.set(a,++registration)}
    return ()=>{for(const a of entries)if(actions.get(a.id)===a){
      actions.delete(a.id)
      for(const [token,h] of holds)if(h.offer.verb===a.id)cancel(token,'action removed')
    }}
  }
  function nearby(level:ID,o:Frame,r:number){
    const keys=new Set<string>()
    const minX=Math.floor((o.x-r)/8),maxX=Math.floor((o.x+r)/8),minZ=Math.floor((o.z-r)/8),maxZ=Math.floor((o.z+r)/8)
    if([minX,maxX,minZ,maxZ].every(Number.isSafeInteger)&&(maxX-minX+1)*(maxZ-minZ+1)<=cells.size){
      for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
        for(const k of cells.get(JSON.stringify([level,x,z]))??[])keys.add(k)
      }
    }else for(const [cell,rows] of cells){
      const [l,x,z]=JSON.parse(cell)
      if(l===level&&x>=minX&&x<=maxX&&z>=minZ&&z<=maxZ)for(const k of rows)keys.add(k)
    }
    return keys
  }
  function index(key:string,p:Placement,add:boolean){
    for(const s of p.slots){
      const cell=JSON.stringify([p.level,Math.floor(s.frame.x/8),Math.floor(s.frame.z/8)])
      const rows=cells.get(cell)??new Set<string>()
      if(add){rows.add(key);cells.set(cell,rows)}
      else {rows.delete(key);if(!rows.size)cells.delete(cell)}
    }
  }
  function place(owner:string,batch:Placement[]){
    const rows=structuredClone(batch),keys=rows.map(p=>keyOf(owner,p))
    requireKey(!stopped&&valid(owner)&&distinct(keys),keys.join(','))
    rows.forEach((p,i)=>{requireKey(!sites.has(keys[i])&&p.revision===1,keys[i]);validate(p,keys[i],actions)})
    const ids=rows.map((data,i)=>{
      sites.set(keys[i],{owner,data,registration:++registration});index(keys[i],data,true)
      return registration
    })
    return ()=>keys.forEach((k,i)=>{const s=sites.get(k);if(s?.registration===ids[i])withdraw(k,s.data.revision,'removed')})
  }
  function withdraw(key:string,revision:number,cause:string){
    const s=sites.get(key)
    if(!s||s.data.revision!==revision)return false
    index(key,s.data,false);sites.delete(key)
    for(const [token,h] of holds)if(h.offer.key===key){
      if(h.offer.verb==='physical')release(token)
      else cancel(token,cause)
    }
    emit('withdrawn',key,[],{reason:cause,revision})
    return true
  }
  function replace(key:string,expected:number,next:Placement){
    const s=sites.get(key)
    if(!s||s.data.revision!==expected||!Number.isSafeInteger(expected+1))return false
    requireKey(keyOf(s.owner,next)===key&&next.revision===expected+1,key);validate(next,key,actions)
    index(key,s.data,false);s.data=structuredClone(next);s.geometry=undefined;index(key,s.data,true)
    for(const [token,h] of holds)if(h.offer.key===key){
      if(h.offer.verb==='physical')release(token)
      else cancel(token,'replaced')
    }
    emit('suspended',key)
    return true
  }
  function bind(key:string,revision:number,g:Geometry){
    const s=sites.get(key)
    if(!s||s.data.revision!==revision)return ()=>{}
    const binding={ready:()=>g.ready(),clear:(...args:Parameters<Geometry['clear']>)=>g.clear(...args)}
    s.geometry=binding;emit(g.ready()?'ready':'suspended',key)
    return ()=>{if(sites.get(key)===s&&s.geometry===binding){s.geometry=undefined;emit('suspended',key)}}
  }
  function resources(key:string,slots:Slot[],extra:string[]=[]){
    return [...new Set([...slots.flatMap(s=>[resource(key,s.id),...s.resources]),...extra])].sort()
  }
  function free(key:string,slots:string[],imported=false){
    const s=sites.get(key),row=s?.data.slots.filter(x=>slots.includes(x.id))
    return !!(s&&row&&slots.length&&row.length===slots.length&&s.geometry?.ready()&&resources(key,row).every(k=>!locks.has(k))&&
      (imported||s.geometry.clear(slots,'','contact')))
  }
  function inspect(key:string){
    const s=sites.get(key)
    if(!s)return
    const unresolved=s.data.verbs.filter(v=>!actions.has(v))
    const excluded=s.data.slots.filter(x=>!free(key,[x.id])).map(x=>x.id)
    return {capacity:s.data.slots.length,ready:!!s.geometry?.ready()&&!unresolved.length,excluded,unresolved,revision:s.data.revision}
  }
  function offers(q:Query):Offer[]{
    const result:Offer[]=[],{radius:r,origin:o}=q
    requireKey(Number.isFinite(r)&&r>=0&&frame(o)&&valid(q.level),'query')
    const group=q.group??[q.actor]
    if(q.deadlineMinute!==undefined&&(!Number.isSafeInteger(q.deadlineMinute)||!residents||residents.minute()>=q.deadlineMinute))return []
    if(stopped||!group.includes(q.actor)||!distinct(group)||!group.every(alive)||q.access!==true)return []
    const keys=q.destination?[q.destination]:nearby(q.level,o,r)
    for(const key of keys){
      const s=sites.get(key)
      if(!s?.geometry?.ready()||q.tags?.some(t=>!s.data.tags.includes(t)))continue
      const p=s.data
      for(const verb of p.verbs){
        const a=actions.get(verb)
        if(!a||q.verb&&verb!==q.verb||a.permit(q)!==true)continue
        if(p.platform&&verb==='smart-object-actions/wait'&&q.platform!==p.platform)continue
        if(runner&&a.available&&!a.available(q,key))continue
        const stay=a.cap?Math.min(q.stay??a.stay[0],a.stay[1]):q.stay??a.stay[0]
        if(!Number.isInteger(stay)||stay<a.stay[0]||stay>a.stay[1]||Object.values(a.loop.markers).some(n=>n>stay))continue
        for(const ids of sets(p,a)){
          if(ids.length!==group.length)continue
          const slots=ids.map(id=>p.slots.find(x=>x.id===id)!),slot=slots[0]
          if(Math.hypot(o.x-slot.frame.x,o.z-slot.frame.z)>r)continue
          const keys=resources(key,slots,[...a.resources??[],...group.map(id=>JSON.stringify(['actor',id]))])
          if(keys.some(k=>locks.has(k)))continue
          for(const [approach,mark] of Object.entries(slot.approaches)){
            if(!slots.every(x=>Object.hasOwn(x.approaches,approach))||
              !(['approach','contact','exit'] as const).every(phase=>s.geometry!.clear([...ids],approach,phase)))continue
            const distance=q.route(structuredClone(slot),{...mark},p.level)
            if(distance===undefined||!Number.isFinite(distance)||distance<0)continue
            const total=Math.max(300,Math.ceil(1000*distance/1.28))+a.entry.ms+stay+a.exit.ms
            if(q.windowMs!==undefined&&!(total<=q.windowMs))continue
            result.push({generation:world,key,revision:p.revision,registration:s.registration,definition:definitions.get(a)!,verb,slots:[...ids],approach,frame:{...slot.frame},distance,resources:keys,stay,total,access:true})
          }
        }
      }
    }
    return result.sort((a,b)=>a.distance-b.distance||cmp(a.key,b.key)||cmp(JSON.stringify(a.slots),JSON.stringify(b.slots))||cmp(a.verb,b.verb)||cmp(a.approach,b.approach))
  }
  function release(token:string,time=ms){
    const h=holds.get(token)
    if(!h)return
    holds.delete(token)
    for(const k of h.offer.resources)if(locks.get(k)===token)locks.delete(k)
    const {key,slots,verb,revision}=h.offer
    if(runner&&verb!=='physical')states.set(token,{phase:'released'})
    emit('released',key,slots,{ms:time,actor:h.actor,attempt:token,verb,revision})
    if(slots.some(id=>free(key,[id])))emit('available',key,slots,{ms:time})
  }
  function occupy(key:string,ids:string[],actor:string,token:string,established=false){
    if(notifying||!valid(actor)||!valid(token)||!free(key,ids,established))return
    const s=sites.get(key)!,slots=s.data.slots.filter(x=>ids.includes(x.id)),keys=resources(key,slots)
    const id=JSON.stringify([world,++physical,token])
    for(const k of keys)locks.set(k,id)
    holds.set(id,{actor,offer:{generation:world,key,slots:[...ids],resources:keys,verb:'physical',definition:0,registration:s.registration,revision:s.data.revision,
      approach:'',frame:slots[0].frame,distance:0,total:0,stay:0,access:true}})
    return ()=>{if(notifying)deferred.push(()=>release(id));else release(id)}
  }
  function request(d:Decision){
    requireKey(Number.isSafeInteger(d.tick)&&d.tick>=0&&valid(d.query.actor),d.producer)
    const stream=JSON.stringify([d.producer,d.query.actor]),token=streamToken(stream,d.serial)
    if(states.has(token))return token
    if(d.serial>0&&d.serial<=(serials.get(stream)??0)){states.set(token,{phase:'duplicate'});return token}
    requireKey(!stopped&&valid(d.producer)&&Number.isSafeInteger(d.serial)&&d.serial===(serials.get(stream)??0)+1,token)
    serials.set(stream,d.serial)
    queue.set(token,{...d,query:{...d.query,origin:{...d.query.origin},group:d.query.group?.slice(),tags:d.query.tags?.slice()},choice:structuredClone(d.choice)})
    states.set(token,{phase:'queued'})
    return token
  }
  function cancel(token:string,reason='cancel',time=ms){
    if(notifying){deferred.push(()=>cancel(token,reason));return true}
    if(runner?.cancel(token,time,reason))return true
    if(!queue.has(token)&&!holds.has(token))return false
    if(holds.get(token)?.offer.verb==='physical')return false
    queue.delete(token)
    states.set(token,{phase:'cancelled',reason});release(token)
    return true
  }
  function dispatch(at:number,time:number){
    if(dispatching||notifying||stopped)return
    dispatching=true;tick=at;ms=time
    try{
      for(const apply of deferred.splice(0))apply()
      runner?.update(time)
      const batch=[...queue].filter(([,d])=>d.tick<=at).sort(([ka,a],[kb,b])=>a.tick-b.tick||Number(!!b.appointment)-Number(!!a.appointment)||cmp(a.query.actor,b.query.actor)||cmp(ka,kb))
      for(const [token,d] of batch){
        if(!queue.delete(token))continue
        const alternatives=runner?.busy(d.query.actor)?[]:offers(d.query)
        const choice=alternatives.find(o=>matches(o,d.choice)&&o.distance<=1.77&&o.resources.every(k=>!locks.has(k))&&
          definitions.get(actions.get(o.verb)!)===o.definition&&sites.get(o.key)?.registration===o.registration&&sites.get(o.key)?.data.revision===o.revision)
        const actor=d.query.actor,{key,slots,verb,revision}=d.choice
        const phase=choice?'reserved':'refused',reason=choice?undefined:d.query.access===undefined?'unknown':'unavailable'
        if(choice){
          for(const k of choice.resources)locks.set(k,token)
          holds.set(token,{actor,offer:choice})
        }
        states.set(token,choice?{phase}:{phase,reason,alternatives})
        emit(phase,key,slots,{actor,attempt:token,verb,reason,revision})
        if(choice)runner?.start(token,d,choice,time)
        else if(runner)checkpoint()
      }
    }finally{dispatching=false}
  }
  function stop(){
    stopped=true;runner?.stop();deferred.length=0;listeners.clear();queue.clear();states.clear();sites.clear();cells.clear();actions.clear();locks.clear();holds.clear();serials.clear()
  }
  function lookup(level:ID,origin:Frame,key:string){
    const bucket=cells.get(JSON.stringify([level,Math.floor(origin.x/8),Math.floor(origin.z/8)]))
    const s=bucket?.has(key)&&sites.get(key)
    return s&&s.geometry?.ready()?s.data.slots.map(slot=>slot.id):undefined
  }
  return {lookup,save,restore,attach:runner?.attach,reconcile:runner?.reconcile,settle:runner?.settle,cleared:runner?.cleared,define,place,bind,replace,withdraw,offers,inspect,request,status:(token:string)=>structuredClone(states.get(token)),cancel,occupy,subscribe,dispatch,free,stop}
}
export type SmartActions=ReturnType<typeof import('./benches.ts').connect>['service']
export type {Motion,Evidence} from './work.ts'

// The placement owner refits on every revision. Never transform the returned
// world sockets again, or import a storage bin as a human place.
export function fittedSeat(def:import('../furniture-asset-contract/index.ts').Definition,
  fit:ReturnType<typeof import('../furniture-asset-contract/index.ts').fit>,
  match:{id:ID,level:ID,point:string,handler:string,profile:string,part:string,verbs:string[],revision:number}):Placement|undefined{
  const spec=def.data.points.find(p=>p.id===match.point)
  const point=fit.points.find(p=>p.id===match.point)
  if(!fit.ok||!point?.usable||spec?.verb!=='sit'||spec.part!==match.part||spec.handler!==match.handler||
    !spec.profiles.includes(match.profile)||!point.targets.pelvis)return
  const frame=(s:typeof fit.sockets[number])=>{
    const [x,y,z]=s.center
    return {x,y,z,yaw:Math.atan2(s.forward[0],s.forward[2])+Math.PI}
  }
  const socket=(id:string)=>frame(fit.sockets.find(s=>s.id===id)!)
  return {id:match.id,level:match.level,part:match.part,revision:match.revision,verbs:match.verbs,tags:[match.profile],
    slots:[{id:point.id,frame:frame(point.targets.pelvis),clearance:.247,resources:[],
      approaches:Object.fromEntries(point.entry.map(id=>[id,socket(id)])),exits:point.exit.map(socket)}]}
}
