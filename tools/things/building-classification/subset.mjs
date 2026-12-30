// Private evidence stress test. No game manifest, release or coverage change.
import {createReadStream,readFileSync,writeFileSync} from 'node:fs'
import {createGunzip} from 'node:zlib'
import {createInterface} from 'node:readline'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {touched} from '../../../src/things/placement-data/spatial.ts'
import {clients,project,frequency} from './consumers.mjs'

const stage=process.argv[2]
async function* records(name){
 const stream=createReadStream(join(stage,name))
 const input=name.endsWith('.gz')?stream.pipe(createGunzip()):stream
 for await(const line of createInterface({input,crlfDelay:Infinity}))yield JSON.parse(line)
}
const ids=new Set(),aliases=new Map(),rows=new Map(),byCell=new Map()
for await(const row of records('ledger.ndjson.gz')){
 if(row.state==='evidence decision')ids.add(row.key)
 if(row.target){
  if(!aliases.has(row.target))aliases.set(row.target,[])
  aliases.get(row.target).push(row.key)
 }
}
const scale=p=>typeof p[0]==='number'?p.map(v=>Math.round(v*100)):p.map(scale)
for await(const {id,city,geometry,attributes} of records('observations.ndjson')){
 if(!ids.has(id))continue
 assert(city==='Kitchener'&&attributes.STATUS==='ACTIVE'&&!rows.has(id))
 const g={...geometry,coordinates:scale(geometry.coordinates)}
 const record={id,city,geometry:g,support:'register outline',aliases:aliases.get(id)??[],addresses:[attributes.LOCATION]}
 rows.set(id,record)
 for(const [x,z] of touched(g)){
  const k=x+'_'+z
  if(!byCell.has(k))byCell.set(k,[])
  byCell.get(k).push(id)
 }
}
assert.equal(rows.size,ids.size)
for await(const row of records('review.ndjson.gz')){
 if(!ids.has(row.key))continue
 const r=rows.get(row.key)
 assert(!r.attributes&&!row.review)
 r.attributes={...row,addresses:r.addresses}
 if(row.rowGroup)r.attributes.group='row-group/'+row.rowGroup
}
const independent=JSON.parse(readFileSync(join(stage,'subset-cells.json')))
assert.equal(Object.keys(independent).length,byCell.size)
const order=Object.keys(independent).sort((a,b)=>{
 const [x,z]=a.split('_').map(Number),[u,v]=b.split('_').map(Number)
 return x-u||z-v
})
let visits=0
for(const keys of [order,order.toReversed()]){
 const seen=new Set()
 for(const k of keys){
  assert.deepEqual(byCell.get(k).toSorted(),independent[k])
  const page=JSON.parse(JSON.stringify(byCell.get(k).map(id=>rows.get(id))))
  for(const r of page){
   const reference=rows.get(r.id)
   assert.deepEqual(r.attributes,reference.attributes)
   for(const fields of Object.values(clients))assert.deepEqual(project(r,fields),project(reference,fields))
   seen.add(r.id)
   visits++
  }
 }
 assert.deepEqual(seen,ids)
}
const report={scope:'private evidence subset only, includes disputed fields, no occupancy survey',
 clients:Object.keys(clients),cells:order.length,visits,population:ids.size,
 Kitchener:frequency([...rows.values()],'Kitchener'),Waterloo:frequency([],'Waterloo')}
writeFileSync(join(stage,'subset.json'),JSON.stringify(report))
console.log(report.population,report.cells,visits,report.clients.length,report.Kitchener.unknownOccupancyUnits)
