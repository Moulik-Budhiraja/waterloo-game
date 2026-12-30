import {integer} from '../game-clock/calendar.ts'
import type {Venue} from './allocate.ts'
import {ascii} from './source.ts'
import {evidence,pac,type Layout,type Paper} from './papers.ts'

export function examPlaces(v:Venue,l:Layout){
  const count=(n:number)=>integer(n,0,Number.MAX_SAFE_INTEGER)
  const normal=v.limit===null?null:count(v.limit)
  const limit=v.exam?.limit==null?null:count(v.exam.limit)
  const physical=v.exam?.physical==null?null:count(v.exam.physical)
  let places=limit
  if(l.pac){
    const plan=l.pac==='GYM'?pac.slice(0,8):pac.slice(8)
    places=Math.min(plan.reduce<number>((n,x)=>n+x,0),limit??0)
  }else if(l.rows){
    // Each row lists only eligible fixed desks. Tablet arms do not enter the count.
    if(normal===null||l.rows.reduce((n,x)=>n+count(x),0)>normal)throw Error('Invalid fixed rows '+v.id)
    places=Math.min(l.rows.reduce((n,x)=>n+Math.ceil(x/2),0),limit??Infinity)
  }else if(limit===null&&l.fixed&&normal!==null)places=Math.floor(normal/2)
  return {capacity:Math.min(places??0,physical??Infinity),verified:limit!==null&&physical!==null}
}
type Zone={room:string,zone:number|null,first:number,limit:number,verified:boolean,layout:Layout}
export type Hall={v:Venue,access:Venue[],ids:string[],capacity:number,large:boolean,gym:boolean,zones:Zone[]}

export function halls(venues:Venue[],layouts:Layout[]){
  const byId=new Map(venues.map(v=>[v.id,v]))
  const seen=new Set<string>()
  const rooms:Hall[]=[]
  let gym:Hall|undefined,upstairs:Hall|undefined
  for(const l of layouts){
    evidence(l)
    const v=byId.get(l.room)
    if(!v||seen.has(v.id))throw Error('Unknown or duplicate exam venue '+l.room)
    if(!v.teaching||!v.site||v.closed||!['conditional','yes'].includes(v.admission))
      throw Error('No exam authorization '+v.id)
    seen.add(v.id)
    const ids=[v.id],zones:Zone[]=[]
    const {capacity,verified}=examPlaces(v,l)
    if(l.pac){
      const numbers=l.pac==='GYM'?['1105','1106']:['3001','3003','3004']
      const members=v.exam?.members?.map(id=>byId.get(id))
      if(v.code!=='PAC'||v.site!=='Waterloo'||!v.exam?.use||v.exam.registryName!==l.pac||
        v.type!=='recreation'||!members||members.some(m=>!m||m.parent!==v.parent||m.closed||!m.exam?.use)||
        members.map(m=>m?.number).sort().join()!==numbers.join())throw Error('Invalid PAC binding '+v.id)
      ids.push(...v.exam.members!)
      let first=0
      for(let i=l.pac==='GYM'?0:8;i<(l.pac==='GYM'?8:10)&&first<capacity;i++){
        const limit=Math.min(first+pac[i],capacity)
        zones.push({room:v.id,zone:i+1,first,limit,verified,layout:l})
        first=limit
      }
    }else{
      if(!v.number||!['classroom','lecture hall'].includes(v.type??''))throw Error('Ineligible exam room '+v.id)
      zones.push({room:v.id,zone:null,first:0,limit:capacity,verified,layout:l})
    }
    if(!capacity)continue
    const hall={v,access:[v],ids,capacity,large:(v.limit??0)>=100,gym:!!l.pac,zones}
    if(l.pac==='AA')upstairs=hall
    else{
      if(l.pac==='GYM')gym=hall
      rooms.push(hall)
    }
  }
  // The upstairs blocks have their own registry ID and do not increase
  // either gym's individual capacity. Lock the building only once.
  if(upstairs){
    if(!gym||gym.v.parent!==upstairs.v.parent)throw Error('Missing PAC gym lock')
    gym.ids.push(...upstairs.ids)
    gym.access.push(upstairs.v)
    for(const z of upstairs.zones)gym.zones.push({...z,first:z.first+gym.capacity,limit:z.limit+gym.capacity})
    gym.capacity+=upstairs.capacity
  }
  return rooms.sort((a,b)=>ascii(a.v.id,b.v.id))
}

export function permitted(h:Hall,p:Paper){
  const {v}=h
  if(p.site==='Waterloo'&&v.site!=='Waterloo')return false
  return h.access.every(room=>room.admission==='yes'||room.doors.some(d=>d.corridor)&&
    p.parts.every(({s})=>s.authorized?.includes(room.teaching!)))
}
export function preferred(p:Paper,choices:{hall:Hall,left:number}[]){
  const available=choices.filter(x=>x.left>0&&permitted(x.hall,p))
  const largest=Math.max(0,...available.filter(x=>!x.hall.gym&&x.hall.large).map(x=>x.left))
  const rank=(h:Hall)=>h.gym?Number(p.count<=largest):h.large?Number(p.count>largest):2
  return available.sort((a,b)=>Number(a.hall.v.site!==p.site)-Number(b.hall.v.site!==p.site)||
    rank(a.hall)-rank(b.hall)||Number(b.left>=p.count)-Number(a.left>=p.count)||
    (a.left>=p.count?a.left-b.left:b.left-a.left)||ascii(a.hall.v.id,b.hall.v.id))
}
