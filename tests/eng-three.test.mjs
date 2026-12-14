import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {local} from '../src/geo.ts'
import {openings} from '../src/joints.ts'
import {storeys} from '../src/levels.ts'
import {northStairs,cimStairs} from '../src/eng-three-stairs.ts'
import {where,navigation,phys} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {headroom} from '../tools/survey/clearance.mjs'
import {facades} from '../tools/survey/facades.mjs'
import {geometry,shell} from '../tools/survey/sight.mjs'

const route=(ref,n,...pts)=>pts.map(p=>[...p,ref,n])
const E=(n,...pts)=>route('E3',n,...pts)
const C=(n,...pts)=>route('CIM',n,...pts)
const T=(n,...pts)=>route('E2',n,...pts)
function both(path,start,setup){
  walk(path,start,setup)
  walk(path.toReversed(),start,setup)
}

test('The four E3 entrances and the CIM entrance meet their own outdoor elevations',()=>{
  for(const [ref,count] of [['E3',4],['CIM',1]]){
    const l=where(ref),doors=[...l.doors,...l.outlets||[]]
    assert.equal(doors.length,count)
    for(const door of doors){
      const n=door.level??1,r=floor(l,n)
      for(const a of [-.091,0,.091]){
        const p=t=>r.toRoom(local(door.x,door.z,door.yaw,a,t))
        both([[...p(-1.58),ref,n],p(1.153)],n,w=>w.outdoor=phys.outdoor)
      }
    }
  }
})

test('Both sides of the entrance ramp and both levels of 1161 return to corridor 2128',()=>{
  for(const x of [63.842,65.301])both([...E(1,[64.617,58.269],[64.617,62.333],[x,62.333],[x,73.467]),
    ...E(2,[x,84.362],[64.633,85.939],[64.633,100.382])])
  both(E(1,[65.181,61.504],[65.181,64.397],[75.312,64.397],[75.312,68.643],[92.706,68.643],[92.706,74.174]))
  both(E(1,[93.892,74.253],[102.531,74.253],[102.531,75.601],[103.718,75.601]))
  both([...E(1,[102.531,75.592],[87.148,75.592]),...E(2,[87.148,80.149],[87.148,111.529],[64.627,111.529])])
  both([...E(1,[93.838,74.25],[97.947,74.25],[97.947,75.592],[87.148,75.592]),...E(2,[87.148,80.149],[87.148,111.529])])
})

test('The three E2 connections include the service-court stair and its low bridge over the door',()=>{
  both([...E(2,[64.628,90.43],[64.628,158.09]),...T(2,[64.628,163.381])])
  both([...E(2,[20.224,163.832],[56.8,163.832]),...T(2,[59.903,163.832],[64.598,163.832]),...E(2,[64.598,152.837])])
  both([...T(1,[93.87,174.37],[93.87,175.761],[98.013,175.761]),...T(2,[98.013,174.395],[92.965,174.395],[92.965,170.25]),
    ...E(2,[92.965,167.183],[92.965,160.25],[92.965,111.46])])
  both(E(2,[64.633,111.503],[92.976,111.503],[92.976,130.067],[116.696,130.067]))
})

test('Split-level Davis stair links the CIM galleries to E3 and its E5 stair and lift',()=>{
  both([...C(1,[39.16,88.956],[39.16,85.715],[53.691,85.715],[53.691,87.581],[60.744,87.58]),
    ...E(2,[64.633,87.58],[64.633,111.502],[98.091,111.502],[98.091,108.492],[103.274,108.492],[103.274,106.761])])
  both([...E(2,[64.633,84.572],[61.43,84.572]),...E(3,[55.951,84.572],[55.951,82.637],[60.217,82.637],
    [61.972,82.637],[61.972,84.271],[64.219,84.271])])
  both([...C(2,[50.676,84.926],[53.942,84.926]),...E(3,[55.961,84.874],[55.961,82.613],[59.626,82.613])])
  both(C(2,[21.89,82.031],[30.893,82.031],[34.218,82.094],[34.218,81.941],[36.772,81.941],[36.772,80.407],[39.24,80.407],[39.24,58.616]))
  both(C(1,[41.125,59.911],[41.125,85.173],[43.367,85.173],[43.367,88.418]))
  both([...C(2,[40.843,79.77],[40.843,75.63]),...C(3,[40.843,69.413],[36.842,69.413])])
  for(const [front,back] of [[69.379,63.524],[84.97,78.421]]){
    const path=C(3,[36.839,front],[40.843,front],[40.843,back],[36.622,back])
    walk([...path,...path.toReversed().slice(1)])
  }
  const landing=floor(where('E3'),4)
  assert.ok(landing.inside(104.21,106.51)&&!landing.inside(104.21,99.887))
  assert.equal(landing.elevators.length,2)
  const nav=navigation(landing,.17)
  for(const e of landing.elevators){
    const location=landing.toRoom([e.x,e.z])
    const p=e.name==='North'?[67.578,64.788]:[104.215,105.566]
    assert.ok(nav.component(p)>0)
    assert.equal(nav.component(p),nav.component(location))
  }
})

test('Every switchback can be walked through its half-landing and back, including all four flights of 1151',()=>{
  for(const [ref,cores] of [['E3',northStairs],['CIM',cimStairs]]){
    assert.deepEqual(headroom(ref).hits,[])
    for(const c of cores)for(let n=c.first??1;n<c.top;n++){
      if(n===c.skip)continue
      const upper=n+1===c.skip?n+2:n+1,k=c.s*.5*(c.w+c.well),depth=-c.d-c.rest*.5
      const p=(x,z,level)=>[...local(c.x,c.z,c.a,x,z),ref,level]
      const start=[p(-k,.541,n),p(-k,depth,n)]
      if(c.name==='1151'&&n===1)start.push(p(k,depth,n),p(k,.558,n),p(-k,.558,n),p(-k,depth,upper))
      both([...start,p(k,depth,upper),p(k,.541,upper)])
    }
  }
})

test('Laser roof sections and north-facing entry window bands survive the independent mesh checks',()=>{
  for(const ref of ['E3','CIM']){
    const {panes,blocked}=facades(ref)
    assert.ok(panes.length>20)
    assert.deepEqual(blocked,[])
  }
  const trace=geometry(shell(floor(where('E3'),1)))
  for(const [x,z,height] of [[76,67,17.82],[88,82,18.98],[78,94,13.71],[24,159,16.88],[48,171,11.32],
    [50,143,13.55],[106,81,9.22],[124,144,11.11],[118,147,15.76],[101,165,12.29],[101,106,19.47]]){
    const hit=trace(new Vector3(x,26,z),new Vector3(x,6,z))
    assert.ok(hit&&Math.abs(hit.p.y-height)<.237,[x,z,hit?.p.y,height].join(' '))
  }
})

test('No visible panel, stair, or wall blocks an entrance, lift-tower bridge or joint',()=>{
  for(const ref of ['E3','CIM','E2']){
    const l=where(ref),rooms=storeys(l).map(n=>floor(l,n))
    const trace=geometry([...rooms,...shell(rooms[0],true)])
    for(const r of rooms)for(const gate of openings(l,r.level)){
      if(ref==='E2'&&!gate.height&&gate.peer?.b.ref!=='E3')continue
      const into=(x,h,z)=>{
        const [u,v]=r.toRoom(local(gate.x,gate.z,gate.yaw,x,z))
        return new Vector3(u,h+gate.y,v)
      }
      for(let y=.114;y<2.016;y+=.081)for(const x of [-.217,0,.217]){
        const hit=trace(into(x,y,-.599),into(x,y,.518),.003)
        assert.ok(!hit,[ref,r.level,gate.label,hit?.p.toArray()].join(' '))
      }
    }
  }
})
