/// <reference lib="es2024.arraybuffer" />
import type {Columns,TriangleList} from './columns.ts'
import type {Faces} from './faces.ts'

// A taper can cross an adjoining mitre, even within one polyline. Subtract
// only the part inside all three edges AND below the other plane. Keeping
// the rest of each triangle preserves both limiting grades at a crossing.
type V=number[]
function split(poly:V[],distance:(p:V)=>number){
 const inside:V[]=[],outside:V[]=[]
 let a=poly.at(-1)!,u=distance(a)
 for(const b of poly){
  const v=distance(b)
  if(u*v<0){
   const t=u/(u-v),p=a.map((n,i)=>n+t*(b[i]-n))
   inside.push(p);outside.push(p)
  }
  if(v>=0)inside.push(b)
  if(v<=0)outside.push(b)
  a=b;u=v
 }
 return [inside,outside]
}
function subtract(subject:V[],mask:V[],tie:boolean){
 const [a,b,c]=mask,dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1]
 const det=dx*(c[2]-a[2])-dz*(c[0]-a[0])
 const sx=(dy*(c[2]-a[2])-dz*(c[1]-a[1]))/det,sz=(dx*(c[1]-a[1])-dy*(c[0]-a[0]))/det
 const delta=(p:V)=>a[1]+sx*(p[0]-a[0])+sz*(p[2]-a[2])-p[1]
 const pieces:V[][]=[]
 let rest=subject
 for(let i=0;i<3;i++){
  const a=mask[i],b=mask[(i+1)%3]
  const [inside,outside]=split(rest,p=>(p[0]-a[0])*(b[2]-a[2])-(p[2]-a[2])*(b[0]-a[0]))
  if(inside.length<3)return [subject]
  if(outside.length>=3)pieces.push(outside)
  rest=inside
 }
 const distances=rest.map(delta)
 if(Math.max(...distances)<=1e-7&&(!tie||Math.min(...distances)< -1e-7))return [subject]
 if(Math.min(...distances)< -1e-7){
  const [,outside]=split(rest,delta)
  if(outside.length>=3)pieces.push(outside)
 }
 return pieces
}
export function expose(faces:Faces,first:number,data:Columns,sides:Set<number>){
 const ix=data.triangles.view()
 const {pos,nor,uv}=data
 const hidden=new Map<number,Set<number>>()
 const vertex=(i:number)=>[pos[i*3],pos[i*3+1],pos[i*3+2],nor[i*3],nor[i*3+1],nor[i*3+2],uv[i*2],uv[i*2+1]]
 const tri=(i:number)=>[vertex(ix[3*i]),vertex(ix[3*i+1]),vertex(ix[3*i+2])]
 const add=(a:number,b:number)=>{
  let set=hidden.get(a)
  if(!set)hidden.set(a,set=new Set())
  set.add(b)
 }
 function separate(id:number,other:number){
  for(let i=0;i<3;i++){
   const a=ix[id*3+i]*3,b=ix[id*3+(i+1)%3]*3
   const x=pos[a],z=pos[a+2],dx=pos[b]-x,dz=pos[b+2]-z
   let outside=true
   for(let j=0;j<3;j++){
    const p=ix[other*3+j]*3
    if(dx*(pos[p+2]-z)-dz*(pos[p]-x)< -1e-10){outside=false;break}
   }
   if(outside)return true
  }
  return false
 }
 for(const list of faces.buckets.values()){
  for(let j=list.length-1;j>=0&&list[j]>=first;j--){
   const a=list[j]
   for(let i=0;i<j;i++){
    const b=list[i]
    if(separate(a,b)||separate(b,a))continue
    add(b,a)
    if(b>=first)add(a,b)
   }
  }
 }
 if(!hidden.size)return
 const edits=new Map<number,V[][]>()
 for(const [id,others] of hidden){
  const original=tri(id)
  let polys=[original]
  for(const other of others){
   const mask=tri(other)
   polys=polys.flatMap(p=>subtract(p,mask,other>id))
  }
  if(polys.length!==1||polys[0]!==original)edits.set(id,polys)
 }
 if(!edits.size)return
 const result=data.clipped,start=new Int32Array(ix.length/3+1)
 const walls:number[]=[]
 for(let id=0;id<ix.length/3;id++){
  start[id]=result.length/3
  if(sides.has(id))walls.push(start[id])
  const polys=edits.get(id)
  if(!polys){result.push(ix[3*id],ix[3*id+1],ix[3*id+2]);continue}
  const material=data.codes[ix[3*id]]
  for(const poly of polys){
   const offset=data.count
   for(const p of poly){
    data.add(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],material)
   }
   for(let i=2;i<poly.length;i++){
    const f=Math.fround,a=poly[0],b=poly[i-1],c=poly[i]
    if((f(b[0])-f(a[0]))*(f(c[2])-f(a[2]))<(f(b[2])-f(a[2]))*(f(c[0])-f(a[0])))
     result.push(offset,offset+i-1,offset+i)
   }
  }
 }
 start[ix.length/3]=result.length/3
 faces.remap(start)
 start.buffer.transfer?.(0)
 sides.clear()
 for(const id of walls)sides.add(id)
 data.triangles.swap(result)
}

// At upload a narrow triangle can fold entirely into an adjacent triangle
// across a T junction. Check all three vertices against the same convex
// neighbour and plane. A narrow exposed wedge must survive this pass.
export function removeBuried(faces:Faces,out:TriangleList,pos:ArrayLike<number>,sides:Set<number>){
 const ix=out.view()
 const f=Math.fround
 const removed=new Set<number>()
 const inside=(a:number,b:number,c:number,v:number,area:number)=>{
  const x=f(pos[v]),z=f(pos[v+2])
  const u=((f(pos[b])-x)*(f(pos[c+2])-z)-(f(pos[c])-x)*(f(pos[b+2])-z))/area
  const w=((f(pos[c])-x)*(f(pos[a+2])-z)-(f(pos[a])-x)*(f(pos[c+2])-z))/area
  const t=1-u-w
  return Math.min(u,w,t)>=-1e-9&&u*f(pos[a+1])+w*f(pos[b+1])+t*f(pos[c+1])>=f(pos[v+1])-.000002
 }
 for(const ids of faces.buckets.values())for(let j=0;j<ids.length;j++){
  const id=ids[j]
  if(ids.length<2||removed.has(id))continue
  const a=3*ix[3*id],b=3*ix[3*id+1],c=3*ix[3*id+2]
  const x=f(pos[a]),z=f(pos[a+2]),dx=f(pos[b])-x,dz=f(pos[b+2])-z,ex=f(pos[c])-x,ez=f(pos[c+2])-z
  const area=dx*ez-ex*dz
  if(Math.abs(area)>Math.max(Math.abs(dx),Math.abs(dz),Math.abs(ex),Math.abs(ez))*.0005)continue
  for(let i=0;i<ids.length;i++){
   const other=ids[i]
   if(id===other||removed.has(other))continue
   const p=3*ix[3*other],q=3*ix[3*other+1],r=3*ix[3*other+2]
   const u=f(pos[p]),v=f(pos[p+2])
   const mask=(f(pos[q])-u)*(f(pos[r+2])-v)-(f(pos[q+2])-v)*(f(pos[r])-u)
   if(!mask||Math.abs(mask)<Math.abs(area))continue
   if(inside(p,q,r,a,mask)&&inside(p,q,r,b,mask)&&inside(p,q,r,c,mask)){
    removed.add(id);break
   }
  }
 }
 if(!removed.size)return
 const start=new Int32Array(ix.length/3+1)
 let n=0
 for(let i=0;i<ix.length/3;i++){
  start[i]=n
  if(!removed.has(i)){
   for(let k=0;k<3;k++)ix[n*3+k]=ix[3*i+k]
   n++
  }
 }
 out.length=n*3
 start[start.length-1]=n
 faces.remap(start)
 const walls=Array.from(sides)
 sides.clear()
 for(const id of walls)sides.add(start[id])
 start.buffer.transfer?.(0)
}
