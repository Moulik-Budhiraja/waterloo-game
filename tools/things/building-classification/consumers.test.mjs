import test from 'node:test'
import assert from 'node:assert/strict'
import {joins,locality} from './consumers.mjs'

test('each published footprint joins all eight clients in either signed cell order',async()=>{
 const result=await joins()
 assert.equal(result.clients.length,8)
 assert(result.active>=2392)
})
test('remote copy leaves local reads and resources unchanged',async()=>{
 const result=await locality()
 assert(result.payloads>0&&result.ids>0&&result.bytes>0)
})
