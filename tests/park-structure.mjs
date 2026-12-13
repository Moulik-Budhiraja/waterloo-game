import {navigation} from './world.mjs'
import {stairProgress} from '../src/physics.ts'

// Slice the rendered triangles at shin, chest and head height. Every
// intersection with the reachable floor needs collision coverage. Cutting
// the triangles also catches a large wall with both ends inside other walls.
export function clearFloor(room,map=navigation(room,.184)){
  const {positions:p,indices}=room.m
  const errors=[]
  for(let i=0;i<indices.length;i+=3){
    const tri=[3*indices[i],3*indices[i+1],3*indices[i+2]]
    const low=Math.min(...tri.map(q=>p[q+1])),high=Math.max(...tri.map(q=>p[q+1]))
    for(const y of [.591,1.336,1.651]){
      if(y<low||y>high)continue
      const line=[]
      for(let k=0;k<3;k++){
        const a=tri[k],b=tri[(k+1)%3]
        if((p[a+1]>y)===(p[b+1]>y))continue
        const f=(y-p[a+1])/(p[b+1]-p[a+1])
        line.push([p[a]+(p[b]-p[a])*f,p[a+2]+(p[b+2]-p[a+2])*f])
      }
      if(line.length!==2)continue
      const [[x0,z0],[x1,z1]]=line
      const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/.123))
      for(let j=0;j<=n;j++){
        const x=x0+(x1-x0)*j/n,z=z0+(z1-z0)*j/n
        if(map.component([x,z])!==map.main)continue
        const [u,v]=room.world(x,z)
        if(room.barriers.blocked(u,room.y+.137,v,.23,1.614))continue
        if(room.stairs.some(stair=>{
          const t=stairProgress(stair,u,v)
          if(t===undefined)return false
          // A stacked room can include both the steps underfoot and a
          // roof light above the lower end, several metres below this floor.
          const clearance=room.y+y-(stair.y+stair.rise*t)
          return clearance<=.195||clearance>1.864
        }))continue
        errors.push([+x.toFixed(3),y,+z.toFixed(3)])
        break
      }
    }
  }
  return errors
}
