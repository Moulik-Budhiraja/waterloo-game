import {PerspectiveCamera,Quaternion,Vector3} from 'three'
import type {Inspection} from './actions.ts'
import {clamp,lerp,smooth} from './geo.ts'
import type {Physics,Walker} from './physics.ts'

// Close inspection uses the display already in the scene. Preserve the
// player’s usual camera controls and arm so the return is reversible.
export class CloseView {
  private target?:Inspection
  private time=0
  private phase=0
  private start=new Vector3()
  private lens=new Vector3()
  private rotation=new Quaternion()
  private tilt=new Quaternion()
  blend=0
  get dismiss(){return this.time>0?this.target?.dismiss:undefined}
  look(target:Inspection,p:Walker){
    this.target=target
    this.start.set(p.x,p.y,p.z)
    this.time=target.seconds??8
  }
  release(){this.time=0}
  clear(){
    this.target=undefined
    this.time=this.phase=this.blend=0
  }
  view(dt:number,p:Walker,physics:Physics,camera:PerspectiveCamera,normal:number){
    const target=this.target
    if(!target)return normal
    const travel=Math.hypot(p.x-this.start.x,p.y-this.start.y,p.z-this.start.z)
    if(travel>1.23){this.clear();return normal}
    if(travel>.105||!p.grounded)this.release()
    this.time-=dt
    this.phase=clamp(this.phase+dt*(this.time>0?2.95:-4.45),0,1)
    if(!this.phase&&this.time<=0){this.clear();return normal}
    this.blend=smooth(0,1,this.phase)
    const {x,y,z,yaw,width,height,pitch=0}=target
    // In portrait leave room for the action button below the display.
    const span=Math.max(height*1.36,width*1.126/camera.aspect)
    const distance=clamp(span*.653,.82,2.16)
    const fov=clamp(360/Math.PI*Math.atan(span/(2*distance)),34,77)
    const horizontal=distance*Math.cos(pitch)
    const eye=this.lens.set(x+Math.sin(yaw)*horizontal,y+Math.sin(pitch)*distance,z+Math.cos(yaw)*horizontal)
    const arc=physics.viewCast?.(p.x,p.y+1.37,p.z,eye.x,eye.y,eye.z)??1
    if(arc<1){this.clear();return normal}
    // Approach through the player's eye position, along the same clear
    // segment used by the normal boom before turning toward the display.
    const amount=this.blend
    if(amount<.65){
      camera.position.lerp(eye.set(p.x,p.y+1.37,p.z),amount/.65)
    }else{
      camera.position.set(p.x,p.y+1.37,p.z).lerp(eye,(amount-.65)/.35)
    }
    this.rotation.setFromAxisAngle(up,yaw)
    if(pitch)this.rotation.multiply(this.tilt.setFromAxisAngle(right,-pitch))
    camera.quaternion.slerp(this.rotation,amount)
    return lerp(normal,fov,amount)
  }
}
const up=new Vector3(0,1,0),right=new Vector3(1,0,0)
