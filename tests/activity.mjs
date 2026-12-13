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

// Simulate the lateral moves from each aisle seat. Retain the actual
// entry point and full list of intermediate seats for reproducible routes.
export function rowRoutes(room,targets=actions(room),step=.18){
  const direct=approaches(room,targets,step).map(q=>({...q,via:[]}))
  const table=new Map(direct.map(q=>[q.point,q]))
  const queue=direct.filter(q=>q.positions.length&&(q.point.left||q.point.right))
  const p=new Walker(),cam=new Chase(),life=new Life()
  const rooms=new Interiors(phys,labels),last=phys.furniture
  const crowd={selected:room.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  rooms.active=room
  phys.furniture=room.barriers
  try{
    for(let i=0;i<queue.length;i++){
      const q=queue[i]
      for(const dir of [-1,1]){
        const target=table.get(dir<0?q.point.left:q.point.right)
        if(!target||target.positions.length)continue
        const [u,v,yaw]=q.positions[Math.floor(q.positions.length/2)]
        const [x,z]=room.world(u,v),first=q.via[0]||q.point
        const input={right:dir,forward:0,run:false,jump:false}
        p.teleport(x,first.y,z,yaw);cam.place(yaw,.14)
        life.reset()
        life.act(p,cam,rooms,site,crowd,{})
        if(life.seat?.point!==first)continue
        const chain=[...q.via,q.point]
        for(const seat of [...chain.slice(1),target.point]){
          input.right=life.seat?.point.left===seat?-1:1
          life.step(1/75,p,input,cam,phys)
          input.right=0
          for(let j=0;j<25;j++)life.step(1/75,p,input,cam,phys)
          if(life.seat?.point!==seat||Math.hypot(p.x-seat.x,p.z-seat.z,p.y-seat.y)>.001)break
        }
        if(life.seat?.point!==target.point)continue
        life.act(p,cam,rooms,site,crowd,{})
        if(life.seat||Math.hypot(p.x-x,p.z-z,p.y-first.y)>.001)continue
        target.positions=q.positions
        target.via=chain
        queue.push(target)
      }
    }
    return direct
  }finally{phys.furniture=last}
}
