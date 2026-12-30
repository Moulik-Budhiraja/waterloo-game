import type {Guidance} from '../../crowd.ts'
import type {Pt} from '../../geo.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Timetable} from '../uw-course-timetable/index.ts'
import {seed} from '../resident-model/index.ts'
import {layout,Track} from './formation.ts'
import {allocate,teaching,type Departure} from './demand.ts'
import {students} from './patterns.ts'
import type {WalkGroups,Manifest} from './index.ts'

type Trip={key:string,manifest:Manifest,expiry:number,track?:Track}
const ground=([x,z]:Pt)=>({x,z,support:'ground'})
const near=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
const tourStops:Pt[]=[[43.54,108.07],[-12.02,54.41],[-269.08,-139.74],[-613.95,-208.03]]
type Leg={a:Pt,b:Pt,width:number,door:string}
type Binding={g:Guidance,release:()=>void}

// A staged pose is only a request for a free Crowd slot. The resident source
// owns the actual binding. Nothing moves until every pose has a live owner.
export function trips(service:WalkGroups,clock:GameClock,table:Timetable){
  const {ctx,people,nav}=service,crowd=ctx.people
  const pending=new Map<string,Trip>(),bindings=new Map<string,Binding>()
  let last=-1,loading=false,stopped=false,revision=0
  const unsubscribe=table.subscribe({kinds:['dismiss','changed','clear','cancelled']},()=>{
    last=-1;revision++
    for(const key of pending.keys())if(key.startsWith('dismiss/'))cancel(key)
  })
  function drop(id:string){
    const b=bindings.get(id)
    if(!b)return
    const n=service.aliases.get(id)!
    if(crowd.guidance.get(n)===b.g)crowd.guidance.delete(n)
    b.release();bindings.delete(id)
  }
  function cancel(key:string){
    const t=pending.get(key)
    if(t)for(const w of t.manifest.members)drop(w.id)
    pending.delete(key)
  }
  function slot(id:string){
    let n=service.aliases.get(id)
    if(n===undefined){
      n=82000000+seed(id)%1000000
      while(people.resolve('city',n)||crowd.guidance.has(n)||[...service.aliases.values()].includes(n))n++
      service.aliases.set(id,n)
    }
    const alias=people.resolve('city',n)
    if(alias&&alias!==id)return
    if(!alias)people.alias(n,id)
    return n
  }
  function bind(id:string,g:Guidance){
    const city=slot(id)
    if(city===undefined||service.owners.has(id)||crowd.guidance.has(city)||people.current(id)?.present)return false
    const selected=()=>crowd.selected.find(r=>r.id===city)
    const release=service.register(id,{body:()=>selected()?.actor?.person,pace:()=>1.33,
      free:()=>!selected()?.evacuating&&!selected()?.seat&&!crowd.encounters.active.has(city)&&
        !people.current(id)?.absent&&(crowd.flee.get(city)??0)<=ctx.player.elapsed,
      release:()=>drop(id),staging:g})
    bindings.set(id,{g,release});crowd.guidance.set(city,g)
    return true
  }
  function stage(trip:Trip){
    const {manifest:m,key,track}=trip
    const saved=service.dormant.get(key)
    const {start:a,goal:b}=m,length=near(a,b)
    if(!length||near(a,ctx.player)>75&&!saved)return
    const fx=(b.x-a.x)/length,fz=(b.z-a.z)/length
    for(const [i,w] of m.members.entries()){
      if(bindings.has(w.id))continue
      const cursor=saved?.cursors[i],point=cursor??track?.point(w.s,w.r)??{x:a.x+w.s*fx-w.r*fz,z:a.z+w.s*fz+w.r*fx}
      const {x,z}=point,forward=track?.at(w.s)??{fx,fz}
      if(near({x,z},ctx.player)>75||near({x,z},ctx.player)<.69||!nav.clear([x,z],[x,z],w.profile)||
        crowd.selected.some(o=>o.id!==w.city&&near(o,{x,z})<.6)||
        !bind(w.id,{x,z,y:cursor?.y??ctx.plan.floor(x,z),a:cursor?.a??Math.atan2(-forward.fx,-forward.fz),phase:w.phase??i,moving:0})){
        service.note(key,m.evidence,'occupied or inaccessible assembly')
        cancel(key);return
      }
    }
    if(!m.members.every(w=>{
      const owner=service.owners.get(w.id),body=owner?.body()
      return owner?.free()&&body&&people.forBody(body)===w.id
    }))return
    pending.delete(key)
    try{
      const ready=saved?service.resume(key):service.request(key,1,m).ready
      void ready.then(ok=>{
        if(!ok)for(const w of m.members)drop(w.id)
        if(!stopped&&!saved){
          service.note(key,m.evidence,ok?'departed':'no common route or binding')
          service.departures.add(key)
          if(ok)for(const w of m.members)service.departures.add(m.departure+'/'+w.id)
          service.checkpoint()
        }
      })
    }catch(error){
      service.note(key,m.evidence,String(error))
      for(const w of m.members)drop(w.id)
    }
  }
  function exits(){
    const legs:Leg[]=[]
    for(const {b,doors} of ctx.plan.layouts){
      if(!b.ref)continue
      for(const door of doors){
        if(!door.official||near(ctx.player,door)>75)continue
        const options:Leg[]=[]
        for(const line of ctx.plan.roads.at(door.x,door.z)??[]){
          if(line.type!=='foot'||line.cross||line.sky)continue
          for(let j=1;j<line.p.length;j++)for(const [a,b] of [[line.p[j-1],line.p[j]],[line.p[j],line.p[j-1]]]){
            if(near(ground(a),door)>9||near(ground(a),ground(b))<10)continue
            options.push({a,b,width:line.w,door:String(door.x)+','+door.z})
          }
        }
        options.sort((a,b)=>near(ground(a.a),door)-near(ground(b.a),door))
        const leg=options.find(({a,b})=>nav.clear(a,b,{mode:'walk'},false))
        if(leg)legs.push(leg)
      }
    }
    return legs.sort((a,b)=>a.door.localeCompare(b.door))
  }
  function issue(key:string,ids:string[],leg:Leg,end:number,expiry:number,tour=false){
    if(service.departures.has(key)||pending.has(key))return
    const slots=tour?[0,1.2,2.2].map(back=>({back,r:0})):layout(ids.map(()=>.3),leg.width)
    if(!slots.length){service.note(key,leg.door,'no accessible formation');return}
    const front=Math.max(...slots.map(s=>s.back))+.4
    const members:Manifest['members']=[]
    for(const [i,id] of ids.entries()){
      const city=slot(id)
      if(city===undefined){service.note(key,leg.door,'alias unavailable');return}
      members.push({id,city,s:front-slots[i].back,r:slots[i].r,available:true,walk:true,talk:true,phase:i,
        profile:{mode:'walk',radius:.3,height:1.74,pace:1.33}})
    }
    const confirmed=table.status().ready
    pending.set(key,{key,expiry,manifest:{members,leader:ids[0],departure:end,
      evidence:tour?'inferred weekday visitor booking':(confirmed?'timetable':'inferred')+' exit '+leg.door,
      topic:tour?'tour':confirmed?'class':'friends',booking:tour?key:undefined,
      start:ground(leg.a),goal:ground(leg.b)}})
  }
  async function discover(){
    const current=revision,day=clock.now(),now=day.instant,end=teaching(day,table)
    const isTour=!day.closed&&day.phase==='classes'&&day.dayOfWeek>0&&day.dayOfWeek<6&&
      [660,720,870].includes(day.minuteOfDay)&&near(ctx.player,ground(tourStops[0]))<75
    if(end===undefined&&!isTour)return
    const legs=end===undefined?[]:exits()
    if(!legs.length&&!isTour)return
    const occurrence=isTour?now-day.second*1000-day.millisecond:end!
    const available:string[]=[]
    const start=seed(String(occurrence))%students.length
    for(let i=0;i<students.length&&available.length<(isTour?1:40);i++){
      const id=students[(i+start)%students.length]
      if(service.departures.has(occurrence+'/'+id)||bindings.has(id)||service.owners.has(id))continue
      const row=await people.loadIdentity(id)
      if(stopped||revision!==current||clock.now().instant<occurrence||clock.now().instant>=occurrence+(isTour?60000:600000))return
      const state=people.current(id)
      if(!row||row.death!==undefined||state?.activity||state?.present||state?.absent||service.forMember(id))continue
      if(table.status().ready){
        const plan=table.itinerary(id,occurrence-1,occurrence+600000)
        if(!Array.isArray(plan)||plan.some(p=>!p.cancelled&&p.start<=now&&p.end>now)||
          !isTour&&!plan.some(p=>p.end===end&&!p.cancelled&&p.site==='Waterloo'&&!p.obstacle))continue
      }
      available.push(id)
    }
    if(isTour){
      const key='tour/'+occurrence
      if(!available.length||service.departures.has(key)||service.hasBookings())return
      const ids=[available[0],...['a','b'].map(v=>people.role('visitor',key+'/'+v,undefined,'visitor'))]
      const route=await nav.quote({actor:ids[0],trip:key,start:ground(tourStops[0]),goal:ground(tourStops[1]),
        departure:occurrence,profile:{mode:'walk'}},ctx.signal)
      if(stopped||service.hasBookings()||current!==revision||clock.now().instant>=occurrence+60000)return
      if(!route){service.note(key,'inferred weekday visitor booking','no route');return}
      // Walk the confirmed outdoor approach to Dana Porter. Leave a
      // controlled continuation to its own gate owner at the last safe join.
      const gate=route.sections.findIndex(e=>!!e.gate)
      const sections=gate<0?route.sections:route.sections.slice(0,gate)
      if(!sections.length)return
      const track=new Track({...route,sections})
      if(track.end<6)return
      issue(key,ids,{a:sections[0].a,b:sections.at(-1)!.b,width:sections[0].width,door:'TC'},occurrence,occurrence+60000,true)
      const request=pending.get(key)
      if(request)request.track=track
      return
    }
    if(!available.length)service.note(String(occurrence),'UW teaching window','no available walkers')
    const rows:Departure[]=available.map(id=>({id,site:'Waterloo',leg:'campus exit',metres:10,willing:true,free:true}))
    const result=allocate(rows,true,String(occurrence),service.world,people)
    for(const [i,ids] of result.groups.entries()){
      if(i>=legs.length)break
      const key='dismiss/'+occurrence+'/'+legs[i].door
      if(service.departures.has(key)||pending.has(key))continue
      issue(key,ids,legs[i],occurrence,occurrence+600000)
    }
  }
  return {
    update(dt:number){
      if(!dt||!nav.ready||stopped)return
      const now=clock.now().instant
      for(const id of bindings.keys())if(!service.forMember(id)&&![...pending.values()].some(t=>t.manifest.members.some(w=>w.id===id)))drop(id)
      for(const p of service.active.values()){
        if(p.pinned||p.state==='proposed'||!p.members.some(w=>bindings.has(w.id)))continue
        if(p.members.some(w=>!w.owner.body())&&service.stream(p.id))for(const w of p.members)drop(w.id)
      }
      for(const [id,row] of service.dormant){
        if(service.active.has(id)||pending.has(id)||row.cursors.some(c=>near(c,ctx.player)>70))continue
        if(row.manifest.members.every(w=>service.owners.has(w.id)&&!bindings.has(w.id))){void service.resume(id);continue}
        if(row.manifest.members.every(w=>service.aliases.get(w.id)===w.city)&&service.matches(row))
          pending.set(id,{key:id,manifest:row.manifest,expiry:Infinity})
      }
      for(const [key,trip] of pending){
        if(now>=trip.expiry||!service.dormant.has(key)&&trip.manifest.booking&&service.hasBookings())cancel(key)
        else stage(trip)
      }
      if(!loading&&Math.floor(now/60000)!==last){
        last=Math.floor(now/60000);loading=true
        void discover().catch(e=>{if(!stopped)console.warn('Walk departure unavailable',e)}).finally(()=>{loading=false})
      }
    },
    stop(){stopped=true;unsubscribe();for(const id of bindings.keys())drop(id);pending.clear()}
  }
}
