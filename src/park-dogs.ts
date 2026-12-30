import {action} from './things/localized-text-system/controls.ts'
import * as T from 'three'
import {clamp,lerp,local,smooth,wrap} from './geo.ts'
import {Batch,PAINT,STEEL,STONE,WOOD,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {parkDogs} from './things/damage-model/animals.ts'
import {canine} from './park-canine.ts'
import {dogEntry,dogFence,fetchRun,tossGrip} from './park-plan.ts'
import {Netting} from './park-fence.ts'
import {cedar,fixture} from './park-kit.ts'

const pi=Math.PI,silver=0xb9bfbf,paper=0xeeeee7,navy=0x273b5c
const gateMaterial=new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.537})

function entry(site:CampusProps){
  const {at,x,z,yaw}=dogEntry
  const net=new Netting()
  net.run(site,dogFence,1.524,0x323b36,3.04)
  for(const s of [-1,1]){
    const u=s*1.489,v=s*1.386
    net.run(site,[at(u,-1.386),at(u,1.386)],1.531,silver)
    for(const j of [-1,1])net.run(site,[at(j*.706,v),at(j*1.489,v)],1.531,silver)
    const hinge=at(-.706,v),m=new Batch(),wire=new Netting(),gate=new T.Group()
    for(const q of [.041,1.37])m.post(q,.09,0,1.364,.023,silver,8)
    for(const h of [.112,1.442])m.tube([.048,h,0],[1.37,h,0],.024,.024,silver,8)
    for(const h of [.243,1.306])m.box(.024,h,0,.122,.054,.09,0x626968,STEEL)
    m.box(1.358,1.014,0,.144,.142,.072,0x686e6a,STEEL)
    wire.panel([.041,.114,0],[1.37,.114,0],1.317,silver)
    wire.mount(gate)
    gate.add(m.mesh(gateMaterial))
    gate.position.set(hinge[0],site.plan.terrain.at(...hinge),hinge[1])
    gate.rotation.y=yaw
    gate.name=s>0?'Dog park street gate':'Dog park field gate'
    site.group.add(gate)
    // The catch releases on approach. Leaves swing away from the pen,
    // so they never cross one another or trap the walker inside.
    site.animate((dt,p)=>{
      gate.visible=Math.abs(p.x-x)<90&&Math.abs(p.z-z)<90
      if(!gate.visible)return
      const [du,dv]=local(0,0,-yaw,p.x-x,p.z-z)
      const d=s*(dv-v)
      const open=smooth(2.51,1.395,d)*smooth(-1.351,-.471,d)*smooth(2.151,.872,Math.abs(du))
      gate.rotation.y=yaw-s*1.559*open
    })
  }
  net.finish(site)
  fixture(site,[x,z],yaw,m=>{
    for(const side of [-1,1]){
      const u=side*1.105
      m.box(u,1.067,1.421,.479,.569,.019,paper)
      m.post(u,1.136,1.437,.112,.057,0xad3e2b,14)
      for(let j=0;j<5;j++)m.box(u,1.042-j*.042,1.435,.367,.008,.009,navy)
    }
  })
  const sign=at(-4.063,.341)
  const level=fixture(site,sign,yaw,m=>{
    for(const u of [-1.219,1.219])m.box(u,1.17,0,.148,2.831,.148,cedar,WOOD)
    for(const h of [.938,1.953,2.337])m.box(0,h,-.028,2.402,.123,.096,cedar,WOOD)
    m.box(0,2.127,.057,2.304,.437,.039,paper)
    site.gfx.poster.sign(m,'Waterloo Park',-.224,2.154,.079,1.684,.252,0,paper,navy)
    site.gfx.poster.sign(m,'Off-leash dog park',-.463,1.984,.079,1.143,.071,0,paper,navy)
    for(let i=0;i<4;i++){
      const x=.579*(i-1.5),col=i<2?0x336241:0x98352a
      m.box(x,1.413,.056,.553,.836,.038,paper,PAINT)
      m.tube([x,1.57,.077],[x,1.57,.088],.134,.134,col,20)
      m.tube([x,1.57,.09],[x,1.57,.095],.115,.115,paper,20)
      m.box(x,1.556,.098,.148,.067,.011,navy)
      for(const j of [-1,1])m.box(x+j*.057,1.513,.098,.02,.084,.01,navy)
      m.box(x+.073,1.612,.099,.071,.069,.01,navy)
      if(i>=2)m.tube([x-.095,1.666,.115],[x+.095,1.474,.115],.012,.012,col)
      for(let j=0;j<5;j++)m.box(x,1.329-.052*j,.092,.39-.039*Math.cos(j+2*i),.011,.008,navy)
    }
  })
  site.physics.outdoor.box(...sign,2.61,.17,yaw,level-.318,2.964)
  const bin=at(1.977,3.67)
  const y=fixture(site,bin,yaw,m=>{
    m.box(0,.059,0,.822,.311,.619,0x827e75,STONE)
    m.box(0,.229,0,.901,.098,.701,0xb8b7af,STONE)
    m.post(0,.268,0,.962,.093,0x216135,12)
    m.box(0,1.149,.033,.203,.369,.19,0x235d3a,STEEL)
    m.box(0,1.197,.136,.158,.052,.012,paper)
    m.box(0,1.099,.137,.101,.031,.011,navy)
  })
  site.physics.outdoor.box(...bin,.881,.689,yaw,y-.162,1.55)
}

// Approach and braking are timed in seconds. An integrated velocity
// profile keeps the dog at the same place on low and high refresh rates.
function sprint(t:number,duration:number){
  const dt=clamp(t,0,duration),a=.36,b=.448,v=1/(duration-(a+b)*.5)
  if(dt<a)return {distance:v*.5*dt*dt/a,speed:v*dt/a}
  if(dt>duration-b){
    const left=duration-dt
    return {distance:1-v*.5*left*left/b,speed:v*left/b}
  }
  return {distance:v*(dt-a*.5),speed:v}
}

const pickup=3.961,radius=.043,goal=25.194
const nearU=-1.356,nearV=1.935,farV=goal-.45
const run=Math.hypot(nearU,farV-nearV)
const facing=Math.atan2(-nearU,farV-nearV)
const waiting=pi+Math.atan2(nearU,nearV)

export function fetchPose(t:number){
  const out=sprint(t-.357,3.332),back=sprint(t-4.503,2.996)
  const progress=out.distance-back.distance
  const facingOut=lerp(waiting,facing,smooth(.154,.626,t))
  const returning=lerp(facingOut*(1-smooth(3.49,3.746,t)),pi+facing,smooth(4.192,4.662,t))
  const yaw=fetchRun.yaw+lerp(returning,waiting,smooth(7.18,7.61,t))
  const [x,z]=fetchRun.at(nearU*(1-progress),lerp(nearV,farV,progress))
  const bend=smooth(3.532,3.939,t)*(1-smooth(4.042,4.356,t))
  return {x,z,yaw,bend,travel:(out.distance+back.distance)*run,
    speed:(out.speed+back.speed)*run,carrying:t>=pickup||t<0}
}

// During the first 120 ms the avatar blends from its resting pose into
// the throwing pose. Sample the wrist in that blend, then use the same
// hand target as the gesture until the release.
const windup:V[]=[
  [.271,.898,-.027],[.271,.9,-.036],[.275,.905,-.054],[.286,.915,-.067],
  [.316,.937,-.069],[.378,.967,-.026],[.445,1.034,.081],[.48,1.161,.188],
  [.489,1.299,.245],[.49,1.411,.264],[.49,1.487,.262],[.488,1.537,.245],tossGrip(.12)
]
function ballGrip(t:number):V{
  if(t>=.12)return tossGrip(Math.min(t,.25))
  const f=Math.max(0,t*100),i=Math.floor(f)
  return windup[i].map((v,j)=>lerp(v,windup[i+1][j],f-i)) as V
}
export function fetchBall(t:number,ground:(x:number,z:number)=>number):V{
  const [hand,height,depth]=ballGrip(t)
  const start=ground(fetchRun.x,fetchRun.z)+height
  if(t<=.25){
    const [x,z]=fetchRun.at(-hand,-depth)
    return [x,start,z]
  }
  // Ballistic flight followed by two diminishing bounces and a roll
  // across the rising surface. Solve for both world-space end heights.
  let at=.25,u=-hand,v=-depth,y=start
  for(const [to,distance] of [[1.676,17.342],[2.277,22.115],[2.606,24.635],[3.066,goal]]){
    const end=ground(...fetchRun.at(0,distance))+radius
    if(t<=to){
      const p=(t-at)/(to-at),roll=distance===goal
      const f=roll?1-(1-p)**2:p
      const [x,z]=fetchRun.at(u*(1-f),lerp(v,distance,f))
      const h=lerp(y,end,f)+(roll?0:4.905*(t-at)*(to-t))
      return [x,Math.max(h,ground(x,z)+radius),z]
    }
    at=to;u=0;v=distance;y=end
  }
  const [x,z]=fetchRun.at(0,goal)
  return [x,y,z]
}

export function dogPark(site:CampusProps){
  entry(site)
  const {x,z,yaw}=fetchRun
  const ground=(a:number,b:number)=>site.plan.terrain.at(a,b)
  const lab=canine(false,ground),collie=canine(true,ground)
  const ball=new T.Mesh(new T.SphereGeometry(radius,20,14),new T.MeshStandardMaterial({color:0xff6418,roughness:.918}))
  ball.castShadow=true
  ball.name='Fetch ball'
  const pen=new T.Group()
  pen.add(ball,lab.mesh,collie.mesh)
  site.group.add(pen)
  let time=0,t=-1
  const fetch=action('interaction.action.fetch')
  const available=()=>t<0&&site.westOpen&&lab.mesh.visible
  const toss=site.interact(x,ground(x,z),z,fetch.label,()=>{if(available())t=0},2.341,'toss',yaw)
  Object.assign(toss,{fetch:true,text:fetch.text,available})
  site.animate((dt,p)=>{
    time+=dt
    if(t>=0){t+=dt;if(t>7.786)t=-1}
    pen.visible=site.westOpen&&Math.abs(p.x-320)<102&&Math.abs(p.z-650)<102
    if(!pen.visible)return
    const pose=fetchPose(t)
    const towards=wrap(Math.atan2(p.x-pose.x,p.z-pose.z)-pose.yaw)
    const look=t<0?clamp(towards,-.669,.669):.085*Math.sin(4.1*time)
    lab.pose({...pose,time,look})
    const visit=parkDogs.get(site.physics)
    lab.mesh.visible=visit?.('retriever',pose.x,ground(pose.x,pose.z),pose.z)??true
    toss.radius=lab.mesh.visible?2.341:-1
    if(!lab.mesh.visible)t=-1
    if(pose.carrying&&lab.mesh.visible)lab.jaw.getWorldPosition(ball.position)
    else ball.position.set(...fetchBall(t,ground))
    // Slow down to sniff the ground between short trots on the far lawn.
    const phase=.26*time+.219*Math.sin(1.14*time)
    const dx=-7.1*Math.sin(phase),dz=9.3*Math.cos(phase)
    const speed=Math.hypot(dx,dz)*(.26+.24966*Math.cos(1.14*time))
    const cx=326+7.1*Math.cos(phase),cz=642.44+9.3*Math.sin(phase)
    collie.mesh.visible=visit?.('collie',cx,ground(cx,cz),cz)??true
    collie.pose({x:cx,z:cz,yaw:Math.atan2(dx,dz),
      speed,travel:phase*8.23,time,look:.14*Math.cos(time),carrying:false,bend:smooth(.7,.13,speed)})
  })
}
