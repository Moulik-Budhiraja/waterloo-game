import {carriedBy,reflectedProps} from './vehicle-reflections.ts'
import {smooth,wrap} from "./geo.ts"
import {Vector3,MeshStandardMaterial,type Mesh,type Quaternion,type Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Crowd} from './crowd.ts'
import type {Input,Walker} from './physics.ts'
import type {Person} from './people.ts'
import {carries,gap} from './encounters.ts'
import {reach} from './gestures.ts'

export class Satchels {
  model?:Mesh
  pool:Mesh[]=[]
  count=0
  falling?:(id:number)=>boolean
  available?:(b:import('./encounters.ts').Bag)=>boolean
  observe?:(b:import('./encounters.ts').Bag,hand:Vector3)=>()=>number[]
  fitPickup?:(source:import('./encounters.ts').Bag)=>boolean
  onDraw?:(time:number)=>void
  residentPose?:(id:number,person:Person,time:number,prepare:()=>Vector3)=>ReturnType<NonNullable<Satchels['carriedPose']>>
  carriedPose?:(id:number|undefined,time:number)=>{pos:Vector3,yaw:number,rotation:Quaternion}|undefined
  // Zero once the model failed to load, then the play time to ask for it again.
  private again?:number
  constructor(){this.load()}
  private load(){
    this.again=undefined
    new GLTFLoader().load('/assets/satchel.glb',asset=>{
      const model=asset.scene.getObjectByName('Satchel') as Mesh
      model.material=new MeshStandardMaterial({vertexColors:true,roughness:.73})
      model.castShadow=true;model.receiveShadow=true
      this.model=model
    },undefined,error=>{console.warn('Could not load the satchel',error);this.again=0})
  }
  next(){
    const i=this.count++
    const bag=this.pool[i]??=this.model!.clone()
    bag.visible=true
    return bag
  }
  last=new Map<number,{pos:Vector3,yaw:number,time:number,velocity:Vector3,spin:Vector3}>()
  air=new Map<number,{start:number,pos:Vector3,yaw:number}>()
  activity?:import('./things/player-activity-state/index.ts').PlayerActivity
  move?:{token?:string,start:number,id:number,returned:boolean,yaw:number,x:number,z:number,done:boolean,reverseAt?:number,pending?:{time:number,yaw:number},source?:import("./encounters.ts").Bag}
  private recovery?:{id:number,until:number}
  begin(p:Walker,id:number,returned:boolean){
    if(this.move)return
    const token=this.activity?.begin(returned?'drop':'pickup',{owner:'bag',target:String(id),subtype:'satchel',movement:'cancel-on-move'})
    if(this.activity&&!token)return
    this.move={token,start:p.elapsed,id,returned,yaw:p.heading,x:p.x,z:p.z,done:false}
  }
  age(t:number){
    const m=this.move!
    return (m.reverseAt===undefined?t:2*m.reverseAt-t)-m.start
  }
  buffered(move:NonNullable<Satchels['move']>,t:number){
    const pending=move.pending
    if(!pending||this.move)return
    const finished=move.done?t-move.start>1.12:t-pending.time>pending.time-move.start
    if(!finished)return
    move.pending=undefined
    return pending
  }
  buffer(time:number,yaw:number){
    const move=this.move!
    if(!move.done)move.reverseAt??=time
    move.pending??={time:move.reverseAt??time,yaw}
  }
  contact(weight:number,distance:number,effect:()=>boolean){
    const m=this.move
    if(!m||m.done||m.reverseAt!==undefined||!(weight>.99&&distance<.055))return false
    const accepted=this.activity?m.token&&this.activity.commit(m.token,{effect,hands:m.returned?null:
      {owner:'bag',kind:'satchel',id:String(m.id),hands:1}}):effect()
    if(accepted)m.done=true
    return !!accepted
  }
  movement(p:Walker,input:Input):Input{
    const m=this.move
    if(!m)return input
    // Keep the feet planted through recovery. Controls retain a pressed jump
    // until physics consumes it, but movement is sampled anew every frame.
    if(!m.done&&(input.jump||Math.hypot(input.forward,input.right)>.075))m.reverseAt??=p.elapsed
    return {forward:0,right:0,run:false,jump:false}
  }
  draw(p:Walker,avatar:Person,crowd:Crowd,scene:Scene,driving:boolean,blocked:boolean,
    visible:(q:{x:number,y:number,z:number})=>boolean){
    if(!this.model){
      // There is nothing to reach for yet. Let go of the player, and leave the
      // bag and what is in it where they are.
      this.move=undefined
      if(this.again===0)this.again=p.elapsed+5+5*Math.random()
      else if(this.again!==undefined&&p.elapsed>=this.again)this.load()
      return
    }
    this.count=0
    const e=crowd.encounters,t=p.elapsed,m=this.move
    this.onDraw?.(t)
    const held:typeof this.last=new Map()
    const placeBag=(pos:Vector3,yaw:number,carrier?:Person)=>{
      const bag=this.next()
      if(bag.parent!==scene){scene.add(bag);reflectedProps.add(bag)}
      if(carrier)carriedBy.set(bag,carrier)
      else carriedBy.delete(bag)
      bag.position.copy(pos)
      bag.rotation.set(0,yaw,0)
      return bag
    }
    let result:{id:number,returned:boolean,witnesses?:number[]}|undefined
    let age=0,weight=0,goal:Vector3|undefined,angle=0
    const owner=m&&crowd.selected.find(r=>r.id===m.id)
    const bag=m&&(m.source??e.bags.get(m.id))
    const receiver=owner?.actor?.person
    if(m){
      // Before contact retrace the reach. Once ownership has changed, finish
      // the lift or handoff, including the receiver's arm recovery.
      if(!m.done&&Math.hypot(p.x-m.x,p.z-m.z)>.06)m.reverseAt??=t
      age=this.age(t)
      const target=m.returned?owner:bag
      if(!target||avatar.body?.controlled||blocked||driving||e.hurt>=m.start||(e.swing?.start??-1)>=m.start||
        !m.done&&!m.returned&&bag&&this.available?.(bag)===false||!visible(target)||age<0||age>1.12||m.returned&&(!receiver||e.active.has(m.id)||!m.done&&e.carrying!==m.id)){
        p.easeTurnUntil=t+.25
        this.move=undefined
      }else{
        weight=smooth(.19,.58,age)*smooth(1.12,.64,age)
        const yaw=Math.atan2(p.x-target.x,p.z-target.z)
        p.heading=avatar.group.rotation.y=m.yaw+wrap(yaw-m.yaw)*smooth(0,.36,age)
        if(m.returned&&receiver){
          receiver.group.rotation.y+=wrap(yaw+Math.PI-receiver.group.rotation.y)*smooth(0,.44,age)*smooth(1.12,.7,age)
          goal=new Vector3((target.x+p.x)/2-.093*Math.cos(yaw),p.y+1.12,(target.z+p.z)/2+.093*Math.sin(yaw))
          angle=yaw-Math.PI/2
        }else if(bag){
          angle=bag.angle
          goal=new Vector3(bag.x+.093*Math.sin(angle),bag.y+.39,bag.z+.093*Math.cos(angle))
          const b=avatar.bones
          const bend=1.04*weight
          b.Hips.position.y-=.836*(1-Math.cos(bend))
          b.Spine.rotation.x-=.97*weight
          for(const side of ['L','R']){
            b['Thigh'+side].rotation.x+=bend
            b['Shin'+side].rotation.x-=2*bend
            b['Foot'+side].rotation.x+=bend
          }
        }
      }
    }
    const grip=(person:Person,k:number,offset=0)=>{
      const local=new Vector3(-.37,.84,-.12)
      if(goal&&k){
        const q=goal.clone()
        q.x+=offset*Math.sin(angle);q.z+=offset*Math.cos(angle)
        local.lerp(person.group.worldToLocal(q),k)
      }
      const receiving=m?.returned?person===receiver:person===avatar
      const grasp=m&&!m.done&&receiving?smooth(0,.15,age):1
      const wrist=reach(person,false,local.x,local.y,local.z,(.94+.06*k)*grasp)
      return person.group.localToWorld(wrist.clone())
    }
    const fitted=this.carriedPose?.(m||driving||blocked?undefined:e.carrying,t)
    const hand=fitted?.pos??(e.carrying!==undefined||goal?grip(avatar,weight):undefined)
    let other:Vector3|undefined
    if(m&&goal&&m.returned&&receiver)other=grip(receiver,weight,-.186)
    if(m&&goal&&hand){
      let publish:(()=>number[])|undefined
      const effect=()=>{
        if(!m.returned){
          if(!bag||e.bags.get(m.id)!==bag||this.falling?.(m.id)||this.fitPickup?.(bag)===false)return false
          publish=this.observe?.(bag,hand)
          return e.pickup(p,bag)
        }
        if(!other||other.distanceTo(goal.clone().add(new Vector3(-.186*Math.sin(angle),0,-.186*Math.cos(angle))))>=.055)return false
        if(e.property&&(!owner||!e.property('return',{id:m.id,x:owner.x,y:owner.y,z:owner.z,angle:owner.a})))return false
        e.carrying=undefined
        return true
      }
      if(this.contact(weight,hand.distanceTo(goal),effect)){
        m.source=bag
        // Keep the receiver's original wrist on the handoff strap through
        // the arm's return and the half-second chase-camera recovery.
        if(m.returned)this.recovery={id:m.id,until:m.start+1.12+.50}
        result={id:m.id,returned:m.returned,witnesses:publish?.()}
      }
    }
    const hold=(id:number,person:Person,wrist:Vector3,k=0,reverse=false,resident?:typeof fitted)=>{
      const natural=person.group.rotation.y+Math.PI/2
      const adopted=person===avatar?fitted:resident
      const yaw=adopted?.yaw??natural+wrap(angle+(reverse?Math.PI:0)-natural)*k
      const pos=adopted?.pos??wrist.clone().sub(new Vector3(.093*Math.sin(yaw),.381,.093*Math.cos(yaw)))
      const old=this.last.get(id),dt=old?t-old.time:0
      const velocity=person===avatar?new Vector3(p.vx,p.vy,p.vz):new Vector3(),spin=new Vector3()
      if(old&&dt>0&&dt<=.1){
        velocity.subVectors(pos,old.pos).divideScalar(dt)
        spin.y=wrap(yaw-old.yaw)/dt
      }
      this.air.delete(id)
      held.set(id,{pos,yaw,time:t,velocity,spin})
      const mesh=placeBag(pos,yaw,person)
      if(adopted)mesh.quaternion.copy(adopted.rotation)
    }
    for(const r of crowd.selected){
      // Ease the arm out of its last hold only on the releasing blow.
      // The object itself has already detached, even if the owner stays up.
      const fall=e.active.get(r.id)
      const recovery=this.falling?this.falling(r.id):fall?.mode==='down'
      if(fall&&recovery&&r.actor&&!r.actor.person.body?.controlled&&e.bags.has(r.id)&&t-fall.impact<.18){
        const npc=r.actor.person
        if(this.falling){
          // Solve each end first. Interpolating the weight of the second
          // joint while solving the first can flip the elbow mid-recovery.
          const joints=[npc.bones.ArmL,npc.bones.ForeL,npc.bones.HandL]
          const reaction=joints.map(b=>b.quaternion.clone())
          reach(npc,false,-.37,.84,-.12,.94)
          const blend=smooth(0,.18,t-fall.impact)
          joints.forEach((b,i)=>b.quaternion.slerp(reaction[i],blend))
        }else reach(npc,false,-.37,.84,-.12,.94*smooth(.18,0,t-fall.impact))
      }
      if(!carries(r,e)||gap(p,r)>32||!r.actor?.person.group.visible||e.carrying===r.id||e.bags.has(r.id)||
        e.active.get(r.id)?.mode==='down'||crowd.dogs.visible.has(r.id))continue
      const npc=r.actor.person
      if(m?.id===r.id&&other)hold(r.id,npc,other,weight,true)
      else{
        const recovering=this.recovery?.id===r.id&&t<this.recovery.until
        // The carry layer first runs on the next animation sample. Capture
        // this frame's original hold before it reserves the arm.
        let wrist:Vector3|undefined
        const prepare=()=>wrist??=grip(npc,0)
        const pose=recovering?undefined:this.residentPose?.(r.id,npc,t,prepare)
        hold(r.id,npc,pose?.pos??prepare(),0,false,pose)
      }
    }
    for(const b of e.bags.values()){
      const falling=this.falling?.(b.id)
      if(falling)this.air.delete(b.id)
      const from=falling?undefined:this.last.get(b.id)
      if(from)this.air.set(b.id,{...from,start:t})
      const flight=this.air.get(b.id)
      const pos=new Vector3(b.x,b.y+.009,b.z)
      let yaw=b.angle
      if(flight){
        const u=Math.min(1,(t-flight.start)/.34)
        const height=pos.y
        pos.lerp(flight.pos,1-u)
        pos.y=flight.pos.y+(height-flight.pos.y)*u*u
        yaw=flight.yaw+wrap(yaw-flight.yaw)*u
        if(u===1)this.air.delete(b.id)
      }
      if(gap(p,b)<=48)placeBag(pos,yaw)
    }
    if(e.carrying!==undefined&&!this.falling?.(e.carrying)&&!driving&&hand)hold(e.carrying,avatar,hand,weight)
    this.last=held
    for(let i=this.count;i<this.pool.length;i++){
      this.pool[i].visible=false
      carriedBy.delete(this.pool[i])
    }
    return result
  }
}
