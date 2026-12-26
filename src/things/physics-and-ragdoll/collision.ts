import {Vector3 as V,Quaternion as Q} from 'three'
import {axes,clamp,cross,delta,type Geometry,type Lobe} from './shapes.ts'
import {Body,compare,keyOrder} from './body.ts'

type Gap={gap:number,n:V,l:Geometry,r:Geometry,points?:{point:V,id:string}[]}
type Witness={pa:V,pb:V,qa:Q,qb:Q,ca:V,cb:V,offset:number,result?:Gap,prediction?:Gap,partial?:boolean,keys?:Map<string,string>}
type Sweep={a:Body,b:Body,x:Lobe,y:Lobe,witness?:Witness,fixed?:boolean,hit?:Gap}
export type Pair=Sweep&{key:string,parent:string}
export function pair(a:Body,b:Body,x:Lobe,y:Lobe):Pair{
  const parent=JSON.stringify([a.key,b.key])
  return {a,b,x,y,parent,key:JSON.stringify([parent,x.id,y.id])}
}
export const pairOrder=(l:Pair,r:Pair)=>keyOrder(l.a,r.a)||keyOrder(l.b,r.b)||compare(l.x.id,r.x.id)||compare(l.y.id,r.y.id)
export const sensor=({a,b}:Pair)=>a.mode==='sensor'||b.mode==='sensor'
export const tolerance=1e-6
export function world(shape:Geometry,p:V,q:Q,out?:Geometry):Geometry{
  if(!out)return {edges:shape.edges,radius:shape.radius,flat:shape.flat,vertices:shape.vertices.map(v=>v.clone().applyQuaternion(q).add(p)),
    faces:shape.faces.map(v=>v.clone().applyQuaternion(q))}
  for(let i=0;i<shape.vertices.length;i++)out.vertices[i].copy(shape.vertices[i]).applyQuaternion(q).add(p)
  for(let i=0;i<shape.faces.length;i++)out.faces[i].copy(shape.faces[i]).applyQuaternion(q)
  return out
}
function pad(g:Geometry,n:V){
  // A Bounds line is an extruded stadium. Its ends are round in plan,
  // but the base and top stop exactly at the registered elevations.
  return g.flat?g.radius*Math.hypot(n.x,n.z):g.radius
}
// Separating axes and edge directions are local to a single synchronous
// test. Only the winning normal survives in the solver's contact cache.
const axis=new V(),perpendicular=new V(),line=new V(),direction=new V(),leftEdge=new V(),rightEdge=new V()
function directions(g:Geometry){return g.faces.length===3&&g.vertices.length===8?g.faces:undefined}
function edge(g:Geometry,i:number,out:V){
  const pair=g.edges[i]
  return out.subVectors(g.vertices[pair[1]],g.vertices[pair[0]])
}
// Project a sphere centre or a capsule end onto a nearby face. Any
// segment joining the two convex cores bounds their separation from
// above. When that bound meets the face gap, no edge or vertex axis
// can improve it. Interpolate the actual corners to include round-off
// in their transforms, declining the shortcut outside metre-scale pairs.
const relative=new V(),span=new V(),q0=new V(),q1=new V(),q2=new V(),q3=new V()
function throughFace(round:Geometry,solid:Geometry,n:V,sign:number,gap:number){
  const d=gap+round.radius
  if(d<0||d>4||round.radius>4||round.flat||solid.radius)return false
  let p=round.vertices[0]
  if(round.vertices.length===2&&round.vertices[1].dot(n)*sign>p.dot(n)*sign)p=round.vertices[1]
  const v=solid.vertices,a=v[0]
  if(p.lengthSq()>64)return false
  for(let i=0;i<v.length;i++)if(v[i].lengthSq()>64)return false
  relative.subVectors(p,a)
  if(v.length===8){
    const x=fraction(a,v[1]),y=fraction(a,v[2]),z=fraction(a,v[4])
    q0.lerpVectors(a,v[1],x).lerp(q1.lerpVectors(v[2],v[3],x),y)
    q2.lerpVectors(v[4],v[5],x).lerp(q3.lerpVectors(v[6],v[7],x),y)
    q0.lerp(q2,z)
  }else{
    const ab=q1.subVectors(v[1],a),ac=q2.subVectors(v[2],a)
    const xx=ab.lengthSq(),xy=ab.dot(ac),yy=ac.lengthSq()
    const xp=ab.dot(relative),yp=ac.dot(relative),det=xx*yy-xy*xy
    const x=clamp((xp*yy-yp*xy)/det,0,1),y=clamp((yp*xx-xp*xy)/det,0,1-x)
    q0.copy(a).addScaledVector(ab,x).addScaledVector(ac,y)
  }
  // Leave the rest of the 1e-12 axis tie tolerance for arithmetic
  // on these bounded coordinates and normalized directions.
  return q0.distanceTo(p)<=d+1e-13
}
function fraction(a:V,b:V){
  span.subVectors(b,a)
  return clamp(relative.dot(span)/span.lengthSq(),0,1)
}
export function separation(a:Geometry,b:Geometry,cutoff=Infinity){
  let gap=-Infinity
  const n=new V(1,0,0)
  function test(normal:V){
    const d=normal.lengthSq()
    if(d<1e-22)return
    axis.copy(normal).multiplyScalar(1/Math.sqrt(d))
    let low=a.vertices[0].dot(axis),high=low,min=b.vertices[0].dot(axis),max=min
    for(let i=1;i<a.vertices.length;i++){
      const k=a.vertices[i].dot(axis)
      low=Math.min(k,low);high=Math.max(k,high)
    }
    for(let i=1;i<b.vertices.length;i++){
      const k=b.vertices[i].dot(axis)
      min=Math.min(k,min);max=Math.max(k,max)
    }
    const ar=pad(a,axis),br=pad(b,axis)
    const forward=min-br-(high+ar),backward=low-ar-(max+br)
    if(Math.max(forward,backward)>gap+1e-12){
      gap=Math.max(forward,backward)
      n.copy(axis)
      if(backward>forward)n.negate()
    }
  }
  // Any separating plane gives a conservative lower bound for advancement.
  // Within the episode margin still evaluate every axis for the manifold.
  for(const fn of a.faces){test(fn);if(gap>cutoff)return {gap,n}}
  for(const fn of b.faces){test(fn);if(gap>cutoff)return {gap,n}}
  if(a.vertices.length<=2&&(b.vertices.length===3||directions(b))&&throughFace(a,b,n,1,gap)||
    b.vertices.length<=2&&directions(a)&&throughFace(b,a,n,-1,gap))return {gap,n}
  // A box has twelve edges but only three directions. Keep the full
  // topology for closest-feature and manifold tests below.
  const left=directions(a),count=left?.length??a.edges.length
  if(count){
    const right=directions(b)
    const size=right?.length??b.edges.length
    for(let i=0;i<count;i++){
      const from=left?left[i]:edge(a,i,leftEdge)
      for(let j=0;j<size;j++){
        test(perpendicular.crossVectors(from,right?right[j]:edge(b,j,rightEdge)))
        if(gap>cutoff)return {gap,n}
      }
    }
  }
  // For swept spheres and capsules the closest feature may be a vertex
  // or an interior point on an edge, not just a face of the core hull.
  if(a.radius||b.radius||!a.faces.length||!b.faces.length){
    for(const p of a.vertices)for(const q of b.vertices){
      test(direction.subVectors(q,p));if(gap>cutoff)return {gap,n}
    }
    for(let side=0;side<2;side++){
      const l=side?b:a,r=side?a:b
      for(const p of l.vertices)for(const pair of r.edges){
        const start=r.vertices[pair[0]]
        line.subVectors(r.vertices[pair[1]],start)
        direction.subVectors(p,start)
        direction.addScaledVector(line,-clamp(direction.dot(line)/(line.lengthSq()||1),0,1))
        test(direction)
        if(gap>cutoff)return {gap,n}
        if(r.flat){
          const radial=perpendicular.copy(direction).setY(0)
          test(radial)
          test(direction.addScaledVector(radial.normalize(),-r.radius))
        }
      }
    }
  }
  if(gap===-Infinity)test(axes[0])
  return {gap,n}
}

const origin=new V(),displacement=new V()
// Keep trial sweeps separate from the solved geometry referenced by
// constraints. A solver witness belongs to exactly one pair of lobes.
export function at({a,b,x,y,witness,fixed}:Sweep,t=0,correction=false):Gap{
  const offset=a.overlap&&a.rig===b.rig?a.overlap.get(b)??0:0
  if(!t&&witness?.result&&(!witness.partial||correction)&&witness.offset===offset&&a.p.equals(witness.pa)&&b.p.equals(witness.pb)&&
    a.q.equals(witness.qa)&&b.q.equals(witness.qb))return witness.result
  const left=t?a.predicted(t):a,right=t&&!fixed?b.predicted(t):b
  const prior=t?witness?.prediction:witness?.result
  const l=!t&&prior&&a.q.equals(witness!.qa)?prior.l:world(x,origin,left.q,prior?.l)
  const r=world(y,displacement.subVectors(right.p,left.p),right.q,prior?.r)
  // The four positional corrections only move overlaps deeper than a
  // millimetre. A single separating plane can rule that out, but can't
  // supply the winning normal to the next velocity solve or support test.
  const cutoff=correction?-.001-offset:witness ? .0021 : Infinity
  const s=separation(l,r,cutoff)
  const result={gap:s.gap+offset,n:s.n,l,r}
  if(t&&witness)witness.prediction=result
  else if(witness){
    witness.pa.copy(a.p);witness.pb.copy(b.p);witness.qa.copy(a.q);witness.qb.copy(b.q)
    witness.offset=offset;witness.result=result;witness.partial=correction&&s.gap>cutoff
  }
  return result
}
// Rays and tyres see the target's solved pose. They need no contact
// episode keys and can use the final separation calculation for the hit.
export function probe(a:Body,b:Body,x:Lobe,y:Lobe):Sweep{return {a,b,x,y,fixed:true}}
export function sweepTime(p:Sweep,end:number,reverse=false,start?:ReturnType<typeof at>){
  const {a,b,x,y,fixed}=p
  const spin=a.angularSpeed(end)*(x.reach-x.radius)+(fixed?0:b.angularSpeed(end)*(y.reach-y.radius))
  const acceleration=fixed?a.acceleration:delta(a.acceleration,b.acceleration)
  const relative=fixed?a.v:delta(a.v,b.v)
  let t=reverse?end:0
  // The current separating plane cannot close any faster than translation
  // along its normal plus the maximum arc length of the two rotating cores.
  for(let i=0;i<80;i++){
    const result=!t&&start?start:at(p,t),{gap,n}=result
    if(gap<=tolerance){
      if(fixed)p.hit=result
      return t
    }
    const left=reverse?t:end-t
    const speed=(reverse?-1:1)*(relative.dot(n)+acceleration.dot(n)*t)+spin
    const bound=speed+Math.max(0,acceleration.dot(n))*left*.5
    if(bound<=0||gap>bound*left+tolerance)return
    const h=Math.min(left,gap/bound)
    if(!h)return
    t+=reverse?-h:h
  }
  // Grazing or very fast spinning pair. Stop short instead of skipping it.
  return t
}
// If a single vertex faces a segment or polygon, only that vertex
// contributes to the manifold. The second-lowest projection tells us
// whether the other side is also a lone point and needs a separate test.
function multiple(g:Geometry,n:V){
  let low=Infinity,second=Infinity
  for(const v of g.vertices){
    const d=v.dot(n)
    if(d<low){second=low;low=d}
    else if(d<second)second=d
  }
  return second-low<.001
}
function extreme(g:Geometry,n:V){
  let depth=-Infinity
  for(const p of g.vertices)depth=Math.max(depth,p.dot(n))
  const margin=(g.flat?n.clone().setY(0).normalize():n.clone()).multiplyScalar(g.radius)
  const points:Point[]=[]
  for(let i=0;i<g.vertices.length;i++){
    const v=g.vertices[i]
    if(depth-v.dot(n)<.001)points.push({v:v.clone().add(margin),i})
  }
  return points
}
type Point={v:V,i:number}
const sideA=new V(),sideB=new V(),sideC=new V()
const orient=(a:V,b:V,c:V,n:V)=>sideC.crossVectors(sideA.subVectors(b,a),sideB.subVectors(c,a)).dot(n)
const uAxis=new V(),vAxis=new V()
function order(a:Point,b:Point){
  return a.v.dot(uAxis)-b.v.dot(uAxis)||a.v.dot(vAxis)-b.v.dot(vAxis)
}
function outline(points:Point[],n:V){
  if(points.length<=2)return points
  uAxis.crossVectors(n,Math.abs(n.x)<.8?axes[0]:axes[1]).normalize()
  vAxis.crossVectors(n,uAxis)
  if(points.length<=4){
    for(let i=1;i<points.length;i++){
      const a=points[i]
      let j=i
      while(j>0&&order(a,points[j-1])<0){points[j]=points[j-1];j--}
      points[j]=a
    }
  }else points.sort(order)
  if(points.length===3){
    const [a,b,c]=points
    const ascending=orient(a.v,b.v,c.v,n)>1e-12,descending=orient(c.v,b.v,a.v,n)>1e-12
    if(ascending)return descending?[a,b,c,b]:points
    return descending?[a,c,b]:[a,c]
  }
  const chain=(ps:Point[])=>{
    const out:Point[]=[]
    for(const p of ps){
      while(out.length>1){
        const a=out[out.length-2].v,b=out[out.length-1].v
        if(orient(a,b,p.v,n)>1e-12)break
        out.pop()
      }
      out.push(p)
    }
    return out.slice(0,-1)
  }
  return chain(points).concat(chain(points.reverse()))
}
function inside(p:V,polygon:Point[],n:V){
  if(polygon.length<3)return false
  for(let i=0;i<polygon.length;i++)if(orient(polygon[i].v,polygon[(i+1)%polygon.length].v,p,n)<-1e-9)return false
  return true
}
export function manifold(p:Sweep,s:ReturnType<typeof at>){
  if(s.points)return s.points
  const points=contacts(p,s)
  if(p.witness?.result===s)s.points=points
  return points
}
function contacts(p:Sweep,s:Gap){
  const {l,r,n,gap}=s
  const a=outline(extreme(l,n),n)
  const depth=a[0].v.dot(n)+gap*.5
  if(a.length===1&&multiple(r,n)){
    const {v,i}=a[0]
    return [{point:v.addScaledVector(n,depth-v.dot(n)).add(p.a.p),id:'a'+i}]
  }
  const b=outline(extreme(r,n.clone().negate()),n)
  const candidates:{point:V,id:string}[]=[]
  function add(v:V,id:string){
    const point=v.clone().addScaledVector(n,depth-v.dot(n)).add(p.a.p)
    if(!candidates.some(c=>c.point.distanceToSquared(point)<1e-8))candidates.push({point,id})
  }
  for(const {v,i} of a)if(a.length===1||inside(v,b,n))add(v,'a'+i)
  for(const {v,i} of b)if(b.length===1||inside(v,a,n))add(v,'b'+i)
  if(a.length>1&&b.length>1)for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){
    const av=a[i],bv=b[j]
    const u=sideA.subVectors(a[(i+1)%a.length].v,av.v),v=sideB.subVectors(b[(j+1)%b.length].v,bv.v)
    const det=perpendicular.crossVectors(u,v).dot(n)
    if(Math.abs(det)<1e-12)continue
    const w=sideC.subVectors(bv.v,av.v),t=perpendicular.crossVectors(w,v).dot(n)/det,k=perpendicular.crossVectors(w,u).dot(n)/det
    if(t>=0&&t<=1&&k>=0&&k<=1)add(av.v.clone().addScaledVector(u,t),'e'+av.i+'/'+bv.i)
  }
  if(!candidates.length){
    let best=Infinity,point=new V()
    for(const l of a)for(const r of b)if(l.v.distanceToSquared(r.v)<best){
      best=l.v.distanceToSquared(r.v);point=l.v.clone().lerp(r.v,.5)
    }
    add(point,'mid')
  }
  candidates.sort((a,b)=>compare(a.id,b.id))
  if(candidates.length<=4)return candidates
  const chosen=[candidates.shift()!]
  while(chosen.length<4){
    let best=-1,index=0
    for(const [i,{point}] of candidates.entries()){
      const u=delta(point,chosen[0].point)
      let score=u.lengthSq()
      if(chosen.length>1){
        score=0
        for(let j=0;j<chosen.length;j++){
          const v=chosen[j].point,w=chosen[(j+1)%chosen.length].point
          score+=Math.abs(cross(delta(v,point),delta(w,point)).dot(n))
        }
      }
      if(score>best){best=score;index=i}
    }
    chosen.push(...candidates.splice(index,1))
  }
  return chosen
}
