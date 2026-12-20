import type {Phenology} from './index.ts'
import {valid} from './profiles.ts'

type Survey={
  pairs:readonly [city:string,latin:string|null,common:string|null,count:number][]
  trees:readonly (readonly number[])[]
  tiles:readonly string[]
}

// Take the source arrays explicitly. The streamed plan contains only attached
// rows, and neither a tile centre nor a municipal count places a plant.
export function inventory(service:Phenology,{pairs,trees,tiles}:Survey){
  const snapshot=service.current()
  let weighted=0,blank=0
  const identities=pairs.map(([city,latin,common,count])=>{
    valid(Number.isSafeInteger(count)&&count>0,'survey count')
    const result=service.identify({city,latin,common})
    service.profile(result.key)
    weighted+=count
    if(latin===null&&common===null&&result.inferred)blank+=count
    return {city,latin,common,count,...result}
  })
  const types=[0,0,0]
  const rows=trees.map((row)=>{
    const type=row[3]
    valid(type===0||type===1||type===2,'tree type')
    types[type]++
    const result=service.identify({type})
    valid(result.inferred,'type fallback')
    return result.key
  })
  const centres=tiles.map(tile=>{
    const [i,j]=tile.split('_').map(Number)
    valid(Number.isInteger(i)&&Number.isInteger(j),'tile')
    const {K,cover}=service.plant('sugar-maple',snapshot)
    return {tile,x:256*i+128,z:256*j+128,K,cover}
  })
  return {weighted,blank,identities,rows,types,centres}
}
