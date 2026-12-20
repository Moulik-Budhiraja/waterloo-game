import {Vector3 as V,type Box3} from 'three'
import {Body,accepts,angular,compare,keyOrder,type Handle} from './body.ts'
import {at,manifold,pair,pairOrder,sweepTime,tolerance,type Pair} from './collision.ts'
import {check,rotation,vec,type Lobe,type Pose,type Shape,type Vec} from './shapes.ts'
import type {Joint} from './impulses.ts'
import type {World} from './world.ts'

export type Filter={
  group?:string,accepts?:string[],ignore?:Handle[],level?:number,sensors?:boolean,owner?:string,
  test?:(body:Handle,part:string)=>boolean
}
export type Hit={body:Handle,part:string,point:Vec,normal:Vec,material:string,level:number,fraction:number}
type Entry={body:Body,lobe:Lobe,box:Box3}
function entries(bodies:Iterable<Body>,time:number){
  const result:Entry[]=[]
  for(const body of bodies)for(const lobe of body.lobes)result.push({body,lobe,box:body.swept(lobe,time)})
  return result
}
export class Space {
  bodies=new Map<string,Body>()
  joints=new Map<string,Joint>()
  world:World
  constructor(world:World){this.world=world}
  pairs(time:number,extra?:Body){
    const all=entries(this.bodies.values(),time),joints=[...this.joints.values()]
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
        if(joints.some(j=>j.def.collide===false&&
          (j.a===a&&j.b===b||j.a===b&&j.b===a)))continue
        result.push(keyOrder(a,b)<0?pair(a,b,x,y):pair(b,a,y,x))
      }
      if((!extra||a===extra)&&(a.mobile||a.moving||!!extra)&&(!a.accepts||a.accepts.has('world')))
        for(const b of this.world(box))for(const y of b.lobes)result.push(pair(a,b,x,y))
    }
    return result.sort(pairOrder)
  }
  cast(shape:Shape,from:Pose,to:Pose,filter:Filter={}){
    const a=new Body({owner:'query',id:'sweep',parts:[{id:'shape',shape}],...from,
      group:filter.group,accepts:filter.accepts},-1)
    a.v.subVectors(vec(to.position),a.p)
    a.w.copy(angular(a.q,rotation(to.orientation??from.orientation),1))
    const x=a.lobes[0],bounds=a.swept(x,1)
    const hits:Hit[]=[]
    const test=(b:Body,y:Lobe)=>{
      if(!accepts(a,b)||filter.ignore?.some(h=>h===b.handle||h.owner==='world'&&b.handle.owner==='world'&&h.id===b.handle.id)||filter.owner&&filter.owner!==b.handle.owner||
        filter.level!==undefined&&filter.level!==b.level||filter.sensors===false&&b.mode==='sensor'||
        filter.test&&!filter.test(b.handle,y.id))return
      // Queries are against the last solved poses, even for a moving target.
      const fixed=Object.create(b) as Body
      fixed.v=new V();fixed.w=new V();fixed.acceleration=new V();fixed.torque=new V()
      const p=pair(a,fixed,x,y),fraction=sweepTime(p,1)
      if(fraction===undefined)return
      const s=at(p,fraction)
      if(s.gap>tolerance*2)return
      const point=manifold(p,s)[0].point.addScaledVector(a.v,fraction)
      hits.push({body:b.handle,part:y.id,material:y.material,level:b.level,
        fraction,point:point.toArray(),normal:s.n.negate().toArray()})
    }
    check(Number.isFinite(bounds.min.x+bounds.max.x),'invalid sweep')
    for(const {body,lobe,box} of entries(this.bodies.values(),0))if(bounds.intersectsBox(box))test(body,lobe)
    if(!a.accepts||a.accepts.has('world'))for(const b of this.world(bounds))for(const y of b.lobes)test(b,y)
    return hits.sort((l,r)=>l.fraction-r.fraction||compare(l.body.owner,r.body.owner)||
      compare(l.body.id,r.body.id)||compare(l.part,r.part))
  }
}
