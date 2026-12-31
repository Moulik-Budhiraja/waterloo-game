/// <reference lib="es2024.arraybuffer" />

// The survey can emit hundreds of thousands of indices before it welds
// the vertices. Reuse this private list between sibling tile loads. Never
// hand the workspace itself to the renderer or to collision readers.
export class TriangleList {
 values=new Uint32Array(0)
 length=0
 push(a:number,b:number,c:number){
  const i=this.length
  if(i+3>this.values.length){
   const next=new Uint32Array(Math.max(98304,this.values.length*2))
   next.set(this.values)
   this.values.buffer.transfer?.(0)
   this.values=next
  }
  this.values[i]=a;this.values[i+1]=b;this.values[i+2]=c
  this.length=i+3
 }
 view(){return this.values.subarray(0,this.length)}
 swap(other:TriangleList){
  const prev=this.values
  this.values=other.values;this.length=other.length
  other.values=prev;other.length=0
 }
}

// Keep the original double precision through clipping, excavation and seam
// interpolation. Round only when the finished tile is handed to Three.
export class Columns {
 pos=new Float64Array(0)
 nor=new Float64Array(0)
 uv=new Float64Array(0)
 codes=new Float64Array(0)
 count=0
 readonly triangles=new TriangleList()
 readonly clipped=new TriangleList()

 ensure(count:number,keep=true){
  if(count*3<=this.pos.length)return
  let capacity=32768
  // Once the columns reach 9 MiB, halve the slack on each growth.
  while(capacity<count)capacity=capacity<131072?capacity*2:Math.ceil(capacity*1.5)
  const storage=new Float64Array(9*capacity)
  const pos=storage.subarray(0,capacity*3)
  const nor=storage.subarray(capacity*3,capacity*6)
  const uv=storage.subarray(capacity*6,capacity*8)
  const codes=storage.subarray(capacity*8)
  if(keep){
   pos.set(this.pos)
   nor.set(this.nor)
   uv.set(this.uv)
   codes.set(this.codes)
  }
  this.pos.buffer.transfer?.(0)
  this.pos=pos;this.nor=nor;this.uv=uv;this.codes=codes
 }

 put(i:number,x:number,y:number,z:number,nx:number,ny:number,nz:number,u:number,v:number){
  this.ensure(i+1)
  const a=3*i,b=2*i
  this.pos[a]=x;this.pos[a+1]=y;this.pos[a+2]=z
  this.nor[a]=nx;this.nor[a+1]=ny;this.nor[a+2]=nz
  this.uv[b]=u;this.uv[b+1]=v
 }
 add(x:number,y:number,z:number,nx:number,ny:number,nz:number,u:number,v:number,code:number){
  this.put(this.count,x,y,z,nx,ny,nz,u,v)
  this.codes[this.count++]=code
 }
 private discard(){
  this.pos.buffer.transfer?.(0)
  this.triangles.values.buffer.transfer?.(0)
  this.clipped.values.buffer.transfer?.(0)
 }
 release(){
  // Nested and overlapping compilations may finish in any order. Keep
  // only one idle workspace, never one suspended inside compileSteps.
  if(spare===this)return
  spare?.discard()
  spare=this
  queueMicrotask(()=>{
   if(spare!==this)return
   spare=undefined
   this.discard()
  })
 }
}

// Sibling loads can reuse a completed tile's buffers in this turn. Borrowing
// them cancels pending cleanup even if the compiler yields for several frames.
let spare:Columns|undefined
export function columns(p:ArrayLike<number>,n:ArrayLike<number>,t:ArrayLike<number>){
 const storage=spare??new Columns()
 spare=undefined
 storage.ensure(p.length/3,false)
 storage.count=p.length/3
 storage.triangles.length=storage.clipped.length=0
 storage.codes.fill(0,0,storage.count)
 storage.pos.set(p)
 storage.nor.set(n)
 storage.uv.set(t)
 return storage
}
