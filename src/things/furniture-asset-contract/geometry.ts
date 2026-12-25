import {Matrix4,Quaternion,Vector3 as V} from 'three'
import {ConvexHull} from 'three/addons/math/ConvexHull.js'
import type {readAsset} from '../asset-pipeline/index.ts'

export type Asset=ReturnType<typeof readAsset>
export type Shape=Asset['parts'][number]['shapes'][number]
export type Vec=Shape['center']
export type Pose=Pick<Shape,'center'|'rotation'>
export function matrix(p:Pose){
  if(p.center.length!==3||p.rotation.length!==4||![...p.center,...p.rotation].every(Number.isFinite)||
    Math.abs(Math.hypot(...p.rotation)-1)>1e-6||'scale' in p)throw Error('invalid rigid pose')
  return new Matrix4().compose(new V(...p.center),new Quaternion(...p.rotation).normalize(),new V(1,1,1))
}

// A ball or capsule is exactly its point or segment plus a ball. Keep that
// radius separate in both the projected outline and every separating test.
export function solid(shape:Shape,parent=new Matrix4()){
  const m=parent.clone().multiply(matrix(shape))
  const vertices=shape.type==='box'?Array.from({length:8},(_,i)=>new V(...shape.size.map((n,j)=>n*(i&1<<j?.5:-.5)))):
    shape.type==='hull'?shape.vertices.map(v=>new V(...v)):
    shape.type==='capsule'?[new V(...shape.a),new V(...shape.b)]:[new V()]
  vertices.forEach(v=>v.applyMatrix4(m))
  const radius='radius' in shape?shape.radius:0
  const edges:[V,V][]=[],normals:V[]=[]
  if(vertices.length===2)edges.push([vertices[0],vertices[1]])
  if(vertices.length>2)for(const f of new ConvexHull().setFromPoints(vertices).faces){
    normals.push(f.normal)
    let e=f.edge
    do{edges.push([e.tail().point,e.head().point]);e=e.next}while(e!==f.edge)
  }
  function range(axis:V){
    const projections=vertices.map(v=>v.dot(axis))
    return [Math.min(...projections)-radius,Math.max(...projections)+radius]
  }
  return {vertices,edges,normals,radius,range}
}
type Body=ReturnType<typeof solid>
export const axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
export function outline(b:Body){
  const points=b.vertices.slice().sort((a,b)=>a.x-b.x||a.z-b.z).filter((p,i,a)=>!i||p.x!==a[i-1].x||p.z!==a[i-1].z)
  function chain(list:V[]){
    const stack:V[]=[]
    for(const p of list){
      while(stack.length>=2){
        const [a,c]=stack.slice(-2)
        if((c.x-a.x)*(p.z-a.z)>(c.z-a.z)*(p.x-a.x))break
        stack.pop()
      }
      stack.push(p)
    }
    return stack.slice(0,-1)
  }
  const hull=points.length<3?points:[...chain(points),...chain(points.slice().reverse())]
  return {xz:hull.map(p=>[p.x,p.z]),radius:b.radius,y:b.range(axes[1])}
}
const diff=(a:V,b:V)=>a.clone().sub(b)
export function overlaps(a:Body,b:Body){
  function separates(v:V){
    if(v.lengthSq()<1e-26)return false
    const n=v.clone().normalize(),[l,h]=a.range(n),[r,s]=b.range(n)
    return h<=r+1e-10||s<=l+1e-10
  }
  if(axes.some(separates)||a.normals.some(separates)||b.normals.some(separates))return false
  for(const [p,q] of a.edges)for(const [r,s] of b.edges)
    if(separates(diff(p,q).cross(diff(r,s))))return false
  // Rounded features also separate along closest point/point and point/edge
  // directions. Edge/edge and point/face directions were handled above.
  if(a.radius||b.radius)for(const [x,y] of [[a,b],[b,a]]){
    for(const p of x.vertices){
      for(const q of y.vertices)if(separates(diff(p,q)))return false
      for(const [q,r] of y.edges){
        const d=diff(r,q).normalize(),v=diff(p,q)
        if(separates(v.addScaledVector(d,-d.dot(v))))return false
      }
    }
  }
  return true
}
