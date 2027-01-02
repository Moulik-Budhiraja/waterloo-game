import {DataTexture,FloatType,NearestFilter,RGBAFormat} from 'three'

const width=256
// A read-only table for the vertex and fragment shaders. Each block is a run
// of texels. Entry zero stays empty, so a zero handle always means nothing.
export class Table{
  private live?:DataTexture
  readonly uniform={value:this.texture(32)}
  private readonly free=new Map<number,number[]>()
  private top=1
  used=1
  uploads=0
  private texture(rows:number){
    const t=new DataTexture(new Float32Array(width*rows*4),width,rows,RGBAFormat,FloatType)
    t.minFilter=t.magFilter=NearestFilter
    t.onUpdate=()=>{this.live=t}
    t.needsUpdate=true
    return t
  }
  get texels(){return this.uniform.value.image.height*width}
  get bytes(){return this.texels*16}
  allocate(size:number){
    this.used+=size
    const reuse=this.free.get(size)?.pop()
    if(reuse!==undefined)return reuse
    const at=this.top
    this.top+=size
    if(this.top>this.texels){
      const old=this.uniform.value
      const next=this.texture(2*Math.max(old.image.height,Math.ceil(this.top/width)))
      next.image.data!.set(old.image.data!)
      this.uniform.value=next
      old.dispose()
    }
    return at
  }
  release(at:number,size:number){
    this.used-=size
    const list=this.free.get(size)
    if(list)list.push(at)
    else this.free.set(size,[at])
  }
  write(at:number,data:ArrayLike<number>){
    const t=this.uniform.value
    t.image.data!.set(data,at*4)
    this.uploads+=data.length*4
    // Three reads each range as part of a single row. The first upload has
    // to cover the whole texture, so it must not find any ranges.
    if(this.live===t)for(let i=at;i<at+data.length/4;){
      const n=Math.min(at+data.length/4,(Math.floor(i/width)+1)*width)-i
      t.addUpdateRange(i*4,n*4);i+=n
    }
    t.needsUpdate=true
  }
  // A restored graphics context has an empty copy.
  restore(){
    this.live=undefined
    this.uniform.value.clearUpdateRanges();this.uniform.value.needsUpdate=true
  }
  dispose(){this.uniform.value.dispose()}
}
