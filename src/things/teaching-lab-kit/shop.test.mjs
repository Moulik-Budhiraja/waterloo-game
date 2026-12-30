import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshBasicMaterial} from 'three'
import {readFileSync} from 'node:fs'
import {readAsset,shapesFor} from '../asset-pipeline/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {stations} from './stations.ts'
import {planLab,intersects,gallery,hatch,place} from './plan.ts'
import {publishLab,key} from './install.ts'
import {interior,where} from '../../../tests/world.mjs'

test('shop operator strips and centre route',()=>{
 const plan=planLab({city:'Waterloo',building:'E3',level:2,room:'2121',height:2.6,polygon:[[-3,-2.5],[3,-2.5],[3,2.5],[-3,2.5]],
  doors:[{x:0,z:2.5,w:1.2,d:.1}],windows:[],holes:[],inventory:[],forbidden:[],date:'2026-12-26',seed:37,use:'shop'})
 assert.deepEqual(plan.placements.map(p=>p.x),[-2.05,0,2.1])
 for(const p of plan.placements){
  assert.equal(p.approach.d,1.2)
  assert(!intersects(p,{x:0,z:.8,w:1.2,d:3.4}))
  for(const q of plan.placements)assert(!intersects(p,q.approach))
 }
})
function install(ref,level,plan,saved,lost=new Set()){
 const room=interior(where(ref),level),solver=new PhysicsService(),damage=new DamageModel(saved)
 damage.bindOwner('teaching-lab-kit')
 const mesh=new Mesh(room.m.geometry(),new MeshBasicMaterial())
 room.body=mesh.geometry;room.group.add(mesh)
 const group=new Group(),api=stations(),events=[]
 api.subscribe(e=>events.push(e))
 const rows=plan.map(p=>{
  const asset=readAsset(JSON.parse(readFileSync('public/assets/things/teaching-lab-kit/'+p.model+'/manifest.json')))
  group.add(new Group())
  return {...p,power:true,parts:asset.parts.map(k=>k.id),shapes:shapesFor(asset,{instance:p.id})}
 })
 const close=publishLab(room,{group,stations:rows,release(){group.removeFromParent()}},damage,solver,api,lost,()=>{},new Map())
 const point=(x,y,z)=>{const [a,b]=room.world(x,z);return [a,y+room.y,b]}
 function hit(i,k,dose=20){
  const target=key(rows[i].id,k),producer='teaching-lab-kit',serial=damage.next(producer)
  const q={producer,serial,actor:'client',event:'e'+serial,incident:'i'+serial,revision:damage.readPart(target).revision,target,cause:'explicit',dose,point:[0,1,0],normal:[0,0,-1],zone:'torso',time:0}
  const result=damage.applyBatch([q])
  assert.equal(result.status,'accepted',result.reason)
  assert.deepEqual(damage.applyBatch([q]),result)
  return damage.readPart(target).cp
 }
 return {api,hit,point,solver,damage,events,close,lost}
}
test('QNC publication, removed interval, saved opening and teardown',()=>{
 const plan=gallery(),a=install('QNC',1,plan)
 const ray=i=>a.solver.ray(a.point(plan[i].x,2,-7),a.point(plan[i].x,2,-6.25))
 assert.equal(ray(7)[0].part,'pane')
 assert.equal(a.hit(7,'pane'),50);assert.equal(ray(7)[0].part,'pane')
 assert.equal(a.hit(7,'pane'),0);assert(!ray(7).length)
 assert.equal(ray(6)[0].part,'pane');assert.equal(ray(8)[0].part,'pane')
 assert.equal(a.events.filter(e=>e.cause==='seal').length,1)
 const saved=a.damage.save()
 a.close();assert.equal(a.solver.states().length,0)
 const b=install('QNC',1,plan,saved)
 assert(!b.api.readStation(plan[7].id).seal)
 assert(!b.events.some(e=>e.cause==='seal'));b.close()
})
test('E3 and shop profiles',()=>{
 const a=install('E3',2,hatch())
 assert.equal(a.solver.states().length,1);a.close()
 const b=install('C2',0,[place('inspect','mill',-64,17,Math.PI)])
 assert.equal(b.hit(0,'column'),95);assert.equal(b.hit(0,'housing'),90);b.close()
})
test('book after fault, sparse vessel transfer and duplicate delivery',()=>{
 for(const count of [10,11]){
  const plan=[place('inspect','wet',-64,17,Math.PI)],a=install('C2',0,plan)
  const r=a.api.readStation('inspect'),b=a.api.bookBatch([['inspect','z',r.revision,'bottle0'],['inspect','a',r.revision,'bottle0']])
  assert.equal(b[0].actor,'a');assert(!b[1])
  if(count===10)a.hit(0,'bottle0')
  a.hit(0,'rack',200);a.hit(0,'rack',200)
  assert.equal(a.lost.size,count)
  assert.equal(a.solver.states().filter(s=>s.mass===.25).length,count)
  assert(!a.api.commitWork(b[0],r.revision))
  assert.equal(a.events.filter(e=>e.kind==='invalidated').length,1)
  const saved=a.damage.save();a.close()
  const c=install('C2',0,plan,saved,a.lost)
  assert.equal(c.solver.states().length,1);c.close()
 }
})
test('real material receipts, occupied replacement, second fault and power cycle',()=>{
 const plan=[place('inspect','filtered',-64,15.824,Math.PI)],a=install('C2',0,plan)
 const id=plan[0].id,read=()=>a.api.readStation(id)
 const token=a.api.book(id,'worker',read().revision)
 const ray=()=>a.solver.ray(a.point(-64,1.3,15),a.point(-64,1.3,15.55))
 assert.equal(ray()[0].part,'sash')
 assert.equal(a.hit(0,'sash'),50);assert.equal(ray()[0].part,'sash')
 assert.equal(a.hit(0,'sash'),0);assert(!ray().length)
 assert(!a.api.commitWork(token,read().revision))
 assert.equal(a.events.filter(e=>e.kind==='invalidated').length,1)
 const saved=a.damage.save();a.close()
 const b=install('C2',0,plan,saved),m=b.damage,producer='teaching-lab-kit'
 assert(!b.api.readStation(id).available)
 function repair(k,amount){
  const target=key(id,k),job='repair/'+m.next(producer)
  const terms=()=>({target,producer,job,incident:job,actor:'tech',authorizedBy:producer,serial:m.next(producer),
   receipt:'receipt/'+m.next(producer),revision:m.readPart(target).revision})
  assert.equal(m.beginRepair(terms()).status,'accepted')
  assert.equal(m.advanceRepair({...terms(),phase:'working'}).status,'accepted')
  const finish={...terms(),replacement:amount===100,clear:true,amount}
  if(amount===100){
   b.api.setHost(id,{occupied:true});assert.equal(m.finishRepair(finish).reason,'occupied')
   b.api.setHost(id,{occupied:false})
  }
  const result=m.finishRepair(finish);assert.equal(result.status,'accepted',result.reason)
  assert.deepEqual(m.finishRepair(finish),result)
 }
 repair('sash',100)
 assert(b.api.readStation(id).available)
 assert.equal(b.solver.ray(b.point(-64,1.3,15),b.point(-64,1.3,15.55))[0].part,'sash')
 b.hit(0,'sash',40);assert.equal(b.hit(0,'valves',76),24)
 repair('sash',100);assert(!b.api.readStation(id).available)
 repair('valves',1);assert.equal(b.api.readStation(id).condition.valves,25)
 for(const power of [false,true]){
  b.api.setHost(id,{power});assert.equal(b.api.readStation(id).pilot,power)
  assert(!b.api.readStation(id).booking)
 }
 b.close()
})
