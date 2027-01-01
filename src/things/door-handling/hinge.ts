import {Box3,Matrix4,Quaternion,Vector3 as V} from 'three'
import {clamp,distSq,local,type Pt} from '../../geo.ts'
import {domtarDoors,landing,timing} from '../../eng-earth-door.ts'
import type {Room} from '../../room.ts'
import {Bounds} from '../../physics.ts'
import type {PhysicsService,Pose,Part,Handle,Hit} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {smoothWeight} from '../character-animation/layers.ts'

export const owner='door-handling',limit=1.5,width=domtarDoors.leaf,bar=width-.058
export type Motion='seated'|'held'|'stroke'|'coast'|'brake'|'waiting'|'return'|'blocked'|'motor'|'stopped'
export type Volume={x:number,y:number,z:number,r:number,h:number,id:string,eligible?:boolean}
export type Site={x:number,y:number,z:number,yaw:number}
// A jamb is at most half the opening from its centre. A swinging leaf
// can project its full width beyond the jamb. Include the track offsets
// and thickness of the sliding and telescoping panels at every height.
export function doorwayBounds({x,z}:Pick<Site,'x'|'z'>,span:number){
  const r=1.5*span+.25
  return new Box3(new V(x-r,-Infinity,z-r),new V(x+r,Infinity,z+r))
}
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
export type Grip={reach:number,stand:number,height:number,span:number,radius:number,horizontal?:boolean}
export class Leaf {
  width=width
  height=2.068
  bottom=.012
  depth=.045
  mass=28
  level=1
  arc=limit
  track=0
  ordinary=false
  // How far forward the student may bend for this hardware, in radians,
  // least first.
  bends=[0]
  closer=true
  bankWidth=2*width
  generation=0
  terms=1
  attached=true
  intact=true
  hardware=(side:number):Grip=>({reach:bar,stand:.077,height:.98,span:.29,radius:.0125})
  get middle(){return this.bottom+this.height/2}
  get travel(){return this.track?Math.abs(this.track):this.width*Math.abs(this.arc)}
  get opening(){return Math.sign(this.arc)||1}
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
  yaw(q=this.q){return this.at.yaw+this.sign*this.arc*q}
  point(distance:number,stand=0,q=this.q){return local(...this.pivot,this.yaw(q),distance*this.sign+this.track*q,stand)}
  normal(q=this.q){const a=this.yaw(q);return new V(Math.sin(a),0,Math.cos(a))}
  grip(side:number,q=this.q,offset=0){
    const g=this.hardware(side)
    const [x,z]=this.point(g.reach+offset,side*g.stand,q)
    return new V(x,this.at.y+g.height,z)
  }
  matrix(q=this.q){return new Matrix4().makeRotationY(this.yaw(q)).setPosition(...this.origin(q))}
  private origin(q:number):[number,number,number]{
    const [x,z]=this.point(0,0,q)
    return [x,this.at.y,z]
  }
  pose(q=this.q):Pose{
    const [x,z]=this.point(this.width/2,0,q)
    return {position:[x,this.at.y+this.middle,z],orientation:new Quaternion().setFromAxisAngle(up,this.yaw(q)).toArray()}
  }
  geometry(q=this.q){
    const inset=this.depth/2+(this.ordinary?0:.003)
    return {a:this.point(inset,0,q),b:this.point(this.width-inset,0,q),handles:this.handles(q).map(h=>h.a)}
  }
  handles(q=this.q){
    if(this.track||!this.attached)return []
    return [1,-1].map(side=>{
      const g=this.hardware(side),half=g.span/2,dy=g.horizontal?0:half
      const pt=(sign:number)=>this.point(g.reach+(g.horizontal?sign*half:0),side*g.stand,q)
      return {a:pt(-1),b:pt(1),r:g.radius,low:g.height-dy-g.radius,high:g.height+dy+g.radius}
    })
  }
  // A removed pane leaves two stiles and the head, middle and kick rails.
  residual(){
    const w=this.width,h=this.height
    return [[0,.06,0,h],[w-.06,w,0,h],[.06,w-.06,0,.22],[.06,w-.06,h-.10,h],[.06,w-.06,.98,1.06]]
  }
  frameParts():Part[]{
    return this.residual().map(([a,b,y,t],i)=>({id:'frame/'+i,material:'hard',
      shape:{kind:'box',half:[(b-a)/2,(t-y)/2,this.depth/2]},
      offset:[this.sign*((a+b)/2-this.width/2),(t+y-this.height)/2,0],share:i<2?8:0}))
  }
  bounds(grid:Bounds){
    const {a,b}=this.geometry(),y=this.at.y
    if(!this.intact){
      for(const [u,v,lo,hi] of this.residual())grid.line(this.point(u),this.point(v),this.depth/2,y+this.bottom+lo,y+this.bottom+hi)
      return
    }
    grid.line(a,b,this.depth/2,y+this.bottom,y+this.bottom+this.height)
    for(const h of this.handles())grid.line(h.a,h.b,h.r,y+h.low,y+h.high)
  }
  distance(p:Volume,q=this.q){
    const y=p.y-this.at.y
    if(y+p.h<this.bottom||y>this.bottom+this.height)return Infinity
    if(!this.intact){
      let gap=Infinity
      for(const [u,v,lo,hi] of this.residual())if(y<=hi+this.bottom&&y+p.h>=lo+this.bottom)
        gap=Math.min(gap,Math.sqrt(distSq(p.x,p.z,this.point(u,0,q),this.point(v,0,q)))-this.depth/2-p.r)
      return gap
    }
    if(this.ordinary)return this.solid(p.x,p.z,y,p.h,q)-p.r
    const {a,b}=this.geometry(q)
    let d=Math.sqrt(distSq(p.x,p.z,a,b))-this.depth/2
    for(const h of this.handles(q))if(y+p.h>=h.low&&y<=h.high)
      d=Math.min(d,Math.sqrt(distSq(p.x,p.z,h.a,h.b))-h.r)
    return d-p.r
  }
  // The body bound for an ordinary leaf is a box. Its corners reach 14 mm
  // past a round edge, more than the 10 mm between the 0.30 m test and the
  // controller's 0.29 m capsule. The solver would stop the leaf there and
  // leave it behind. Measure the same shapes here.
  private solid(x:number,z:number,y:number,h:number,q:number){
    const [ox,oz]=this.point(0,0,q),[u,v]=local(0,0,-this.yaw(q),x-ox,z-oz)
    const box=(at:number,half:number,stand:number,r:number)=>{
      const a=Math.abs(u*this.sign-at)-half,b=Math.abs(v-stand)-r
      return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b))
    }
    let d=box(this.width/2,this.width/2,0,this.depth/2)
    if(!this.track&&this.attached)for(const side of [1,-1]){
      const g=this.hardware(side),dy=(g.horizontal?0:g.span/2)+g.radius
      if(y+h<g.height-dy||y>g.height+dy)continue
      d=Math.min(d,g.horizontal?box(g.reach,g.span/2,side*g.stand,g.radius):Math.hypot(u*this.sign-g.reach,v-side*g.stand)-g.radius)
    }
    return d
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
        const step=d/(this.travel+.02)
        q=Math.abs(end-q)<=step?end:q+Math.sign(end-q)*step
        d=this.distance(p,q)
      }
    }
    return {q:end,hit}
  }
  rest(){
    this.operator=undefined
    this.speed=0;this.delay=this.ordinary?2:timing.hold;this.motion=this.q>0?(this.closer?'waiting':'stopped'):'seated'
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
      if(this.ordinary)return clamp(this.q+seconds*(this.motion==='motor'?1/3:-1/1.6),0,1)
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
  const {sign,width,level,middle,arc,track}=leaf
  const parts:Part[]=[]
  if(leaf.mass===28)parts.push({id:'pane',shape:{kind:'box',half:[width*.38,leaf.height*.43,.004]},share:12})
  parts.push({id:'frame',shape:{kind:'box',half:[width/2-(leaf.ordinary?0:.003),leaf.height/2,leaf.depth/2]},share:leaf.mass===28?16:leaf.mass})
  if(!track&&leaf.attached)for(const side of [-1,1]){
    const g=leaf.hardware(side)
    parts.push({id:'grip/'+side,shape:g.horizontal?{kind:'box',half:[g.span/2,g.radius,g.radius]}:
      {kind:'capsule',halfLength:g.span/2,radius:g.radius},share:0,
      offset:[sign*(g.reach-width/2),g.height-middle,side*g.stand]})
  }
  if(!leaf.intact)parts.splice(0,parts.length,...leaf.frameParts())
  const body=solver.registerBody({owner,id:leaf.key,level,mode:'driven',mass:leaf.mass,gravity:false,
    accepts:['solid','thrown','car','door-stop'],parts,...leaf.pose()})
  if(!body.ok)throw Error(body.reason)
  if(track){
    leaf.handle=body.handle
    leaf.dispose=()=>{body.remove();leaf.handle=undefined}
    return
  }
  const fixed=solver.registerBody({owner,id:leaf.key+'/jamb',level,mode:'static',accepts:[],
    position:[leaf.pivot[0],leaf.at.y+middle,leaf.pivot[1]],parts:[{id:'pin',shape:{kind:'sphere',radius:.009}}]})
  if(!fixed.ok){body.remove();throw Error(fixed.reason)}
  const turn=sign*arc
  const joint=solver.joint({kind:'hinge',id:leaf.key,a:fixed.handle,b:body.handle,axis:[0,1,0],
    anchorB:[-sign*width/2,0,0],min:Math.min(0,turn)-turn*leaf.q,
    max:Math.max(0,turn)-turn*leaf.q,collide:false})
  if(!joint.ok){body.remove();fixed.remove();throw Error(joint.reason)}
  leaf.handle=body.handle
  leaf.dispose=()=>{joint.remove();body.remove();fixed.remove();leaf.handle=undefined}
}
export function sweep(solver:PhysicsService,l:Leaf,q:number,margin=0){
  const filter={accepts:['solid','thrown','car'],actors:false,sensors:false,test:(h:Handle)=>h.owner!==owner}
  let hit:Hit|undefined
  const test=(list:readonly Hit[])=>{if(list[0]&&(!hit||list[0].fraction<hit.fraction))hit=list[0]}
  test(solver.sweep({kind:'box',half:[l.width/2-(l.ordinary?0:.003)+margin,l.height/2+margin,l.depth/2+margin]},l.pose(),l.pose(q),filter))
  if(!l.track&&l.attached)for(const side of [-1,1]){
    const g=l.hardware(side)
    const pose=(v:number)=>({position:l.grip(side,v).toArray(),orientation:l.pose(v).orientation})
    test(solver.sweep(g.horizontal?{kind:'box',half:[g.span/2+margin,g.radius+margin,g.radius+margin]}:
      {kind:'capsule',halfLength:g.span/2,radius:g.radius+margin},pose(l.q),pose(q),filter))
  }
  return hit
}
export function drive(solver:PhysicsService,l:Leaf,q:number,tick:number){
  if(!l.handle||l.q===q)return false
  const result=solver.drive(l.handle,l.pose(),l.pose(q),tick*dt)
  if(!result.ok)return false
  l.q=q;l.revision++
  return true
}
