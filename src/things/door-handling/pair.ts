import type {Group} from 'three'
import {control,timing} from '../../eng-earth-door.ts'
import type {Sound} from '../../sound.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {drive,inverseWeight,sweep,width,type Leaf,type Volume} from './hinge.ts'
import {MotorSound,Operator,protectedBy,type Signal} from './operator.ts'

export class Plate {
  face:Group
  private released?:number
  private from=0
  constructor(face:Group){this.face=face}
  get depth(){return -this.face.position.z}
  press(age:number){
    this.released=undefined
    this.face.position.z=-control.travel*smoothWeight((age-.25)/.05)
  }
  release(now:number){
    if(this.released!==undefined)return
    this.from=this.depth
    this.released=now
  }
  spring(now:number){
    if(this.released===undefined)return
    const age=now-this.released
    this.face.position.z=-this.from*(1-smoothWeight(age/.12))
    if(age>=.12-1e-9){this.face.position.z=0;this.released=undefined}
  }
}

export class Linkage extends Operator {
  private audio:MotorSound
  private signal:Signal
  private leaves:Leaf[]
  constructor(leaves:Leaf[],sound:Sound,signal:Signal){
    super(timing.hold)
    this.leaves=leaves;this.signal=signal
    this.audio=new MotorSound(sound,'operator')
  }
  private travel(moving:boolean){
    const at=this.leaves[0].at
    this.audio.travel(moving,{x:at.x,y:at.y+2.1,z:at.z},this.signal)
  }
  get active(){return this.motion!=='seated'}
  get refusal(){
    return !this.power?'offline':this.leaves.some(l=>l.locked)?'locked':
      this.leaves.some(l=>!l.enabled||l.motion==='held'||l.motion==='blocked')?'unavailable':undefined
  }
  activate(){
    if(this.refusal)return false
    const open=this.leaves.every(l=>l.q===1)
    this.command(open)
    for(const l of this.leaves){
      l.phase=inverseWeight(l.q);l.motion=open?'waiting':'motor';l.speed=0;l.delay=this.hold;l.revision++
    }
    return true
  }
  override supply(on:boolean){
    super.supply(on)
    if(!on&&this.active){
      this.travel(false)
      for(const l of this.leaves)l.motion='stopped'
    }
  }
  disengage(){
    this.travel(false)
    if(this.active)for(const l of this.leaves)l.rest()
    this.motion='seated'
  }
  step(solver:PhysicsService,tick:number,bodies:Volume[]){
    if(this.motion==='stopped')return false
    const {leaves,signal}=this
    const presence=this.motion!=='opening'?protectedBy(solver,leaves[0].at,2*width,2.08,bodies):undefined
    const direction=this.before(dt,presence,signal)
    for(const l of leaves){
      l.motion=this.motion==='waiting'?'waiting':this.motion==='closing'?'return':'motor'
      l.delay=this.delay
    }
    if(!direction)return false
    const delta=direction*dt/(direction===1?timing.open:timing.close)
    const phases=leaves.map(l=>{
      const t=l.phase+delta
      return t<1e-9?0:t>1-1e-9?1:t
    })
    const next=phases.map(smoothWeight)
    const expanded=bodies.map(p=>({...p,r:p.r+.05}))
    let hit:string|undefined
    // Check both paths before submitting either drive. A safety stop
    // applies to the common operator and never delivers a manual impact.
    for(const [i,l] of leaves.entries()){
      if(l.q===next[i])continue
      hit=l.clearance(next[i],expanded).hit??sweep(solver,l,next[i],.05)?.body.id
      if(hit)break
    }
    if(this.obstacle(hit,signal)){this.travel(false);return false}
    let changed=false
    for(const [i,l] of leaves.entries()){
      if(l.q!==next[i]&&!drive(solver,l,next[i],tick)){this.supply(false);signal('failed');return changed}
      changed||=l.phase!==phases[i]
      l.phase=phases[i]
    }
    this.travel(changed)
    if(leaves.every(l=>l.q===(direction>0?1:0))){
      this.travel(false)
      for(const l of leaves)l.rest()
      this.end(direction>0,signal)
    }
    return changed
  }
}
