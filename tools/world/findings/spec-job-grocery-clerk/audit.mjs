import {load} from '../../wishlist.mjs'
import {venues,interior} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {survey} from '../../../../src/things/checkout-counters-and-tills/city.ts'

const items=load()
console.log('dependants',items.filter(i=>i.deps.includes('job-grocery-clerk')).map(i=>i.id))
console.log(items.find(i=>i.id==='supermarket-and-grocer-interiors').want)
for(const l of venues.filter(l=>[225058918,555850424].includes(l.b.id))){
  const r=interior(l,1)
  const registers=r.items.entries.get('register').map(({elements:m})=>[m[12],m[13],m[14],Math.atan2(m[8],m[10])])
  const points=actions(r).filter(p=>p.product).map(p=>{
    const [x,z]=r.toRoom([p.x,p.z])
    return {x,z,product:p.product}
  })
  const lanes=survey({city:'Waterloo',building:l.b.id,unit:'room',level:1,date:'2026-12-13',registers,points})
  console.log(l.b.id,registers.length,lanes.map(l=>[l.lane,l.model,l.disposition]))
}
