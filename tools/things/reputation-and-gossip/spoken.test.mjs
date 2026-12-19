import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {relationships} from '../../../src/things/relationships/index.ts'
import {Perception} from '../../../src/things/perception/index.ts'
import {gossip,accepts} from '../../../src/things/reputation-and-gossip/index.ts'

function setup(){
 const r=createResidents(780),p=new Perception(),social=relationships(r)
 const [a,b,owner]=['A','B','owner'].map(x=>r.role('test',x))
 const eye={world:'waterloo',x:0,y:0,z:0,yaw:0},listener={...eye,x:6}
 const scene={light:()=>1,hits:()=>[]}
 p.attach(r);p.registerScene(()=>scene);p.track(a,()=>eye)
 const point={x:0,y:1.38,z:-2}
 const event=p.prepare({world:'waterloo',revision:0,actor:'player',action:'shove',place:'University of Waterloo Station',
  points:['contact','torso','other'].map(role=>({...point,role})),sound:{...point,kind:'impact'}})
 assert(event.commit())
 const handle=event.facts.get(a).handle
 const seq=p.account(a,handle,[]).sequence
 const make=saved=>gossip(r,p,social,saved,id=>id===a?eye:listener,()=>{},()=>{})
 const g=make()
 const record=()=>g.record(seq,0,owner,new Map([[a,handle]]))
 assert.equal(record(),'committed')
 assert.equal(record(),'duplicate')
 return {a,b,p,g,handle,listener,scene,make}
}
test('resident hears once at six metres, keeps the original through correction and reload',()=>{
 const {a,b,g,p,handle,make}=setup()
 assert(g.turn(a,b,0));assert(!g.turn(a,b,0))
 g.advance(500,.5);g.advance(1000,1)
 const [s]=g.save()[0].statements
 assert.equal(p.account(b,s.handle,['visible']).visible.action,'shove')
 assert.equal(p.account(b,s.handle,['heard']).heard,undefined)
 assert.equal(g.correct(b,handle,1100),'invalid')
 assert.equal(g.correct(a,handle,1100),'committed')
 const saved=g.save()
 assert(accepts(saved))
 assert.equal(p.account(b,saved[0].statements[0].correction,[]).corrects,p.account(b,s.handle,[]).sequence)
 assert.equal(p.account(a,handle,['visible']).visible.action,'shove')
 const restored=make(saved)
 assert.equal(restored.replay(s),'duplicate');assert(!restored.turn(a,b,1200));assert(!restored.turn(a,'player',1200))
 saved[0].statements[0].parent='missing'
 assert(!accepts(saved))
 g.stop();assert(!g.turn(a,b,2000))
})
for(const barrier of ['clear','door','wall','floor','distance','language']){
 test('a single failed phrase sample prevents delivery: '+barrier,()=>{
  const {a,b,g,scene,listener}=setup()
  assert(g.turn(a,b,0,barrier!=='language'))
  g.advance(500,.5)
  if(barrier==='distance')listener.x=6.001
  else if(barrier!=='language'){listener.x=3;scene.hits=()=>[{kind:barrier,id:'test'}]}
  g.advance(699,.699)
  listener.x=6;scene.hits=()=>[]
  g.advance(1000,1)
  assert.equal(g.save()[0].statements.length,0)
 })
}
