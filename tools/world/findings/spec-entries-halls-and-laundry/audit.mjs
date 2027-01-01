// Run with Node 24 from source. Count facade evidence separately from possible demand.
import {readFileSync,existsSync} from 'node:fs'
import {plan} from '../../../../tests/world.mjs'
import {homes,homeEntries} from '../../../../src/city-homes.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=file=>parse(readFileSync('public/assets/'+file,'utf8'))
const {households}=read('population.json')
const facades=plan.layouts.filter(l=>homes.has(l.b.city?.style)).map(({b,edges})=>{
  const doors=edges.flatMap(edge=>homeEntries(b,edge))
  const garage=doors.filter(d=>d.garage).length
  return {garage,front:doors.length-garage}
})
const sum=(rows,f)=>rows.reduce((n,r)=>n+f(r),0)
const root='things/building-classification/placements/footprints/'
const buildings=new Map()
for(const {file} of read(root+'manifest.json').cells){
  for(const row of read(root+file).rows)buildings.set(row.id,row)
}
const units=[...buildings.values()].filter(b=>b.attributes.unitCount>0)
const cities=Object.groupBy(units,b=>b.city)
console.log({
  facades:facades.length,front:sum(facades,b=>b.front),garage:sum(facades,b=>b.garage),
  both:facades.filter(b=>b.front&&b.garage).length,
  garageOnly:facades.filter(b=>!b.front&&b.garage).length,
  classification:buildings.size,
  byCity:Object.fromEntries(Object.entries(cities).map(([city,list])=>
    [city,{records:list.length,units:sum(list,b=>b.attributes.unitCount)}])),
  households:households.length,linked:households.filter(h=>h.home!=null).length,
  members:sum(households,h=>h.members.length),
  twoPlaceTrays:sum(households,h=>Math.ceil(h.members.length/2)),
  consumers:load().filter(i=>i.deps.includes('entries-halls-and-laundry')).map(i=>i.id).sort(),
  missing:['room-furnishing-generator','interior-finish-palettes','plumbing-fixtures']
    .filter(id=>!existsSync('src/things/'+id+'/thing.ts'))
})
