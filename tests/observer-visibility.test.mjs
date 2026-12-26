import assert from 'node:assert/strict'
import test from 'node:test'
import {observerDraw,observerVisible} from '../src/things/third-person-camera/observer.ts'

test('observer draws see passengers while their own camera is against the door',()=>{
  const actor={group:{visible:true},model:{visible:false}}
  const eye={ordinary:true,visible:false,reason:'eye'}
  const draw=()=>actor.group.visible&&actor.model.visible
  assert.equal(observerVisible(actor,eye),true)
  assert.equal(observerDraw(actor,eye,draw),true)
  assert.equal(draw(),false)
  assert.throws(()=>observerDraw(actor,eye,()=>{assert.ok(draw());throw Error('draw failure')}),/draw failure/)
  assert.equal(draw(),false)
  for(const v of [{ordinary:false},{visible:true},{reason:'activity'}]){
    assert.equal(observerDraw(actor,{...eye,...v},draw),false)
  }
  actor.group.visible=false
  assert.equal(observerDraw(actor,eye,draw),false)
  actor.model.visible=true
  assert.equal(observerDraw(actor,eye,draw),false)
  assert.equal(actor.model.visible,true)
})
