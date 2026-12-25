// Node 24. Probe the current resolver's delayed-report contract, without running a game.
import assert from 'node:assert/strict'
import {createActivity} from '../../../../src/things/player-activity-state/index.ts'
import {registerOwners,route} from '../../../../src/things/player-activity-state/live.ts'
import {createResolver} from '../../../../src/things/interaction-arbitration/index.ts'
import {choices} from '../../../../src/things/interaction-arbitration/live.ts'

const zero={x:0,y:0,z:0}
const view={actor:'player',item:'fists',lens:zero,feet:zero,width:960,height:540,fov:55,yaw:0,
 matrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],clear:()=>true}
for(const [probe,expected] of [
 ['winner key','begin cancel'],
 ['cancel first','begin cancel'],
 ['miss first','begin miss finish'],
 ['contact','begin contact commit finish']
]){
 const activity=createActivity()
 registerOwners(activity)
 const resolver=createResolver(activity),events=[]
 const offer=choices()({label:'Sit down',point:{x:0,y:-.616,z:0,seat:0,radius:1.77}},false,()=>{})
 let token,handle
 resolver.subscribe(e=>{if(e.serial)events.push(e.event)})
 resolver.register({id:'life',query:()=>[offer],begin(h){
  handle=h
  token=activity.begin('sit',{owner:'life',target:probe==='winner key'?h.winner.key:offer.context.target})
  return 'pending'
 }})
 resolver.present(view)
 for(const down of [true,false])resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down})
 assert.ok(token)
 if(probe==='cancel first'){
  activity.cancel(token,'miss')
  assert.equal(handle.report('miss'),false)
 }else if(probe==='miss first'){
  assert.ok(handle.report('miss'))
  assert.ok(activity.commit(token,{success:false}))
  assert.ok(handle.report('finish'))
  activity.finish(token)
 }else if(probe==='winner key'){
  assert.equal(handle.report('contact'),false)
  activity.cancel(token,'test cleanup')
 }else{
  assert.ok(handle.report('contact'))
  assert.ok(activity.commit(token,{seat:offer.context.target}))
  assert.ok(handle.report('commit'))
  activity.recover(token)
  activity.finish(token)
  assert.ok(handle.report('finish'))
  assert.equal(activity.read().body,'seated')
  assert.ok(route(activity,'interact'))
  const use=activity.begin('use',{owner:'life',target:'gesture',subtype:'eat',movement:'free'})
  assert.ok(use)
  assert.equal(route(activity,'interact'),false)
  assert.ok(activity.can('cancel',{owner:'life',token:use}).allowed)
  activity.cancel(use,'test cleanup')
  assert.ok(route(activity,'interact'))
 }
 assert.equal(events.join(' '),expected)
 console.log(probe,events)
 resolver.dispose()
 activity.dispose()
}
