/// <reference lib="es2024.arraybuffer" />
import {BufferAttribute,Float32BufferAttribute,Uint8BufferAttribute,Uint16BufferAttribute,Uint32BufferAttribute,type BufferGeometry} from 'three'
import type {Columns} from './columns.ts'
import {batchAttribute} from '../../mesh-attributes.ts'

// The ready tiles in a load finish in sibling promise callbacks. Let them
// reuse one buffer, then release its backing store before the next task.
let spare:ArrayBuffer|undefined
function borrow(bytes:number){
 const cached=spare
 spare=undefined
 if(cached&&cached.byteLength>=bytes)return cached
 cached?.transfer?.(0)
 const buffer=new ArrayBuffer(bytes)
 queueMicrotask(()=>{
  if(spare===buffer)spare=undefined
  if(buffer.byteLength)buffer.transfer?.(0)
 })
 return buffer
}
function bits(column:Float32Array){return new Int32Array(column.buffer,column.byteOffset,column.length)}

// Clipping and excavation discard entire triangles. Three still uses all
// positions for its box and sphere, so retain their extrema even in holes.
function referenced(positions:Float32Array,indices:number[]|Uint32Array,mark:Uint32Array){
 for(let i=0;i<indices.length;i++){
  const id=indices[i]
  if(!Number.isInteger(id)||id<0||id>=mark.length)throw Error('Invalid ground vertex')
  mark[id]=1
 }
 if(!mark.length)return
 const centre=[0,0,0]
 for(let k=0;k<3;k++){
  let lo=k,hi=k,low=positions[k],high=positions[k]
  for(let i=k+3;i<positions.length;i+=3){
   const value=positions[i]
   // Match the signed zeros from Box3's Math.min and Math.max.
   if(value<low||value===0&&low===0&&Object.is(value,-0)){lo=i;low=value}
   if(value>high||value===0&&high===0&&Object.is(value,0)){hi=i;high=value}
  }
  mark[(lo-k)/3]=mark[(hi-k)/3]=1
  centre[k]=(low+high)*.5
 }
 let farthest=0,radius=-1
 for(let i=0,a=0;i<mark.length;i++,a+=3){
  const x=positions[a]-centre[0],y=positions[a+1]-centre[1],z=positions[a+2]-centre[2]
  const d=x*x+y*y+z*z
  if(d>radius){farthest=i;radius=d}
  if(!Number.isFinite(d))mark[i]=1 // Staged tile validation must still see bad inputs.
 }
 mark[farthest]=1
}

// The seam proof compares both rendered vertices and the original survey.
// Rounding two distinct normals to the same short must not qualify a seam.
const edges=new WeakMap<BufferGeometry,{west:number,rows:Float32Array}>()
// A tile compiled on another thread brings its seam rows with it.
export function groundEdges(g:BufferGeometry){return edges.get(g)}
export function keepGroundEdges(g:BufferGeometry,saved:{west:number,rows:Float32Array}){edges.set(g,saved)}
export function originalGroundEdge(g:BufferGeometry,x:number){
 const saved=edges.get(g)
 if(!saved||x!==saved.west&&x!==saved.west+256)return
 const points=new Map<number,number[]>(),a=saved.rows
 for(let i=0;i<a.length;i+=8)if(a[i]===x)
  points.set(a[i+2],[x,a[i+1],a[i+2],a[i+3],a[i+4],a[i+5],a[i+6]%1,a[i+7]])
 return [...points.values()].sort((a,b)=>a[2]-b[2])
}

// Hash the exact words Three will upload, leaving a column wide if any
// retained value needs it. An unused cut must not change the upload type.
function encode(values:Float32Array,words:Int32Array,width:2|3,keep:Uint32Array){
 // Clipping at the tile origin can leave a tiny negative UV residue.
 const lo=width===3?-1:-Number.EPSILON
 const scale=width===3?32767:65535
 for(let i=0;i<values.length;i++){
  if(!(values[i]>=lo&&values[i]<=1)&&keep[Math.floor(i/width)])return false
 }
 for(let i=0;i<values.length;i++)words[i]=Math.floor(values[i]*scale+.5)
 return true
}

// Interpolation is over. This private workspace can now hold the rounded
// columns and the remap table until Three has copied every output. Only
// the first conversion overlaps its input, so shrink it front to back.
export function writeTile(g:BufferGeometry,x:number,z:number,data:Columns){
 const n=data.count,n3=n*3
 const positions=new Float32Array(data.pos.buffer,0,n3)
 for(let i=0;i<n3;i++)positions[i]=data.pos[i]
 pack(g,x,z,data.triangles.view(),positions,data.nor.subarray(0,n3),data.uv.subarray(0,n*2),
   data.codes.subarray(0,n),true,data.pos.buffer)
}

export function writeGround(g:BufferGeometry,x:number,z:number,indices:number[],pos:ArrayLike<number>,nor:ArrayLike<number>,uv:ArrayLike<number>,codes:number[],compact=false){
 pack(g,x,z,indices,pos,nor,uv,codes,compact)
}

// Clipping emits a separate vertex per fragment. Share only bit-identical
// uploads, preserving the index order used by contacts, sides and draw runs.
function pack(g:BufferGeometry,x:number,z:number,indices:number[]|Uint32Array,pos:ArrayLike<number>,nor:ArrayLike<number>,uv:ArrayLike<number>,codes:number[]|Float64Array,compact:boolean,workspace?:ArrayBuffer){
 let size=1
 // Leave at least one fifth of the slots open even if every vertex is unique.
 while(size<1.25*codes.length)size*=2
 const rows=Math.floor(pos.length/3)
 // At most 2.5 hash slots per row. The packed data needs fewer than
 // 12 float words per vertex, clear of the codes at 16 words or more.
 const bytes=4*(pos.length+nor.length+uv.length+rows+size)
 const buffer=workspace?.byteLength?workspace:borrow(bytes)
 let offset=0
 function column(values:ArrayLike<number>){
  const a=new Float32Array(buffer,offset,values.length)
  a.set(values)
  offset+=a.byteLength
  return a
 }
 const positions=column(pos),normals=column(nor),texture=column(uv)
 const p=bits(positions),n=bits(normals),t=bits(texture)
 const remap=new Uint32Array(buffer,offset,rows)
 const table=new Uint32Array(buffer,offset+remap.byteLength,size),mask=size-1
 remap.fill(0);table.fill(0)
 referenced(positions,indices,remap)
 const rim:number[]=[]
 // Preserve every border vertex and save its survey values before rounding.
 for(let i=0;i<codes.length;i++){
  const a=3*i,u=2*i,side=positions[a]===x||positions[a]===x+256
  if(side||positions[a+2]===z||positions[a+2]===z+256)remap[i]=2
  if(compact&&side)rim.push(positions[a],positions[a+1],positions[a+2],normals[a],normals[a+1],normals[a+2],texture[u],texture[u+1])
 }
 const shortNormal=compact&&encode(normals,n,3,remap)
 const shortUV=compact&&encode(texture,t,2,remap)
 let count=0
 for(let i=0;i<codes.length;i++){
  if(!remap[i])continue
  const a=3*i,u=2*i
  if(remap[i]!==2){
   // Several curb faces share a point but have different normals.
   const first=Math.imul(p[a]^n[a],0x85ebca77)
   const hash=Math.imul(first^p[a+1]^p[a+2]^n[a+2]^codes[i],0x9e3779b1)
   let slot=(hash^hash>>>16)&mask
   while(table[slot]){
    const j=table[slot]-1,b=3*j,v=2*j
    if(p[a]===p[b]&&p[a+1]===p[b+1]&&p[a+2]===p[b+2]&&codes[i]===codes[j]&&
       n[a]===n[b]&&n[a+1]===n[b+1]&&n[a+2]===n[b+2]&&t[u]===t[v]&&t[u+1]===t[v+1])break
    slot=(slot+1)&mask
   }
   if(table[slot]){remap[i]=table[slot]-1;continue}
   table[slot]=count+1
  }
  const b=count*3,v=count*2
  p[b]=p[a];p[b+1]=p[a+1];p[b+2]=p[a+2]
  n[b]=n[a];n[b+1]=n[a+1];n[b+2]=n[a+2]
  t[v]=t[u];t[v+1]=t[u+1];codes[count]=codes[i]
  remap[i]=count++
 }
 let wide=false
 for(let i=0;i<indices.length;i++){
  indices[i]=remap[indices[i]]
  if(indices[i]>=65535)wide=true
 }
 if(Array.isArray(codes))codes.length=count
 else codes=codes.subarray(0,count)
 // Three reserves 0xffff for primitive restart. Match its normal array
 // path, including unused extrema which may raise the vertex count.
 if(Array.isArray(indices))g.setIndex(indices)
 else g.setIndex(wide?new Uint32BufferAttribute(indices,1):new Uint16BufferAttribute(indices,1))
 g.setAttribute('position',new Float32BufferAttribute(positions.subarray(0,count*3),3))
 g.setAttribute('normal',shortNormal?new BufferAttribute(new Int16Array(n.subarray(0,count*3)),3,true):
  batchAttribute(normals.subarray(0,count*3),3))
 g.setAttribute('uv',shortUV?new BufferAttribute(new Uint16Array(t.subarray(0,count*2)),2,true):
  batchAttribute(texture.subarray(0,count*2),2))
 g.setAttribute('surface',new Uint8BufferAttribute(codes,1))
 if(compact)edges.set(g,{west:x,rows:new Float32Array(rim)})
 else edges.delete(g)
 // All four attributes own their storage. Keep this buffer checked out
 // until every copy finishes, even if setting an attribute builds another tile.
 if(buffer!==workspace)spare=buffer
}
