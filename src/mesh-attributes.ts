import {Float32BufferAttribute,StaticDrawUsage} from 'three'
import type {BufferAttribute,InterleavedBufferAttribute,TypedArray} from 'three'

type View={readonly data:Float32Array,readonly ids?:Uint8Array|Uint16Array}

// A face often repeats one normal or colour, and many faces reuse UVs.
// Compare and copy the words, including signed zeros, without rounding.
// All uploads share this bounded scratch space. No mesh retains a slice of it.
let scratch:{slots:Uint16Array,words:Uint32Array}|undefined
function pack(array:Float32Array,width:number){
  const {slots,words}=scratch??={slots:new Uint16Array(1<<17),words:new Uint32Array(3*65535)}
  const bits=new Uint32Array(array.buffer,array.byteOffset,array.length)
  const count=bits.length/width
  // Stop at half as many tuples as vertices or the 16-bit table limit.
  // Zero marks an empty hash slot, so store each palette index plus one.
  const limit=Math.min(count>>1,65535),mask=(1<<(32-Math.clz32(limit*2-1)))-1
  slots.fill(0,0,mask+1)
  const ids=new Uint16Array(count)
  let size=0,id=0,previous=-1
  for(let i=0,k=0;i<count;i++,k+=width){
    const x=bits[k],y=bits[k+1],z=width===3?bits[k+2]:0
    if(previous<0||x!==words[previous]||y!==words[previous+1]||width===3&&z!==words[previous+2]){
      const hash=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(z,0xc2b2ae35)
      let slot=(hash^(hash>>>16))&mask,probes=0
      while(true){
        id=slots[slot]-1
        if(id<0){
          if(size===limit)return
          id=size++
          slots[slot]=size
          previous=id*width
          words[previous]=x;words[previous+1]=y
          if(width===3)words[previous+2]=z
          break
        }
        previous=id*width
        if(x===words[previous]&&y===words[previous+1]&&(width!==3||z===words[previous+2]))break
        if(++probes===64)return
        slot=(slot+1)&mask
      }
    }
    ids[i]=id
  }
  return {ids:size<=256?new Uint8Array(ids):ids,data:new Float32Array(words.slice(0,size*width).buffer)}
}

function expand(data:Float32Array,ids:Uint8Array|Uint16Array,width:number){
  const src=new Uint32Array(data.buffer),dst=new Uint32Array(ids.length*width)
  for(let i=0,k=0;i<ids.length;i++,k+=width){
    const p=ids[i]*width
    dst[k]=src[p];dst[k+1]=src[p+1]
    if(width===3)dst[k+2]=src[p+2]
  }
  return new Float32Array(dst.buffer)
}

class BatchAttribute extends Float32BufferAttribute {
  #view?:View
  #width:number
  #read=false
  constructor(values:ArrayLike<number>,width:number){
    super(values,width)
    this.#width=width
    this.#view={data:this.array as Float32Array}
    Object.defineProperties(this,{
      array:{get:this.#array,set:this.#keep},
      onUploadCallback:{value:this.#upload,writable:true,configurable:true}
    })
  }
  // WebGLAttributes reads .array once for bufferData, then calls onUpload.
  // An earlier read could have handed out a mutable alias. Keep it live.
  // After packing, a raw read (including a context restore) expands once
  // and returns the attribute to Three's ordinary writable storage.
  #array(){
    const {data,ids}=this.#view!
    if(ids)return this.#keep(expand(data,ids,this.#width))
    if(this.#read)return this.#keep(data)
    this.#read=true
    return data
  }
  #keep(array:TypedArray){
    this.#view=undefined
    Object.defineProperty(this,'array',{value:array,writable:true})
    return array
  }
  #upload(){
    const view=this.#view
    if(!view||view.ids)return
    const packed=this.#read&&this.usage===StaticDrawUsage&&!this.version&&!this.updateRanges.length&&
      this.itemSize===this.#width&&!this.normalized&&pack(view.data,this.#width)
    if(packed)this.#view=packed
    else this.#keep(view.data)
  }
  snapshot(){
    if(this.itemSize===this.#width&&!this.normalized)return this.#view
  }
  getComponent(i:number,d:number){
    const view=this.snapshot()
    if(!view)return super.getComponent(i,d)
    if(!view.ids)return view.data[i*this.#width+d]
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
  return values.length>=2048*width&&values.length%width===0?
    new BatchAttribute(values,width):new Float32BufferAttribute(values,width)
}

// Read-only snapshot for CPU consumers. Never mutate or transfer its arrays.
export function readBatchAttribute(a:BufferAttribute|InterleavedBufferAttribute){
  if(a instanceof BatchAttribute)return a.snapshot()
}
