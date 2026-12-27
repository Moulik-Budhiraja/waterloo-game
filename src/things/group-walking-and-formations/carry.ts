import {Matrix4,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {fitContact} from '../character-animation/hands.ts'
import {masks,owns,playLayer,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import {sampleBody,sides} from '../character-animation/rig.ts'
import type {Person} from '../../people.ts'
import type {Party,Walker} from './index.ts'
import {armSweep} from './hands.ts'
import {sweep} from './formation.ts'

export async function childModel(signal:AbortSignal){
  const response=await fetch('/assets/things/group-walking-and-formations/child.glb',{signal})
  if(!response.ok)throw Error('Missing age-four body')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  signal.throwIfAborted()
  return scene
}

// The adult pose evaluator assumes a .948 m pelvis and .094 m soles.
// Restore the smaller bind lengths before applying the passenger pose.
export function childPose(npc:Person,seated:number,phase=0,speed=0){
  const b=npc.bones
  b.Hips.position.set(0,.46,0)
  b.Hips.rotation.set(0,0,0)
  for(const side of sides){
    const sign=side==='L'?-1:1
    const swing=sign*Math.cos(phase)*speed,flex=Math.max(0,-sign*Math.sin(phase))*.72*speed
    b['Thigh'+side].rotation.set(1.23*seated+.47*swing+.5*flex,-sign*.24*seated,sign*.78*seated)
    b['Shin'+side].rotation.set(-1.39*seated-flex,0,0)
    b['Foot'+side].rotation.set(-.25*seated-.47*swing+.5*flex,0,0)
    if(seated||!owns(npc.body,'Arm'+side)){
      b['Arm'+side].rotation.set(.99*seated-.29*swing,0,sign*(.12+.18*seated))
      b['Fore'+side].rotation.set(.18+.6*seated,0,0)
    }
  }
  npc.footShade.visible=!seated
  for(const shadow of npc.shadow)shadow.visible=!seated
}

const reach=.267,seat=.601,lift=1.268,total=1.602,turn=.6
type Phase='ready'|'pickup'|'undo'|'turn'|'carry'|'lower'|'recover'|'ground'|'finished'|'physics'
export class Carry{
  phase:Phase='ready'
  age=0
  loaded=false
  back=false
  seat=false
  denied=false
  pending=false
  bend=0
  rise=0
  fit=[false,false]
  layers:Layer[]=[]
  readonly p:Party
  readonly a:Walker
  readonly b:Walker
  yaw:number
  readonly radius:number
  constructor(p:Party,a:Walker,b:Walker){
    this.p=p;this.a=a;this.b=b
    this.yaw=a.g.a
    this.radius=Math.max(a.radius,Math.hypot(.19,.29)+b.radius)
  }
  safe(landing:boolean){
    const {p,a,b}=this,{nav,ctx}=p.system,{edge}=p.track.at(a.s)
    const r=a.r+(landing?.6:0),point=p.track.point(a.s,r)
    const radius=landing?b.radius:this.radius
    const profile={...a.profile,radius,height:landing?1.04:Math.max(1.74,a.profile.height??0)}
    if(p.gate||edge.gate||this.denied&&landing||edge.support!==p.track.at(b.s).edge.support||
      Math.abs(nav.height(edge,[point.x,point.z])-a.g.y)>.025||
      Math.abs(r)+radius>p.track.width(a.s-radius,a.s+radius,p.strips)/2||
      !nav.clearSection(edge,[point.x,point.z],[point.x,point.z],profile))return false
    if(landing)for(const offset of [-.07,.07]){
      const sole=p.track.point(a.s+offset,r)
      if(Math.abs(nav.height(edge,[sole.x,sole.z])-a.g.y)>.015||
        !nav.clearSection(edge,[sole.x,sole.z],[sole.x,sole.z],b.profile))return false
    }
    if(p.members.some(w=>w!==a&&w!==b&&sweep(point,point,w.g)<radius+w.radius))return false
    if(p.obstacle&&sweep(point,point,p.track.point(p.obstacle.s,p.obstacle.r))<radius+p.obstacle.radius)return false
    if(Math.abs(ctx.player.y-a.g.y)<1.74&&sweep(point,point,ctx.player)<radius+.39)return false
    return p.pinned||ctx.people.selected.every(o=>p.members.some(w=>w.city===o.id)||Math.abs(o.y-a.g.y)>1.74||sweep(point,point,o)>=radius+.3)
  }
  // Walk the passenger volume through the same arc as position(), with
  // samples less than five centimetres apart even around the outside.
  clearArc(lowering:boolean){
    const {p,a,b}=this,{ctx}=p.system,up=new Vector3(0,1,0)
    let previous
    for(let i=0;i<=48;i++){
      const rise=Math.min(1,i/24),angle=lowering?rise:Math.max(0,i/24-1)
      const v=this.offset(rise).applyAxisAngle(up,this.yaw-Math.PI/2*(1-angle))
      v.x+=a.g.x;v.y+=a.g.y;v.z+=a.g.z
      const from=previous??v
      if(ctx.physics.blocked(v.x,v.y+.03,v.z,b.radius,b.profile.height??1.04)||
        p.obstacle&&sweep(from,v,p.track.point(p.obstacle.s,p.obstacle.r))<b.radius+p.obstacle.radius||
        Math.abs(v.y-ctx.player.y)<1.74&&sweep(from,v,ctx.player)<b.radius+.39||
        p.members.some(w=>w!==a&&w!==b&&sweep(from,v,w.g)<b.radius+w.radius)||
        !p.pinned&&ctx.people.selected.some(o=>!p.members.some(w=>w.city===o.id)&&Math.abs(o.y-v.y)<1.74&&sweep(from,v,o)<b.radius+.3))return false
      previous=v
    }
    return true
  }
  offset(rise:number){return new Vector3(.19*rise,.67*rise,-.6+.31*rise)}
  begin(){
    const {p,a,b}=this,people=p.system.people,adult=a.body?.body,child=b.body?.body,age=people.get(b.id)?.age??99
    if(this.phase!=='ready')return
    if(!adult||!child||a.held||b.held||!a.carry||!b.carry||b.dependentOn!==a.id||people.edge(a.id,b.id)?.label!=='parentOf'||
      (people.get(a.id)?.age??0)<18||age>4&&!(age===5&&b.owner.supportProfile?.())||
      Math.abs(b.r-a.r-.6)>.01||Math.abs(a.s-b.s)>.01||Math.abs(child.bones.ShinL.position.length()-.2)>.04||
      !this.safe(true)||!this.safe(false)||!this.clearArc(false)||sides.some(s=>owns(adult,'Arm'+s))){
      this.phase='finished';p.emit('refused',a.id,'carry');return
    }
    for(const [body,mask] of [[adult,{...masks.L,...masks.R}],[child,masks.full]] as const){
      const result=playLayer(body,{kind:'paired',mask,start:0,token:p.id+'/carry',rate:1,loop:true,clip:{duration:1}})
      if(!result.accepted){this.stop();this.phase='finished';p.emit('refused',a.id,'occupied');return}
      this.layers.push(result.layer)
    }
    this.phase='pickup';this.position();p.emit('begin',a.id,'carry')
  }
  resume(){
    const {a,b,p}=this,adult=a.body?.body,child=b.body?.body
    if(!adult||!child||b.dependentOn!==a.id||p.system.people.edge(a.id,b.id)?.label!=='parentOf'||
      !this.safe(false)||Math.abs(child.bones.ShinL.position.length()-.2)>.04)throw Error('Missing confirmed support')
    for(const [body,mask] of [[adult,{...masks.L,...masks.R}],[child,masks.full]] as const){
      const result=playLayer(body,{kind:'paired',mask,start:0,token:p.id+'/carry',rate:1,loop:true,clip:{duration:1}})
      if(!result.accepted)throw Error('Occupied support')
      this.layers.push(result.layer)
    }
    this.loaded=this.back=this.seat=true;this.phase='carry';b.g.carried=true
    b.body!.feet.reset();this.position();p.pose(b);p.pose(a)
    if(!this.fit.every(Boolean))throw Error('Missing support fit')
  }
  lower(){
    if(this.phase==='pickup'&&this.loaded||this.phase==='turn'){this.pending=true;return}
    if(this.phase!=='carry'||!this.safe(true)||!this.clearArc(true)||this.b.nonWalker)return
    this.phase='lower';this.age=0;this.pending=false;this.p.emit('lowering',this.b.id)
  }
  cancel(reason='cancel'){
    if(this.phase==='pickup'&&!this.loaded)this.phase='undo'
    else if(this.phase==='lower')this.phase='recover'
    else if(this.loaded){this.pending=true;return}
    else return
    this.p.emit(reason,this.b.id)
  }
  position(){
    const {a,b,age,phase}=this
    const lowering=phase==='lower'||phase==='recover'||phase==='ground'
    const raised=phase==='carry'||phase==='turn'
    const q=lowering?total-age:raised?total:age
    this.rise=raised?1:smoothWeight((q-(lowering?seat:lift))/(total-(lowering?seat:lift)))
    this.bend=(1-this.rise)*smoothWeight(q/reach)
    const rotation=phase==='turn'?smoothWeight(age/turn):phase==='carry'?1:lowering?1-smoothWeight(age/(total-seat)):0
    a.g.a=this.yaw-Math.PI/2*(1-rotation)
    b.g.a=a.g.a+Math.PI
    const local=this.offset(this.rise).applyAxisAngle(new Vector3(0,1,0),a.g.a)
    b.g.x=a.g.x+local.x;b.g.z=a.g.z+local.z;b.g.y=a.g.y+local.y;b.g.moving=0
    const {fx,fz}=this.p.track.at(a.s)
    b.s=a.s+local.x*fx+local.z*fz;b.r=a.r+local.z*fx-local.x*fz
  }
  pose(w:Walker,npc:Person){
    if(!npc.body||npc.body.controlled||w!==this.a&&w!==this.b)return
    if(w===this.b){
      if(npc.bones.ShinL.position.length()<.3)childPose(npc,this.rise,w.g.phase,w.g.moving)
      return
    }
    if(!this.layers.length)return
    const {bend,a,b,p}=this,bones=npc.bones
    if(bend){
      // A two-foot squat follows the current heading. Old gait anchors
      // still point down the path when lowering to a lateral stance.
      bones.Hips.position.set(0,.948-.568*bend,.055*bend)
      bones.Hips.rotation.set(0,0,0)
      bones.Spine.rotation.set(-.70*bend,0,0)
      bones.Chest.rotation.set(.045*bend,0,0)
      bones.Head.rotation.set(.46*bend,0,0)
      const dy=bones.Hips.position.y-.114,dz=bones.Hips.position.z-.008
      const flex=Math.acos(Math.min(1,Math.hypot(dy,dz)/.834)),tilt=Math.atan2(dz,dy)
      for(const side of sides){
        bones['Thigh'+side].rotation.set(tilt+flex-.026,0,0)
        bones['Shin'+side].rotation.set(-2*flex+.072,0,0)
        bones['Foot'+side].rotation.set(flex-tilt-.046,0,0)
      }
    }
    const q=this.phase==='ground'?total-this.age:this.phase==='pickup'||this.phase==='undo'?this.age:total
    for(const [i,side] of sides.entries()){
      const upper=side==='R',offset=new Vector3(upper?.034:-.078,upper?.685:.416,upper?-.078:.036)
      offset.applyAxisAngle(new Vector3(0,1,0),a.g.a)
      // Back palm faces the chest, fingers lie across the shoulder blades.
      // The other palm faces up under the seat, with the elbow outside.
      const frame=new Matrix4().makeRotationY(a.g.a)
      if(upper)frame.multiply(new Matrix4().makeRotationY(Math.PI/2)).multiply(new Matrix4().makeRotationX(Math.PI/2))
      else frame.multiply(new Matrix4().makeRotationZ(Math.PI/2))
      frame.setPosition(b.g.x+offset.x,b.g.y+offset.y,b.g.z+offset.z)
      const result=fitContact(npc.body,{side,frame,socket:'palm',level:p.track.at(a.s).edge.support,object:b.id,
        part:upper?'back':'seat',revision:1,pole:new Vector3(upper?1:-.6,-1,0),sweep:armSweep(p)},smoothWeight(q/(upper?reach:seat)))
      this.fit[i]=result.status==='fit'
    }
  }
  step(dt:number){
    const {p,a,b}=this
    if(this.phase==='ready'||this.phase==='finished')return true
    if(this.phase==='physics')return false
    if(this.phase==='carry'){
      if(!a.carry||!b.carry)this.pending=true
      if(this.pending)this.lower()
      if(this.phase==='carry'){
        if(!this.pending&&this.safe(false)&&!b.held&&p.system.ctx.people.hold!==b.city){
          if(p.members.length>2)p.walk(dt,p.members.filter(w=>w!==b))
          else{
            const d=p.speed(a)*dt
            p.move(a,Math.min(p.track.end,p.track.at(a.s).end,a.s+d),a.r,dt)
          }
          const {fx,fz}=p.track.at(a.s)
          this.yaw=Math.atan2(-fx,-fz)
        }
        this.position()
        if(a.s>=p.track.end-1e-9)this.pending=true
        return false
      }
    }
    if((!a.carry||!b.carry)&&this.phase==='pickup'&&!this.loaded)this.cancel()
    if(this.phase==='lower'&&(!this.safe(true)||!this.safe(false)))this.cancel('miss')
    this.age=Math.max(0,this.age+dt*(this.phase==='undo'||this.phase==='recover'?-1:1))
    this.position()
    p.pose(b);p.pose(a)
    if(this.phase==='pickup'){
      if(!this.loaded&&(!this.safe(false)||this.layers.some(l=>l.ended)||this.age>=reach&&!this.fit[1]||this.age>=seat&&!this.fit[0])){
        this.cancel('miss');return false
      }
      if(!this.back&&this.age>=reach-1e-9){this.back=true;p.emit('back-contact',b.id)}
      if(!this.seat&&this.age>=seat-1e-9){this.seat=true;p.emit('seat-contact',b.id)}
      if(!this.loaded&&this.age>=lift-1e-9){
        if(!this.safe(true)||!this.clearArc(false)){this.cancel('miss');return false}
        this.loaded=true;b.g.carried=true;b.body!.feet.reset();p.emit('lifted',b.id)
      }
      if(this.age>=total-1e-9){
        this.phase='turn';this.age=0;p.emit('settled',b.id)
      }
    }else if(this.phase==='turn'&&this.age>=turn-1e-9||this.phase==='recover'&&this.age<1e-9){
      p.emit(this.phase==='turn'?'forward':'settled',a.id)
      this.phase='carry';this.age=0
    }else if(this.phase==='lower'&&this.age>=total-seat-1e-9){
      if(!this.safe(true)){this.cancel('miss');return false}
      this.loaded=false;b.g.carried=false;this.phase='ground';b.body!.feet.reset();p.emit('grounded',b.id)
    }else if(this.phase==='ground'&&this.age>=total-1e-9||this.phase==='undo'&&this.age<1e-9){
      this.stop();this.phase='finished';p.emit('finish',b.id,'carry')
      if(p.cancelled)p.end(p.cancelled)
    }
    return false
  }
  handoff(){
    if(this.phase==='physics')return
    this.phase='physics'
    const pair=[this.a,this.b].map(w=>{
      const pose=w.body?.body&&sampleBody(w.body.body,this.p.time)
      const dt=this.p.lastDt||1
      return {id:w.id,pose,velocity:{x:(w.g.x-w.previous.x)/dt,y:(w.g.y-w.previousY)/dt,z:(w.g.z-w.previous.z)/dt}}
    })
    this.a.owner.balanceLost?.(pair)
    this.p.emit('balance-lost',this.a.id)
  }
  stop(){for(const l of this.layers)stopLayer(l,'finished');this.layers=[]}
}
