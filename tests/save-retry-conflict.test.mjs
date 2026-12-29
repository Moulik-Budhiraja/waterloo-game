import test from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from '../src/things/save-state/store.ts'

test('a quota retry keeps local edits without replacing progress saved by another tab',()=>{
  const id='progress',owner={id,version:1,accepts:Number.isInteger}
  const row=data=>({version:1,data})
  const disk=new Map()
  let quota=false
  const storage={
    getItem:key=>disk.get(key)??null,
    setItem(key,value){
      if(quota)throw new DOMException('Full','QuotaExceededError')
      disk.set(key,value)
    }
  }
  const tab=()=>createStore([owner],()=>storage)
  const local=tab(),other=tab()
  local.write(id,row(1))
  quota=true
  local.write(id,row(2))
  assert.equal(local.status(id),'pending')
  assert.deepEqual(other.read(id),row(1))

  quota=false
  other.write(id,row(3))
  assert.equal(other.status(id),'durable')
  // Retry directly, before any local read can detect the changed bytes.
  local.write(id,row(2))
  assert.equal(local.status(id),'conflict')
  assert.deepEqual(local.read(id),row(2))
  assert.deepEqual(tab().read(id),row(3))

  local.write(id,row(4))
  assert.deepEqual(local.read(id),row(4))
  assert.equal(local.status(id),'conflict')
  assert.deepEqual(tab().read(id),row(3))
})
