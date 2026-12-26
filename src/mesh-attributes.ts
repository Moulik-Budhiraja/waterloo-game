/// <reference lib="es2024.arraybuffer" />
import {Float32BufferAttribute,StaticDrawUsage} from 'three'
import type {BufferAttribute,InterleavedBufferAttribute,TypedArray} from 'three'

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
  return {slots:new Uint16Array(capacity),indices:new Uint16Array(capacity),values,words:new Uint32Array(values.buffer)}
}
let scratch:ReturnType<typeof workspace>|undefined
function pack(values:ArrayLike<number>,width:number){
  const work=scratch??=workspace()
  const {slots,words}=work
  const array=values instanceof Float32Array?values:
    values.length<=work.values.length?work.values.subarray(0,values.length):new Float32Array(values.length)
  if(array!==values)array.set(values)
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
  return {ids:indices,data:new Float32Array(words.slice(0,size*width).buffer)}
}

// Normals and colours upload consecutively and have equal lengths. Reuse
// one private buffer across the pair and release it after bufferData copies
// the bytes. Older engines can reclaim the backing store at their next GC.
let spare:Float32Array<ArrayBuffer>|undefined
function release(array:Float32Array<ArrayBuffer>,width:number){
  spare?.buffer.transfer?.(0)
  if(width===3&&array.length<=3*capacity)spare=array
  else{spare=undefined;array.buffer.transfer?.(0)}
}
function expand({data,ids}:View,width:number){
  const length=ids.length*width
  const array=spare?.length===length?spare:new Float32Array(length)
  if(array===spare)spare=undefined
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

class BatchAttribute extends Float32BufferAttribute {
  #view?:View
  #width=this.itemSize
  #staged?:Float32Array<ArrayBuffer>
  #uploaded=false
  static create(view:View,width:number){
    const attribute=new BatchAttribute(0,width)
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
  // After upload, a raw read (including a context restore) expands once
  // and returns the attribute to Three's ordinary writable storage.
  #array(){
    if(this.#staged)return this.#keep(this.#staged)
    const array=expand(this.#view!,this.#width)
    if(this.#uploaded||this.onUploadCallback!==this.#upload||this.usage!==StaticDrawUsage||
      this.version||this.updateRanges.length||this.itemSize!==this.#width||this.normalized)return this.#keep(array)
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
    this.#uploaded=true
  }
  snapshot(){
    if(!this.#staged&&this.itemSize===this.#width&&!this.normalized)return this.#view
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

export function batchAttribute(values:ArrayLike<number>,width:2|3):Float32BufferAttribute{
  const packed=values.length>=2048*width&&values.length%width===0&&pack(values,width)
  return packed?BatchAttribute.create(packed,width):new Float32BufferAttribute(values,width)
}

// Read-only snapshot for CPU consumers. Never mutate or transfer its arrays.
export function readBatchAttribute(a:BufferAttribute|InterleavedBufferAttribute){
  if(a instanceof BatchAttribute)return a.snapshot()
}
