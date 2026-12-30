import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {reconcile,selection} from '../../../src/things/tables-and-chairs-home/coverage.ts'
import {layout} from '../../../src/things/tables-and-chairs-home/layout.ts'
const read=file=>JSON.parse(readFileSync('public/assets/'+file+'.json'))
export function census(out){
 const {households,people}=read('population'),path='things/building-classification/placements/footprints/'
 const cells=read(path+'manifest').cells.map(({file})=>read(path+file.slice(0,-5)).rows)
 const providers=['dining-rooms-generator','room-furnishing-generator','interior-layout-generator','enterable-interior-runtime','building-occupancy-registry','daily-routine-planner','household-home-routines','pick-up-and-hold','carry-heavy-objects','throw-objects']
 const absent=providers.filter(id=>!existsSync('src/things/'+id+'/thing.ts'))
 function run(reverse){
  const order=a=>reverse?[...a].reverse():a
  const footprints=new Map()
  for(const chunk of order(cells))for(const {id,city,attributes:{unitCount}} of order(chunk)){
   const entry={id:'footprint/'+id,city,unitCount,evidence:'classification'}
   if(footprints.has(id))assert.deepEqual(footprints.get(id),entry)
   footprints.set(id,entry)
  }
  const entries=[...order(households).map(({id,home,members})=>({id:'household/'+id,home,members:members.length,city:'unknown',evidence:'population'})),...footprints.values()]
  const rows=reconcile(entries.map(e=>({...e,request:{},permission:false})),entries.map(e=>e.id))
  assert(rows.every(r=>r.status==='missing-provider'))
  return rows
 }
 const rows=run(false);assert.deepEqual(rows,run(true))
 const stock=rows.filter(r=>r.unitCount>0),students=people.filter(p=>p.duty==='student')
 const totals={households:households.length,members:households.reduce((s,h)=>s+h.members.length,0),students:students.length,studentHomes:new Set(students.map(p=>p.household)).size,linked:households.filter(h=>h.home!=null).map(h=>h.home),footprints:rows.length-households.length,units:stock.reduce((n,r)=>n+r.unitCount,0),positive:stock.length,waterloo:stock.filter(r=>r.city==='Waterloo').length,kitchener:stock.filter(r=>r.city==='Kitchener').length,absent}
 const square=[0,.3,.7,.9,.999].map(u=>selection(()=>u,2,{period:'recent'}).construction)
 assert.deepEqual(square,['wood','laminate','glass','folding','folding'])
 for(const construction of square)assert.equal(layout({kind:'pair',construction}).usable,2)
 writeFileSync(join(out,'census.json'),JSON.stringify({totals,square,rows}))
 console.log(totals,square)
}
