import type {Activity,ActionPoint} from '../../actions.ts'
import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {local} from '../../geo.ts'
import {terminalRoofs} from '../../terminal-plan.ts'
import {busway} from '../../rail-line.ts'
import {yards,pass} from '../../yard-life.ts'
import {alongResidence,residenceAngle} from '../../west-jerome-residence.ts'
import {keyOf,type Frame,type Placement,type createActions} from './index.ts'
import {owner} from './work.ts'

type Service=ReturnType<typeof createActions>
type Ref={key:string,id:string}
export const cityOwner=owner+'/city'
export function station(id:string|number,level:number,frame:Frame,verb:string,resources:string[]=[]):Placement{
  const [x,z]=local(frame.x,frame.z,frame.yaw,0,-.8)
  const front={...frame,x,z}
  return {id,level,part:verb,revision:1,tags:[verb],verbs:[owner+'/'+verb],
    slots:[{id:'0',frame,approaches:{front},exits:[front],clearance:.247,resources}]}
}
// Source plan.floor at pass(yard,0)'s operator. Do not query unstreamed tiles.
// The census rebuilds and checks every elevation from the full terrain.
const elevations=new Map([[219955608,17.619],[220675430,6.9531],[221151708,4.1202],[219956324,11.4641]])
// RSH level 1 measured in the source-only room build. Keep the logical
// station available across unloads while the owner supplies support evidence.
export const kitchen=()=>station('RSH',1,{x:-393.27073599566455,z:72.33104384456401,y:3.099,yaw:.7346333148742868},'wash',['RSH/plate','RSH/sponge'])
export function stations(floor?:((x:number,z:number)=>number),room?:Room){
  if(room){
    if(room.l.b.ref!=='RSH'||room.level!==1)return []
    const [x,z]=room.world(...alongResidence(40.371,-4.797+6.946*.198))
    return [station('RSH',1,{x,z,y:room.y,yaw:room.yaw+residenceAngle+Math.PI/2},'wash',['RSH/plate','RSH/sponge'])]
  }
  return yards.filter(y=>!y.wash).map(y=>{
    const {u,v,heading}=pass(y,0)
    return station(y.home,0,{x:u,y:floor?floor(u,v):elevations.get(y.home)!,z:v,yaw:heading},'mow',['mower/'+y.home])
  })
}
export function descriptions(activity:Activity,room?:Room){
  const rows=new Map<ActionPoint,Placement>(),counts=new Map<string,number>()
  for(const q of new Set([...activity.points.cells.values()].flat())){
    if(q.seat===undefined||q.slide||q.aisle)continue
    const base=JSON.stringify([room?.l.b.id??'street',...(room?room.toRoom([q.x,q.z]):[q.x,q.z]),q.y,q.seat])
    const i=counts.get(base)??0
    counts.set(base,i+1)
    const row=station(base+'/'+i,room?.level??0,{x:q.x,y:q.y,z:q.z,yaw:q.seat+Math.PI},'sit')
    if(!room&&q.radius===1.334){
      const roof=terminalRoofs.find(r=>r.benches.some(([u,v,w])=>{
        const [x,z]=busway.world(u,v)
        return Math.hypot(q.x-x,q.z-z)<w/2
      }))
      if(roof){
        row.platform=String(roof.platform)
        row.tags.push('terminal','platform/'+row.platform)
        row.verbs.push(owner+'/wait')
        // Stop the approach outside the bench's .519 m deep collision box.
        const [x,z]=local(q.x,q.z,row.slots[0].frame.yaw,0,-.9)
        Object.assign(row.slots[0].approaches.front,{x,z})
      }
    }
    rows.set(q,row)
  }
  return rows
}
type Admission=(id:number|string,active:boolean)=>boolean
export const admissions=new WeakMap<object,Admission>()
export function city(ctx:Context,s:Service,points:Map<object,Ref>,residents:Residents){
  const rooms=new Map<Room,()=>void>(),jobs=new Map<string|number,string>(),holds=new Map<string|number,()=>void>()
  const {life}=ctx.city,crowd=ctx.people
  const atPlace=(id:number)=>!crowd.guidance.has(id)&&!crowd.encounters.active.has(id)&&!crowd.encounters.unavailable?.(id)&&(crowd.flee.get(id)??0)<=ctx.player.elapsed
  function attach(activity:Activity,room?:Room){
    const seats=descriptions(activity,room),batch:Placement[]=[]
    for(const [q,p] of seats){
      if(points.has(q)){seats.delete(q);continue}
      batch.push(p)
    }
    const tasks=room?[]:[...stations(),kitchen()]
    const patrons=room?.patrons.flatMap((n,i)=>['seated','dining','study'].includes(n.type)?
      [{...n,id:200000+Math.abs(room.l.b.id)*149+room.level*8192+i}]:[])
    const remove=s.place(cityOwner,[...batch,...tasks])
    for(const [q,p] of seats){
      const key=keyOf(cityOwner,p),mark=p.slots[0].approaches.front
      const nearby=patrons?.filter(n=>Math.abs(n.base-q.y)<.76&&Math.hypot(n.p[0]-q.x,n.p[1]-q.z)<.494)
      points.set(q,{key,id:'0'})
      s.bind(key,1,{ready:()=>q.y>-9999&&(!life.usable||life.usable(q)),
        clear:(_,__,phase)=>{
          if(nearby?.some(n=>atPlace(n.id))||crowd.selected.some(n=>!n.route&&Math.abs(n.y-q.y)<.76&&Math.hypot(n.x-q.x,n.z-q.z)<.494))return false
          if(phase==='contact')return true
          if(phase==='approach'&&life.furnitureFree&&!life.furnitureFree(q))return false
          // Check the final step in both directions, stopping before the support.
          for(const distance of [0,.12,.24,.36]){
            const [x,z]=local(mark.x,mark.z,mark.yaw,0,distance)
            if(ctx.physics.blocked(x,mark.y+.11,z,.247,1.56)||room?.barriers.blocked(x,mark.y+.11,z,.247,1.56))return false
          }
          return true
        }})
    }
    for(const p of tasks){
      const key=keyOf(cityOwner,p)
      jobs.set(p.id,key)
      s.bind(key,1,{ready:()=>true,clear:()=>true})
    }
    return ()=>{
      for(const q of seats.keys())points.delete(q)
      for(const p of tasks){admit(p.id,false);jobs.delete(p.id)}
      remove()
    }
  }
  function admit(id:string|number,active:boolean){
    if(!active){holds.get(id)?.();holds.delete(id);return false}
    if(holds.has(id))return true
    const key=jobs.get(id)
    if(!key)return true
    const release=s.occupy(key,['0'],'assigned/'+id,'legacy')
    if(release)holds.set(id,release)
    return !!release
  }
  const site=ctx.physics.streetActivity
  const diners=[...new Set([...crowd.seats.cells.values()].flat())].filter(n=>n.action==='dining'&&n.terrace===undefined)
    .flatMap(n=>{
      const q=site?.points.at(n.x,n.z)?.find(q=>points.has(q)&&Math.hypot(q.x-n.x,q.z-n.z)<.01)
      return q?[{n,ref:points.get(q)!,release:undefined as undefined|(()=>void)}]:[]
    })
  const street=site&&attach(site)
  function sync(){
    const current=new Set<Room>()
    function add(r?:Room){
      if(!r||current.has(r))return
      current.add(r);add(r.joined);r.layers?.forEach(add)
    }
    for(const r of ctx.rooms.live.values())add(r)
    for(const [r,remove] of rooms)if(!current.has(r)){remove();rooms.delete(r)}
    for(const r of current)if(!rooms.has(r))rooms.set(r,attach(r.activity,r))
    for(const d of diners){
      const {n,ref}=d
      if(!atPlace(n.id)){d.release?.();d.release=undefined}
      else if(!d.release)d.release=s.occupy(ref.key,[ref.id],residents.resolve('city',n.id)??'city/'+n.id,'sit',true)
    }
  }
  admissions.set(ctx.city,admit)
  sync()
  return {sync,dispose(){
    admissions.delete(ctx.city)
    for(const d of diners)d.release?.()
    for(const remove of rooms.values())remove()
    street?.()
  }}
}
