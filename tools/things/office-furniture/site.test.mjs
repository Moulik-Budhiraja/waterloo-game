import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {Bounds} from '../../../src/physics.ts'
import {mount} from '../../../src/things/office-furniture/site.ts'
import {officePoint} from '../../../src/west-office-plan.ts'
import {distSq} from '../../../src/geo.ts'
test('replacement removes all legacy sides and restores the same barriers on teardown',()=>{
 const outdoor=new Bounds(),parent=new Group(),old=new Group(),chairs=new Group()
 parent.add(old)
 const site=mount({outdoor},old),all=()=>new Set([...outdoor.grid.cells.values()].flat())
 const before=all()
 assert.equal(before.size,8)
 site.swap(chairs);site.swap(chairs)
 assert.equal(all().size,8)
 assert(!old.visible&&chairs.parent===parent)
 for(const edge of all()){
  assert(!before.has(edge))
  for(const v of [1.561,2.499]){
   const path=[[10,2],[11.5,2],[11.5,-2.1],[14.85,-2.1],[14.85,v],[14.018,v]].map(a=>officePoint(...a))
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    assert(side(a,b,edge.a)*side(a,b,edge.b)>=0||side(edge.a,edge.b,a)*side(edge.a,edge.b,b)>=0)
    assert(Math.min(distSq(...a,edge.a,edge.b),distSq(...b,edge.a,edge.b),distSq(...edge.a,a,b),distSq(...edge.b,a,b))>=(.35+edge.r)**2)
   }
  }
 }
 site.swap();site.swap()
 assert(old.visible&&!chairs.parent)
 assert.deepEqual(all(),before)
})
