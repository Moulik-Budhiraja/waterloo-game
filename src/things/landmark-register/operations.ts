import type {GameClock} from '../game-clock/index.ts'
import {iso,min,integer} from '../game-clock/calendar.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {freeze,key} from '../placement-data/decode.ts'
import {filled,ring,type Pair} from '../placement-data/spatial.ts'
import type {Landmark,SiteHandle} from './index.ts'
import {schedule,periods,owner,civilEdges,type Schedule,type Hours} from './hours.ts'
import {accepts,canonical,type Phase,type Operation} from './history.ts'

export type Zone={id:string,portal:string,level:number,support:string,kind:'public'|'staff'|'conditional'|'closed',
  wholeFloor?:boolean,phase?:Phase,role?:string,credential?:string,polygon?:Pair[][]}
export type Binding={place:string,service:string,route?:string,hours?:Hours,entrance?:number,late?:boolean,
  positions?:{key:string,role:string,zone:string,provider:string,source?:string,person?:string,shift:Hours}[],
  branch?:{hours:(t:number)=>boolean,staff:(role:string,t:number)=>readonly string[],publicView:(t:number)=>unknown,
    between:(a:number,b:number)=>number[]}}
export type Dependencies={clock:GameClock,residents:Residents,store:SaveState,saved:unknown,checkpoint:()=>void,
  cleanup:(fn:()=>void)=>void}
type Bound=Binding&{window?:Schedule,shifts:Map<string,Schedule>}
type Actor={id?:string,credentials?:readonly string[]}
type State={place:string,service:string,posted:boolean,open:boolean,late:boolean,zone?:string,reason:string,phase:Phase}
type Batch={revision:number,instant:number,ids:string[],old:State[],current:State[],crossed:({instant:number}&State)[]}
const ordered=(ts:number[])=>[...new Set(ts)].sort((a,b)=>a-b)
const same=(a:State,b:State)=>JSON.stringify(a)===JSON.stringify(b)
export function operations(records:readonly Landmark[],revision:string,check:()=>void,deps:Dependencies){
  const {clock,residents,store,checkpoint,cleanup,saved}=deps
  if(saved!==undefined&&!accepts(saved))throw Error('Invalid premises history')
  const changes=structuredClone(saved?.changes??[])
  const sites=new Map(records.map(p=>[p.id,p]))
  const plans=new Map<string,Schedule>()
  const providers=new Map<string,{version:number,rows:Bound[],release:()=>void}>()
  const listeners=new Set<{filter?:string,fn:(batch:Batch)=>void}>()
  let busy=false,durable=store.snapshot(owner).status
  cleanup(store.watch(owner,s=>{durable=s.status}))
  // Share clock registrations for identical weeks. Retain the place's local schedule ID.
  const weeks=new Map<string,Schedule>()
  for(const p of records){
    if(!p.zones.length||new Set(p.zones.map(z=>z.portal)).size!==p.zones.length)throw Error('Bad portals')
    const signature=JSON.stringify([p.hours.week,p.hours.exceptions,p.hours.season,p.hours.holiday,p.hours.yearly])
    const plan=weeks.get(signature)??schedule(clock,p.id,p.hours,cleanup)
    weeks.set(signature,plan)
    plans.set(p.id,{...plan,id:p.id})
  }
  const bindings=(p:Landmark)=>[...providers.values()].flatMap(v=>v.rows).filter(b=>b.place===p.id)
  const services=(p:Landmark)=>[...new Set([...p.services,...bindings(p).map(b=>b.service)])].sort()
  function history(p:Landmark,t:number){
    let phase=p.phase
    const closures=new Map<number,{zone?:string,reason:string}>()
    for(const c of changes){
      const o=c.operation
      if(o.place!==p.id||c.instant>t)continue
      if(o.kind==='phase')phase=o.phase
      else if(o.kind==='clear')closures.delete(o.target)
      else if(o.end===undefined||o.end>t)closures.set(c.revision,o)
    }
    return {phase,closures:[...closures.values()]}
  }
  const lateService=(p:Landmark,links:Bound[])=>links.some(b=>b.late)||['bar','nightclub'].includes(p.category)
  function routes(p:Landmark,s:string,t:number){
    const site=plans.get(p.id)!,links=bindings(p).filter(b=>b.service===s)
    const branch=links.find(b=>b.branch)?.branch
    const parent=p.commonRoute?sites.get(p.commonRoute):undefined
    const scheduled=site.active(t)
    const common=scheduled&&(!parent||basic(parent,parent.services[0],t).open)
    const advertised=links.find(b=>!b.route&&b.window)?.window
    const posted=branch?branch.hours(t):advertised?advertised.active(t):scheduled
    const independent=links.filter(b=>b.route&&b.window?.active(t))
    return {posted,common,independent,branch,late:lateService(p,links)}
  }
  function basic(p:Landmark,s:string,t:number):State{
    const {phase,closures}=history(p,t)
    const response=p.category==='response'&&s==='response'
    const zone=p.zones.find(z=>(response?z.kind==='staff':z.kind==='public')&&(!z.phase||z.phase===phase))?.id
    const restriction=closures.find(c=>!c.zone||c.zone===zone)
    const {posted,common,independent,late}=response?{posted:true,common:true,independent:[],late:false}:routes(p,s,t)
    const active=phase==='operating'||phase==='restoration'&&p.zones.some(z=>z.phase===phase)
    const reason=!active||!zone?phase:restriction?restriction.reason:!posted?'closed':
      !common&&!independent.length?'route closed':'open'
    return {place:p.id,service:s,phase,zone,posted,reason,open:!!(active&&zone&&!restriction&&posted&&(common||independent.length)),late}
  }
  function jumps(p:Landmark){
    return changes.flatMap(c=>c.operation.place!==p.id?[]:[c.instant,...c.operation.kind==='close'&&c.operation.end?[c.operation.end]:[]])
  }
  const windows=(p:Landmark,s:string)=>[plans.get(p.id)!,...bindings(p).flatMap(b=>b.service===s&&b.window?[b.window]:[])]
  function edges(p:Landmark,s:string,a:number,b:number,crossed?:ReadonlyMap<string,number[]>):number[]{
    const links=bindings(p).filter(r=>r.service===s)
    const late=!(p.category==='response'&&s==='response')&&lateService(p,links)
    return ordered([...plans.get(p.id)!.edges(a,b,crossed),...jumps(p),
      ...p.commonRoute?edges(sites.get(p.commonRoute)!,sites.get(p.commonRoute)!.services[0],a,b,crossed):[],
      ...links.flatMap(r=>r.window?.edges(a,b,crossed)??[]),
      ...links.flatMap(r=>r.branch?.between(a,b)??[]),
      ...late?civilEdges(clock,a,b):[]].filter(t=>t>a&&t<=b))
  }
  function state(p:Landmark,s:string,t:number):State{
    const v=basic(p,s,t)
    if(v.late&&v.open){
      const {minute,dayKey}=clock.at(t)
      if(minute<1320){
        const midnight=clock.boundary(iso(dayKey),0)
        v.late=midnight>min&&basic(p,s,midnight-1).open&&basic(p,s,midnight).open&&
          edges(p,s,midnight,t).every(at=>basic(p,s,at).open)
      }
    }else v.late=false
    return v
  }
  function status(id:string,s:string,t=clock.now().instant){
    check();integer(t)
    const p=sites.get(id)
    if(!p||!services(p).includes(s))return
    const current=state(p,s,t)
    let nextChange:number|undefined,nextOpening:number|undefined,previous=current
    outer:for(const [a,b] of periods(t,[...jumps(p),...p.commonRoute?[...plans.get(p.commonRoute)!.jumps,...jumps(sites.get(p.commonRoute)!)]:[],...windows(p,s).flatMap(w=>w.jumps)])){
      for(const at of edges(p,s,a,b)){
        const v=state(p,s,at)
        if(!same(previous,v))nextChange??=at
        if(v.open&&!previous.open){nextOpening=at;break outer}
        previous=v
      }
    }
    return freeze({...current,nextChange,nextOpening,schedule:windows(p,s).at(-1)!.id,sourceRevision:revision,revision:changes.length})
  }
  function approaches(id:string,s:string,t=clock.now().instant){
    check();integer(t)
    const p=sites.get(id)
    if(!p||!services(p).includes(s))return []
    const v=state(p,s,t)
    if(!v.open||p.category==='response'&&s==='response')return []
    const r=routes(p,s,t)
    const selected=r.common?undefined:r.independent[0].entrance
    const entrances=p.parts.flatMap(part=>part.entrances.filter(e=>selected?e.node===selected:e.kind==='main'))
    return freeze(entrances.map(e=>({node:e.node,point:e.point,support:'ground',accessible:null,
      route:r.common?p.zones.find(z=>z.id===v.zone)!.portal:r.independent[0].route,zone:v.zone,landing:true})))
  }
  function publicView(id:string,t=clock.now().instant){
    check();integer(t)
    const p=sites.get(id)
    if(p)return freeze({id,name:p.name,address:p.address,city:p.city,url:p.url,hours:p.hours,
      services:services(p).filter(s=>!(p.category==='response'&&s==='response')).map(s=>({...status(id,s,t),routes:approaches(id,s,t),
        branch:structuredClone(bindings(p).find(b=>b.service===s&&b.branch)?.branch?.publicView(t))}))})
  }
  function zoneAt(handle:SiteHandle,id:string,level:number|undefined,x:number,z:number){
    check()
    if(handle.revision!==revision||![x,z].every(Number.isFinite))throw Error('Invalid site probe')
    const p=sites.get(id),point:Pair=[x,z]
    if(!p||!handle.places.includes(p))return []
    return freeze(p.zones.flatMap(zone=>{
      if(level!==undefined&&level!==zone.level)return []
      const g=handle.rows.find(r=>r.id===owner+'/sites/'+zone.support)?.geometry
      const polygon=zone.polygon??((zone.wholeFloor||zone.kind==='public')?
        g?.type==='Polygon'?g.coordinates:g?.type==='MultiPolygon'?g.coordinates.find(poly=>filled(poly,point)):undefined:undefined)
      if(!polygon||!filled(polygon,point))return []
      // Inferred partitions clip the actual support, including holes. Shared boundaries return both candidates.
      let edge=polygon.some(path=>ring(path,point)===0)
      if(zone.wholeFloor&&p.inferred?.includes('partitions')){
        const peers=p.zones.filter(z=>z.level===zone.level&&z.support===zone.support)
        const xs=polygon[0].map(v=>v[0]),left=Math.min(...xs),width=Math.max(...xs)-left
        const tenants=[p.id,...p.sharedWith??[]].sort(),span=width/tenants.length
        const start=left+span*tenants.indexOf(id),split=start+span*.8
        const staff=peers.filter(z=>z.kind==='staff')
        const base=staff.length===peers.length?start:split
        const widthStaff=(start+span-base)/staff.length
        const lo=zone.kind==='staff'?base+staff.indexOf(zone)*widthStaff:start
        const hi=zone.kind==='staff'?lo+widthStaff:staff.length?split:start+span
        if(x<lo-1e-8||x>hi+1e-8)return []
        edge||=Math.abs(x-lo)<1e-8||Math.abs(x-hi)<1e-8
      }
      return [{...zone,edge,grant:false}]
    }))
  }
  function roles(id:string){
    check()
    const p=sites.get(id)
    if(!p)return []
    return freeze([...p.roles].sort().map(role=>{
      const positions=bindings(p).flatMap(b=>b.positions??[]).filter(pos=>pos.role===role)
      return {role,employers:p.employers,services:p.services,portals:p.zones.filter(z=>z.role===role).map(z=>z.portal),
        positions:positions.map(pos=>pos.key).sort(),headcount:positions.length||undefined}
    }))
  }
  function staff(id:string,role:string,t=clock.now().instant){
    check();integer(t)
    const p=sites.get(id)
    if(!p||!p.roles.includes(role))return
    const minute=Math.floor(t/60000),now=t===clock.now().instant
    const rows=bindings(p),branch=rows.find(b=>b.branch)?.branch
    const candidates=branch?branch.staff(role,t):residents.at(id,role)
    const posts=rows.flatMap(b=>(b.positions??[]).filter(pos=>pos.role===role).map(pos=>({
      ...pos,window:b.shifts.get(pos.key)!})))
    if(!posts.length)for(const person of candidates){
      for(const a of residents.get(person)?.assignments??[])if(a.place===id&&a.duty===role)
        posts.push({key:a.key,provider:a.provider,person,role,zone:p.zones.find(z=>z.role===role)?.id??'',window:plans.get(id)!,shift:p.hours})
    }
    const positions=posts.map(pos=>{
      const ref=pos.person?(pos.source?residents.resolve(pos.source,pos.person):pos.person):undefined
      const pool=pos.person?ref&&(!branch||candidates.includes(ref))?[ref]:[]:candidates
      const person=pool.find(who=>{
        const worker=residents.get(who)
        return worker&&worker.death===undefined&&worker.assignments.some(a=>a.provider===pos.provider&&
          a.key===pos.key&&a.place===id&&a.duty===role&&a.start<=minute&&(a.end===null||a.end>minute))
      })
      const current=person&&now?residents.current(person):undefined
      const scheduled=!!person&&pos.window.active(t)
      const activity=current?.activity
      const commitment=person&&now?residents.fact(person,pos.provider,pos.key,'commitment'):undefined
      const duty=!!(commitment!==false&&scheduled&&current&&!current.absent&&activity?.decision==='work'&&activity.start<=minute&&
        (activity.end===null||activity.end>minute)&&current.duty===role)
      const location=person&&now?residents.fact(person,pos.provider,'presence') as {place:string,zone:string}|undefined:undefined
      const presence=current?.absent?'absent':!location?'unknown':location.place===id&&location.zone===pos.zone?'present':'absent'
      return {key:pos.key,zone:pos.zone,person,scheduled,duty,presence,eligible:duty&&presence==='present'}
    }).sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0)
    return freeze({positions,people:[...new Set(positions.flatMap(v=>v.person?[v.person]:[]))].sort(),
      vacancies:positions.filter(v=>!v.person).length,unknown:!positions.length})
  }
  function access(id:string,portal:string,actor:Actor,t=clock.now().instant,direction:'in'|'out'='in'){
    check();integer(t)
    const p=sites.get(id),z=p?.zones.find(z=>z.portal===portal)
    if(p&&!z){
      const route=bindings(p).find(b=>b.route===portal)
      if(route){
        const allowed=direction==='out'||!!route.window?.active(t)&&state(p,route.service,t).open
        return freeze({allowed,reason:allowed?'allowed':'route closed'})
      }
    }
    if(!p||!z)return freeze({allowed:false,reason:'unknown portal'})
    if(direction==='out')return freeze({allowed:true,reason:'exit'})
    const v=state(p,p.services[0],t),h=history(p,t)
    const restriction=h.closures.find(c=>!c.zone||c.zone===z.id)
    const allowed=!restriction&&(!z.phase||z.phase===h.phase)&&
      (z.kind==='staff'?(h.phase==='operating'||h.phase==='restoration')&&!!actor.id&&!!z.role&&
        staff(id,z.role,t)?.positions.some(w=>w.person===actor.id&&w.zone===z.id&&w.duty):
      z.kind==='conditional'?v.posted&&routes(p,p.services[0],t).common&&h.phase==='operating'&&!!z.credential&&actor.credentials?.includes(z.credential):z.kind==='public'&&v.open)
    return freeze({allowed:!!allowed,credential:z.role??z.credential,reason:allowed?'allowed':restriction?.reason??(v.open?'restricted':v.reason)})
  }
  function observed(){
    if(!listeners.size)return []
    const all=[...listeners].some(l=>!l.filter)
    return all?records:[...new Set([...listeners].map(l=>sites.get(l.filter!)!))].filter(Boolean)
  }
  function snapshot(t:number,ids?:Set<string>){
    return observed().flatMap(p=>ids&&!ids.has(p.id)?[]:services(p).map(s=>state(p,s,t)))
  }
  function dispatch(old:State[],ids:string[],crossed:Batch['crossed']=[]){
    if(!ids.length||!listeners.size)return
    const instant=clock.now().instant,changed=new Set(ids)
    const batch=freeze({instant,ids:ids.sort(),old:old.filter(v=>changed.has(v.place)),current:snapshot(instant,changed),
      crossed,revision:changes.length})
    busy=true
    try{
      for(const sub of [...listeners])if(listeners.has(sub)&&(!sub.filter||ids.includes(sub.filter))){
        try{sub.fn(batch)}catch{/* Subscribers are independent. */}
      }
    }finally{busy=false}
  }
  const guard=()=>{check();if(busy)throw Error('Reentrant change')}
  cleanup(()=>{listeners.clear();for(const p of providers.values())p.release();providers.clear()})
  cleanup(residents.subscribe(undefined,event=>{
    if(!listeners.size)return
    // Most events are about people with no duty at a recorded place. Working out every building's state for them is slow.
    const places=new Set(event.ids.flatMap(id=>residents.get(id)?.assignments.map(a=>a.place)??[]))
    const ids=places.size?records.filter(p=>places.has(p.id)).map(p=>p.id):[]
    if(!ids.length)return
    dispatch(snapshot(clock.now().instant),ids)
  }))
  // Closures are persisted once. Expiry is derived from the committed cursor even after rollback.
  const expiries=()=>changes.flatMap(c=>c.operation.kind==='close'&&c.operation.end?[c.operation.end]:[])
  cleanup(clock.participate(owner,{
    due:(a,b)=>expiries().some(t=>t>a&&t<=b),
    snapshot:()=>({cursor:clock.now().instant}),
    nextBoundary(a,b){const t=ordered(expiries()).find(t=>t>a&&t<=b);return t?{instant:t,id:'expiry',kind:'end'}:null},
    advance(_a,b,d){d.cursor=b},reduce(){},validate:d=>Number.isSafeInteger(d.cursor),commit(){},restore(){}
  }))
  cleanup(clock.subscribe(owner,e=>{
    if(!('reached'in e)||!listeners.size||e.old===e.reached)return
    if(!e.crossed.length&&e.reached-e.old<60000&&Math.floor(e.old/60000)===Math.floor(e.reached/60000))return
    const times=new Map<string,number[]>()
    for(const event of e.crossed)if(event.owner===owner){
      const list=times.get(event.source)??[]
      list.push(event.instant);times.set(event.source,list)
    }
    // Compute full before/after states only for places with a boundary.
    // Include all their services in the notice, even if just one changed.
    const old:State[]=[],crossed:Batch['crossed']=[]
    for(const p of observed()){
      const changes=services(p).map(s=>({s,at:edges(p,s,e.old,e.reached,times)}))
      if(!changes.some(c=>c.at.length))continue
      for(const {s,at} of changes){
        let prev=state(p,s,e.old)
        old.push(prev)
        for(const instant of at){
          const v=state(p,s,instant)
          if(!same(prev,v))crossed.push({...v,instant})
          prev=v
        }
      }
    }
    crossed.sort((a,b)=>a.instant-b.instant||Number(a.open)-Number(b.open))
    dispatch(old,[...new Set(crossed.map(c=>c.place))],crossed)
  }))
  function attach(provider:string,version:number,bindingsIn:Binding[]){
    guard()
    const prior=providers.get(provider)
    if(!key(provider)||!Number.isSafeInteger(version)||version<=(prior?.version??0))throw Error('Invalid provider')
    const remove:(()=>void)[]=[],release=()=>remove.splice(0).reverse().forEach(fn=>fn())
    const old=snapshot(clock.now().instant)
    const seen=new Set([...providers.entries()].filter(([id])=>id!==provider).flatMap(([,v])=>
      v.rows.map(b=>[b.place,b.service,b.route].join('/'))))
    const rows:Bound[]=[]
    try{
      for(const input of bindingsIn){
        const {branch,...plain}=input,b=freeze(structuredClone(plain))
        const p=sites.get(b.place),name=[b.place,b.service,b.route].join('/')
        if(!p||!key(b.service)||seen.has(name)||b.route&&(!key(b.route)||!b.hours||
          p.zones.some(z=>z.portal===b.route)||b.entrance!==undefined&&!p.parts.some(part=>part.entrances.some(e=>e.node===b.entrance))))throw Error('Invalid binding')
        seen.add(name)
        const prefix=[provider,version,b.place,b.service,b.route??'main'].join('.')
        const shifts=new Map<string,Schedule>()
        for(const pos of b.positions??[]){
          if(!key(pos.key)||!p.roles.includes(pos.role)||!p.zones.some(z=>z.id===pos.zone)||shifts.has(pos.key))
            throw Error('Invalid position')
          shifts.set(pos.key,schedule(clock,prefix+'.shift.'+pos.key,pos.shift,f=>remove.push(f)))
        }
        rows.push({...b,branch,shifts,window:b.hours?schedule(clock,prefix,b.hours,f=>remove.push(f)):undefined})
      }
    }catch(error){release();throw error}
    const next={version,rows,release}
    providers.set(provider,next);prior?.release()
    dispatch(old,[...new Set([...rows,...prior?.rows??[]].map(b=>b.place))])
    return ()=>{
      if(providers.get(provider)!==next)return
      guard()
      const old=snapshot(clock.now().instant)
      providers.delete(provider);release()
      dispatch(old,[...new Set(rows.map(b=>b.place))])
    }
  }
  function change(producer:string,serial:number,expected:number,operation:Operation){
    guard()
    const op=canonical(operation)
    const prior=changes.find(c=>c.producer===producer&&c.serial===serial)
    if(prior)return JSON.stringify(op)===JSON.stringify(prior.operation)?freeze({status:'duplicate',receipt:prior}):{status:'conflict'}
    const p=sites.get(op.place),instant=clock.now().instant
    const receipt={producer,serial,revision:changes.length+1,instant,operation:op}
    if(!p||expected!==changes.length||op.kind==='close'&&op.zone&&!p.zones.some(z=>z.id===op.zone)||
      !accepts({changes:[...changes,receipt]}))return {status:'invalid'}
    const old=snapshot(instant)
    clock.invalidate()
    changes.push(freeze(receipt))
    busy=true
    try{checkpoint()}finally{busy=false}
    dispatch(old,[p.id,...records.filter(child=>child.commonRoute===p.id).map(child=>child.id)])
    return freeze({status:'committed',receipt})
  }
  return {save:()=>structuredClone({changes}),api:{availability(id:string,s:string,t=clock.now().instant){
    check();integer(t)
    const p=sites.get(id)
    if(p&&services(p).includes(s))return freeze(state(p,s,t))
  },status,access,approaches,publicView,zoneAt,roles,staff,attach,change,
    bases(service:string,city:string,t=clock.now().instant){
      check();integer(t)
      return freeze(records.filter(p=>p.city===city&&p.category==='response'&&status(p.id,service,t)?.open))
    },
    persistence(){check();return freeze({status:durable,revision:changes.length,
      unresolved:[...new Set(changes.map(c=>c.operation.place).filter(id=>!sites.has(id)))].sort()})},
    subscribe(filter:string|undefined,fn:(batch:Batch)=>void){
      check();const sub={filter,fn};listeners.add(sub);return ()=>{listeners.delete(sub)}
    }}}
}
