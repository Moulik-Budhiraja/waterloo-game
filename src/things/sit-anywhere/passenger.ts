import type {ActionPoint} from '../../actions.ts'
import type {Life} from '../../life.ts'
import type {Physics} from '../../physics.ts'
import {local} from '../../geo.ts'
import {arc,supports} from './bench.ts'

type Position={x:number,y:number,z:number}
// Transit.tick and route13 already move the rider. Only carry the operation's
// private anchors here. ION gives the current aisle on the articulated section.
export function passenger(point:ActionPoint,from:Position,life:Life,phys:Physics){
  const aisle=point.aisle?.()
  const base={x:point.x,y:point.y,z:point.z,a:point.seat!}
  const stance=aisle??{x:from.x,y:from.y,z:from.z}
  for(const q of [point,point.left,point.right]){
    if(!q)continue
    supports.set(q,{
      profile:'flip',stance,hip:{x:q.x,y:q.y+.461,z:q.z},
      valid:()=>q.radius>=0&&(q.aisle?!!phys.riding&&!!life.ride?.points.at(q.x,q.z)?.includes(q):
        !!phys.streetActivity?.points.at(q.x,q.z)?.includes(q)),
      clear:(a,b)=>{
        // The cabin owner already refines seat backs. Keep solid walls,
        // doors and the return aisle blocking the crossing.
        const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.08)||1
        for(let i=0;i<=n;i++){
          const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
          if(phys.blocked(x,q.y+.84,z,.12,.31,true))return false
        }
        return true
      }
    })
  }
  return {advance(anchors:Position[],dt:number){
    const angle=arc(point.seat!-base.a)
    const velocity={x:0,y:0,z:0}
    for(const axis of ['x','y','z'] as const)if(dt)velocity[axis]=(point[axis]-base[axis])/dt
    for(const v of anchors){
      const [x,z]=local(point.x,point.z,angle,v.x-base.x,v.z-base.z)
      v.x=x;v.z=z;v.y+=point.y-base.y
    }
    Object.assign(base,{x:point.x,y:point.y,z:point.z,a:point.seat!})
    return {velocity,angle}
  }}
}
