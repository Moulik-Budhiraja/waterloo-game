import assert from 'node:assert/strict'
import test from 'node:test'
import {municipality} from '../held-props-and-grips/municipality.ts'
import {custody,observe} from './custody.ts'
import {createInventory,itemId,profiles} from '../inventory-and-ownership/index.ts'
import {Perception} from '../perception/index.ts'
import {Registry,profileKey} from '../held-props-and-grips/registry.ts'
import {defaults} from '../held-props-and-grips/profiles.ts'

const place={anchor:'table',city:'Kitchener',room:'cafe',level:1,xyz:[1718.89,.8,1641.04],q:[0,0,0,1]}
const id=itemId('cafe','bag'),child=itemId('cafe','wallet')
function inventory(){
  const graph=createInventory()
  graph.register('cafe',1,{units:[
    {key:'bag',def:profiles.satchel,owner:'resident',place,grants:[{actor:'player',uses:['pickup'],end:720,lender:'resident'}]},
    {key:'wallet',def:profiles.wallet,owner:'player',place:{parent:id,slot:'main'}}]})
  return graph
}
test('grant expiry, issuer-only taking, duplicate receipt and subtree across restore',()=>{
  assert.equal(municipality(place.xyz[0],place.xyz[2]),place.city)
  for(const minute of [719,720]){
    const graph=inventory(),unit=graph.get(id)
    const q=custody(unit,'cafe',1,minute)
    assert.equal(q.changes[0].kind,minute===719?'hold':'take')
    assert.notEqual(graph.preview({...q,producer:'other'}).status,'valid')
    const plan=graph.preview(q)
    assert.equal(plan.status,'valid')
    q.expected=plan.expected
    assert.equal(graph.commit(q).status,'committed')
    assert.equal(graph.commit(q).status,'duplicate')
    const copy=createInventory(graph.save())
    assert.equal(copy.history(id).length,1)
    assert.equal(copy.get(id).owner,'resident')
    assert.equal(copy.get(id).thefts?.length??0,+(minute===720))
    assert.equal(copy.get(child).holder,'player');assert.equal(copy.get(child).grip,0)
    assert.equal(copy.get(child).thefts,undefined)
    assert.equal(custody(copy.get(id),'cafe',2,minute),undefined)
    for(const owner of ['unowned','unresolved'])assert.equal(custody({...unit,owner},'cafe',1,minute),undefined)
  }
})
test('separate perception replay, exclude owner and do not reconfirm',()=>{
  const player={x:0,y:0,z:0,heading:0,elapsed:.58}
  for(const mode of ['clear','glass','wall','masked','away','down']){
    const service=new Perception()
    service.registerScene(()=>({light:()=>1,hits:()=>['glass','wall'].includes(mode)?[{id:'pane',kind:mode==='glass'?'clear':'wall'}]:[]}))
    const pose={world:'waterloo',x:0,y:0,z:-2.5,yaw:mode==='away'?0:Math.PI,unconscious:mode==='down'}
    let notices=0
    const publish=observe({player,rooms:{}},(sample,time)=>{
      sample.points.find(v=>v.role==='face').mask=mode==='masked'
      const p=service.prepare(sample,new Map([['owner',pose],['observer',pose]]),time)
      p.numbers.set('observer',1);p.numbers.set('owner',2)
      assert.equal(!!p.facts.get('observer')?.visible?.action,['clear','glass','masked'].includes(mode))
      return p
    },{x:.25,y:.812,z:-.45},{x:.25,y:.812,z:-.5},'owner',2,()=>notices++)
    assert.deepEqual(publish(),['clear','glass'].includes(mode)?[1]:[])
    assert.deepEqual(publish(),[])
    assert.equal(notices,+['clear','glass'].includes(mode))
    service.stop()
  }
})
test('Grips binding retains incumbent at 18 seconds, releases both late results and ignores a stopped generation',async()=>{
  const pending=[],events=[],profile=defaults[1],key=profileKey(profile.kind,profile.variant)
  const r=new Registry(type=>events.push(type))
  const load=()=>new Promise(done=>pending.push(done))
  r.register('cups',1,[profile])
  const prior=await r.ready(key,1)
  r.register('cups',2,[profile],load);await Promise.resolve()
  const fail=assert.rejects(r.ready(key,2),/unavailable/)
  for(const dt of [8,2,8]){r.advance(dt);await Promise.resolve()}
  await fail
  assert.equal(await r.ready(key,1),prior)
  const stop=r.register('cups',3,[profile],load);await Promise.resolve()
  stop();stop()
  r.register('cups',4,[profile])
  let released=0
  for(const done of pending)done({release:()=>released++})
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(released,3);assert.equal(events.filter(v=>v==='ready').length,2)
  assert.equal(r.current.get(key).revision,4)
  r.dispose()
})
