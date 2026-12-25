import {test} from 'node:test'
import assert from 'node:assert/strict'
import {furnished} from '../../../src/things/sofas-and-armchairs/room.ts'
import {accepts} from '../../../src/things/sofas-and-armchairs/history.ts'
function setup(t,name='track'){
 const b=furnished(name,()=>[])
 t.after(()=>b.dispose())
 return b
}
test('two places retained through reverse shift and blocked return',t=>{
 const {motion:m,flags,read}=setup(t)
 assert(m.begin('player','bay1'));m.advance(750)
 assert(m.shift('player',1));m.advance(150);flags.route=false;flags.reverse=false;m.advance(100)
 assert.deepEqual(read().available,['bay0'])
 flags.reverse=true;m.advance(150);assert.deepEqual(read().available,['bay0','bay2'])
 flags.route=true;assert(m.interrupt('player'));m.advance(120)
 flags.returns=false;m.advance(120);assert.deepEqual(read().occupants,['bay1'])
 flags.returns=true;assert(m.interrupt('player'));m.advance(350);assert.deepEqual(read().occupants,[])
})
test('FIFO tie, withdrawal, access loss and safe release',t=>{
 const {motion:m,decisions:d,flags,read}=setup(t)
 assert(m.begin('player','bay1'));m.advance(750)
 assert(!d.wait('player','bay1',()=>0))
 for(const id of ['reader','guest','resident'])assert(d.wait(id,'bay1',()=>0))
 d.withdraw('guest');m.interrupt('player');m.advance(350);d.update()
 assert.equal(m.snapshot().actors[0].actor,'reader')
 flags.grant=false;m.advance(10);d.update();flags.grant=true;d.update()
 assert.deepEqual(read().occupants,[]);assert.equal(m.snapshot().actors.length,0)
})
test('no automatic nap on partial recline or after wake',t=>{
 const b=setup(t,'recliner'),m=b.motion
 b.flags.sleep=true;m.begin('player','lie');m.advance(990);b.flags.returns=false
 assert(!m.interrupt('player'));assert(!m.nap('player'));assert.equal(m.snapshot().joint.extension,419)
 b.flags.returns=true;assert(m.interrupt('player'));m.advance(590);assert(!m.snapshot().actors.length)
 assert(m.begin('player','lie'));m.advance(1890);assert(m.nap('player'));assert(!m.nap('player'))
 b.flags.grant=false;m.advance(10);assert(!m.snapshot().actors[0].asleep);assert.equal(b.requests(),1)
})
test('restoration refuses invalid travel, unconfirmed cleaning and repeated damage',t=>{
 const b=setup(t,'floral')
 const heat={kind:'heat',amount:1,part:'pad2',serial:1}
 assert(b.receipt(heat));assert(b.receipt(heat));assert(!b.receipt({...heat,amount:3}))
 assert(!b.receipt({...heat,kind:'clean',serial:2}));assert.equal(b.read().grade,96)
 const {history}=b.checkpoint();assert(accepts(history));history[0][1].joint.stroke=1;assert(!accepts(history))
})
test('exact approach times at speed boundaries',t=>{
 const m=setup(t).motion
 for(const [d,A] of [[0,300],[.384,300],[.385,301],[1.77,1383]]){
  const start=m.snapshot().time
  assert(m.begin('player','bay1',d));m.advance(A+450)
  assert.equal(m.snapshot().events.at(-4).time,start+A+250)
  m.interrupt('player');m.advance(350)
 }
 assert(!m.begin('player','bay1',1.771))
})
