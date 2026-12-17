import * as T from 'three'
import {GLTFLoader,type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Grid,distSq,inRing,local,random,segments,type Pt} from './geo.ts'
import type {Physics} from './physics.ts'
import {sample,type Stroll} from './paths.ts'
import {contact,type Person} from './people.ts'

type Companion={chance:number,scale:number,lead:number}
function dogClear(phys:Physics,x:number,y:number,z:number,a:number,occupied?:Pt[]){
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
    const rng=random(91837+m.tag),roll=rng()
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
export function dogSlot(asset:GLTF){
  const root=new T.Group(),model=asset.scene.clone()
  const ring=model.getObjectByName('Lead_loop')!
  const mixer=new T.AnimationMixer(model)
  mixer.clipAction(asset.animations[0]).play()
  const points=new T.BufferAttribute(new Float32Array(13*3),3)
  const cord=new T.Line(new T.BufferGeometry().setAttribute('position',points),new T.LineBasicMaterial({color:0x17484b}))
  cord.frustumCulled=false
  root.add(model,cord)
  if(typeof document!=='undefined')model.add(contact(.68,1.34))
  const hand=new T.Vector3(),end=new T.Vector3()
  return {root,pose(npc:Person,x:number,y:number,z:number,a:number,c:Companion,time:number){
    model.position.set(x,y,z);model.rotation.y=a;model.scale.setScalar(c.scale)
    mixer.setTime(asset.animations[0].tracks[0].times[0]+time)
    npc.bones.HandL.localToWorld(hand.set(0,-.064,-.018))
    ring.getWorldPosition(end)
    root.worldToLocal(hand);root.worldToLocal(end)
    const sag=T.MathUtils.clamp(.42-.24*hand.distanceTo(end),.055,.24)
    for(let i=0;i<points.count;i++){
      const t=i/(points.count-1)
      points.setXYZ(i,T.MathUtils.lerp(hand.x,end.x,t),T.MathUtils.lerp(hand.y,end.y,t)-4*t*(1-t)*sag,T.MathUtils.lerp(hand.z,end.z,t))
    }
    points.needsUpdate=true
    root.visible=true
  }}
}

export class DogWalks {
  routes:ReturnType<typeof dogRoutes>
  pool:ReturnType<typeof dogSlot>[]=[]
  asset?:GLTF
  visible=new Map<number,T.Vector3>()
  loading=false
  used=0
  constructor(phys:Physics,paths:Stroll[]){
    this.routes=dogRoutes(phys,paths)
  }
  reset(){
    this.used=0;this.visible.clear()
    for(const slot of this.pool)slot.root.visible=false
  }
  show(phys:Physics,npc:Person,m:Stroll,hour:number,elapsed:number,occupied:Pt[],mobile:boolean,threat?:{x:number,z:number}){
    const c=this.routes.get(m)
    if(!c||!walkingDog(c,hour)||this.used>=(mobile?1:2))return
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
    if(!this.pool[this.used]){
      const slot=dogSlot(this.asset)
      npc.group.parent!.add(slot.root)
      this.pool.push(slot)
    }
    this.pool[this.used++].pose(npc,x,y,z,a,c,threat?(elapsed*1.6)%1:walkTime(m,c,elapsed))
    occupied.push([x,z])
  }
}
