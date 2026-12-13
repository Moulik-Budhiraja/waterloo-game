import test from 'node:test'
import assert from 'node:assert/strict'
import {where,navigation,plan} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {actions,approaches} from './activity.mjs'
import {edgeFrame} from '../src/layout.ts'
import {facadeOpenings} from '../src/eng-windows.ts'
import {sixFloor,sixLocal} from '../src/eng-six-plan.ts'
import {sixCores,sixCorners} from '../src/eng-six-stairs.ts'

const l=where('E6')

test('Engineering 6 has two automatic entrances and a continuous walk across the atrium',()=>{
  assert.equal(l.b.levels,5)
  assert.equal(l.doors.length,2)
  for(const [i,d] of l.doors.entries()){
    const [x,z]=sixLocal(d.x,d.z)
    assert.ok(Math.hypot(x+24.876,z-[16.871,-16.818][i])<.037)
  }
  for(const s of [-1,1]){
    const p=z=>[-24.876,s*z,'E6',1]
    walk([[-24.876,-19.992*s],p(-15.53),p(-12.041),p(11.969),p(15.242),[-24.876,19.921*s]],1)
  }
})

test('all four Engineering 6 stairs connect each public floor in both directions',()=>{
  let crossings=0
  for(let n=1;n<=5;n++){
    const r=floor(l,n),nav=navigation(r,.142)
    assert.ok(nav.main>0&&nav.components[nav.main]>235)
    const reached=p=>assert.equal(nav.component(p,.195),nav.main,'E6 floor '+n+' at '+p)
    nav.targets.forEach(reached)
    for(const {x,s} of sixCores){
      const points=sixCorners(x,s),door=[x,12.792*s]
      reached(points[0])
      reached(door)
      if(n===5)continue
      const route=[door,...points,points[0],door].map(([u,v],j)=>[u,v,'E6',n+(j>=4?1:0)])
      walk(route)
      walk(route.reverse())
      crossings+=2
    }
    if(n===1)for(const p of [[-19,8],[-19,-7]])assert.notEqual(nav.component(p),nav.main)
    if(n>=4)for(const z of [-10,10])assert.notEqual(nav.component([-23,z]),nav.main)
  }
  assert.equal(crossings,32)
})

test('window seating matches the three furnished plans and vacant seats have a clear approach',()=>{
  for(const [n,count] of [[1,7],[4,16],[5,14]]){
    const r=floor(l,n),seats=actions(r)
    const visitors=r.patrons.filter(p=>p.type==='seated'||p.type==='study')
    assert.equal(seats.length+visitors.length,count)
    const available=approaches(r,seats,.194)
    for(const {centre,positions} of available){
      assert.ok(centre[0]< -26,'outside the window study area')
      assert.ok(positions.length>0,'E6 floor '+n+' seat '+centre)
    }
  }
})

test('alternating metal panels follow the individual Engineering 6 wall linework',()=>{
  // Aperture counts and first clear widths taken on the two long
  // elevations and the short return of each separate Facilities sheet.
  const edges=edgeFrame(sixFloor)
  for(const [i,counts] of [[17,17,11],[17,18,11],[18,17,11],[17,18,10],[18,19,11]].entries()){
    const rows=[3,9,6].map(j=>facadeOpenings(plan.data.assembly['E6-'+(i+1)],edges[j]))
    assert.deepEqual(rows.map(row=>row.length),counts)
    const [a,b]=rows[0][0]
    assert.ok(Math.abs(b-a-[1.01,.91,1.61,.91,1.61][i])<.035)
  }
})
