import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3} from 'three'
import {Batch} from '../src/mesh.ts'
import {Walker} from '../src/physics.ts'
import {segments} from '../src/geo.ts'
import {geometry} from '../tools/survey/sight.mjs'
import {approaches,seats} from '../tools/survey/seat-check.mjs'
import {plan,phys,site,labels} from './world.mjs'
import {villageSurvey} from '../tools/west-luther-survey.mjs'
import {villageExterior} from '../src/west-luther-facade.ts'
import {atriumFloor,atriumTop,vPoint as at,vLocal,luther} from '../src/west-luther-plan.ts'
import {top,low,courtPad,courtHole,patioPoint as stair,pergolas,gazebo} from '../src/west-luther-court.ts'

test('Luther Village’s roof heights and independent chapel, pediment and entrance points fit the operator’s drone view',()=>{
  const b=plan.layouts.find(l=>l.b.id===luther).b
  assert.equal(b.levels,5)
  assert.ok(Math.abs(b.base-atriumFloor)<.03&&Math.abs(b.base+b.h-atriumTop)<.04)
  const {camera,heldOut}=villageSurvey()
  assert.equal(heldOut.length,9)
  assert.ok(camera.rms<5.2&&camera.heldRms<8.1)
  assert.ok(camera.heldResiduals.slice(0,7).every(p=>Math.hypot(...p)<9.7))
  assert.ok(camera.heldResiduals.slice(7).every(p=>Math.hypot(...p)<13.5))
})

function walker([u,v]){
  const [x,z]=at(u,v),p=new Walker()
  p.teleport(x,phys.height(x,z),z,0)
  return p
}
function traverse(points,run){
  const p=walker(points[0])
  const threshold=run?.242:.069
  for(const [u,v] of points.slice(1)){
    const [x,z]=at(u,v)
    const distance=()=>Math.hypot(p.x-x,p.z-z)
    for(let i=Math.ceil(60*(distance()*.713+1));i>0&&distance()>threshold;i--){
      const before=p.y
      p.tick(1/60,{forward:1,right:0,run,jump:false},Math.atan2(p.x-x,p.z-z),phys)
      assert.ok(Math.abs(before-p.y)<.096,'Step at '+vLocal(p.x,p.z)+' from '+before+' to '+p.y)
    }
    assert.ok(distance()<=threshold,'Stopped at '+vLocal(p.x,p.z)+' heading to '+[u,v])
  }
  return p
}

test('from the west plaza through the pergolas and across the driveway to reception, and from Sunshine Avenue',()=>{
  for(const run of [false,true])for(const path of [
    [[-76.1,-11.81],[-60.457,-11.801],[-41.143,-11.587],[-29.152,-11.549]],
    [[25.557,71.907],[25.557,62.935],[25.557,54.638]],
    [[12.387,-9.942],[4.576,-11.074]]
  ]){
    traverse(path,run)
    traverse(path.toReversed(),run)
    assert.notEqual(plan.terrain.surface(...at(...path.at(-1))),1)
  }
})

test('seven measured steps lead to a recessed sitting garden with solid edges and no protruding terrain',()=>{
  for(const run of [false,true])for(const u of [-1,0,1]){
    const path=[3.04,1.37,0,-1.37,-3.477].map(v=>stair(u,v))
    const p=traverse(path,run)
    assert.ok(Math.abs(p.y-low)<.005)
    assert.ok(Math.abs(traverse(path.toReversed(),run).y-top)<.08)
  }
  for(const [a,b,len] of segments(courtPad,true)){
    for(let i=0;i<=Math.ceil(8*len);i++){
      const t=i/Math.ceil(8*len),p=at(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
      assert.ok(Math.abs(plan.terrain.at(...p)-top)<.103,'Paving drop '+vLocal(...p))
    }
  }
  for(const [a,b] of segments(courtHole)){
    const [x,z]=at((a[0]+b[0])*.5,(a[1]+b[1])*.5)
    assert.ok(phys.blocked(x,top+.081,z,.221,.673))
  }
  const m=new Batch()
  villageExterior(m,2,labels)
  const [x,z]=at(-64,-17)
  for(const draw of site.cells.get(Math.floor(x/56)*256+Math.floor(z/56)).work)draw(m)
  const trace=geometry([{m,y:0}])
  for(let i=0;i<=160;i++){
    const [x,z]=at(...stair(0,-3.1+.038*i)),h=phys.height(x,z)
    assert.ok(plan.terrain.at(x,z)<h-.012)
    const pt=y=>new Vector3(x,h+y,z)
    assert.ok(!trace(pt(.109),pt(1.873),.001))
    assert.ok(trace(pt(.109),pt(-.105),.001))
  }
})

test('the pergolas and gazebo give jumping headroom, working seats and a local-time clock',()=>{
  const nearby=seats.filter(q=>{
    const [u,v]=vLocal(q.x,q.z)
    return u< -42&&u> -74&&v< -5&&v> -26
  })
  assert.ok(nearby.length>=14&&nearby.filter(q=>q.y===low).length===4)
  for(const v of approaches(nearby))assert.ok(v.approach,'Seat at '+vLocal(v.x,v.z))
  const face=site.group.getObjectByName('Atrium Suites clock')
  assert.equal(face.children.length,2)
  for(const point of [gazebo,...pergolas.map(([u,v])=>[u-1.132,v])]){
    const p=walker(point),h=p.y,roof=phys.roof(p.x,p.z,h)
    assert.ok(roof-h>2.07&&roof-h<2.537)
    for(let i=0;i<72;i++){
      p.tick(1/60,{forward:0,right:0,run:false,jump:i===0},0,phys)
      site.tick(1/60,p)
      assert.ok(p.y+1.85<=roof+.0001)
    }
    assert.ok(p.grounded&&face.visible)
  }
})
