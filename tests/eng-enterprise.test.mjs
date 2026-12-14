import test from 'node:test'
import assert from 'node:assert/strict'
import {where,navigation} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {local} from '../src/geo.ts'
import {storeys} from '../src/levels.ts'
import {enterpriseCores} from '../src/eng-enterprise.ts'
import {actions,approaches,rowRoutes} from './activity.mjs'
import {headroom} from '../tools/survey/clearance.mjs'

const l=where('EC5')
const route=(...points)=>points.map(p=>[...p,'EC5',1])
function both(path){
  walk(path)
  walk(path.slice().reverse())
}

test('East Campus 5 has an unobstructed route from the doors via the lifts to the Enterprise Theatre',()=>{
  both(route([-4.473,-3.64],[-2.346,-2.768],[2.991,-4.26],[11.487,-4.307],
    [12.711,-3.014],[12.9,7.486],[12.647,12.106],[10.68,16.253],[10.235,18.83],
    [9.176,20.501],[7.833,20.412],[7.833,18.388],[8.372,17.183],[8.519,9.667],[6.089,8.598]))
})

test('All eight seat rows in EC5 1111 have usable ends and the lectern cycles through its presentation',()=>{
  const r=floor(l,1)
  const seats=actions(r).filter(p=>p.seat!==undefined&&r.at(p.x,p.z)?.includes('1111'))
  assert.equal(seats.length,96)
  const heights=new Set(seats.map(s=>+s.y.toFixed(2)))
  assert.equal(heights.size,8)
  assert.ok(rowRoutes(r,seats).every(s=>s.positions.length))
  const lecture=approaches(r).find(q=>q.point.label==='Start presentation')
  assert.ok(lecture?.positions.length)
  for(const label of ['Next slide','Next slide','End presentation','Start presentation']){
    lecture.point.run(()=>{})
    assert.equal(lecture.point.label,label)
  }
})

test('Three surveyed EC5 stairs reach every lobby going up and down both sides of each run',()=>{
  assert.deepEqual(storeys(l),[1,2,3,4])
  assert.deepEqual(headroom('EC5').hits,[])
  const maps=storeys(l).map(n=>navigation(floor(l,n),.26))
  for(const {x,z,a,w,d,rest,s} of enterpriseCores)for(let n=1;n<4;n++)for(const offset of [-.087,.087]){
    const p=(i,j,up=0)=>[...local(x,z,a,w*.5*i*s+offset,j),'EC5',n+up]
    const line=[p(-1,.586),p(-1,-d-rest*.54),p(1,-d-rest*.54,1),p(1,.586,1)]
    for(const [j,k]of [[0,n-1],[3,n]]){
      assert.equal(maps[k].component(line[j],.19),maps[k].main)
    }
    both(line)
  }
})
