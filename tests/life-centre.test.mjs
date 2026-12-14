import test from 'node:test'
import assert from 'node:assert/strict'
import {where,plan,phys,navigation} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {actions} from './activity.mjs'
import {local} from '../src/geo.ts'
import {green,unionWorld,east} from '../src/union-plan.ts'

const slc=where('SLC'),main=floor(slc,1),lower=floor(slc,0)
const both=(route,n=1)=>{
  const exterior=w=>{w.outdoor=phys.outdoor}
  walk(route,n,exterior)
  walk(route.slice().reverse(),n,exterior)
}
const via=(p,n=1)=>p.map(([x,z])=>[x,z,'SLC',n])
test('the Ring Road vestibule opens onto three stair aisles and an independent two-run ramp',()=>{
  const d=slc.doors.find(d=>d.edge===61)
  assert.ok(d&&Math.abs(plan.floor(...local(d.x,d.z,d.yaw,0,.2))-2.11)<.055)
  const street=[-90.112,15.106]
  for(const z of [13.714,15.106,16.398]){
    both([street,...via([[-79.589,15.106],[-79.487,z],[-74.178,z],[-69.729,15.102],[-67.301,15.102],[-67.301,1.351]])])
  }
  both([street,...via([[-79.392,15.106],[-79.392,11.473],[-76.88,11.473],[-76.88,4.37],[-75.358,4.37],[-75.358,14.934],[-69.695,14.934]])])
})
test('the inner automatic doors clear both sides and the snack counter is on the lower landing',()=>{
  const q=actions(main).find(p=>p.label.includes('Flock Stop'))
  assert.ok(q&&q.product==='snack')
  assert.ok(Math.abs(q.y-2.13)<.043)
  both(via([[-82.512,15.106],[-79.304,15.106],[-79.304,10.237]]))
  const pair=main.group.children.filter(o=>o.name==='Ring Road inner door')
  assert.equal(pair.length,2)
  for(const [u,open] of [[-81.112,true],[-69.323,false],[-83.328,true],[-57.381,false]]){
    const [x,z]=unionWorld(u,15.206)
    for(let j=0;j<85;j++)main.activity.tick(.02,{x,y:2.131,z})
    assert.ok(pair.every(d=>open?Math.abs(d.rotation.y)>1.47:Math.abs(d.rotation.y)<.05))
  }
})
test('the Bike Centre service lane descends to the lower level and joins the main lift route',()=>{
  const d=slc.outlets.find(d=>d.level===0)
  assert.ok(d&&d.edge===52&&Math.abs(d.y+.409)<.03)
  const nav=navigation(lower,.216)
  const p=lower.toRoom(local(d.x,d.z,d.yaw,0,-.84))
  assert.equal(nav.component(p),nav.main)
  both([[-81.839,-26.21],[-79.357,-20.86],...via([[-79.357,-15.373],[-79.357,-11.322]],0)],0)
  for(const [u,v,y] of [[-79.4,-20.92,-.49],[-81.6,-25.53,-.24],[-82.7,-32.79,.51]]){
    const g=plan.terrain.at(...unionWorld(u,v))
    assert.ok(Math.abs(g-y)<.225,'Misaligned laser grade at '+[u,v,g])
  }
})
test('the covered MC path stays open at ground level beneath the bridge piers',()=>{
  const track=plan.paths.find(p=>p.line.name==='SLC to MC')
  assert.ok(track&&Math.abs(track.ends[0].y-7.319)<.039)
  const nav=navigation(floor(slc,2),.21)
  assert.equal(nav.component(east(-1.719,30.689)),nav.main)
  for(const side of [-.702,0,.702])for(let u=.487;u<43;u+=.116){
    const [x,z]=green(u,30.689+side),y=plan.floor(x,z)
    assert.ok(!phys.blocked(x,y+.138,z,.269,1.714),'Obstruction at '+[x,z])
  }
})
