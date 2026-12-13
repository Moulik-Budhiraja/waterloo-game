import test from 'node:test'
import assert from 'node:assert/strict'
import {floor,walk} from './routes.mjs'
import {plan,navigation,where,data} from './world.mjs'
import {qWorld} from '../src/quantum-plan.ts'
import {storeys} from '../src/levels.ts'

const q=where('QNC')
for(const n of [0,1,3])test('QNC turns at the half-landing on floor '+n+' going both ways',()=>{
  const high=n===3
  const lower=floor(q,n)
  const [flight,other]=lower.stairs.filter(s=>s.lower===n&&s.level!==undefined&&s.rise>0)
  const direction=high?1:-1
  const at=(p,step,level)=>{
    const [x,z]=lower.toRoom(p)
    return [x,z+step*direction,'QNC',level]
  }
  const route=[at(flight.bottom,-.991,n),at(flight.top,.69,n),at(other.bottom,.69,n),at(other.top,-.991,n+1)]
  walk(route)
  walk(route.reverse().map(([x,z,key,level],i)=>[x,z,key,i===1||i===2?n+1:level]))
})
test('QNC lecture rooms and two-level seminar hall are fitted to the survey',()=>{
  const concourse=floor(q,0),first=floor(q,1),second=floor(q,2)
  assert.equal(concourse.items.entries.get('auditorium').length,140)
  assert.equal(first.items.entries.get('auditorium').length,80)
  for(const r of [first,second]){
    const nav=navigation(r,.174)
    const x=r===first?30.726:27.395
    for(const point of [[x,1.78],[x,5.09],[x,-3.14]])assert.equal(nav.component(point),nav.main,'Centre aisle blocked '+point)
    assert.equal(r.items.entries.get('chair-grey').length,123)
  }
  for(const n of storeys(q)){
    const [walls,doors]=data.assembly['QNC-'+n]
    assert.ok(doors.length/5>=55,'Missing entrance arcs on '+n)
    assert.ok(walls.length/4>425,'Missing wall fills on '+n)
  }
})
test('No duplicate building volumes over working skyways',()=>{
  for(const path of plan.paths){
    for(const e of path.ends){
      for(const l of plan.blocks.at(e.x,e.z)||[]){
        if(!l.b.lifted||l.b.kind==='roof')continue
        const p=path.points
        const [x,z]=l.origin
        if(l.b.lifted+l.b.base>e.y+2.76)continue
        assert.ok(Math.hypot(e.x-x,e.z-z)>1.5,'Conflicting bridge volume at '+e.label)
      }
    }
  }
})
