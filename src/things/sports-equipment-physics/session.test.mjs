import test from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {checkpoints} from '../feature-modules/storage.ts'
import {accepts} from './session.ts'
import {SportsEquipment} from './service.ts'

const def={owner:'sport-tennis',kind:'tennis',id:'ball',position:[1,2,-3],velocity:[0,0,-10],writePose(){}}
const auth={revision:1,profileRevision:1,transfer:4,acquire:()=>true,returnBody(){}}
test('new committed pickup supersedes flight across retry and restart',()=>{
 let bytes,fail=true
 const store={read:()=>bytes,write:(_,v)=>{if(fail)throw Error('storage');bytes=v}}
 const open=checkpoints(store),item={id:'sports-equipment-physics',version:1,accepts}
 const slot=open(item,assert.fail)
 const physics=new PhysicsService(),s=new SportsEquipment(physics)
 const first=s.register({...def,authority:auth})
 assert.ok(first.ok)
 // host keeps failed data pending
 assert.throws(()=>slot.write(s.save()),/storage/)
 first.dispose()
 const restart=open(item,assert.fail)
 const resumed=new SportsEquipment(physics,undefined,restart.saved)
 const held=resumed.register({...def,mode:'held',authority:{...auth,holder:'321',transfer:5}})
 assert.ok(held.ok)
 fail=false;restart.write(resumed.save());resumed.dispose()
 const latest=new SportsEquipment(physics,undefined,open(item,assert.fail).saved)
 assert.equal(latest.register({...def,authority:auth}).ok,false)
 assert.equal(physics.states().length,0)
 const r=latest.register({...def,mode:'held',authority:{...auth,holder:'321',transfer:5}})
 assert.equal(latest.read(r.handle).holder,'321')
 assert.equal(physics.states().length,1)
 assert.equal(accepts({objects:[...bytes.data.objects,...bytes.data.objects]}),false)
})
test('missing room, suspended page and removed support do not replay motion',()=>{
 const p=new PhysicsService(),s=new SportsEquipment(p)
 let loaded=false
 p.connectRegions({ready:()=>true,room:()=>loaded})
 const d={...def,authority:{...auth,room:'["building","rink"]'},level:2}
 assert.equal(s.register(d).ok,false)
 loaded=true
 const r=s.register(d)
 assert.ok(r.ok)
 const resume=p.regions.suspend('0_-1')
 p.advance(.1)
 assert.deepEqual(s.read(r.handle).position,def.position)
 resume();p.advance(.1)
 assert(s.read(r.handle).position[2]<-3.9)
 r.dispose()
 const floor=p.registerBody({owner:'field',id:'slab',mode:'static',parts:[{id:'top',shape:{kind:'box',half:[2,.05,2]}}],position:[0,-.05,0]})
 const ball=s.register({...def,id:'other',position:[0,.0335,0],velocity:[0,0,0]})
 p.advance(.4)
 assert(s.read(ball.handle).support)
 floor.remove();p.advance(.2)
 assert(!s.read(ball.handle).support)
 assert(s.read(ball.handle).position[1]<0)
})
test('crowd intervenes before the selected landing and receives one impulse',()=>{
 const p=new PhysicsService(),s=new SportsEquipment(p)
 const person=p.registerBody({owner:'resident',id:'321',material:'flesh',group:'actor',mass:70,gravity:false,
   parts:[{id:'chest',shape:{kind:'sphere',radius:.2}}],position:[1,2,-4]})
 assert.ok(person.ok)
 const r=s.register({...def,gravity:false})
 const events=[]
 s.on('impact',e=>events.push(e))
 const prediction=s.predict(r.handle,4)
 assert.equal(prediction.length,11)
 assert(!events.length)
 p.advance(.2)
 assert.equal(events.length,1)
 assert(Object.isFrozen(events[0]))
 assert(p.read(person.handle).velocity[2]<0)
 assert.equal(events[0].episode,s.read(r.handle).episode)
})
test('variant registration rejects bad geometry, bad coefficients and refused custody',()=>{
 const p=new PhysicsService(),s=new SportsEquipment(p)
 for(const variant of [{mass:0},{drag:2.01},{radius:Infinity},{restitution:-.01},{parts:[]}]){
   assert.equal(s.register({...def,variant}).ok,false)
 }
 assert.equal(s.register({...def,authority:{...auth,acquire:()=>false}}).ok,false)
 assert.equal(p.states().length,0)
 const r=s.register({...def,variant:{mass:.12,parts:[{id:'bag',shape:{kind:'box',half:[.03,.04,.03]}}]}})
 assert.deepEqual(s.read(r.handle).parts,['bag'])
 assert.equal(s.read(r.handle).mass,.12)
 assert.equal(s.predict(r.handle,-1).length,1)
 assert.equal(s.predict(r.handle,4).length,361)
})
test('invalid wind and a failed renderer are local to their object',()=>{
 const p=new PhysicsService(),s=new SportsEquipment(p),events=[]
 s.on('*',e=>events.push(e))
 const r=s.register({...def,writePose(){throw Error('asset')}})
 let writes=0
 const other=s.register({...def,id:'other',position:[3,2,-3],writePose(){writes++}})
 s.supplySurface((_,h)=>({wind:h===r.handle?[NaN,0,0]:[5,0,0]}))
 p.advance(.1)
 assert(writes>0&&s.read(other.handle).velocity[0]>0)
 assert(events.some(e=>e.kind==='fault'&&e.object===r.handle))
 r.dispose();r.dispose()
 assert.equal(events.filter(e=>e.kind==='removed').length,1)
})
