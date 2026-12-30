import assert from 'node:assert/strict'
import {where,interior,phys,site,labels} from '../../../tests/world.mjs'
import {actions,approaches} from '../../../tests/activity.mjs'
import {Walker} from '../../../src/physics.ts'
import {Chase} from '../../../src/camera.ts'
import {Life} from '../../../src/life.ts'
import {Interiors} from '../../../src/interiors.ts'
import {MOLLY} from '../../../src/shops-east-plan.ts'
import {solidRun} from '../../../src/things/bar-counters-and-taps/room.ts'
const r=interior(where(MOLLY)),points=actions(r)
const rooms=new Interiors(phys,labels),p=new Walker(),cam=new Chase(),life=new Life()
const crowd={selected:r.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
rooms.active=r
phys.furniture=r.barriers
phys.walkY=r.y
function audit(adopted){
  const open=approaches(r,points).filter(a=>a.positions.length).map(a=>a.point)
  const seats=open.filter(q=>q.seat!==undefined)
  assert.equal(seats.length,28)
  assert.equal(seats.filter(q=>Math.abs(r.toRoom([q.x,q.z])[0]-2.991)<.001).length,6)
  assert.equal(open.filter(q=>q.product||q.run).length,3)
  for(const [u,v,label] of [[2.2,1.179,'Sit down'],[1.95,-1.329,'Order a ginger ale'],[2.22,3.867,'Order fish and chips']]){
    const [x,z]=r.world(u,v)
    p.teleport(x,r.y,z,-1.074096)
    cam.place(-1.074096,.14)
    assert.equal(life.offer(p,cam,rooms,site,crowd)?.point.label,label)
  }
  for(const [u,v,b] of [[2.2,1.179,false],[1.95,-1.329,false],[3.861,.103,adopted],[3.4675,.103,true]]){
    const [x,z]=r.world(u,v)
    assert.equal(r.barriers.blocked(x,r.y+.11,z,.29,1.74),b)
  }
  console.log({adopted,seats:seats.length,offers:open.length})
}
audit(false)
const undo=solidRun(r)
audit(true)
undo()
audit(false)
