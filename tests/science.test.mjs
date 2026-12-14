import test from 'node:test'
import assert from 'node:assert/strict'
import {where} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {actions,approaches} from './activity.mjs'
import {scienceCores} from '../src/science.ts'
import {chemistryRise} from '../src/science-plan.ts'
import {glassHeight} from '../src/greenhouse.ts'
import {landingRoutes,coverage} from '../tools/survey/circulation.mjs'
import {headroom} from '../tools/survey/clearance.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {facades} from '../tools/survey/facades.mjs'
import {cutDrawnDoors,leaders} from '../tools/survey/annotations.mjs'

const both=path=>{walk(path);walk(path.toReversed())}
const route=(ref,n,pts)=>both(pts.map(p=>[...p,ref,n]))

for(const code of ['B1','B2','C2']){
  test(code+' public entrances, stair landings and adjoining halls work on the centreline and at both shoulders',()=>{
    const cores=scienceCores[code]
    for(const off of [-.104,0,.104]){
      const reports=landingRoutes(code,cores,off)
      assert.ok(reports.length>=22)
      assert.deepEqual(reports.filter(q=>q.error),[])
    }
    assert.deepEqual(coverage(code,cores),[])
    assert.deepEqual(headroom(code).hits,[])
  })
}
test('A plotted arrow requires a matching leader, a door requires breaks in both strokes',()=>{
  const check=leaders({vectors:[[.24,2,3,4,3,4,4]]},[1,0,0,0])
  assert.ok(check([2,2.862],[2,3.127],[1.238,3]))
  assert.equal(check([2,2.862],[2,3.127],[2.762,3]),false)
  assert.equal(check([2,2.762],[2,3.127],[1.238,3.271]),false)
  for(const axis of [0,1]){
    const wall=axis?[1,0,1.2,3]:[0,1,3,1.2],doors=[axis?[1,1.5,1,1]:[1.5,1,0,1]]
    const axes=[[],[]],rect=[wall]
    axes[1-axis]=[[1,0,1],[1,2,3],[1.2,0,1]]
    assert.equal(cutDrawnDoors(rect,doors,axes).length,0)
    axes[1-axis].push([1.2,2,3])
    assert.equal(cutDrawnDoors(rect,doors,axes).length,1)
    assert.equal(rect[0][axis+2],1)
    assert.equal(rect[1][axis],2)
  }
  route('C2',2,[[-88.27,5.533],[-91.542,5.533]])
})
test('Chemistry service corridor changes grade continuously, with level rooms branching off the slope',()=>{
  route('C2',1,[[-38.212,9.331],[-38.212,8.899],[-35.213,8.899],[-32.013,9.32]])
  route('C2',1,[[-38.212,9.331],[-38.212,-2.769],[-33.1,-2.769],[-33.124,-9.48]])
  assert.equal(chemistryRise(-34,-2),chemistryRise(-32,-9))
  assert.equal(chemistryRise(-33,2),chemistryRise(-32,7))
  assert.equal(chemistryRise(-38,-11),1.48)
})
test('Biology 271 rises from both ground floor passages to the upper doors, leaving a room underneath',()=>{
  for(const s of [-1,1]){
    const p=(x,u=6.4,n=1)=>[x,99.384+s*u,'B1',n]
    for(const d of [3.384,3.714,4.044]){
      both([p(-133.7,6.425),p(-142.01,6.514),p(-143.581,6.514),p(-146.213),p(-149.914),p(-151.317,5.641),p(-151.271,d),p(-149.036,d),p(-137.864,d,2),p(-137.147,5.361,2),p(-133.706,5.361,2)])
    }
  }
  for(const [ref,n] of [['B1',207],['B2',48]]){
    const [theatre]=sightlines(ref)
    assert.equal(theatre.seats,n)
    assert.equal(theatre.obscured,0)
    assert.equal(theatre.rays,n*9)
  }
})
test('The cash desk, drinks table and four greenhouse benches are reachable through the drawn doors',()=>{
  route('B1',1,[[-131.942,105.62],[-129.06,105.62],[-126.126,105.591],[-126.126,108.633]])
  route('B1',2,[[-137.814,164.287],[-137.815,167.82],[-137.801,170.091],[-136.645,171.73],[-137.65,172.688],[-137.831,178.159]])
  for(const n of [1,2]){
    const r=floor(where('B1'),n)
    const contacts=actions(r).filter(q=>n===1?q.product:q.label==='Mist the seedlings')
    assert.equal(contacts.length,n===1?2:4)
    for(const q of approaches(r,contacts))assert.ok(q.positions.length>4,q.point.label)
    if(n===2){
      const sprays=r.group.children.filter(o=>o.name==='Bench mist')
      assert.equal(sprays.length,4)
      contacts[0].run(()=>{})
      r.activity.tick(.4,{})
      assert.equal(sprays.filter(s=>s.visible).length,1)
      r.activity.tick(5,{})
      assert.ok(sprays.every(s=>!s.visible))
    }
  }
  assert.ok(glassHeight(-134.784,169)-glassHeight(-138.09,176)>3.47)
})
test('View through the window spans stays clear of duplicate perimeter walls',()=>{
  for(const [ref,min] of [['B1',205],['B2',200],['C2',309],['AL',48],['EV3',505],['ML',311]]){
    const {panes,blocked}=facades(ref)
    assert.ok(panes.length>=min,ref+' omitted window spans')
    assert.ok(blocked.length/panes.length<(ref==='AL'?.085:.035),ref+' '+blocked.length+' / '+panes.length)
  }
})
