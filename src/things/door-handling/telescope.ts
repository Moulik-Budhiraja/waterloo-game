import {publish} from './collision.ts'
import {local,clamp} from '../../geo.ts'
import {northLeafWidth,northTrack,type Panel} from '../../buildings.ts'
import {Bounds} from '../../physics.ts'
import type {Context} from '../feature-modules/index.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService,Handle,Vec} from '../physics-and-ragdoll/service.ts'
import {owner,doorwayBounds,type Site,type Volume} from './hinge.ts'
import {Operator,MotorSound,box,obstacles,protectedBy,type Signal} from './operator.ts'

export const slideKey=JSON.stringify(['waterloo-walk','Waterloo','AL','north',1,4,'telescoping'])
type Feet={u:number,v:number,y:number}
type Approach=Feet&{side:number,fraction:number}
// Clip the actual displacement, including a sample that starts outside
// the detection region and ends on the far side of the sill.
export function approach(a:Feet,b:Feet,width:number):Approach|undefined{
  const side=Math.sign(a.v)
  if(!side||(a.v-b.v)*side<=1e-9)return
  let start=0,end=1
  function clip(x:number,y:number,lo:number,hi:number){
    if(x===y)return x>=lo&&x<=hi
    const t=(lo-x)/(y-x),s=(hi-x)/(y-x)
    start=Math.max(start,Math.min(t,s));end=Math.min(end,Math.max(t,s))
    return start<=end
  }
  if(!clip(a.v*side,b.v*side,0,2)||!clip(a.u,b.u,-width/2,width/2)||!clip(a.y,b.y,-.30,.30))return
  const at=(x:number,y:number)=>x+(y-x)*start
  return {u:at(a.u,b.u),v:at(a.v,b.v),y:at(a.y,b.y),side,fraction:start}
}

export class Telescope extends Operator {
  at:Site
  panel:Panel
  locked=false
  revision=1
  private solver:PhysicsService
  private ctx:Context
  private handles:Handle[]=[]
  private cleanup:(()=>void)[]=[]
  private audio:MotorSound
  private signal:Signal
  private previous=new Map<string,Feet>()
  private approaching=new Map<string,number>()
  private crossing=new Map<string,number>()
  private grid?:Bounds
  private half:Vec
  constructor(ctx:Context,solver:PhysicsService,panel:Panel,entry:string,signal:Signal){
    super(2)
    this.panel=panel;this.solver=solver;this.ctx=ctx;this.signal=signal
    const {width,height,y,center:[x,z],yaw}=panel
    this.at={x,y:y-.005,z,yaw}
    this.half=[northLeafWidth(width)/2,height/2,.013]
    this.audio=new MotorSound(ctx.sound,'belt')
    try{
      for(let i=0;i<4;i++){
        this.cleanup.push(solver.replaceWorld(entry+'/'+i,doorwayBounds(this.at,width)))
        const part=solver.registerBody({owner,id:slideKey+'/'+i,level:1,mode:'driven',mass:28,gravity:false,
          accepts:['solid','car','thrown'],parts:[{id:'panel',shape:{kind:'box',half:this.half}}],...this.pose(i,panel.open)})
        if(!part.ok)throw Error(part.reason)
        this.handles.push(part.handle);this.cleanup.push(part.remove)
      }
      if(panel.open>0)this.command(true)
      this.publish()
    }catch(e){this.dispose();throw e}
  }
  private pose(i:number,q:number){
    const d=this.panel
    return box({...this.at,y:d.y},...northTrack(d.width,i,q),d.height)
  }
  private publish(){
    const grid=this.grid=new Bounds(),d=this.panel
    for(const [i,o] of d.parts!.entries()){
      const [u,v]=northTrack(d.width,i,d.open)
      const point=(along:number)=>local(...d.center,d.yaw,u+along,v)
      const [x,z]=point(0),half=this.half[0]-.013
      o.position.set(x,d.y,z)
      grid.line(point(-half),point(half),.013,d.y,d.y+d.height)
    }
    publish(this.ctx.physics,'local',grid)
  }
  private feet(p:Volume){
    const [u,v]=local(0,0,-this.at.yaw,p.x-this.at.x,p.z-this.at.z)
    return {u,v,y:p.y-this.at.y}
  }
  private clear({u,v,y,side}:Approach,p:Volume){
    // Follow the approach to the near rail, excluding only the bank's
    // own leaves. The other storeys, wall mesh and transparent panes count.
    const {physics}=this.ctx
    const end=side>0?-.123:-.183
    const samples=Math.max(1,Math.ceil(Math.abs(end-v)/.15))
    let last=this.at.y+y
    for(let i=0;i<=samples;i++){
      const [x,z]=local(this.at.x,this.at.z,this.at.yaw,u,v+(end-v)*i/samples)
      const floor=physics.height(x,z)
      if(!Number.isFinite(floor)||Math.abs(floor-last)>.30||Math.abs(floor-this.at.y)>.30)return false
      last=floor
    }
    const point=(depth:number):Vec=>{
      const [x,z]=local(this.at.x,this.at.z,this.at.yaw,u,depth)
      return [x,this.at.y+p.h/2,z]
    }
    return !this.solver.sweep({kind:'capsule',radius:p.r,halfLength:Math.max(0,p.h/2-p.r-.14)},
      {position:point(v)},{position:point(end)},{actors:false,sensors:false,test:h=>h.owner!==owner})[0]
  }
  resetApproach(bodies:Volume[]){
    this.previous.clear();this.approaching.clear();this.crossing.clear()
    for(const p of bodies)this.previous.set(p.id,this.feet(p))
  }
  private sense(bodies:Volume[]){
    let duration=this.motion==='seated'||this.motion==='stopped'?0:dt
    const current=new Map<string,Feet>(),{width}=this.panel
    for(const p of bodies){
      const {id}=p,now=this.feet(p),a=this.previous.get(id)
      current.set(id,now)
      if(Math.abs(now.y)>.30||Math.abs(now.u)>width/2||Math.abs(now.v)>2){
        this.approaching.delete(id)
        if(Math.abs(now.u)>width/2||Math.abs(now.y)>.30)this.crossing.delete(id)
      }
      if(Math.abs(now.u)<=width/2&&Math.abs(now.y)<=.30&&Math.abs(now.v)>p.r){
        const from=this.crossing.get(id),side=Math.sign(now.v)
        if(from&&side!==from)this.signal('crossed',{actor:id,side:from})
        this.crossing.set(id,side)
      }
      if(!a||this.locked||!this.power||p.eligible===false)continue
      // Someone who stopped before the strip can resume from there.
      // Never require backing out past 2 m to arm a new cycle.
      // A step straddling zero can finish farther from the sill than
      // it started. The inward part still belongs to the first approach.
      const leaving=a.v*now.v>0&&Math.abs(now.v)>Math.abs(a.v)+1e-9
      if(this.motion==='seated'||this.motion==='closing'||leaving)this.approaching.delete(id)
      const hit=approach(a,now,width)
      if(!hit||this.approaching.get(id)===hit.side||!this.clear(hit,p))continue
      this.approaching.set(id,hit.side)
      if(this.motion==='closing')this.signal('reverse',{subject:id})
      duration=Math.max(duration,dt*(1-hit.fraction))
      this.command(this.panel.open===1)
      this.signal('sensor',{actor:id,...hit})
    }
    for(const id of this.previous.keys())if(!current.has(id)){this.crossing.delete(id);this.approaching.delete(id)}
    this.previous=current
    return duration
  }
  private travel(moving:boolean){
    this.audio.travel(moving,{...this.at,y:this.panel.y+this.panel.height},this.signal)
  }
  override supply(on:boolean){
    super.supply(on)
    if(!on){this.travel(false);this.approaching.clear()}
  }
  private obstruction(q:number,bodies:Volume[]){
    const d=this.panel
    for(let i=0;i<4;i++){
      const [a,v]=northTrack(d.width,i,d.open),[b]=northTrack(d.width,i,q)
      for(const p of bodies){
        if(p.y>d.y+d.height||p.y+p.h<d.y)continue
        const f=this.feet(p)
        const gap=Math.hypot(Math.max(0,Math.abs(f.u-clamp(f.u,Math.min(a,b),Math.max(a,b)))-this.half[0]),
          Math.max(0,Math.abs(f.v-v)-.013))
        if(gap<=p.r+.05&&Math.abs(f.u-b)<=Math.abs(f.u-a))return p.id
      }
      const half=this.half.map(x=>x+.05) as Vec
      const hit=this.solver.sweep({kind:'box',half},this.pose(i,d.open),this.pose(i,q),obstacles)[0]
      if(hit)return hit.body.id
    }
  }
  step(tick:number,bodies:Volume[]){
    const d=this.panel
    const duration=this.sense(bodies)
    if(!duration)return
    const occupant=this.motion==='opening'?undefined:protectedBy(this.solver,this.at,d.width,d.height,bodies)
    const direction=this.before(dt,occupant,this.signal)
    if(!direction)return
    let q=clamp(d.open+duration*direction/(direction>0?.8:1.2),0,1)
    if(q<1e-9||q>1-1e-9)q=Math.round(q)
    if(this.obstacle(this.obstruction(q,bodies),this.signal)){this.travel(false);return}
    for(const [i,h] of this.handles.entries()){
      const accepted=this.solver.drive(h,this.pose(i,d.open),this.pose(i,q),tick*dt)
      if(!accepted.ok){this.supply(false);this.signal('failed',{reason:accepted.reason});return}
    }
    d.open=q;this.revision++
    this.publish()
    this.travel(true)
    if(q===0||q===1){
      this.travel(false);this.end(q===1,this.signal)
      if(!q){
        this.signal('sound',{sound:'click'})
        this.ctx.sound.engine?.tone(740,.35,.12,0,.38,this.at,'effects',undefined,{category:'door'})
      }
    }
  }
  read(){
    const d=this.panel
    return {key:slideKey,q:d.open,motion:this.motion,revision:this.revision,delay:this.delay,locked:this.locked,
      power:this.power,blocked:this.blocked,at:this.at,width:d.width,height:d.height,owner,
      parts:d.parts!.map(o=>{o.updateMatrix();return o.matrix.toArray()})}
  }
  dispose(){
    this.travel(false)
    publish(this.ctx.physics,'local',undefined,this.grid)
    for(const stop of this.cleanup.splice(0).reverse())stop()
  }
}
