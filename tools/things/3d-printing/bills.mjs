import {products,materials} from '../../../src/things/crafting-system/catalogue.ts'
import {supported} from '../../../src/things/3d-printing/index.ts'
export const basic=products.flatMap(p=>p.routes.filter(r=>r.needs.some(n=>n.capability==='printing'&&n.level===1)).map(r=>{
  const stock=r.slots.map(s=>materials.find(m=>m.properties.form===s.require.form&&m.properties.material===s.require.material))
  return {product:p.id,method:r.id,supported:supported.has(p.id),stock:stock.map(m=>m.id),height:p.def.size[2],
    seconds:[0,15,30,60,120,240][r.difficulty]+.6,waste:stock.reduce((n,m)=>n+m.def.mass,0)-p.def.mass}
}))
export function billFor(mode){
  if(mode.startsWith('route-'))return basic[Number(mode.slice(6))]
  const product=mode.startsWith('bracket')?'camera-mount':mode.startsWith('case')?'earbud-case':
    mode.startsWith('gear')?'gear-set':mode.startsWith('hinge')?'hinge-pair':'cable-clip'
  return basic.find(b=>b.product===product)
}
