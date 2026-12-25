import {Vector3 as V,type Box3} from 'three'
import {Body,accepts,angular,compare,dt,keyOrder,type Handle} from './body.ts'
import {at,manifold,pair,pairOrder,sweepTime,tolerance,type Pair} from './collision.ts'
import {check,rotation,vec,type Lobe,type Pose,type Shape,type Vec} from './shapes.ts'
import type {Joint} from './impulses.ts'
import type {World,Plane} from './world.ts'

export type Filter={
  group?:string,accepts?:string[],ignore?:Handle[],level?:number,sensors?:boolean,owner?:string,actors?:boolean,
  test?:(body:Handle,part:string)=>boolean
  // Optional signed-clearance refinement on the same pair. Expose samples
  // only, never the mutable bodies or an additional broad-phase query.
  refine?:(fraction:number,sample:(t:number)=>{gap:number,normal:Vec})=>number|undefined
}
export type Hit={body:Handle,part:string,point:Vec,normal:Vec,material:string,level:number,fraction:number}
type Entry={body:Body,lobe:Lobe,box:Box3}
function entries(bodies:Iterable<Body>,time:number){
  const result:Entry[]=[]
  for(const body of bodies)if(!body.suspended)for(const lobe of body.lobes)result.push({body,lobe,box:body.swept(lobe,time)})
  return result
}
export class Space {
  reach?:(box:Box3)=>void
  actors?:(box:Box3)=>Body[]
  bodies=new Map<string,Body>()
  joints=new Map<string,Joint>()
  // Closed faces can be shared by the start check, continuous sweeps and
  // support pass, but never across a registration or a world update.
  // Reuse only exact poses of the same two registered lobes. Weak keys
  // release retired shapes. Queries and speculative registrations use
  // their own pairs, so mutable query normals cannot alter a solve.
  private witnesses=new WeakMap<Lobe,WeakMap<Lobe,Pair>>()
  private candidate(a:Body,b:Body,x:Lobe,y:Lobe){
    if(!this.solving)return pair(a,b,x,y)
    let rows=this.witnesses.get(x)
    if(!rows)this.witnesses.set(x,rows=new WeakMap())
    let p=rows.get(y)
    if(!p||p.a!==a||p.b!==b){
      p=pair(a,b,x,y)
      p.witness={pa:a.p.clone(),pb:b.p.clone(),qa:a.q.clone(),qb:b.q.clone(),offset:0}
      rows.set(y,p)
    }
    return p
  }
  private nearby=new Map<object,{bounds:Box3,faces:Entry[]}>()
  // Share the world query across limbs. The exact lobe bounds still
  // select candidates individually, including if a later impulse escapes.
  beginStep(bodies:Body[]){
    this.solving=true
    const envelopes=new Map<object,Box3>()
    for(const b of bodies)if(b.rig&&b.mobile){
      let bounds=envelopes.get(b.rig)
      for(const l of b.lobes){
        const box=b.swept(l,dt)
        if(bounds)bounds.union(box)
        else envelopes.set(b.rig,bounds=box)
      }
    }
    for(const [rig,bounds] of envelopes){
      bounds.expandByScalar(.025)
      this.nearby.set(rig,{bounds,faces:entries(this.world(bounds),0)})
    }
  }
  solving=false
  endStep(){this.nearby.clear();this.solving=false}
  // A chassis tests the same swept road faces repeatedly within a frame.
  road=new Map<Body,{bounds:Box3,planes:Plane[],faces:{body:Body,box:Box3}[]}>()
  faces(a:Body,box:Box3,time:number){
    if(a.group!=='car'||a.lobes.length!==1){
      if(!this.solving)return this.world(box)
      let row=a.rig?this.nearby.get(a.rig):undefined
      if(!row||!row.bounds.containsBox(box))row=this.nearby.get(a)
      if(!row||!row.bounds.containsBox(box)){
        const bounds=box.clone().expandByScalar(.016+a.v.length()*time)
        row={bounds,faces:entries(this.world(bounds),0)}
        this.nearby.set(a,row)
      }
      const result:Body[]=[]
      for(const entry of row.faces)if(entry.box.intersectsBox(box))result.push(entry.body)
      return result
    }
    let entry=this.road.get(a)
    // Keep a conservative swept interval along each chassis axis. On a
    // grade, an axis-aligned box alone contains much of the road below
    // the floor pan, as well as both kerbs outside the side walls.
    const l=a.lobes[0],pad=l.radius+a.angularSpeed(time)*time*l.reach+.0021
    const inverse=a.q.clone().invert()
    const range=(axis:V,margin=0)=>{
      const local=axis.clone().applyQuaternion(inverse)
      let lo=Infinity,hi=-Infinity
      for(const v of l.vertices){
        const k=v.dot(local)
        lo=Math.min(lo,k);hi=Math.max(hi,k)
      }
      const start=a.p.dot(axis),drift=a.v.dot(axis)*time,accel=a.acceleration.dot(axis)*time*time/2
      return {axis,min:start+lo-pad-margin+Math.min(0,drift)+Math.min(0,accel),
        max:start+hi+pad+margin+Math.max(0,drift)+Math.max(0,accel)}
    }
    let limits=entry?.planes.map(({axis})=>range(axis))
    if(!entry||!entry.bounds.containsBox(box)||!limits||
      limits.some(({min,max},i)=>min<entry!.planes[i].min||max>entry!.planes[i].max)){
      const bounds=box.clone().expandByVector(new V(.33,.08,.33))
      const planes=[new V(0,1,0),new V(1,0,0),new V(0,0,1)].map((n,i)=>range(n.applyQuaternion(a.q),[.035,.06,.32][i]))
      entry={bounds,planes,faces:entries(this.world(bounds,planes,a),0)}
      this.road.set(a,entry)
      limits=planes.map(({axis})=>range(axis))
    }
    const hits:Body[]=[]
    for(const f of entry.faces)if(f.box.intersectsBox(box)){
      const lobe=f.body.lobes[0]
      if(l.clearance&&a.wheelPlane&&f.body.handle.id.startsWith('terrain/')){
        const {point,normal}=a.wheelPlane
        const height=normal.dot(point)+l.clearance-normal.dot(f.body.p)
        if(lobe.vertices.every(v=>normal.dot(v)<height))continue
      }
      if(limits.every(({axis,min,max})=>{
        const origin=f.body.p.dot(axis)
        let lo=Infinity,hi=-Infinity
        for(const v of lobe.vertices){
          const k=v.dot(axis)+origin
          lo=Math.min(lo,k);hi=Math.max(hi,k)
        }
        return hi+lobe.radius>=min&&lo-lobe.radius<=max
      }))hits.push(f.body)
    }
    return hits
  }
  world:World
  constructor(world:World){this.world=world}
  pairs(time:number,extra?:Body,bodies:Iterable<Body>=this.bodies.values(),joints=[...this.joints.values()]){
    const all=entries(bodies,time)
    if(extra)all.push(...entries([extra],time))
    const result:Pair[]=[]
    // Sweep and prune the moving proxies. Query the much larger static grids
    // only for occupied swept volumes, without maintaining a stale mirror.
    all.sort((a,b)=>a.box.min.x-b.box.min.x||keyOrder(a.body,b.body))
    for(let i=0;i<all.length;i++){
      const {body:a,lobe:x,box}=all[i]
      for(let j=i+1;j<all.length&&all[j].box.min.x<=box.max.x;j++){
        const {body:b,lobe:y}=all[j]
        if(a===b||extra&&a!==extra&&b!==extra||!accepts(a,b)||!box.intersectsBox(all[j].box))continue
        if(!extra&&!a.im&&!b.im&&!a.drive&&!b.drive)continue
        if(a.rig&&a.rig===b.rig&&(!a.mobile||!b.mobile))continue
        if(joints.some(j=>j.def.collide===false&&
          (j.a===a&&j.b===b||j.a===b&&j.b===a)))continue
        result.push(keyOrder(a,b)<0?this.candidate(a,b,x,y):this.candidate(b,a,y,x))
      }
      if((!extra||a===extra)&&(a.mobile||a.moving||!!extra)&&(!a.accepts||a.accepts.has('world')))
        for(const b of this.faces(a,box,time))for(const y of b.lobes)result.push(this.candidate(a,b,x,y))
    }
    return result.sort(pairOrder)
  }
  cast(shape:Shape,from:Pose,to:Pose,filter:Filter={}){
    const a=new Body({owner:'query',id:'sweep',parts:[{id:'shape',shape}],position:from.position,orientation:from.orientation,
      group:filter.group,accepts:filter.accepts},-1)
    a.v.subVectors(vec(to.position),a.p)
    a.w.copy(angular(a.q,rotation(to.orientation??from.orientation),1))
    const x=a.lobes[0],bounds=a.swept(x,1)
    check(Number.isFinite(bounds.min.lengthSq()+bounds.max.lengthSq()),'invalid sweep')
    if(!a.accepts||a.accepts.has('car'))this.reach?.(bounds)
    const hits:Hit[]=[]
    const test=(b:Body,y:Lobe)=>{
      if(filter.actors===false&&b.group==='actor'||!accepts(a,b)||filter.ignore?.some(h=>h===b.handle||h.owner==='world'&&b.handle.owner==='world'&&h.id===b.handle.id)||filter.owner&&filter.owner!==b.handle.owner||
        filter.level!==undefined&&filter.level!==b.level||filter.sensors===false&&b.mode==='sensor'||
        filter.test&&!filter.test(b.handle,y.id))return
      // Queries are against the last solved poses, even for a moving target.
      const fixed=Object.create(b) as Body
      fixed.v=new V();fixed.w=new V();fixed.acceleration=new V();fixed.torque=new V()
      const p=pair(a,fixed,x,y)
      let fraction=sweepTime(p,1)
      if(fraction===undefined)return
      if(filter.refine){
        fraction=filter.refine(fraction,t=>{
          const {gap,n}=at(p,t)
          return {gap,normal:n.negate().toArray()}
        })
        if(fraction===undefined)return
        check(fraction>=0&&fraction<=1,'invalid refined fraction')
      }
      const s=at(p,fraction)
      if(s.gap>tolerance*2)return
      const point=manifold(p,s)[0].point.addScaledVector(a.v,fraction)
      hits.push({body:b.handle,part:y.id,material:y.material,level:b.level,
        fraction,point:point.toArray(),normal:s.n.negate().toArray()})
    }
    for(const {body,lobe,box} of entries(this.bodies.values(),0))if(bounds.intersectsBox(box))test(body,lobe)
    if(this.actors&&filter.actors!==false&&(!filter.owner||filter.owner.startsWith('rig/'))&&(!a.accepts||a.accepts.has('actor')))for(const b of this.actors(bounds))
      for(const y of b.lobes)if(bounds.intersectsBox(b.swept(y,0)))test(b,y)
    if(!a.accepts||a.accepts.has('world'))for(const b of this.world(bounds))for(const y of b.lobes)test(b,y)
    return hits.sort((l,r)=>l.fraction-r.fraction||compare(l.body.owner,r.body.owner)||
      compare(l.body.id,r.body.id)||compare(l.part,r.part))
  }
}
