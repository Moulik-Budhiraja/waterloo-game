// Evidence only. Run from the source root with Node 24.
import {readFileSync,globSync} from 'node:fs'
import assert from 'node:assert/strict'
import {data,plan,interior,where} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {garagePoint,loftStop,loftMin,loftMax,loftY,entranceY} from '../../../../src/west-heights-plan.ts'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=f=>parse(readFileSync(f,'utf8'))
const path='public/assets/things/building-classification/placements/footprints/'
const m=read(path+'manifest.json')
const rows=m.cells.flatMap(c=>read(path+c.file).rows)
const byID=new Map()
for(const r of rows){
  if(byID.has(r.id))assert.deepEqual(byID.get(r.id),r)
  byID.set(r.id,r)
}
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,g])=>[k,g.length]))
const all=[...byID.values()]
const a=all.filter(r=>r.attributes.type==='apartment')
const layouts=new Map(plan.layouts.map(l=>[l.b.id,l]))
const layout=r=>layouts.get(r.attributes.legacy)
console.log(data.date,m.revision,rows.length,all.length,m.coverage.map(c=>[c.city,c.state]))
console.log('apartments',a.length,counts(a,r=>r.city),counts(a,r=>r.attributes.condition))
console.log('other apartments',all.filter(r=>r.attributes.type!=='apartment'&&(r.attributes.subtype==='apartments'||r.attributes.uses.includes('apartments'))).length)
console.log('classified levels',counts(a,r=>r.attributes.storeys),'layout doors',counts(a,r=>layout(r)?.doors.length))
for(const city of ['Waterloo','Kitchener']){
  const s=a.filter(r=>r.city===city&&r.attributes.condition==='standing').sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  console.log(city,s.length,'layout levels',counts(s,r=>layout(r)?.b.levels??'offline'),
    'layout disagreements',s.filter(r=>layout(r)&&layout(r).b.levels!==r.attributes.storeys).length,
    'visit',s.filter(r=>layout(r)?.b.visit).length)
  console.log('blind schedule only',counts(s,r=>Number.parseInt(r.id.split('-').at(-1),10)%4))
  for(const r of s)if(!layout(r)||[218039702,43325843].includes(r.attributes.legacy))
    console.log(r.id,r.attributes.storeys,r.attributes.unitCount,r.attributes.basis.storeys.reason,layout(r)?.b.levels,layout(r)?.doors.length)
}
for(const name of ['JRF','MKV']){
  const l=where(name),r=interior(l)
  console.log(name,l.b.id,l.doors.length,r.level,r.y,r.h,!!r.lift,r.stairs.length,actions(r).filter(p=>p.label==='Start the dryer').length)
}
console.log('Heights rise, width, end',loftY-entranceY,loftMax-loftMin,garagePoint(loftStop,(loftMin+loftMax)/2))
console.log('consumers',globSync('design/wishlist/*.json').flatMap(f=>read(f)).filter(r=>r.deps?.includes('apartment-corridors-and-cores')).map(r=>r.id).sort())
