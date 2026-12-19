import test from 'node:test'
import assert from 'node:assert/strict'
import {Directory,directory,digits,normalize} from './directory.ts'
import {rows} from './v1.ts'
import {network,willing,accepts} from './network.ts'
import {cohort} from '../../../tools/things/phone-network-and-numbers/generate.mjs'
import town from '../../../public/assets/population.json' with {type:'json'}
import campus from '../../../public/assets/campus.json' with {type:'json'}

test('survey, reverse mapping and final reservation',()=>{
  const d=directory()
  assert.equal(d.reverse.size,2711)
  assert.equal(d.slots.size,2711)
  const totals=[0,0,0]
  for(const [key,slot] of d.slots){
    const number=digits(slot)
    assert.equal(d.reverse.get(number),key)
    totals[['519','226','548'].indexOf(number.slice(0,3))]++
  }
  assert.deepEqual(totals,[904,904,903])
  assert.equal(d.reverse.get('5190131375'),'p0003')
  for(const k of ['shops','blocks','foods'])campus[k].reverse()
  assert.deepEqual(cohort(town.people.reverse(),campus),rows)
  const last=new Directory(2999999)
  assert.equal(last.append(['end']),'ok')
  assert.equal(last.append(['overflow']),'capacity')
  assert.deepEqual([...last.reverse],[['5480115537','end']])
  assert.equal(normalize('+1 (519) 013-1375'),'5190131375')
  for(const bad of ['9-11','+5190131375','5190131375\n','519a0131375','51901313750'])assert.equal(normalize(bad),undefined)
})
test('both participants decide separately',()=>{
  for(const trust of [-1,0,1])for(const meetings of [1,2]){
    assert.equal(willing(trust,meetings),trust===1||trust===0&&meetings===2)
    assert.equal(willing(trust,meetings,true),trust>=0)
  }
})
const registry={snapshot:()=>({people:[]}),get:id=>({id,revision:0}),current:()=>({}),fact:()=>true}
test('one way, retry, block, unblock, removal and restore',()=>{
  const p=network(registry,undefined,[],()=>{})
  const from='p0003',to='p0004'
  const change=kind=>({from:kind==='offer'?from:to,to:kind==='offer'?to:from,kind,producer:'dialogue',
    expected:p.revision(),serial:p.revision()+1,event:kind,instant:1,origin:'meeting',left:'give',right:'accept'})
  let count=0
  p.subscribe(to,()=>count++)
  const c=change('offer')
  assert.deepEqual(p.exchange(c),c)
  assert.deepEqual(p.exchange(c),c)
  assert.equal(p.exchange({...c,instant:2}),'conflict')
  assert.equal(count,1)
  assert(!p.contact(from,to))
  assert(p.contact(to,from))
  p.block(change('block'));assert(!p.contact(to,from))
  p.block(change('unblock'));assert(p.contact(to,from))
  p.removeContact(change('remove'));assert(!p.contact(to,from))
  const data=p.save()
  assert(accepts(data))
  assert(!network(registry,data,[],()=>{}).contact(to,from))
  data.events[0].serial=9;assert(!accepts(data))
  p.stop();p.stop();assert.equal(p.exchange(c),'unavailable')
})
test('Nora and Bea both consent on the same committed meeting, with independent trust and familiarity',()=>{
  const from='p0003',to='p0004'
  let a,b
  const p=network({...registry,edge:id=>id===from?a:b},undefined,[],()=>{})
  for(const x of [-1,0,1])for(const y of [-1,0,1])for(const i of [1,2])for(const j of [1,2]){
    a={trust:x,familiarity:i};b={trust:y,familiarity:j}
    const serial=p.revision()+1
    const input={from,to,producer:'plan',event:'plan/'+serial,serial,expected:serial-1,instant:serial}
    const receipt=p.conversation(input)
    assert.equal(receipt.left==='give',x>0||x===0&&i===2)
    assert.equal(receipt.right==='accept',y>0||y===0&&j===2)
    assert.equal(p.conversation(input),receipt)
  }
})
