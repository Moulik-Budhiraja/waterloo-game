// Run from the source root with Node 24. This reads the committed map, not a live roster.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {grounds} from '../../../../src/things/sports-rules/grounds.ts'
import {indoorCourts,rinkSheet} from '../../../../src/park-club-plan.ts'
import {tennisCourts} from '../../../../src/park-plan.ts'

const data=file=>JSON.parse(readFileSync(file,'utf8'))
const {blocks,date}=data('public/assets/campus.json')
const {rows}=data('tools/things/landmark-register/city.json')
const id='private-club-access'
const dependants=load().filter(item=>item.deps.includes(id)).map(item=>item.id)
const names=['Waterloo Tennis Club','KW Granite Club','University Club','Deer Ridge Golf Club','Westmount Golf & Country Club']
console.log('Consumers',dependants.join(', '))
console.log('Campus',date,blocks.length)
for(const b of blocks.filter(b=>names.includes(b.name)))console.log(b.id,b.name,b.levels,JSON.stringify(b.entries))
for(const r of rows.filter(r=>names.includes(r.name)||r.items?.some(item=>dependants.includes(item))))
  console.log(r.city,r.name,r.host,r.id)
const candidates=grounds.filter(g=>g.sports.some(s=>['tennis','curling','golf'].includes(s)))
console.log('Grounds',grounds.length,'candidates',candidates.length)
for(const [owner,list] of Object.entries(Object.groupBy(candidates,g=>g.owner)))
  console.log(owner,list.length,list.map(g=>g.id).join(', '))
console.log('Outdoor, indoor, sheets',tennisCourts.length,indoorCourts.length,rinkSheet.length)
for(const [index,court] of tennisCourts.entries()){
  const key='park-tennis-'+(index+1)
  const matches=candidates.filter(g=>g.id===key)
  if(matches.length!==1){
    console.log(key,'ambiguous or missing',matches.length)
    continue
  }
  const {x,z}=matches[0].place
  console.log(key,'centre separation in metres',Math.hypot(x-court.x,z-court.z).toFixed(6))
}
