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
  const damage=new DamageModel(),api=furniture(scope.signal,{inventory,damage})
  const lights=homeLights(api,host.service,scope.signal,()=>{},[],()=>0,inventory)
  const ticket={id:'a',branch:'lights',level:1,city:'Kitchener',room:'north',owner:'H',permitted:['player','R'],
    outlet:([x,y,z])=>[0,1].includes(x)&&!y&&!z,plate:[0,1.27,-2],dome:[0,2.75,0],scene:new Scene(),power:true,supported:()=>true,route:()=>true}
  t.after(()=>{lights.stop();api.clear();host.stop();scope.abort()})
  return {ticket,api,lights,host,inventory,damage}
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

for(const [style,count] of Object.entries({dome:1,floor:1,desk:1,clip:1,string:10,track:3,chandelier:5,pot:1,pendant:1})){
  test(style+' fits and transports independent heads',async t=>{
    const {ticket,lights,host,inventory}=setup(t)
    const u=await lights.attach({...ticket,style,tableHeight:.75,cut:true,kelvin:4000,...(style==='floor'?{dome:[0,0,0]}:{})})
    const live=()=>host.service.current().sources.filter(s=>s.effectiveCandela)
    assert.equal(live().length,0)
    u.commit()
    assert.equal(live().length,count)
    assert(live().every(s=>s.kelvin===4000))
    if(style==='pot'){
      for(const [angle,factor] of [[35,1],[47.5,.5],[60,0]]){
        const a=angle*Math.PI/180,x=Math.sin(a),y=-Math.cos(a)
        const lux=host.service.at({x,y:2.747+y,z:0,level:1},{x:-x,y:-y,z:0}).lux
        assert(Math.abs(lux-159.744*factor)<.001,String(lux))
      }
    }
    if(style==='floor'){
      const receipt={team:['player','R'],grams:6200,clear:true,minute:1320}
      assert(!u.relocate([1,0,0],receipt))
      assert(u.connect(false));assert(!live().length)
      assert(!u.relocate([1,0,0],{...receipt,team:['R']}))
      assert(!u.relocate([2,0,0],receipt))
      assert(u.relocate([1,0,0],receipt))
      assert.deepEqual(inventory.get(u.control).place.xyz,[1,0,0])
      assert(!u.connect(true,2001));assert(u.connect(true))
      assert.equal(live()[0].position.x,1)
    }
    lights.setSupply('lights',false,1);assert(!live().length)
    lights.setSupply('lights',true,2);assert.equal(live().length,count)
    lights.release(ticket.id);assert.equal(ticket.scene.children.length,0)
  })
}

test('head failure, cancelled repair, branch cut and confirmed replacement',async t=>{
  const {ticket,lights,host,damage}=setup(t)
  const u=await lights.attach({...ticket,style:'string',dome:[0,2.25,-2]})
  u.commit('R')
  const count=()=>host.service.current().sources.filter(s=>s.effectiveCandela).length
  const producer='furniture-asset-contract',target=u.body.keys.lens2
  function terms(){
    const serial=damage.next(producer)
    return {producer,serial,target,actor:'R',incident:'qa',revision:damage.readPart(target).revision,
      authorizedBy:u.body.id,receipt:'receipt'+serial,job:'replace'}
  }
  assert.equal(damage.applyBatch([{producer,target,actor:'R',serial:damage.next(producer),revision:damage.readPart(target).revision,incident:'qa',event:'break',point:[0,0,0],normal:[1,0,0],
    zone:'torso',time:800,cause:'explicit',dose:100}]).status,'accepted')
  assert.equal(count(),9)
  lights.setSupply('lights',false,1);assert.equal(count(),0)
  lights.setSupply('lights',true,2);assert.equal(count(),9)
  assert.equal(damage.beginRepair({...terms(),job:'cancel'}).status,'accepted')
  assert.equal(damage.cancelRepair({...terms(),job:'cancel'}).status,'accepted')
  assert.equal(count(),9)
  assert.equal(damage.beginRepair(terms()).status,'accepted')
  assert.equal(damage.advanceRepair({...terms(),phase:'working'}).status,'accepted')
  assert.equal(damage.finishRepair({...terms(),amount:100,clear:true,replacement:true}).status,'accepted')
  assert.equal(count(),10)
})
test('resident thresholds and unknown daylight use the same twilight decision',async()=>{
  const {needsLight}=await import('../src/things/home-lighting-fixtures/activity.ts')
  for(const [activity,limit] of [['study',100],['read',100],['cook',50],['gather',50]]){
    assert(!needsLight({activity,lux:limit,twilight:1}))
    assert(needsLight({activity,lux:limit-.001,twilight:0}))
    assert(needsLight({activity,twilight:.5}))
    assert(!needsLight({activity,twilight:.499}))
    assert(needsLight({activity,lux:limit,explicit:true}))
  }
})
test('moving a generated glass leaf and opaque stile changes transport at the same receiver',async()=>{
  const {room,X,Y,Z}=await import('../src/things/home-lighting-fixtures/room.ts')
  const r=room('floor'),h=r.host.service.register('test')
  h.replace(1,[{id:'a',key:'a',world:'waterloo',level:1,position:{x:X,y:Y+1.5,z:Z},
    kind:'point',rangeM:6,candela:60,kelvin:3000,gate:'owner',evidence:{all:'chosen'}}])
  for(const [offset,lux] of [[1,14.814815],[0,11.851852],[-.285,0],[1,14.814815]]){
    r.slide(offset)
    assert(Math.abs(r.host.service.at({x:X,y:Y+1.5,z:Z+2,level:1}).lux-lux)<1e-6)
  }
  h.dispose();r.dispose()
})

test('another manual choice outlives the reading plan, control and branch stay independent',async t=>{
  const {lights,ticket}=setup(t)
  const {activities}=await import('../src/things/home-lighting-fixtures/activity.ts')
  const u=await lights.attach({...ticket,style:'floor',dome:[0,0,0]})
  const other=await lights.attach({...ticket,id:'b',branch:'other'})
  const requests=[]
  const activity=activities({request(actor,unit,desired){requests.push(desired);unit.commit(actor.id);return 'accepted'}})
  const R={id:'R'}
  assert.equal(activity.start(R,u,{activity:'read',lux:0},1),'accepted')
  assert(!other.read().cd)
  u.commit('player');u.commit('player')
  assert.equal(activity.leave(R,u,2),'skip')
  assert.deepEqual(requests,[true])
  other.commit('player')
  lights.setSupply('lights',false,1)
  assert(!u.read().cd);assert.equal(other.read().cd,105)
  assert(!lights.propose({...ticket,style:'pot',cut:false}))
  assert(!lights.propose({...ticket,style:'pendant'}))
  assert(!lights.propose({...ticket,style:'desk',lead:2001}))
})

test('restore rejects a corrupt move or a malformed use claim',()=>{
  const state={id:'a',branch:'b',serial:1,revision:1,on:true,users:['R'],location:[1,0,0]}
  assert(accepts([state]))
  assert(!accepts([{...state,location:[1,0,Infinity]}]))
  assert(!accepts([{...state,users:[1]}]))
})

test('all exported components resolve at all three levels with matching budgets',async t=>{
  const {api}=setup(t)
  const {loadStock}=await import('../src/things/home-lighting-fixtures/stock.ts')
  const {loadLevel,costFor}=await import('../src/things/asset-pipeline/index.ts')
  const signal=new AbortController().signal
  for(const style of ['chandelier','pendant','track','pot','floor','desk','clip','string']){
    const stocks=await loadStock(api,signal,style)
    for(const [level,limit] of [2000,500,100].entries()){
      let sum=0
      for(const {definition:{asset,data}} of stocks){
        const m=await loadLevel(asset,'clean',level,signal)
        let triangles=0
        m.scene.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3})
        const cost=costFor(asset,'clean',level,{instance:style},1)
        assert.equal(triangles,cost.triangles)
        assert.equal(data.roles.reduce((n,r)=>n+r.grams,0),data.dryGrams)
        sum+=triangles
        m.release()
      }
      assert(sum<=limit,style+' '+level+' '+sum)
    }
  }
})

import {grid,select,census} from '../src/things/home-lighting-fixtures/coverage.ts'
test('one plate for ten independent fittings, failure, supply, streaming and replay',async t=>{
  const {ticket,lights,host,inventory,damage}=setup(t)
  const [dome,...additional]=grid([-3,2.7432,-2],6,5,10)
  const plan={...ticket,dome,additional,style:'pot',cut:true}
  assert(!lights.propose({...plan,additional:[dome]}))
  const u=await lights.attach(plan)
  u.commit()
  assert.equal(u.read().cd,1600)
  assert.equal(host.service.current().sources.length,10)
  assert.equal(inventory.audit().count,11)
  const target=u.body.keys.lens0,producer='furniture-asset-contract'
  damage.applyBatch([{producer,target,actor:'R',serial:damage.next(producer),revision:damage.readPart(target).revision,
    incident:'qa',event:'break',point:[0,0,0],normal:[1,0,0],zone:'torso',time:1,cause:'explicit',dose:100}])
  assert.equal(u.read().cd,1440)
  lights.setSupply('lights',false,1)
  assert.equal(u.read().cd,0)
  lights.release('a')
  assert.equal(host.service.current().sources.length,0)
  const next=await lights.attach(plan)
  lights.setSupply('lights',true,2)
  assert.equal(next.read().cd,1440)
  assert.equal(inventory.audit().count,11)
})
test('allocation respects existing work, vacancies, supports and deterministic physical keys',()=>{
  const r={city:'Waterloo',unit:'1',room:'2',seed:42,installation:1,household:'H',student:true,hooks:true,
    existing:new Map(),tasks:[{kind:'study',id:'a',person:'R'},{kind:'study',id:'a',person:'R'}],
    zones:[{kind:'living',id:'a'},{kind:'wet',id:'b'}],fit:(_,style)=>style!=='desk'}
  assert.deepEqual(select(r,()=>0).map(x=>x.style),['string','pot','pot','clip'])
  assert.deepEqual(select({...r,household:undefined},()=>0).map(x=>x.style),['pot','pot'])
  assert.deepEqual(select({...r,complete:true,existing:new Map([['task/a','lamp']])}).map(x=>x.equipment),['lamp'])
  assert.deepEqual(select(r),select({...r,zones:[...r.zones].reverse()}))
  assert(select({...r,fit:undefined}).every(x=>x.status==='awaiting provider'))
  assert(select({...r,fit:()=>false}).every(x=>x.status==='rejected'))
  assert.throws(()=>census(r.city,[],[r,{...r,fit:()=>false}]))
  assert.deepEqual(grid([0,3,0],2,4,4),[[.5,3,1],[1.5,3,1],[.5,3,3],[1.5,3,3]])
})
test('overlapping views share one emitter, drop local interaction and cancel delayed arrivals',async t=>{
  const {lights,ticket,host}=setup(t),scene=new Scene(),a=new AbortController()
  const u=await lights.attach(ticket)
  u.commit()
  const pending=lights.retain(ticket.id,scene,Promise.resolve(),a.signal)
  a.abort()
  await assert.rejects(pending,{name:'AbortError'})
  assert.equal(scene.children.length,0)
  const b=new AbortController()
  const first=await lights.retain(ticket.id,scene,Promise.resolve(),b.signal)
  const second=await lights.retain(ticket.id,scene,Promise.resolve(),b.signal)
  assert.equal(scene.children.length,2)
  assert.equal(host.service.current().sources.length,1)
  assert.equal(scene.children[1].material,ticket.scene.children[1].material)
  u.local(false)
  assert.equal(ticket.scene.children.length,0)
  assert.deepEqual(lights.opportunities(ticket.room,'player'),[])
  lights.setSupply('lights',false,1)
  assert.equal(scene.children[1].material.emissive.r,0)
  first();first()
  assert.equal(scene.children.length,2)
  u.local(true);b.abort();second()
  assert.equal(scene.children.length,0)
  assert.equal(ticket.scene.children.length,2)
  const late=lights.retain(ticket.id,scene,Promise.resolve(),new AbortController().signal)
  lights.release(ticket.id)
  await assert.rejects(late,{name:'AbortError'})
  assert.equal(host.service.current().sources.length,0)
})
test('a documented package spans rooms once, four rejected cuts can fall back to one',()=>{
  const r={unit:'u',city:'Kitchener',room:'west',seed:42,installation:1,existing:new Map(),
    zones:[{id:'a',kind:'kitchen',package:true}],tasks:[],fit:()=>true}
  const result=census(r.city,['u'],[r,{...r,room:'east'}])
  assert.equal(result.length,1)
  assert.equal(result[0].count,10)
  const fallback=select({...r,zones:[{id:'a',kind:'kitchen'}],fit:(_,s,n)=>s==='pot'&&n===1},()=>0)
  assert.equal(fallback[0].count,1)
  const supplied={...r,existing:new Map([['task/a','lamp']])}
  assert.throws(()=>census(r.city,[],[supplied,{...supplied,room:'east'}]),/Duplicate equipment/)
})

test('front opening clipping preserves a straddling triangle, drops reverse faces and entirely hidden copies',async()=>{
  const {portalBatch}=await import('../src/things/home-lighting-fixtures/views.ts')
  const {BufferGeometry,Float32BufferAttribute,Mesh}=await import('three')
  const source=new BufferGeometry()
  source.setAttribute('position',new Float32BufferAttribute([-2,0,0,2,0,0,0,2,0],3))
  source.setAttribute('radiance',new Float32BufferAttribute([1,1,1,1,1,1,1,1,1],3))
  source.setIndex([0,1,2,2,1,0])
  const template=new Mesh(source)
  const batch=portalBatch(template,[[0,0,0],[20,0,0]],new Vector3(0,0,6),{left:-.1,right:.1,bottom:0,top:1,z:1})
  assert.equal(batch.geometry.index.count,3)
  assert.equal(batch.geometry.attributes.radiance.count,3)
  assert.equal(source.index.count,6)
  batch.geometry.dispose();template.material.dispose();source.dispose()
})
