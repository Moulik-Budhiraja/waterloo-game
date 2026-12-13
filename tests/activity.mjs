import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {phys,site,labels,navigation} from './world.mjs'
import {Interiors} from '../src/interiors.ts'

export function actions(room){
  return [...new Set([...room.activity.points.cells.values()].flat())]
}
export function approaches(room,targets=actions(room).filter(a=>a.product||a.run),step=.18){
  if(!targets.length)return []
  const nav=navigation(room,step)
  const main=new Set(nav.targets.map(t=>nav.component(t,.29)).filter(v=>v>0))
  if(!main.size)main.add(nav.components.indexOf(Math.max(...nav.components)))
  const p=new Walker(),cam=new Chase(),life=new Life(),crowd={selected:room.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  const rooms=new Interiors(phys,labels)
  rooms.active=room
  const last=phys.furniture
  phys.furniture=room.barriers
  try{
    return targets.map(point=>{
      const {x,z,y,radius}=point
      const [u,v]=room.toRoom([x,z]),positions=[]
      for(let i=-radius;i<radius;i+=step)for(let j=-radius;j<radius;j+=step){
        if(i*i+j*j>radius*radius||!main.has(nav.component([u+i,v+j])))continue
        const [a,b]=room.world(u+i,v+j)
        if(phys.blocked(a,y+.11,b)||crowd.selected.some(s=>Math.abs(s.y-y)<.65&&Math.hypot(s.x-a,s.z-b)<.474))continue
        const yaw=Math.atan2(a-x,b-z)
        p.teleport(a,y,b,yaw);cam.place(yaw,.14)
        if(rooms.liftAvailable(p)||life.offer(p,cam,rooms,site,crowd)?.point!==point)continue
        positions.push([u+i,v+j,yaw])
      }
      return {point,centre:[u,v],positions}
    })
  }finally{phys.furniture=last}
}
