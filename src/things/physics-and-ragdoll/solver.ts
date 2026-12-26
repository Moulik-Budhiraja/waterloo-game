import {Vector3 as V} from 'three'
import {Body,angular,compare,dt,freeze,freezeSupport,idOf,type Handle,type Support} from './body.ts'
import {at,manifold,sensor,sweepTime,tolerance,type Pair} from './collision.ts'
import {centredFace,constraints,defaults,mix,prepareContact,separate,solveRows,warmStart,type Cache,type Contact,type Material,type Joint} from './impulses.ts'
import {delta,type Vec} from './shapes.ts'
import {islands} from './islands.ts'
import {Space} from './space.ts'

const restSpeed=1e-8

type StepContact=Cache&{load?:number}
type Episode={pair:Pair,id:string,clear:number,last?:number,hit:boolean,resting:boolean,exit?:number}
export type EventKind='release'|'contactBegin'|'contactEnd'|'impact'|'support'|'supportChange'|'slide'|'roll'|
  'sleep'|'wake'|'jointBreak'|'removed'|'fault'|'down'|'brace'|'lift'|'low'|'recovered'|'interrupted'|'regionMissing'
export type Event=Readonly<{
  kind:EventKind,step:number,time:number,substep:number,a:Handle,b?:Handle,episode?:string,
  parts?:[string,string][],materials?:[string,string],point?:Vec,normal?:Vec,
  incoming?:[Vec,Vec],outgoing?:[Vec,Vec],closing?:number,slip?:number,impulse?:number,energy?:number,
  friction?:Vec,reaction?:[Vec,Vec],instigator?:string,joint?:string,exit?:number,
  contacts?:{parts:[string,string],materials:[string,string],point:Vec,normal:Vec,
    incoming:[Vec,Vec],outgoing:[Vec,Vec],closing:number,slip:number,impulse:number,energy:number,friction:Vec}[],
  reason?:string,transaction?:string,support?:Support|null
}>
export const surfaceKey=(a:string,b:string)=>JSON.stringify(a<b?[a,b]:[b,a])
const firstVelocity=new V(),secondVelocity=new V(),reversed=new V(),lever=new V()
function supportPose(b:Body,previous?:Support){
  if(b.mode==='static'&&previous?.body===b.handle){
    const {position:p,orientation:q}=previous.transform
    if(q&&Object.is(p[0],b.p.x)&&Object.is(p[1],b.p.y)&&Object.is(p[2],b.p.z)&&
      Object.is(q[0],b.q.x)&&Object.is(q[1],b.q.y)&&Object.is(q[2],b.q.z)&&Object.is(q[3],b.q.w))
      return previous.transform
  }
  return b.pose()
}
export class Solver {
  observed?:(kind:EventKind)=>boolean
  contact?:(p:Pair,s:ReturnType<typeof at>,material:Material,joints:Joint[])=>void
  space:Space
  materials=new Map(defaults)
  surfaces=new Map<string,Material>()
  events:Event[]=[]
  tick=0
  substep=0
  episodes=new Map<string,Episode>()
  cache=new Map<string,Cache>()
  private sequence=0
  private previous=new Map<Body,Set<Body>>()
  private next=new Map<string,StepContact>()
  private used=new Set<string>()
  private counts=new Map<string,number>()
  private commanded=new Set<Body>()
  readonly passive=new WeakSet<object>()
  command(b:Body){this.commanded.add(b);this.wake(b)}
  constructor(space:Space){this.space=space}
  emit(kind:EventKind,a:Body,rest:Omit<Event,'kind'|'step'|'substep'|'time'|'a'>&{time?:number}={}){
    if(kind!=='removed'&&this.observed&&!this.observed(kind))return
    this.events.push(freeze({kind,a:a.handle,step:this.tick,substep:this.substep,
      time:kind==='release'?this.tick*dt:Math.max(0,this.tick-1)*dt+this.substep,...rest}))
  }
  wake(start:Body){
    if(!start.mobile)return
    if(!this.previous.has(start)){
      if(start.mode==='sleeping'){start.mode='awake';this.emit('wake',start)}
      start.quiet=0
      return
    }
    const group=new Set([start])
    for(const a of group){
      if(!a.mobile)continue
      if(a.mode==='sleeping'){a.mode='awake';this.emit('wake',a)}
      a.quiet=0
      for(const b of this.previous.get(a)??[])group.add(b)
    }
  }
  close(key:string){
    const e=this.episodes.get(key)
    if(!e)return
    const {a,b,x,y}=e.pair
    this.emit('contactEnd',a,{b:b.handle,episode:e.id,exit:e.exit,parts:[[x.id,y.id]],impulse:0})
    this.episodes.delete(key)
  }
  endJoint(j:Joint,reason:string){
    if(!this.space.joints.delete(j.def.id))return
    this.emit('jointBreak',j.a,{b:j.b.handle,joint:j.def.id,impulse:j.impulse,reason})
  }
  retire(a:Body,remove=true,announce=true){
    for(const [key,e] of this.episodes)if(e.pair.a===a||e.pair.b===a)this.close(key)
    if(remove)for(const j of this.space.joints.values())if(j.a===a||j.b===a)this.endJoint(j,'removed')
    for(const b of this.space.bodies.values())if(b.support?.body===a.handle){
      b.support=undefined;this.wake(b)
    }
    for(const b of this.previous.get(a)??[])this.previous.get(b)?.delete(a)
    this.commanded.delete(a)
    this.previous.delete(a)
    this.cache.clear()
    if(remove){this.space.bodies.delete(a.key);if(announce)this.emit('removed',a)}
  }
  private begin(p:Pair){
    let e=this.episodes.get(p.parent)
    if(!e){
      e={id:p.parent+'#'+ ++this.sequence,pair:p,clear:0,hit:false,resting:false}
      this.episodes.set(p.parent,e)
      this.emit('contactBegin',p.a,{b:p.b.handle,parts:[[p.x.id,p.y.id]],episode:e.id,impulse:0})
    }
    e.clear=0
    return e
  }
  private impact(cs:Contact[]){
    const c=cs.reduce((l,r)=>l.closing>r.closing?l:r)
    const {a,b,x,y,parent}=c.pair,e=this.episodes.get(parent)!
    if(e.hit)return
    // A pair initially at rest carries weight without starting a crash.
    // Re-arm it for new external motion, not for numerical settling.
    if(e.resting&&!a.drive&&!b.drive&&!this.commanded.has(a)&&!this.commanded.has(b))return
    if(c.closing<restSpeed){e.resting=true;return}
    const impulse=cs.reduce((s,k)=>s+Math.max(0,k.impulse-k.warm),0)
    if(!impulse)return
    const friction=new V(),j=new V(),point=new V(),incoming=c.incoming!
    for(const k of cs){
      friction.add(delta(k.friction,k.incoming!.warmFriction))
      const amount=Math.max(0,k.impulse-k.warm)
      j.addScaledVector(k.n,amount)
      point.addScaledVector(k.point,amount/impulse)
    }
    j.add(friction)
    e.hit=true
    const contributions=new Map(cs.map(k=>[k.pair.key,[k.pair.x.id,k.pair.y.id] as [string,string]]))
    this.emit('impact',a,{b:b.handle,episode:e.id,point:point.toArray(),normal:c.n.toArray(),
      parts:[...contributions.values()],materials:[x.material,y.material],closing:c.closing,slip:incoming.slip,
      incoming:[incoming.va.toArray(),incoming.vb.toArray()],outgoing:[a.pointVelocity(c.point).toArray(),b.pointVelocity(c.point).toArray()],
      impulse,energy:incoming.energy,friction:friction.toArray(),reaction:[j.clone().negate().toArray(),j.toArray()],
      contacts:cs.map(k=>{
        const {va,vb,slip,energy,warmFriction}=k.incoming!
        return {parts:[k.pair.x.id,k.pair.y.id],materials:[k.pair.x.material,k.pair.y.material],
          point:k.point.toArray(),normal:k.n.toArray(),incoming:[va.toArray(),vb.toArray()],
          outgoing:[a.pointVelocity(k.point).toArray(),b.pointVelocity(k.point).toArray()],
          closing:k.closing,slip,impulse:Math.max(0,k.impulse-k.warm),
          energy,friction:delta(k.friction,warmFriction).toArray()}
      }),
      instigator:a.instigator??b.instigator})
  }
  private margin(p:Pair){
    return this.episodes.has(p.parent)&&!sensor(p) ? .001 : tolerance*2
  }
  private resolve(pairs:Pair[],joints:Joint[],warm:boolean,slots:Contact[]){
    if(!pairs.length&&!joints.length)return
    const rows:Contact[]=[],active:Pair[]=[]
    let parents:Map<string,Contact[]>|undefined
    for(let i=0;i<pairs.length;i++){
      const p=pairs[i],{a,b,x,y}=p
      const s=at(p)
      if(s.gap>this.margin(p))continue
      const episode=this.begin(p)
      if(sensor(p)||!(a.im+b.im)||!a.moving&&!b.moving)continue
      const left=x.material,right=y.material
      const material=(this.surfaces.size?this.surfaces.get(surfaceKey(left,right)):undefined)??
        mix(this.materials.get(left)!,this.materials.get(right)!)
      // Change mass and inertia at time of impact, before computing K.
      if(this.contact&&(a.group==='actor'||b.group==='actor'))this.contact(p,s,material,joints)
      // Chassis need the incoming state for a centred face. A resting
      // pair can cause another impact only after new external motion.
      const report=a.group==='car'&&b.group==='car'||!episode.hit&&(!episode.resting||
        !!a.drive||!!b.drive||this.commanded.has(a)||this.commanded.has(b))
      const first=rows.length
      constraints(p,s,material,report,rows,slots)
      if(a.mode==='sleeping'||b.mode==='sleeping'){
        for(let i=first;i<rows.length;i++)if(a.drive||b.drive||rows[i].closing>1e-6){
          if(a.mode==='sleeping')this.wake(a)
          if(b.mode==='sleeping')this.wake(b)
          break
        }
      }
      const advances=this.counts.get(p.key)??0
      if(advances>=7)for(let i=first;i<rows.length;i++)rows[i].rebound=0
      this.counts.set(p.key,advances+1)
      active.push(p)
      if(report){
        const group=(parents??=new Map()).get(p.parent)
        if(group)for(let i=first;i<rows.length;i++)group.push(rows[i])
        else parents.set(p.parent,rows.slice(first))
      }
    }
    // Capture every incoming velocity before seeding any simultaneous hit.
    if(parents)for(const cs of parents.values())if(this.counts.get(cs[0].pair.key)===1)centredFace(cs)
    for(const c of rows){
      prepareContact(c)
      if(warm&&!c.impulse&&!this.used.has(c.key))warmStart(c,this.cache.get(c.key))
      this.used.add(c.key)
    }
    if(!rows.length&&!joints.length)return
    for(let i=0;i<joints.length;i++)joints[i].prepare?.()
    if(!joints.length)solveRows(rows,0,12)
    else for(let i=0;i<12;i++){
      solveRows(rows,i)
      for(let j=0;j<joints.length;j++)joints[j].solve()
    }
    if(parents)for(const cs of parents.values())this.impact(cs)
    for(const j of joints)if(j.broken)this.endJoint(j,'limit')
    for(const c of rows)if(c.impulse||!this.next.has(c.key)){
      const contact:StepContact={normal:c.n,impulse:c.impulse,friction:c.friction}
      const {a,b}=c.pair
      // Keep the last impulse for warm starts. A passive rig's load also
      // includes earlier solves of the same contact in this step.
      if(!warm&&c.impulse&&(a.rig&&this.passive.has(a.rig)||b.rig&&this.passive.has(b.rig))){
        const prior=this.next.get(c.key)
        if(prior&&prior.normal.dot(c.n)>=.99)contact.load=c.impulse+(prior.load??prior.impulse)
      }
      this.next.set(c.key,contact)
    }
    for(let i=0;i<4;i++){
      for(let j=0;j<active.length;j++)separate(active[j])
      for(let j=0;j<joints.length;j++)joints[j].correct()
    }
  }
  // A streamed face or a driven support can be replaced between frames.
  // Re-sweep from the previous clear pose. If the replacement also covers
  // it, separate without a velocity bias and notify both owners once.
  private checkStart(pairs:Pair[]){
    const blocked=new Set<Body>()
    for(const p of pairs){
      if(sensor(p))continue
      const {a,b}=p
      if(a.group==='actor'||b.group==='actor')continue
      const s=at(p)
      // A folded skin may already have overlapping fitted volumes at
      // takeover. Do not tear an island apart by restoring one limb.
      if(s.gap<-.02&&(a.im||b.im)){
        for(const item of [a,b])if(item.im){item.restore();blocked.add(item);this.wake(item)}
        if(at(p).gap<-.02){
          separate(p,true)
          this.emit('fault',a,{b:b.handle,reason:'overlap after support replacement',parts:[[p.x.id,p.y.id]]})
        }
      }
    }
    return blocked
  }
  private integrate(bodies:Body[],joints:Joint[],slots:Contact[]){
    let time=0
    const record=()=>{
      for(const b of bodies)b.samples.push(b.sample(time))
    }
    // A motionless articulation in uniform free fall has an exact solution:
    // relative poses do not change. Check the full sweep first, including
    // newly arriving objects. Internal contacts still get their episodes.
    const leader=bodies[0]
    if(leader.rig&&joints.length&&bodies.every(b=>b.rig===leader.rig&&b.mode==='awake'&&
      !b.support&&!b.torque.lengthSq()&&b.w.lengthSq()===0&&b.v.equals(leader.v)&&b.acceleration.equals(leader.acceleration))&&
      joints.every(j=>j.aligned?.())){
      const pairs=this.space.pairs(dt,undefined,bodies,joints)
      if(pairs.every(p=>p.a.rig===p.b.rig)){
        let free=true
        for(const p of pairs){
          const {gap}=at(p)
          if(gap<-.001){free=false;break}
          if(gap<=this.margin(p))this.begin(p)
        }
        if(free){
          for(const b of bodies){b.advance(dt);b.samples.push(b.sample(dt))}
          this.substep=dt
          return
        }
      }
    }
    let start=true
    const handled=new Set<string>()
    while(time<dt-1e-12){
      const left=dt-time,pairs=this.space.pairs(left,undefined,bodies,joints)
      // A new joint island resolves at the start pose. Once any row
      // fixes the split at zero, later sweeps cannot shorten it. Still
      // visit all overlaps, including sensor exits and handled pairs.
      let first=start&&joints.length?0:left
      for(const b of bodies)if(b.drive)first=Math.min(first,Math.max(0,b.drive.to.t-(this.tick-1)*dt-time))
      for(const p of pairs){
        const {a,b}=p
        if(!a.moving&&!b.moving)continue
        const initial=at(p),gap=initial.gap
        if(gap<=this.margin(p)){
          if(sensor(p)){
            const episode=this.begin(p)
            if(episode.exit===undefined&&at(p,left).gap>tolerance){
              const exit=sweepTime(p,left,true)
              if(exit!==undefined)episode.exit=(this.tick-1)*dt+time+exit
            }
          }else if(!handled.has(p.key)&&(start||gap<-.001)){
            first=0
            handled.add(p.key)
          }
          continue
        }
        if(!first)continue
        const hit=sweepTime(p,left,false,initial)
        if(hit!==undefined)first=Math.min(first,hit)
      }
      if(first)for(const j of joints){
        const taut=j.taut(left)
        if(taut!==undefined)first=Math.min(first,taut)
      }
      if(first>0){
        for(const b of bodies)b.advance(first)
        time+=first
        this.substep=time
        // The end pose is recorded after the last resolution, including
        // drive endpoints and penetration correction.
        if(time<dt-1e-12)record()
      }
      this.resolve(pairs,joints,start,slots)
      for(const b of bodies)if(b.drive&&b.drive.to.t<=(this.tick-1)*dt+time+1e-10){
        b.p.copy(b.drive.to.p);b.q.copy(b.drive.to.q);b.drive=undefined
        b.v.setScalar(0);b.w.setScalar(0)
      }
      start=false
    }
    for(const b of bodies)b.samples.push(b.sample(dt))
  }
  private sleep(b:Body){
    if(b.mode==='sleeping')return
    b.mode='sleeping';b.v.setScalar(0);b.setSpin(new V());this.emit('sleep',b)
  }
  // Match only the solved points on this face in the current step.
  private normalImpulse(p:Pair,s:ReturnType<typeof at>){
    let impulse=0
    for(const {id} of manifold(p,s)){
      const contact=this.next.get(p.witness?.keys?.get(id)??p.key+'/'+id)
      if(contact&&contact.normal.dot(s.n)>=.99)impulse+=contact.load??contact.impulse
    }
    return impulse
  }
  private groups(bodies:Body[],pairs:Pair[]){
    const graph=new Map<Body,Set<Body>>(),anchors=new Set<Body>()
    const supports=new Map<Body,Support>()
    let drag:Map<object,{impulse:number,limit:number}>|undefined
    for(const b of bodies)if(b.wheelGrounded)anchors.add(b)
    const link=(a:Body,b:Body)=>{
      if(!a.im||!b.im)return
      if(!graph.has(a))graph.set(a,new Set())
      if(!graph.has(b))graph.set(b,new Set())
      graph.get(a)!.add(b);graph.get(b)!.add(a)
    }
    const supportEvents=!this.observed||this.observed('support')
    const slideEvents=!this.observed||this.observed('slide'),rollEvents=!this.observed||this.observed('roll')
    const report=supportEvents||slideEvents||rollEvents
    for(const p of pairs){
      const {a,b,x,y}=p,s=at(p)
      if(s.gap>.002)continue
      const episode=this.episodes.get(p.parent)
      if(episode)episode.last=this.tick
      if(s.gap>.0011||sensor(p))continue
      link(a,b)
      // Only one of the two opposite normals can support weight. Keep
      // the same contact point for the support and all its reports.
      const vertical=Math.abs(s.n.y)>=.5
      if(!report&&(!vertical||a.rig&&a.rig===b.rig))continue
      let hit:Vec|undefined,point:V|undefined
      if(vertical&&(!a.rig||a.rig!==b.rig)){
        const down=s.n.y<0,body=down?a:b,below=down?b:a
        if(body.mobile){
          if(!below.mobile&&!below.moving){
            anchors.add(body)
            const rig=body.rig
            if(rig&&this.passive.has(rig)){
              // Weight each face's contribution by its share of the load.
              // Frictionless contacts still carry part of the rig's weight.
              const impulse=this.normalImpulse(p,s)
              if(impulse*body.im>=restSpeed){
                drag??=new Map()
                // Use the evaluated surface pair, including live overrides.
                const a=x.material,b=y.material
                const mu=this.surfaces.get(surfaceKey(a,b))?.friction??
                  Math.sqrt(this.materials.get(a)!.friction*this.materials.get(b)!.friction)
                const limit=Math.min(6,9.81*mu*Math.abs(s.n.y))
                const load=drag.get(rig)
                if(load){
                  load.impulse+=impulse
                  load.limit+=(limit-load.limit)*(impulse/load.impulse)
                }else drag.set(rig,{impulse,limit})
              }
            }
          }
          if((supports.get(body)?.normal[1]??-1)<Math.abs(s.n.y)){
            const normal=down?reversed.copy(s.n).negate():s.n
            point=manifold(p,s)[0].point
            hit=point.toArray()
            supports.set(body,freezeSupport({body:below.handle,part:down?y.id:x.id,normal:normal.toArray(),point:hit,
              velocity:below.pointVelocity(point,firstVelocity).toArray(),transform:supportPose(below,body.support)}))
          }
        }
      }
      if(!report)continue
      point??=manifold(p,s)[0].point
      const left=x.material,right=y.material
      const slip=slideEvents?a.pointVelocity(point,firstVelocity).sub(b.pointVelocity(point,secondVelocity)).projectOnPlane(s.n).length():0
      const supported=supportEvents&&vertical
      const rolling=rollEvents&&firstVelocity.subVectors(a.w,b.w).projectOnPlane(s.n).length()>1e-5
      if(!supported&&!(slip>1e-5)&&!rolling)continue
      // Parts are stable across solves, but a live ground material can
      // change on the same face. Recheck it before sharing frozen arrays.
      let tag=p.witness?.tag
      if(!tag||tag.materials[0]!==left||tag.materials[1]!==right||tag.parts[0][0]!==x.id||tag.parts[0][1]!==y.id){
        const parts:[string,string][]=[[x.id,y.id]],materials:[string,string]=[left,right]
        Object.freeze(materials);Object.freeze(parts[0]);Object.freeze(parts)
        tag={materials,parts}
        if(p.witness)p.witness.tag=tag
      }
      if(!hit){hit=point.toArray();Object.freeze(hit)}
      const normal=s.n.toArray()
      Object.freeze(normal)
      const {materials,parts}=tag,step=this.tick,substep=this.substep,time=Math.max(0,step-1)*dt+substep
      if(supported)this.events.push(Object.freeze({kind:'support',a:a.handle,step,substep,time,b:b.handle,materials,parts,point:hit,normal}))
      if(slip>1e-5)this.events.push(Object.freeze({kind:'slide',a:a.handle,step,substep,time,b:b.handle,materials,parts,point:hit,normal,slip}))
      if(rolling)this.events.push(Object.freeze({kind:'roll',a:a.handle,step,substep,time,b:b.handle,materials,parts,point:hit,normal}))
    }
    for(const j of this.space.joints.values())if(!j.a.suspended&&!j.b.suspended)link(j.a,j.b)
    for(const [key,e] of this.episodes){
      if(e.pair.a.suspended||e.pair.b.suspended)continue
      if(e.last===this.tick)e.clear=0
      else if(++e.clear>=2)this.close(key)
    }
    for(const [b,neighbours] of this.previous)if(b.suspended)graph.set(b,neighbours)
    this.previous=graph
    // An anchored chest or pelvis supports the limbs through the joints.
    // Apply the same bounded rolling resistance once to each supported
    // part before testing the whole island for sleep, never in flight.
    const resting=new Set<object>()
    for(const b of anchors)if(b.rig&&(b.handle.owner==='rig/Hips'||b.handle.owner==='rig/Spine')&&
      b.v.lengthSq()<.35*.35&&b.w.lengthSq()<1)resting.add(b.rig)
    for(const b of bodies)if(b.mobile&&(supports.has(b)||b.rig&&resting.has(b.rig))&&b.w.lengthSq()){
      const speed=b.w.length()
      // A sole can plant only after sliding and tumbling stop. While
      // rolling or hanging, retain the ordinary resistance of the rig.
      const planted=b.rig&&resting.has(b.rig)&&supports.has(b)&&b.v.lengthSq()<.03*.03&&speed<.15
      const resistance=b.rig&&!planted?Math.min(3,b.resistance):b.resistance
      b.setSpin(b.w.clone().multiplyScalar(Math.max(0,1-resistance*dt/speed)))
    }
    // Once a passive rig has rested for half a second, the simultaneous
    // joint corrections can still rock a light hand enough to keep the
    // whole island awake. Apply bounded drag only on stationary ground.
    // Leave the ordinary 60 quiet steps and wake checks below intact.
    if(drag){
      for(const {a,b} of pairs)if(a.rig!==b.rig){
        if(a.rig&&(b.mobile||b.drive))drag.delete(a.rig)
        if(b.rig&&(a.mobile||a.drive))drag.delete(b.rig)
      }
      for(const b of bodies)if(b.rig&&drag.has(b.rig)&&(
        b.v.lengthSq()>.15*.15||b.w.lengthSq()>1||b.drive||this.commanded.has(b)||
        supports.has(b)&&!anchors.has(b)))drag.delete(b.rig)
      for(const b of bodies)if(b.mode==='awake'&&b.rig){
        const limit=drag.get(b.rig)?.limit
        if(!limit)continue
        const speed=b.v.length(),spin=b.w.length()
        // Apply the same limit at a 5 cm contact radius.
        if(speed)b.v.multiplyScalar(Math.max(0,1-limit*dt/speed))
        if(spin)b.setSpin(b.w.clone().multiplyScalar(Math.max(0,1-limit*dt/(.05*spin))))
      }
    }
    const visited=new Set<Body>()
    for(const a of bodies)if(a.mobile){
      const support=supports.get(a)
      if(a.support?.body.id!==support?.body.id||a.support?.body.owner!==support?.body.owner||a.support?.part!==support?.part)
        this.emit('supportChange',a,{support:support??null})
      a.support=support
      // Cars supported only by their own tyres are one-body islands.
      // They have the same sleep threshold without a graph traversal.
      if(!graph.has(a)){
        if(!anchors.has(a)||a.v.length()>=.03||a.w.length()>=.05||a.loads.length)this.wake(a)
        else if(++a.quiet>=60)this.sleep(a)
        continue
      }
      if(visited.has(a))continue
      const group=new Set([a])
      let supported=false,slow=true
      for(const item of group){
        visited.add(item)
        for(const other of graph.get(item)??[])group.add(other)
        if(anchors.has(item))supported=true
        if(item.v.length()>=.03||item.w.length()>=.05||item.loads.length)slow=false
      }
      if(!supported||!slow){
        // This is the same breadth-first order as wake(a). Reuse the
        // island we just visited instead of traversing it a second time.
        for(const b of group){
          if(b.mode==='sleeping'){b.mode='awake';this.emit('wake',b)}
          b.quiet=0
        }
        continue
      }
      let quiet=Infinity
      for(const b of group)quiet=Math.min(quiet,++b.quiet)
      if(quiet>=60)for(const b of group)this.sleep(b)
    }
  }
  step(){
    this.tick++
    this.substep=0
    const bodies=this.space.bodies.ordered().filter(b=>!b.suspended)
    if(!bodies.length){this.next.clear();this.cache.clear();return}
    this.space.beginStep(bodies)
    const initial=this.space.opening(bodies)
    const restored=this.checkStart(initial)
    // An arm near several limbs and floor triangles only has to confirm
    // its actual support. World faces can be republished with a new handle.
    const present=new Set<Body>()
    const on=(support:Support|undefined,h:Handle)=>support&&
      (support.body===h||support.body.id===h.id&&support.body.owner===h.owner)
    for(const p of initial){
      const {a,b}=p,above=on(a.support,b.handle),below=on(b.support,a.handle)
      if((above||below)&&at(p).gap<=.002){
        if(above)present.add(a)
        if(below)present.add(b)
      }
    }
    for(const b of bodies){
      if(b.support&&!present.has(b)){
        b.support=undefined
        this.wake(b)
        this.emit('supportChange',b,{support:null})
      }
      if(!restored.has(b))b.clear=b.sample(0)
    }
    const joints=[...this.space.joints.values()].filter(j=>!j.a.suspended&&!j.b.suspended).sort((a,b)=>compare(a.def.id,b.def.id))
    for(const j of joints)j.reset()
    this.used.clear();this.counts.clear();this.next.clear()
    for(const b of bodies){
      b.samples=[restored.has(b)?b.sample(0):b.clear]
      b.acceleration.setScalar(0);b.torque.setScalar(0)
      if(b.drive){
        const {from,to}=b.drive
        const duration=to.t-from.t
        b.v.subVectors(to.p,from.p).divideScalar(duration)
        b.w.copy(angular(from.q,to.q,duration))
      }
      if(b.mode!=='awake')continue
      if(b.gravity)b.acceleration.y=-9.81
      if(b.loads.length)this.commanded.add(b)
      // Wheel forces normally last one tick. Only filter the list if a
      // longer command is still active, keeping its original ordering.
      let sustained=false
      for(let i=0;i<b.loads.length;i++){
        const load=b.loads[i]
        if(load.point){
          b.acceleration.addScaledVector(load.v,b.im)
          b.torque.add(lever.subVectors(load.point,b.p).cross(load.v))
        }else b.torque.add(load.v)
        if(--load.steps>0)sustained=true
      }
      if(b.loads.length)b.loads=sustained?b.loads.filter(f=>f.steps>0):[]
      if(!b.finite()){
        b.acceleration.setScalar(0);b.torque.setScalar(0);b.loads=[]
        b.v.setScalar(0);b.setSpin(new V());b.restore()
        this.emit('fault',b,{reason:'nonfinite external load'})
      }
    }
    // A sustained normal load is an impulse on the supporting island. Free
    // flight keeps exact constant-acceleration displacement, even on a split.
    const grounded=new Set<Body>()
    for(const b of bodies)if(b.support){
      if(b.support.body.owner==='world'){grounded.add(b);continue}
      const chain=new Set<Body>()
      let current:Body|undefined=b
      while(current?.support&&!chain.has(current)){
        chain.add(current)
        if(current.support.body.owner==='world'){for(const item of chain)grounded.add(item);break}
        current=this.space.bodies.get(idOf(current.support.body))
        if(current&&!current.mobile)for(const item of chain)grounded.add(item)
      }
    }
    // Apply the sustained gravity load to a supported skeleton together.
    // Splitting it between an impulse for the trunk and free acceleration
    // for dangling limbs injects an artificial joint kick on every tick.
    const supportedRigs=new Set<object>()
    for(const b of grounded)if(b.rig)supportedRigs.add(b.rig)
    if(supportedRigs.size)for(const b of bodies)if(b.rig&&supportedRigs.has(b.rig))grounded.add(b)
    for(const b of grounded)if(b.mode==='awake'&&b.gravity){
      b.v.y-=9.81*dt
      b.acceleration.y+=9.81
    }
    // Once a split finishes, the next split or island can use its
    // contact rows. Drop the scratch references at the end of the step.
    const slots:Contact[]=[],independent=islands(bodies,joints)
    if(independent){
      const first=this.events.length
      for(const group of independent){
        this.substep=0
        this.integrate(group.bodies,group.joints,slots)
      }
      if(this.events.length>first+1){
        const ordered=this.events.splice(first).sort((l,r)=>l.substep-r.substep||
          compare(l.a.owner,r.a.owner)||compare(l.a.id,r.a.id))
        this.events.push(...ordered)
      }
    }else this.integrate(bodies,joints,slots)
    for(const b of bodies){
      if(!b.finite()){
        b.p.copy(b.samples[0].p);b.q.copy(b.samples[0].q)
        b.v.setScalar(0);b.setSpin(new V());b.loads=[];b.inertia();b.seed()
        this.emit('fault',b,{reason:'nonfinite integration'})
      }
    }
    this.groups(bodies,this.space.pairs(0))
    this.space.endStep()
    this.commanded.clear()
    ;[this.cache,this.next]=[this.next,this.cache]
  }
}
