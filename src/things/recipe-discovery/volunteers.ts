import type {Residents} from '../resident-model/index.ts'
import type {Roles} from './record.ts'
import {subjects,teams} from './projects.ts'

// IDs from the first thirteen adult students in population.json on Dec 27.
// Keep the first two released positions on an M2 save. A streamed body is
// never the authority for an assignment and carries no access credentials.
const initial:Record<string,string[]>={
  aerial:['p0003','p0026'],robotics:['p0047','p0055'],autonomy:['p0061','p0097'],
  wood:['p0127'],printing:['p0141'],metal:['p0142'],electronics:['p0160'],digital:['p0161'],textiles:['p0222'],cooking:['p0225']
}

export function volunteers(r:Residents,prior?:Roles){
  const roster=prior?.groups??{...initial,robotics:prior?.robotics??initial.robotics,electronics:[prior?.electronics??initial.electronics[0]]}
  const groups:Record<string,string[]>={}
  const used=new Set(Object.values(roster).flat())
  let pool:string[]|undefined
  function available(id:string){
    const p=r.get(id)
    return p&&(p.age??0)>=18&&p.duty==='student'&&p.death===undefined&&!r.current(id)?.absent
  }
  for(const subject of [...teams.values(),...subjects]){
    groups[subject]=roster[subject].map(id=>{
      if(available(id)||!r.get(id))return id
      pool??=r.walletOwners().filter(k=>!used.has(k)&&available(k)&&!r.current(k)?.activity)
      return pool.shift()??id
    })
  }
  return {robotics:groups.robotics,electronics:groups.electronics[0],groups}
}

export function freeAt(r:Residents,id:string,start:number,end:number,local:number){
  const row=r.get(id),state=r.current(id)
  if(!row||row.death!==undefined||state?.absent||state?.activity)return false
  if(row.shift&&[local,local+1440,local-1440].some(m=>m<row.shift![1]&&m+end-start>row.shift![0]))return false
  return !row.assignments.some(a=>a.provider!=='project-meetings'&&a.start<end&&(a.end===null||a.end>start))
}
