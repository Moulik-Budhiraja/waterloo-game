import {Vector3,type BufferGeometry} from 'three'
type Pair=[number,number]
type Point=[number,number,number]
export type RestFrame={origin:Point,u:Point,v:Point}
const unit=(a:Vector3)=>a.lengthSq()>1e-16
export function plane(origin:Point,u:Point,v:Point){
 const a=new Vector3(...u).normalize(),b=new Vector3(...v)
 b.addScaledVector(a,-a.dot(b)).normalize()
 if(!unit(a)||!unit(b))throw Error('Collapsed material frame')
 return {origin,u:a.toArray(),v:b.toArray()}
}
// Derive metres per UV interval from the first non-degenerate rest triangle.
// A missing UV chart uses its longest edge and the face normal.
export function chart(g:BufferGeometry,scale:Vector3,set=0){
 const positions=g.getAttribute('position'),uv=g.getAttribute(set?'uv'+set:'uv')
 const index=g.index
 for(let i=0;i+2<(index?.count??positions.count);i+=3){
  const ids=[0,1,2].map(k=>index?index.getX(i+k):i+k)
  const [p,q,r]=ids.map(k=>new Vector3().fromBufferAttribute(positions,k).multiply(scale))
  const a=q.clone().sub(p),b=r.clone().sub(p),normal=a.clone().cross(b)
  if(!unit(normal))continue
  if(uv){
   const [s,t,w]=ids
   const x=uv.getX(t)-uv.getX(s),y=uv.getY(t)-uv.getY(s),z=uv.getX(w)-uv.getX(s),h=uv.getY(w)-uv.getY(s)
   const det=x*h-y*z
   if(Math.abs(det)>1e-10){
    const u=a.clone().multiplyScalar(h).addScaledVector(b,-y).divideScalar(det)
    const v=b.clone().multiplyScalar(x).addScaledVector(a,-z).divideScalar(det)
    return {...plane(p.toArray(),u.toArray(),v.toArray()),uvScale:[u.length(),v.length()] as Pair,projected:false}
   }
  }
  const edge=[a,b,q.sub(r)].sort((a,b)=>b.lengthSq()-a.lengthSq())[0]
  return {...plane(p.toArray(),edge.toArray(),normal.cross(edge).toArray()),projected:true}
 }
 return null
}
export function arc(points:Point[]){
 let length=0
 return points.map((p,i)=>{
  if(i)length+=new Vector3(...p).distanceTo(new Vector3(...points[i-1]))
  return length
 })
}
