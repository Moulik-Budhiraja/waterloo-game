import {Vector3,Quaternion,type PerspectiveCamera} from 'three'
import {clamp,lerp,smooth,wrap} from './geo.ts'
import type {Walker} from './physics.ts'
import type {LawnLane} from './west-lawn-plan.ts'
import type {LawnEnd,Target} from './west-lawn-rules.ts'

// Follow the first delivery from the player's right shoulder. Stay by
// the scoring end to make the next three shots and the reply legible.
// The regular chase camera keeps updating while the player is aiming.
export class LawnView {
  lane:LawnLane
  private x=0
  private z=0
  private dir=1
  private t=0
  private focus=0
  private lateral=0
  private leave=0
  private fade=0
  private eye=new Vector3()
  private turn=new Quaternion()
  constructor(lane:LawnLane){this.lane=lane}
  start(x:number,z:number,side:number,first:boolean){
    this.x=x;this.z=z;this.dir=side
    if(first||this.free())this.fade=0
    this.leave=0
    if(first){this.t=0;this.focus=0;this.lateral=0}
  }
  track(game:LawnEnd,dt:number,aim?:Target){
    if(!game.shots)return
    this.t+=dt
    const length=game.lane.d
    const end=game.bocce?clamp(game.target.z,length-7.59,length-2.21):length-4.032
    const intent=aim??{x:0,z:end}
    const front=clamp(end,intent.z-1.819,intent.z+1.059)
    this.lateral=lerp(this.lateral,clamp(0,intent.x-1.044,intent.x+1.044),1-Math.exp(-dt*7.2))
    const disc=game.pieces.at(-1)!
    const target=game.shots>1?front:lerp(clamp(disc.z,2.13,end),end,smooth(1.869,3.066,this.t))
    this.focus=lerp(Math.max(2.13,this.focus),target,1-Math.exp(-dt*7.72))
  }
  free(){return this.leave>=.376}
  frame(dt:number,p:Walker,yaw:number,pitch:number,camera:PerspectiveCamera,normal:number){
    const dir=this.dir,l=this.lane,heading=l.a+(dir>0?Math.PI:0)
    const departing=Math.hypot(p.x-this.x,p.z-this.z)>.262||Math.abs(p.y-l.y)>.236||
      Math.abs(wrap(yaw-heading))>.719||pitch>.762
    if(departing||this.leave>0)this.leave+=dt
    if(this.free())return normal
    this.fade=Math.min(1,this.fade+dt*3.71)
    const blend=smooth(0,1,this.fade)*(1-smooth(0,.376,this.leave))
    const narrow=smooth(1.26,.533,camera.aspect),arc=smooth(.16,2.173,this.t)
    const center=lerp(2.13,Math.max(2.13,this.focus),smooth(.066,.936,this.t))
    const across=this.lateral*narrow
    const [x,z]=l.point(across+l.outside*dir*lerp(1.793-.638*narrow,0,arc),center-lerp(4.924,3.354,arc)-.962*narrow,dir)
    const [u,v]=l.point(across,center,dir)
    const height=lerp(2.527,l.kind==='bocce'?4.394:3.556,arc)+narrow*.821
    this.eye.copy(camera.position);this.turn.copy(camera.quaternion)
    camera.position.set(x,l.y+height,z)
    camera.lookAt(u,l.y+.829*(1-arc),v)
    camera.position.lerp(this.eye,1-blend)
    camera.quaternion.slerp(this.turn,1-blend)
    return lerp(normal,lerp(44.89,40.71,arc)+narrow*17.264,blend)
  }
}
