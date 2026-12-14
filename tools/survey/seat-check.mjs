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
import {insideWorld} from '../../src/geo.ts'

export const outside=[...new Set([...site.points.cells.values()].flat())]
export const seats=outside.filter(q=>q.seat!==undefined&&!q.slide&&insideWorld(q.x,q.z))
const hush={selected:[]}
export function approaches(points=seats,step=.126) {
  const rooms=new Interiors(phys,labels)
  const cam=new Chase(),p=new Walker(),life=new Life()
  return points.map(point=>{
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
  })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=approaches()
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(result))
  const misses=result.filter(r=>!r.approach)
  console.log(seats.length,'seats,',misses.length,'need review')
  console.table(misses.slice(0,7))
}
