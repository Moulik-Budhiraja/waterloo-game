import {distSq} from '../../geo.ts'
import {pitch} from '../group-walking-and-formations/formation.ts'
import type {Guidance} from '../../crowd.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Handle,Itinerary,Navigation,Request} from '../navigation/index.ts'
import {arrived,type Journey,type Position,type Terms,type Visit} from './plans.ts'

// The nearest path can be an ordinary sidewalk only a few centimetres
// beyond a crossing. Check the approach the walker will actually use.
function clearArrival(route:Itinerary,req:Request){
  const at=route.sections?.at(-1)?.b
  return !at||route.sections.every(e=>!e.gate||e.kind==='door'||e.kind==='lift'||
    distSq(...at,e.a,e.b)>(req.profile.radius??.3)**2)
}

// Navigation owns collision, reroutes and body motion. Never guide the player,
// commandeer an existing route, or infer an arrival from elapsed travel time.
export function travel(ctx:Context,r:Residents,locate:(actor:string,s:Terms,t:number,standing?:Guidance)=>Position|undefined){
  const nav=ctx.get<Navigation&{
    guide:(id:number,h:Handle,heading:number,stay:boolean)=>Guidance
    rejoin:(id:number,g:Guidance,request:Request,direct:boolean,signal:AbortSignal)=>void
  }>('navigation')
  type Estimate={request:Request,duration?:number,pending:boolean,retryAt:number,failed?:boolean}
  type Attempt={handle:Handle,state:'planning'|'guided',id:number,home:Visit['home'],guide?:Guidance}
  const quotes=new Map<string,Estimate>(),active=new Map<string,Attempt>()
  const visits=new Map<string,{guide:Guidance,visit:Visit}>()
  const {guidance:poses}=ctx.people
  const key=(a:string,s:Terms)=>JSON.stringify([a,s.reference,s.point,s.start])
  const body=(a:string)=>ctx.people.selected.find(b=>r.resolve('city',b.id)===a)
  function busy(id:number){
    const flee=ctx.people.flee?.get(id)
    return ctx.people.encounters?.active.has(id)||ctx.people.encounters?.unavailable?.(id)||flee!==undefined&&flee>nav.elapsed
  }
  function position(actor:string,s:Terms,t:number){
    // A restored guide may be bound before the crowd's first selection pass.
    // Still let the venue check connectivity and prefer a live body.
    const stay=visits.size?visits.get(key(actor,s)):undefined
    if(stay){
      const {visit:{id},guide}=stay
      if(poses.get(id)===guide&&r.resolve('city',id)===actor&&!busy(id))return locate(actor,s,t,guide)
    }
    return locate(actor,s,t)
  }
  function available(actor:string){
    const b=body(actor)
    if(!b||b.route||b.seat||poses.has(b.id)||ctx.rooms.active||busy(b.id))return
    return b
  }
  function* standingPoints(id:number,center:Visit['home']&{support:string},preferred?:Request['goal']){
    if(!ctx.player||!ctx.physics||preferred&&preferred.x===center.x&&preferred.z===center.z){
      yield center
      return
    }
    const step=pitch(.3,.3),profile={mode:'walk'} as const
    // Account for simultaneous departures, including trips from other plans
    // whose guides have not yet been installed.
    const taken=[ctx.player,...ctx.people.selected.filter(b=>b.id!==id),...poses.values(),
      ...Array.from(active.values(),a=>a.handle.request.goal)]
    const onNetwork=!('reason' in nav.project(center,profile))
    const offsets=[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,1],[-1,1],[1,-1]]
    const spots=[step,2*step].flatMap(r=>offsets.map(([dx,dz])=>({x:center.x+r*dx,z:center.z+r*dz})))
    if(preferred)spots.unshift(preferred)
    for(const {x,z} of spots){
      const y=ctx.physics.plan.floor(x,z)
      if(Math.abs(y-center.y)>1||taken.some(p=>Math.abs((p.y??y)-y)<=1&&Math.hypot(p.x-x,p.z-z)<step))continue
      if(!nav.clear([center.x,center.z],[x,z],profile))continue
      if(ctx.city&&!ctx.city.life.visible({x,y,z},ctx.physics,center.x,center.y,center.z))continue
      const goal={x,y,z,support:'ground'}
      if(onNetwork){
        const projection=nav.project(goal,profile)
        if('reason' in projection||projection.edge.gate)continue
      }
      yield goal
    }
    yield center
  }
  function request(actor:string,s:Terms,preferred?:Request['goal']){
    const b=available(actor),p=s.point
    if(!b||'offsite' in p||p.key!=='outside')return
    const goal={x:p.x,y:p.y,z:p.z,support:'ground'}
    const req:Request={actor,trip:key(actor,s),start:{x:b.x,y:b.y,z:b.z,support:'ground'},goal,
      departure:nav.elapsed,profile:{mode:'walk'}}
    return {b,req,spots:standingPoints(b.id,goal,preferred)}
  }
  function prepare(actor:string,s:Terms,t:number,refresh=false){
    if(actor==='player'||s.kind!=='social'||t>=s.cutoff||ctx.signal.aborted)return
    const k=key(actor,s),prior=quotes.get(k)
    if(active.has(k)||visits.has(k)||prior?.pending||prior&&(refresh?t<prior.retryAt:!prior.failed))return
    if(arrived(s.point,position(actor,s,t)))return
    const journey=request(actor,s)
    if(!journey)return
    const {req,spots}=journey
    // Replanning can run every frame. Retry at most once per five game seconds.
    const entry:Estimate={request:req,pending:true,retryAt:t+5000}
    quotes.set(req.trip,entry)
    // Only reserve a point once navigation can actually reach it. Try
    // the original meeting point last if there is no separate safe spot.
    void estimate()
    async function estimate(){
      try{
        for(const goal of spots){
          entry.request.goal=goal
          const plan=await nav.quote(entry.request,ctx.signal)
          if(ctx.signal.aborted||quotes.get(k)!==entry)return
          if(!plan||plan.unknownWait||plan.more||!clearArrival(plan,entry.request))continue
          entry.duration=Math.ceil(plan.seconds*1000)
          break
        }
      }catch{entry.failed=true}
      finally{entry.pending=false}
    }
  }
  function quote(actor:string,s:Terms,t:number):Journey|undefined{
    const journey=r.fact(actor,'daily-routine-planner','journey/'+s.point.key) as
      {route:string,departure:number,arrival:number,destination:string}|undefined
    if(journey?.destination===s.point.key&&journey.departure>=t&&journey.arrival>=journey.departure)
      return {route:journey.route,duration:journey.arrival-journey.departure,freeAt:journey.departure}
    const entry=quotes.get(key(actor,s)),b=available(actor)
    if(!b||entry?.duration===undefined)return
    const start=entry.request.start
    if(Math.hypot(b.x-start.x,b.z-start.z)>1)return
    return {route:'navigation',duration:entry.duration}
  }
  function retry(k:string,t:number){
    const entry=quotes.get(k)
    if(entry){delete entry.duration;entry.retryAt=t+5000}
  }
  function guidance(actor:string,s:Terms,t:number){
    const k=key(actor,s),attempt=active.get(k)
    if(!attempt)return visits.get(k)?.visit
    if(!attempt.handle.abort.signal.aborted)return attempt.state
    active.delete(k)
    const {handle:h,id,guide}=attempt
    if(h.status!=='arrived'){retry(k,t);return}
    if(!guide||poses.get(id)!==guide)return
    const {x,y,z,a}=guide
    // Only retrace a single unobstructed segment. A detour or crossing
    // must be planned in the return direction with the current gate rules.
    const edge=h.route?.sections[0]
    const direct=!!edge&&h.route!.sections.length===1&&h.revision===1&&
      !edge.gate&&!edge.oneWay&&!edge.room&&edge.support==='ground'
    const visit={id,x,y,z,a,home:attempt.home,direct}
    visits.set(k,{guide,visit})
    return visit
  }
  function resume(actor:string,s:Terms,visit:Visit){
    const {id,x,y,z,a}=visit,b=body(actor)
    if(ctx.signal.aborted||r.resolve('city',id)!==actor||poses.has(id)||busy(id)||b&&(b.id!==id||b.seat||b.route))return
    const guide={x,y,z,a,phase:0,moving:0}
    visits.set(key(actor,s),{guide,visit})
    poses.set(id,guide)
    // Attendance is checked during installation, before the next crowd tick.
    if(b)Object.assign(b,{x,y,z,a})
  }
  function depart(id:number,trip:{actor:string,route:string,departure:number},s:Terms){
    const a=trip.actor,k=key(a,s)
    if(a==='player'||trip.route!=='navigation'||active.has(k))return
    const journey=request(a,s,quotes.get(k)?.request.goal)
    if(!journey)return
    const {b,req,spots}=journey
    req.goal=spots.next().value??req.goal
    const h=nav.plan(req,ctx.signal),attempt:Attempt={handle:h,state:'planning',id:b.id,home:{x:b.x,y:b.y,z:b.z}}
    active.set(req.trip,attempt)
    const cancel=()=>{
      if(active.get(req.trip)!==attempt)return
      active.delete(req.trip)
      if(!h.abort.signal.aborted)nav.cancel(h)
    }
    const failed=()=>{
      if(active.get(req.trip)!==attempt)return
      // A failed plan invalidates its estimate. Keep the refresh cooldown.
      retry(req.trip,trip.departure)
      cancel()
    }
    void h.result.then(route=>{
      if(active.get(req.trip)!==attempt)return
      if(!route||h.status!=='ready'||!route.sections.length||!clearArrival(route,req))return failed()
      if(ctx.signal.aborted||h.abort.signal.aborted)return cancel()
      const current=available(a)
      if(current?.id!==b.id||Math.hypot(current.x-h.pose.x,current.z-h.pose.z)>1)return cancel()
      attempt.guide=nav.guide(b.id,h,current.a,true)
      attempt.state='guided'
    },failed)
  }
  function stop(attempt:Attempt){
    const {id,handle,guide}=attempt
    if(!handle.abort.signal.aborted)nav.cancel(handle)
    if(handle.status==='arrived'&&guide&&poses.get(id)===guide)poses.delete(id)
  }
  function transfer(actor:string,from:Terms,to:Terms){
    const prior=key(actor,from),next=key(actor,to),stay=visits.get(prior)
    if(!stay||ctx.signal.aborted||active.has(next)||visits.has(next))return false
    const {id}=stay.visit
    if(poses.get(id)!==stay.guide||r.resolve('city',id)!==actor||busy(id))return false
    visits.delete(prior);quotes.delete(prior);quotes.delete(next)
    visits.set(next,stay)
    return true
  }
  function release(actor:string,s:Terms){
    const k=key(actor,s),attempt=active.get(k),stay=visits.get(k)
    if(attempt)stop(attempt)
    active.delete(k);quotes.delete(k);visits.delete(k)
    if(!stay)return
    const {guide:g,visit:{id,home,direct}}=stay
    if(poses.get(id)!==g)return
    if(ctx.signal.aborted||!r.get(actor)||r.current(actor)?.absent||r.resolve('city',id)!==actor||busy(id)){poses.delete(id);return}
    nav.rejoin(id,g,{actor,trip:k+'/return',start:{x:g.x,y:g.y,z:g.z,support:'ground'},
      goal:{...home,support:'ground'},departure:nav.elapsed,profile:{mode:'walk'}},direct,ctx.signal)
  }
  ctx.onCleanup(()=>{
    for(const attempt of active.values())stop(attempt)
    for(const {visit:{id},guide} of visits.values())if(poses.get(id)===guide)poses.delete(id)
    active.clear();quotes.clear();visits.clear()
  })
  return {prepare,quote,position,depart,guidance,resume,transfer,release}
}
