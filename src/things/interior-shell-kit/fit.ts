import {Vector3 as V,Mesh} from 'three'
import {convex,area,type Bill,type Polygon,type Point} from './plan.ts'
export type Hull=V[][]
export function extrude(a:V[],b:V[]):Hull{
 const faces=[a,b,...a.map((u,i)=>[u,a[(i+1)%a.length],b[(i+1)%b.length],b[i]])]
 const centre=a.concat(b).reduce((s,v)=>s.add(v),new V()).divideScalar(2*a.length)
 for(const f of faces){
  if(f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).dot(f[0].clone().sub(centre))<0)f.reverse()
 }
 return faces
}
// Keep the negative half-space and cap the exposed section in its own plane.
function clip(h:Hull,n:V,d:number){
 const cap:V[]=[],out:Hull=[]
 for(const f of h){
  const face:V[]=[]
  for(let i=0;i<f.length;i++){
   const a=f[i],b=f[(i+1)%f.length],s=n.dot(a)-d,t=n.dot(b)-d
   if(s<=1e-7)face.push(a)
   if(s*t<0&&Math.min(Math.abs(s),Math.abs(t))>1e-7)face.push(a.clone().lerp(b,s/(s-t)))
  }
  for(const p of face)if(Math.abs(n.dot(p)-d)<1e-6&&!cap.some(q=>q.distanceTo(p)<1e-6))cap.push(p)
  if(face.length>=3)out.push(face)
 }
 if(cap.length>=3&&!out.some(f=>f.every(p=>cap.includes(p)))){
  const c=cap.reduce((s,p)=>s.add(p),new V()).divideScalar(cap.length)
  const u=cap[0].clone().sub(c).normalize(),v=n.clone().cross(u).normalize()
  const angle=(p:V)=>Math.atan2(v.dot(p.clone().sub(c)),u.dot(p.clone().sub(c)))
  out.push(cap.sort((a,b)=>angle(a)-angle(b)))
 }
 return out.length>=4?out:[]
}
function remove(h:Hull,cut:Polygon){
 const initial=h,result:Hull[]=[]
 for(let i=0;i<cut.length;i++){
  const [x,y]=cut[i],[u,v]=cut[(i+1)%cut.length],n=new V(v-y,x-u,0).normalize(),d=x*n.x+y*n.y
  const outer=clip(h,n.clone().negate(),-d)
  if(outer.length)result.push(outer)
  h=clip(h,n,d)
  if(!h.length)return [initial]
 }
 return result
}
export function volume(h:Hull){
 let result=0
 for(const face of h)for(let i=2;i<face.length;i++)result+=face[0].dot(face[i-1].clone().cross(face[i]))/6
 return Math.abs(result)
}
export type Part={id:string,finish:string,hull:Hull,mass:number,rest?:Hull,link?:string,stock?:string,grip?:Point}
export function fit(b:Bill,parts:Map<string,import('three').Object3D>,continuous?:ReadonlySet<string>){
 const sections=new Map<string,Polygon>()
 for(const [name,m] of parts){
  if(!(m instanceof Mesh)||m.userData.ends!=='0,1000')throw Error('Missing rings '+name)
  const points=m.geometry.attributes.position,ring:Polygon=JSON.parse(m.userData.ring)
  // Match each ordered section coordinate to both exported end rings.
  const offset=points.array.length?Math.min(...Array.from({length:points.count},(_,i)=>points.getY(i))):NaN
  for(const [u,v] of ring)for(const x of [0,1]){
   let found=false
   for(let i=0;i<points.count;i++)if(Math.hypot(points.getX(i)-x,points.getY(i)-offset-u/1000,points.getZ(i)-v/1000)<1e-6){found=true;break}
   if(!found)throw Error('Invalid section '+name)
  }
  sections.set(name,area(ring)<0?ring.reverse():ring)
 }
 const stock=sections.get('stock')!,ends=[...new Set(stock.map(v=>v[1]))].sort((a,b)=>a-b)
 const result:Part[]=b.solids.map(({id,finish,polygon,lo,hi,horizontal,mass})=>{
  const face=(z:number)=>polygon.map(([x,y])=>horizontal?new V(x,z,y):new V(x,y,z))
  const [a,c]=ends.map(t=>face(lo+t*(hi-lo)/100))
  return {id,finish,hull:extrude(a,c),mass}
 })
 const half=b.p.length*500,H=b.p.height*1000
 for(const r of b.trim){
  const map=(at:number,m:number)=>([u,v]:Point)=>new V(
   r.start[0]+r.along[0]*(at+m*u)+r.across[0]*u,
   r.start[1]+r.along[1]*(at+m*u)+r.across[1]*u,
   r.side===1?v:-b.depth-v)
  for(const q of convex(sections.get(r.kind)!)){
   let h=extrude(q.map(map(0,r.ma)),q.map(map(r.length,r.mb)))
   h=clip(clip(clip(h,new V(1,0,0),half),new V(-1,0,0),half),new V(0,1,0),H)
   // Each adjacent owner supplies the same included room angle in radians.
   const angles=r.side===1?b.p.corners?.front:b.p.corners?.back
   if(angles){
    for(const end of [-1,1]){
     const slope=1/Math.tan(angles[end===-1?0:1]/2)
     h=clip(h,new V(end,0,r.side*slope),half+(r.side===1?0:b.depth*slope))
    }
   }
   if(!h.length)continue
   const exclusions=r.kind==='casing'?b.cuts.slice(b.openings.length):b.cuts
   for(const cut of exclusions.reduce((hs,c)=>hs.flatMap(o=>remove(o,c)),[h])){
    if(continuous?.has(r.id)){
     result.push({id:r.id+'@run',finish:'trim'+b.p.era,hull:cut,mass:volume(cut)*6e-7})
     continue
    }
    const points=cut.flat()
    const cells=(axis:'x'|'y',offset:number)=>{
     const values=points.map(p=>(p[axis]+offset)/406.4)
     const first=Math.floor(Math.min(...values)+1e-8),end=Math.ceil(Math.max(...values)-1e-8)
     return Array.from({length:end-first},(_,i)=>first+i)
    }
    for(const i of cells('x',half))for(const j of cells('y',0)){
     const x=i*406.4-half,y=j*406.4
     const segment=clip(clip(cut,new V(1,0,0),x+406.4),new V(-1,0,0),-x)
     const hull=clip(clip(segment,new V(0,1,0),y+406.4),new V(0,-1,0),-y)
     const size=volume(hull)
     if(size>1e-6)result.push({id:r.id+'@'+i+'/'+j,finish:'trim'+b.p.era,hull,mass:size*6e-7})
    }
   }
  }
 }
 return result
}
