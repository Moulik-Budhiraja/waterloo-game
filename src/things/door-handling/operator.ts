import {local} from '../../geo.ts'
import type {Sound} from '../../sound.ts'
import type {AudioService,Point} from '../audio-system/index.ts'
import type {PhysicsService,Filter,Pose,Vec} from '../physics-and-ragdoll/service.ts'
import {owner,type Site,type Volume} from './hinge.ts'

export const obstacles:Filter={accepts:['solid','thrown','car'],actors:false,sensors:false,test:h=>h.owner!==owner}
export function box(at:Site,u:number,v:number,h:number):Pose{
  const [x,z]=local(at.x,at.z,at.yaw,u,v)
  return {position:[x,at.y+h/2,z],orientation:[0,Math.sin(at.yaw/2),0,Math.cos(at.yaw/2)]}
}
export function overlaps(at:Site,p:Volume,w:number,h:number,depth:number){
  if(p.y>at.y+h||p.y+p.h<at.y)return false
  const [u,v]=local(0,0,-at.yaw,p.x-at.x,p.z-at.z)
  return Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-depth))<=p.r+1e-9
}
// The presence strip is deliberately independent of access, approach
// speed and the moving edge. It includes low parcels and high attachments.
export function protectedBy(solver:PhysicsService,at:Site,w:number,h:number,bodies:Volume[]){
  const person=bodies.find(p=>overlaps(at,p,w,h,.42))
  if(person)return person.id
  const half:Vec=[w/2,h/2,.42]
  return solver.overlap({kind:'box',half},box(at,0,0,h),obstacles)[0]?.body.id
}

export type Signal=(event:string,data?:Record<string,unknown>)=>void
export class MotorSound {
  private loop?:ReturnType<AudioService['register']>
  private sequence=0
  moving=false
  sound:Sound
  prefix=''
  kind:'operator'|'belt'
  constructor(sound:Sound,kind:'operator'|'belt'){this.sound=sound;this.kind=kind}
  travel(moving:boolean,at:Point,signal:Signal){
    if(moving===this.moving)return
    this.moving=moving
    if(moving)this.sequence++
    const key=this.prefix+this.kind+'/'+this.sequence
    signal('sound',{sound:this.kind+(moving?'-start':'-stop'),key})
    if(!moving){this.loop?.dispose();this.loop=undefined;return}
    // Both motors are fixed to the header. Integer frequencies keep
    // the generated one-second bed seamless, including virtual restarts.
    const hz=this.kind==='operator'?92:173
    try{
      this.loop=this.sound.service?.register(owner,key,{kind:this.kind,point:at,bus:'effects',r:2,R:32,gain:.4,
        asset:{instrument:(ctx,input,time)=>{
          const source=ctx.createOscillator()
          source.frequency.value=hz
          source.type=hz===92?'sine':'triangle'
          source.connect(input)
          const ended=new Promise<void>(resolve=>{source.onended=()=>{source.disconnect();resolve()}})
          source.start(time)
          return {ended,stop:()=>source.stop()}
        }}})
      this.loop?.start({loop:true})
    }catch{this.loop?.dispose();this.loop=undefined}
  }
}

export type Direction='opening'|'waiting'|'closing'|'seated'|'stopped'
// One clock for all the leaves on an operator. Advance only accepted
// motion. A stopped opening stays pending with no accumulated travel.
export class Operator {
  motion:Direction='seated'
  delay=0
  blocked?:string
  power=true
  hold:number
  constructor(hold:number){this.hold=hold}
  command(open:boolean){
    if(!this.power)return false
    this.delay=this.hold
    this.motion=open?'waiting':'opening'
    return true
  }
  supply(on:boolean){
    if(this.power&&!on&&this.motion!=='seated')this.motion='stopped'
    this.power=on
  }
  before(dt:number,occupant:string|undefined,signal:Signal){
    if(this.motion==='waiting'){
      if(occupant)this.delay=this.hold
      else this.delay=Math.max(0,this.delay-dt)
      if(this.delay<=1e-9){this.motion='closing';signal('closing')}
      return 0
    }
    if(this.motion==='closing'&&occupant){
      this.command(false)
      signal('reverse',{subject:occupant})
    }
    return this.motion==='opening'?1:this.motion==='closing'?-1:0
  }
  obstacle(hit:string|undefined,signal:Signal){
    if(this.blocked!==hit)signal(hit?'blocked':'clear',{subject:hit??this.blocked})
    this.blocked=hit
    if(hit&&this.motion==='closing'){
      this.command(false)
      signal('reverse',{subject:hit})
    }
    return !!hit
  }
  end(open:boolean,signal:Signal){
    this.motion=open?'waiting':'seated'
    this.delay=open?this.hold:0
    signal(open?'open':'seated')
  }
}
