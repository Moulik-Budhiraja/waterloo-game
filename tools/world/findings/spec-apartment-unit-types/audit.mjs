// Node 24, run at source root. This reads the public extract and existing collision world.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {data,plan,phys,interior,where,navigation} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {mkvCentre,mkvHouses,mkvWorld} from '../../../../src/city-mkv-plan.ts'
import {BLAIR} from '../../../../src/city-square-plan.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {local,winding} from '../../../../src/geo.ts'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=f=>parse(readFileSync('public/assets/'+f))
const base='things/building-classification/placements/footprints/'
const manifest=read(base+'manifest.json'),unique=new Map()
const rows=manifest.cells.flatMap(cell=>read(base+cell.file).rows)
for(const r of rows){
  if(unique.has(r.id))assert.deepEqual(unique.get(r.id),r)
  unique.set(r.id,r)
}
const layouts=new Map(plan.layouts.map(l=>[l.b.id,l]))
const at=r=>layouts.get(r.attributes.legacy)
const all=[...unique.values()],pool=all.filter(r=>r.attributes.type==='apartment')
console.log(data.date,manifest.revision,rows.length,all.length,layouts.size,manifest.coverage.map(c=>[c.city,c.state]))
const by=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,g])=>[k,g.length]))
console.log('screen',pool.length,by(pool,r=>r.attributes.condition))
for(const city of ['Waterloo','Kitchener']){
  const a=pool.filter(r=>r.city===city&&r.attributes.condition==='standing'),live=a.filter(at)
  console.log(city,{standing:a.length,units:a.reduce((n,r)=>n+r.attributes.unitCount,0),
    basis:by(a,r=>r.attributes.basis.unitCount.confidence),live:live.length,
    levelsDisagree:live.filter(r=>at(r).b.levels!==r.attributes.storeys).length,
    visit:live.filter(r=>at(r).b.visit).length,doors:live.flatMap(r=>at(r).doors).length})
}
for(const id of [mkvCentre,mkvHouses,BLAIR,218039702,565144326]){
  const {b,doors,edges}=layouts.get(id),a=all.find(r=>r.attributes.legacy===id)?.attributes
  console.log(id,b.name,b.kind,b.levels,!!b.visit,doors.map(d=>d.w),a?.type,a?.storeys,a?.unitCount,Math.abs(winding(b.p)))
  if(id!==BLAIR)continue
  console.log('shops',b.city.retail.map(k=>[k,layouts.get(k).doors.length]))
  for(const e of edges){
    const d=lobbyDoor(b,e)
    if(!d)continue
    for(const v of [4.5,0,-.5]){
      const [x,z]=local(e.x,e.z,e.yaw,d.x,v),y=phys.height(x,z)
      console.log('court',v,x,y,z,e.yaw,phys.blocked(x,y+.2,z))
    }
  }
}
const r=interior(where('MKV')),nav=navigation(r,.151),list=actions(r)
console.log('MKV',r.level,r.y,r.h,r.stairs.length,!!r.lift,mkvWorld(-48.435,1.949),mkvWorld(-52.3,6.73),mkvWorld(-47.827,9.913),
  list.filter(p=>p.label==='Start the dryer').length,new Set(nav.targets.map(p=>nav.component(p,.296))).size)
const {households}=read('population.json')
console.log('homes',by(households,h=>h.home??'none'))
const consumers=load().filter(i=>i.deps.includes('apartment-unit-types')).map(i=>i.id).sort()
console.log('consumers',consumers.length,consumers)
console.log('plan areas in m²',[399,654,797,1137,1546].map(n=>n*.09290304))
console.log('plan dimensions in m',[106,105,111,82,143,107,147,121].map(n=>n*.0254))
