import test from 'node:test'
import assert from 'node:assert/strict'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {labels,plan,navigation,where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {porterSite} from '../src/porter-skin.ts'
import {Life} from '../src/life.ts'
import {Chase} from '../src/camera.ts'
import {storeys} from '../src/levels.ts'
import {Walker,Physics,onStair,stairLength} from '../src/physics.ts'
import {headroom} from '../tools/survey/clearance.mjs'
import {walkReturns} from '../tools/survey/walk.mjs'

const l=where('LIB')
test('The library front steps and both arms of the ramp lead through the vestibule without a height jump',()=>{
  const outside=world=>porterSite({physics:world,seat(){}})
  for(const route of [
    [[-1.51,38],[-1.51,26],[-1.51,19.02],[-1.51,14,'LIB',2],[-1.51,10.75,'LIB',2]],
    [[13.88,36.41],[13.88,27.04],[1.51,27.04],[1.51,19.02],[1.51,14,'LIB',2],[1.51,10.75,'LIB',2]]
  ]){
    walk(route,2,outside)
    walk(route.reverse(),2,outside)
  }
})
test('Every public stack floor connects to its lift and its stair landings',()=>{
  assert.deepEqual(storeys(l),[1,2,3,6,7,8,9,10])
  for(const n of storeys(l)){
    const r=floor(l,n),nav=navigation(r,.137)
    assert.deepEqual(r.lift.stops,storeys(l))
    assert.ok(nav.main>0)
    for(const t of r.stairs){
      if(t.level!==n||!t.rise)continue
      const p=r.toRoom(onStair(t,t.lower===n?-.541:stairLength(t)+.541))
      assert.equal(nav.component(p,.134),nav.main,'LIB '+n+' landing at '+p)
    }
    for(const p of nav.targets)assert.equal(nav.component(p,.16),nav.main)
  }
  const {lines,hits}=headroom('LIB')
  assert.equal(lines,28*3)
  assert.deepEqual(hits,[])
})
test('Walk both directions of the folded stairs including the space beneath the Coutts entry recesses',()=>{
  for(const [key,count] of [['RCH',4],['LIB',28],['QNC',6]]){
    for(const u of [-.126,0,.126]){
      const results=walkReturns(key,.541,u)
      assert.equal(results.length,count,key)
      assert.deepEqual(results.filter(q=>q.error),[])
    }
  }
})
test('Borrow a book, read at a chair, turn both pages, walk away and return it to a different library',()=>{
  const p=new Walker(),life=new Life(),cam=new Chase(),crowd={selected:[]}
  const world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const offer=()=>life.offer(p,cam,rooms,site,crowd)
  const press=()=>life.act(p,cam,rooms,site,crowd,{})
  const advance=()=>{p.elapsed+=1}
  const go=(r,position)=>{
    rooms.enter(r)
    const [a,b,yaw]=position,[x,z]=r.world(a,b)
    p.teleport(x,r.y,z,yaw)
    cam.place(yaw,.153)
  }
  const shelf=(key,n)=>{
    const r=floor(where(key),n)
    const points=actions(r).filter(q=>q.book!==undefined)
    const found=approaches(r,points.slice(0,8),.18).find(q=>q.positions.length>2)
    assert.ok(found,key+' '+n)
    go(r,found.positions[found.positions.length>>1])
  }
  for(const n of [1,2,3,6,7,8,9,10]){
    shelf('LIB',n)
    assert.equal(offer().label,'Take a book')
  }
  press()
  assert.equal(life.reading.spread,0)
  assert.ok(life.reading.opened!==undefined)
  for(let n=1;n<=2;n++){
    advance()
    assert.equal(offer().label,'Turn page')
    press()
    assert.equal(life.reading.spread,n)
  }
  advance()
  assert.equal(offer().label,'Close book')
  press()
  assert.equal(life.reading.opened,undefined)
  const r=floor(l,2)
  const seats=approaches(r,actions(r).filter(a=>a.seat!==undefined).slice(0,15),.22)
  const option=seats.find(a=>a.positions.length)
  go(r,option.positions[0])
  press()
  assert.ok(life.seat)
  assert.equal(offer().label,'Read book')
  press()
  assert.ok(life.reading.opened!==undefined)
  life.step(1/60,p,{forward:1,right:0,jump:false,run:false},cam,world)
  assert.equal(life.seat,undefined)
  assert.equal(life.reading.opened,undefined)
  shelf('DC',1)
  assert.equal(offer().label,'Return book')
  press()
  assert.equal(life.reading,undefined)
})
