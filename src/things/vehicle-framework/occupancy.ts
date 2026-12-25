import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Car} from '../../stalls.ts'

type Place='driver'|'passenger'
type Move=Readonly<{id:string,actor:string,place:Place,passage:string,exit:boolean}>
type Check=()=>boolean
export function occupancy(){
  const occupants=new Map<string,Move>(),holds=new Set<Move>(),versions=new Map<string,number>()
  let closed=false
  function preview(m:Move,clear:Check){
    if(closed||!m.id||!m.actor||!m.passage)return 'unavailable'
    const current=occupants.get(m.actor)
    if(m.exit?current?.id!==m.id||current.place!==m.place:!!current)return 'incompatible'
    for(const h of holds)if(h.actor===m.actor||h.id===m.id&&(h.place===m.place||h.passage===m.passage))return 'reserved'
    if(!m.exit)for(const o of occupants.values())if(o.id===m.id&&o.place===m.place)return 'occupied'
    return clear()?null:'blocked'
  }
  function reserve(move:Move,clear:Check){
    const token=Object.freeze({...move})
    if(preview(token,clear))return null
    holds.add(token)
    return token
  }
  function commit(token:Move,contact:Check){
    if(!holds.has(token))return false
    try{
      if(!contact()||!holds.has(token))return false
      if(token.exit)occupants.delete(token.actor)
      else occupants.set(token.actor,token)
      versions.set(token.id,(versions.get(token.id)??0)+1)
      return true
    }finally{holds.delete(token)}
  }
  function eject(seat:Move,velocity:readonly [number,number,number],release:(v:typeof velocity)=>void){
    if(occupants.get(seat.actor)!==seat||!velocity.every(Number.isFinite))return false
    for(const h of holds)if(h.actor===seat.actor)holds.delete(h)
    occupants.delete(seat.actor)
    versions.set(seat.id,(versions.get(seat.id)??0)+1)
    release(velocity)
    return true
  }
  return {preview,reserve,commit,eject,cancel:(token:Move)=>holds.delete(token),
    occupant:(actor:string)=>occupants.get(actor)??null,
    manifest:(id:string)=>({revision:versions.get(id)??0,occupants:[...occupants.values()].filter(o=>o.id===id),
      held:[...holds].filter(h=>h.id===id)}),
    close(){closed=true;holds.clear();occupants.clear();versions.clear()}}
}

export function roadTransfers(seats:ReturnType<typeof occupancy>,activity:PlayerActivity,identify:(key:string)=>string){
  let leaving:Move|null=null
  function claim(car:Car,exit:boolean,side:number){
    return seats.reserve({id:identify(car.parking!.key),actor:'player',place:'driver',
      passage:side<0?'front-left':'front-right',exit},()=>true)
  }
  function cancel(){
    if(leaving)seats.cancel(leaving)
    leaving=null
  }
  function transfer(car:Car,exit:boolean,side:number,effect:Check,travel=false){
    const key=car.parking!.key
    if(travel)cancel()
    const seat=exit&&leaving?leaving:claim(car,exit,side)
    if(!seat||seat.id!==identify(key))return false
    leaving=null
    if(travel)return seats.commit(seat,effect)
    const action=activity.begin(exit?'exit':'enter',{owner:'transport',target:key})
    if(!action){seats.cancel(seat);return false}
    const ok=activity.commit(action,{finish:true,support:exit?null:{role:'driver',id:key,seat:'driver'},
      effect:()=>seats.commit(seat,effect)})
    if(!ok){seats.cancel(seat);activity.cancel(action,'vehicle contact failed')}
    return !!ok
  }
  return {transfer,cancel,exit(car:Car,side:number){return !leaving&&!!(leaving=claim(car,true,side))}}
}
