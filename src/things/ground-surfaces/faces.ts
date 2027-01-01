import type {BufferGeometry} from 'three'
import {distSq} from '../../geo.ts'
import {turf,type Part} from './ring.ts'
type V=number[]
const priority=(part:Part)=>part.id.startsWith('curb-')?1e6:part.rank??0
export type Face={v:V[],part:Part,id:number}
type Hit={id:number,y:number,part:Part}

function preferred(a:Part,b:Part){
 const first=priority(a),second=priority(b)
 return first>second||first===second&&a.id<b.id
}
function higher(hit:Hit|undefined,q:Hit|undefined){
 if(q&&(!hit||q.y>hit.y+1e-7||Math.abs(q.y-hit.y)<=1e-7&&preferred(q.part,hit.part)))return q
 return hit
}

const band=(axis:number)=>Math.max(0,Math.min(7,Math.floor(axis*4)))

// A 2 m cell can contain hundreds of cut faces. Index those cells on
// demand at 25 cm. Keep triangle order and leave the barycentric test
// below as the sole authority for contact, including shared boundaries.
function subdivide(g:BufferGeometry,ids:Uint32Array|undefined,start:number,end:number,x:number,z:number){
 const rows=Array.from({length:64},()=>[] as number[])
 const p=g.attributes.position.array,ix=g.index!.array
 let count=65
 for(let i=start;i<end;i++){
  const id=ids?ids[i]:i,j=id*3,a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3
  const ax=p[a]-x,az=p[a+2]-z,bx=p[b]-x,bz=p[b+2]-z,cx=p[c]-x,cz=p[c+2]-z
  const area=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
  // One millimetre exceeds the 1e-7 barycentric margin. Always test thin
  // slivers and unusually long triangles, even outside their rectangle.
  const wide=Math.max(Math.abs(ax),Math.abs(az),Math.abs(bx),Math.abs(bz),Math.abs(cx),Math.abs(cz))>8
  const pad=wide||Math.abs(area)<1e-6?Infinity:.001
  const left=band(Math.min(ax,bx,cx)-pad),right=band(Math.max(ax,bx,cx)+pad)
  const top=band(Math.min(az,bz,cz)-pad),bottom=band(Math.max(az,bz,cz)+pad)
  count+=(right-left+1)*(bottom-top+1)
  // Avoid expanding a cell mostly covered by the same large faces.
  if(count>16*(end-start))return null
  for(let v=top;v<=bottom;v++)for(let u=left;u<=right;u++)rows[8*v+u].push(id)
 }
 const list=new Uint32Array(count)
 let offset=65
 for(let i=0;i<64;i++){
  list[i]=offset;list.set(rows[i],offset);offset+=rows[i].length
 }
 list[64]=offset
 return {x,z,list}
}

// Most cells contain consecutive triangles. Store their first ID and
// length together as a negative entry. Reserve zero for a missing cell
// and positive entries for offsets into the scattered ID lists.
const shift=11,mask=(1<<shift)-1
function packRun(list:number[]){
 const start=list[0],count=list.length
 if(!count||count>mask||start<0||start>(0x7fffffff>>>shift)||list[count-1]!==start+count-1)return 0
 for(let i=1;i<count-1;i++)if(list[i]!==start+i)return 0
 return -(start<<shift|count)
}

type CellColumns={offset:Int32Array,ids:Uint32Array,first:number,order:Uint16Array|Uint32Array}
// A palette entry is its row in the survey page, -1 for plain lawn, or a
// whole part which exists only in this tile. Side walls have none.
export type PackedFaces={cells:CellColumns,owners:Uint16Array,parts:(number|Part|undefined)[]}

// A tile spans 128 rows of 128 cells, plus its border. Store keys
// relative to the first cell and preserve their insertion order.
class Cells {
 readonly offset:Int32Array
 readonly ids:Uint32Array
 readonly first:number
 private fine=new Map<number,ReturnType<typeof subdivide>>()
 readonly order:Uint16Array|Uint32Array
 constructor(rows:Map<number,number[]>|CellColumns){
  if(!(rows instanceof Map)){
   this.offset=rows.offset;this.ids=rows.ids;this.first=rows.first;this.order=rows.order
   return
  }
  let first=Infinity,last=-Infinity
  for(const k of rows.keys()){first=Math.min(first,k);last=Math.max(last,k)}
  this.first=first
  this.order=last-first<65536?new Uint16Array(rows.size):new Uint32Array(rows.size)
  this.offset=new Int32Array(last-first+1)
  let count=0,at=0
  for(const [k,list] of rows){
   const run=packRun(list)
   this.order[at++]=k-first
   if(run)this.offset[k-first]=run
   else count+=list.length+1
  }
  this.ids=new Uint32Array(count)
  let i=0
  for(const [k,list] of rows){
   if(this.offset[k-first])continue
   this.ids[i++]=list.length
   this.offset[k-first]=i
   this.ids.set(list,i)
   i+=list.length
  }
 }
 get(k:number){
  const start=this.offset[k-this.first]
  if(start<0){
   const first=-start>>>shift,ids=new Uint32Array(-start&mask)
   for(let i=0;i<ids.length;i++)ids[i]=first+i
   return ids
  }
  if(start)return this.ids.subarray(start,start+this.ids[start-1])
 }
 get size(){return this.order.length}
 has(k:number){return !!this.offset[k-this.first]}
 *keys(){for(const i of this.order)yield i+this.first}
 *values(){for(const k of this.keys())yield this.get(k)!}
 *entries(){for(const k of this.keys())yield [k,this.get(k)!] as const}
 [Symbol.iterator](){return this.entries()}
 detail(g:BufferGeometry,k:number,x:number,z:number,ids:Uint32Array|undefined,start:number,end:number){
  const i=Math.floor(x/2),j=Math.floor(z/2)
  if(i+256*j!==k)return // A neighbour owns the closed rim.
  let sub=this.fine.get(k)
  if(sub===undefined){
   // Medium cells get this index only for moving wheel probes. Keep
   // their footprint bounded even when an entire district is driven.
   if(end-start<96&&this.fine.size>=64)return
   sub=subdivide(g,ids,start,end,i*2,j*2)
   this.fine.set(k,sub)
  }
  if(sub&&sub.x===i*2&&sub.z===j*2)return sub
 }
}

// An acceleration structure over the actual drawing indices. Only the sparse
// curb triangles can hit multiple lattice cells. Most buckets have two IDs.
export class Faces {
 private rows=new Map<number,number[]>()
 private cells?:Cells
 get buckets(){return this.cells??this.rows}
 private parts:Part[]=[]
 private owners?:Uint16Array
 private centres?:Float64Array
 private recent?:{x:number,z:number,k:number,id:number,y:number}
 private precise?:Map<number,V[]>
 private geometry:BufferGeometry
 constructor(geometry:BufferGeometry,precise=false){
  this.geometry=geometry
  if(precise)this.precise=new Map()
 }
 // Register outside the terrain compiler. A closure in that scope retains
 // its temporary vertex, normal and index arrays for the tile's lifetime.
 retireWithGeometry(tiles:Map<string,Faces>,key:string){
  this.geometry.addEventListener('dispose',()=>{
   if(tiles.get(key)===this)tiles.delete(key)
  })
 }
 add(cell:number,id:number,part:Part,v?:V[]){
  if(this.cells)throw Error('Cannot add faces to a published tile')
  const list=this.rows.get(cell)
  if(list)list.push(id)
  else this.rows.set(cell,[id])
  this.parts[id]=part
  if(v)this.precise?.set(id,v)
 }
 duplicate(cell:number,source:number,id:number){
  this.add(cell,id,this.parts[source])
 }
 remap(start:Int32Array){
  if(this.cells)throw Error('Cannot remap a published tile')
  const next:Part[]=[]
  this.rows.forEach((ids,k)=>{
   // A replacement row is usually just two triangles. Allocate the
   // exact run length instead of growing a new array in every cell.
   let length=0,at=0
   for(let j=0;j<ids.length;j++)length+=start[ids[j]+1]-start[ids[j]]
   const list=new Array<number>(length)
   for(let j=0;j<ids.length;j++){
    const id=ids[j]
    for(let i=start[id];i<start[id+1];i++){list[at++]=i;next[i]=this.parts[id]}
   }
   this.rows.set(k,list)
  })
  this.parts=next
 }
 seal(){
  if(!this.rows.size||this.precise)return
  this.cells=new Cells(this.rows)
  this.rows.clear()
  this.recent={x:NaN,z:NaN,k:NaN,id:-1,y:NaN}
  // Many triangles belong to a single street or grass polygon. Preserve
  // part identity even where independent polygons have the same name.
  const palette=new Map<Part,number>(),owners=new Uint16Array(this.parts.length)
  for(let i=0;i<this.parts.length;i++){
   const part=this.parts[i]
   let id=palette.get(part)
   if(id===undefined){
    if(palette.size===65536)return
    id=palette.size;palette.set(part,id)
   }
   owners[i]=id
  }
  this.parts=[...palette.keys()]
  this.owners=owners
 }
 // Hand a sealed index to another thread as plain columns. Parts from the
 // survey page travel as rows, so both threads keep their own one copy.
 pack(page:readonly Part[]):PackedFaces{
  const {cells,owners}=this
  if(!cells||!owners)throw Error('Ground contacts are not sealed')
  const rows=new Map<Part,number>(page.map((part,i)=>[part,i]))
  const {offset,ids,first,order}=cells
  return {cells:{offset,ids,first,order},owners,parts:this.parts.map(part=>part&&(rows.get(part)??(part===turf?-1:part)))}
 }
 static unpack(geometry:BufferGeometry,{cells,owners,parts}:PackedFaces,page:readonly Part[]){
  const faces=new Faces(geometry)
  faces.parts=parts.map(part=>typeof part==='number'?part<0?turf:page[part]:part) as Part[]
  faces.owners=owners
  faces.cells=new Cells(cells)
  faces.recent={x:NaN,z:NaN,k:NaN,id:-1,y:NaN}
  return faces
 }
 private part(id:number){return this.parts[this.owners?this.owners[id]:id]}
 private vertex(i:number){
  const p=this.geometry.attributes.position
  return [p.getX(i),p.getY(i),p.getZ(i)]
 }
 // Copy a run of published triangle coordinates without constructing a
 // Face and three vertex arrays per ID. Leave room for caller-owned bounds.
 copyPositions(ids:ArrayLike<number>,extra=0){
  const p=this.geometry.attributes.position
  if(this.precise||!this.geometry.index||!p||p.itemSize!==3||p.normalized||
   'isInterleavedBufferAttribute' in p||!(p.array instanceof Float32Array))return
  const ix=this.geometry.index.array,xyz=p.array,points=new Float32Array(9*ids.length+extra)
  let k=0
  for(let i=0;i<ids.length;i++){
   const start=3*ids[i]
   for(let j=start;j<start+3;j++){
    const a=3*ix[j]
    points[k++]=xyz[a];points[k++]=xyz[a+1];points[k++]=xyz[a+2]
   }
  }
  return points
 }
 face(id:number):Face{
  const ix=this.geometry.index!.array,k=3*id
  const v=this.precise?.get(id)??[this.vertex(ix[k]),this.vertex(ix[k+1]),this.vertex(ix[k+2])]
  return {v,part:this.part(id),id}
 }
 get(k:number){
  const ids=this.buckets.get(k)
  if(!ids)return
  const group=new Array<Face>(ids.length)
  for(let i=0;i<ids.length;i++)group[i]=this.face(ids[i])
  return group
 }
 // Placing grass probes thousands of roots per step. Skip lawn faces by
 // owner before materializing any vertices, and stop at the first edge.
 rootClear(k:number,x:number,z:number,r:number){
  const slot=this.cells?.offset[k-this.cells.first]??0
  const ids=slot<0?undefined:this.buckets.get(k)
  const count=ids?.length??(-slot&mask)
  for(let i=0;i<count;i++){
   const id=ids?ids[i]:(-slot>>>shift)+i
   if(this.part(id).code===1)continue
   const p=this.geometry.attributes.position,ix=this.geometry.index!.array,j=3*id
   const v=this.precise?.get(id)
   let ax=v?v[0][0]:p.getX(ix[j]),az=v?v[0][2]:p.getZ(ix[j])
   for(let edge=1;edge<=3;edge++){
    const b=edge%3,bx=v?v[b][0]:p.getX(ix[j+b]),bz=v?v[b][2]:p.getZ(ix[j+b])
    if(distSq(x,z,[ax,az],[bx,bz])<=r*r)return false
    ax=bx;az=bz
   }
  }
  return true
 }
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
 locate(k:number,x:number,z:number,wheel=false){
  // Wheels ask for the support and then the fitted floor at the same
  // point. Cache scalars on the immutable tile, never a caller's object.
  const last=this.recent
  if(last&&last.x===x&&last.z===z&&last.k===k)return {id:last.id,y:last.y,part:this.part(last.id)}
  const mid=last&&Number.isInteger(x)&&(x&1)&&Number.isInteger(z)&&(z&1)
  let hit=mid?this.centre(k,x,z):this.inside(k,x,z,wheel)
  // An open stair or excavation can own the positive side of a grid
  // line. Its closed rim still belongs to the adjacent supporting face.
  const west=Number.isInteger(x)&&!(x&1),north=Number.isInteger(z)&&!(z&1)
  if(west)hit=higher(hit,this.inside(k-1,x,z))
  if(north)hit=higher(hit,this.inside(k-256,x,z))
  if(west&&north)hit=higher(hit,this.inside(k-257,x,z))
  if(last&&hit){last.x=x;last.z=z;last.k=k;last.id=hit.id;last.y=hit.y}
  return hit
 }
 // Vehicle sweeps repeatedly ask for the exact centre of each 2 m
 // cell. Only sealed geometry has this cache. Store numbers so the
 // caller can change the returned hit without changing later results.
 private centre(k:number,x:number,z:number){
  const table=this.centres??=new Float64Array(512*5)
  // Each sweep revisits clusters of cells. Give colliding centres
  // four slots and check both coordinates as well as the full key.
  const start=(Math.imul(k,0x9e3779b1)>>>25)*20
  let i=start
  for(;i<start+20;i+=5){
   if(!table[i])break // An odd x is never zero.
   if(table[i]===x&&table[i+1]===z&&table[i+2]===k){
    const id=table[i+3]
    if(id<0)return
    return {id,y:table[i+4],part:this.part(id)}
   }
  }
  // If full, use the low bits to spread replacements over the group.
  if(i===start+20)i=start+(k&3)*5
  const hit=this.inside(k,x,z)
  table[i]=x;table[i+1]=z;table[i+2]=k
  table[i+3]=hit?hit.id:-1;table[i+4]=hit?hit.y:0
  return hit
 }
 private inside(k:number,x:number,z:number,wheel=false):Hit|undefined{
  let start=0,end:number,ids:Uint32Array|number[]|undefined
  if(this.cells){
   const entry=this.cells.offset[k-this.cells.first]
   if(!entry)return
   if(entry<0){
    ids=undefined
    start=-entry>>>shift
    end=start+(-entry&mask)
   }else{
    start=entry
    ids=this.cells.ids
    end=start+ids[start-1]
   }
   const sub=(end-start>=96||wheel&&end-start>=16)&&this.cells.detail(this.geometry,k,x,z,ids,start,end)
   if(sub){
    ids=sub.list
    const slot=band(x-sub.x)+8*band(z-sub.z)
    start=ids[slot];end=ids[slot+1]
   }
  }else{
   const list=this.rows.get(k)
   if(!list)return
   ids=list;end=list.length
  }
  const ix=this.geometry.index!.array,p=this.geometry.attributes.position.array
  let found=-1,y=-Infinity
  for(let j=start;j<end;j++){
   const id=ids?ids[j]:j
   const a=ix[3*id]*3,b=ix[3*id+1]*3,c=ix[3*id+2]*3,v=this.precise?.get(id)
   const ax=v?v[0][0]:p[a],az=v?v[0][2]:p[a+2],bx=v?v[1][0]:p[b],bz=v?v[1][2]:p[b+2],cx=v?v[2][0]:p[c],cz=v?v[2][2]:p[c+2]
   const area=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
   if(!area)continue
   const u=((bx-x)*(cz-z)-(cx-x)*(bz-z))/area
   const w=((cx-x)*(az-z)-(ax-x)*(cz-z))/area,t=1-u-w
   if(u< -1e-7||w< -1e-7||t< -1e-7)continue
   const h=v?u*v[0][1]+w*v[1][1]+t*v[2][1]:u*p[a+1]+w*p[b+1]+t*p[c+1]
   if(found<0||h>y+1e-7||Math.abs(h-y)<=1e-7&&preferred(this.part(id),this.part(found))){
    found=id;y=h
   }
  }
  if(found>=0)return {id:found,y,part:this.part(found)}
 }
}
