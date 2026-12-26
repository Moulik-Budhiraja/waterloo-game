import {Vector3 as V,Quaternion as Q} from 'three'
import {axes,clamp,cross,delta,type Geometry,type Lobe} from './shapes.ts'
import {Body,compare,keyOrder} from './body.ts'

type Gap={gap:number,n:V,l:Geometry,r:Geometry,points?:{point:V,id:string}[]}
type Witness={pa:V,pb:V,qa:Q,qb:Q,ca:V,cb:V,offset:number,result?:Gap,prediction?:Gap,partial?:boolean,keys?:Map<string,string>,
  tag?:{materials:[string,string],parts:[string,string][]}}
type Sweep={a:Body,b:Body,x:Lobe,y:Lobe,witness?:Witness,fixed?:boolean,hit?:Gap}
export type Pair=Sweep&{key:string,parent:string}
export function pair(a:Body,b:Body,x:Lobe,y:Lobe):Pair{
  const parent=JSON.stringify([a.key,b.key])
  return {a,b,x,y,parent,key:JSON.stringify([parent,x.id,y.id])}
}
export const pairOrder=(l:Pair,r:Pair)=>keyOrder(l.a,r.a)||keyOrder(l.b,r.b)||compare(l.x.id,r.x.id)||compare(l.y.id,r.y.id)
export const sensor=({a,b}:Pair)=>a.mode==='sensor'||b.mode==='sensor'
export const tolerance=1e-6
// Load the quaternion once per batch. Keep Vector3.applyQuaternion's
// operation order so a nearly tied edge still wins the same contact.
function rotate(points:V[],out:V[],q:Q,p?:V){
  const {x,y,z,w}=q
  for(let i=0;i<points.length;i++){
    const a=points[i],b=out[i]
    const tx=2*(y*a.z-z*a.y),ty=2*(z*a.x-x*a.z),tz=2*(x*a.y-y*a.x)
    const rx=a.x+w*tx+y*tz-z*ty,ry=a.y+w*ty+z*tx-x*tz,rz=a.z+w*tz+x*ty-y*tx
    if(p){b.x=rx+p.x;b.y=ry+p.y;b.z=rz+p.z}
    else{b.x=rx;b.y=ry;b.z=rz}
  }
}
export function world(shape:Geometry,p:V,q:Q,out?:Geometry):Geometry{
  if(!out){
    const vertices:V[]=[],faces:V[]=[]
    for(let i=0;i<shape.vertices.length;i++)vertices.push(shape.vertices[i].clone().applyQuaternion(q).add(p))
    for(let i=0;i<shape.faces.length;i++)faces.push(shape.faces[i].clone().applyQuaternion(q))
    return {edges:shape.edges,radius:shape.radius,flat:shape.flat,vertices,faces}
  }
  rotate(shape.vertices,out.vertices,q,p)
  rotate(shape.faces,out.faces,q)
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
function project(a:Geometry,b:Geometry,n:V,gap:number,normal:V){
  const d=normal.lengthSq()
  if(d<1e-22)return gap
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
  return gap
}
// Bound an overlap along any axis by two points of the box. Choose its
// highest corner along n, then a point just across the triangle on the
// same diagonal. For depth d, both projections must have a disc of radius
// d inside the triangle, and every triangle vertex must lie at least d
// between them. The two points then bound a test at angle t by
// -d (|cos t| + |sin t|), so no edge can improve the current gap.
// A positive gap needs just one corner above the triangle interior.
const across=new V(),rim=new V(),inward=new V(),distance=new V()
function crossesTriangle(box:Geometry,triangle:Geometry,n:V,gap:number){
  if(box.radius||triangle.radius||gap<-.02||gap>.1)return false
  const a=box.vertices,b=triangle.vertices
  let index=0,peak=a[0].dot(n)
  for(let i=1;i<8;i++){
    const h=a[i].dot(n)
    if(h>peak){peak=h;index=i}
  }
  const p=a[index],far=a[7-index],width=peak-far.dot(n)
  // Limit the projection error to a fraction of the 1e-12 axis tie.
  if(width<.0001||p.lengthSq()>36||far.lengthSq()>36)return false
  const fraction=Math.max(0,1e-8-2*gap)/width
  if(fraction>1)return false
  const q=across.lerpVectors(p,far,fraction),low=q.dot(n)
  let sign=1
  for(let i=0;i<3;i++){
    const v=b[i],h=v.dot(n)
    if(h-peak>gap+1e-13||low-h>gap+1e-13||v.lengthSq()>36)return false
    rim.subVectors(b[(i+1)%3],v)
    inward.crossVectors(n,rim)
    const first=inward.dot(distance.subVectors(p,v))
    if(!i&&first<0)sign=-1
    const limit=(Math.max(0,-gap)+1e-6)*rim.length()+1e-12
    if(first*sign<limit||inward.dot(distance.subVectors(q,v))*sign<limit)return false
  }
  return true
}
export function separation(a:Geometry,b:Geometry,cutoff=Infinity){
  const n=new V()
  return {gap:distanceAlongAxes(a,b,n,cutoff),n}
}
function distanceAlongAxes(a:Geometry,b:Geometry,n:V,cutoff:number){
  let gap=-Infinity
  n.set(1,0,0)
  // Any separating plane gives a conservative lower bound for advancement.
  // Within the episode margin still evaluate every axis for the manifold.
  for(let i=0;i<a.faces.length;i++){gap=project(a,b,n,gap,a.faces[i]);if(gap>cutoff)return gap}
  for(let i=0;i<b.faces.length;i++){gap=project(a,b,n,gap,b.faces[i]);if(gap>cutoff)return gap}
  if(a.vertices.length<=2&&(b.vertices.length===3||directions(b))&&throughFace(a,b,n,1,gap)||
    b.vertices.length<=2&&directions(a)&&throughFace(b,a,n,-1,gap))return gap
  if(a.vertices.length===8&&b.vertices.length===3&&crossesTriangle(a,b,n,gap))return gap
  // A box has twelve edges but only three directions. Keep the full
  // topology for closest-feature and manifold tests below.
  const left=directions(a),count=left?.length??a.edges.length
  if(count){
    const right=directions(b)
    const size=right?.length??b.edges.length
    for(let i=0;i<count;i++){
      const from=left?left[i]:edge(a,i,leftEdge)
      for(let j=0;j<size;j++){
        gap=project(a,b,n,gap,perpendicular.crossVectors(from,right?right[j]:edge(b,j,rightEdge)))
        if(gap>cutoff)return gap
      }
    }
  }
  // For swept spheres and capsules the closest feature may be a vertex
  // or an interior point on an edge, not just a face of the core hull.
  if(a.radius||b.radius||!a.faces.length||!b.faces.length){
    for(let i=0;i<a.vertices.length;i++)for(let j=0;j<b.vertices.length;j++){
      gap=project(a,b,n,gap,direction.subVectors(b.vertices[j],a.vertices[i]));if(gap>cutoff)return gap
    }
    for(let side=0;side<2;side++){
      const l=side?b:a,r=side?a:b
      for(let i=0;i<l.vertices.length;i++)for(let j=0;j<r.edges.length;j++){
        const p=l.vertices[i],pair=r.edges[j],start=r.vertices[pair[0]]
        line.subVectors(r.vertices[pair[1]],start)
        direction.subVectors(p,start)
        direction.addScaledVector(line,-clamp(direction.dot(line)/(line.lengthSq()||1),0,1))
        gap=project(a,b,n,gap,direction)
        if(gap>cutoff)return gap
        if(r.flat){
          const radial=perpendicular.copy(direction).setY(0)
          gap=project(a,b,n,gap,radial)
          gap=project(a,b,n,gap,direction.addScaledVector(radial.normalize(),-r.radius))
        }
      }
    }
  }
  if(gap===-Infinity)gap=project(a,b,n,gap,axes[0])
  return gap
}

const trialA={p:new V(),q:new Q()},trialB={p:new V(),q:new Q()}
const origin=new V(),displacement=new V()
// Keep trial sweeps separate from the solved geometry referenced by
// constraints. A solver witness belongs to exactly one pair of lobes.
export function at({a,b,x,y,witness,fixed}:Sweep,t=0,correction=false):Gap{
  const offset=a.overlap&&a.rig===b.rig?a.overlap.get(b)??0:0
  if(!t&&witness?.result&&(!witness.partial||correction)&&witness.offset===offset&&a.p.equals(witness.pa)&&b.p.equals(witness.pb)&&
    a.q.equals(witness.qa)&&b.q.equals(witness.qb))return witness.result
  const left=t?a.predicted(t,trialA):a,right=t&&!fixed?b.predicted(t,trialB):b
  const prior=t?witness?.prediction:witness?.result
  const l=!t&&prior&&a.q.equals(witness!.qa)?prior.l:world(x,origin,left.q,prior?.l)
  const r=world(y,displacement.subVectors(right.p,left.p),right.q,prior?.r)
  // The four positional corrections only move overlaps deeper than a
  // millimetre. A single separating plane can rule that out, but can't
  // supply the winning normal to the next velocity solve or support test.
  const cutoff=correction?-.001-offset:witness ? .0021 : Infinity
  // Only solver pairs have scratch witnesses. Once a manifold has
  // published its normal to a contact row, leave that normal alone for
  // the next warm start. A rejected plane can be reused immediately.
  const result=prior&&!prior.points?prior:{gap:0,n:new V(),l,r}
  const gap=distanceAlongAxes(l,r,result.n,cutoff)
  result.gap=gap+offset
  if(t&&witness)witness.prediction=result
  else if(witness){
    witness.pa.copy(a.p);witness.pb.copy(b.p);witness.qa.copy(a.q);witness.qb.copy(b.q)
    witness.offset=offset;witness.result=result;witness.partial=correction&&gap>cutoff
  }
  return result
}
// Rays and tyres see the target's solved pose. They need no contact
// episode keys and can use the final separation calculation for the hit.
export function probe(a:Body,b:Body,x:Lobe,y:Lobe):Sweep{return {a,b,x,y,fixed:true}}
export function sweepTime(p:Sweep,end:number,reverse=false,start?:ReturnType<typeof at>){
  const {a,b,x,y,fixed}=p
  const spin=a.angularSpeed(end)*(x.reach-x.radius)+(fixed?0:b.angularSpeed(end)*(y.reach-y.radius))
  let {x:ax,y:ay,z:az}=a.acceleration,{x:vx,y:vy,z:vz}=a.v
  if(!fixed){
    ax-=b.acceleration.x;ay-=b.acceleration.y;az-=b.acceleration.z
    vx-=b.v.x;vy-=b.v.y;vz-=b.v.z
  }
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
    const along=ax*n.x+ay*n.y+az*n.z
    const speed=(reverse?-1:1)*(vx*n.x+vy*n.y+vz*n.z+along*t)+spin
    const bound=speed+Math.max(0,along)*left*.5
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
  for(let i=0;i<g.vertices.length;i++){
    const d=g.vertices[i].dot(n)
    if(d<low){second=low;low=d}
    else if(d<second)second=d
  }
  return second-low<.001
}
type Point={v:V,i:number}
// Reuse the corners while clipping a pair. Contacts keep their own point,
// since another manifold can be built before the solver reads this one.
const corners=()=>Array.from({length:8},()=>({v:new V(),i:0}))
const leftPoints=corners(),rightPoints=corners(),margin=new V(),opposite=new V()
function extreme(g:Geometry,n:V,scratch:Point[]){
  let depth=-Infinity
  for(let i=0;i<g.vertices.length;i++)depth=Math.max(depth,g.vertices[i].dot(n))
  margin.copy(n)
  if(g.flat)margin.setY(0).normalize()
  margin.multiplyScalar(g.radius)
  const points:Point[]=[]
  for(let i=0;i<g.vertices.length;i++){
    const v=g.vertices[i]
    if(depth-v.dot(n)<.001){
      const p=scratch[points.length]??{v:new V(),i}
      p.v.copy(v).add(margin);p.i=i
      points.push(p)
    }
  }
  return points
}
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
  const a=outline(extreme(l,n,leftPoints),n)
  const depth=a[0].v.dot(n)+gap*.5
  if(a.length===1&&multiple(r,n)){
    const {v,i}=a[0]
    return [{point:v.clone().addScaledVector(n,depth-v.dot(n)).add(p.a.p),id:'a'+i}]
  }
  const b=outline(extreme(r,opposite.copy(n).negate(),rightPoints),n)
  const candidates:{point:V,id:string}[]=[]
  function add(v:V,id:string){
    const point=v.clone().addScaledVector(n,depth-v.dot(n)).add(p.a.p)
    for(let i=0;i<candidates.length;i++)if(candidates[i].point.distanceToSquared(point)<1e-8)return
    candidates.push({point,id})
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
  if(candidates.length<=4){
    for(let i=1;i<candidates.length;i++){
      const hit=candidates[i]
      let j=i
      while(j>0&&hit.id<candidates[j-1].id){candidates[j]=candidates[j-1];j--}
      candidates[j]=hit
    }
    return candidates
  }
  candidates.sort((a,b)=>compare(a.id,b.id))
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
