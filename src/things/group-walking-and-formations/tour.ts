import {Vector3} from 'three'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {library} from '../locomotion-gaits/clips.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import {sweep} from './formation.ts'
import type {Party,Walker} from './index.ts'

export function file(roster:Walker[],halt=false){
  let back=0
  return roster.map((w,i)=>{
    if(i)back+=Math.max(i===1?1.2:halt?.8:1,w.radius+roster[i-1].radius+.2)
    return {row:i,back,r:0}
  })
}

export class Tour{
  phase:'ready'|'turn'|'back'|'return'|'waiting'|'done'|'handover'='ready'
  progress=0
  age=0
  angle=0
  from=0
  dots=[0,0]
  blocked=false
  toes=0
  private lastPlant=-1
  private clips?:ReturnType<typeof library>
  private restore?:()=>void
  readonly p:Party
  constructor(p:Party){this.p=p}
  async prepare(){
    const {abort:{signal},members:[a]}=this.p
    if(!a.body?.body)throw Error('Missing guide rig')
    const url='/assets/things/locomotion-gaits/forward/manifest.json'
    const level=await loadLevel(readAsset(await (await fetch(url,{signal})).json()),'student',0,signal)
    try{
      signal.throwIfAborted()
      this.clips=library(a.body.body,level.animations.slice(),level.parts.get('rig')!.userData.tracks)
    }finally{level.release()}
  }
  clear(){
    const p=this.p,[a,b]=p.members,{nav,ctx}=p.system
    const end=a.s+3-this.progress,{edge,end:limit}=p.track.at(a.s)
    if(this.blocked||!b||p.gate||edge.gate||edge.signal||edge.closed||edge.support!=='ground'||end>limit+1e-8||
      p.members.some(w=>w.held||!p.speed(w)||Math.hypot(w.g.x-a.g.x,w.g.z-a.g.z)>8)||
      !p.conversation.clear(a,b)||p.track.width(a.s,end,p.strips)<=2*a.radius)return false
    if(['stair','stairs','lift','crossing','ramp'].includes(edge.kind))return false
    for(let s=a.s;s<end;s+=.05){
      const v=p.track.point(s,a.r)
      if(!(Math.abs(nav.height(edge,[v.x,v.z])-a.g.y)<=.04))return false
    }
    const dest=p.track.point(end,a.r)
    if(Math.abs(nav.height(edge,[dest.x,dest.z])-a.g.y)>.04||
      !nav.clearSection(edge,[a.g.x,a.g.z],[dest.x,dest.z],a.profile))return false
    if(p.obstacle&&sweep(a.g,dest,p.track.point(p.obstacle.s,p.obstacle.r))<a.radius+p.obstacle.radius)return false
    if(Math.abs(a.g.y-ctx.player.y)<1.74&&sweep(a.g,dest,ctx.player)<a.radius+.39)return false
    return p.pinned||ctx.people.selected.every(o=>p.members.some(w=>w.city===o.id)||Math.abs(o.y-a.g.y)>1.74||sweep(a.g,dest,o)>=a.radius+.3)
  }
  pivot(a:Walker){
    const feet=a.body!.feet,old=feet.gait
    // The inside foot bears the first half turn. Move the other sole,
    // exchange support, then settle before taking the first reverse step.
    const plan=(second:boolean)=>{
      const u=this.age/.3-Number(second),planted=u<0||u>=1
      return {planted,u:Math.min(1,Math.max(0,u)),travel:0,pivot:1,
        lift:planted?0:.075*Math.sin(Math.PI*u),roll:0}
    }
    feet.gait=()=>({L:plan(this.phase==='turn'),R:plan(this.phase!=='turn')})
    this.restore=()=>{feet.gait=old;feet.reset();this.restore=undefined}
  }
  plant(a:Walker){
    const feet=a.body!.feet,old=feet.gait,dir=feet.gaitDirection
    const {fx,fz}=this.p.track.at(a.s)
    feet.gaitDirection=new Vector3(fx,0,fz)
    const plan=(offset:number)=>{
      const phase=(this.progress/1.1+offset)%1,planted=phase<.575
      const u=planted?phase/.575:(phase-.575)/.425
      return {planted,u,pivot:u<.22?1:0,travel:.31625*(planted?1-2*u:2*smoothWeight(u)-1),
        lift:planted?0:.09*Math.sin(Math.PI*u),roll:planted?-.175*(1-smoothWeight(u/.22))+.43*smoothWeight((u-.74)/.26):.43-.605*smoothWeight((u-.49)/.51)}
    }
    feet.reset()
    feet.gait=()=>({L:plan(0),R:plan(.5)})
    this.restore=()=>{feet.gait=old;feet.gaitDirection=dir;feet.reset();this.restore=undefined}
  }
  pose(w:Walker){
    if(w!==this.p.members[0]||!w.body?.body||w.body.body.controlled)return
    if(this.phase==='back'){
      this.clips?.layer(1,this.progress/1.1%1,1)
      w.body.feet.refit(w.body)
      for(const side of ['L','R'] as const){
        const step=w.body.feet.plan?.[side],lock=w.body.feet.locks[side]
        const plant=Math.floor(this.progress/1.1*2+1e-8)
        if(step?.planted&&step.pivot===1&&lock?.pivot===1&&plant!==this.lastPlant){
          this.lastPlant=plant;this.toes++
        }
      }
    }else if(this.phase==='turn')w.body.bones.Head.rotation.y+=.55*Math.sin(Math.PI*Math.min(1,this.age/.6))
  }
  follow(dt:number,halt:boolean){
    const {p}=this,[a]=p.members,slots=file(p.members,halt)
    for(const [i,w] of p.members.entries()){
      w.slot=slots[i]
      if(!i)continue
      const target=Math.min(a.s-w.slot.back,w.s+Math.min(1,p.speed(w))*dt)
      if(target>w.s)p.move(w,target,w.r,dt)
    }
  }
  forward(){
    this.restore?.()
    this.p.conversation.stop()
    this.from=this.angle;this.age=0;this.phase='return';this.pivot(this.p.members[0])
    this.p.emit('turn-forward',this.p.leader)
  }
  step(dt:number){
    const p=this.p,[a,b]=p.members
    if(this.phase==='handover')return false
    if(this.phase==='done')return true
    const {fx,fz}=p.track.at(a.s),yaw=Math.atan2(-fx,-fz)
    if(this.phase==='ready'||this.phase==='waiting'){
      if(!this.clear()){
        if(this.phase==='waiting')this.follow(dt,true)
        return this.phase==='ready'
      }
      this.age=0;this.phase='turn';this.pivot(a);p.emit('turn',a.id)
    }
    if(this.phase!=='return'&&!this.clear()){p.emit('interrupted',a.id);this.forward()}
    if(this.phase==='back'){
      const d=Math.min(2-this.progress,Math.min(1,...p.members.map(w=>p.speed(w)))*dt)
      if(!p.move(a,a.s+d,a.r,dt)){this.forward();return false}
      this.progress+=d
      this.follow(dt,false)
      if(this.progress>=2-1e-9)this.forward()
    }else{
      this.age+=dt
      const t=smoothWeight(this.age/.6)
      this.angle=this.phase==='turn'?Math.PI*t:this.from*(1-t)
      if(this.phase==='return'&&this.age>=.78-1e-9){
        this.restore?.()
        this.phase=this.progress>=2-1e-9?'done':'waiting'
        p.emit('forward',a.id)
      }
    }
    a.g.a=yaw+this.angle
    const x=-Math.sin(a.g.a),z=-Math.cos(a.g.a),dx=b.g.x-a.g.x,dz=b.g.z-a.g.z
    this.dots=[(x*dx+z*dz)/Math.hypot(dx,dz),x*fx+z*fz]
    if(this.phase==='turn'&&this.age>=.78-1e-9){
      if(this.dots[0]>=.5&&this.dots[1]<=-.5){
        this.restore?.();this.phase='back';this.plant(a);p.emit('backing',a.id)
        p.conversation.step(p.time,[a,b],()=>0)
      }else this.forward()
    }else if(this.phase==='back')p.conversation.step(p.time,[a,b],()=>1)
    return false
  }
  stop(){this.restore?.()}
}
