// Run with Node 24 from the game root. Only reads the shared map products.
import {readFileSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
const count=(items,fn)=>Object.fromEntries(Object.entries(Object.groupBy(items,fn)).map(([k,v])=>[k,v.length]))
const rows=[...readBuildings('.',true).rows()]
const homes=rows.filter(r=>r.attributes.type==='detached')
console.log(data.date,data.blocks.length,rows.length,count(rows,r=>r.city),count(rows,r=>r.attributes.type),count(homes,r=>r.attributes.era))
console.log('explicit',rows.filter(r=>/worker|factory.house/i.test(r.attributes.style)).length,
 'consumers',load().filter(i=>i.deps.includes('house-factory-worker-houses')).map(i=>i.id))
const heritage=[0,1,2].flatMap(i=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+i+'.json')))
console.log('register',heritage.length)
for(const r of heritage.filter(r=>/HILDA PL|231 VICTORIA ST N|61 ELLEN ST W/.test(r.raw.HERITAGE_ADDRESS)||/worker/i.test([r.raw.STYLE,r.raw.EXTERIOR_DESCRIPTION,r.raw.ASSOCIATIVE_VALUE].join(' '))))
 console.log(r.id,r.raw.HERITAGE_ADDRESS,r.buildings,r.point,r.raw.STYLE,r.raw.YEAR_BUILT,r.raw.PRESENT_USE)
const fix=n=>+n.toFixed(3)
for(const id of [243697028,243697069,243697074]){
 const l=plan.layouts.find(l=>l.b.id===id)
 if(!l)continue
 console.log(l.b,l.doors.length,rows.find(r=>r.attributes.legacy===id)?.attributes.style)
 for(const e of l.edges)for(const d of homeEntries(l.b,e)){
  console.log('entry',d,e.x,e.z,e.yaw,e.length,insideWorld(e.x,e.z))
  if(id!==243697069)continue
  for(const v of [0,.5,1,1.8,2.4,3,4,5,6,8,10,12]){
   const [x,z]=local(e.x,e.z,e.yaw,d.x,v),y=phys.height(x,z)
   console.log('path',v,[x,y,z].map(fix),phys.blocked(x,y+.2,z),phys.wet(x,z))
  }
  data.streets.forEach((s,i)=>{if(s.p.some(([x,z])=>Math.hypot(x-e.x,z-e.z)<10))console.log(i,s.type,s.w,s.name,s.p.slice(0,3))})
 }
}
const targets=new Set(heritage.filter(r=>r.aliases.some(a=>/HILDA PL|231 VICTORIA ST N/.test(a))).flatMap(r=>r.buildings))
console.log('register building IDs',targets.size,'joined',rows.filter(r=>r.aliases.some(a=>a.source==='kitchener'&&targets.has(Number(a.feature)))).length)
console.log('Kitchener rows',rows.filter(r=>r.city==='Kitchener').map(r=>[r.id,r.attributes.style]))
console.log('detached era basis',count(homes,r=>r.attributes.basis.era.confidence))
console.log('detached cladding basis',count(homes,r=>r.attributes.basis.cladding.confidence))
console.log('map homes',count(data.blocks.filter(b=>b.city?.style==='home'),b=>b.levels))
const path=data.streets[6263]
console.log('path type',path.surface,path.w)
for(const [x,z] of path.p){
 const y=phys.height(x,z)
 console.log('turn',x,z,fix(y),phys.blocked(x,y+.2,z),phys.wet(x,z))
}
