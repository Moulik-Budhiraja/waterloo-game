import * as T from 'three'
import {local} from './geo.ts'
import type {Ground} from './height.ts'

// Preserve the rigid body and move each wheel as a unit along its suspension.
export function suspension(g:T.BufferGeometry,ground:Pick<Ground,'at'>){
  const p=g.getAttribute('position'),wheel=g.getAttribute('_wheel')
  const rest=Float32Array.from({length:p.count},(_,i)=>p.getY(i))
  const groups=Array.from({length:4},()=>[] as number[])
  for(let i=0;i<p.count;i++)if(wheel.getX(i))groups[wheel.getX(i)-1].push(i)
  // Sample the actual contact patches, including different tracks and wheelbases.
  const patches=groups.map(indices=>{
    const tread=indices.filter(i=>rest[i]<.005)
    const middle=(values:number[])=>(Math.min(...values)+Math.max(...values))/2
    if(!tread.length)throw Error('Missing tire contact patch')
    return [middle(tread.map(i=>p.getX(i))),middle(tread.map(i=>p.getZ(i)))]
  }).sort((a,b)=>a[1]-b[1]||a[0]-b[0])
  const [[lf,f],[rf],[lr,r],[rr]]=patches
  const point=new T.Vector3()
  return ([x,,z,a]:number[])=>{
    const h=(u:number,v:number)=>ground.at(...local(x,z,a,u,v))
    const front=h(lf,f)+h(rf,f)
    const rear=h(lr,r)+h(rr,r)
    const cross=(h(rf,f)-h(lf,f))/(rf-lf)+(h(rr,r)-h(lr,r))/(rr-lr)
    const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(
      -Math.atan2(rear-front,2*(r-f)),a,Math.atan2(cross,2),'YXZ')).setPosition(x,(front+rear)/4,z)
    for(const group of groups){
      let offset=0
      // Reproject after moving, since the local up axis is slightly inclined.
      for(let pass=0;pass<3;pass++){
        let gap=Infinity
        for(const i of group){
          if(rest[i]>.1)continue
          point.set(p.getX(i),rest[i]+offset,p.getZ(i)).applyMatrix4(matrix)
          gap=Math.min(gap,point.y-ground.at(point.x,point.z))
        }
        offset-=gap/matrix.elements[5]
      }
      for(const i of group)p.setY(i,rest[i]+offset)
    }
    p.needsUpdate=true
    return matrix
  }
}
