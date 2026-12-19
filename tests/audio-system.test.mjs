import test from 'node:test'
import assert from 'node:assert/strict'
import {AudioService,buses,protect,ramp,transfer} from '../src/things/audio-system/index.ts'

const ear={x:0,y:0,z:0},pose={ear,right:{...ear,x:1},forward:{...ear,z:-1}}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`)
test('head crossings, hard sides, vertical and distance knee',()=>{
  for(const [x,g] of [[0,1],[.125,1],[2,1],[4,.5],[24,1/12],[28,1/28],[32,0],[512,0]]){
    for(const sign of [-1,1]){
      const v=transfer(pose,{...ear,x:x*sign})
      near(v.gain,g);near(v.pan,sign*Math.min(1,x/.25))
    }
  }
  const up=transfer(pose,{...ear,y:4})
  near(up.pan,0);near(up.elevation,Math.PI/2);near(up.gain,.5)
  near(transfer(pose,{...ear,z:-4}).forward,4)
})
test('interrupted automation starts at the instantaneous level',()=>{
  const values=[]
  const set=ramp({cancelScheduledValues(){},setValueAtTime:v=>values.push(v),linearRampToValueAtTime(){}})
  set(1,0);set(0,0);set(0,.005);set(1,.01)
  assert.deepEqual(values,[1,1,.5])
})
test('safety curve, detached factors and invalid writes',()=>{
  near(protect(1),.952319);near(protect(-1),-.952319);near(protect(.8),.8);near(protect(NaN),0)
  const a=new AudioService()
  for(const b of buses)a.setBus(b,.8,.5,.5)
  a.setMaster(.5);a.setMaster(NaN)
  a.levels().buses.music.user=0
  near(a.levels().master,.5);near(a.levels().buses.music.user,.8)
})
test('lazy loads, validation and disposal',()=>{
  const a=new AudioService(),asset=async()=>{throw Error('unexpected load')}
  const h=a.register('a','b',{asset,point:ear})
  for(const opts of [{point:{...ear,x:NaN}},{r:0},{R:3},{gain:-1},{bus:'bad'},{asset:{duration:0}}])
    assert.throws(()=>a.register('a','x',{asset,...opts}))
  assert.throws(()=>a.register('a','b',{asset}))
  assert.equal(h.start(),false);assert.ok(h.start({loop:true}));h.stop()
  h.dispose();assert.equal(h.start(),false);assert.equal(h.move(ear),false)
  const restore=a.replace('road')
  assert.throws(()=>a.replace('road'));restore();restore()
  a.dispose();a.dispose();assert.equal(a.stats().handles,0)
})
test('legacy audio cannot connect around the output gate or write another listener',async()=>{
  const {readFileSync}=await import('node:fs')
  const files=['sound','main','life','trail','trail-host','picnic-view','things/audio-system/index','things/audio-system/graph']
  const code=files.map(f=>readFileSync(new URL('../src/'+f+'.ts',import.meta.url),'utf8')).join('\n')
  assert.deepEqual(code.match(/\w+\.connect\(\w+\.destination\)/g),['output.connect(c.destination)'])
  assert.doesNotMatch(code,/\.ctx\.listener\b|\.createPanner\(/)
})
test('material, zone and family registrations are independently removable',()=>{
  const a=new AudioService()
  const shape={a:ear,b:{...ear,x:2},base:0,top:2,radius:.1}
  const s=a.surface('shop','pane',shape,{kind:'glass'})
  s.update(shape,{kind:'opening'});s.remove();s.remove()
  a.surface('shop','pane',shape,{kind:'wall'}).remove()
  const response={delay:.016,decay:.9,wet:.24}
  const remove=a.profile('hall','inside',()=>true,response)
  assert.throws(()=>a.profile('hall','inside',()=>true,response))
  remove();remove()
  for(const family of ['road','rail','beds','footsteps']){
    const release=a.replace(family)
    release();const again=a.replace(family);release()
    assert.throws(()=>a.replace(family));again()
  }
  a.dispose()
  assert.throws(()=>a.replace('road'))
})
