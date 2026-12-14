import {clamp,inRing} from '../src/geo.ts'
import {wmrcId,wpavId,wmrcRing,wpavRing,wmrcBase,wpavBase,wmrcWorld,wmrcLocal,wmrcPublic,wmrcDoors,wpavDoors,bridgeLine} from '../src/city-wmrc-plan.ts'

const point=(u,v)=>wmrcWorld(u,v).map(q=>+q.toFixed(3))
const ring=p=>p.map(([u,v])=>point(u,v))
// The loading kerb wraps around D. On the other side of the arena,
// the broad concrete walk at C bends around two accessible spaces.
const forecourt=[
  ['parking',[[116.94,147.31],[154.22,147.31],[154.22,155.56],[116.94,155.56]]],
  ['concrete',[[113.12,143.19],[143.74,143.19],[145.1,139.33],[149.96,139.33],[149.96,146.16],
    [155.21,146.16],[155.12,148.09],[154.17,149.98],[152.32,151.43],[150.41,152.32],
    [149.18,152.44],[144.03,149.62],[117.35,149.62],[117.35,154.79],[114.91,154.79],[114.91,147.67],[113.12,147.67]]],
  ['parking',[[-20.17,101.98],[28.04,101.98],[28.04,111.89],[-20.17,111.89]]],
  ['concrete',[[-17.74,93.43],[22.92,93.43],[26.86,91.77],[27.15,98.54],[26.57,101.21],[24.49,104.02],
    [22.47,105.36],[15.31,105.36],[12.19,103.29],[9.61,102.43],[-6.94,102.43],[-10.86,103.61],
    [-13.31,105.36],[-17.74,105.36]]]
].map(([color,p])=>({color,p:ring(p)}))
export function wmrcSurfaces(g,inside,{fill,colors}){
  for(const a of forecourt)if(inside(a))fill(g,a.p,null,colors[a.color])
}

export function wmrcMap(blocks,areas,streets){
  const complex=blocks.find(b=>b.id===wmrcId),pavilion=blocks.find(b=>b.id===wpavId)
  if(!complex||!pavilion)return
  // The enclosed bridge and the canopy are surveyed separately from
  // the two groundplates. Both remain walkable at street level.
  for(let i=blocks.length-1;i>=0;i--)if([1158581702,1158581703].includes(blocks[i].id))blocks.splice(i,1)
  for(const [b,p,ref,name,base,h,entries] of [
    [complex,wmrcRing,'WMRC','Waterloo Memorial Recreation Complex',wmrcBase,18.749,wmrcDoors],
    [pavilion,wpavRing,'WPAV','Community Pavilion',wpavBase,10.61,wpavDoors]
  ]){
    for(const k of ['city','survey','holes','roof','lifted'])delete b[k]
    Object.assign(b,{p:ring(p),ref,name,base,h,kind:'sports_centre',levels:2,publicLevels:2,
      visit:true,entries:entries.map(d=>point(d.x,d.z))})
  }
  streets.push({name:'WMRC Promenade',p:ring(bridgeLine),w:4.014,type:'foot',surface:'concrete',bridge:true,sky:true})
  const pad=p=>areas.push({type:'paved',surface:'concrete',p:ring(p)})
  pad([[119.26,73.64],[127.92,73.64],[133.91,79.82],[133.91,85.53],[127.3,91.54],[121.16,90.2]])
  pad([[118.56,144.27],[125.891,144.27],[125.891,150.57],[117.333,150.57]])
  pad([[35.75,87.34],[43.42,79.38],[54.17,79.21],[54.17,92.86],[45.14,95.25],[36.024,95.29]])
  pad([[-11.95,94.03],[5.19,94.03],[5.19,98.18],[16.283,98.18],[16.292,100.778],[-12.353,100.788]])
  for(const s of streets){
    if(s.type!=='foot'&&s.type!=='approach')continue
    for(const [i,q] of s.p.entries()){
      const [u,v]=wmrcLocal(...q)
      if(Math.abs(u+1.3)<.19&&v>95.84&&v<99.271)s.p[i]=point(-3.686,97.777)
      if(Math.abs(u+1.3)<.19&&v>106.89&&v<108.15)s.p[i]=point(-3.68,107.513)
      if(v>146.89&&v<190&&u>115.77&&u<117.1)s.p[i]=point(117.38,v)
      if(Math.hypot(u-121.401,v-82.391)<.218)s.p[i]=point(122.192,82.074)
    }
  }
  streets.push({type:'foot',surface:'concrete',w:2.124,p:ring([[47.75,87.596],[49.18,86.15],[52.495,86.069]])})
  streets.push({type:'foot',surface:'concrete',w:2.215,p:ring([[122.993,146.018],[123.001,148.39]])})
}

export function wmrcGrade(field,ix,layouts,trees){
  const campus=layouts.filter(l=>wmrcPublic(l.b))
  if(campus.length!==2)return
  for(let i=297;i<457;i++)for(let j=251;j<409;j++){
    const k=ix(i,j),x=i*2,z=j*2,[u,v]=wmrcLocal(x,z)
    if(v<29||u< -22||u>153||v>191)continue
    const level=(base,x1,x2,z1,z2,d)=>{
      const a=clamp(1-Math.max(x1-u,u-x2,z1-v,v-z2)/d,0,1)
      field[k]+=(base-.021-field[k])*a*a*(3-2*a)
    }
    level(wmrcBase,118.8,124.637,75.616,88.86,6.45)
    level(wmrcBase,42.531,54.16,80.147,90.316,6.268)
    level(wmrcBase,117.986,126.082,142.82,147.414,6.549)
    level(wpavBase,-4.617,7.055,93.793,99.554,5.95)
    for(const l of campus)if(inRing(x,z,l.b.p))field[k]=Math.min(field[k],l.b.base-.096)
  }
  for(let i=trees.length-1;i>=0;i--){
    const [u,v]=wmrcLocal(trees[i][0],trees[i][1])
    if(v>82.81&&v<91.148&&u>22.65&&u<52.7||v>93.39&&v<101.111&&u> -8.114&&u<6.157||
      v>76.288&&v<88.23&&u>118.04&&u<129.45||v>142.66&&v<149.991&&u>117.291&&u<125.93)trees.splice(i,1)
  }
}
