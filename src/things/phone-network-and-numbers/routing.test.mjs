import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './fixture.ts'
import {routing} from './routing.ts'
import {network} from './network.ts'
import {listings} from './directory.ts'
import {consumers} from '../../../tools/things/phone-network-and-numbers/signal.mjs'

const registry={snapshot:()=>({people:[]}),get:id=>({id}),current:()=>({}),fact:()=>true}
const first=[...listings.keys()][0]
test('coverage thresholds, provider requests, callback expiry and power',()=>{
  const probe=network(registry,undefined,[],()=>{})
  assert.equal(consumers({fixture,provider:routing,probe,first}).commits,20)
})
test('loss releases both ends, no redial, emergency preemption and blocked callbacks',()=>{
  const probe=network(registry,undefined,[],()=>{})
  const f=fixture(),r=routing(f.phone,probe,()=> 'outside')
  const req={actor:'player',device:'original',channel:'call',event:'call',target:first}
  const h=r.admit(req)
  assert.equal(r.admit({...req,event:'other'}),'busy')
  assert(r.complete(h))
  let drops=0
  r.watch(e=>{if(e.type==='disconnected')drops++})
  const e=r.admit({...req,channel:'emergency',target:'911',event:'emergency'})
  assert(!r.release(h)&&!r.busy(first)&&r.complete(e))
  r.location('unknown');r.location('outside')
  assert.equal(drops,2)
  assert(!r.release(e)&&!r.busy('player'))
  assert.equal(r.admit(req),'duplicate')
  r.callback('trip','p0003','player',true)
  const c={...req,event:'callback',target:'p0003'}
  const grant=r.admit(c)
  probe.block({kind:'block',from:'player',to:'p0003',origin:'meeting',producer:'test',serial:1,event:'block',instant:0,expected:0,left:'give',right:'accept'})
  assert(!r.complete(grant)&&r.can(c)==='unavailable')
})
test('a branch alias survives restore without spending a second line and cannot take a reserved number',()=>{
  const p=network(registry,undefined,[],()=>{})
  const key=JSON.stringify(['market','Waterloo',4,1]),alias=JSON.stringify(['shop','Waterloo',4,1])
  const row={key,name:'Desk',state:'open',aliases:[alias]}
  const update={source:'market',revision:1,rows:[row]}
  assert(p.registerBranches(update)&&p.registerBranches(update))
  assert.equal(p.save().extra.length,1)
  const next=network(registry,p.save(),[],()=>{})
  assert.equal(next.business(key).number,next.business(alias).number)
  assert(!next.registerBranches({...update,revision:2,rows:[{...row,aliases:[first]}]}))
  assert(next.registerBranches({...update,revision:2,rows:[{...row,state:'retired'}]}))
  assert(!next.business(alias))
})
test('incoming calls require authority in the calling direction and release on loss of recipient signal',()=>{
  const p=network(registry,undefined,[],()=>{}),f=fixture(),r=routing(f.phone,p,()=> 'outside')
  const req={actor:'player',device:'original',channel:'call',incoming:true,target:'p0003',event:'taxi'}
  assert.equal(r.can(req),'unavailable')
  assert(r.callback('trip','player','p0003',true))
  assert.equal(r.can({...req,incoming:false}),'unavailable')
  const h=r.admit(req)
  assert(r.complete(h))
  r.endpoint('p0003',{powered:false})
  assert(!r.busy('player')&&!r.busy('p0003')&&!r.release(h))
  r.endpoint('p0003',{powered:true})
  assert.equal(r.admit(req),'duplicate')
  r.callback('trip','player','p0003',false)
  assert(!r.callback('trip','player','p0003',true))
})
