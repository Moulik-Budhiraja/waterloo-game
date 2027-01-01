// Run in source. Optionally pass a saved ArcGIS response, or --live to refresh.
import {readFileSync,existsSync} from 'node:fs'
import {Ray,Vector3} from 'three'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {data,where,interior} from '../../../../tests/world.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=f=>parse(readFileSync(f,'utf8'))
const dir='public/assets/things/building-classification/placements/footprints/'
const {cells,revision,coverage}=read(dir+'manifest.json')
const rows=new Map()
for(const c of cells)for(const r of read(dir+c.file).rows){
  if(rows.has(r.id))assert.deepEqual(r,rows.get(r.id))
  rows.set(r.id,r)
}
const population=read('public/assets/population.json')
const hosts=[...rows.values()].filter(r=>r.attributes.condition==='standing'&&r.attributes.businessUnits>0)
const visit=data.shops.filter(s=>data.blocks.find(b=>b.id===s.id).visit)
console.log({revision,coverage:coverage.map(c=>[c.city,c.state]),footprints:rows.size,
  hosts:Object.fromEntries(Object.entries(Object.groupBy(hosts,r=>r.city)).map(([k,v])=>[k,v.length])),
  units:hosts.reduce((a,r)=>a+r.attributes.businessUnits,0),
  matched:data.shops.filter(s=>hosts.some(h=>h.attributes.legacy===s.id)).length,
  shops:data.shops.length,visitable:visit.length,unvisited:data.shops.filter(s=>!data.blocks.find(b=>b.id===s.id).visit).map(s=>s.name),
  households:population.households.length,people:population.people.length,homes:population.households.filter(h=>h.home).length,
  laundryFields:population.households.filter(h=>Object.keys(h).some(k=>/laundr|washer/i.test(k))).length,
  consumers:load().filter(i=>i.deps.includes('service-shop-interiors')).map(i=>i.id),
  installed:load().find(i=>i.id==='service-shop-interiors').deps.filter(id=>existsSync('src/things/'+id+'/thing.ts'))})
const terms=/laundr|dry clean|copy shop|print|tailor|repair|cobbler|shoe|wireless|money mart|cash money|test page|ringtone|weigh a parcel|dryer|washer/i
for(const s of visit){
  const r=interior(where(s.id))
  const targets=actions(r).filter(a=>terms.test(a.label))
  if(terms.test(s.name)||targets.length)console.log(s.id,s.name,r.y,approaches(r,targets).map(({point,positions})=>[point.label,positions.length]))
}
if(process.argv[2]){
  const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Directory/FeatureServer/0/query?where=1%3D1&returnGeometry=false&outFields=ID,COMPANY_NAME,UNIT,STREET_NUMBER,STREET_NAME,PRIMARY_NAICS,SECONDARY_NAICS&f=json'
  const result=process.argv[2]==='--live'?await (await fetch(url)).json():read(process.argv[2])
  assert(!result.exceededTransferLimit)
  const all=result.features.map(f=>f.attributes)
  assert.equal(new Set(all.map(a=>a.ID)).size,all.length)
  const candidates=all.filter(r=>/laund|dry clean|cleaners|tailor|alteration|shoe repair|phone repair|money mart|cash money|print|copy/i.test(r.COMPANY_NAME))
  console.log(all.length,candidates.length,candidates.map(r=>r.ID).sort((a,b)=>a-b))
}

// Independent geometric test. Intersect only the actual authored opaque room mesh.
// Reproduce live.ts's generic use height and project()'s shoulder, in room space.
const room=interior(where(555850423))
const copier=approaches(room).find(row=>row.point.label==='Print a test page')
const [u,v]=copier.centre
const aim=new Vector3(u,.922,v)
const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
const {positions,indices}=room.m
let blocked=0,tray=0,top=0
for(const [x,z] of copier.positions){
  const start=new Vector3(x,1.374,z)
  const ray=new Ray(start,aim.clone().sub(start).normalize())
  let nearest=start.distanceTo(aim)
  let first
  for(let i=0;i<indices.length;i+=3){
    a.fromArray(positions,3*indices[i])
    b.fromArray(positions,3*indices[i+1])
    c.fromArray(positions,3*indices[i+2])
    if(ray.intersectTriangle(a,b,c,false,hit)&&start.distanceTo(hit)<nearest){
      nearest=start.distanceTo(hit)
      first=hit.clone()
    }
  }
  if(!first)continue
  blocked++
  if(Math.abs(first.x-u)<=.438001&&Math.abs(first.z-(v-.135))<=.231001&&Math.abs(first.y-.938)<=.015501){
    tray++
    if(Math.abs(first.y-.9535)<1e-6)top++
  }
}
console.log({shoulderRays:copier.positions.length,opaqueIntersections:blocked,firstOnTray:tray,firstAtTrayTop:top})
