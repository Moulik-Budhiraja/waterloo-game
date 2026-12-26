import {dt} from '../physics-and-ragdoll/body.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import {cast,span,type Contact} from '../player-controller/cast.ts'
import {project,type Vector} from '../player-controller/drive.ts'
import {filter,floorAt,roof,same} from '../player-controller/support.ts'
import {atFlight,fence} from '../player-controller/sweep.ts'
import type {AirMove,AirSweep} from '../player-controller/step.ts'

const g=15.8
const zero:Vec=[0,0,0]
export const rise=(vy:number,t:number)=>(vy-g*t/2)*t
export const descent=(vy:number,height:number)=>(vy+Math.sqrt(Math.max(0,vy*vy+2*g*height)))/g

export function liftFor(run:boolean,direction:Vector,accepted:Vec){
  const {x,z}=direction,length=Math.hypot(x,z)
  return run&&length>0&&(accepted[0]*x+accepted[2]*z)/length>=4?6.32:5.55
}

// A newly closed door may be tangent before the first steering impulse.
// Only constrain motion into the touching plane, never a nearby free run.
export function departure(q:AirMove,accepted:Vec,planes:Vector[]){
  const v=project({x:accepted[0],z:accepted[2]},planes)
  return liftFor(q.input.run,q.target,[v.x,0,v.z])
}

// Refine the chord hit against its supporting plane using the actual
// parabola. The first entering root is stable even for near-vertical walls.
function crossing(speed:number,normalY:number,offset:number,limit:number){
  const root=Math.sqrt(Math.max(0,speed*speed-2*g*normalY*offset))
  const denominator=speed-root
  return Math.min(limit,Math.max(0,denominator?2*offset/denominator:0))
}

export function trajectory(carriage:Vec=zero,vertical=0):AirSweep{
  return (p,phys,service,target,shape,walkOff)=>{
    const contacts:Contact[]=[]
    const planes:Vector[]=[]
    const k=1-Math.exp(-4*dt)
    let drift={x:carriage[0],z:carriage[2]}
    let velocity={x:p.vx-drift.x,z:p.vz-drift.z}
    velocity.x+=(target.x-velocity.x)*k
    velocity.z+=(target.z-velocity.z)*k
    p.vy+=vertical
    const height=span(shape)
    const startY=p.y,startVy=p.vy
    let elapsed=0,lip=false,clearedRim=false
    // Never steer twice. Split at apex and re-sweep only the remaining
    // time after a wall, lip or soffit. Cap each chord's sag below 0.04 mm.
    for(let i=0;i<8&&elapsed<dt-1e-12;i++){
      const {x,y,z,vy}=p
      // With no lateral motion the entire rising or falling path is a
      // straight segment. One cast to the apex or endpoint is exact.
      const dx=velocity.x+drift.x,dz=velocity.z+drift.z
      const verticalOnly=dx===0&&dz===0
      const h=Math.min(dt-elapsed,verticalOnly?dt:dt/2,vy>1e-10?vy/g:Infinity)
      const move={x:dx*h,z:dz*h}
      const bounded=verticalOnly?move:fence(phys,p,move)
      if(bounded.x!==move.x)drift.x=velocity.x=0
      if(bounded.z!==move.z)drift.z=velocity.z=0
      // Once constrained to a convex nose, take the next short chord
      // tangent to it. Applying gravity into the same plane immediately
      // would return a zero-time hit forever, suspending the walker.
      const tangent=lip
      lip=false
      const u=x+bounded.x,w=z+bounded.z,dy=tangent?vy*h:rise(vy,h)
      const vx=bounded.x/h,vz=bounded.z/h
      const from:Vec=[x,y,z],to:Vec=[u,y+dy,w]
      const hit=cast(service,from,to,filter(false),shape).find(b=>!atFlight(phys,b))
      let t=h,face=hit
      if(hit){
        const [a,b,c]=hit.normal
        t=crossing(vx*a+vy*b+vz*c,b,(bounded.x*a+dy*b+bounded.z*c)*hit.fraction,h)
      }
      // Authored room ceilings can be supplied by the plan alone.
      const ceiling=roof(phys,u,y,w)-height
      if(dy>0&&y+dy>=ceiling){
        const at=crossing(-vy,-1,Math.min(0,y-ceiling),h)
        if(at<t||!hit){
          t=at
          face={body:{owner:'world',id:'soffit',generation:0},part:'soffit',level:0,
            material:'hard',point:[u,ceiling+height,w],normal:[0,-1,0],fraction:t/h}
        }
      }
      // Terrain, steps and registered floors share controller support
      // selection. A cap brushing the departing lip is not a new top.
      if(dy<0&&!phys.swimmable(u,w)){
        const floor=floorAt(phys,service,p,u,w)
        if(y+dy<=floor.y+1e-9&&floor.y<=y+.001){
          const [a,b,c]=floor.normal
          const slope=b>1e-8?(vx*a+vz*c)/b:0
          const at=crossing(vy+slope,1,floor.y-y+slope*h,h)
          if(at<=t+1e-7){
            p.x=x+vx*at;p.z=z+vz*at
            p.y=verticalOnly?floor.y:floorAt(phys,service,p).y
            p.vy=vy-g*at;p.vx=velocity.x+drift.x;p.vz=velocity.z+drift.z
            return {contacts,fraction:(elapsed+at)/dt}
          }
        }
      }
      elapsed+=t
      p.x=x+vx*t;p.z=z+vz*t;p.y=y+(tangent?vy*t:rise(vy,t));p.vy=vy-g*t
      if(!face)continue
      const [a,b,c]=face.normal
      const inward=Math.max(0,-(a*vx+b*p.vy+c*vz))
      if(b>0&&p.vy<=0){
        const top=floorAt(phys,service,p)
        if(Math.abs(p.y-top.y)<.001){
          p.y=top.y;p.vx=vx;p.vz=vz
          return {contacts,fraction:elapsed/dt}
        }
        // Continue out over the convex upper edge without planting or
        // re-arming grace while the sole pivot is beyond its footprint.
        if(a*vx+c*vz>0){
          if(walkOff&&same(face,walkOff)&&Math.abs(face.point[1]-p.launchY)<1e-6){
            if(inward>0)clearedRim=true
          }else walkOff=undefined
          p.vy+=inward/b;lip=true;continue
        }
      }
      contacts.push({...face,at:[p.x,p.y,p.z],fraction:elapsed/dt,speed:inward,blocked:inward*(dt-elapsed)})
      if(Math.abs(b)>.999999){
        p.vy=0
      }else if(Math.abs(b)<1e-7){
        planes.push({x:a,z:c})
        velocity={...project(velocity,planes)};drift={...project(drift,planes)}
      }else{
        velocity.x+=inward*a;velocity.z+=inward*c;p.vy+=inward*b
      }
    }
    // The outgoing tangent clears the old static rim. It must not give
    // the next solve a lift or store gravity for distance we never fell.
    if(clearedRim&&walkOff&&!contacts.length&&startVy<=0&&p.y<=startY)
      p.vy=-Math.sqrt(startVy*startVy+2*g*(startY-p.y))
    p.vx=velocity.x+drift.x;p.vz=velocity.z+drift.z
    return {contacts}
  }
}
