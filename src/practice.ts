import type {Person} from './people.ts'
import type {Object3D} from 'three'

// Pod-local metres. Positive z chair looks toward negative z.
export const seats = [1,-1].map(d=>({
  x:-d*.553,z:d*.793,heading:d===1?0:Math.PI,
  approachZ:d*1.42, pageX:-d*.403,pageZ:d*.213
}))
// The pod faces east. Keep all seat offsets in the furniture's coordinates.
export const pod=[.825,-4.12,Math.PI/2] as const
export const approaches=seats.map(s=>[pod[0]+s.approachZ,pod[1]-s.x] as const)
export const duration=240
export function schedule(seconds:number,first:0|1){
  const step=Math.floor(seconds/60)
  const phase=seconds%60
  const speaker=(first+step)%2
  const hand=phase<30?speaker:1-speaker
  const local=phase%30
  const u=Math.max(0,Math.min(1,(local-2)/3,(28-local)/3))
  return {step,speaker,hand,checking:phase>=30,press:u*u*(3-2*u)}
}
type Lease={
  // Recheck consent, pair, approved question, route, hours and reservation.
  valid:(now:number)=>boolean
  release:(result:'complete'|'flagged'|'interrupted',step:number)=>void
}
type Host={
  people:[Person,Person]
  room:Object3D
  kit:Object3D
  claim:(seats:typeof import('./practice.ts').seats,until:number,problem:string)=>Lease|undefined
}
export function start(h:Host,now:number,problem:string,first:0|1=0){
  if(!Number.isFinite(now)||!problem.trim()||h.people[0]===h.people[1]||
    h.people.some(p=>p.group.parent!==h.room||!p.group.scale.toArray().every(n=>n===1)))return
  const end=now+duration
  const pages=h.people.map(()=>h.kit.clone())
  const lease=h.claim(seats,end,problem)
  if(!lease)return
  let last=now,active=true,step=0
  function stop(result:Parameters<Lease['release']>[0]='interrupted'){
    if(!active)return
    active=false
    for(const page of pages)page.removeFromParent()
    lease!.release(result,step)
  }
  function tick(clock:number,near=true){
    if(!active)return
    if(!Number.isFinite(clock)||clock<last||!lease!.valid(clock)||
       h.people.some(p=>p.group.parent!==h.room))return stop()
    last=clock
    if(clock>=end)return stop('complete')
    const t=clock-now
    const cue=schedule(t,first)
    step=cue.step
    for(let i=0;i<2;i++){
      const p=h.people[i],seat=seats[i]
      pages[i].visible=near
      if(!near&&clock!==now)continue
      posePartner(p,seat,t,cue.hand===i?cue.press:0)
    }
    return cue
  }
  try{
    pages.forEach((page,i)=>{
      const s=seats[i]
      page.position.set(s.pageX,.756,s.pageZ)
      page.rotation.y=s.heading
      h.room.add(page)
    })
    if(!tick(now))return
    return {tick,flag:()=>stop('flagged'),unload:()=>stop()}
  }catch(error){stop();throw error}
}

export function posePartner(p:Person,seat:typeof seats[number],t:number,press=0){
  p.pose({x:seat.x,z:seat.z,y:0,heading:seat.heading,phase:0,
    elapsed:t,land:0,vy:0,moving:0,running:0,grounded:true},()=>0,true,'study')
  const b=p.bones
  b.Hips.position.x=0
  b.Chest.scale.y=1
  b.Chest.rotation.set(-.042,0,0)
  b.Spine.rotation.set(-.131,0,0)
  b.Head.rotation.set(-.09-.22*press,-.44*(1-press),0)
  for(const side of ['L','R'] as const){
    const correction=side==='L'?.005:-.047
    b['Thigh'+side].rotation.x+=correction
    b['Shin'+side].rotation.x-=correction
    b['Arm'+side].rotation.x=.85
    b['Fore'+side].rotation.x=side==='L'?.74:.87-.183*press
  }
  b.ArmR.rotation.y=.113+.038*Math.sin(t*1.7)*press
}
