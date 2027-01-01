// Node 24, from the shared source root. Estimate demand separately from actual stations.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {venues,interior,data} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {stations} from '../../../../src/things/furniture-interactions/fronts.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=name=>parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+name))
const {cells,revision,coverage}=read('manifest.json')
const rows=cells.flatMap(c=>read(c.file).rows),byId=new Map()
for(const row of rows){
  if(byId.has(row.id))assert.deepEqual(byId.get(row.id),row)
  byId.set(row.id,row)
}
const hosts=[...byId.values()].filter(({attributes:a})=>a.condition==='standing'&&a.businessUnits>0)
const shops=venues.filter(l=>l.b.shop),visitors=new Set()
let floors=0,water=0
for(const l of shops)for(const level of storeys(l)){
  const room=interior(l,level)
  floors++
  const points=[...new Set([...room.activity.points.cells.values()].flat())]
  if(points.some(p=>p.seat!==undefined||p.product!==undefined))visitors.add(l.b.id)
  water+=(stations.get(room)??[]).filter(s=>['sink','toilet','shower'].includes(s.kind)).length
  if(l.b.id===39606003)console.log('Zaika',room.bounds,room.entrances,room.y,points.filter(p=>p.seat!==undefined).length)
}
console.log({revision,coverage:coverage.map(c=>[c.city,c.state]),rows:rows.length,distinct:byId.size,
  hosts:hosts.length,kitchener:hosts.filter(h=>h.city==='Kitchener').length,
  matched:data.shops.filter(s=>hosts.some(h=>h.attributes.legacy===s.id)).length,
  visits:shops.length,floors,water,visitorSignals:visitors.size,
  consumers:load().filter(i=>i.deps.includes('commercial-washrooms')).map(i=>i.id)})
function draw(key){
  let n=2166136261
  for(const b of Buffer.from(key))n=Math.imul(n^b,16777619)>>>0
  return n%100
}
const rooms=[]
// Each business unit has its own room and an equal share of the floor.
for(const {attributes:a,id:host} of hosts)for(let unit=0;unit<a.businessUnits;unit++){
  const id=host+(unit?'/unit-'+unit:''),bank=a.area/a.businessUnits>=500
  const guest=visitors.has(a.legacy)||a.type==='hotel'||(a.type==='retail'&&bank)
  rooms.push({id,bank,guest})
  if(bank&&guest)rooms.push({id:id+'/staff',bank:false,guest:false})
}
const results=rooms.map(({id,bank,guest})=>{
  const bucket=draw(id+'/dry')
  const key=guest&&!bank&&draw(id+'/loan')<25
  return {bank,single:!bank,staff:!guest,shared:guest&&!bank,guestBank:guest&&bank,
    wc:bank?3:1,basin:bank?2:1,urinal:bank&&draw(id+'/urinal')<50,
    dryer:bucket>=60,paper:bucket<60||bucket>=90,both:bucket>=90,
    changer:guest&&(bank||draw(id+'/change')<20),key}
})
console.log('Unfitted',results.length,Object.fromEntries(Object.keys(results[0]).map(k=>[k,results.reduce((s,r)=>s+Number(r[k]),0)])))
