/// <reference lib="es2024.arraybuffer" />
import {BufferAttribute,Float32BufferAttribute,StaticDrawUsage} from 'three'
import type {InterleavedBufferAttribute,TypedArray} from 'three'

type View={readonly data:Float32Array,readonly ids:Uint8Array|Uint16Array}

// A face often repeats one normal or colour, and many faces reuse UVs.
// Compare and copy the words, including signed zeros, without rounding.
// Convert builder columns in shared scratch space. Only the palette and
// indices need to survive until Three uploads the mesh.
const capacity=1<<17
function workspace(){
  // The palette grows by at most one tuple per input vertex, so it can
  // overwrite the already consumed prefix of the conversion buffer.
  const values=new Float32Array(3*capacity)
  return {slots:new Uint16Array(capacity),indices:new Uint16Array(capacity),values,
    words:new Uint32Array(values.buffer),shorts:new Uint16Array(values.buffer)}
}
let scratch:ReturnType<typeof workspace>|undefined
function pack(values:ArrayLike<number>,width:number){
  const work=scratch??=workspace()
  if(values instanceof Float32Array)return palette(work,values,width)
  // A few large streets exceed the shared workspace. Only the palette and
  // its indices escape, so release the conversion copy even on dense fallback.
  if(values.length>work.values.length){
    const copy=new Float32Array(values.length)
    copy.set(values)
    try{return palette(work,copy,width)}
    finally{copy.buffer.transfer?.(0)}
  }
  const array=work.values.subarray(0,values.length)
  array.set(values)
  return palette(work,array,width)
}
function palette(work:ReturnType<typeof workspace>,array:Float32Array,width:number){
  const {slots,words}=work
  const bits=new Uint32Array(array.buffer,array.byteOffset,array.length)
  const count=bits.length/width
  // Stop at half as many tuples as vertices or the 16-bit table limit.
  // Zero marks an empty hash slot, so store each palette index plus one.
  const limit=Math.min(count>>1,65535),mask=(1<<(32-Math.clz32(limit*2-1)))-1
  slots.fill(0,0,mask+1)
  const ids=count<=capacity?work.indices.subarray(0,count):new Uint16Array(count)
  let size=0
  for(let i=0,k=0;i<count;){
    const x=bits[k],y=bits[k+1],z=width===3?bits[k+2]:0
    const hash=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(z,0xc2b2ae35)
    let slot=(hash^(hash>>>16))&mask,probes=0,id:number
    while(true){
      id=slots[slot]-1
      if(id<0){
        if(size===limit)return
        id=size++
        slots[slot]=size
        const at=id*width
        words[at]=x;words[at+1]=y
        if(width===3)words[at+2]=z
        break
      }
      const at=id*width
      if(x===words[at]&&y===words[at+1]&&(width!==3||z===words[at+2]))break
      if(++probes===64)return
      slot=(slot+1)&mask
    }
    ids[i++]=id;k+=width
    if(width===3)while(i<count&&x===bits[k]&&y===bits[k+1]&&z===bits[k+2]){
      ids[i++]=id;k+=3
    }
  }
  const indices=size<=256?new Uint8Array(ids):count<=capacity?ids.slice():ids
  if(count>capacity&&indices!==ids)ids.buffer.transfer?.(0)
  return {ids:indices,data:new Float32Array(words.slice(0,size*width).buffer)}
}

type Scale=32767|65535
type Column=Int16Array<ArrayBuffer>|Uint16Array<ArrayBuffer>|Float32Array<ArrayBuffer>
function fits(data:Float32Array,scale:Scale){
  const min=scale===32767?-1:0
  for(let i=0;i<data.length;i++)if(!(data[i]>=min&&data[i]<=1))return false
  return true
}
// Normals and colours upload consecutively. Reuse their backing buffer
// across signed and unsigned views after WebGL has copied the bytes.
let spare:ArrayBuffer|undefined
function release(array:Column,width:number){
  spare?.transfer?.(0)
  if(width===3&&array.length<=3*capacity)spare=array.buffer
  else{spare=undefined;array.buffer.transfer?.(0)}
}
function expand({data,ids}:View,width:number,scale?:Scale):Column{
  const length=ids.length*width
  const bytes=length*(scale?2:4)
  const buffer=spare?.byteLength===bytes?spare:new ArrayBuffer(bytes)
  if(buffer===spare)spare=undefined
  if(scale){
    // Round only the palette. Copy the same 16-bit words for both channels
    // and give WebGL a signed view of the normal components.
    const array=new Uint16Array(buffer),words=scratch!.shorts
    for(let i=0;i<data.length;i++)words[i]=Math.round(data[i]*scale)
    for(let i=0,k=0;i<ids.length;i++,k+=3){
      const p=ids[i]*3
      array[k]=words[p];array[k+1]=words[p+1];array[k+2]=words[p+2]
    }
    return scale===32767?new Int16Array(buffer):array
  }
  const array=new Float32Array(buffer)
  const src=new Uint32Array(data.buffer),dst=new Uint32Array(array.buffer)
  if(width===3){
    for(let i=0,k=0;i<ids.length;i++,k+=3){
      const p=ids[i]*3
      dst[k]=src[p];dst[k+1]=src[p+1];dst[k+2]=src[p+2]
    }
  }else{
    for(let i=0,k=0;i<ids.length;i++,k+=2){
      const p=ids[i]*2
      dst[k]=src[p];dst[k+1]=src[p+1]
    }
  }
  return array
}

class BatchAttribute extends BufferAttribute {
  #view?:View
  #width=this.itemSize
  #staged?:Column
  #scale?:Scale
  #floatUploaded=false
  static create(view:View,width:number,scale?:Scale){
    const attribute=new BatchAttribute(new Float32Array(0),width,!!scale)
    attribute.#scale=scale
    attribute.#view=view
    Object.defineProperties(attribute,{
      count:{value:view.ids.length},
      array:{get:attribute.#array,set:attribute.#keep},
      onUploadCallback:{value:attribute.#upload,writable:true,configurable:true}
    })
    return attribute
  }
  // WebGLAttributes reads .array once for bufferData, then calls onUpload.
  // An earlier read could have handed out a mutable alias. Keep it live.
  // Keep the original palette for short uploads on context restore.
  // For floats the ordinary writable array already has full precision.
  #array(){
    if(this.#staged)return this.#keep(this.#staged)
    const array=expand(this.#view!,this.#width,this.#scale)
    if(this.#floatUploaded||this.onUploadCallback!==this.#upload||this.usage!==StaticDrawUsage||
      this.version||this.updateRanges.length||this.itemSize!==this.#width||this.normalized!==!!this.#scale)return this.#keep(array)
    return this.#staged=array
  }
  #keep(array:TypedArray){
    this.#view=undefined
    this.#staged=undefined
    Object.defineProperty(this,'array',{value:array,writable:true})
    return array
  }
  #upload(){
    if(!this.#staged)return
    release(this.#staged,this.#width)
    this.#staged=undefined
    this.#floatUploaded=!this.#scale
  }
  snapshot(){
    if(!this.#staged&&this.itemSize===this.#width&&this.normalized===!!this.#scale)return this.#view
  }
  getComponent(i:number,d:number){
    const view=this.snapshot()
    if(!view)return super.getComponent(i,d)
    // Triangle interpolation reads a Vector4 even from a two-component UV.
    // Match the offsets Three would read from the contiguous source array.
    if(d<0||d>=this.#width||!Number.isInteger(i)){
      const k=i*this.#width+d
      i=Math.floor(k/this.#width)
      d=k-i*this.#width
    }
    return view.data[view.ids[i]*this.#width+d]
  }
  getX(i:number){return this.getComponent(i,0)}
  getY(i:number){return this.getComponent(i,1)}
  getZ(i:number){return this.getComponent(i,2)}
  getW(i:number){return this.getComponent(i,3)}
}

export function batchAttribute(values:ArrayLike<number>,width:2|3,channel?:'normal'|'color'):BufferAttribute{
  const packed=values.length>=2048*width&&values.length%width===0&&pack(values,width)
  if(!packed)return new Float32BufferAttribute(values,width)
  // Preserve the Float32 palette for CPU lighting, snapshots and picking.
  // A single HDR colour or invalid component keeps the whole column wide.
  const scale=channel==='normal'?32767:65535
  return BatchAttribute.create(packed,width,channel&&width===3&&fits(packed.data,scale)?scale:undefined)
}

// Read-only snapshot for CPU consumers. Never mutate or transfer its arrays.
export function readBatchAttribute(a:BufferAttribute|InterleavedBufferAttribute){
  if(a instanceof BatchAttribute)return a.snapshot()
}
