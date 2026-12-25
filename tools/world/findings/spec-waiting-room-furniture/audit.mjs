// Node 24, from source. Count registered actions separately from drawn chairs.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {data,interior,phys,venues} from '../../../../tests/world.mjs'
import {actions,rowRoutes,approaches} from '../../../../tests/activity.mjs'
import {seats,approaches as outside} from '../../../survey/seat-check.mjs'
import {officeSeats} from '../../../../src/west-office-lobby.ts'
import {officePoint} from '../../../../src/west-office-plan.ts'
import {SHORE} from '../../../../src/shops-west-plan.ts'
import {sites} from '../../../../src/things/banking-and-cards/coverage.ts'
import {storeys} from '../../../../src/levels.ts'
const icons=[...readFileSync('src/things/map-icon-set/campus.ts','utf8').matchAll(/\[(\d+),"(clinic|dental)",/g)].map(m=>+m[1])
console.log('consumers',load().filter(i=>i.deps.includes('waiting-room-furniture')).map(i=>i.id))
console.log('counters',Object.entries(Object.groupBy(sites.filter(s=>s.counter),s=>s.city)).map(([k,v])=>[k,v.length]))
console.log('shops',data.shops.length,data.shops.filter(s=>/clinic|dental|auto|garage|vet|medical|insurance/i.test(s.name)).map(s=>s.name))
const west=officeSeats.map(([u,v])=>{
 const [x,z]=officePoint(u,v)
 return seats.find(q=>Math.hypot(q.x-x,q.z-z)<.001)
})
for(const s of outside(west)){
 const [x,z]=s.approach,h=phys.height(x,z)
 console.log('West',s.x,s.z,s.distance,x,h,z,'350 mm blocked',phys.blocked(x,h+.114,z,.35,1.8))
}
let floors=0,zoned=0
const census=[]
for(const l of venues)for(const level of storeys(l)){
 floors++
 const r=interior(l,level)
 const points=actions(r)
 const qs=points.filter(q=>q.seat!==undefined)
 const zones=r.zones.filter(z=>/waiting|reception|^The Centre$/i.test(z.name))
 if(zones.length)zoned++
 if(zones.length)console.log('zone',l.b.id,l.b.ref,l.b.shop,level,zones.map(z=>z.name))
 if(level!==1||!['HS','WEI','NH'].includes(l.b.ref)&&![...icons,SHORE,2100280101].includes(l.b.id))continue
 const rows=rowRoutes(r,qs,.18)
 const reached=rows.filter(q=>q.positions.length)
 census.push({id:l.b.id,name:l.b.shop||l.b.ref,level,points:qs.length,direct:reached.filter(q=>!q.via.length).length,via:reached.filter(q=>q.via.length).length,miss:rows.length-reached.length,patrons:r.patrons.length})
 if(['HS','WEI','NH'].includes(l.b.ref)){
  const subset=rows.filter(({centre:[u,v]})=>l.b.ref==='HS'?Math.abs(u)<5&&v>=-10&&v<=-6:l.b.ref==='WEI'?u>29&&u<33&&v<5:Math.hypot(u+221.121,v-212.482)<9)
  console.log(l.b.ref,'subset',subset.length,subset.filter(q=>q.positions.length).length,subset.filter(q=>q.via.length).length)
  if(l.b.ref==='HS'){
   console.log('HS west',rows.filter(({centre:[u,v]})=>u< -11&&u> -18&&v>=-26&&v< -20).length)
   console.log('ticket',approaches(r,points.filter(p=>p.clinic)).map(q=>[q.centre,q.positions[Math.floor(q.positions.length/2)]]))
  }
 }
}
console.table(census)
console.log({floors,zoned,points:census.reduce((n,q)=>n+q.points,0)})
console.log('fixture counts and cost')
for(const [family,b,c,t,m] of [['clinic',2,2,2,1],['garage',0,4,1,0],['service',3,1,1,1],['office',0,5,2,0]]){
 console.log(family,{seats:3*b+c,objects:b+c+3*t+2+m,tris:b*3600+c*1500+t*1200+3200+400+m*1800})
}
