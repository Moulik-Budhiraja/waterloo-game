/// <reference lib="es2024.arraybuffer" />

// Keep the original double precision through clipping, excavation and seam
// interpolation. Round only when the finished tile is handed to Three.
export class Columns {
 pos=new Float64Array(0)
 nor=new Float64Array(0)
 uv=new Float64Array(0)

 ensure(count:number,keep=true){
  if(count*3<=this.pos.length)return
  let capacity=32768
  while(capacity<count)capacity*=2
  const storage=new Float64Array(8*capacity)
  const pos=storage.subarray(0,capacity*3)
  const nor=storage.subarray(capacity*3,capacity*6)
  const uv=storage.subarray(capacity*6)
  if(keep){
   pos.set(this.pos)
   nor.set(this.nor)
   uv.set(this.uv)
  }
  this.pos.buffer.transfer?.(0)
  this.pos=pos;this.nor=nor;this.uv=uv
 }

 put(i:number,x:number,y:number,z:number,nx:number,ny:number,nz:number,u:number,v:number){
  this.ensure(i+1)
  const a=3*i,b=2*i
  this.pos[a]=x;this.pos[a+1]=y;this.pos[a+2]=z
  this.nor[a]=nx;this.nor[a+1]=ny;this.nor[a+2]=nz
  this.uv[b]=u;this.uv[b+1]=v
 }
 release(){spare=this}
}

// One workspace per synchronous compiler. Sibling loads can reuse it
// until the microtask checkpoint. Nested compilations stay independent.
let spare:Columns|undefined
export function columns(p:ArrayLike<number>,n:ArrayLike<number>,t:ArrayLike<number>){
 const storage=spare??new Columns()
 if(!spare)queueMicrotask(()=>{
  if(spare===storage)spare=undefined
  storage.pos.buffer.transfer?.(0)
 })
 spare=undefined
 storage.ensure(p.length/3,false)
 storage.pos.set(p)
 storage.nor.set(n)
 storage.uv.set(t)
 return storage
}
