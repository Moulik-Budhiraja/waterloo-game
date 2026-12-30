// Run after audit.mjs. Neither a building footprint nor a product point alone
// establishes the existence of a physical till or a trading merchant.
import {readFileSync,writeFileSync,globSync} from 'node:fs'
import assert from 'node:assert/strict'
import {survey,consumers} from '../../../src/things/checkout-counters-and-tills/city.ts'
import {site,data} from '../../../tests/world.mjs'
const json=file=>JSON.parse(readFileSync(file))
const audit=json(process.argv[2])
assert.deepEqual(audit.consumers,Object.keys(consumers).sort())
const files=globSync('public/assets/things/building-classification/placements/footprints/pages/*.json')
const imports=new Map(),aliases=new Map()
for(const file of files){
  const {cell}=json(file).payload
  if(!cell)continue
  for(const r of json('public/assets/things/building-classification/placements/footprints/'+cell.file).rows){
    if(imports.has(r.id))continue
    const row={id:r.id,city:r.city,type:r.attributes.type,date:r.attributes.basis.type.date,
      businessUnits:r.attributes.businessUnits,source:r.positionSource,disposition:'no authored sales anchor'}
    imports.set(r.id,row)
    for(const a of r.aliases)if(a.source==='campus')aliases.set(+a.feature,row)
  }
}
function build(rooms){
  return rooms.flatMap(r=>{
    const b=aliases.get(r.id)
    if(b)b.disposition='authored room'
    return survey({city:b?.city??'Waterloo',building:r.id,level:r.level,unit:'room',date:audit.date.slice(0,10),
      registers:r.registers,points:r.products.map(([,product,x,z])=>({product,x,z}))})
  }).sort((a,b)=>a.key.localeCompare(b.key))
}
const stations=build(audit.rooms)
assert.deepEqual(stations,build(audit.rooms.toReversed()))
assert.equal(stations.length,audit.all.placements)
assert.equal(new Set(stations.map(s=>s.key)).size,stations.length)
const linked=new Set(stations.map(s=>s.point).filter(Boolean))
const products=audit.rooms.flatMap(r=>r.products.map(([label,product,x,z])=>{
  const key=JSON.stringify([aliases.get(r.id)?.city??'Waterloo',r.id,'room',r.level])+'/'+[x.toFixed(5),z.toFixed(5),product].join('/')
  return {key,label,disposition:linked.has(key)?'linked':'legacy only'}
}))
assert.equal(products.length,audit.all.products)
const exterior=[...new Set([...site.points.cells.values()].flat())].filter(q=>q.product)
  .map(({x,z,product})=>({x,z,product,disposition:'exterior legacy only'}))
const shops=data.shops.map(({id,name})=>({id,name,disposition:audit.rooms.some(r=>r.id===id&&r.products.length)?'legacy service':'no product'}))
const municipal=[...imports.values()]
const counts=(rows,k)=>Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r[k])).map(([k,v])=>[k,v.length]))
const summary={shops:counts(shops,'disposition'),stations:counts(stations,'disposition'),models:counts(stations,'model'),
  products:counts(products,'disposition'),outside:exterior.length,municipal:counts(municipal,'city'),
  duplicates:products.filter((p,i)=>products.findIndex(q=>q.key===p.key)!==i).map(p=>p.key)}
assert.ok(summary.municipal.Waterloo&&summary.municipal.Kitchener)
console.log(summary)
writeFileSync(process.argv[3],JSON.stringify({summary,stations,products,exterior,shops,municipal,consumers},null,2))
