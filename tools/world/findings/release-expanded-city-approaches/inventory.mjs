import {data,ground,phys,plan} from '../../../../tests/world.mjs'
import {CENTER,insideWorld,local} from '../../../../src/geo.ts'
import {homeEntries,homes} from '../../../../src/city-homes.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {pathToFileURL} from 'node:url'

// The prior build generated approaches 37 m and garage grades 60 m past
// the old radial limit. Generation uses the frontage, eligibility the origin.
function beyond([x,z],margin=0){
  const u=x-CENTER[0],v=z-CENTER[1]
  return Math.hypot(u,v)>1200+margin+320*Math.max(0,Math.cos(Math.atan2(v,u)-.376))**22
}
export function inventory(){
  const rows=[],paths=new Map()
  for(const s of data.streets)if(s.type==='approach')paths.set(String(s.p[0]),s.p)
  for(const {b,origin,edges} of plan.layouts){
    if(!b.city||b.lifted||!insideWorld(...origin))continue
    const small=homes.has(b.city.style)
    for(const e of edges){
      const doors=small?homeEntries(b,e):[lobbyDoor(b,e)].filter(Boolean)
      let last=-Infinity
      for(const door of doors){
        const at=(v,u=0)=>local(e.x,e.z,e.yaw,door.x+u,v)
        const point=at(0).map(n=>+n.toFixed(2))
        const surfaces=[.35,.7].map(v=>ground.surface(...at(v)))
        const clearance=b.base+b.h-(b.city.form?.rise??0)-ground.at(...at(.22))
        const sill=door.garage?Math.max(...[-.5,.5].map(k=>Math.abs(ground.at(...at(.15))-ground.at(...at(.15,k*door.w))))):0
        const blocked=[]
        for(let i=0;i<4;i++){
          const v=.51+i*.39,[x,z]=at(v)
          if(phys.blocked(x,ground.at(x,z)+.28,z,.24))blocked.push(v)
        }
        const errors=[]
        if(last>door.x-door.w*.5)errors.push('overlap')
        last=door.x+door.w*.5
        if(surfaces.every(v=>v===1))errors.push('approach')
        if(!(clearance>=2.4))errors.push('headroom')
        if(!(sill<.163))errors.push('sill')
        if(blocked.length)errors.push('obstruction')
        rows.push({id:b.id,style:b.city.style,type:door.garage?'garage':small?'home':'lobby',
          point,newlyIncluded:beyond(origin),outsideAccess:b.city.front&&beyond(b.city.front,37),
          outsideGrade:b.city.front&&beyond(b.city.front,60),surfaces,clearance,sill,blocked,errors,path:paths.get(String(point))})
      }
    }
  }
  return rows
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(inventory(),null,2))
