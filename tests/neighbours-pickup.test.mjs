import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {bookParcel} from '../src/neighbours.ts'
import {Bounds} from '../src/physics.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {createResolver} from '../src/things/interaction-arbitration/index.ts'
import {action,adapter} from '../src/things/interaction-arbitration/live.ts'
import {clear} from '../src/things/interaction-arbitration/geometry.ts'

test('Nora’s pickup ignores only the current box for sight and reach, not movement',()=>{
  const phys={walls:new Bounds(),height:()=>0},parcel=bookParcel(phys),box={x:0,z:0}
  parcel.reset()
  parcel.place(0,0,0)
  const activity=createActivity()
  registerOwners(activity)
  const resolver=createResolver(activity)
  resolver.register(adapter('neighbours',()=>[action('household','pickup','Pick up books',200,()=>true,
    {intent:'use',context:{owner:'household'},space:parcel.pickup(box)})],()=>{}))
  const view={actor:'player',item:'fists',feet:{x:0,y:0,z:.84},lens:{x:0,y:1.5,z:2},
    width:960,height:540,fov:55,yaw:0,matrix:new Matrix4().makeTranslation(0,-.24,0).toArray(),
    clear:(a,b,end)=>clear(phys,a,b,end)}
  const winner=()=>resolver.present(view).interact?.verb
  const first=parcel.pickup(box)
  assert.equal(clear(phys,view.lens,first.aim),false)
  assert.equal(winner(),'pickup')
  assert.ok(phys.parcels.blocked(0,.14,.6,.3,1.56))
  phys.walls.line([-1,.55],[1,.55],.03,0,2)
  assert.equal(winner(),undefined)
  phys.walls=new Bounds()
  phys.parcels.circle(0,.55,.1,0,2,false)
  assert.equal(winner(),undefined)
  parcel.reset()
  assert.equal(parcel.pickup(box).terminal,undefined)
  assert.equal(phys.parcels.blocked(0,.14,.6,.3,1.56),false)
  parcel.place(0,0,0)
  assert.notEqual(parcel.pickup(box).terminal,first.terminal)
  assert.equal(clear(phys,view.lens,first.aim,first.terminal),false)
  assert.equal(winner(),'pickup')
})
