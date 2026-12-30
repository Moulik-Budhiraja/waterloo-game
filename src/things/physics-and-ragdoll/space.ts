import {Vector3 as V,Quaternion as Q,Box3} from 'three'
import {Body,accepts,angular,compare,currentBounds,currentEntry,dt,idOf,keyOrder,type Handle} from './body.ts'
import {at,manifold,pair,pairOrder,probe,sweepTime,tolerance,type Pair} from './collision.ts'
import {check,compound,rotation,vec,type Lobe,type Pose,type Shape,type Vec} from './shapes.ts'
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
type Entry=ReturnType<typeof currentEntry>
// A sweep ends as soon as the pair list is built. The solver can reuse
// that scratch box on the next impulse split, leaving solved bounds intact.
const sweeps=new WeakMap<Lobe,Entry>()
function swept(body:Body,lobe:Lobe,time:number){
  let row=sweeps.get(lobe)
  if(row?.body===body)body.swept(lobe,time,row.box)
  else sweeps.set(lobe,row={body,lobe,box:body.swept(lobe,time)})
  return row
}
function entries(bodies:Iterable<Body>,time:number){
  const result:Entry[]=[]
  for(const body of bodies)if(!body.suspended)for(const lobe of body.lobes){
    result.push(time?swept(body,lobe,time):currentEntry(body,lobe))
  }
  return result
}
// Door interaction can send dozens of rays to one owner in the same
// frame. Group only on request, preserving the registry's insertion order.
class Bodies extends Map<string,Body>{
  private groups?:Map<string,Body[]>
  private sorted?:Body[]
  private handles=new Map<Handle,Body>()
  ordered(){return this.sorted??=[...this.values()].sort(keyOrder)}
  registered(handle:Handle){return this.handles.get(handle)}
  set(key:string,b:Body){
    const previous=this.get(key)
    if(previous===b)return this
    if(previous)this.handles.delete(previous.handle)
    this.handles.set(b.handle,b)
    this.groups=undefined;this.sorted=undefined
    return super.set(key,b)
  }
  delete(key:string){
    const b=this.get(key)
    if(!b)return false
    this.handles.delete(b.handle)
    this.groups=undefined;this.sorted=undefined
    return super.delete(key)
  }
  clear(){
    this.handles.clear()
    this.groups=undefined;this.sorted=undefined
    super.clear()
  }
  owned(owner:string){
    if(!this.groups){
      this.groups=new Map()
      for(const b of this.values()){
        const {owner}=b.handle,rows=this.groups.get(owner)
        if(rows)rows.push(b)
        else this.groups.set(owner,[b])
      }
    }
    return this.groups.get(owner)??[]
  }
}
type RoadRange={lo:number,hi:number,min:number,max:number}
type Corridor={
  bounds:Box3,planes:Plane[],faces:{body:Body,box:Box3}[],ranges:RoadRange[],q:Q,
  lobe?:Lobe,center?:V
}
const inverse=new Q(),localAxis=new V(),roadPadding=new V(.33,.08,.33),margins=[.035,.06,.32]
function projected(){return {lo:Infinity,hi:-Infinity,min:0,max:0}}
function plane(){return {axis:new V(),min:0,max:0}}
// Return only numerical scratch to the pool.
class Roads extends Map<Body,Corridor>{
  private pool:Corridor[]=[]
  clear(){
    for(const entry of this.values())if(this.pool.length<256){
      entry.faces.length=0;entry.lobe=undefined;entry.center=undefined
      this.pool.push(entry)
    }
    super.clear()
  }
  open():Corridor{
    if(this.pool.length)return this.pool.pop()!
    return {bounds:new Box3(),planes:[plane(),plane(),plane()],faces:[],
      ranges:[projected(),projected(),projected()],q:new Q()}
  }
}
// Keep a conservative swept interval along each chassis axis. Reuse
// the local projection until the chassis rotates or its geometry changes.
function containsChassis(entry:Corridor,a:Body,l:Lobe,time:number,pad:number,opening=false){
  const rotate=opening||entry.lobe!==l||entry.center!==a.center||!entry.q.equals(a.q)
  let fits=true
  if(rotate){
    entry.lobe=l;entry.center=a.center;entry.q.copy(a.q)
    inverse.copy(a.q).invert()
  }
  for(let i=0;i<3;i++){
    const limit=entry.planes[i],axis=limit.axis,row=entry.ranges[i]
    if(rotate){
      const local=localAxis.copy(axis).applyQuaternion(inverse)
      let lo=Infinity,hi=-Infinity
      for(let j=0;j<l.vertices.length;j++){
        const k=l.vertices[j].dot(local)
        lo=Math.min(lo,k);hi=Math.max(hi,k)
      }
      row.lo=lo;row.hi=hi
    }
    const start=a.p.dot(axis),drift=a.v.dot(axis)*time,accel=a.acceleration.dot(axis)*time*time/2
    const low=start+row.lo-pad,high=start+row.hi+pad
    row.min=low+Math.min(0,drift)+Math.min(0,accel)
    row.max=high+Math.max(0,drift)+Math.max(0,accel)
    if(opening){
      limit.min=low-margins[i]+Math.min(0,drift)+Math.min(0,accel)
      limit.max=high+margins[i]+Math.max(0,drift)+Math.max(0,accel)
    }else if(row.min<limit.min||row.max>limit.max)fits=false
  }
  return fits
}
// Returning the sign avoids boxing a floating-point distance for each
// comparison during sweep and prune. Preserve the tie order by body key.
function byStart(a:Entry,b:Entry){
  const x=a.box.min.x,y=b.box.min.x
  return x<y?-1:x>y?1:keyOrder(a.body,b.body)
}
// Consecutive solver passes usually see the same fleet in nearly the same
// order. Keep only source indices. Every box and comparison is current,
// and the input index resolves ties between lobes as in a stable sort.
function sweepOrder(all:Entry[],order:number[]){
  const n=all.length
  for(let i=0;i<n;i++)if(Number.isNaN(all[i].box.min.x))return all.sort(byStart)
  let rebuild=order.length!==n
  if(rebuild){
    order.length=0
    for(let i=0;i<n;i++)order.push(i)
  }else{
    // Bound the insertion work when a teleport or new island changes order.
    let budget=n
    for(let i=1;i<n;i++){
      const index=order[i],entry=all[index]
      let j=i
      while(j){
        const previous=order[j-1]
        if((byStart(entry,all[previous])||index-previous)>=0)break
        order[j--]=previous
      }
      order[j]=index
      budget-=i-j
      if(budget<0){rebuild=true;break}
    }
  }
  if(rebuild)order.sort((a,b)=>byStart(all[a],all[b])||a-b)
  // Nested world queries may update the hint while these entries are in use.
  return order.map(i=>all[i])
}
function sortedPair(l:Pair,r:Pair){return l.a.rank-r.a.rank||pairOrder(l,r)}
export class Space {
  reach?:(box:Box3)=>void
  actors?:(box:Box3)=>Body[]
  bodies=new Bodies()
  private spheres=new Map<number,ReturnType<typeof compound>>()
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
    if(!p||p.a!==a||p.b!==b||p.witness?.ca!==a.center||p.witness.cb!==b.center){
      p=pair(a,b,x,y)
      p.witness={pa:a.p.clone(),pb:b.p.clone(),qa:a.q.clone(),qb:b.q.clone(),ca:a.center,cb:b.center,offset:0}
      rows.set(y,p)
    }
    return p
  }
  private nearby=new Map<object,{bounds:Box3,faces:Entry[]}>()
  private order?:Body[]
  private poseOrder:number[]=[]
  private sweptOrder:number[]=[]
  // Solved bounds survive registration, and sweep boxes are reused. Only
  // providers that borrow read-only inputs may see the solver's own objects.
  private queryFaces(bounds:Box3,planes?:Plane[],moving?:Body){
    if(!this.world.borrowsBounds){
      bounds=bounds.clone()
      if(planes)planes=planes.map(({axis,min,max})=>({axis:axis.clone(),min,max}))
    }
    return planes?this.world(bounds,planes,moving):this.world(bounds)
  }
  // Share the world query across limbs. The exact lobe bounds still
  // select candidates individually, including if a later impulse escapes.
  beginStep(bodies:Body[]){
    this.solving=true
    // Joint islands sweep at least twice. Only those steps amortize
    // building an index for comparing registered bodies by name.
    if(this.joints.size){
      const order=this.order=this.bodies.ordered()
      for(let i=0;i<order.length;i++)order[i].rank=i
    }
    const envelopes=new Map<object,Box3>()
    for(const b of bodies)if(b.rig&&b.mobile){
      let bounds=envelopes.get(b.rig)
      for(const l of b.lobes){
        const box=swept(b,l,dt).box
        if(bounds)bounds.union(box)
        else envelopes.set(b.rig,bounds=box.clone())
      }
    }
    for(const [rig,bounds] of envelopes){
      bounds.expandByScalar(.025)
      this.nearby.set(rig,{bounds,faces:entries(this.queryFaces(bounds),0)})
    }
  }
  solving=false
  endStep(){this.nearby.clear();this.solving=false;this.order=undefined}
  // A chassis tests the same swept road faces repeatedly within a frame.
  road=new Roads()
  // Append directly to the sorted pass's output. A limb can query the
  // same faces several times per tick, once per impact split.
  private addFaces(result:Pair[],a:Body,x:Lobe,box:Box3,time:number){
    if(a.group!=='car'||a.lobes.length!==1){
      if(!this.solving){
        for(const b of this.queryFaces(box))for(const y of b.lobes)result.push(this.candidate(a,b,x,y))
        return
      }
      let row=a.rig?this.nearby.get(a.rig):undefined
      if(!row||!row.bounds.containsBox(box))row=this.nearby.get(a)
      if(!row||!row.bounds.containsBox(box)){
        const bounds=box.clone().expandByScalar(.016+a.v.length()*time)
        row={bounds,faces:entries(this.queryFaces(bounds),0)}
        this.nearby.set(a,row)
      }
      for(let i=0;i<row.faces.length;i++){
        const {body,box:bounds}=row.faces[i]
        if(bounds.intersectsBox(box))for(let j=0;j<body.lobes.length;j++)
          result.push(this.candidate(a,body,x,body.lobes[j]))
      }
      return
    }
    let entry=this.road.get(a)
    const l=a.lobes[0],pad=l.radius+(time?a.angularSpeed(time)*time*l.reach:0)+.0021
    if(!entry||!entry.bounds.containsBox(box)||!containsChassis(entry,a,l,time,pad)){
      entry=this.road.open()
      const {bounds,planes}=entry
      bounds.copy(box).expandByVector(roadPadding)
      planes[0].axis.set(0,1,0).applyQuaternion(a.q)
      planes[1].axis.set(1,0,0).applyQuaternion(a.q)
      planes[2].axis.set(0,0,1).applyQuaternion(a.q)
      containsChassis(entry,a,l,time,pad,true)
      const faces=this.queryFaces(bounds,planes,a)
      if(faces.length)entry.faces=entries(faces,0)
      this.road.set(a,entry)
    }
    candidate:for(let i=0;i<entry.faces.length;i++){
      const f=entry.faces[i]
      if(!f.box.intersectsBox(box))continue
      const lobe=f.body.lobes[0]
      if(l.clearance&&a.wheelPlane&&f.body.handle.id.startsWith('terrain/')){
        const {point,normal}=a.wheelPlane
        const height=normal.dot(point)+l.clearance-normal.dot(f.body.p)
        if(lobe.vertices.every(v=>normal.dot(v)<height))continue
      }
      for(let k=0;k<3;k++){
        const axis=entry.planes[k].axis,{min,max}=entry.ranges[k],origin=f.body.p.dot(axis)
        let lo=Infinity,hi=-Infinity
        for(let j=0;j<lobe.vertices.length;j++){
          const projection=lobe.vertices[j].dot(axis)+origin
          lo=Math.min(lo,projection);hi=Math.max(hi,projection)
        }
        if(!(hi+lobe.radius>=min&&lo-lobe.radius<=max))continue candidate
      }
      for(const y of f.body.lobes)result.push(this.candidate(a,f.body,x,y))
    }
  }
  world:World
  constructor(world:World){this.world=world}
  // The opening overlap check excludes actors. Only their existing
  // supports need confirmation here. The full sweep and final contacts
  // still include every limb, including new contacts made this tick.
  opening(bodies:Body[]){
    if(!bodies.some(b=>b.group==='actor'&&b.mobile&&b.rig))return this.pairs(0)
    const needed=new Set<Body>()
    for(const b of bodies){
      const h=b.support?.body
      if(!h||h.owner==='world')continue
      const target=this.bodies.registered(h)??this.bodies.get(idOf(h))
      if(target)needed.add(target)
    }
    const solids:Body[]=[],standing:Pair[]=[]
    for(const a of bodies){
      const h=a.support?.body
      const row=a.rig&&a.group==='actor'&&a.mobile?this.nearby.get(a.rig):undefined
      if(!row||needed.has(a)||h&&h.owner!=='world'){
        solids.push(a)
        continue
      }
      if(!h||a.accepts&&!a.accepts.has('world'))continue
      // beginStep's rig envelope contains every limb's opening box.
      // A reloaded floor may have a new handle for the same face.
      for(const x of a.lobes){
        const box=currentBounds(a,x)
        for(let i=0;i<row.faces.length;i++){
          const {body:b,box:bounds}=row.faces[i]
          if(b.handle.owner===h.owner&&b.handle.id===h.id&&bounds.intersectsBox(box))
            for(const y of b.lobes)standing.push(this.candidate(a,b,x,y))
        }
      }
    }
    const initial=this.pairs(0,undefined,solids)
    for(let i=0;i<standing.length;i++)initial.push(standing[i])
    return initial
  }
  pairs(time:number,extra?:Body,bodies:Iterable<Body>=this.bodies.values(),joints=[...this.joints.values()]){
    const result:Pair[]=[]
    if(time&&!extra&&Array.isArray(bodies)&&bodies.length===1){
      const a:Body=bodies[0]
      if(a.suspended||!a.mobile&&!a.moving||a.accepts&&!a.accepts.has('world'))return result
      for(const x of a.lobes)this.addFaces(result,a,x,swept(a,x,time).box,time)
      return result.length>1?result.sort(pairOrder):result
    }
    let all=entries(bodies,time)
    if(extra)all.push(...entries([extra],time))
    // A small island often arrives in body order with one lobe each.
    // Check those boxes directly and sort just the hits for each body.
    // Keep sweep and prune for large, merged or unordered groups.
    const order=this.order
    let ranked=!!order&&!extra,direct=ranked&&!!time&&all.length<=24
    if(order&&ranked)for(let i=0;i<all.length;i++){
      const b=all[i].body
      if(order[b.rank]!==b){ranked=false;direct=false;break}
      if(direct&&i&&all[i-1].body.rank>=b.rank)direct=false
    }
    let sorted=direct
    if(!direct){
      if(this.solving&&!extra&&!order&&all.length>=32)all=sweepOrder(all,time?this.sweptOrder:this.poseOrder)
      else all.sort(byStart)
    }
    for(let i=0;i<all.length;i++){
      const {body:a,lobe:x,box}=all[i]
      const start=result.length
      const fixed=!extra&&!a.mobile&&!a.drive
      next:for(let j=i+1;j<all.length&&(direct||all[j].box.min.x<=box.max.x);j++){
        const {body:b,lobe:y}=all[j]
        if(a===b||extra&&a!==extra&&b!==extra||fixed&&!b.mobile&&!b.drive)continue
        if(!box.intersectsBox(all[j].box)||!accepts(a,b))continue
        if(a.rig&&a.rig===b.rig&&(!a.mobile||!b.mobile))continue
        for(let k=0;k<joints.length;k++){
          const joint=joints[k]
          if((joint.a===a&&joint.b===b||joint.a===b&&joint.b===a)&&joint.def.collide===false)continue next
        }
        result.push(direct||keyOrder(a,b)<0?this.candidate(a,b,x,y):this.candidate(b,a,y,x))
      }
      if((!extra||a===extra)&&(a.mobile||a.moving||!!extra)&&(!a.accepts||a.accepts.has('world')))
        this.addFaces(result,a,x,box,time)
      if(result.length-start>24)sorted=false
      if(sorted)for(let j=start+1;j<result.length;j++){
        const p=result[j]
        let k=j
        while(k>start&&pairOrder(p,result[k-1])<0){result[k]=result[k-1];k--}
        result[k]=p
      }
    }
    return !sorted&&result.length>1?result.sort(ranked?sortedPair:pairOrder):result
  }
  cast(shape:Shape,from:Pose,to:Pose,filter:Filter={}){
    const parts=[{id:'shape',shape}]
    let geometry
    if(shape.kind==='sphere'){
      geometry=this.spheres.get(shape.radius)
      if(!geometry){
        geometry=compound(parts,'hard')
        if(this.spheres.size>=64)this.spheres.clear()
        this.spheres.set(shape.radius,geometry)
      }
    }
    const a=new Body({owner:'query',id:'sweep',parts,position:from.position,orientation:from.orientation,
      group:filter.group,accepts:filter.accepts},-1,geometry)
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
      const p=probe(a,b,x,y)
      let fraction=sweepTime(p,1)
      if(fraction===undefined)return
      const initial=filter.refine?undefined:p.hit
      if(filter.refine){
        fraction=filter.refine(fraction,t=>{
          const {gap,n}=at(p,t)
          return {gap,normal:n.negate().toArray()}
        })
        if(fraction===undefined)return
        check(fraction>=0&&fraction<=1,'invalid refined fraction')
      }
      const s=initial??at(p,fraction)
      if(s.gap>tolerance*2)return
      const point=manifold(p,s)[0].point.addScaledVector(a.v,fraction)
      hits.push({body:b.handle,part:y.id,material:y.material,level:b.level,
        fraction,point:point.toArray(),normal:s.n.negate().toArray()})
    }
    // Owner-specific door and camera rays need no bounds for the rest of
    // the fleet. Finish the broad phase before running user callbacks.
    const candidates:Entry[]=[]
    const bodies=filter.owner?this.bodies.owned(filter.owner):this.bodies.values()
    for(const body of bodies){
      if(body.suspended)continue
      for(const lobe of body.lobes){
        // A rotation cannot carry a lobe past its reach. Check the
        // enclosing cube before accessing the exact solved bounds.
        const r=lobe.reach*1.000001+.003,p=body.p
        if(p.x+r<bounds.min.x||p.x-r>bounds.max.x||
          p.z+r<bounds.min.z||p.z-r>bounds.max.z||p.y+r<bounds.min.y||p.y-r>bounds.max.y)continue
        const box=currentBounds(body,lobe)
        if(bounds.intersectsBox(box))candidates.push({body,lobe,box})
      }
    }
    for(const {body,lobe} of candidates)test(body,lobe)
    if(this.actors&&filter.actors!==false&&(!filter.owner||filter.owner.startsWith('rig/'))&&(!a.accepts||a.accepts.has('actor')))for(const b of this.actors(bounds))
      for(const y of b.lobes)if(bounds.intersectsBox(b.swept(y,0)))test(b,y)
    if(!a.accepts||a.accepts.has('world'))for(const b of this.queryFaces(bounds))for(const y of b.lobes)test(b,y)
    return hits.sort((l,r)=>l.fraction-r.fraction||compare(l.body.owner,r.body.owner)||
      compare(l.body.id,r.body.id)||compare(l.part,r.part))
  }
}
