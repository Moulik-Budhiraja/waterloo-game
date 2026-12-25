import {Quaternion,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {fixture as controllerFixture} from '../player-controller/qa.ts'
import type {bodyLab} from '../physics-and-ragdoll/lab.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import {sides,sole} from '../character-animation/rig.ts'

export function fixture(ctx:Context,test:ReturnType<typeof controllerFixture>,lab:ReturnType<typeof bodyLab>,readRide:()=>unknown){
  let available=true
  let hold:{hand:'L'|'R',anchor:Vec,part:string}|null=null
  function grip(hand:'L'|'R'|null,anchor?:Vec,part='rail',permitted=true){
    if(hand===null){hold=null;return true}
    const body=lab.handle(part)
    if(!permitted||!body||!anchor?.every(Number.isFinite)||!ctx.player.grounded)return false
    const socket=ctx.avatar.bones[hand==='L'?'ArmL':'ArmR'].getWorldPosition(new Vector3())
    const target=new Vector3(...lab.origin).add(new Vector3(...anchor))
    if(socket.distanceTo(target)>.8)return false
    const hit=lab.service.ray(socket.toArray(),target.toArray(),{actors:false,sensors:false})[0]
    if(hit&&hit.body!==body)return false
    const rail=lab.service.read(body)
    if(!rail||!lab.service.ray(target.toArray(),rail.position,{owner:'lab'}).some(h=>h.body===body))return false
    hold={hand,anchor:[...anchor],part}
    return true
  }
  function drive(id:string,offset:Vec,end:number,angle=0,axis:Vec=[0,1,0]){
    const h=lab.handle(id),s=lab.service,state=h&&s.read(h)
    if(!h||!state||Math.abs(angle)>=Math.PI)throw Error('Missing body or ambiguous drive')
    const position=new Vector3(...state.position).add(new Vector3(...offset)).toArray()
    const orientation=new Quaternion().setFromAxisAngle(new Vector3(...axis).normalize(),angle)
      .multiply(new Quaternion(...state.orientation!)).toArray()
    if(!s.drive(h,state,{position,orientation},end).ok)throw Error('Drive failed '+id)
  }
  function trace(){
    const motion=test.read()
    const pose=test.controller.deckPose()
    const inversePose=pose&&new Quaternion(...pose.orientation!).invert()
    const local=(v:Vector3)=>pose&&inversePose?v.sub(new Vector3(...pose.position)).applyQuaternion(inversePose):v
    ctx.avatar.group.updateWorldMatrix(true,true)
    const shoes=sides.map((side,i)=>{
      const foot=ctx.avatar.bones['Foot'+side],lock=ctx.avatar.feet.locks[side]
      const points=sole.map(z=>local(new Vector3(i?.004:-.004,-.094,z).applyMatrix4(foot.matrixWorld)))
      return {side,gap:points.map(v=>v.y-.05),drift:lock?points[lock.pivot].distanceTo(lock.point):null}
    })
    const sockets=sides.flatMap(side=>(['Hand','Foot'] as const).map(name=>{
      const bone=ctx.avatar.bones[`${name}${side}`]
      const p=bone.getWorldPosition(new Vector3()),q=bone.getWorldQuaternion(new Quaternion())
      const inverse=inversePose?.clone()
      return {name:name+side,world:p.toArray(),rotation:q.toArray(),
        local:pose&&local(p).toArray(),
        localRotation:inverse?.multiply(q).toArray()}
    }))
    return {tick:lab.tick,time:lab.tick/120,motion,ride:readRide(),grip:hold,sockets,shoes,
      events:test.trace().map(e=>({kind:e.kind,step:e.after.step,state:e.after.state,stop:e.stop,fault:e.fault}))}
  }
  return {
    async reset(...args:Parameters<typeof test.reset>){
      available=true;hold=null
      const origin=await test.reset(...args)
      test.legacyGaits(true)
      ctx.player.phase=0
      return origin
    },
    drive,trace,grip,
    availability(on:boolean){available=on},
    advance(seconds:number,hz=60){if(available)lab.advance(seconds,hz)},
    lifecycle(){hold=null;test.legacyGaits(false);test.clear()},
    measure(now:()=>number){
      const start=now(),tick=lab.tick
      for(let i=0;i<120;i++){
        test.controller.collect(1/120,{forward:i<90?1:0,right:0,jump:false,run:false},0)
        lab.service.advance(1/120)
      }
      return {duration:now()-start,ticks:lab.tick-tick,motion:test.read()}
    }
  }
}
