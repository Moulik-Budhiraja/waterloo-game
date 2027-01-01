import {Vector3 as V} from 'three'
import {dt,type Body} from '../physics-and-ragdoll/body.ts'
import {clamp,type Vec} from '../physics-and-ragdoll/shapes.ts'
import type {WheelModel} from '../physics-and-ragdoll/cars.ts'
import type {WheelInput,Request} from '../physics-and-ragdoll/wheels.ts'
import type {HandlingRow} from './rows.ts'

const rad=Math.PI/180,g=9.81
export type Surface={kind:string,wetness:number,snowDepthM:number,ice:number}
export type Control={throttle?:number,brake?:number,steer?:number,hand?:number,hold?:number,line?:boolean,engine?:boolean}
export function friction(s:Surface){
  const [dry,wet]=s.kind==='asphalt'?[1,.75]:['concrete','paving'].includes(s.kind)?[.95,.7]:
    s.kind==='grass'?[.55,.38]:s.kind==='gravel'?[.65,.58]:[.8,.6]
  const rain=dry+(wet-dry)*s.wetness,snow=rain+(.30-rain)*clamp(s.snowDepthM/.03,0,1)
  return clamp(snow+(.12-snow)*s.ice,.05,1.2)
}
export function attitude(r:HandlingRow,s={pitch:0,roll:0,dp:0,dr:0},ax:number,ay:number,step=dt){
  const w=Math.PI*(r.f[0]+r.f[1])
  s.dr+=step*(w*w*(rad*r.roll*clamp(ay/g,-.6,.6)-s.roll)-2*w*r.ζ*s.dr)
  s.dp+=step*(w*w*(rad*1.36*clamp(ax/g,-.6,.6)-s.pitch)-2*w*r.ζ*s.dp)
  s.roll+=step*s.dr;s.pitch+=step*s.dp
  return s
}
export function initial(r:HandlingRow,speed:number){
  let gear=1
  while(gear<r.gears.length&&Math.abs(speed)*r.final*r.gears[gear-1]*30/(Math.PI*r.R)>.97*r.redline)gear++
  return {gear,driveTorque:0,rpm:Math.max(r.idle,Math.abs(speed)*r.final*r.gears[gear-1]*30/(Math.PI*r.R)),shifting:0,
    steerAngle:0,rack:0,still:0,held:false,righting:false,airborne:false,slideAngle:0,throttle:0,brake:1,hand:0,speed,
    wheels:Array.from({length:4},()=>({load:0,z:0,landing:false,slip:0,slipAlong:0,slipAcross:0,omega:speed/r.R,
      surface:1,target:1,point:[0,0,0] as Vec,locked:false}))}
}
const curves={
  ice:[[0,.55],[.25,.8],[.5,.96],[.62,1],[.8,.97],[1,.86],[1.02,0]],
  na:[[0,.45],[.25,.68],[.5,.88],[.7,1],[.88,.95],[1,.85],[1.02,0]],
  diesel:[[0,.55],[.3,.9],[.5,1],[.65,1],[.85,.86],[1,.7],[1.02,0]]
}
function power(r:HandlingRow,rpm:number){
  if(r.curve==='motor')return Math.min(r.T,300000*30/(Math.PI*rpm))
  const curve=curves[r.curve],u=rpm/r.redline
  for(let i=1;i<curve.length;i++){
    const [x,y]=curve[i],[a,b]=curve[i-1]
    if(u<=x)return r.T*(b+(y-b)*(u-a)/(x-a))
  }
  return 0
}
export const dry:Surface={kind:'asphalt',wetness:0,snowDepthM:0,ice:0}
export type RoadReader=(point:V,load:number,index:number,body:Body)=>number|undefined
export const roads=new WeakMap<object,RoadReader>()
export const approach=(previous:number,target:number,landed:boolean)=>
  landed?target:previous+clamp(target-previous,-4*dt,4*dt)

type State=ReturnType<typeof initial>
type Sample=Parameters<WheelModel>[1]
// Sweep all four corners before evaluating either end of a bar.
function suspension(r:HandlingRow,cg:Vec,s:State,b:Body,sample:Sample,surface:Surface,road?:RoadReader){
  const upright=new V(0,1,0).applyQuaternion(b.q).y>0
  const down=s.wheels.map(w=>w.load>0)
  const hits=s.wheels.map((w,i)=>{
    const hub=new V((i%2?.5:-.5)*r.track,0,(i<2?-.5:.5)*r.wb).sub(new V(...cg)).applyQuaternion(b.q).add(b.p)
    hub.y+=r.R
    const hit=upright?sample(hub,r.R):undefined
    w.z=hit?clamp(hit.compression-.2,-r.droop,r.bump):-r.droop
    w.load=w.slip=w.slipAlong=w.slipAcross=0
    w.target=friction(surface)
    if(!road)w.surface=w.target
    return hit&&hit.compression>=.2-r.droop?hit:undefined
  })
  const spring=r.f.map((f,i)=>(2*Math.PI*f)**2*r.m*(i?1-r.front:r.front)/2)
  const bar=Math.max(0,r.m*g*r.h*(1/(rad*r.roll)+1)/r.track**2-(spring[0]+spring[1])/2)
  return hits.map((hit,i)=>{
    if(!hit)return null
    const {point,normal,support}=hit,w=s.wheels[i],front=i<2
    w.point=point.toArray()
    const vel=b.pointVelocity(point)
    if(support)vel.sub(support.pointVelocity(point))
    const u=-vel.dot(normal),mc=r.m*(front?r.front:1-r.front)/2,k=spring[front?0:1]
    const stop=12*k*Math.max(0,w.z-.8*r.bump)*(u>0?1:.1)
    // Catch the return from a hard stop at critical damping once the
    // wheel extends past neutral. Ordinary bumps retain the row damping.
    if(w.z>=r.bump-1e-8&&u>0)w.landing=true
    if(w.landing&&w.z<0&&u>=0&&Math.abs(w.z)<.001)w.landing=false
    // Settle the pitch rebound as the brakes bring the wheels to rest.
    const dampingRatio=s.brake&&!w.landing?Math.max(r.ζ,s.held?.72:.46):r.ζ
    const damping=2*Math.sqrt(k*mc)*(w.landing&&w.z<0&&u>=0?1:dampingRatio*(u>0?.8:1.2))
    const n=mc*g+k*w.z+damping*u+bar*(front?.58:.42)*(w.z-s.wheels[i^1].z)+stop
    w.load=clamp(n,0,5*mc*g)
    if(w.z>=r.bump-1e-8&&u>0)w.load=Math.max(w.load,Math.min(12*mc*g,u*mc/dt))
    if(road&&w.load>0){
      const target=!support?road(point,w.load,i,b):undefined
      if(target!==undefined&&Number.isFinite(target)&&target>=.05&&target<=1.2)w.target=target
      w.surface=approach(w.surface,w.target,!down[i]||!!support)
    }
    return {hit,vel,mc,front,w}
  })
}

// Apply the aerodynamic load 40% of the wheelbase behind the front axle.
function aeroLoad(r:HandlingRow,b:Body,speed:number){
  if(!r.downforce)return
  const force=new V(0,-.6*r.downforce*speed**2,0).applyQuaternion(b.q)
  const torque=new V(0,0,(r.front-.6)*r.wb).applyQuaternion(b.q).cross(force)
  return {force:force.toArray(),torque:torque.toArray()}
}

function turn(r:HandlingRow,s:State,v:number,input:number){
  s.rack+=clamp(clamp(input,-1,1)-s.rack,-dt/r.rack,dt/r.rack)
  s.steerAngle=s.rack*Math.min(r.lock*rad,Math.atan(r.wb*.95*r.μ*g/(v*v))+.85*r.sa*rad)
}

export function grip(slip:number,slide:number){
  if(slip<1e-9)return 0
  return slip<=1?1.5*slip-.5*slip**3:slide+(1-slide)/(1+((slip-1)/1.5)**2)
}
function capacity(r:HandlingRow,{w,front,mc}:NonNullable<ReturnType<typeof suspension>[number]>){
  return w.surface*r.μ*(front?1:r.rear)*clamp(1-.08*(w.load/(mc*g)-1),.7,1.15)*w.load
}

// The longitudinal request remains until the drivetrain takes over.
export function requested(r:HandlingRow,cg:Vec,s:State,b:Body,sample:Sample,request:Request,surface=dry,steer=0,road?:RoadReader){
  s.brake=0;s.still=0
  const contacts=suspension(r,cg,s,b,sample,surface,road)
  const forward=new V(0,0,-1).applyQuaternion(b.q),right=new V(1,0,0).applyQuaternion(b.q)
  const speed=b.v.dot(forward)
  turn(r,s,speed,steer)
  const count=contacts.filter(c=>c?.w.load).length
  s.airborne=!count
  s.held=count>=3&&b.v.length()<.15&&(s.held||b.w.length()<.15)&&Math.abs(request.acceleration+speed/dt)<1e-5
  // A slow pitch oscillation can pass the solver's rigid sleep threshold
  // before the axle loads have converged.
  if(s.held&&contacts.some(c=>c&&Math.abs(c.vel.dot(c.hit.normal))>.001))b.quiet=0
  const external=new V()
  if(s.held)for(const load of b.loads)if(load.point)external.add(load.v)
  const samples=contacts.map((contact):WheelInput=>{
    if(!contact)return null
    const {hit,vel,front,w}=contact,{normal,support,part}=hit
    const share=w.load/g
    const tyre=new V(0,w.load/normal.y,0)
    if(s.held){
      // Balance a sustained push at the contact patches. The resulting
      // moment still acts on the chassis through the full CG height.
      tyre.addScaledVector(external,-share/b.mass).addScaledVector(vel,-.5*share/dt)
    }else if(count){
      const a=front?s.steerAngle:0
      const along=forward.clone().multiplyScalar(Math.cos(a)).addScaledVector(right,Math.sin(a)).projectOnPlane(normal).normalize()
      const across=along.clone().cross(normal),vl=vel.dot(along)
      w.slipAcross=-vel.dot(across)/(Math.max(3,Math.abs(vl))*Math.tan(rad*r.sa))
      w.slip=Math.abs(w.slipAcross)
      w.omega=vl/r.R
      tyre.copy(along).multiplyScalar(b.mass*request.acceleration/count)
        .addScaledVector(across,Math.sign(w.slipAcross)*capacity(r,contact)*grip(w.slip,r.slide))
    }
    tyre.projectOnPlane(normal).clampLength(0,capacity(r,contact)).addScaledVector(normal,w.load)
    if(s.held)w.omega=0
    return {body:support?.handle??{owner:'world',id:hit.world!,generation:0},part,point:w.point,
      normal:normal.toArray(),force:tyre.toArray(),compression:.2+w.z}
  })
  return {samples,...aeroLoad(r,b,speed)}
}
// Past 60 degrees a held A or D rolls a stopped car that way, until 45.
// Without a limit on the roll rate it would carry on over its wheels.
export function righting(s:State,b:Body,right:number,half:number){
  const up=new V(0,1,0).applyQuaternion(b.q).y,axis=new V(0,0,-1).applyQuaternion(b.q)
  s.righting=!!right&&(s.righting?up<Math.SQRT1_2:up<.5&&b.v.length()<2)
  return s.righting&&b.w.dot(axis)*Math.sign(right)<1.5?axis.multiplyScalar(1.3*b.mass*g*half*right):undefined
}
// Same four contact queries on the analytic pad and the QA chassis.
export function solve(r:HandlingRow,cg:Vec,s:ReturnType<typeof initial>,b:Body,sample:Parameters<WheelModel>[1],
  input:Control,surface=dry,wind=[0,0],guide?:Request,reader?:RoadReader){
  const forward=new V(0,0,-1).applyQuaternion(b.q),right=new V(1,0,0).applyQuaternion(b.q)
  const speed=b.v.dot(forward),side=b.v.dot(right),v=Math.abs(speed)
  s.speed=speed;s.slideAngle=Math.atan2(side,v)
  s.brake=clamp(input.brake??0,0,1);s.hand=clamp(input.hand??0,0,1)
  const demand=clamp(input.hold===undefined?input.throttle??0:.6*(input.hold/3.6-speed)+.15,-1,1)
  const motor=r.curve==='motor',running=input.engine!==false
  const burnout=running&&!motor&&r.drive===0&&r.front>=.5&&v<1.5&&demand>.5&&s.brake>.5
  s.throttle=!running||s.brake>.05&&!burnout?0:demand
  turn(r,s,v,input.steer??0)
  const pedal=Math.abs(s.throttle),road=v/r.R*r.final*30/Math.PI,up=(.42+.55*pedal)*r.redline
  const reverse=s.throttle<0||s.gear===-1&&!pedal
  s.shifting=s.shifting<=dt+1e-9?0:s.shifting-dt
  if(!running||reverse||s.gear<=0){
    s.gear=!running?0:reverse?-1:initial(r,v).gear
    s.shifting=0
  }else if(!s.shifting&&!motor){
    const next=r.gears[s.gear],lower=road*r.gears[s.gear-2]
    const resistance=.6*r.CdA*v*v+.012*b.mass*g
    if(next&&road*r.gears[s.gear-1]>up&&
      (pedal<.9||pedal*power(r,road*next)*next*r.final*r.eff>resistance*r.R)){
      s.gear++;s.shifting=r.shift
    }else if(lower<Math.min(.8*up,.9*r.redline)){s.gear--;s.shifting=.6*r.shift}
  }
  const ratio=!running?0:r.final*(reverse?(motor?1:3.3):r.gears[s.gear-1])
  const launch=r.idle+(r.launch-r.idle)*pedal
  const wheelRPM=Math.abs(s.wheels.reduce((sum,w,i)=>sum+w.omega*(i<2?r.drive:1-r.drive),0)*ratio*15/Math.PI)
  s.rpm=running?Math.max(launch,wheelRPM):0
  const converter=1+(r.conv-1)*Math.max(0,1-wheelRPM/Math.max(1,launch))
  const governor=reverse?(r.curve==='diesel'?15:45):r.gov
  const torque=s.driveTorque=s.shifting||governor&&v*3.6>=governor?0:
    s.throttle*power(r,s.rpm)*converter*ratio*r.eff*(reverse&&motor?.6:1)
  // Both differential reactions use the same pre-step wheel speeds.
  const delta=[s.wheels[1].omega-s.wheels[0].omega,s.wheels[3].omega-s.wheels[2].omega]
  const contacts=suspension(r,cg,s,b,sample,surface,reader)
  const normalSum=new V()
  let loaded=0
  for(const c of contacts)if(c?.w.load){
    normalSum.addScaledVector(c.hit.normal,c.w.load)
    loaded++
  }
  const flat=Math.hypot(normalSum.x,normalSum.z)<.03*normalSum.y
  const resting=!guide&&loaded>=3&&pedal<.05&&(s.brake>0||s.hand>0||flat)&&b.v.length()<.15&&b.w.length()<.15
  s.still=resting?Math.min(12,s.still+1):0
  s.held=s.still===12
  const external=new V()
  if(s.held)for(const load of b.loads)if(load.point)external.add(load.v)
  const samples=contacts.map((contact,i):WheelInput=>{
    s.wheels[i].locked=false
    if(!contact)return null
    const {hit,vel,mc,front,w}=contact,{normal,support,part}=hit
    const a=front?s.steerAngle:0
    const along=forward.clone().multiplyScalar(Math.cos(a)).addScaledVector(right,Math.sin(a)).projectOnPlane(normal).normalize()
    const across=along.clone().cross(normal),vl=vel.dot(along),vs=vel.dot(across),V0=Math.max(3,Math.abs(vl))
    const limit=capacity(r,contact)
    if(s.held){
      w.omega=0
      const force=new V(0,g,0).addScaledVector(vel,-.5/dt).addScaledVector(external,-1/b.mass)
        .multiplyScalar(w.load/g).projectOnPlane(normal).clampLength(0,limit).addScaledVector(normal,w.load)
      if(Math.abs(vel.dot(normal))>.001)b.quiet=0
      return {body:support?.handle??{owner:'world',id:hit.world!,generation:0},part,point:w.point,
        normal:normal.toArray(),force:force.toArray(),compression:.2+w.z}
    }
    const drive=(front?r.drive:1-r.drive)/2,hand=!front&&s.hand>0
    const I=r.I+(input.engine!==false&&drive&&!s.shifting&&!hand?r.Ie*ratio**2/(r.drive===0||r.drive===1?2:4):0)
    const brake=(burnout?(front?1:0):front?r.split:1-r.split)*s.brake*r.brake*r.m*g*r.R/2+(hand?2*r.μ*mc*g*r.R*s.hand:0)
    const drag=running&&pedal<.05?
      (r.curve==='motor'?.10:.07)*r.m*g*r.R*clamp(speed/3,-1,1):0
    const share=drive*torque,bound=Math.abs(share)+50
    const coupling=clamp(.012*Math.abs(share)*delta[front?0:1],-bound,bound)
    const T=hand?0:share+(i%2?-coupling:coupling)-drive*drag
    const sy=-vs/(V0*Math.tan(rad*r.sa))
    let fx=0,fy=0
    function residual(omega:number){
      const sx=(omega*r.R-vl)/(V0*r.sr),slip=Math.hypot(sx,sy)
      const x=clamp(sx,hand?-5:-2.5,2.5),scale=limit*grip(slip,r.slide)/Math.max(1e-9,Math.hypot(x,sy))
      fx=x*scale;fy=sy*scale
      return (omega-w.omega)*I/dt-T+fx*r.R
    }
    const zero=residual(0),sign=-Math.sign(zero)
    let lo=-400,hi=1400
    if(Math.abs(zero)<=brake)lo=hi=0
    else if(residual(w.omega)===0&&!brake)lo=hi=w.omega
    else for(let j=0;j<24;j++){
      const mid=(lo+hi)/2
      if(residual(mid)+sign*brake>0)hi=mid
      else lo=mid
    }
    let omega=(lo+hi)/2
    if(share&&!hand){
      const cap=(burnout?30:r.spin)*r.sr*V0
      omega=share>0?Math.min(omega,(vl+cap)/r.R):Math.max(omega,(vl-cap)/r.R)
    }
    if(s.brake&&Math.abs(vl)>1.5&&!hand){
      const direction=Math.sign(vl)
      omega=direction*Math.max(direction*omega,(Math.abs(vl)-r.sr*V0)/r.R)
    }
    residual(omega)
    w.omega=omega;w.locked=omega===0&&Math.abs(vl)>1
    w.slipAlong=(omega*r.R-vl)/(V0*r.sr);w.slipAcross=sy;w.slip=Math.hypot(w.slipAlong,sy)
    fx-=.012*w.load*clamp(vl/.5,-1,1)
    if(guide){
      fx=b.mass*guide.acceleration/4
      fy=b.mass*(-side/dt-speed*guide.yaw)/4+(front?-1:1)*b.mass*b.tensor.elements[4]*clamp((guide.yaw-b.w.y)/dt,-12,12)/(2*r.wb)
    }
    const force=along.multiplyScalar(fx).addScaledVector(across,fy).clampLength(0,limit).addScaledVector(normal,w.load)
    return {body:support?.handle??{owner:'world',id:hit.world!,generation:0},part,point:w.point,
      normal:normal.toArray(),force:force.toArray(),compression:.2+w.z}
  })
  s.airborne=!s.wheels.some(w=>w.load>0)
  const air=b.v.clone().sub(new V(wind[0],0,wind[1]))
  const down=aeroLoad(r,b,speed)
  air.multiplyScalar(-.6*r.CdA*air.length())
  if(down)air.add(new V(...down.force))
  const moment=new V(...(down?.torque??[0,0,0]))
  if(!guide&&loaded>=3&&Math.hypot(speed,side)>4){
    const limit=(s.hand?60:14)*rad
    const catchUp=clamp((Math.abs(s.slideAngle)-limit)/(10*rad),0,1)
    moment.y-=3*b.mass*b.tensor.elements[4]*b.w.y*catchUp
  }
  return {samples,force:air.toArray(),torque:moment.toArray()}
}
