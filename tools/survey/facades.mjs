// Sample actual near glazing against the solid interior drawn behind it.
// A rendered frame can correctly straddle a column. Count a blocked pane
// only if its centre and both quarter-points hit a flat parallel infill.
import {Vector3} from 'three'
import {fileURLToPath} from 'node:url'
import {where} from '../../tests/world.mjs'
import {floor} from '../../tests/routes.mjs'
import {geometry,shell} from './sight.mjs'
import {storeys} from '../../src/levels.ts'
import {PLASTER,STONE,BRICK} from '../../src/mesh.ts'

export function facades(name,depth=.455){
  const l=where(name),rs=storeys(l).map(n=>floor(l,n)),g=shell(rs[0],true)[1]?.m,panes=[],blocked=[]
  if(!g)return {panes,blocked}
  const ray=geometry(rs)
  for(let i=0;i<g.indices.length-5;i+=3){
    const t=g.indices[i],j=t*3
    if(g.indices[i+1]!==t+1||g.indices[i+2]!==t+2||g.indices[i+3]!==t||g.indices[i+4]!==t+2||g.indices[i+5]!==t+3)continue
    const v=k=>new Vector3().fromArray(g.positions,j+k*3)
    const a=v(0),b=v(1),c=v(2),d=v(3)
    // Intact vertical panes retain the two triangle indices. A portal
    // can cut them into smaller polygons which we do not sample.
    const w=b.distanceTo(a),h=d.distanceTo(a)
    if(w<.336||h<.826||Math.abs(a.y-b.y)>.001||Math.abs(c.y-d.y)>.001||c.distanceTo(b)<.8)continue
    if(Math.hypot(a.x-d.x,a.z-d.z)>.006||Math.hypot(c.x-b.x,c.z-b.z)>.006)continue
    const direction=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
    const mid=a.clone().lerp(c,.5)
    const q={p:mid.toArray().map(v=>+v.toFixed(3)),w:+w.toFixed(3)}
    panes.push(q)
    if([.288,.5,.712].every(f=>{
      const from=a.clone().lerp(b,f)
      from.y=mid.y
      const hit=ray(from.clone().addScaledVector(direction,.181),from.clone().addScaledVector(direction,-depth),.003)
      if(!hit)return false
      const {a:A,b:B,c:C,kind}=hit.triangle
      const n=B.clone().sub(A).cross(C.clone().sub(A)).normalize()
      return [PLASTER,STONE,BRICK].includes(kind)&&Math.abs(n.dot(direction))>.981
    }))blocked.push(q)
  }
  return {panes,blocked}
}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const ref of process.argv.slice(2)){
  const {panes,blocked}=facades(ref)
  console.log(ref,panes.length,'sampled panes,',blocked.length,'backed by solid walls',blocked.slice(0,4).map(t=>t.p.join()).join(' '))
}
