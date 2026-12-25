import {occupancy} from './occupancy.ts'
import {clearPassage,type Barrier} from './passage.ts'
import type {Definition} from './models.ts'

export function residents(id:string,row:Definition){
  const seats=occupancy(),place=row.places.find(p=>p.key==='passenger')!
  const door=row.passages.find(p=>p.key===place.passage)!
  const socket=(key:string)=>row.sockets.find(s=>s.key===key)!.position
  const layers=new Map<string,Barrier[]>([['R',[]],['S',[]]])
  const clear=(actor:string)=>clearPassage(socket(door.landing),socket(place.pose),layers.get(actor)!)
  const reserve=(actor:string)=>seats.reserve({id,actor,place:'passenger',passage:door.key,exit:false},()=>clear(actor))
  const releases:unknown[]=[]
  let r:ReturnType<typeof reserve>,s:typeof r
  return {read:()=>({...seats.manifest(id),releases:[...releases]}),run(input:string){
    switch(input){
      case 'race':r=reserve('R');s=reserve('S');return [!!r,!!s]
      case 'pane':case 'floor':
        layers.get('R')!.push(input==='pane'?{min:[.96,0,-1],max:[.97,2,1]}:{min:[0,1,-1],max:[2,1.01,1]})
        return r&&seats.commit(r,()=>clear('R'))
      case 'clear':layers.get('R')!.length=0;return true
      case 'retry':s=reserve('S');return !!s
      case 'contact':return s&&seats.commit(s,()=>clear('S'))
      case 'stale':return r&&seats.commit(r,()=>clear('R'))
      case 'loss':return s&&seats.eject(s,[0,0,0],v=>releases.push(v))
    }
    throw Error(input)
  }}
}
