import test from 'node:test'
import assert from 'node:assert/strict'
import {local,inRing} from '../src/geo.ts'
import {storeys} from '../src/levels.ts'
import {escCores} from '../src/eng-sciences.ts'
import {earthChem,earthLocal} from '../src/eng-east-plan.ts'
import {where,phys,plan,navigation} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {headroom} from '../tools/survey/clearance.mjs'
import {facadeOpenings} from '../src/eng-windows.ts'
import {edgeFrame} from '../src/layout.ts'

const esc=where('ESC'),room=n=>floor(esc,n)
function both(path,level,exterior){
  walk(path,level,exterior)
  walk(path.slice().reverse(),level,exterior)
}

test('The underground mine and upper passage both cross into the museum, at different elevations',()=>{
  assert.deepEqual(storeys(esc),[1,2,3])
  assert.deepEqual(esc.joints.filter(j=>j.peer.b.ref==='EIT').map(j=>[j.level,j.to]),[[1,1],[3,3]])
  for(const n of [1,3]){
    const z=n===1?109.61:109.446,end=n===1?-56.71:-58.206
    for(const d of [-.224,0,.224]){
      both([[-84.16,z+d,'ESC',n],[-72.859,z+d,'ESC',n],[-70.209,z+d,'EIT',n],[end,z+d,'EIT',n]],n)
    }
  }
})

test('The curb, drop-off and Chemistry 2 doors open onto the first floor, the courtyard onto the second',()=>{
  assert.equal(esc.doors.length,3)
  assert.equal(esc.outlets.length,1)
  for(const gate of [...esc.doors,...esc.outlets]){
    const n=gate.level??1,r=room(n),[x,z]=r.toRoom([gate.x,gate.z])
    assert.ok([[-85.111,32.349,1],[-96.945,58.515,1],[-97.028,109.32,1],[-73.489,109.433,2]]
      .some(([u,v,level])=>level===n&&Math.hypot(u-x,v-z)<.013))
    const nav=navigation(r,.162)
    for(const off of [-.174,0,.174]){
      const p=d=>r.toRoom(local(gate.x,gate.z,gate.yaw,off,d))
      assert.equal(nav.component(p(-1.89),.165),nav.main)
      both([[...p(-1.89),'ESC',n],p(2.796)],n,w=>{w.outdoor=phys.outdoor})
    }
  }
})

test('All three folded stairs join the lift and the gallery, with headroom above both flights',()=>{
  assert.deepEqual(headroom('ESC').hits,[])
  for(const {x,z,a,w,d,rest,s,top,first=1,well=0} of escCores){
    for(let n=first;n<top;n++){
      for(const offset of [-.057,.057]){
        const p=(i,j,up=0)=>[...local(x,z,a,(w+well)*.5*i*s+offset,j),'ESC',n+up]
        both([p(-1,.648),p(-1,-d-rest*.54),p(1,-d-rest*.54,1),p(1,.668,1)])
      }
    }
  }
  const privateRooms=[
    [[-77.58,98.67],[-93.14,80.918],[-78.038,49.921]],
    [[-90.777,35.837],[-78.184,49.683],[-87.169,115.776]],
    [[-79.14,42.55],[-91.83,48.71],[-79.14,70.66],[-91.74,99.09],[-84.378,115.414]]
  ]
  for(const n of storeys(esc)){
    const r=room(n),nav=navigation(r,.151)
    const check=p=>assert.equal(nav.component(p,.15),nav.main,n+' '+p)
    for(const c of escCores)for(const i of [-1,1])check(local(c.x,c.z,c.a,(c.w+c.well)*.5*i*c.s,.658))
    assert.equal(r.elevators.length,1)
    for(const lift of r.elevators)check(r.toRoom([lift.x,lift.z]))
    for(const p of privateRooms[n-1])assert.notEqual(nav.component(p),nav.main,'Laboratory '+n+' '+p)
  }
})

test('The renovated west hall follows the window line, with both bridge approaches open',()=>{
  const routes=[
    [[-85.11,33.62],[-85.11,109.33],[-95.77,109.33]],
    [[-85.11,21.904],[-85.11,109.369],[-120.386,109.369]],
    [[-85.11,21.904],[-85.11,36.932],[-97.119,36.932],[-97.119,52.098],[-95.451,52.972],
     [-95.451,60.91],[-97.119,61.658],[-97.119,109.439],[-120.263,109.439]]
  ]
  for(const [i,path] of routes.entries())both(path.map(p=>[...p,'ESC',i+1]),i+1)
  const west=edgeFrame(earthChem.outline(3)).filter(e=>e.x< -98&&e.x> -99&&e.length>20)
  assert.deepEqual(west.map(e=>facadeOpenings(plan.data.assembly['ESC-3'],e,.277,.676).length),[6,11])
  const bridge=earthChem.outline(3)
  for(const tree of plan.data.trees)assert.ok(!inRing(...earthLocal(tree[0],tree[1]),bridge),'Tree in ESC bridge')
})
