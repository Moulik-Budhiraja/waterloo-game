import {data,plan,where,interior} from '../../../../tests/world.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'
import {load} from '../../wishlist.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
const item='cafe-and-bakery-interiors'
console.log(data.date,data.blocks.length,data.shops.length,load().filter(x=>x.deps.includes(item)).map(x=>x.id))
console.log(plan.layouts.filter(l=>/caf[eé]|coffee|bakery|bakeshop|espresso|tim hortons|starbucks/i.test(l.b.shop??'')).map(l=>[l.b.id,l.b.shop,l.b.visit]))
for(const id of [39606059,2100330009]){
 const l=where(id),r=interior(l),seats=actions(r).filter(a=>a.seat!==undefined)
 console.log(l.b.shop,r.level,r.y,l.doors.map(d=>d.w),seats.length,approaches(r,seats,.134).filter(a=>a.positions.length).length,approaches(r).map(a=>a.point.product))
}
const screen=JSON.parse(readFileSync(new URL('screen.json',import.meta.url)))
for(const [city,id] of [['Waterloo',3602062154],['Kitchener',3602062153]]){
 const fixed=screen[city]
 const live=process.argv.includes('--live')
 if(live&&process.argv[2]==='--live')throw Error('Pass an output directory before --live')
 const query='[out:json][timeout:60];area('+id+')->.a;(nwr[amenity=cafe](area.a);nwr[shop=bakery](area.a););out meta center;'
 const file=process.argv[2]+'/'+city+'.json'
 if(live)writeFileSync(file,execFileSync('curl',['-fsSL','--max-time','90','https://overpass.openstreetmap.fr/api/interpreter?data='+encodeURIComponent(query)]))
 const d=process.argv[2]?JSON.parse(readFileSync(file)):{
  osm3s:{timestamp_osm_base:fixed.base},
  elements:fixed.rows.map(([type,id,c,b])=>({type,id,tags:{amenity:c?'cafe':undefined,shop:b?'bakery':undefined}}))
 }
 const rows=d.elements
 if(d.remark||!rows.length)throw Error(city+' incomplete')
 const cafes=rows.filter(r=>r.tags.amenity==='cafe'),bread=rows.filter(r=>r.tags.shop==='bakery')
 console.log(city,d.osm3s.timestamp_osm_base,'cafe',cafes.length,'bakery',bread.length,'both',cafes.filter(r=>bread.includes(r)).length,'union',rows.length)
 for(const r of rows.filter(r=>/williams|golden hearth|city caf|hime/i.test(r.tags.name)))console.log(r.type,r.id,r.tags.name,r.tags.amenity,r.tags.shop,r.timestamp)
}
