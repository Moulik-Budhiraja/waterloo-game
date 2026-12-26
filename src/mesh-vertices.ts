/// <reference lib="es2024.arraybuffer" />
import type {V,Uv} from './mesh.ts'

// Build large room meshes at the same precision as number[]. Grow each column
// in place. Only the final Three attributes round the values to Float32.
const step=2048,limit=262144
function column(width:number){
  return new Float64Array(new ArrayBuffer(0,{maxByteLength:width*limit*Float64Array.BYTES_PER_ELEMENT}))
}
export class VertexBuffer {
  private positions=column(3)
  private normals=column(3)
  private colors=column(3)
  private uvs=column(2)
  private count=0
  exposed=false
  readonly bottom:V[]=Array.from({length:4},()=>[0,0,0])
  readonly top:V[]=Array.from({length:4},()=>[0,0,0])
  readonly normal:V=[0,0,0]
  readonly uv:Uv=[0,0,0,0]
  static create(){
    if(typeof ArrayBuffer.prototype.resize!=='function')return
    try{return new VertexBuffer()}
    catch(error){if(error instanceof RangeError)return;throw error}
  }
  private grow(){
    if(this.count>=limit)return false
    const n=(this.count+step)*Float64Array.BYTES_PER_ELEMENT
    try{
      this.positions.buffer.resize(n*3)
      this.normals.buffer.resize(n*3)
      this.colors.buffer.resize(n*3)
      this.uvs.buffer.resize(n*2)
      return true
    }catch(error){
      // The caller can still copy the completed prefix and continue in arrays.
      if(error instanceof RangeError)return false
      throw error
    }
  }
  add(x:number,y:number,z:number,nx:number,ny:number,nz:number,r:number,g:number,b:number,u:number,v:number){
    if(this.count%step===0&&!this.grow())return false
    const k=this.count*3,j=this.count*2
    this.positions[k]=x;this.positions[k+1]=y;this.positions[k+2]=z
    this.normals[k]=nx;this.normals[k+1]=ny;this.normals[k+2]=nz
    this.colors[k]=r;this.colors[k+1]=g;this.colors[k+2]=b
    this.uvs[j]=u;this.uvs[j+1]=v
    this.count++
    return true
  }
  attribute(key:'positions'|'normals'|'colors'|'uvs'){
    return this[key].subarray(0,this.count*(key==='uvs'?2:3))
  }
  discard(){
    if(this.exposed||!this.count)return
    this.count=0
    for(const column of [this.positions,this.normals,this.colors,this.uvs]){
      try{column.buffer.resize(0)}
      catch(error){
        // If resizing is refused, collection still releases the old backing.
        if(!(error instanceof RangeError))throw error
      }
    }
  }
}
