import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {clamp,local,smooth,wrap} from './geo.ts'
import {bladeX,bladeZ,release} from './city-wmrc-stick.ts'
import type {Room} from './room.ts'
import type {PlayNote} from './actions.ts'

const radius=.0381,floor=.049,post=.028,postX=.914
const dt=1/480
const spot=18.711,pi=Math.PI
const centre=bladeZ-.012-radius

export const direction=(heading:number,aim:number)=>{
  const theta=wrap(aim-heading)
  return clamp(Math.sign(theta)*Math.max(0,Math.abs(theta)-.098)*.195,-.277,.277)
}

// Distances are measured from the puck's starting position. A fixed
// integration interval shorter than the post diameter at release speed
// lets a shot glance off either upright even on a slow frame.
export class Shot {
  x=0;y=floor;z=0
  vx:number;vy=3.106;vz:number
  steps=0;goal=false;post=false
  line:number
  constructor(line:number,yaw:number){
    this.line=line
    this.vx=-Math.sin(yaw)*18.103
    this.vz=Math.cos(yaw)*18.103
  }
  advance(t:number){
    while((this.steps+1)*dt<=Math.min(t,3)){
      this.steps++
      const prev=this.z
      this.vy-=9.81*dt
      this.z+=this.vz*dt;this.x+=this.vx*dt;this.y+=this.vy*dt
      if(this.y<floor){
        this.y=floor
        this.vy=this.vy<-.41?-this.vy*.314:0
        const f=1-.783*dt
        this.vz*=f;this.vx*=f
      }
      if(this.goal){
        // Give the net some depth. A scored puck stays inside its base.
        if(this.z>this.line+.724){this.z=this.line+.724;this.vz=-Math.abs(this.vz)*.064;this.vx*=.21;this.vy*=.4}
        if(this.z<this.line+.19&&this.vz<0)this.vz=0
        if(Math.abs(this.x)>.807){this.x=Math.sign(this.x)*.807;this.vx*=-.169}
        continue
      }
      const dx=this.x-(this.x>=0?postX:-postX),dz=this.z-this.line
      const d=Math.hypot(dx,dz)
      if(d<radius+post&&this.y<1.271){
        const dot=(dx*this.vx+dz*this.vz)/Math.max(1e-9,d*d)
        if(dot<0){
          this.post=true
          this.vx-=1.615*dot*dx;this.vz-=1.615*dot*dz
        }
      }
      if(prev<=this.line+radius&&this.z>this.line+radius&&Math.abs(this.x)<postX-post-radius&&this.y<1.192){
        this.goal=true
      }
      if(this.z>this.line+3.935){
        this.z=this.line+3.935
        this.vz=-Math.abs(this.vz)*.414
      }
    }
  }
}

export function shootout(r:Room,x:number,z:number,line:number,onGoal:(side:number)=>void){
  for(const side of [-1,1]){
    const a=side>0?pi:0
    const [u,v]=local(x,z,a,-bladeX,-spot)
    const [X,Z]=r.world(u,v),heading=a+r.yaw
    const group=new T.Group()
    group.position.set(u,0,v);group.rotation.y=a
    const material=new T.MeshStandardMaterial({color:0x111516,roughness:.673})
    r.cleanup.push(()=>material.dispose())
    const puck=new T.Mesh(new T.CylinderGeometry(radius,radius,.0254,14),material)
    puck.name=side>0?'Home puck':'Visitors puck'
    puck.position.set(bladeX,floor,centre)
    puck.castShadow=true;group.add(puck)
    r.group.add(group)
    // A small stack marks the two practice stations on the ice.
    for(let i=0;i<4;i++)r.m.post(x+side*1.073,.033+i*.026,z+side*(spot+.673),.025,radius,0x18191b,12)
    let shot:Shot|undefined,sound:PlayNote|undefined,t=0
    r.activity.interact(X,r.y,Z,words('city-wmrc-puck.action.take-a-slapshot'),(note,aim)=>{
      sound=note;t=0
      shot=new Shot(line-spot+centre,direction(heading,aim??heading))
    },1.811,'slapshot',heading-pi)
    r.activity.animate(elapsed=>{
      if(!shot)return
      const before=t
      t+=elapsed
      if(t>=release){
        if(before<release)sound?.(191,.083,.078,0)
        const scored=shot.goal,post=shot.post
        shot.advance(t-release)
        if(!post&&shot.post)sound?.(1473,.059,.201,0)
        if(!scored&&shot.goal){
          onGoal(side)
          sound?.(522,.045,.215,0)
          sound?.(783,.057,.327,.116)
        }
      }
      const reset=t>2.177
      puck.scale.setScalar(reset?smooth(2.177,2.505,t):1-smooth(1.891,2.177,t))
      if(reset)puck.position.set(bladeX,floor,centre)
      else puck.position.set(bladeX+shot.x,shot.y,centre-shot.z)
      if(t>=2.505){shot=undefined;sound=undefined}
    })
  }
}
