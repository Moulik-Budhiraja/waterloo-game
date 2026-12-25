import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Scene,Box3,Vector3} from 'three'
import {homeLights,accepts} from '../src/things/home-lighting-fixtures/service.ts'
import {furniture} from '../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../src/things/damage-model/model.ts'
import {registry} from '../src/things/night-light-rendering/index.ts'

function setup(t){
  t.mock.method(globalThis,'fetch',async path=>new Response(await readFile('public'+path)))
  const scope=new AbortController(),inventory=createInventory(),host=registry()
  const api=furniture(scope.signal,{inventory,damage:new DamageModel()})
  const lights=homeLights(api,host.service,scope.signal,()=>{},[],()=>0)
  const ticket={id:'a',branch:'lights',level:1,city:'Kitchener',room:'north',owner:'H',permitted:['player','R'],
    plate:[0,1.27,-2],dome:[0,2.75,0],scene:new Scene(),power:true,supported:()=>true,route:()=>true}
  t.after(()=>{lights.stop();api.clear();host.stop();scope.abort()})
  return {ticket,api,lights,host,inventory}
}
test('fixed dome, clear stance, actual hand point, optical pole and supply revisions',async t=>{
  const {ticket,api,lights,host}=setup(t)
  const u=await lights.attach(ticket)
  assert.equal(lights.catalogue().length,2)
  const box=new Box3().setFromObject(u.models[1].scene,true)
  assert(Math.abs(box.max.y-2.75)<.00001)
  assert(Math.abs(box.min.y-2.629)<.00001)
  assert(Math.abs(box.getSize(new Vector3()).x-.279)<.00001)
  const evidence={profile:'adult',minute:1320,stance:true,reach:true,level:true,clear:true}
  const p=api.points(u.control,'player','use',evidence)[0]
  assert.equal(p.reason,'ready')
  assert.deepEqual(api.sockets(u.control)('hand').center,[0,1.27,-1.964])
  const token=api.reserve({id:u.control,actor:'player',producer:'home-lighting-fixtures',operation:'1',target:'operate',expected:p.expected},evidence).token
  assert(token)
  assert(api.contact(token,{...evidence,actor:'player',target:'operate',confirmed:true}).ok)
  api.release(token,'exit')
  u.commit()
  const sample=()=>host.service.at({x:0,y:1.629,z:0,level:1},{x:0,y:1,z:0}).lux
  assert(Math.abs(sample()-104.832)<.001)
  lights.setSupply('lights',false,2)
  assert.equal(lights.setSupply('lights',true,1),'stale')
  assert.equal(sample(),0);assert(u.read().on)
  assert(accepts(lights.save()));assert(!accepts([...lights.save(),...lights.save()]))
  lights.setSupply('lights',true,3);assert(Math.abs(sample()-104.832)<.001)
  lights.release('a');assert.equal(sample(),0);assert.equal(ticket.scene.children.length,0)
})
test('late or failed finish leaves no draft, retry binds once',async t=>{
  const {ticket,lights,inventory,host}=setup(t)
  const gate=Promise.withResolvers(),ready=Promise.withResolvers()
  const late=lights.attach(ticket,undefined,()=>{ready.resolve();return gate.promise})
  await ready.promise;lights.release('a')
  await assert.rejects(lights.attach(ticket,undefined,async()=>{throw Error('finish')}),/finish/)
  assert.equal(inventory.audit().count,0)
  await lights.attach(ticket);gate.resolve()
  await assert.rejects(late,{name:'AbortError'})
  assert.equal(host.service.current().sources.length,1)
  assert.equal(lights.audit('Kitchener').length,1)
  assert.equal(inventory.audit().count,2)
  assert.equal(lights.propose({...ticket,dome:[0,2.220,0]}),false)
})
test('all authored levels meet geometry limits, only full detail is enabled',async t=>{
  const {api,lights,ticket}=setup(t)
  const u=await lights.attach(ticket)
  const {costFor,loadLevel}=await import('../src/things/asset-pipeline/index.ts')
  for(const [i,limit] of [2000,500,100].entries()){
    let total=0
    for(const {asset} of api.catalogue({family:'home-lighting-fixtures'})){
      assert.equal(asset.levels[i].eligible,i===0)
      const model=await loadLevel(asset,'clean',i,new AbortController().signal)
      const cost=costFor(asset,'clean',i,{instance:'test'},1)
      let tris=0
      model.scene.traverse(o=>{if(o.isMesh)tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3})
      assert.equal(cost.triangles,tris)
      total+=tris
      model.release()
    }
    assert(total<=limit)
  }
  assert.equal(ticket.scene.children.length,2)
  const [hardware,bowl]=ticket.scene.children
  assert.equal(hardware.geometry.index.count/3+bowl.geometry.index.count/3,1728)
  assert.equal(bowl.material.emissive.r,0)
  u.commit();assert.equal(bowl.material.emissive.r,2)
  lights.setSupply(ticket.branch,false,1);assert.equal(bowl.material.emissive.r,0)
})
