import type {BufferGeometry} from 'three'
import type {Pt} from '../../geo.ts'
import type {Part} from './ring.ts'

type Vertex=number[]
type Polygon=Vertex[]
type Edge=[Pt,Pt]
type Region=Part|null|undefined
const epsilon=1e-10

// The surveyed segment must actually enter the convex fragment. Extending
// every segment to an infinite line needlessly splits unrelated surfaces.
function intersects(poly:Polygon,a:Pt,b:Pt){
 let lo=0,hi=1
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],dx=q[0]-p[0],dz=q[2]-p[2]
  const u=dx*(a[1]-p[2])-dz*(a[0]-p[0]),v=dx*(b[1]-p[2])-dz*(b[0]-p[0])
  if(u>epsilon&&v>epsilon)return false
  if(u>0&&v<0)lo=Math.max(lo,u/(u-v))
  if(v>0&&u<0)hi=Math.min(hi,u/(u-v))
 }
 return lo<hi-epsilon
}

// Keep temporary vertices and cuts for one input facet. The next facet
// reuses the same storage. Only the final attributes escape the compiler.
export class Fragments {
 private points:Vertex[]=[]
 private shapes:Polygon[]=[]
 private vertices=0
 private used=0
 private parent:number[]=[]
 private whole:Polygon[]=[]
 private mixed:boolean[]=[]
 readonly polygons:Polygon[]=[]
 readonly regions:Region[]=[]
 count=0

 private vertex(){
  return this.points[this.vertices++]??=[0,0,0,0,0,0,0,0]
 }
 private polygon(){
  // Overwrite the existing vertices before trimming the unused tail.
  // Clearing an array first can release its storage on every cut.
  return this.shapes[this.used++]??=[]
 }
 begin(g:BufferGeometry,i:number){
  this.vertices=this.used=0
  this.count=1
  const {position:p,normal:n,uv:t}=g.attributes
  const poly=this.polygons[0]=this.polygon()
  for(let k=i;k<i+3;k++){
   const j=g.index!.array[k],q=this.vertex()
   q[0]=p.getX(j);q[1]=p.getY(j);q[2]=p.getZ(j)
   q[3]=n.getX(j);q[4]=n.getY(j);q[5]=n.getZ(j)
   q[6]=t.getX(j);q[7]=t.getY(j)
   poly[k-i]=q
  }
  poly.length=3
 }
 split(edges?:readonly Edge[]){
  if(!edges)return
  for(let j=0;j<edges.length;j++){
   const a=edges[j][0],b=edges[j][1],dx=b[0]-a[0],dz=b[1]-a[1]
   const count=this.count
   for(let k=0;k<count;k++){
    const poly=this.polygons[k]
    if(!intersects(poly,a,b))continue
    const left=this.polygon(),right=this.polygon()
    let l=0,r=0
    for(let i=0;i<poly.length;i++){
     const p=poly[i],q=poly[(i+1)%poly.length]
     const u=dx*(p[2]-a[1])-dz*(p[0]-a[0]),v=dx*(q[2]-a[1])-dz*(q[0]-a[0])
     if(u<=epsilon)left[l++]=p
     if(u>=-epsilon)right[r++]=p
     if(u>epsilon&&v< -epsilon||v>epsilon&&u< -epsilon){
      // Use the original interpolation order on heights, normals and UVs.
      const point=this.vertex()
      for(let n=0;n<8;n++)point[n]=p[n]+(q[n]-p[n])*u/(u-v)
      left[l++]=point;right[r++]=point
     }
    }
    left.length=l;right.length=r
    if(l<3||r<3){this.used-=2;continue}
    const child=this.count++
    this.parent[child]=k
    this.whole[child]=poly
    this.polygons[k]=left
    this.polygons[child]=right
   }
  }
 }
 // The right child is always appended. Reverse insertion order visits
 // both descendants before deciding whether their cut can be dissolved.
 dissolve(){
  for(let j=0;j<this.count;j++)this.mixed[j]=false
  for(let j=this.count-1;j>0;j--){
   const i=this.parent[j]
   if(this.regions[i]===this.regions[j]&&!this.mixed[i]&&!this.mixed[j]){
    this.polygons[i]=this.whole[j]
    this.regions[j]=null
   }else this.mixed[i]=true
  }
 }
}
