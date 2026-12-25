import {Vector3} from 'three'
import type {Furnishing} from '../../arts-furniture.ts'

// The pictured board and the legacy interaction use different datums.
export function court(rows:{group:string,piece:Pick<Furnishing,'id'|'model'|'matrix'|'x'|'y'|'z'|'yaw'>,beside:boolean}[]){
  return rows.map(({group,piece:p,beside})=>{
    const e=p.matrix.elements,c=Math.cos(p.yaw),s=Math.sin(p.yaw),table=p.model==='Table'
    const offset=p.model==='Backed'?.165:beside?-.125:0
    return {key:group+'/'+p.id,surface:new Vector3(0,table?.737:.457,0).applyMatrix4(p.matrix).toArray(),
      seats:table?[]:[-.6,0,.6].map(k=>[p.x+c*k+s*offset,p.y+e[1]/Math.hypot(e[0],e[2])*k,p.z-s*k+c*offset])}
  }).sort((a,b)=>a.key.localeCompare(b.key))
}
