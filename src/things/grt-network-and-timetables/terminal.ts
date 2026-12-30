import {local} from '../../geo.ts'
import {route13 as coach,layovers,accessDecks} from '../../terminal-plan.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import type {Context} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Navigation} from '../navigation/index.ts'
import type {GRT} from './index.ts'
import {advance,forecast,stage,queue,withdraw,type Block,type Rider} from './block.ts'

type Call=Block['calls'][number]
const owner='grt-network-and-timetables'
// The coach's world position moves with the pullout; the boarding bay does not.
const bay={x:coach.x,y:coach.y,z:coach.z,angle:coach.angle}
// Last verified straight before the occupied 201. Include rack and mirrors.
const pulloutEnd=coach.u-layovers.find(t=>t.stop===1260)!.u-coach.w*2-2
const atEnd=(b:Block)=>b.phase==='departed'&&!b.speed&&b.distance===pulloutEnd
type Person={x:number,y:number,z:number,half?:number}
function atBay(p:Person){
  if(Math.abs(p.y-bay.y)>3.5)return false
  const [u,v]=local(0,0,-bay.angle,p.x-bay.x,p.z-bay.z),radius=p.half??.42
  return Math.abs(v)<1.75+radius&&u> -coach.w-radius&&u<coach.w+1.5+radius
}
export function clearance(distance:number,people:Person[]){
  let end=pulloutEnd
  for(const p of people){
    if(Math.abs(p.y-coach.y)>3.5)continue
    const [u,v]=local(0,0,-coach.angle,p.x-coach.x,p.z-coach.z)
    const radius=p.half??.42
    if(Math.abs(v)<1.75+radius&&u>coach.w-radius)
      end=Math.min(end,distance+u-coach.w-radius-1.5)
  }
  return Math.max(distance,end)
}
export function terminal(ctx:Context,clock:GameClock,get:()=>GRT|undefined,manual:boolean){
  const host=hosts.get(ctx.city),shift=host?.transit.shift
  const nav=ctx.get<Navigation>('navigation')
  const saved=(ctx.saved as {block?:Block})?.block
  let active:Block|undefined,day='',rows:{time:number,id:number}[]=[],starts:Call[]=[],gaps:Call[]=[]
  let closed=false
  const enabled=!!shift&&!host?.run&&!manual&&!new URLSearchParams(location.search).has('ion')
  function display(b:Block|undefined){
    active=b
    if(!shift)return
    if(!b){
      // A live stand with no departures must not fall back to the exercise timetable.
      shift.network={id:0,rows:[],distance:0,open:false,admit:false}
      return
    }
    const c=b.calls[b.index],id=Number(c.trip)
    const open=b.phase==='opened'
    // Give the rider an exit at the last modelled curb, never at a temporary obstruction.
    const alighting=atEnd(b)&&shift.aboard===id
    shift.network={id,rows,distance:b.distance,departed:b.phase==='departed',open:open||b.phase==='opening'||alighting,
      admit:open&&b.admitting&&!b.blocked&&!coach.closed&&!b.active}
    shift.capacity=b.capacity
    shift.passengers.set(id,new Set(b.aboard))
  }
  function prepare(at:number,openingOnly=false){
    const service=get()
    if(!service)return
    const date=clock.at(at).date
    if(day!==date){
      const zero=clock.serviceInstant(date,0)
      starts=service.departures('1262',zero,zero+86400000-1).filter(c=>c.route==='13'&&c.date===date)
      rows=starts.map(c=>({id:Number(c.trip),time:(c.departure-zero)/1000}))
      gaps=service.arrivals('1264',zero,zero+86400000-1).filter(c=>c.date===date)
      day=date
    }
    const c=starts.find(c=>c.departure>=at)
    if(!c)return
    if(openingOnly){
      // Match the scheduled opening and admission cutoff in block.advance.
      if(at<c.departure-45000||at>=c.departure-1000)return
      if(!shift||atBay(ctx.player)||shift.people.some(atBay)||ctx.people?.selected.some(atBay))return
    }
    const prev=[...gaps].reverse().find(a=>a.block&&a.block===c.block&&a.arrival<=at)
    const b=stage(service.trip(c.trip,date),coach.code,at,prev,0,shift?.capacity)
    advance(b,at)
    return b
  }
  let removeSchedule:(()=>void)|undefined
  const fleet=ctx.get<{setDestination(t:typeof coach,a:import('../grt-bus-fleet/index.ts').Assignment):boolean}>('grt-bus-fleet')
  let signRevision=1,shown=''
  function publish(){
    if(!enabled||closed||!active)return
    const c=active.calls[active.index]
    if(shown!==c.call&&fleet.setDestination(coach,{revision:++signRevision,run:c.run,route:c.route,
      head:c.headsign,next:active.calls[active.index+1]?.stop}))shown=c.call
  }
  function start(){
    if(!enabled||closed||!get())return
    day=''
    const at=clock.now().instant,fresh=prepare(at)
    removeSchedule?.()
    removeSchedule=clock.registerSchedule(owner,'uw',{replace:[{date:day,entries:starts.map((c,i)=>({
      id:'stand'+i,seconds:rows[i].time,payload:{run:c.run,call:c.call,date:day}
    }))}]})
    if(!active)display(saved&&saved.at===at?saved:fresh)
    publish()
  }
  const playerAway=()=>Math.hypot(ctx.player.x-coach.x,ctx.player.z-coach.z)>220
  function sync(b:Block,to:number){
    if(!shift)return
    const a=accessDecks.get(coach)?.read()
    const rider=shift.resident.id
    const trip=Number(b.calls[0].trip)
    // The physical doorway can outlast admission. platform() removes the rider
    // on exit; a restored manifest alone is not evidence of stepping off.
    const steppedOff=(b.phase==='closing'||b.phase==='sealed'||b.phase==='waitingForGap')&&
      shift.passengers.get(trip)?.has(rider)===false
    if(shift.aboard===trip&&!b.aboard.includes(rider)){
      if(b.phase==='opened'&&!coach.closed&&b.aboard.length<b.capacity){
        b.aboard.push(rider)
        b.receipts.push(JSON.stringify([b.calls[0].run,rider,b.receipts.length+1]))
      }
    }else if(!shift.aboard&&(b.phase==='opened'||steppedOff||atEnd(b)||b.phase==='departed'&&playerAway())){
      b.aboard=b.aboard.filter(id=>id!==rider)
    }
    b.capacity=a?.capacity??shift.capacity
    b.blocked=!!(a?.blocked||a?.crossing)
    b.merge=!a||a.ready
    b.clearance=clearance(b.distance,shift.people.filter(p=>p!==ctx.player||!shift.aboard))
    advance(b,to)
  }
  if(enabled){
    ctx.onCleanup(clock.participate<{block?:Block}>(owner,{
      due:()=>!!get()&&!closed,
      snapshot:()=>({block:active}),nextBoundary:()=>null,reduce(){},
      advance(from,to,d){
        const b=d.block
        if(!b)d.block=prepare(from)
        else if(b.departed!==null&&to-b.departed>120000&&!b.aboard.length&&!shift.aboard){
          if(playerAway())d.block=prepare(from)
          else if(atEnd(b)&&!b.blocked&&b.merge&&
            (accessDecks.get(coach)?.read().ready??true)){
            // Keep the old assignment until another pickup can actually open.
            d.block=prepare(to,true)??b
          }
        }
        if(d.block)sync(d.block,to)
      },
      validate:d=>!d.block||(!d.block.speed||d.block.phase==='departed'&&!d.block.active),
      commit:d=>display(d.block),restore:d=>display(d.block)
    }))
    ctx.onCleanup(nav.registerGate(owner,'uw-1262',()=>({
      walk:!!shift?.network?.admit,exit:!!shift?.network?.admit,conflict:!!active?.blocked,
      full:!!active&&active.aboard.length>=active.capacity
    })))
  }
  function stop(){
    if(closed)return
    closed=true
    removeSchedule?.()
    if(enabled&&shift){shift.network=undefined;active=undefined}
  }
  ctx.onCleanup(stop)
  return {start,stop,display,publish,enabled,
    assignment:(block:string,date:string)=>active&&active.calls[0].block===block&&active.calls[0].date===date?
      {vehicle:active.vehicle,run:active.calls[0].run,generation:active.generation,distance:active.distance,
        speed:active.speed,phase:active.phase,delay:active.delay,prediction:forecast(active)}:undefined,
    queue:(run:string,r:Rider)=>!!active&&active.calls[0].run===run&&queue(active,r),
    cancelIntent:(run:string,id:string)=>!!active&&active.calls[0].run===run&&withdraw(active,id),
    save:()=>enabled?active:undefined}
}
