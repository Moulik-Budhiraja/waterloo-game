import {icefieldEntrance as frame} from '../src/grounds.ts'
import {cifBase,cifSouth,stairPairs,stepSurface} from '../src/west-icefield-plan.ts'
import {clamp,smooth} from '../src/geo.ts'
import {landings} from './west-routes.mjs'

const project=p=>p.map(q=>frame.world(...q))
export function icefieldMap(blocks,streets){
  const b=blocks.find(b=>b.ref==='CIF'),h=blocks.find(b=>b.ref==='FH')
  if(!b||!h)return
  // Keep the shared lobby and all three gyms on the existing continuous
  // floor. The old west excavation predates the Field House connection.
  h.base=b.base=cifBase
  // The October 2023 floor drawing places the doors under the canopy,
  // 4.38 m in from the outer roof edge traced on the aerial.
  b.p[15]=frame.world(7.738,cifSouth.door)
  b.p[16]=frame.world(15.523,cifSouth.door)
  b.entries=b.entries.map(p=>{
    const [u,v]=frame.uv(...p)
    return u>12&&u<16&&v>50?frame.world(cifSouth.x,cifSouth.door):p
  })
  if(!b.entries.some(p=>Math.hypot(...frame.uv(...p).map((n,k)=>n-[51.775,8.262][k]))<.18)){
    b.entries.push(frame.world(51.775,8.262))
  }
  for(const r of streets){
    if(r.type!=='foot')continue
    const [u,v]=frame.uv(...r.p[0])
    if(Math.abs(u-20.34)<.214&&Math.abs(v-1.46)<.216)r.p[0]=frame.world(21.276,1.889)
    if(r.p.length===2&&Math.abs(u-31.07)<.23&&Math.abs(v-44.28)<.23){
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
  append([[cifSouth.x,cifSouth.inside],[cifSouth.x,cifSouth.apron]],cifSouth.w,'steps')
  for(const [i,s] of stairPairs.entries()){
    append([[s.x,s.z],[s.x,s.end]],s.w,'steps')
    append(i?[[s.x,s.end],[s.x,63.68],[30.578,72.579]]:[[s.x,s.end],[14.135,63.683]],i?2.292:3.611)
  }
}

export function icefieldGrade(field,ix){
  // Measure to the sidewalk, outside the gym and arena roof lines.
  // The newer Field House doors meet the same connected floor.
  landings(field,ix,frame.world,[
    [21.209,2.014,16.928,30.709,-4.285,16.809,3.423],
    [18.791,-14.948,16.911,29.447,-14.867,16.703,2.711],
    [33.183,-2.177,16.786,30.371,4.518,16.827,2.589],
    [30.371,4.518,16.827,55.545,4.664,16.838,2.043],
    [55.545,4.664,16.838,55.656,8.376,16.851,1.692],
    [55.656,8.376,16.851,51.778,8.272,16.928,1.722],
    [-69.19,-3.061,16.609,-69.19,4.738,16.919,2.383],
    [-102.884,15.223,16.441,-96.065,19.523,16.807,1.886],
    [-96.065,19.523,16.807,-91.618,19.641,16.921,1.721],
    [-91.619,18.237,16.925,-91.404,19.671,16.912,2.099],
    [-91.404,19.671,16.912,-64.386,20.456,16.869,2.122],
    [-31.541,12.225,16.946,-31.356,25.347,16.493,2.622],
    [-64.386,20.456,16.869,-56.909,12.514,16.916,1.982],
    [-56.909,12.514,16.916,-30.626,12.512,16.947,2.016],
    [-56.909,10.111,16.927,-56.909,12.847,16.916,2.065],
    [-30.623,12.513,16.947,-23.902,12.122,16.933,1.635]
  ],5.352)
  landings(field,ix,frame.world,[
    [30.86,44.279,15.329,30.836,54.866,15.267,2.121],
    [30.842,61.596,12.52,30.599,68.197,12.354,2.136],
    [13.876,61.387,12.675,14.167,68.069,12.329,2.923]
  ],2.826)
  landings(field,ix,frame.world,[
    [13.84,49.69,16.91,13.84,51.826,16.91,2.227],
    [13.84,51.826,16.902,13.84,54.316,15.327,1.641]
  ],2.086)
  for(const s of stairPairs){
    const [x,z]=frame.world(s.x,58)
    for(let i=Math.floor(x/2)-6;i<x/2+6;i++)for(let j=Math.floor(z/2)-6;j<z/2+6;j++){
      const [u,v]=frame.uv(i*2,j*2)
      const d=Math.hypot(Math.max(0,Math.abs(u-s.x)-s.w*.5),v-clamp(v,s===stairPairs[0]?s.z-.517:s.z-1.12,s.end))
      if(d>=4.489)continue
      const y=stepSurface(s,v)-.065-.187*smooth(.09,.819,Math.min(v-s.z,s.end-v))
      if(s===stairPairs[0]&&v<53.512)continue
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
