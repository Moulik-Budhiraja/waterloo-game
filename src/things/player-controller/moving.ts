import {brake,mismatch} from '../moving-platform-riding/momentum.ts'
import {Vector3 as V,Quaternion as Q} from 'three'
import {Body,angular,accepts,dt} from '../physics-and-ragdoll/body.ts'
import {at,pair,sweepTime} from '../physics-and-ragdoll/collision.ts'
import type {Handle,PhysicsService,Vec} from '../physics-and-ragdoll/service.ts'
import type {Walker} from '../../physics.ts'
import type {Candidate} from './step.ts'
import {cast,span,type Posture} from './cast.ts'
import {headingDelta} from '../moving-platform-riding/frame.ts'
import {filter} from './support.ts'

export type Anchor={body:Handle,local:Vec,velocity:Vec,position:Vec,orientation:[number,number,number,number],revision:number}
export const feet=(p:Walker):Vec=>[p.x,p.y,p.z]
const vec=(p:Walker)=>new V(p.x,p.y,p.z)
export function anchor(body:Body,p:Walker,sole=p.y):Anchor{
  const point=vec(p).setY(sole)
  return {body:body.handle,local:point.clone().sub(body.p).applyQuaternion(body.q.clone().invert()).toArray(),
    velocity:body.pointVelocity(point).toArray(),position:body.p.toArray(),orientation:body.q.toArray(),revision:body.revision}
}

// Falls publishes world velocity. On standing up, keep only locomotion
// in Walker and let the existing support supply the remainder once.
export function attached(s:PhysicsService,body:Handle,p:Walker):Anchor|undefined{
  const state=s.read(body)
  if(!state||state.mode==='static'||state.mode==='sensor')return
  const {position,orientation=[0,0,0,1],revision}=state,offset=vec(p).sub(new V(...position))
  const velocity=new V(...state.spin).cross(offset).add(new V(...state.velocity))
  return {body,local:offset.applyQuaternion(new Q(...orientation).invert()).toArray(),
    velocity:velocity.toArray(),position,orientation,revision}
}

function motion(b:Body){
  const {from,to}=b.drive!
  const seconds=to.t-from.t
  const moving=Object.create(b) as Body
  moving.v=to.p.clone().sub(from.p).divideScalar(seconds)
  moving.w=angular(from.q,to.q,seconds)
  return moving
}

type Drive={body:Body,moving:Body,seconds:number}
function shorten({body:b,moving,seconds}:Drive,t:number,now:number){
  if(t>=seconds)return
  if(t<1e-10){
    b.drive=undefined;b.v.setScalar(0);b.w.setScalar(0);b.lastDrive=-Infinity
  }else{
    b.lastDrive=now+t
    b.drive={from:b.sample(now),to:{...moving.predicted(t),t:now+t}}
  }
}

// The previous sample is in the support's local frame. Sweep the relative
// stride there, then transform its endpoint exactly once, including yaw.
// Vehicles already carried by Transit.tick do not supply a body here.
export class Moving {
  floor?:Body
  destination?:Body
  restage=false
  yaw=0
  private origin?:{p:V,q:Q}
  turn?:Q
  carried?:V
  stopped:{body:Handle,fraction:number}[]=[]
  private drives:Drive[]=[]
  private props:Body[]=[]
  constructor(bodies:Iterable<Body>,q:Candidate,now:number){
    const under=q.initial?.hit?.body
    for(const b of bodies){
      if(b.suspended||b.rig||b.mode==='sensor')continue
      if(b.handle===q.floor?.body&&b.mode!=='static')this.destination=b
      if(b.handle===under&&b.mode!=='static')this.floor=b
      if(b.drive&&b.mode==='driven'){
        this.drives.push({body:b,moving:motion(b),seconds:Math.min(dt,b.drive.to.t-now)})
      }else if(b.mobile&&b.group==='solid')this.props.push(b)
    }
  }
  reserve(s:PhysicsService,p:Walker,q:Candidate,shape:Posture,now:number,assembly?:(body:Handle)=>string|undefined){
    const deck=this.drives.find(d=>d.body===this.floor)
    const start=vec(p),end=vec(q.p)
    if(this.floor&&q.floor?.body===this.floor.handle&&q.p.grounded){
      this.origin={p:this.floor.p.clone(),q:this.floor.q.clone()}
      // Transform the material sole, never the world-up capsule offset.
      if(q.ground&&!q.ground.edge)end.y=q.ground.sole
    }
    const lift=span(shape)/2
    if(deck&&!q.launch){
      const {body,moving,seconds}=deck
      const local=end.clone().sub(body.p).applyQuaternion(body.q.clone().invert())
      const angle=moving.w.length()*seconds
      const parts=Math.max(1,Math.ceil(angle*Math.sqrt(local.length()/ .0004)))
      let from=feet(q.p),t=seconds
      const mask={...filter(!!q.initial?.terrain),ignore:this.drives.map(d=>d.body.handle)}
      for(let i=1;i<=parts;i++){
        const pose=moving.predicted(seconds*i/parts)
        const to=local.clone().applyQuaternion(pose.q).add(pose.p).toArray()
        const hit=cast(s,from,to,mask,shape)[0]
        if(hit){
          t=seconds*(i-1+hit.fraction)/parts
          shorten(deck,t,now)
          this.stopped.push({body:body.handle,fraction:t/seconds})
          break
        }
        from=to
      }
      const pose=moving.predicted(t)
      this.turn=pose.q.multiply(body.q.clone().invert())
      this.carried=end.sub(body.p).applyQuaternion(this.turn).add(pose.p)
    }
    if(this.drives.length===0&&!this.props.length)return
    const body=new Body({owner:'player-controller',id:'clearance',mode:'driven',group:'solid',
      position:start.setY(start.y+lift).toArray(),accepts:['solid'],parts:[{id:'capsule',shape}]},0)
    const to=(this.carried??end).clone()
    to.y+=lift
    // The obstacle owner has priority over an uncommitted voluntary
    // move. Reserve the current body plus imposed carriage, then re-sweep
    // voluntary motion against the obstacle's solved endpoint.
    if(deck&&!q.launch)body.v.subVectors(to,body.p).divideScalar(dt)
    else this.restage=this.drives.length>0
    // Use the same relative convex sweep as physics. A powered leaf must
    // stop before it can cross a stationary capsule between two endpoints.
    for(const d of this.drives){
      if(d===deck||!accepts(body,d.body))continue
      let t=d.seconds
      for(const lobe of d.body.lobes){
        // A flat top translating in its own plane cannot enter the cap.
        // At a nosing travel already swept the up and across legs. The
        // chord between those endpoints would cut through the riser.
        const witnesses=[q.initial?.edge,q.ground?.edge,q.floor]
        const touches=witnesses.some(h=>h?.body===d.body.handle&&h.part===lobe.id)
        if(deck&&touches&&!deck.moving.w.lengthSq()&&!d.moving.w.lengthSq()){
          if(deck.moving.v.distanceToSquared(d.moving.v)<1e-16)continue
          if(q.floor?.body===d.body.handle&&q.floor.part===lobe.id&&q.floor.normal[1]>1-1e-10&&
             Math.abs(body.v.y-d.moving.v.y)<1e-10&&Math.abs(p.y-q.floor.point[1])<1e-9)continue
        }
        const test=pair(body,d.moving,body.lobes[0],lobe)
        const time=sweepTime(test,t)
        if(time===undefined)continue
        const hit=at(test,time)
        const relative=body.v.clone().sub(d.moving.v)
        if(!d.moving.w.lengthSq()&&relative.dot(hit.n)<=1e-10)continue
        if(time===0&&at(test,t).gap>=-1e-9&&at(test,t/2).gap>=-1e-9)continue
        t=time
      }
      if(t<d.seconds){
        shorten(d,t,now)
        this.stopped.push({body:d.body.handle,fraction:t/d.seconds})
      }
    }
    // Commit each registered companion at the same safe instant.
    // Pick the earliest stop before writing any remaining trajectories.
    if(assembly&&this.stopped.length){
      const limits=new Map<string,number>()
      for(const stop of this.stopped){
        const key=assembly(stop.body),d=this.drives.find(d=>d.body.handle===stop.body)!
        if(key)limits.set(key,Math.min(limits.get(key)??Infinity,stop.fraction*d.seconds))
      }
      for(const d of this.drives){
        const key=assembly(d.body.handle),t=key&&limits.get(key)
        if(typeof t!=='number'||t>=d.seconds)continue
        shorten(d,t,now)
        const stop=this.stopped.find(s=>s.body===d.body.handle)
        if(stop)stop.fraction=t/d.seconds
        else this.stopped.push({body:d.body.handle,fraction:t/d.seconds})
      }
    }
    // Only ordinary loose props use this trajectory. Rig, car and thrown
    // pairs have their own actual impact shapes and one damage decision.
    // Offer the unspent normal travel to the solver, once. It moves
    // free material (or refuses against an anchor). Use its solved
    // position for the final player sweep. Never push a driven leaf.
    const contact=q.contacts[0]
    if(contact&&this.props.some(b=>b.handle===contact.body)){
      to.addScaledVector(new V(...contact.normal),-contact.blocked)
      this.restage=true
    }
    body.v.subVectors(to,body.p).divideScalar(dt)
    if(!this.props.some(b=>b!==this.floor&&accepts(body,b)&&b.p.distanceTo(body.p)<b.reach+lift+(body.v.length()+b.v.length())*dt+.01))return
    body.drive={from:body.sample(now),to:{p:to,q:body.q.clone(),t:now+dt}}
    return body
  }
  apply(q:Candidate,traction=1){
    const p=q.p
    if(this.origin&&this.floor&&q.ground&&p.grounded&&q.floor?.body===this.floor.handle){
      this.turn=this.floor.q.clone().multiply(this.origin.q.clone().invert())
      this.carried=vec(p)
      if(!q.ground.edge)this.carried.y=q.ground.sole
      this.carried.sub(this.origin.p).applyQuaternion(this.turn).add(this.floor.p)
    }
    if(this.carried&&this.turn){
      const v=new V(p.vx,p.vy,p.vz).applyQuaternion(this.turn)
      if(q.drift){
        const slip=new V(q.drift.x,0,q.drift.z).applyQuaternion(this.turn)
        q.drift.x=slip.x;q.drift.z=slip.z
      }
      this.yaw=headingDelta(this.turn,p.heading)
      p.heading+=this.yaw
      p.vx=v.x;p.vz=v.z;p.vy=v.y
      p.x=this.carried.x;p.y=this.carried.y;p.z=this.carried.z
    }
    if(q.launch&&q.carriage)return
    if(q.split!==undefined&&p.grounded&&q.ground){
      const here=vec(p)
      const from=this.floor?.pointVelocity(here)??new V()
      const to=this.destination?.pointVelocity(here)??new V()
      const t=dt*(1-q.split)
      // travel already integrated the previous residual, and carry
      // advanced the old frame for the whole tick. Replace only its tail.
      const old=q.startDrift
      const d=mismatch(from.toArray(),to.toArray(),q.ground.normal,traction)
      const prior=old?brake(brake(old,dt-t).end,t):undefined
      if(old){
        const at=brake(old,dt-t).end
        d.x+=at.x;d.z+=at.z
      }
      const next=brake(d,t)
      p.x+=(to.x-from.x)*t+next.move.x-(prior?.move.x??0)
      p.z+=(to.z-from.z)*t+next.move.z-(prior?.move.z??0)
      q.drift=next.end
    }else if(this.floor&&q.floor?.body!==this.floor.handle){
      const v=this.floor.pointVelocity(vec(p))
      v.x+=q.drift?.x??0;v.z+=q.drift?.z??0
      q.carriage=v.toArray()
      p.vx+=v.x;p.vy+=v.y;p.vz+=v.z

    }
  }
}
