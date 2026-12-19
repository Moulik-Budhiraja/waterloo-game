// From the source root, run node tools/world/findings/spec-navigation/audit.mjs.
import {data,venues,plan,interior,phys} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {Traffic} from '../../../../src/traffic.ts'
import {itinerary} from '../../../../src/shift.ts'
import {load} from '../../wishlist.mjs'

const countBy=(items,key)=>Object.fromEntries(Object.entries(Object.groupBy(items,key)).map(([name,rows])=>[name,rows.length]))
const {streets,drives}=data
const {lanes}=new Traffic(phys)
const foot=streets.filter(s=>s.type==='foot')
const levels=venues.flatMap(l=>storeys(l).map(k=>[l,k]))
let stairs=0,elevators=0,served=0
for(const [l,k] of levels){
  const r=interior(l,k)
  stairs+=r.stairs.length
  elevators+=r.elevators.length
  served+=Number(!!r.lift)
}
const road=lanes[9],branch=lanes[16]
const stop=road.line.stops.findIndex(([s])=>s===874.3)
let a=0,b=32
for(let i=0;i<50;i++){
  const m=(a+b)/2
  if(branch.at(m)[1]<-256)b=m
  else a=m
}
console.log(JSON.stringify({
  date:data.date,tiles:data.tiles.length,streets:streets.length,types:countBy(streets,s=>s.type),
  footCross:foot.filter(s=>s.cross).length,footSky:foot.filter(s=>s.sky).length,
  drives:drives.length,points:drives.flatMap(d=>d.p).length,from:drives.filter(d=>d.from).length,
  next:drives.filter(d=>d.next).length,loops:lanes.filter(l=>l.loop).length,
  stops:countBy(drives.flatMap(d=>d.stops),s=>s[1]),signals:data.streetPlan.signals.length,
  venues:venues.length,doors:venues.flatMap(l=>l.doors).length,levels:levels.length,stairs,elevators,served,
  passages:plan.paths.length,busLegs:itinerary(drives).length,
  university:{stop:road.line.stops[stop],entry:road.entries[stop],turn:road.turns.find(t=>t.to===16)},
  phillip:{cut:b,point:branch.at(b),goal:branch.at(32)},
  consumers:load().filter(i=>i.deps.includes('navigation')).map(i=>i.id)
},null,2))
