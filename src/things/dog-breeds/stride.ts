import {Vector3,MathUtils} from 'three'
import {local} from '../../geo.ts'
import {sample,type Stroll} from '../../paths.ts'
import type {WalkFrame} from '../../dog-walk.ts'
import type {Physics} from '../../physics.ts'
import type {fit} from './skin.ts'

type Skin=ReturnType<typeof fit>
function score(s:Skin,speed:number){
  const gait=speed<=s.p.walk?'walk':speed<=2*s.p.walk?'trot':'gallop'
  const [beats,duty,nominal]=s.p.scores[gait]
  return {gait,beats,duty,period:Math.min(nominal,s.p.H/(speed*duty))}
}

// Integrate the actual offset path. Its speed differs from the person's both
// at bends and during the two in-place turns. Never replay a world lifetime.
export function cycle(s:Skin,route:Stroll,lead:number){
  const duration=2*(route.span/route.speed+2.7),n=Math.ceil(duration*120),dt=duration/n
  const m={...route,time:0},phases=new Float64Array(n+1)
  function point(t:number){
    sample(m,t)
    return local(m.x,m.z,m.a,-.76,-lead)
  }
  let [x,z]=point(0)
  for(let i=1;i<=n;i++){
    const [u,v]=point(i*dt),speed=Math.hypot(u-x,v-z)/dt
    phases[i]=phases[i-1]+(speed>1e-7?dt/score(s,speed).period:0)
    x=u;z=v
  }
  return (time:number)=>{
    const turns=Math.floor(time/duration),index=(time-turns*duration)/dt,i=Math.min(n-1,Math.floor(index))
    return turns*phases[n]+MathUtils.lerp(phases[i],phases[i+1],index-i)
  }
}

export function stride(s:Skin,phys:Physics,first:WalkFrame){
  const {root,p}=s,phaseAt=cycle(s,first.route,first.c.lead)
  let previous:WalkFrame|undefined,phase=0,speed=0
  const feet=s.legs.map(leg=>({leg,at:new Vector3(),start:new Vector3(),locked:false,progress:0}))
  const floor=(v:Vector3)=>v.setY(phys.plan.floor(v.x,v.z))
  return (f:WalkFrame)=>{
    const dt=previous?f.elapsed-previous.elapsed:0
    const fresh=!previous||dt<0||dt>.25
    const dx=previous?f.x-previous.x:0,dz=previous?f.z-previous.z:0
    const wasMoving=speed>1e-6
    if(fresh){
      phase=phaseAt(f.elapsed+f.route.time)%1
      speed=f.route.speed*f.route.moving
    }else if(dt>0)speed=Math.hypot(dx,dz)/dt
    const {gait,beats,duty,period}=score(s,speed),moving=speed>1e-6
    const step=moving&&!fresh?dt/period:0
    phase=(phase+step)%1
    root.position.set(f.x,f.y,f.z)
    root.rotation.y=f.a
    s.body(phase,moving?1:0,moving?(gait==='gallop'?1:gait==='trot'?.32:0):0)
    const travel=new Vector3(dx,0,dz)
    if(fresh)travel.set(Math.sin(f.a),0,Math.cos(f.a)).multiplyScalar(speed)
    else if(dt>0)travel.divideScalar(dt)
    for(const [i,foot] of feet.entries()){
      const {leg,at,start}=foot,origin=floor(leg.offset.clone().applyQuaternion(root.quaternion).add(root.position))
      const age=(phase+1-beats[i])%1
      if(fresh){
        at.copy(origin);foot.locked=true;foot.progress=0
        if(moving&&age>=duty){
          at.copy(floor(origin.clone().addScaledVector(travel,-period*duty/2)))
          foot.progress=(age-duty)/(1-duty)
          foot.locked=false
          start.copy(at)
        }
      }
      if(!moving){
        if(!foot.locked){
          if(wasMoving){start.copy(at);foot.progress=0}
          foot.progress=Math.min(1,foot.progress+dt*10)
          at.lerpVectors(start,origin,MathUtils.smoothstep(foot.progress,0,1))
          foot.locked=foot.progress>=1
        }
      }else if(age<duty){
        if(!foot.locked||fresh||age<step){
          at.copy(floor(origin.clone().addScaledVector(travel,period*(duty/2-age))))
          foot.locked=true
        }
      }else{
        if(foot.locked){start.copy(at);foot.locked=false;foot.progress=0}
        const t=foot.progress=Math.min(1,foot.progress+(1-foot.progress)*step/(1-age+step))
        const end=floor(origin.clone().addScaledVector(travel,period*(1+duty/2-age)))
        at.lerpVectors(start,end,MathUtils.smoothstep(t,0,1))
        at.y+=.1*p.H*16*t*t*(1-t)*(1-t)
      }
      // A sudden defensive pivot can take a foot past its physical reach.
      if(leg.anchor().distanceTo(at)>leg.reach){at.copy(origin);foot.locked=true}
      leg.solve(at,foot.locked?0:Math.sin(Math.PI*foot.progress))
    }
    previous=f
    return {phase,gait:moving?gait:'rest',sockets:s.sample(),locks:feet.filter(v=>v.locked).map(v=>v.leg.id)}
  }
}
