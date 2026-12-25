// Run with Node 24 in source. Pass an external directory for the city join.
import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {insideWorld,local} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
const count=(arr,f)=>Object.fromEntries(Object.entries(Object.groupBy(arr,f)).map(([k,v])=>[k,v.length]))
const rows=[...readBuildings('.',true).rows()], semis=rows.filter(r=>r.attributes.type==='semi')
console.log(data.date,data.blocks.length,rows.length,count(rows,r=>r.city),load().filter(i=>i.deps.includes('semi-detached-houses')).map(i=>i.id))
for(const f of ['subtype','unitCount','storeys','era','roof','cladding','cityStyle'])console.log(f,count(semis,r=>r.attributes[f]))
const cases=[]
const fix=n=>+n.toFixed(3)
for(const {attributes:a,anchor,city} of semis){
 const l=plan.layouts.find(l=>l.b.id===a.legacy),b=l.b
 const entries=l.edges.flatMap(e=>homeEntries(b,e).map(d=>[e,d]))
 const inside=!!a.facing&&insideWorld(...a.facing)
 cases.push({id:b.id,p:b.p,holes:b.holes,inside})
 console.log(city,b.id,a.subtype,anchor,a.facing,inside,a.addresses,b.levels,a.unitCount,l.doors.length,entries.length,a.basis.type.confidence)
 if(b.kind==='semidetached_house'&&inside)console.log(b,entries)
}
console.log('fronts',count(cases,r=>r.inside))
const district=[0,1,2].flatMap(i=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+i+'.json')))
console.log(district.filter(r=>/\b(67|69) AHRENS/i.test(JSON.stringify(r.raw))).map(r=>[r.raw,r.buildings]))
if(process.argv[2]){
 const dir=realpathSync(process.argv[2])
 if((dir+sep).startsWith(realpathSync('.')+sep))throw Error('Use external directory')
 writeFileSync(join(dir,'cases.json'),JSON.stringify(cases))
 writeFileSync(join(dir,"blocks.json"),JSON.stringify(data.blocks.map(({id,p,holes,kind,city})=>({id,p,holes,kind,inside:!!city?.front&&insideWorld(...city.front)}))))
}
const l=plan.layouts.find(l=>l.b.id===760622230)
for(const e of l.edges)for(const d of homeEntries(l.b,e)){
 if(d.garage)continue
 for(const v of [0,.5,1,2,3,4,5,6,7,8,9,10,11,12,14]){
  const [x,z]=local(e.x,e.z,e.yaw,d.x,v),y=phys.height(x,z)
  console.log('path',v,[x,y,z].map(fix),insideWorld(x,z),phys.blocked(x,y+.2,z),phys.wet(x,z))
 }
 data.streets.forEach((s,i)=>{if(s.p.some(([x,z])=>Math.hypot(x-e.x,z-e.z)<18))console.log(i,s.type,s.w,s.name,s.p.slice(0,3))})
}
for(const id of [243697039,220798641,243697001,243698121]){
 const layout=plan.layouts.find(l=>l.b.id===id),b=layout.b
 console.log('extra',b,rows.find(r=>r.attributes.legacy===id).attributes.type,layout.doors.length)
 for(const e of layout.edges)for(const d of homeEntries(b,e)){
  console.log('extra entry',e,d, 'colour',b.city.wall.toString(16),'area',fix(Math.abs(b.p.reduce((a,[x,z],i)=>{const [u,v]=b.p[(i+1)%b.p.length];return a+x*v-z*u},0))/2))
  for(const v of [0,.5,1,2,3,4,5,6,7,8,9,10,11,12,14]){
   const [x,z]=local(e.x,e.z,e.yaw,d.x,v),y=phys.height(x,z)
   console.log('path',v,[x,y,z].map(fix),insideWorld(x,z),phys.blocked(x,y+.2,z),phys.wet(x,z))
  }
  data.streets.forEach((s,i)=>{if(s.type==='approach'&&s.p.some(([x,z])=>Math.hypot(x-e.x,z-e.z)<10))console.log(i,s.type,s.w,s.p)})
 }
}
// Regenerate the integration checklist, including offline tools, tests and QA.
const {execFileSync}=await import('node:child_process')
const names='homeEntries|homeFacade|clearSpans|pitchedRoof|cityOutline|CitySkyline|citySkin|roofLift|Architecture|Aerial|city-homes|city-roofs|city-skin|city-skyline|viewCast|walk[.]go'
console.log('Callers and regression surfaces',execFileSync('rg',['-l','-g','*.ts','-g','*.mjs','-g','!**/findings/**','\\b('+names+')\\b','src','tools','tests'],{encoding:'utf8'}).trim().split('\n').sort().join('\n'))
