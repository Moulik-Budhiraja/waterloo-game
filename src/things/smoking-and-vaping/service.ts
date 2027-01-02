import {originIds} from './origins.ts'
import {loose,type Cast} from './loose.ts'
import type {Context,Frame} from '../feature-modules/index.ts'
import type {Guidance,Resident} from '../../crowd.ts'
import {support as roomSupport} from '../navigation/rooms.ts'
import type {Navigation,Handle,Pose,Request as Trip} from '../navigation/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Landmarks,Landmark} from '../landmark-register/index.ts'
import {iso} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {freeze,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Grips} from '../held-props-and-grips/index.ts'
import {profile as gripProfile,owner} from './kit.ts'
import {Batch} from './loading.ts'
import {assets} from './assets.ts'
import {begin} from './live.ts'
import {emptyStock,stockroom,type Stock} from './supply.ts'
import {family,sensitive,support,survey,type Survey} from './sites.ts'
import {auditStatus,capacity,distance,draw,habit,minute,opportunities,product,refusal,type Point} from './policy.ts'

export type Request={actor:string,namespace:'city',source:number,role:'staff'|'patron',site:string,service:string,
  hostRevision:string,entranceRevision:number,exit:Point,opportunity:string,day:string,start:number,end:number,
  released:boolean,confirmed:boolean,itinerary:string,observed?:Survey,signal?:AbortSignal}
type Result={token:string,reason:string,point?:Point,deadline:number,busy:boolean}
type RecordRow={terms:string,receipt:Result,actor:string,day:string,started:number|null}
type ResidentData={value:number,inferred:boolean,stock:Stock}
export type Ledger={casts?:Record<string,Cast>,residents:Record<string,ResidentData>,windows:Record<string,RecordRow>,sequence:number}
export const emptyLedger=():Ledger=>({residents:{},windows:{},sequence:0})
type Message={sequence:number,actor:string,token:string,generation:number,marker:string,instant:number,
  position:Point,level:number,reason:string,units:string[],remaining:number}
type Guide=Navigation&{guide:(source:number,h:Handle,heading:number)=>Guidance}
type Session={actor:string,exit:string,point:Point,radius:number,slots:number,row:RecordRow,request:Request,
  standingSlot?:boolean,stage:'out'|'loading'|'standing'|'back'|'routing',generation:number,original:Pose,handle:Handle,guide:Guidance,
  controller:AbortController,batch:Batch,action?:Awaited<ReturnType<typeof begin>>,reason:string,person:NonNullable<Resident['actor']>['person']}
export function connect(ctx:Context,ledger:Ledger){
  const clock=ctx.get<GameClock>('game-clock'),marks=ctx.get<Landmarks>('landmark-register')
  const people=ctx.get<Residents>('resident-model'),nav=ctx.get<Guide>('navigation')
  const inventory=ctx.get<Inventory>('inventory-and-ownership'),grips=ctx.get<Grips>('held-props-and-grips')
  const now=()=>clock.now().instant,shop=stockroom(inventory,()=>Math.floor(now()/minute)),pool=assets(ctx)
  ctx.onCleanup(grips.register(owner,1,[gripProfile('paper',.084),gripProfile('paper',.072,'short'),
    gripProfile('pod',.0992),gripProfile('lighter',.082)]))
  const active=new Map<string,Session>()
  const casts=ledger.casts??={}
  const drops=loose(ctx,shop,pool,casts,(id,c)=>{
    for(const s of active.values())if(s.actor===c.actor)emit(s,'landed',c.hot?'hot':'cold',[id])
  })
  const listeners=new Set<{filter?:string,listener:(m:Message)=>void}>()
  const pending=new Map<string,{request:Request,terms:string,result:Promise<Result>,finish:(r:Result)=>void}>()
  const changed=new Set<string>()
  const stops=new Map<string,()=>void>()
  let generation=ledger.sequence,next=0
  function profile(actor:string){
    const p=people.get(actor)
    if(!p)return
    const saved=ledger.residents[actor]
    const value=saved?.value??draw('habit',actor)
    const inferred=saved?.inferred??('fallback' in p&&Array.isArray(p.fallback)&&p.fallback.includes('age'))
    return Object.freeze({actor,value,habit:habit(value),age:p.age,inferred,alive:p.death===undefined})
  }
  function exits(place:Landmark,service:string,t:number){
    const entries=marks.approaches(place.id,service,t)
    if(!entries.length)return []
    const actual=place.parts.flatMap(part=>ctx.plan.layouts.find(l=>l.b.id===part.block)?.doors.map(d=>[d.x,d.z] as Point)??[])
    return actual.length?actual:entries.map(e=>e.point)
  }
  // Resident-model aliases room patrons by building, floor and seat. Check
  // the live record too. A city route passing a storefront is not a visit.
  function patron(actor:string,r:Resident){
    if(!actor.startsWith('["patron",')||r.action!=='browse')return
    const [block,level,index]=JSON.parse(JSON.parse(actor)[1]) as number[]
    const room=[...ctx.rooms.live.values()].flatMap(room=>room.layers??[room])
      .find(room=>room.l.b.id===block&&room.level===level)
    const slot=room?.patrons[index]
    if(!room||!slot||slot.type!==r.action||slot.pickup||slot.biryaniTill||distance(slot.p,[r.x,r.z])>.05)return
    const places=marks.bySource('way',block).filter(family)
    if(places.length===1)return {site:places[0].id,support:roomSupport(room)}
  }
  function bound(q:Request){
    const r=ctx.people.selected.find(r=>r.id===q.source)
    const p=r?.actor?.person
    if(!r||!p?.body||p.body.controlled||p.body.released||r.evacuating||r.seat||r.terrace!==undefined||
      ctx.people.encounters.active.has(q.source)||(ctx.people.flee.get(q.source)??0)>ctx.player.elapsed||
      people.resolve(q.namespace,q.source)!==q.actor||people.forBody(p)!==q.actor)return
    return r
  }
  function onDuty(place:Landmark,actor:string,t:number){
    return place.roles.some(role=>marks.staff(place.id,role,t)?.positions.some(p=>p.person===actor&&p.duty))
  }
  function access(q:Request,t:number){
    const site=marks.get(q.site)
    return !!site&&q.hostRevision===marks.coverage().revision&&q.entranceRevision===marks.persistence().revision&&
      !!marks.availability(q.site,q.service,t)?.open&&exits(site,q.service,t).some(p=>distance(p,q.exit)<.001)&&
      !onDuty(site,q.actor,t)
  }
  function emit(s:Session,marker:string,reason='',units:string[]=s.action?.units??[],remaining=0){
    const event=freeze({sequence:++ledger.sequence,actor:s.actor,token:s.row.receipt.token,generation:s.generation,
      marker,instant:now(),position:[s.guide.x,s.guide.z] as Point,level:0,reason,units:[...units],remaining})
    for(const {filter,listener} of listeners)if(!filter||filter===s.actor||filter===event.token){
      try{listener(event)}catch{ /* One observer cannot interrupt another. */ }
    }
  }
  function close(s:Session,reason:string){
    const token=s.row.receipt.token
    if(!active.delete(token))return
    stops.get(token)?.();stops.delete(token)
    s.controller.abort();s.batch.stop()
    // The navigation driver reads its record once more before retiring a
    // cancelled handle. Only delete a stationary slot we took over ourselves.
    if(s.standingSlot&&ctx.people.guidance.get(s.request.source)===s.guide)ctx.people.guidance.delete(s.request.source)
    s.row.receipt={...s.row.receipt,reason,busy:false}
    emit(s,'closed',reason)
    ctx.checkpoint()
  }
  const trip=(q:Request,start:Pose,goal:Pose):Trip=>({actor:owner+'/'+q.actor,trip:q.opportunity,
    start,goal,departure:nav.elapsed,profile:{mode:'walk',pace:1.2}})
  async function back(s:Session,reason:string){
    if(s.stage==='back'||s.stage==='routing')return
    s.reason=reason;s.stage='routing'
    s.action?.close()
    if(!s.action?.trail(0))s.batch.stop()
    const {request:q,guide:g,controller}=s
    if(s.handle.status!=='arrived')nav.cancel(s.handle)
    if(!bound(q)||ctx.people.guidance.get(q.source)!==g){close(s,reason);return}
    const h=s.handle=nav.plan(trip(q,{x:g.x,z:g.z,support:'ground'},s.original),controller.signal)
    const route=await h.result
    if(controller.signal.aborted)return
    if(!route||h.status!=='ready'||ctx.people.guidance.get(q.source)!==g){close(s,'missing route');return}
    s.guide=nav.guide(q.source,h,g.a);s.standingSlot=false;s.stage='back'
  }
  function cancel(token:string,reason='interrupted'){
    const s=active.get(token)
    if(!s)return false
    if(s.stage==='out'||s.stage==='back'||s.stage==='routing')close(s,reason)
    else void back(s,reason).catch(()=>close(s,'missing route'))
    return true
  }
  async function plan(q:Request,token:string,terms:string){
    const {actor,site,day,source,start,end,exit}=q,t=now(),old=ledger.windows[token]
    const receipt=(reason:string):Result=>({reason,token,deadline:end,busy:false})
    if(old)return terms===old.terms?old.receipt:receipt('stale')
    const row:RecordRow={actor,day,terms,started:null,receipt:receipt('unavailable')}
    ledger.windows[token]=row
    const reject=(reason:string)=>{row.receipt=receipt(reason);ctx.checkpoint();return row.receipt}
    const p=profile(actor),place=marks.get(site),r=bound(q)
    if(!p||!place||!r||!q.itinerary||!q.opportunity||q.signal?.aborted)return reject('unavailable')
    ledger.residents[actor]??={value:p.value,inferred:p.inferred,stock:emptyStock()}
    const starts=Object.values(ledger.windows).filter(w=>w.actor===actor&&w.started!==null)
    const key=[actor,day,q.opportunity].join('/'),entry=exit.join('/')
    const gates={...q,exit:entry,now:t,alive:p.alive,age:p.age,habit:p.value,attendance:draw('attendance',key+'/0'),
      starts:starts.filter(s=>s.day===day).length,previous:starts.at(-1)?.started??undefined,
      open:access(q,t),out:0,back:0}
    const reason=refusal(gates)
    if(reason)return reject(reason)
    if(ctx.people.guidance.has(source)||ctx.people.hold===source||r.route||r.action==='counter'||
      distance([r.x,r.z],exit)>3||Math.abs(ctx.physics.height(r.x,r.z)-r.y)>.35)return reject('busy')
    if(sensitive(place)&&!q.observed?.permitted)return reject('restricted')
    const kind=product(p.value,draw('product',key+'/0')),slots=kind==='pod'?1:2
    const signal=q.signal?AbortSignal.any([ctx.signal,q.signal]):ctx.signal
    const person=r.actor!.person
    const options=await survey(ctx,place,exit,q.observed,signal)
    const visit=patron(actor,r)
    const original={x:r.x,z:r.z,support:visit?.site===site?visit.support:'ground'}
    let failure='missing support'
    const loose=inventory.byProvider(owner).filter(v=>'anchor' in v.place).length
    // Let navigation compare paths within each designation and wind tier.
    // Its first equal-cost result wins, so keep east/south as the final tie.
    const tiers=new Map<string,typeof options>()
    for(const o of options){
      const key=Number(o.designated)+'/'+o.wind
      if(!tiers.has(key))tiers.set(key,[])
      tiers.get(key)!.push(o)
    }
    for(const tier of tiers.values()){
      const free=tier.filter(({point})=>{
        const busy=capacity([...active.values()],actor,entry,point,.3,slots,loose)
        if(busy)failure=busy
        return !busy
      }).sort((a,b)=>a.point[0]-b.point[0]||a.point[1]-b.point[1])
      const goals=free.map(({point})=>({x:point[0],z:point[1],support:'ground'}))
      while(goals.length){
        if(ctx.signal.aborted||q.signal?.aborted)return reject('interrupted')
        const out=await nav.quote({...trip(q,original,goals[0]),alternatives:goals.slice()},signal)
        if(!out||out.more){failure='missing route';break}
        const i=goals.findIndex(g=>g.x===out.goal.x&&g.z===out.goal.z)
        if(i<0){failure='missing route';break}
        const [goal]=goals.splice(i,1)
        const point:Point=[goal.x,goal.z]
        const outward=trip(q,original,goal)
        const home=await nav.quote(trip(q,goal,original),signal)
        if(!home||home.more){failure='missing route';continue}
        const gate=refusal({...gates,now:now(),out:out.seconds,back:home.seconds})
        if(gate){failure=gate;continue}
        const controller=new AbortController()
        const handle=nav.plan(outward,AbortSignal.any([controller.signal,ctx.signal]))
        const route=await handle.result
        const current=bound(q),departure=now()
        if(!route||route.more||handle.status!=='ready'||ctx.signal.aborted||q.signal?.aborted||!current||
          ctx.people.guidance.has(source)||current.actor?.person!==person||distance([current.x,current.z],[original.x,original.z])>.05||
          !access(q,departure)||!support(ctx,point,source)){controller.abort();return reject('stale')}
        // A conversation, shift or clock change can overtake the route request.
        if(ctx.people.hold===source||current.route||current.action==='counter'){controller.abort();return reject('busy')}
        const denied=refusal({...gates,now:departure,out:route.seconds,back:home.seconds})
        if(denied){controller.abort();return reject(denied)}
        const guide=nav.guide(source,handle,current.a)
        row.started=departure;row.receipt={token,point,deadline:end,busy:true,reason:'planned'}
        const s:Session={actor,exit:entry,point,radius:.3,slots,row,request:q,stage:'out',generation:++generation,
          original,handle,guide,controller,batch:new Batch(),reason:'',person}
        active.set(token,s)
        const stop=()=>cancel(token)
        q.signal?.addEventListener('abort',stop,{once:true})
        const unsubscribe=marks.subscribe(site,()=>changed.add(site))
        stops.set(token,()=>{q.signal?.removeEventListener('abort',stop);unsubscribe()})
        emit(s,'planned');emit(s,'departed');ctx.checkpoint()
        return row.receipt
      }
    }
    return reject(failure)
  }
  let draining=false
  async function drain(){
    if(draining)return
    draining=true
    while(pending.size){
      const [token,v]=[...pending].sort(([,a],[,b])=>a.request.start-b.request.start||
        a.request.site.localeCompare(b.request.site)||a.request.actor.localeCompare(b.request.actor))[0]
      try{v.finish(freeze(await plan(v.request,token,v.terms)))}
      catch{v.finish(freeze({token,reason:'unavailable',deadline:v.request.end,busy:false}))}
      pending.delete(token)
    }
    draining=false
  }
  function request(input:Request){
    const {signal,...values}=input
    const q={...structuredClone(values),signal}
    const token=JSON.stringify([q.actor,q.day,q.site,q.opportunity])
    const terms=JSON.stringify(values)
    const old=pending.get(token)
    if(old)return old.terms===terms?old.result:Promise.resolve({token,reason:'stale',deadline:q.end,busy:false})
    let finish!:(r:Result)=>void
    const result=new Promise<Result>(done=>{finish=done})
    pending.set(token,{request:q,terms,result,finish})
    queueMicrotask(drain)
    return result
  }
  function arrive(s:Session){
    const {request:q,actor,guide:g}=s
    const data=ledger.residents[actor],key=[actor,q.day,q.opportunity].join('/')
    const pod=product(data.value,draw('product',key+'/0'))==='pod'
    const p=profile(actor)
    if(!p?.alive||!p.age||p.age<19||distance([g.x,g.z],s.point)>.01)return cancel(s.row.receipt.token,'stale')
    g.moving=0
    s.stage='loading';emit(s,'arrived')
    shop.supply(actor,data.value,data.stock)
    ctx.checkpoint()
    void s.batch.start(signal=>begin(ctx,shop,pool,{actor,source:q.source,person:s.person,stock:data.stock,
      key,age:p.age!,pod,at:g,casts,city:marks.get(q.site)?.city,observed:q.observed,notify(e,units){
        emit(s,e.marker,'',units,e.remaining)
        if(['consumed','lit','stored','landed','released','extinguished'].includes(e.marker))ctx.checkpoint()
      }},signal)).then(action=>{
        if(s.stage==='loading'){s.action=action;s.stage='standing'}
      }).catch(()=>{if(s.stage==='loading')cancel(s.row.receipt.token,'unavailable')})
  }
  function advance(s:Session,frame:Frame){
    const {request:q,handle:h,guide:g}=s,token=s.row.receipt.token
    if((s.stage==='routing'||s.stage==='back')&&s.action&&!s.action.trail(frame.dt)){
      s.batch.stop();s.action=undefined
    }
    if(s.stage==='routing')return
    // Navigation retires its completed handle on the update after arrival.
    // Retain that same standing record only while nobody else owns the slot.
    if((s.stage==='loading'||s.stage==='standing')&&!s.standingSlot&&h.status==='arrived'&&!ctx.people.guidance.has(q.source)){
      ctx.people.guidance.set(q.source,g);s.standingSlot=true
    }
    if(!bound(q)||ctx.people.guidance.get(q.source)!==g||s.person!==bound(q)?.actor?.person||
      ctx.people.hold===q.source||people.get(q.actor)?.death!==undefined){close(s,'interrupted');return}
    if(s.stage==='back'){
      if(h.status==='arrived'){emit(s,'returned');close(s,s.reason)}
      else if(h.abort.signal.aborted)close(s,'missing route')
      return
    }
    if(now()>=q.end-2*minute){cancel(token,'deadline');return}
    if(changed.has(q.site)&&!access(q,now())){cancel(token,'closed entrance');return}
    if(s.stage==='out'){
      if(h.status==='arrived'){
        if(!access(q,now())||!support(ctx,s.point,q.source))close(s,'blocked')
        else arrive(s)
      }else if(h.abort.signal.aborted)close(s,'missing route')
      return
    }
    if(!support(ctx,s.point,q.source)||!s.person.group.visible){cancel(token,'blocked');return}
    if(s.stage==='loading'){s.batch.advance(s.batch.time+frame.dt);return}
    const result=s.action?.update(frame)
    if(result)cancel(token,result)
  }
  // An answer is asked for again until its day ends, or its pause does if that runs past midnight.
  // A break somebody took also counts towards the next one's 90 minutes and the day's three. An
  // overnight shift keeps the day it opened on, so those stay for two days.
  let swept=''
  function sweep(date:string,t:number){
    if(date===swept)return
    swept=date
    const old=Object.entries(ledger.windows).filter(([,w])=>w.day<date&&!w.receipt.busy&&w.receipt.deadline<=t&&
      (w.started===null||w.started<=t-2*1440*minute))
    for(const [token] of old)delete ledger.windows[token]
    if(old.length)ctx.checkpoint()
  }
  function observe(t:number){
    const {date}=clock.at(t)
    sweep(date,t)
    for(const r of ctx.people.selected){
      if(r.route||r.seat||r.evacuating||r.terrace!==undefined||!r.actor||ctx.people.guidance.has(r.id)||
        !['idle','stand','talk','browse'].includes(r.action))continue
      if([...ctx.people.seats?.at(r.x,r.z)??[]].some(seat=>seat.id===r.id))continue
      const actor=people.forBody(r.actor.person)
      if(!actor||people.resolve('city',r.id)!==actor)continue
      const p=people.get(actor),current=people.current(actor)
      if(!p||!current?.present||current.absent||p.death!==undefined||!p.age||p.age<19)continue
      if(current.activity?.decision==='home'&&ledger.residents[actor]?.stock.issued&&ledger.residents[actor].stock.home!==date){
        const data=ledger.residents[actor];shop.supply(actor,data.value,data.stock,date);ctx.checkpoint()
      }
      const binding=patron(actor,r)
      const site=binding?.site??current.destination
      if(typeof site!=='string')continue
      const place=marks.get(site)
      if(!place||!family(place)||sensitive(place)||current.activity?.decision==='work')continue
      const assigned=p.workplace===site||p.assignments.some(a=>a.place===site)
      const visit=!!binding||current.activity?.place===site
      if(!assigned&&!visit)continue
      const service=place.services[0],exit=exits(place,service,t).find(e=>distance(e,[r.x,r.z])<=3)
      if(!exit||onDuty(place,actor,t))continue
      const shift=p.shift,activity=current.activity
      let start=t,opportunity='idle'
      if(assigned&&shift&&shift[1]<=1440){
        const openings=opportunities(clock.boundary(date,shift[0]),shift[1]===1440?clock.boundary(iso(clock.at(t).dayKey+1),0):clock.boundary(date,shift[1]))
        const slot=openings.find(a=>a<=t&&t<a+8*minute)
        if(!slot)continue
        start=slot;opportunity='shift/'+slot
      }else if(!assigned&&!binding&&activity?.end){
        const slot=opportunities(activity.start*minute,activity.end*minute,true)[0]
        if(!slot||t<slot||t>=slot+8*minute)continue
        start=slot;opportunity='visit/'+slot
      }
      if(ledger.windows[JSON.stringify([actor,date,site,opportunity])])continue
      void request({actor,source:r.id,namespace:'city',role:assigned?'staff':'patron',itinerary:'idle/'+site,
        site,service,exit,start,end:start+10*minute,day:date,opportunity,confirmed:true,released:true,
        hostRevision:marks.coverage().revision,entranceRevision:marks.persistence().revision})
    }
  }
  function audit(revision:string){
    if(revision!==marks.coverage().revision)throw Error('stale catalogue')
    const assignments=new Map<string,Set<string>>(),t=Math.floor(now()/minute)
    for(const actor of people.walletOwners()){
      const p=people.get(actor)
      if(!p||p.death!==undefined)continue
      const active=p.assignments.filter(a=>a.start<=t&&(a.end===null||a.end>t))
      for(const site of [p.workplace,...active.map(a=>a.place)]){
        if(typeof site!=='string')continue
        if(!assignments.has(site))assignments.set(site,new Set())
        assignments.get(site)!.add(actor)
      }
    }
    return originIds.map(id=>marks.get(id)).filter((r):r is Landmark=>!!r&&!!family(r)).map(r=>{
      const workers=assignments.get(r.id)?.size??0
      const windows=Object.values(ledger.windows).filter(w=>JSON.parse(w.receipt.token)[2]===r.id)
      const reached=windows.some(w=>w.started!==null),observed=workers>0||windows.length>0
      const status=auditStatus(!sensitive(r)||reached,family(r)!=='office'||observed,
        reached||r.parts.some(p=>p.block!==null&&p.entrances.length),observed,reached)
      return {id:r.id,city:r.city,family:family(r),workers,services:r.services,source:r.url,inferred:r.inferred,hours:r.hours,
        exits:r.parts.flatMap(p=>p.entrances),...status}
    })
  }
  for(const w of Object.values(ledger.windows))if(w.receipt.busy){
    w.receipt={...w.receipt,busy:false,reason:'interrupted'}
    const data=ledger.residents[w.actor]
    if(!data)continue
    for(const u of inventory.held(w.actor))if(u.grip&&JSON.parse(u.id)[0]===owner){
      const box=shop.select(w.actor,'case')
      shop.stow(w.actor,u.id,u.def.kind==='paper'&&box?{parent:box.id,slot:'sticks'}:
        {actor:w.actor,slot:u.def.kind==='pod'?'pocket1':'pocket2'})
    }
    if(data.stock.lit){shop.spend(w.actor,data.stock.lit,data.stock.length);data.stock.lit=null}
  }
  ctx.onCleanup(()=>{for(const s of active.values())close(s,'interrupted');listeners.clear()})
  const service={profile,request,cancel,audit,
    candidates(site:string,t:number){
      const r=marks.get(site)
      return r?r.services.flatMap(service=>exits(r,service,t).map(exit=>({site,service,exit}))):[]
    },
    read:(token:string)=>ledger.windows[token]&&freeze({...ledger.windows[token].receipt}),
    subscribe(filter:string|undefined,listener:(m:Message)=>void){
      const subscription={filter,listener}
      listeners.add(subscription)
      return ()=>{listeners.delete(subscription)}
    }}
  return {service,update(frame:Frame){
    for(const s of active.values())try{advance(s,frame)}catch{close(s,'interrupted')}
    changed.clear()
    if(frame.elapsed>=next){
      next=frame.elapsed+1
      const t=now()
      for(const s of active.values()){
        if(s.stage!=='back'&&s.stage!=='routing'&&!access(s.request,t))cancel(s.row.receipt.token,'closed entrance')
      }
      observe(t)
    }
    drops(frame.dt);pool.draw()
  }}
}
export type Breaks=ReturnType<typeof connect>['service']
