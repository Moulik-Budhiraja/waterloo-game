import {test} from 'node:test'
import assert from 'node:assert/strict'
import {access} from '../../../src/things/grt-bus-fleet/access.ts'
import {rack,fits} from '../../../src/things/grt-bus-fleet/rack.ts'

const A={id:'A',owner:'R',kg:15,wheel:.68,base:1.1,tyre:.04,bars:.60,condition:92,kind:'ordinary'}
function setup(){
  const e=access(1.295),r=rack(e,6.095,()=>false)
  const op=(action,actor='R',extra={})=>r.operate({actor,action,...extra})
  const wait=t=>{while(t>1e-9){r.tick(Math.min(.05,t));t-=.05}}
  assert(op('signal'));assert(op('handle'))
  wait(.65)
  const tip=r.read().tip
  assert(Math.abs(tip.u-r.pin-.537)<.001&&Math.abs(tip.h-.58-.537)<.001)
  wait(.45)
  assert(r.read().down)
  assert(!op('load','R',{bike:A}))
  wait(.15)
  return {e,r,op,wait}
}
test('8 two lawful loads, no theft, third refused, one notice per forgotten bike, return and fold',()=>{
  const {e,r,op,wait}=setup()
  assert(!op('load','R',{bike:A,slot:1}))
  assert(op('load','R',{bike:A}))
  wait(1.4)
  assert.equal(r.read().kg,15)
  wait(.2);assert(op('clear'));assert(op('signal','S'))
  assert(!op('unload','S',{slot:0}))
  assert(!op('load','S',{bike:A}))
  assert(op('load','S',{bike:{...A,id:'B',owner:'S'}}))
  wait(1.4)
  assert(!e.read().ready)
  assert.equal(r.read().kg,30)
  wait(.2);assert(op('clear','S'))
  assert(e.read().ready)
  assert(op('signal','T'))
  assert(!op('load','T',{bike:{...A,id:'C'}}))
  assert(op('clear','T'))
  op('handback');op('handback')
  assert.equal(r.read().events.filter(x=>x.name==='left-property').length,2)
  for(const [actor,slot] of [['S',1],['R',0]]){
    assert(op('signal',actor));assert(op('unload',actor,{slot}))
    wait(1.55)
    if(slot)assert(op('clear',actor))
  }
  assert(!e.read().ready)
  assert(op('handle'));wait(1.25);assert(op('clear'))
  assert(e.read().ready)
})
test('9 interrupted lift cancels before contact only, detached assembly has one velocity receipt',()=>{
  const {op,wait,r,e}=setup()
  assert(op('load','R',{bike:A}));wait(.7);assert(op('cancel'))
  wait(.7);assert.equal(r.read().kg,0)
  wait(.1);assert(op('load','R',{bike:A}));wait(1.5);assert(!op('cancel'))
  assert.deepEqual(r.read().slots[0].bike,A)
  wait(.5);e.site.speed=3
  assert(op('break'));assert(!op('break'))
  assert.equal(r.read().kg,0)
  assert.deepEqual(r.read().loose,[{bike:A,actor:'R'}])
  assert.equal(r.read().velocity,3)
  assert(!e.read().ready)
})
test('rating, ION grant, oversize, obstruction, non-finite and powered refusals',()=>{
  for(const marked of [true,false]){
    assert(fits({...A,kg:25},marked))
    for(const change of [{kg:25.01},{rating:14},{tyre:.066},{base:NaN},{wheel:Infinity},{bars:.73},{kind:'motor'},{kind:'cargo'},{panniers:.6}])
      assert(!fits({...A,...change},marked))
    assert.equal(fits({...A,kind:'assist'},marked),marked)
  }
})
test('blocked reversal stays held until clear, refusal never releases independent custody',()=>{
  const {e,r,op,wait}=setup()
  assert(op('load','R',{bike:A}))
  wait(.6)
  e.boxes.push({u:6.6,v:0,h:1,du:.3,dv:.3,dh:.3})
  wait(.3);assert(r.read().blocked);assert(!e.read().ready)
  e.boxes.length=0;wait(.5)
  assert(!r.read().motion);assert.equal(r.read().kg,0)
  assert(op('load','R',{bike:A}));wait(1.4)
  assert.equal(r.read().kg,15)
})
test('small child cycle uses a separate folded bay reservation',()=>{
  const {e,op}=setup(),q={bike:{...A,wheel:.42},standing:true,aisle:true}
  assert(!op('cabin','R',q))
  e.operate('fold');e.tick(1)
  assert(!op('cabin','R',{...q,aisle:false}))
  assert(op('cabin','R',q))
  assert(!e.operate('unfold'))
  assert(!e.operate('park'))
  assert(op('leave'))
  assert(e.operate('unfold'))
})
test('owner, permitted custodian, mount and stale grant are rechecked',()=>{
  const {e,r,wait,op}=setup()
  assert(!op('load','R',{bike:{...A,mounted:true}}))
  assert(!op('load','R',{bike:{...A,owner:'S'}}))
  assert(!op('load','R',{bike:{...A,bars:.72}}))
  assert(op('load','R',{bike:{...A,owner:'S',controller:'R'}}))
  wait(.6);e.site.grant=false;wait(.6)
  assert.equal(r.read().kg,0)
  e.site.grant=true
  assert(op('load','R',{bike:A}));wait(1.4)
  assert(Math.abs(r.read().front-6.995)<.001)
  assert(!op('unload','S',{slot:0}))
})
test('external hold survives rack clear and independent service withdrawal cancels assist',()=>{
  const e=access(1.3)
  let grant=true
  const r=rack(e,6.25,()=>grant)
  e.site.hold=true
  const op=action=>r.operate({actor:'R',action})
  assert(op('signal'));assert(op('clear'));assert(!e.read().ready)
  assert(op('signal'));assert(op('handle'));r.tick(1.25)
  assert(r.operate({actor:'R',action:'load',bike:{...A,kind:'assist'}}))
  r.tick(.8);grant=false;r.tick(.8)
  assert.equal(r.read().kg,0)
  assert(!r.read().motion)
})
test('Blender accessory has four independent coloured parts, tyre diameter and hinge extents',async()=>{
  const {readFileSync}=await import('node:fs')
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  const bytes=readFileSync('public/assets/things/grt-bus-fleet/rack.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  assert.deepEqual(scene.children.map(o=>o.name).sort(),['Cycle','Hook','Lamp','Tray'])
  const counts={}
  for(const m of scene.children){
    assert(m.geometry.attributes.color)
    counts[m.name]=m.geometry.index.count/3
    m.geometry.computeBoundingBox()
    const {min,max}=m.geometry.boundingBox
    if(m.name==='Tray'){
      assert(Math.abs(max.z-.78)<.001)
      assert(Math.abs(max.x-1.025)<.001)
    }
    if(m.name==='Cycle'){
      assert(Math.abs(max.x-min.x-1.78)<.001)
      assert(Math.abs(max.z-min.z-.60)<.001)
      assert(Math.abs(min.y)<.001)
    }
  }
  console.log('accessory triangles',counts)
  assert(11084+counts.Tray+2*counts.Hook+3*counts.Lamp+3*counts.Cycle<=48000)
})
