import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {messaging,accepts} from './index.ts'
import {fixture} from '../phone-network-and-numbers/fixture.ts'
import {network} from '../phone-network-and-numbers/network.ts'
import {routing} from '../phone-network-and-numbers/routing.ts'
import {createResidents} from '../resident-model/index.ts'
import {relationships} from '../relationships/index.ts'
import {trials} from '../../../tools/things/messaging-backend/trials.mjs'

const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const game={phoneQA:{fixture,isolated:network,provider:routing},homes:{town},residents:{isolated:createResidents},
  relationshipProbe:{reset:relationships},messagingQA:{reset:messaging}}
for(const n of [2,3])test('private messaging trial '+n,()=>assert.ok(trials(n,game)))
test('reject invalid clocks, duplicate IDs, missing grants of historical access and orphan turns',()=>{
  const cursor=Date.UTC(2026,8,17),d={cursor,revision:1,lines:[],receipts:[],turns:[],drafts:[]}
  assert.ok(accepts(d))
  const l={from:'player',to:'p0003',id:1,created:cursor,body:'Hi',intent:'note'}
  for(const lines of [[l,l],[{...l,read:cursor}],[{...l,created:-1}],[{...l,parent:1}],[{...l,closed:'cancelled',sent:cursor}]])
    assert.equal(accepts({...d,lines}),false)
  assert.equal(accepts({...d,turns:[{actor:'p0003',message:1,due:cursor+1}]}),false)
})
