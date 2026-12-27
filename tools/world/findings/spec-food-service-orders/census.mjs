// Run with Node 24 from source. No saved game or network required.
import {data,interior,site,venues} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {storeys} from '../../../../src/levels.ts'
import {pointId,legacy} from '../../../../src/things/food-and-drink-items/catalogue.ts'
import {directory} from '../../../../src/things/food-and-drink-items/directory.ts'
import {municipality} from '../../../../src/things/held-props-and-grips/municipality.ts'
import {load} from '../../wishlist.mjs'
const points=[]
function collect(id,level,list){
  for(const q of list)if(q.product){
    const p={id,level,xyz:[q.x,q.y,q.z],product:q.product}
    points.push({...p,point:pointId(p),city:municipality(q.x,q.z),label:q.label,...legacy(q.product,p)})
  }
}
for(const l of venues)for(const level of storeys(l))collect(l.b.id,level,actions(interior(l,level)))
collect(0,0,new Set([...site.points.cells.values()].flat()))
const counts=fn=>Object.fromEntries(Object.entries(Object.groupBy(points,fn)).map(([k,v])=>[k,v.length]))
const keys=new Set(points.map(p=>p.point))
const consumers=load().filter(r=>r.deps.includes('food-service-orders')).map(r=>r.id).sort()
console.log(JSON.stringify({date:data.date,consumers:consumers.length,total:points.length,unique:keys.size,
  indoorBuildings:new Set(points.filter(p=>p.id).map(p=>p.id)).size,exterior:points.filter(p=>!p.id).length,
  city:counts(p=>p.city),byCode:counts(p=>p.product),inferred:counts(p=>p.inferred),
  missing:directory.filter(k=>!keys.has(k)),extra:[...keys].filter(k=>!directory.includes(k)),
  clients:consumers,points},null,2))
