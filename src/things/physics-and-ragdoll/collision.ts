import {Vector3 as V,Quaternion as Q} from 'three'
import {axes,clamp,cross,delta,type Geometry,type Lobe} from './shapes.ts'
import {Body,compare,keyOrder} from './body.ts'

type Gap={gap:number,n:V,l:Geometry,r:Geometry}
type Witness={pa:V,pb:V,qa:Q,qb:Q,offset:number,result?:Gap}
export type Pair={a:Body,b:Body,x:Lobe,y:Lobe,key:string,parent:string,witness?:Witness}
export function pair(a:Body,b:Body,x:Lobe,y:Lobe):Pair{
  const parent=JSON.stringify([a.key,b.key])
  return {a,b,x,y,parent,key:JSON.stringify([parent,x.id,y.id])}
}
export const pairOrder=(l:Pair,r:Pair)=>keyOrder(l.a,r.a)||keyOrder(l.b,r.b)||compare(l.x.id,r.x.id)||compare(l.y.id,r.y.id)
export const sensor=({a,b}:Pair)=>a.mode==='sensor'||b.mode==='sensor'
export const tolerance=1e-6
export function world(shape:Geometry,p:V,q:Q):Geometry{
  return {edges:shape.edges,radius:shape.radius,flat:shape.flat,vertices:shape.vertices.map(v=>v.clone().applyQuaternion(q).add(p)),
    faces:shape.faces.map(v=>v.clone().applyQuaternion(q))}
}
function edge(g:Geometry,[i,j]:[number,number]){return delta(g.vertices[j],g.vertices[i])}
function pad(g:Geometry,n:V){
  // A Bounds line is an extruded stadium. Its ends are round in plan,
  // but the base and top stop exactly at the registered elevations.
  return g.flat?g.radius*Math.hypot(n.x,n.z):g.radius
}
function towards(p:V,a:V,b:V){
  const u=delta(b,a)
  return delta(p,a).addScaledVector(u,-clamp(delta(p,a).dot(u)/(u.lengthSq()||1),0,1))
}
export function separation(a:Geometry,b:Geometry,cutoff=Infinity){
  let gap=-Infinity
  const n=new V(1,0,0),axis=new V(),perpendicular=new V()
  function test(normal:V){
    const d=normal.lengthSq()
    if(d<1e-22)return
    axis.copy(normal).multiplyScalar(1/Math.sqrt(d))
    let low=Infinity,high=-Infinity,min=Infinity,max=-Infinity
    for(const v of a.vertices){
      const k=v.dot(axis)
      low=Math.min(k,low);high=Math.max(k,high)
    }
    for(const v of b.vertices){
      const k=v.dot(axis)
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
  // A box has twelve edges but only three directions. Keep the full
  // topology for closest-feature and manifold tests below.
  const directions=(g:Geometry)=>g.faces.length===3&&g.vertices.length===8?g.faces:g.edges.map(i=>edge(g,i))
  const left=directions(a),right=directions(b)
  for(const i of left)for(const j of right){
    test(perpendicular.crossVectors(i,j))
    if(gap>cutoff)return {gap,n}
  }
  // For swept spheres and capsules the closest feature may be a vertex
  // or an interior point on an edge, not just a face of the core hull.
  if(a.radius||b.radius||!a.faces.length||!b.faces.length){
    for(const p of a.vertices)for(const q of b.vertices){
      test(delta(q,p));if(gap>cutoff)return {gap,n}
    }
    for(const [l,r] of [[a,b],[b,a]])for(const p of l.vertices)for(const [i,j] of r.edges){
      const direction=towards(p,r.vertices[i],r.vertices[j])
      test(direction)
      if(gap>cutoff)return {gap,n}
      if(r.flat){
        const radial=direction.clone().setY(0)
        test(radial)
        test(direction.addScaledVector(radial.normalize(),-r.radius))
      }
    }
  }
  if(gap===-Infinity)test(axes[0])
  return {gap,n}
}

// Translate both shapes to the first centre before taking projections.
export function at({a,b,x,y,witness}:Pair,t=0):Gap{
  const offset=a.overlap&&a.rig===b.rig?a.overlap.get(b)??0:0
  if(!t&&witness?.result&&witness.offset===offset&&a.p.equals(witness.pa)&&b.p.equals(witness.pb)&&
    a.q.equals(witness.qa)&&b.q.equals(witness.qb))return witness.result
  const left=t?a.predicted(t):a,right=t?b.predicted(t):b
  const l=world(x,new V(),left.q),r=world(y,delta(right.p,left.p),right.q)
  const s=separation(l,r,witness ? .0021 : Infinity)
  const result={gap:s.gap+offset,n:s.n,l,r}
  if(!t&&witness){
    witness.pa.copy(a.p);witness.pb.copy(b.p);witness.qa.copy(a.q);witness.qb.copy(b.q)
    witness.offset=offset;witness.result=result
  }
  return result
}
export function sweepTime(p:Pair,end:number,reverse=false,start?:ReturnType<typeof at>){
  const {a,b,x,y}=p
  const spin=(a.angularSpeed(end)*(x.reach-x.radius)+b.angularSpeed(end)*(y.reach-y.radius))
  const acceleration=delta(a.acceleration,b.acceleration)
  const relative=delta(a.v,b.v)
  let t=reverse?end:0
  // The current separating plane cannot close any faster than translation
  // along its normal plus the maximum arc length of the two rotating cores.
  for(let i=0;i<80;i++){
    const {gap,n}=!t&&start?start:at(p,t)
    if(gap<=tolerance)return t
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
function extreme(g:Geometry,n:V){
  const depth=Math.max(...g.vertices.map(p=>p.dot(n)))
  const margin=(g.flat?n.clone().setY(0).normalize():n.clone()).multiplyScalar(g.radius)
  return g.vertices.flatMap((v,i)=>depth-v.dot(n)<.001?[{v:v.clone().add(margin),i}]:[])
}
type Point={v:V,i:number}
function outline(points:Point[],n:V){
  if(points.length<=2)return points
  const u=cross(n,Math.abs(n.x)<.8?axes[0]:axes[1]).normalize(),v=cross(n,u)
  points.sort((a,b)=>a.v.dot(u)-b.v.dot(u)||a.v.dot(v)-b.v.dot(v))
  const chain=(ps:Point[])=>{
    const out:Point[]=[]
    for(const p of ps){
      while(out.length>1){
        const a=out[out.length-2].v,b=out[out.length-1].v
        if(cross(delta(b,a),delta(p.v,a)).dot(n)>1e-12)break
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
  return polygon.every(({v},i)=>cross(delta(polygon[(i+1)%polygon.length].v,v),delta(p,v)).dot(n)>=-1e-9)
}
export function manifold(p:Pair,s:ReturnType<typeof at>){
  const {l,r,n,gap}=s
  const a=outline(extreme(l,n),n),b=outline(extreme(r,n.clone().negate()),n)
  const depth=a[0].v.dot(n)+gap*.5
  const candidates:{point:V,id:string}[]=[]
  function add(v:V,id:string){
    const point=v.clone().addScaledVector(n,depth-v.dot(n)).add(p.a.p)
    if(!candidates.some(c=>c.point.distanceToSquared(point)<1e-8))candidates.push({point,id})
  }
  for(const {v,i} of a)if(a.length===1||inside(v,b,n))add(v,'a'+i)
  for(const {v,i} of b)if(b.length===1||inside(v,a,n))add(v,'b'+i)
  if(a.length>1&&b.length>1)for(const [i,av] of a.entries())for(const [j,bv] of b.entries()){
    const u=delta(a[(i+1)%a.length].v,av.v),v=delta(b[(j+1)%b.length].v,bv.v)
    const det=cross(u,v).dot(n)
    if(Math.abs(det)<1e-12)continue
    const w=delta(bv.v,av.v),t=cross(w,v).dot(n)/det,k=cross(w,u).dot(n)/det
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
