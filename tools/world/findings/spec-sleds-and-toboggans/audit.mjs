// Run from source with Node 24 or later. Door counts describe building fronts.
// The allocation probe assumes a free bay in each candidate for comparison.
import {plan} from '../../../../tests/world.mjs'
import {homes,homeEntries} from '../../../../src/city-homes.ts'
import {load} from '../../wishlist.mjs'
const layouts=plan.layouts.filter(({b})=>homes.has(b.city?.style))
const doors=layouts.flatMap(({b,edges})=>edges.flatMap(edge=>homeEntries(b,edge).filter(d=>d.garage).map(()=>b.id)))
const sites=[...new Set(doors)].sort((a,b)=>a-b)
const mix=['saucer','saucer','saucer','toboggan','toboggan','carpet','carpet','wood']
const counts=Object.fromEntries(mix.map(k=>[k,0]))
for(const id of sites){
  const slot=Math.abs(id)%32
  if(slot<8)counts[mix[slot]]++
}
console.log({layouts:layouts.length,doors:doors.length,sites:sites.length,counts,
  total:Object.values(counts).reduce((a,b)=>a+b,0),
  consumers:load().filter(i=>i.deps.includes('sleds-and-toboggans')).map(i=>i.id).sort()})
