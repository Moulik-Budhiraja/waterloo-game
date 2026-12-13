import {icefieldEntrance as frame} from '../src/grounds.ts'
import {cifBase,stairPairs,stepSurface} from '../src/west-icefield-plan.ts'
import {clamp,smooth} from '../src/geo.ts'
import {landings} from './west-routes.mjs'

const project=p=>p.map(q=>frame.world(...q))
export function icefieldMap(blocks,streets){
  const b=blocks.find(b=>b.ref==='CIF'),h=blocks.find(b=>b.ref==='FH')
  if(!b||!h)return
  // Keep the shared lobby and all three gyms on the existing continuous
  // floor. The old west excavation predates the Field House connection.
  h.base=b.base=cifBase
  for(const r of streets){
    if(r.type!=='foot'||r.p.length!==2)continue
    const [u,v]=frame.uv(...r.p[0])
    if(Math.abs(u-31.07)<.23&&Math.abs(v-44.28)<.23){
      r.p=project([[30.863,44.271],[30.836,54.906]])
      r.w=2.712
    }
  }
  const append=(p,w,type='foot')=>{
    const q=frame.world(...p[0])
    if(!streets.some(r=>r.type===type&&Math.hypot(r.p[0][0]-q[0],r.p[0][1]-q[1])<.117)){
      streets.push({p:project(p),w,type,surface:'concrete'})
    }
  }
  for(const [i,s] of stairPairs.entries()){
    append([[s.x,s.z],[s.x,s.end]],s.w,'steps')
    append([[s.x,s.end],[s.x,63.68],i?[30.578,72.579]:[14.135,63.683]],i?2.292:3.611)
  }
}

export function icefieldGrade(field,ix){
  landings(field,ix,frame.world,[
    [-67.674,19.628,16.457,-56.909,12.514,16.357,1.982],
    [-56.909,12.514,16.357,-30.626,12.512,16.338,2.016],
    [-56.909,10.111,16.333,-56.909,12.847,16.333,2.065],
    [-30.623,12.513,16.338,-23.902,12.122,16.327,1.635],
    [30.86,44.279,15.329,30.836,54.866,15.267,2.121],
    [30.842,61.596,12.52,30.599,68.197,12.354,2.136],
    [13.876,61.387,12.675,14.167,68.069,12.329,2.923]
  ],2.826)
  for(const s of stairPairs){
    const [x,z]=frame.world(s.x,58)
    for(let i=Math.floor(x/2)-6;i<x/2+6;i++)for(let j=Math.floor(z/2)-6;j<z/2+6;j++){
      const [u,v]=frame.uv(i*2,j*2)
      const d=Math.hypot(Math.max(0,Math.abs(u-s.x)-s.w*.5),v-clamp(v,s.z-1.12,s.end))
      if(d>=4.489)continue
      const y=stepSurface(s,v)-.094-.093*smooth(.4,2.024,Math.min(v-s.z,s.end-v))
      const k=ix(i,j)
      field[k]+=(y-field[k])*smooth(4.489,1.242,d)
    }
  }
}

export function icefieldApron(g,inside,{fill,colors}){
  const p=project([[10.904,53.644],[34.302,53.678],[34.153,65.631],[10.904,65.617]])
  if(!inside({p}))return
  for(const s of stairPairs)fill(g,project([[s.x-s.w*.5,s.z],[s.x-s.w*.5,63.744],
    [s.x+s.w*.5,63.744],[s.x+s.w*.5,s.z]]),null,colors.concrete)
  fill(g,project([[27.541,43.465],[27.541,46.221],[32.228,46.221],[32.228,43.465]]),null,colors.concrete)
}
