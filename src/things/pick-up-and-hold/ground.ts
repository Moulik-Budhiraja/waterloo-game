import {local,nearLine} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import {mounts} from '../door-handling/mounts.ts'
import {boardingFloor} from '../../terminal-plan.ts'

const walking=new Set(['foot','bike'])
// Distance along and out from a frame at x, z, as its builders measure them.
const from=(d:{x:number,z:number},yaw:number,x:number,z:number)=>local(0,0,-yaw,x-d.x,z-d.z).map(Math.abs)
/** Whether an item `r` wide can be left standing at x, z: level floor that is in nobody's
 * vehicle, lane, parking bay, doorway or lift. `landing` looks for walls and furniture. */
export function clearGround({physics:phys,city,rooms,controls}:Context,x:number,z:number,y:number,r:number){
  const {plan}=phys,room=rooms.active
  if(phys.riding||phys.passage||controls.activity?.read().support||city.passage?.support||city.drive.car||
    phys.carFloor?.(x,z)!==undefined||!phys.current&&boardingFloor(x,z,y)!==undefined)return false
  const flight=phys.flightAt(x,z,y)
  if(flight&&Math.abs(flight.y-y)<1)return false
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    if(!(Math.abs(phys.height(x+r*Math.cos(a),z+r*Math.sin(a))-y)<=.12))return false
  }
  if(plan.entries.at(x,z)?.some(d=>{
    const [u,v]=from(d,d.yaw,x,z)
    return u<d.w/2+.3+r&&v<1.5+r
  })||phys.homeDoors?.blocked(x,y+.08,z,r+.9,1.5))return false
  if(room){
    const at=room.toRoom([x,z])
    return room.inside(...at,Math.min(r,.3))&&!room.entrances.some(d=>Math.hypot(at[0]-d[0],at[1]-d[1])<1.5+r)&&
      !room.elevators.some(d=>Math.hypot(x-d.x,z-d.z)<1.9+r)&&
      !mounts(room).some(({at:d,width})=>{
        const [u,v]=from(d,d.yaw,x,z)
        return Math.abs(d.y-y)<1&&u<width/2+.15+r&&v<1+r
      })
  }
  return !plan.at(x,z)&&!plan.roads.at(x,z)?.some(s=>!walking.has(s.type)&&!s.sky&&nearLine(x,z,s.p,s.w/2+r))&&
    !plan.data.streets.some(s=>s.type==='rail'&&nearLine(x,z,s.p,s.w/2+r+.6))&&
    !plan.data.parking?.some(b=>{
      const [u,v]=local(0,0,-b.a,x-b.p[0],z-b.p[1])
      return u>-r&&u<b.n*b.w+r&&Math.abs(v)<(b.paired?b.d:b.d/2)/Math.cos(b.skew??0)+r
    })
}
