// Reduce classified roof echoes to two observations per half-metre cell.
// node tools/survey/roof-observations.mjs cloud output
import {Cloud} from './cloud.mjs'
import {insideWorld} from '../../src/geo.ts'
import {gzipSync,gunzipSync} from 'node:zlib'
import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

export const size=512,stride=size*size
export const height=(n)=>n*.01-80
export const code=(y)=>Math.max(1,Math.min(65535,Math.round(100*y)+8000))
export function roofFile(dir,u,v){return join(dir,u+'_'+v+'.bin.gz')}
export function tiles(dir){
  return readdirSync(dir).filter(k=>/^-?\d+_-?\d+\.bin\.gz$/.test(k)).map(k=>k.split('.')[0].split('_').map(Number))
}
export function observation(dir,i,j){
  const data=gunzipSync(readFileSync(roofFile(dir,i,j)))
  if(data.byteLength!==6*stride)throw Error('Bad roof atlas')
  const a=new Uint16Array(data.buffer,data.byteOffset,data.byteLength/2)
  return {train:a.subarray(0,stride),check:a.subarray(stride,2*stride),count:a.subarray(2*stride)}
}
export function condense(raw,out){
  const cloud=new Cloud(raw,1)
  mkdirSync(out,{recursive:true})
  let returns=0,cells=0,held=0
  for(const [i,j] of tiles(raw)){
    const set=new Map(),result=new Uint16Array(3*stride)
    cloud.visit(cloud.tile(i,j),i,j,(x,z,y,type,intensity,echo,strip)=>{
      if(type!==6||!insideWorld(x,z))return
      const u=Math.floor((x-i*256)*2),v=Math.floor((z-j*256)*2)
      const k=u+v*size
      if(u<0||v<0||u>=size||v>=size)return
      const key=((Math.imul(Math.round(x*100),50743)^Math.imul(Math.round(z*100),95917)^strip)>>>0)%4
      const index=k+(key===3?stride:0)
      const list=set.get(index)
      if(list)list.push(code(y))
      else set.set(index,[code(y)])
      returns++;result[k+stride*2]++
    })
    if(!set.size)continue
    for(const [k,v] of set){
      v.sort((a,b)=>a-b)
      result[k]=Math.round((v[v.length>>1]+v[(v.length-1)>>1])*.5)
      if(k<stride)cells++
      else held++
    }
    writeFileSync(roofFile(out,i,j),gzipSync(result))
  }
  return {returns,cells,held}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log(condense(process.argv[2],process.argv[3]))
}
