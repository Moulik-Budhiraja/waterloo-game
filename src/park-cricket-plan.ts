import {clamp,lerp,local,smooth,type Pt} from './geo.ts'
import type {V} from './mesh.ts'

// The two practice strips fall on a different bearing from the long
// synthetic wicket in the oval. Longitudinal v points towards the batter.
export const cricketYaw=.447,practiceYaw=.271
export const stripW=3.794,stripLength=51.753,netW=7.724,netLength=24.4
export const wicket=(u:number,v:number)=>local(1084.48,148.94,cricketYaw,u,v)
export const practiceNet=(u:number,v:number)=>local(1020.331,159.299,practiceYaw,u,v)
export function cricketRise(x:number,z:number){
  if(x>1068&&x<1102&&z>120&&z<178){
    const [u,v]=local(0,0,-cricketYaw,x-1084.48,z-148.94)
    const edge=Math.max(Math.abs(u)-stripW*.5,Math.abs(v)-stripLength*.5)
    return .037*smooth(.09,-.12,edge)
  }
  if(x>1011&&x<1030&&z>144&&z<175){
    const [u,v]=local(0,0,-practiceYaw,x-1020.331,z-159.299)
    const edge=Math.max(Math.abs(u)-netW*.5,Math.abs(v)-netLength*.5)
    return .037*smooth(.09,-.12,edge)
  }
  return 0
}
export const end=10.06,crease=end-1.22
export const bowlRelease=.422,driveContact=.991,cricketRadius=.038
export const deliveryGrip=(t:number):V=>{
  // Overarm delivery. The ball departs the raised hand just in front
  // of the shoulder and the arm follows through across the body.
  const a=lerp(-2.914,2.579,smooth(.097,.692,t))
  return [.244-.298*smooth(.448,.711,t),1.391+.588*Math.cos(a),-.079-.568*Math.sin(a)]
}
export function driveGrip(t:number,d=0){
  const wind=smooth(0,.586,t),follow=smooth(.724,1.326,t)
  const hit=smooth(.724,driveContact,t)*(1-smooth(driveContact,1.276,t))
  const pitch=-1.161-.897*wind+5.689*follow,roll=.547-.47*hit-.617*follow
  // Grip, second hand and sweet spot lie on a single rigid bat.
  const x=.139+.077*wind-.329*follow+Math.sin(roll)*Math.cos(pitch)*d
  const y=1.135+.264*follow-.249*hit-Math.cos(roll)*Math.cos(pitch)*d
  const z=-.17-.123*hit-.095*follow-Math.sin(pitch)*d
  return {x,y,z,pitch,roll}
}
type CricketPlay={motion:'deliver'|'drive',p:Pt,center:Pt,yaw:number,practice:boolean}
// The hand target is the wrist joint. The centre of the ball must
// clear the fingertips at release, and the drive meets the front face
// of the bat rather than the middle of the blade.
function palm(t:number):V{
  const [x,y,z]=deliveryGrip(t)
  return [x-.016,y+(y-1.39)*.164,z-.057]
}
const start=palm(bowlRelease)
export const willowContact=()=>{
  const q=driveGrip(driveContact,.724)
  const d=.022+cricketRadius
  return {x:q.x-Math.sin(q.pitch)*Math.sin(q.roll)*d,y:q.y+Math.sin(q.pitch)*Math.cos(q.roll)*d,z:q.z-Math.cos(q.pitch)*d}
}
const bat=willowContact()
function play(center:Pt,yaw:number,drive=false,practice=false):CricketPlay{
  const p=local(...center,yaw,drive?bat.x:start[0],drive?-end+.781:-crease-.279)
  return {motion:drive?'drive':'deliver',p,center,yaw,practice}
}
export const cricketActions=[
  play(wicket(0,0),cricketYaw),play(wicket(0,0),cricketYaw+Math.PI,true),
  play(practiceNet(-netW*.25,0),practiceYaw+Math.PI,false,true),
  play(practiceNet(netW*.25,0),practiceYaw+Math.PI,false,true)
]
const gravity=9.81
export const bounceAt=bowlRelease+.718,stumpsAt=bounceAt+.311
export const finishAt=(q:CricketPlay)=>q.motion==='drive'?5.02:2.931
const parabola=(from:number,to:number,dt:number,total:number)=>
  lerp(from,to,dt/total)+.5*gravity*dt*(total-dt)

export function cricketBall(q:CricketPlay,t:number,at:(x:number,z:number)=>number,aim=0):V{
  const {motion,center,yaw,p}=q
  const position=(u:number,v:number)=>local(...center,yaw,u,v)
  const world=([x,z]:Pt,h:number):V=>[x,Math.max(h,at(x,z)+cricketRadius),z]
  const onMat=([x,z]:Pt)=>at(x,z)+cricketRadius
  if(motion==='deliver'){
    if(t<=bowlRelease){
      const [x,y,z]=palm(t)
      return world(local(...p,yaw,-x,-z),at(...p)+y)
    }
    const released=at(...p)+start[1],bounced=onMat(position(0,end-5.182))
    const target=position(0,end),surface=onMat(target)
    const contact=surface+.321
    if(t<=bounceAt){
      const u=t-bowlRelease,d=bounceAt-bowlRelease
      return world(position(0,lerp(-crease-.279-start[2],end-5.182,u/d)),parabola(released,bounced,u,d))
    }
    if(t<stumpsAt){
      const u=t-bounceAt,d=stumpsAt-bounceAt
      return world(position(0,lerp(end-5.182,end,u/d)),parabola(bounced,contact,u,d))
    }
    // Rebound off the wicket and lose speed with each hop.
    const s=t-stumpsAt
    const k=1-Math.exp(-3.3*s)
    const a=position(k*1.025,end-k*1.941)
    const h=Math.max(0,.321+1.527*s-.5*gravity*s*s,
      s>.456?1.321*(s-.456)-.5*gravity*(s-.456)**2:0)
    return world(a,onMat(a)+h)
  }
  const far=end-.509,touch=-end+.781-bat.z
  const contact=at(...p)+bat.y
  const bounce=-end+3.52,hit=.853
  const low=onMat(position(0,bounce))
  if(t<=hit)return world(position(0,lerp(far,bounce,t/hit)),parabola(at(...position(0,far))+1.793,low,t,hit))
  if(t<=driveContact){
    const u=t-hit,d=driveContact-hit
    return world(position(0,lerp(bounce,touch,u/d)),parabola(low,contact,u,d))
  }
  const angle=.355+clamp(aim,-.65,.65)*.423
  const target=(d:number)=>position(-Math.sin(angle)*d,touch+Math.cos(angle)*d)
  const s=t-driveContact,d=2.286
  if(s<=d)return world(target(40.8*s/d),parabola(contact,onMat(target(40.8)),s,d))
  const k=s-d,a=target(40.8+12.671*(1-Math.exp(-1.61*k)))
  const h=k<.834?parabola(0,0,k,.834):k<1.142?parabola(0,0,k-.834,.308):0
  return world(a,onMat(a)+h)
}
