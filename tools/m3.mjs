import {m3Point,m3Local,m3Floor,m3Doors,m3Grade} from '../src/m3-plan.ts'
import {smooth} from '../src/geo.ts'

export function m3Map(blocks,streets,areas){
  const b=blocks.find(b=>b.ref==='M3')
  b.survey=b.p
  const world=([x,z])=>m3Point(x,z)
  b.p=m3Floor(1).map(world)
  b.entries=m3Doors.map(world)
  for(const s of streets)if(s.type==='foot'){
    s.p=s.p.map(p=>{
      const [x,z]=m3Local(...p)
      if(Math.hypot(x+8.969,z-22.746)<.83)return m3Point(-9.937,21.946)
      if(Math.hypot(x+17.291,z+22.72)<.91)return m3Point(-17.756,-21.871)
      return p
    })
  }
  const foot=(w,...p)=>streets.push({type:'foot',w,surface:'concrete',p:p.map(world)})
  for(const [x,z]of m3Doors.slice(3,5))foot(1.491,[x,z],[-25.991,z])
  foot(2.106,[-12.529,21.946],[-12.529,25.6],[-8.066,28.25])
  foot(1.729,[20.864,18.054],[22.15,18.054],[22.15,26.91],[14.55,27.1])
  foot(1.739,[-7.32,24.231],[.133,24.231],[.133,26.12],[-8.21,30.329])
  for(const p of [
    [[-17.547,21.34],[-6.317,21.34],[-6.317,23.37],[1.151,23.37],[1.151,25.17],[-6.317,25.17],
      [-6.317,27.154],[-16.235,27.154],[-16.235,23.584],[-17.547,23.584]],
    [[-19.3,-21.5],[-16.04,-21.5],[-16.04,-26.29],[-19.3,-26.29]]
  ])areas.push({type:'paved',surface:'concrete',surveyed:true,p:p.map(world)})
}

export function m3Terrain(field,ix){
  for(let i=-105;i< -62;i++)for(let j=-197;j< -155;j++){
    const [x,z]=m3Local(2*i,2*j),k=ix(i,j)
    const ramp=smooth(-12,-8,x)*smooth(6,2,x)
    const south=smooth(18,22,z)*smooth(34,29,z)*smooth(-23,-17,x)*smooth(7,2,x)
    const door=smooth(-31,-26,z)*smooth(-16,-19,z)*smooth(-28,-22,x)*smooth(-12,-16,x)
    const lawn=smooth(-29,-23,x)*smooth(-15,-21,x)*smooth(7,17,Math.abs(z))*smooth(24,19,Math.abs(z))
    const out=smooth(26.5,22,x)*smooth(16,19,x)*smooth(24,19,z)*smooth(14,17.9,z)
    field[k]+=south*(m3Grade-.546+.152*ramp+.355*smooth(27,21,z)-field[k])
    field[k]+=Math.max(door,lawn,out)*(m3Grade-.058-field[k])
  }
}
