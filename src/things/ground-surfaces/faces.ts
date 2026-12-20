import type {BufferGeometry} from 'three'
import type {Part} from './ring.ts'
type V=number[]
const priority=(part:Part)=>part.id.startsWith('curb-')?1e6:part.rank??0
export type Face={v:V[],part:Part,id:number}

// An acceleration structure over the actual drawing indices. Only the sparse
// curb triangles can hit multiple lattice cells. Most buckets have two IDs.
export class Faces {
 readonly buckets=new Map<number,number[]>()
 private parts:Part[]=[]
 private precise?:Map<number,V[]>
 private geometry:BufferGeometry
 constructor(geometry:BufferGeometry,precise=false){
  this.geometry=geometry
  if(precise)this.precise=new Map()
 }
 add(cell:number,id:number,part:Part,v?:V[]){
  const list=this.buckets.get(cell)
  if(list)list.push(id)
  else this.buckets.set(cell,[id])
  this.parts[id]=part
  if(v)this.precise?.set(id,v)
 }
 duplicate(cell:number,source:number,id:number){
  this.add(cell,id,this.parts[source])
 }
 remap(start:Int32Array){
  const next:Part[]=[]
  for(const [k,ids] of this.buckets){
   const list:number[]=[]
   for(const id of ids)for(let i=start[id];i<start[id+1];i++){
    list.push(i);next[i]=this.parts[id]
   }
   this.buckets.set(k,list)
  }
  this.parts=next
 }
 private vertex(i:number){
  const p=this.geometry.attributes.position
  return [p.getX(i),p.getY(i),p.getZ(i)]
 }
 face(id:number):Face{
  const ix=this.geometry.index!.array,k=3*id
  const v=this.precise?.get(id)??[this.vertex(ix[k]),this.vertex(ix[k+1]),this.vertex(ix[k+2])]
  return {v,part:this.parts[id],id}
 }
 get(k:number){return this.buckets.get(k)?.map(id=>this.face(id))}
 *values(){
  // Each triangle once, including multi-cell faces.
  const visited=new Set<number>()
  for(const list of this.buckets.values()){
   const group:Face[]=[]
   for(const id of list)if(!visited.has(id)){visited.add(id);group.push(this.face(id))}
   yield group
  }
 }
 // Compare the actual height at overlaps. At equal heights keep the higher
 // survey rank and then the earlier stable part. Sides have no standing area.
 locate(k:number,x:number,z:number){
  let hit=this.inside(k,x,z)
  // An open stair or excavation can own the positive side of a grid
  // line. Its closed rim still belongs to the adjacent supporting face.
  if(x%2===0||z%2===0){
   for(const other of [x%2===0?k-1:k,z%2===0?k-256:k,x%2===0&&z%2===0?k-257:k]){
    if(other===k)continue
    const q=this.inside(other,x,z)
    if(q&&(!hit||q.y>hit.y+1e-7||Math.abs(q.y-hit.y)<=1e-7&&(priority(q.part)>priority(hit.part)||priority(q.part)===priority(hit.part)&&q.part.id<hit.part.id)))hit=q
   }
  }
  return hit
 }
 private inside(k:number,x:number,z:number){
  const ids=this.buckets.get(k)
  if(!ids)return
  const ix=this.geometry.index!.array,p=this.geometry.attributes.position.array
  let found=-1,y=-Infinity,rank=-Infinity
  for(const id of ids){
   const a=ix[3*id]*3,b=ix[3*id+1]*3,c=ix[3*id+2]*3,v=this.precise?.get(id)
   const ax=v?v[0][0]:p[a],az=v?v[0][2]:p[a+2],bx=v?v[1][0]:p[b],bz=v?v[1][2]:p[b+2],cx=v?v[2][0]:p[c],cz=v?v[2][2]:p[c+2]
   const area=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
   if(!area)continue
   const u=((bx-x)*(cz-z)-(cx-x)*(bz-z))/area
   const w=((cx-x)*(az-z)-(ax-x)*(cz-z))/area,t=1-u-w
   if(u< -1e-7||w< -1e-7||t< -1e-7)continue
   const part=this.parts[id],r=priority(part)
   const h=v?u*v[0][1]+w*v[1][1]+t*v[2][1]:u*p[a+1]+w*p[b+1]+t*p[c+1]
   if(found<0||h>y+1e-7||Math.abs(h-y)<=1e-7&&(r>rank||r===rank&&part.id<this.parts[found].id)){
    found=id;y=h;rank=r
   }
  }
  if(found>=0)return {id:found,y,part:this.parts[found]}
 }
}
