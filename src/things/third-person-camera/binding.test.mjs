import assert from 'node:assert/strict'
import test from 'node:test'
import thing from './thing.ts'
import {Chase} from '../../camera.ts'

test('replacement stages before takeover and retires old release, frame and observer rights',()=>{
  const chase=new Chase(),dot={style:{display:''}},listeners=new Set()
  const ui={read:()=>({owner:'play'}),subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)}}
  const body={readMotion:()=>({heading:0})}
  const controls={permits:()=>true,pointerState:()=>'unlocked',clear(){},
    activity:{read:()=>({action:{owner:'reader',kind:'read'},revision:1})}}
  const ctx={camera:chase.camera,avatar:{model:{visible:true}},controls,
    get:key=>key==='ui-framework'?ui:body}
  function start(overrides={}){
    const abort=new AbortController(),cleanup=[]
    const {service}=thing.setup({...ctx,signal:abort.signal,onCleanup:fn=>cleanup.push(fn),...overrides})
    return {service,stop(){abort.abort();while(cleanup.length)cleanup.pop()()}}
  }
  Object.assign(globalThis,{window:{},document:{getElementById:()=>dot},matchMedia:()=>({matches:false})})
  try{
    const first=start(),api=first.service
    chase.ordinary=true
    const events=[]
    api.subscribeFollow(()=>{throw Error('one faulty observer')})
    api.subscribeFollow(name=>events.push(name))
    chase.preference(-1);chase.preference(0)
    chase.follow.present()
    const before=api.readFollow()
    assert.deepEqual(events,['inputAccepted','preferenceChanged','inputAccepted','preferenceChanged','followPresented'])
    assert(Object.isFrozen(before.eye))
    assert.throws(()=>start({get:()=>undefined}))
    assert.equal(listeners.size,1)
    assert.equal(api.readFollow(),before)
    const pose={distance:1,side:0,yaw:0,pitch:.18,field:55}
    assert(!api.requestView('other','close',pose,before.generation))
    const old=api.requestView('reader','close',pose,before.generation)
    assert(old)
    assert(!api.requestView('reader','close',pose,before.generation))
    chase.follow.present()
    assert.equal(dot.style.display,'none')
    first.stop();first.stop()
    assert.equal(dot.style.display,'')
    const second=start()
    chase.follow.present()
    const state=second.service.readFollow()
    assert.notEqual(state.generation,before.generation)
    assert.equal(state.distance,2.7);assert.equal(state.side,-.42)
    const fresh=second.service.requestView('reader','close',pose,state.generation)
    old.release()
    assert(chase.views.active)
    assert(!api.submitFrame('aim-mode',state.serial,pose))
    assert(!api.inputLook('gamepad',1,{x:1,y:1},'move'))
    assert(!api.readFollow())
    assert.equal(listeners.size,1)
    const opts={gain:2,invert:true,field:52,reduced:true}
    assert(second.service.setOptions(1,opts))
    assert(!second.service.setOptions(1,opts))
    assert(!second.service.setOptions(2,{...opts,gain:5}))
    fresh.release();second.stop()
    assert.equal(listeners.size,0)
  }finally{
    for(const name of ['window','document','matchMedia'])delete globalThis[name]
  }
})
