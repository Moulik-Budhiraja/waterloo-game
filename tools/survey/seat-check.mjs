// Exercise outdoor seating through the real action selector. Check the
// approach, the displacement onto the seat and the escape position. A
// candidate position still has to pass reach and visibility tests.
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {site,phys,labels} from '../../tests/world.mjs'
import {Walker} from '../../src/physics.ts'
import {Chase} from '../../src/camera.ts'
import {Life} from '../../src/life.ts'
import {Interiors} from '../../src/interiors.ts'
import {onboardBus} from '../../src/terminal-plan.ts'
import {busApproaches} from './bus-approaches.mjs'
import {insideWorld} from '../../src/geo.ts'

export const outside=[...new Set([...site.points.cells.values()].flat())]
export const seats=outside.filter(q=>q.seat!==undefined&&!q.slide&&insideWorld(q.x,q.z))
const hush={selected:[]}
export function approaches(points=seats,step=.126) {
  const rooms=new Interiors(phys,labels)
  const cam=new Chase(),p=new Walker(),life=new Life()
  // Bus windows are reached from aisle seats with the sideways controls.
  // Start at the kerb so we cannot offer a seat from the wrong deck.
  const buses=new Map()
  function passenger(point,t){
    const {x,y,z,seat}=point
    const walkY=phys.walkY
    try{
      if(!buses.has(t))buses.set(t,busApproaches(t,phys))
      const row=[{q:point,side:0,steps:0}],seen=new Set([point])
      for(const [key,side]of [['left',1],['right',-1]]){
        let steps=0
        for(let q=point[key];q&&!seen.has(q);q=q[key]){
          seen.add(q)
          row.push({q,side,steps:++steps})
        }
      }
      for(const {q,side,steps}of row)for(const n of buses.get(t)){
        if(Math.abs(n.y-q.y)>.09||Math.hypot(n.x-q.x,n.z-q.z)>q.radius)continue
        phys.walkY=n.y
        const yaw=Math.atan2(n.x-q.x,n.z-q.z)
        cam.place(yaw,.215);p.teleport(n.x,n.y,n.z,yaw)
        if(life.offer(p,cam,rooms,site,hush)?.point!==q)continue
        life.act(p,cam,rooms,site,hush,{})
        for(let i=0;i<20*steps;i++)life.step(1/60,p,{right:side,forward:0,jump:false},cam,phys)
        const sit=life.seat?.point===point&&Math.hypot(p.x-x,p.y-y,p.z-z)<.002
        life.act(p,cam,rooms,site,hush,{})
        if(life.seat||Math.hypot(p.x-n.x,p.y-n.y,p.z-n.z)>.002)throw Error('Seat did not restore passenger at '+[x,y,z])
        if(sit)return {x,y,z,seat,approach:[n.x,n.z],deck:n.y,shift:steps*side,distance:Math.hypot(n.x-x,n.z-z)}
      }
      return {x,y,z,seat,bus:t.code}
    }finally{phys.walkY=walkY}
  }
  function approach(point){
    const {x,y,z,seat}=point
    const sy=Math.sin(seat),cy=Math.cos(seat)
    const check=(a,b)=>{
      const h=phys.height(a,b)
      if(!insideWorld(a,b,.04)||Math.abs(h-y)>.72||phys.blocked(a,h+.114,b,.294,1.615)||phys.wet(a,b))return false
      const yaw=Math.atan2(a-x,b-z)
      cam.place(yaw,.16);p.teleport(a,h,b,yaw)
      if(life.offer(p,cam,rooms,site,hush)?.point!==point)return false
      life.act(p,cam,rooms,site,hush,{})
      const sit=life.seat?.point===point&&Math.hypot(p.x-x,p.y-y,p.z-z)<.002
      life.act(p,cam,rooms,site,hush,{})
      if(life.seat||!sit||Math.hypot(p.x-a,p.y-h,p.z-b)>.002)throw Error('Seat did not restore player at '+[x,y,z])
      return true
    }
    for(let r=.422;r<=point.radius;r+=step){
      const n=4*Math.ceil(Math.PI*.5*r/step)
      for(let i=0;i<n;i++){
        const v=Math.cos(Math.PI*2*i/n)*r,u=Math.sin(Math.PI*2*i/n)*r
        const a=x+u*cy+v*sy,b=z-u*sy+v*cy
        if(check(a,b))return {x,y,z,seat,approach:[a,b],distance:r}
      }
    }
    return {x,y,z,seat,delta:y-phys.height(x,z)}
  }
  return points.map(point=>{
    const bus=onboardBus(point.x,point.z)
    if(bus)return passenger(point,bus)
    // A deck can have the same plan coordinates as a path underneath.
    // Sample on the seat’s level, preserving the caller's walking state.
    const walkY=phys.walkY
    try{
      phys.walkY=point.y
      return approach(point)
    }finally{phys.walkY=walkY}
  })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=approaches()
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(result))
  const misses=result.filter(r=>!r.approach)
  console.log(seats.length,'seats,',misses.length,'need review')
  console.table(misses.slice(0,7))
}
