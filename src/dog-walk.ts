import * as T from 'three'
import {GLTFLoader,type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Grid,distSq,inRing,local,random,segments,type Pt} from './geo.ts'
import type {Physics} from './physics.ts'
import {sample,type Stroll} from './paths.ts'
import {contact,type Person} from './people.ts'

type Companion={chance:number,scale:number,lead:number}
export function dogClear(phys:Physics,x:number,y:number,z:number,a:number,occupied?:Pt[]){
  for(const offset of [-.44,0,.44]){
    const [u,v]=local(x,z,a,0,offset)
    if(phys.plan.at(u,v)||phys.wet(u,v)||Math.abs(phys.plan.floor(u,v)-y)>.15||
      phys.blocked(u,y+.05,v,.25,.8)||occupied?.some(([i,j])=>(i-u)**2+(j-v)**2<.25))return false
  }
  return true
}
export function dogRoutes(phys:Physics,paths:Stroll[]){
  const {plan}=phys
  const park=plan.data.areas.find(a=>a.name==='Waterloo Park')?.p
  const homes=new Grid<Pt>(40)
  for(const b of plan.data.blocks)if(['house','detached','semidetached_house','terrace','residential'].includes(b.kind))
    homes.add(b.p[0],...b.p[0],55)
  const lanes=new Grid<{a:Pt,b:Pt,r:number}>(24)
  for(const l of plan.data.streets){
    if(l.sky||l.w<2.5||!['foot','bike'].includes(l.type))continue
    for(const [a,b] of segments(l.p)){
      const r=l.w/2-.89
      lanes.addBox({a,b,r},[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],r)
    }
  }
  const result=new Map<Stroll,Companion>()
  for(const m of paths){
    if(m.priority||m.span<18)continue
    const rng=random(91837+(m.companionSeed??m.tag)),roll=rng()
    const green=park&&m.path.every(p=>inRing(...p,park))
    const chance=roll/(green?.32:.17)
    if(chance>=1)continue
    if(!green&&!m.path.every(([x,z])=>homes.at(x,z)?.some(([u,v])=>Math.hypot(u-x,v-z)<55)))continue
    // Check both directions and leave room to swing around at the endpoints.
    let clear=true
    outer:for(const [a,,length,yaw] of segments(m.path)){
      const n=Math.ceil(length/.48)
      for(let i=0;i<=n;i++){
        const [x,z]=local(...a,yaw,length*i/n,0)
        if(!lanes.at(x,z)?.some(l=>distSq(x,z,l.a,l.b)<=l.r*l.r)||
          phys.blocked(x,plan.floor(x,z)+.06,z,1.24,1.1)){
          clear=false;break outer
        }
        for(const side of [-.87,.87]){
          const [u,v]=local(x,z,yaw,0,side)
          if(plan.at(u,v)||phys.wet(u,v)||Math.abs(plan.floor(u,v)-plan.floor(x,z))>.17){
            clear=false;break outer
          }
        }
      }
    }
    if(!clear)continue
    const c={chance,scale:.86+rng()*.22,lead:.26+rng()*.22}
    const probe={...m,time:0}
    for(let t=0;t<2*(m.span/m.speed+2.7);t+=.12){
      sample(probe,t)
      const [x,z]=local(probe.x,probe.z,probe.a,-.76,-c.lead)
      if(!dogClear(phys,x,plan.floor(x,z),z,probe.a)){clear=false;break}
    }
    if(clear)result.set(m,c)
  }
  // Parallel strolls sometimes share the same trail for a whole block.
  const chosen=new Map<Stroll,Companion>()
  for(const [m,c] of [...result].sort((a,b)=>a[1].chance-b[1].chance)){
    if([...chosen.keys()].some(other=>other.path.some(([x,z])=>m.path.some(([u,v])=>Math.hypot(x-u,z-v)<12))))continue
    chosen.set(m,c)
  }
  return chosen
}
export function walkingDog(c:Companion,hour:number){
  return c.chance<((hour>=6&&hour<10)||(hour>=16&&hour<21)?1:hour>=5&&hour<23?.39:.09)
}

// The planted paw travels 28.4 cm during 60% of the exported cycle.
// Count the arc around the walker too, keeping the pose still during rests.
export function walkTime(m:Stroll,c:Companion,elapsed:number){
  const cycle=m.span/m.speed+2.7
  const t=elapsed+m.time,legs=Math.floor(t/cycle),rest=t%cycle-m.span/m.speed
  const turn=T.MathUtils.smoothstep(rest,.81,2.039)
  const arc=Math.PI*Math.hypot(.76,c.lead)
  return ((legs*(m.span+arc)+Math.min(m.span,t%cycle*m.speed)+turn*arc)/(.284/.6*c.scale))%1
}
// Refit the exported legs in model space. Only change render matrices so
// repeated mixer frames retain the original stride and swing height.
function groundLegs(model:T.Object3D,plan:Physics['plan']){
  const legs=['','001','002','003'].map((suffix,i)=>{
    const side=i%2?'001':''
    const paw=model.getObjectByName('Paw'+suffix)!
    const heel=model.getObjectByName('Pastern'+suffix)!
    const upper=model.getObjectByName((i<2?'Arm':'Thigh')+side)!
    const lower=model.getObjectByName((i<2?'Forearm':'Shank')+side)!
    const parts=[paw,heel,upper,lower]
    for(const part of parts)part.matrixAutoUpdate=false
    return {paw,heel,upper,lower,front:i<2}
  })
  const point=new T.Vector3(),ankle=new T.Vector3(),knee=new T.Vector3()
  const scale=new T.Vector3()
  function segment(part:T.Object3D,from:T.Vector3,to:T.Vector3){
    // The meshes in tools/dog.py extend 21.2 cm down their local Y axis.
    scale.set(1,from.distanceTo(to)/.212,1)
    part.matrix.makeRotationX(Math.atan2(from.z-to.z,from.y-to.y)).scale(scale).setPosition(from)
    part.matrixWorldNeedsUpdate=true
  }
  return ()=>{
    for(const {paw,heel,upper,lower,front} of legs){
      paw.updateMatrix()
      heel.updateMatrix()
      point.copy(paw.position).applyMatrix4(model.matrix)
      const dy=(plan.floor(point.x,point.z)-model.position.y)/model.scale.y
      // The pastern is centred halfway from the paw to the ankle.
      ankle.copy(heel.position).multiplyScalar(2).sub(paw.position)
      ankle.y+=dy
      const hip=upper.position
      // Same equal-length links and opposing knee bends as the Blender rig.
      const length=front?.206:.208
      const bend=Math.sqrt(Math.max(.0004,length*length-hip.distanceToSquared(ankle)/4))
      const offset=(front?bend:-bend)/Math.hypot(ankle.y-hip.y,ankle.z-hip.z)
      knee.lerpVectors(hip,ankle,.5)
      knee.y+=(ankle.z-hip.z)*offset
      knee.z-=(ankle.y-hip.y)*offset
      segment(upper,hip,knee)
      segment(lower,knee,ankle)
      paw.matrix.elements[13]+=dy
      heel.matrix.elements[13]+=dy
    }
  }
}

export function dogSlot(asset:GLTF,size=1,plan?:Physics['plan']){
  const root=new T.Group(),model=asset.scene.clone()
  const fit=plan?groundLegs(model,plan):undefined
  const ring=model.getObjectByName('Lead_loop')!
  const mixer=new T.AnimationMixer(model)
  // Moss exports separate actions for each joint. Play them on one clock.
  const gait=new T.AnimationClip('stride',-1,asset.animations.flatMap(clip=>clip.tracks))
  const walk=mixer.clipAction(gait)
  // Sample each whole leg at mid-stance. No single stride frame plants all four paws.
  const stance=gait.tracks.map(track=>{
    const [bone]=track.name.split('.')
    const index=Number(bone.match(/\d+$/)?.[0]??0)
    const front=/^(Arm|Forearm)/.test(bone)||/^(Paw|Pastern)/.test(bone)&&index<2
    const leg=/^(Arm|Forearm|Paw|Pastern|Thigh|Shank)/.test(bone)
    const phase=leg?(.3+(front?(size<1?.19:.25):0)+(index%2)*.5)%1:0
    const i=Math.round(phase*(track.times.length-1)),n=track.getValueSize()
    const still=track.clone()
    still.times=new Float32Array([0])
    still.values=track.values.slice(i*n,i*n+n)
    return still
  })
  const stand=mixer.clipAction(new T.AnimationClip('stand',1,stance))
  let active=walk.play()
  const points=new T.BufferAttribute(new Float32Array(13*3),3)
  const cord=new T.Line(new T.BufferGeometry().setAttribute('position',points),new T.LineBasicMaterial({color:0x17484b}))
  cord.frustumCulled=false
  root.add(model,cord)
  if(typeof document!=='undefined')model.add(contact(.68*size,1.34*size))
  const hand=new T.Vector3(),end=new T.Vector3()
  function attach(target:T.Vector3){
    root.worldToLocal(end.copy(target))
    const length=hand.distanceTo(end)
    const sag=Math.min(length*.32,T.MathUtils.clamp(.42-.24*length,.055,.24))
    for(let i=0;i<points.count;i++){
      const t=i/(points.count-1)
      points.setXYZ(i,T.MathUtils.lerp(hand.x,end.x,t),T.MathUtils.lerp(hand.y,end.y,t)-4*t*(1-t)*sag,T.MathUtils.lerp(hand.z,end.z,t))
    }
    points.needsUpdate=true
  }
  return {root,attach,pose(npc:Person,x:number,y:number,z:number,a:number,c:Companion,time:number,attached=true,standing=false,loose?:T.Vector3){
    cord.visible=attached
    model.position.set(x,y,z);model.rotation.y=a;model.scale.setScalar(c.scale)
    const action=standing?stand:walk
    if(action!==active){active.stop();active=action.play()}
    mixer.setTime(standing?0:gait.tracks[0].times[0]+time)
    if(loose)hand.copy(loose)
    else npc.bones.HandL.localToWorld(hand.set(0,-.064,-.018))
    ring.getWorldPosition(end)
    fit?.()
    root.worldToLocal(hand)
    attach(end)
    root.visible=true
  }}
}

export type WalkFrame={slot:ReturnType<typeof dogSlot>,route:Stroll,c:Companion,elapsed:number,
  x:number,y:number,z:number,a:number,threat:boolean}
export const walkSkins=new WeakMap<Physics,(frame?:WalkFrame)=>void>()

export class DogWalks {
  routes:ReturnType<typeof dogRoutes>
  pool:ReturnType<typeof dogSlot>[]=[]
  asset?:GLTF
  end?:(id:number)=>T.Vector3|undefined
  visible=new Map<number,T.Vector3>()
  loading=false
  available?:(id:string|Stroll)=>boolean
  body?:(id:string|Stroll,x:number,y:number,z:number)=>void
  reserved=0
  used=0
  private world:Physics
  constructor(phys:Physics,paths:Stroll[]){
    this.world=phys
    this.routes=dogRoutes(phys,paths)
    // Established pairs keep their original resident IDs for Talk, saved
    // contacts and clothing. Swap the displaced walker into the vacated slot.
    const byId=new Map(paths.map(m=>[m.tag,m]))
    for(const m of this.routes.keys()){
      const id=m.companionSeed
      if(id===undefined||id===m.tag||id>=100000)continue
      const other=byId.get(id)
      if(other){other.tag=m.tag;byId.set(other.tag,other)}
      else byId.delete(m.tag)
      m.tag=id
      byId.set(id,m)
    }
  }
  reset(){
    this.used=0;this.visible.clear()
    for(const slot of this.pool)slot.root.visible=false
    walkSkins.get(this.world)?.()
  }
  show(phys:Physics,npc:Person,m:Stroll,hour:number,elapsed:number,occupied:Pt[],mobile:boolean,threat?:{x:number,z:number}){
    const c=this.routes.get(m)
    if((hour<6||hour>=23)&&phys.plan.data.areas.some(a=>a.name==='Waterloo Park'&&inRing(m.x,m.z,a.p)))return
    if(!c||this.available&&!this.available(m)||!walkingDog(c,hour)||this.used+this.reserved>=(mobile?1:2))return
    if(!this.asset){
      if(!this.loading&&typeof document!=='undefined'){
        this.loading=true
        new GLTFLoader().load('/assets/dog.glb',asset=>{this.asset=asset})
      }
      return
    }
    const p=npc.group.position
    const a=threat?Math.atan2(p.x-threat.x,p.z-threat.z):npc.group.rotation.y
    const [x,z]=threat?local(p.x,p.z,a,-.24,-.91-.15*Math.sin(elapsed*8)):local(p.x,p.z,a,-.76,-c.lead)
    const y=phys.plan.floor(x,z)
    if(!dogClear(phys,x,y,z,a,threat?occupied.slice(0,-1):occupied))return
    this.visible.set(m.tag,new T.Vector3(x,y,z))
    this.body?.(m,x,y,z)
    if(!this.pool[this.used]){
      const slot=dogSlot(this.asset,1,phys.plan)
      npc.group.parent!.add(slot.root)
      this.pool.push(slot)
    }
    const slot=this.pool[this.used++]
    slot.pose(npc,x,y,z,a,c,threat?(elapsed*1.6)%1:walkTime(m,c,elapsed),true,false,this.end?.(m.tag))
    walkSkins.get(phys)?.({slot,route:m,c,elapsed,x,y,z,a,threat:!!threat})
    occupied.push([x,z])
  }
}
