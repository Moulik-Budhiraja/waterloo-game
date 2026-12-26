import type {Person} from '../../people.ts'

export type Foot='left'|'right'
export type Point={x:number,y:number,z:number}
export type Action='slipStart'|'catchPeak'|'recovered'|'cancelled'|'shuffleStart'|'shuffleEnd'
export type Signal=(action:Action,reason?:string)=>void
const epsilon=1e-9
export const weight=(age:number)=>Math.max(0,1-Math.abs(age-.6)/.6)
export const lift=(phase:number)=>.025*Math.max(0,1-Math.abs(phase-.2)/.2)
export const slide=(speed:number,t:number)=>{
  const u=Math.max(0,Math.min(.6,t))
  return speed*u*(1-u/1.2)
}

export class Balance{
  age=Infinity
  speed=0
  yaw=0
  icy=false
  pending=false
  positive=false
  shuffle=false
  blend=0
  phase=0
  next:Foot='left'
  notify:Signal
  constructor(notify:Signal){this.notify=notify}
  enter(icy:boolean,speed:number){
    if(icy!==this.icy){
      this.pending=icy&&speed>0&&!Number.isFinite(this.age)
      this.icy=icy
      if(!icy)this.gait(false)
    }
  }
  gait(on:boolean){
    if(on===this.shuffle)return
    this.shuffle=on
    if(on)this.blend=1
    this.notify(on?'shuffleStart':'shuffleEnd')
  }
  trigger(speed:number,yaw:number){
    this.pending=false
    if(speed<1.5||Number.isFinite(this.age))return
    this.age=0;this.speed=speed;this.yaw=yaw
    this.notify('slipStart')
    this.gait(false)
  }
  plant(foot:Foot,speed:number,yaw:number,resident:boolean){
    this.next=foot==='left'?'right':'left'
    if(this.icy&&this.pending)this.trigger(speed,yaw)
    if(resident&&this.icy&&this.age>=.6)this.gait(true)
  }
  request(vx:number,vz:number,x:number,z:number){
    const dot=vx*x+vz*z
    if(this.icy&&this.positive&&(!x&&!z||dot< -1e-10))this.trigger(Math.hypot(vx,vz),Math.atan2(-vx,-vz))
    this.positive=dot>1e-10
  }
  advance(dt:number,resident=false){
    if(!this.shuffle)this.blend=Math.max(0,this.blend-dt/.4)
    if(!Number.isFinite(this.age))return
    const before=this.age
    this.age+=dt
    if(before<.6&&this.age>=.6-epsilon){
      this.age=Math.max(.6,this.age)
      this.notify('catchPeak')
      if(resident&&this.icy)this.gait(true)
    }
    if(this.age>=1.2-epsilon){this.age=Infinity;this.notify('recovered')}
  }
  distance(dt:number,pace:number){
    const sliding=Math.min(dt,Math.max(0,.6-this.age))
    const coast=sliding?slide(this.speed,this.age+sliding)-slide(this.speed,this.age):0
    return coast+(dt-sliding)*(this.icy&&!this.pending?Math.min(.8,pace):pace)
  }
  cancel(reason:string){
    if(Number.isFinite(this.age))this.notify('cancelled',reason)
    this.age=Infinity;this.pending=this.icy=this.positive=false
    this.gait(false);this.phase=this.blend=0
  }
}

export function pose(person:Person,b:Balance,heading:number,clear:(side:number,angle:number)=>boolean){
  if(person.body?.controlled)return
  const bones=person.bones,w=weight(b.age)
  if(w){
    const lean=w*Math.PI/15,turn=b.yaw-heading
    bones.Spine.rotation.x+=lean*Math.cos(turn)
    bones.Spine.rotation.z-=lean*Math.sin(turn)
    // Flex both knees and leave the supporting ankles in place.
    const drop=.06*w/person.group.scale.y
    bones.Hips.position.y-=drop
    for(const side of ['L','R'] as const){
      const sign=side==='L'?-1:1
      const flex=Math.acos(1-drop/.86)
      bones['Thigh'+side].rotation.x+=flex
      bones['Shin'+side].rotation.x-=2*flex
      bones['Foot'+side].rotation.x+=flex
      if(bones['Hand'+side].children.some(o=>o.visible&&!('isBone' in o)))continue
      let spread=0
      for(let i=1;i<=7;i++){
        const angle=w*i*Math.PI/36
        if(!clear(sign,angle))break
        spread=angle
      }
      bones['Arm'+side].rotation.z+=sign*spread
    }
  }
  if(w)person.feet.refit(person)
  if(b.blend){
    const side=b.next==='left'?'L':'R'
    const bend=Math.acos(1-lift(b.phase)/.86)*b.blend
    bones['Thigh'+side].rotation.x+=bend
    bones['Shin'+side].rotation.x-=2*bend
    bones['Foot'+side].rotation.x+=bend
  }
}
