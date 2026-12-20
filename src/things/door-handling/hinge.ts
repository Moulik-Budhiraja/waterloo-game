import {Matrix4,Quaternion,Vector3 as V} from 'three'
import {clamp,distSq,local,type Pt} from '../../geo.ts'
import {domtarDoors,landing,timing} from '../../eng-earth-door.ts'
import type {Room} from '../../room.ts'
import {Bounds} from '../../physics.ts'
import type {PhysicsService,Pose,Part,Handle,Hit,Vec} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {smoothWeight} from '../character-animation/layers.ts'

export const owner='door-handling',limit=1.5,width=domtarDoors.leaf,bar=width-.058
export type Motion='seated'|'held'|'stroke'|'coast'|'brake'|'waiting'|'return'|'blocked'|'motor'|'stopped'
export type Volume={x:number,y:number,z:number,r:number,h:number,id:string,eligible?:boolean}
export type Site={x:number,y:number,z:number,yaw:number}
export function site(room:Room):Site{
  const [x,z]=room.world(domtarDoors.x,domtarDoors.z)
  return {x,y:room.y+landing,z,yaw:room.yaw}
}
export const key=(sign:number)=>JSON.stringify(['waterloo-walk','Waterloo','EIT','Domtar',1,'north','inner',sign>0?'left':'right','leaf'])
export const rate=(direction:number,run=false)=>direction>0?1/.48:direction<0?-1/(run?.40:.64):0
export const seating=(speed:number)=>speed>=2.5?'slam':'click'
const up=new V(0,1,0)
export function inverseWeight(q:number){
  return .5-Math.sin(Math.asin(1-2*clamp(q,0,1))/3)
}
export class Leaf {
  key:string
  at:Site
  sign:number
  pivot:Pt
  q=0
  speed=0
  delay=0
  brake=0
  phase=0
  locked=false
  enabled=true
  motion:Motion='seated'
  revision=1
  operator?:string
  face=0
  gap=Infinity
  blockedBy?:string
  clears=0
  handle?:Handle
  dispose=()=>{}
  constructor(at:Site,sign:number){
    this.at=at;this.sign=sign;this.key=key(sign)
    this.pivot=local(at.x,at.z,at.yaw,-sign*width,0)
  }
  yaw(q=this.q){return this.at.yaw+this.sign*limit*q}
  point(distance:number,stand=0,q=this.q){return local(...this.pivot,this.yaw(q),distance*this.sign,stand)}
  normal(q=this.q){const a=this.yaw(q);return new V(Math.sin(a),0,Math.cos(a))}
  grip(side:number,q=this.q){
    const [x,z]=this.point(bar,side*.077,q)
    return new V(x,this.at.y+.98,z)
  }
  matrix(q=this.q){return new Matrix4().makeRotationY(this.yaw(q)).setPosition(this.pivot[0],this.at.y,this.pivot[1])}
  pose(q=this.q):Pose{
    const [x,z]=this.point(width/2,0,q)
    return {position:[x,this.at.y+1.046,z],orientation:new Quaternion().setFromAxisAngle(up,this.yaw(q)).toArray()}
  }
  geometry(q=this.q){
    return {a:this.point(.0255,0,q),b:this.point(width-.0255,0,q),handles:[this.point(bar,.077,q),this.point(bar,-.077,q)]}
  }
  bounds(grid:Bounds){
    const {a,b,handles}=this.geometry(),y=this.at.y
    grid.line(a,b,.0225,y+.012,y+2.08)
    for(const [x,z] of handles)grid.circle(x,z,.0125,y+.8225,.315)
  }
  distance(p:Volume,q=this.q){
    const y=p.y-this.at.y
    if(y+p.h<.012||y>2.08)return Infinity
    const {a,b,handles}=this.geometry(q)
    let d=Math.sqrt(distSq(p.x,p.z,a,b))-.0225
    if(y+p.h>=.8225&&y<=1.1375)for(const [x,z] of handles)d=Math.min(d,Math.hypot(p.x-x,p.z-z)-.0125)
    return d-p.r
  }
  // The fastest stroke moves an edge less than 27 mm per substep.
  // Use the distance to the convex sections to bound every advance.
  clearance(to:number,bodies:Volume[]){
    let hit:string|undefined,end=to
    this.gap=Infinity
    for(const p of bodies){
      let q=this.q,d=this.distance(p)
      if(d<=.0001&&this.distance(p,end)>d+.000001)continue
      for(let i=0;i<24;i++){
        this.gap=Math.min(this.gap,d)
        if(d<=.0001||i===23){hit=p.id;end=q;break}
        if(q===end)break
        const step=d/(limit*.87)
        q=Math.abs(end-q)<=step?end:q+Math.sign(end-q)*step
        d=this.distance(p,q)
      }
    }
    return {q:end,hit}
  }
  rest(){
    this.operator=undefined
    this.speed=0;this.delay=timing.hold;this.motion=this.q>0?'waiting':'seated'
    this.phase=inverseWeight(this.q)
  }
  release(){
    if(!this.speed)this.rest()
    else{this.motion='brake';this.brake=.18}
  }
  next(seconds:number,projection=0,run=false){
    if(this.motion==='waiting'){
      const used=Math.min(seconds,this.delay)
      seconds-=used;this.delay-=used
      if(this.delay>1e-9)return this.q
      this.motion='return';this.phase=inverseWeight(this.q)
    }
    if(this.motion==='return'||this.motion==='motor'){
      this.phase=clamp(this.phase+seconds*(this.motion==='motor'?1/timing.open:-1/timing.close),0,1)
      return smoothWeight(this.phase)
    }
    if(this.motion==='held')this.speed=rate(projection,run)*Math.min(1,Math.abs(projection))
    if(this.motion==='brake'){
      const t=Math.min(this.brake,seconds),old=this.speed
      this.speed*=1-t/this.brake;this.brake-=t
      return clamp(this.q+t*(old+this.speed)/2,0,1)
    }
    return clamp(this.q+this.speed*seconds,0,1)
  }
}

export function bindPhysics(solver:PhysicsService,leaf:Leaf){
  const sign=leaf.sign,parts:Part[]=[
    {id:'pane',shape:{kind:'box',half:[.327,.888,.004]},share:12},
    {id:'frame',shape:{kind:'box',half:[.427,1.034,.0225]},share:16},
    ...[-1,1].map(side=>({id:'grip/'+side,shape:{kind:'capsule' as const,halfLength:.145,radius:.0125},
      share:0,offset:[sign*(bar-width/2),-.066,side*.077] as Vec}))
  ]
  const fixed=solver.registerBody({owner,id:leaf.key+'/jamb',level:1,mode:'static',accepts:[],
    position:[leaf.pivot[0],leaf.at.y+1.046,leaf.pivot[1]],parts:[{id:'pin',shape:{kind:'sphere',radius:.009}}]})
  if(!fixed.ok)throw Error(fixed.reason)
  const body=solver.registerBody({owner,id:leaf.key,level:1,mode:'driven',mass:28,gravity:false,
    accepts:['solid','thrown','car','door-stop'],parts,...leaf.pose()})
  if(!body.ok){fixed.remove();throw Error(body.reason)}
  const joint=solver.joint({kind:'hinge',id:leaf.key,a:fixed.handle,b:body.handle,axis:[0,1,0],
    anchorB:[-sign*width/2,0,0],min:Math.min(0,sign*limit)-sign*leaf.q*limit,
    max:Math.max(0,sign*limit)-sign*leaf.q*limit,collide:false})
  if(!joint.ok){body.remove();fixed.remove();throw Error(joint.reason)}
  leaf.handle=body.handle
  leaf.dispose=()=>{joint.remove();body.remove();fixed.remove();leaf.handle=undefined}
}
export function sweep(solver:PhysicsService,l:Leaf,q:number,margin=0){
  const filter={accepts:['solid','thrown','car'],actors:false,sensors:false,test:(h:Handle)=>h.owner!==owner}
  let hit:Hit|undefined
  const test=(list:readonly Hit[])=>{if(list[0]&&(!hit||list[0].fraction<hit.fraction))hit=list[0]}
  test(solver.sweep({kind:'box',half:[.427+margin,1.034+margin,.0225+margin]},l.pose(),l.pose(q),filter))
  for(const side of [-1,1])test(solver.sweep({kind:'capsule',halfLength:.145,radius:.0125+margin},
    {position:l.grip(side).toArray()},{position:l.grip(side,q).toArray()},filter))
  return hit
}
export function drive(solver:PhysicsService,l:Leaf,q:number,tick:number){
  if(!l.handle||l.q===q)return false
  const result=solver.drive(l.handle,l.pose(),l.pose(q),tick*dt)
  if(!result.ok)return false
  l.q=q;l.revision++
  return true
}
