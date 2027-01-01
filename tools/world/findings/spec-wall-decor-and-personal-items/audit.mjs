// Count source inputs separately. A footprint is not an occupied room.
import {existsSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=file=>parse(readFileSync(file,'utf8'))
const {people,households}=read('public/assets/population.json')
const id='wall-decor-and-personal-items',items=load()
const root='public/assets/things/building-classification/placements/footprints/'
const {revision,cells}=read(root+'manifest.json'),buildings=new Map()
for(const cell of cells)for(const row of read(root+cell.file).rows)buildings.set(row.id,row)
const residential=[...buildings.values()].filter(b=>b.attributes.unitCount>0)
console.log('footprint revision',revision,'unique',buildings.size)
for(const [city,rows] of Object.entries(Object.groupBy(residential,r=>r.city)))
  console.log(city,'positive counts',rows.length,'units',rows.reduce((n,r)=>n+r.attributes.unitCount,0))
console.log('households',new Set(households.map(h=>h.id)).size,'people',new Set(people.map(p=>p.id)).size,
  'ages 13-17',people.filter(p=>p.age>=13&&p.age<=17).length,'home links',households.filter(h=>h.home!=null).map(h=>h.home))
console.log('consumers',items.filter(row=>row.deps.includes(id)).map(row=>row.id))
for(const name of [id,...items.find(row=>row.id===id).deps,'home-lighting-fixtures','kitchen-appliances','bedrooms-generator','entries-halls-and-laundry'])
  console.log(name,existsSync('src/things/'+name+'/thing.ts'))

const {calendarBook,resolve}=await import('../../../../src/things/game-clock/calendar.ts')
const book=calendarBook()
for(const date of ['2026-12-19','2026-12-31','2027-01-01','2028-02-29']){
  const day=book.at(resolve(date,720)[0],'uw')
  const first=book.at(resolve(date.slice(0,8)+'01',720)[0],'uw')
  console.log(date,'weekday of first',first.dayOfWeek,'cell',first.dayOfWeek+day.day-1)
}
const {apertures,through}=await import('../../../../src/things/night-light-rendering/occlusion.ts')
const wall={a:[-3,6],b:[3,6],base:0,top:3}
const pane={a:[-2,6],b:[2,6],base:.6,top:2.6}
const glazed={...wall,apertures:apertures(wall,[pane])}
const face={x:0,y:1.5,z:.028},eye={x:0,y:1.5,z:11}
console.log('open sight through pane, opaque wall, missed aperture',
  through(face,eye,glazed),through(face,eye,wall),through(face,{...eye,x:5},glazed))
