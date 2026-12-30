// Run from the synchronized source root. These are inputs, before public filtering and identity joins.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {network} from '../../../../src/things/grt-network-and-timetables/index.ts'
import {listings} from '../../../../src/things/phone-network-and-numbers/directory.ts'
import {rail} from '../../../../src/ion-day.ts'
import {load} from '../../wishlist.mjs'

const json = file => JSON.parse(readFileSync(file,'utf8'))
const read = path => json('public/assets/things/'+path+'.json')
const counts = (rows,field) => Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r[field])).map(([key,group])=>[key,group.length]))
for(const key of ['campus-building-registry/placements/places','campus-building-registry/placements/entrances','landmark-register/placements/sites']){
  const {counts:{city,total,variant}}=read(key+'/manifest')
  console.log(key,{total,city,variant})
}
const {revision}=read('landmark-register/placements/sites/manifest')
const {records}=read('landmark-register/'+revision)
console.log('places',records.length,counts(records,'city'))
for(const [city,number,street] of [['Waterloo','550','King Street North'],['Kitchener','300','King Street East']]){
  const rows=records.filter(r=>r.city===city&&r.address.number===number&&r.address.street===street)
  console.log(city,number,street,rows.length,rows.slice(0,2).map(r=>r.name))
}
console.log('branches',listings.size,[...listings].filter(([,name])=>name==='Now Tea'))
console.log('room release',read('campus-room-registry/release'))
const {engineering}=json('tools/things/campus-room-registry/directory-rooms.json')
console.log('engineering',engineering.length,engineering.filter(([b,,n])=>b==='E2'&&n.startsWith('3418')))
const prefix='grt-network-and-timetables/'
const packs=read(prefix+'index').map(({digest})=>JSON.parse(gunzipSync(readFileSync('public/assets/things/'+prefix+digest+'.bin'))))
const g=network(packs),date='2026-12-24',t=Date.parse(date+'T08:16:00-05:00')
console.log('feed',packs.map(p=>[p.meta.first,p.meta.last,Object.keys(p.routes).length,Object.keys(p.stops).length,new Set(p.patterns.flatMap(p=>p[4])).size]))
console.log(date,g.stops(null,date).length,g.station('UW',t).bays.map(b=>b.stop_id))
console.log('route 13',g.departures('1262',t,t+3600000).filter(c=>c.route==='13').map(c=>[c.trip,(c.departure-t)/1000,...g.trip(c.trip,date).slice(1,2).map(n=>[n.stop,(n.arrival-t)/1000])]))
console.log('rail example',rail[0].find(r=>r[2]>=29760))
console.log('consumers',load().filter(x=>x.deps.includes('maps-app-backend')).map(x=>x.id))
const campus=json('public/assets/campus.json')
console.log('campus',campus.date,{
  blocks:campus.blocks.length,identified:campus.blocks.filter(b=>b.name||b.ref||b.shop).length,
  shops:campus.shops.length,foods:campus.foods.length,rooms:campus.rooms.length,
  areas:campus.areas.filter(a=>a.name).length,streets:campus.streets.filter(a=>a.name).length,
  cycleways:campus.streets.filter(a=>a.type==='bike').length,racks:campus.props.filter(p=>p[2]==='rack').length
})
const {readFamily}=await import('../../../things/placement-data/cli.mjs')
console.log('E2',readFamily('campus-building-registry','places').rows().filter(r=>r.attributes.code==='E2').map(r=>[r.attributes.name,r.anchor]))
const {partition}=await import('../../../things/navigation/pack.mjs')
const {lanes}=await import('../../../things/navigation/lanes.mjs')
const networkPages=partition(campus.streets,campus.streetPlan.signals)
lanes(campus,networkPages)
const edges=[...networkPages.values()].flat()
for(const [id,speed] of [['streets:232:6:17851:1',1.33],['streets:2634:1:0:1',5.55],['drive:42:106756:6',Infinity]]){
  const edge=edges.find(e=>e.id===id)
  if(!edge){console.log('missing dated control',id);continue}
  const metres=Math.hypot(edge.b[0]-edge.a[0],edge.b[1]-edge.a[1])
  const pace=Math.min(edge.limit??Infinity,speed)
  console.log(id,edge.kind,edge.name,edge.a,edge.b,edge.support,metres,pace,metres/pace)
}
