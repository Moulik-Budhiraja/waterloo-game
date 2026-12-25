import {Euler,Vector3 as V} from 'three'
import {Body,dt} from '../physics-and-ragdoll/body.ts'
import {lookup,properties,type Load,type HandlingRow} from './rows.ts'
import {initial,solve,type Surface,type Control} from './model.ts'

export function loads(r:HandlingRow,load?:Load[]|number|boolean){
  if(Array.isArray(load))return load
  if(!load)return []
  const bus=r.curve==='diesel'
  return [{id:'payload',kg:typeof load==='number'?load:bus?3000:800,
    at:[0,bus?1.45:1.15,(bus?3.3:3.4)-r.wb/2]} satisfies Load]
}
export function bench(name:string,{load,surface}:{load?:Parameters<typeof loads>[1],surface?:Surface}={}){
  const r=lookup(name)
  if(!r)throw Error('unknown row')
  const props=properties(r,loads(r,load))
  const run=(kmh:number,input:Control,seconds:number,drop=0)=>{
    const b=new Body({owner:'pad',id:name,parts:[{id:'chassis',shape:{kind:'box',half:[1,.6,2]}}],
      position:[props.centre[0],props.centre[1]+drop,props.centre[2]],velocity:[0,0,-kmh/3.6],
      mass:props.mass,massProperties:props},1)
    const s=initial(r,kmh/3.6),e=new Euler()
    const yaw:number[]=[]
    let top=0,t50=0,t100=0,dive=0,roll=0,corner=0,contact=0,settle=0
    for(let i=1;i<=seconds/dt;i++){
      const t=i*dt
      const result=solve(r,props.centre,s,b,(hub,radius=.34)=>hub.y>radius+.2?undefined:{
        point:new V(hub.x,0,hub.z),normal:new V(0,1,0),part:'pad',world:'pad',compression:.2+radius-hub.y},input,surface)
      b.acceleration.fromArray(result.force).divideScalar(b.mass);b.acceleration.y-=9.81
      b.torque.fromArray(result.torque??[0,0,0])
      for(const wheel of result.samples)if(wheel){
        const f=new V(...wheel.force)
        b.acceleration.addScaledVector(f,1/b.mass)
        b.torque.add(new V(...wheel.point).sub(b.p).cross(f))
      }
      b.advance(dt)
      const speed=Math.hypot(b.v.x,b.v.z)*3.6
      top=Math.max(top,speed)
      if(speed>=50&&!t50)t50=t
      if(speed>=100&&!t100)t100=t
      e.setFromQuaternion(b.q,'YXZ')
      dive=Math.max(dive,-e.x*180/Math.PI)
      if(!s.airborne&&!contact)contact=t
      if(contact&&Math.abs(b.p.y-props.centre[1])>.02)settle=t-contact
      if(input.steer){
        yaw.push(Math.abs(b.w.y))
        if(t>seconds-3){
          roll+=Math.abs(e.z)*180/Math.PI*dt/3
          corner+=Math.abs(b.w.y)*speed/3.6/9.81*dt/3
        }
      }
      if(input.brake&&!drop&&speed<.05)break
    }
    const response=yaw.findIndex(y=>y>=.63*yaw[yaw.length-1])*dt
    return {t50,t100,top,dive,roll,corner,settle,response,distance:props.centre[2]-b.p.z}
  }
  const {top,t50,t100}=run(0,{throttle:1},90)
  const {roll,corner}=run(50,{steer:1,hold:50},8),stop=run(50,{brake:1},15)
  return {top,t50,t100,roll,corner,dive:stop.dive,stop50:stop.distance,stop100:run(100,{brake:1},20).distance,
    response:run(50,{steer:.3,hold:50},4).response,settle:run(0,{brake:1},5,1).settle}
}
