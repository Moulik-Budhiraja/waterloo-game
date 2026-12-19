import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {unpack} from './measure.mjs'

function stream({g,bin},idx){
  if(idx===undefined)return null
  const accessor=g.accessors[idx],v=g.bufferViews[accessor.bufferView]
  const start=(v.byteOffset??0)+(accessor.byteOffset??0)
  const size=({5120:1,5121:1,5122:2,5123:2,5125:4,5126:4})[accessor.componentType]
  const width=size*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[accessor.type]
  const stride=v.byteStride??width
  if(width===stride)return bin.subarray(start,start+width*accessor.count)
  const data=Buffer.alloc(width*accessor.count)
  for(let i=0;i<accessor.count;i++)bin.copy(data,i*width,start+i*stride,start+i*stride+width)
  return data
}
export function differences(out,path,script){
  const file=path==='assets/shirt.glb'?'shirt.glb':'public/'+path
  const [a,b]=['first','second'].map(attempt=>unpack(readFileSync(join(out,attempt,script.slice(6,-3),file)),true))
  const changed=[]
  for(const [i,m] of a.g.meshes.entries())for(const [j,p] of m.primitives.entries()){
    const q=b.g.meshes[i]?.primitives[j]
    if(!q){changed.push({mesh:i,primitive:j,missing:true});continue}
    for(const key of new Set([...Object.keys(p.attributes),...Object.keys(q.attributes),'indices'])){
      const index=x=>key==='indices'?x.indices:x.attributes[key]
      const left=stream(a,index(p)),right=stream(b,index(q))
      if(!left&&!right||left&&right&&left.equals(right))continue
      const byte=left&&right?left.findIndex((v,k)=>v!==right[k]):-1
      changed.push({mesh:i,primitive:j,key,byte,first:left?.length,second:right?.length})
    }
  }
  return changed
}
