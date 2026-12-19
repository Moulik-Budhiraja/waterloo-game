import {fists} from './fist.ts'
import {Vector3} from 'three'
import {clamp,lerp,smooth,wrap} from '../../geo.ts'
import {reach} from '../../gestures.ts'
import {inReach} from '../../encounters.ts'
import type {Connections} from '../../connections.ts'
import type {Person} from '../../people.ts'
import {Jab} from './jab.ts'

export function punching(city:Connections,avatar:Person,blocked:()=>boolean){
  const {p,cam,crowd,life}=city
  const close=fists(avatar)
  const direction=new Vector3(),endpoint=new Vector3()
  const jab=new Jab(p,()=>{
    const rayOrigin=cam.camera.position
    cam.camera.getWorldDirection(direction)
    const horizontal=Math.hypot(direction.x,direction.z)
    const distance=((p.x-rayOrigin.x)*direction.x+(p.z-rayOrigin.z)*direction.z+horizontal)/(horizontal*horizontal)
    endpoint.copy(rayOrigin).addScaledVector(direction,distance)
    return {rayOrigin,direction,endpoint}
  })
  const allowed=()=>!blocked()&&!city.otherDuty()&&!city.open&&!city.out&&!city.drive.car&&
    !life.product&&!life.motion&&!life.reading&&!life.seat&&!life.isFolding&&p.grounded&&!p.mantle&&!p.swimming&&
    !city.satchels.move&&p.elapsed-crowd.encounters.hurt>=.43&&!!avatar.bones.HandR&&!!avatar.bones.HandL
  let heading=0
  jab.subscribe(event=>{
    if(event.type==='swing')heading=cam.yaw
  })
  return {
    qa:{get snapshot(){return jab.snapshot},subscribe:jab.subscribe.bind(jab)},
    get active(){return jab.active},
    get driving(){return jab.driving},
    press(ms:number){
      jab.advance(ms)
      if(jab.active)return
      // Resident contact and in-flight satchel transfers still own their existing actions.
      if(city.satchels.move)return city.punch({x:0,y:0,pad:0})
      if(!allowed()||p.elapsed-city.strike<.48)return
      if(crowd.selected.some(r=>!r.seat&&r.actor?.person.group.visible&&inReach(p,cam.yaw,r)&&life.visible(p,crowd.phys,r.x,r.y,r.z))){
        return city.punch({x:0,y:0,pad:0})
      }
      if(jab.press(ms))city.strike=ms/1000
    },
    release(ms:number){jab.release(ms)},
    cancel(ms:number,reset=false){
      if(jab.active)city.strike=-10
      jab.cancel(ms,reset)
    },
    update(dt:number){
      const ms=p.elapsed*1000
      if(jab.pose&&!allowed())this.cancel(ms,true)
      jab.advance(ms)
      const pose=jab.pose
      if(!pose){close(0,0);return}
      const {age,weight}=pose
      const turn=4*Math.PI*Math.min(dt,Math.max(0,(240-age)/1000+dt))
      if(jab.active&&turn){
        p.heading+=clamp(wrap((pose.endpoint?heading:cam.yaw)-p.heading),-turn,turn)
        avatar.group.rotation.y=p.heading
      }
      const guard=weight*smooth(0,140,age)*smooth(590,350,age)
      const grip=weight*smooth(0,105,age)*smooth(575,380,age)
      close(grip,crowd.encounters.carrying===undefined?grip:0)
      const drive=smooth(140,240,age)*smooth(480,240,age)
      const twist=weight*smooth(105,224,age)*smooth(535,240,age)*Math.PI/12
      avatar.bones.Chest.rotation.y+=twist
      avatar.bones.Head.rotation.y-=twist*.7
      if(crowd.encounters.carrying===undefined)reach(avatar,false,-.21,1.49,-.23,guard)
      if(pose.endpoint)avatar.group.worldToLocal(endpoint.copy(pose.endpoint))
      else endpoint.set(0,1.36,-.215)
      const y=clamp(endpoint.y,.8,1.75)
      reach(avatar,true,lerp(.24,endpoint.x,drive),lerp(1.36,y,drive),lerp(-.215,endpoint.z,drive),guard)
    }
  }
}
