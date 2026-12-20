import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {createHost} from '../../../src/things/feature-modules/index.ts'
import {WorldStreaming} from '../../../src/things/world-streaming/index.ts'
import placement from '../../../src/things/placement-data/thing.ts'
import registry from '../../../src/things/campus-building-registry/thing.ts'

// Exercise actual ticket publication, feature ordering and save/teardown.
// Only stream directory metadata is synthetic. Read the real checked family cells.
test('late host, failed destination, recovery, departure and restart',async t=>{
 const version='a'.repeat(64),arts={x:57.8,z:58.1},village={x:-981,z:-17}
 let stream,placements,service,fault,attempts=0,held
 const writes=[]
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  if(url.startsWith('/assets/things/world-streaming/')){
   const key=url.split('/').pop().split('.')[0], [x,z]=key.split('_').map(n=>Number(n)*256)
   return Response.json({version,key,schema:1,covered:true,bounds:[x,z,x+256,z+256],ground:{bytes:0}})
  }
  if(fault==='cell'&&url.includes('/places/-4_-1_')){
   attempts++
   return new Response(null,{status:404})
  }
  if(held&&url.includes('/places/-4_-1_')){
   const job=held
   held=undefined
   job.signal=options.signal
   job.started.resolve()
   await job.response.promise
  }
  return new Response(fs.readFileSync(join('public',url)))
 })
 const host=createHost([placement,registry,{
  id:'world-streaming',
  async setup(ctx){
   stream=new WorldStreaming(version)
   ctx.onCleanup(()=>stream.stop())
   await stream.prepare(arts,'start').commit()
   return {service:stream}
  }
 },{
  id:'test-reader',requires:['placement-data',registry.id],
  setup(ctx){
   service=ctx.get(registry.id)
   placements=ctx.get('placement-data')
   ctx.onCleanup(stream.register({id:ctx.id,layer:ctx.id,stage(){
    return {publish(){
     if(fault==='publish'){
      assert.equal(service.byFootprint('campus',43250590).status,'unavailable')
      assert.equal(service.byFootprint('campus',43250626).code,'LIB')
      throw Error('next provider failed')
     }
    },dispose(){},rollback(){},snapshot(){}}
   }}))
   return {}
  }
 }],{}, {read:()=>undefined,write:id=>writes.push(id)})
 t.after(()=>host.stop())
 await host.start()
 const prior=stream.current(),lib=service.byFootprint('campus',43250626)
 assert.equal(lib.code,'LIB')
 const job=held={started:Promise.withResolvers(),response:Promise.withResolvers()}
 const ticket=stream.prepare(village,'flight')
 await job.started.promise
 ticket.cancel()
 await assert.rejects(ticket.ready,{name:'AbortError'})
 assert(job.signal.aborted)
 assert.equal(service.local(lib.id),lib)
 job.response.resolve()
 for(fault of ['cell','publish']){
  await assert.rejects(stream.prepare(village,'flight').commit(),fault==='cell'?/HTTP 404/:/next provider failed/)
  assert.equal(stream.current(),prior)
  assert.equal(service.local(lib.id),lib)
  assert.equal(service.byFootprint('campus',43250590).status,'unavailable')
 }
 assert.equal(attempts,2)
 fault=undefined
 await stream.prepare(village,'flight').commit()
 const central=service.byFootprint('campus',43250590)
 assert.equal(central.code,'REV')
 assert(service.members(central.parent).includes(central))
 assert.equal(service.local(lib.id).status,'unavailable')
 const group=(await service.resolve('REV')).record
 assert.equal(group.id,central.parent)
 assert(group.members.includes(central.id))
 await stream.prepare(arts,'restore').commit()
 assert.equal(service.local(lib.id).code,'LIB')
 assert.equal(service.local(central.id).status,'unavailable')
 const old=service
 host.stop();host.stop()
 assert.deepEqual(placements.inspect(),[])
 assert.equal(stream.stats().subscribers,0)
 assert.equal(old.local(lib.id).status,'unavailable')
 await host.start()
 assert.notEqual(old,service)
 assert.equal(service.local(lib.id).code,'LIB')
 await assert.rejects(old.resolve('PHR'),{name:'AbortError'})
 host.stop()
 assert.deepEqual(writes,[])
})
