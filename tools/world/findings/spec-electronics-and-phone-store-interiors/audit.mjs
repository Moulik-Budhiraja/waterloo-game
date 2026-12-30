// Run from source. --live refreshes the TSV on stdout. Diagnostics go to stderr.
// Coordinates and feature IDs © OpenStreetMap contributors, ODbL.
// https://www.openstreetmap.org/copyright
import {readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {point} from '../../../elevation.mjs'
import {data,where,interior,plan} from '../../../../tests/world.mjs'
import {insideWorld,inRing} from '../../../../src/geo.ts'
import {actions,approaches} from '../../../../tests/activity.mjs'

const item='electronics-and-phone-store-interiors',list=load()
const log=console.error
const shops=data.shops.filter(s=>where(s.id))
const hits=shops.filter(s=>/phone|wireless|mobile|electronics|computer/i.test(s.name))
const r=interior(where(2100280103))
log({date:data.date,shops:data.shops.length,visitable:shops.length,hits:hits.map(s=>s.name),
  doorWidths:r.l.doors.map(d=>d.w),level:r.level,floor:r.y,bounds:r.bounds,
  service:approaches(r).map(a=>[a.point.label,a.centre,a.positions.length]),
  seats:actions(r).filter(a=>a.seat!==undefined).length,products:actions(r).filter(a=>a.product).length,
  deps:list.find(i=>i.id===item).deps.map(k=>[k,existsSync('src/things/'+k+'/thing.ts')]),
  consumers:list.filter(i=>i.deps.includes(item)).map(i=>i.id)})
const columns='baseUTC relation feature version editedUTC shop east_m south_m'.split(' ')
const mode=process.argv[2]
if(mode==='--live'||mode==='--snapshot'){
  console.log(columns.join('\t'))
  for(const city of [2062154,2062153]){
    const q='[out:json][timeout:55];area(360'+city+')->.city;nwr[shop~"^(mobile_phone|electronics|computer)$"](area.city);out meta center;'
    const res=JSON.parse(mode==='--live'?execFileSync('curl',['-fsSG','--max-time','65','https://overpass.openstreetmap.fr/api/interpreter','--data-urlencode','data='+q]):readFileSync(process.argv[3]+'/'+city+'.json'))
    assert(!res.remark&&res.elements.length)
    for(const e of res.elements){
      const pos=e.center??e
      console.log([res.osm3s.timestamp_osm_base,city,e.type+'/'+e.id,e.version,e.timestamp,e.tags.shop,...point(pos.lon,pos.lat)].join('\t'))
    }
  }
}else{
  const [header,...lines]=readFileSync(new URL('leads.tsv',import.meta.url),'utf8').trim().split('\n')
  assert.equal(header,columns.join('\t'))
  const rows=lines.map(l=>l.split('\t'))
  assert.equal(new Set(rows.map(a=>a[2])).size,rows.length)
  for(const group of ['2062154','2062153','both']){
    const batch=rows.filter(a=>group==='both'||a[1]===group)
    const counts=['mobile_phone','electronics','computer'].map(k=>batch.filter(a=>a[5]===k).length)
    assert.equal(counts.reduce((a,b)=>a+b,0),batch.length)
    log(group,counts,batch.length)
  }
  const inside=rows.filter(a=>insideWorld(+a[6],+a[7]))
  log('inside',inside.length)
  for(const row of inside){
    const [x,z]=row.slice(6).map(Number)
    log(row[2],x,z,plan.at(x,z)?.b.id,data.shops.filter(s=>inRing(x,z,s.p)).map(s=>s.name))
  }
}
