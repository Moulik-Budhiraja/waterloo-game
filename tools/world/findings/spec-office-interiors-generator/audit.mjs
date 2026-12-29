// Run with Node 24 from the shared source. No generated or inferred tenants.
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {plan,venues,phys} from '../../../../tests/world.mjs'
import {officeId,officePoint,officeSill} from '../../../../src/west-office-plan.ts'
import {layout} from '../../../../src/things/office-furniture/index.ts'
import {select} from '../../../../src/things/office-furniture/programme.ts'
import {candidate,catalogue} from '../../../../src/things/home-electronics/index.ts'

const read=file=>JSON.parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+file))
const {cells,revision,coverage}=read('manifest.json')
const rows=cells.flatMap(c=>read(c.file).rows),index=new Map()
for(const r of rows){
  if(index.has(r.id))assert.deepEqual(r,index.get(r.id))
  index.set(r.id,r)
}
const offices=[...index.values()].filter(r=>r.attributes.condition==='standing'&&r.attributes.type==='office')
const count=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,key)).map(([k,v])=>[k,v.length]))
const match=(list,id)=>list.find(l=>l.b.id===id)
const consumers=load().filter(i=>i.deps.includes('office-interiors-generator')).map(i=>i.id).sort()
console.log({revision,coverage:coverage.map(c=>[c.city,c.state]),rows:rows.length,unique:index.size,
  listed:offices.length,cities:count(offices,r=>r.city),types:count(offices,r=>r.attributes.basis.type.confidence),
  layouts:offices.filter(r=>match(plan.layouts,r.attributes.legacy)).length,
  visits:offices.filter(r=>match(venues,r.attributes.legacy)).map(r=>r.attributes.name),
  west:match(plan.layouts,officeId)?.b.levels,consumers:consumers.length,ids:consumers,
  installed:['shop-layout-generator','commercial-unit-tenancy','office-furniture','home-electronics'].filter(id=>existsSync('src/things/'+id+'/thing.ts'))})
const old=phys.walkY
try{
  phys.walkY=officeSill
  for(const u of [10,11.9,12.4]){
    const [x,z]=officePoint(u,2),y=phys.height(x,z)
    console.log('Westmount',u,x,y,z,phys.blocked(x,y+.114,z,.294,1.615))
  }
}finally{phys.walkY=old}
for(const p of [{kind:'bench',bays:3,opposed:true},{kind:'cubicle',bays:3},{kind:'table'},{kind:'reception'}]){
  const items=layout(p)
  console.log(p.kind,items.length,count(items,r=>r.kind))
}
const buckets=Array.from({length:100},(_,i)=>i)
for(const era of [29,30])console.log('era',era,count(buckets,i=>select(era,i,i).desk),count(buckets,i=>select(era,i,i).finish))
for(const model of ['monitor','keyboard','mouse','notebook','tower']){
  const patch={width:600,depth:250,rating:10000,vent:50,bend:25,cable:2000,approved:true}
  console.log(model,catalogue[model].size,candidate(model,patch))
}
console.log('six stations plus meeting and reception, furniture',
  layout({kind:'bench',bays:3,opposed:true}).length+layout({kind:'table'}).length+layout({kind:'reception'}).length)
console.log('full set per worker', ['monitor','keyboard','mouse','tower'].reduce((a,k)=>a+catalogue[k].grams,0),'grams')
