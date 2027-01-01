// From the source root with Node 24. Candidate capacities only.
import {readFileSync} from 'node:fs'
import {plan,data,where,interior,navigation} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {homes} from '../../../../src/city-homes.ts'
import {local,inRing} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=name=>parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+name))
const raw=read('manifest.json').cells.flatMap(c=>read(c.file).rows)
const rows=[...new Map(raw.map(r=>[r.id,r])).values()]
const layouts=new Map(plan.layouts.map(l=>[l.b.id,l]))
const probes=rows.map(({city,attributes:a,id})=>{
 const l=layouts.get(a.legacy),b=l?.b
 const fronts=!b?.city||homes.has(b.city.style)?[]:l.edges.flatMap((e,i)=>{
   const d=lobbyDoor(b,e)
   if(!d)return []
   const p=v=>local(e.x,e.z,e.yaw,d.x,v)
   return [{i,yaw:e.yaw,width:d.w,centre:p(0),grade:plan.terrain.at(...p(.162))}]
 })
 return {id,city,type:a.type,key:a.legacy,condition:a.condition,units:a.unitCount,levels:b?.levels,
   entrances:a.entrances?.length??0,visit:!!b?.visit,layout:!!l,doors:l?.doors.length??0,fronts}
})
console.log(data.date,raw.length,rows.length,layouts.size)
const sum=(rs,f)=>rs.reduce((n,r)=>n+f(r),0)
const count=(rs,f)=>rs.filter(f).length
function show(k,rs){
 console.log(k,JSON.stringify({n:rs.length,layouts:count(rs,r=>r.layout),points:sum(rs,r=>r.entrances),
   withPoints:count(rs,r=>r.entrances),doors:sum(rs,r=>r.doors),visits:count(rs,r=>r.visit),
   fronts:sum(rs,r=>r.fronts.length),withFronts:count(rs,r=>r.fronts.length),both:count(rs,r=>r.doors&&r.fronts.length),
   units:sum(rs,r=>r.units),max:rs.reduce((n,r)=>Math.max(n,r.units),0),banks:sum(rs,r=>Math.ceil(r.units/24)),
   modules:sum(rs,r=>Math.ceil(r.units/48)),over50:count(rs,r=>r.units>50),small:count(rs,r=>r.units<=24),medium:count(rs,r=>r.units>24&&r.units<=48),large:count(rs,r=>r.units>48)}))
}
for(const [k,rs] of Object.entries(Object.groupBy(probes,r=>['apartment','student-residence'].includes(r.type)?
 [r.city,r.type,r.condition,r.units<2?'0-1':'2+'].join('/'):'other')))show(k,rs)
for(const r of probes.filter(r=>r.type==='apartment'&&r.condition==='standing'&&r.units>1)){
 if([565144326,553423731,957225261,218039702].includes(r.key)||!r.layout||r.doors||r.visit)console.log(JSON.stringify(r))
}
for(const r of probes.filter(r=>r.type==='student-residence'&&r.visit))console.log(r.key,layouts.get(r.key).b.name)
const l=layouts.get(565144326),d=probes.find(r=>r.key===l.b.id).fronts[0]
console.log('Lester',l.b.h,l.b.base,l.edges[d.i].length,[-4,4].flatMap(u=>[.01,11].map(v=>inRing(...local(...d.centre,d.yaw,u,-v),l.b.p))))
for(const id of [270412928,2100256003,555850423]){
 const l=where(id),r=interior(l),nav=navigation(r,.151),list=actions(r)
 console.log(id,r.level,r.y,r.h,r.bounds,l.doors.length,nav.targets.map(p=>nav.component(p,.296)),
  nav.components[nav.main],list.filter(a=>a.seat!==undefined).length,list.filter(a=>/mail|parcel|letter/i.test(a.label)).map(a=>a.label))
}
console.log('consumers',load().filter(t=>t.deps.includes('apartment-lobbies-and-mailrooms')).map(t=>t.id))
