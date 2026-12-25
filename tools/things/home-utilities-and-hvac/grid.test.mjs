import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph,initial,accepts} from '../../../src/things/home-utilities-and-hvac/index.ts'
import {electronic,legacy} from '../../../src/things/home-utilities-and-hvac/consumers.ts'
import {stock} from '../../../src/things/home-utilities-and-hvac/panel.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
const setup=()=>graph(initial('home',{electric:true,account:true,block:true,gas:true,gasAccount:true,water:true,waterAccount:true}))
test('unknown source, ordered receipts and idempotent supply',()=>{
  const g=graph(initial('home',{}))
  assert(!g.supply('lights'));assert(!g.verb('lights'))
  assert.equal(g.setSource('electric',true,2),'stale')
  assert.equal(g.setSource('electric',true,1),'accepted')
  assert.equal(g.setSource('electric',false,1),'stale')
  assert.equal(g.setSource('electric',true,1),'duplicate')
  assert(!g.supply('lights'))
})
test('replacement, trip, recovery, W ms, late contact and disconnect',()=>{
  const g=setup(),off=g.connect('a','outlets',()=>{})
  assert(g.commitLoad(g.previewLoad('a','outlets',1800)))
  g.advance(100)
  assert(!g.previewLoad('b','outlets',1));assert(g.commitLoad(g.previewLoad('a','outlets',900)))
  g.confirmed({b:{port:'outlets',watts:901}})
  assert(g.supply('lights'));assert(!g.supply('outlets'));assert(!g.verb('outlets'))
  g.advance(300);g.confirmed({b:{port:'outlets',watts:0}})
  assert.equal(g.verb('outlets'),'Reset')
  assert(!g.operate('outlets',1));assert(g.operate('outlets',g.stats().revision))
  g.advance(400);off();off();g.advance(500)
  assert.equal(g.read().energy,'270000');assert.equal(g.stats().watts,0)
})
test('manual isolation survives outages, damaged and wet controls stay blocked',()=>{
  const g=setup()
  g.setSource('block',false,2);assert(g.operate('pump',g.stats().revision))
  g.setSource('block',true,3);assert(!g.supply('pump'))
  g.damage('lights','wet',true);assert(!g.verb('lights'))
  g.damage('lights','wet',false);assert(!g.supply('lights'))
  g.damage('lights','fault',true);assert(!g.verb('lights'))
  g.damage('mount','broken',true);assert(!g.supply('outlets'));assert(g.supply('water'))
  const s=g.read();assert(accepts([s]));assert(!accepts([s,s]));assert(!accepts([{...s,energy:'-1'}]))
  assert(!graph(s).supply('pump'))
})
test('offscreen TV receives consecutive cut and return on rebind, legacy hydraulic gate stays separate',()=>{
  const g=setup(),edges=[],tap={key:'tap'},water=[]
  legacy(g,tap,'water',{supply:(_,v)=>water.push(v)})
  g.setSource('block',false,2);g.setSource('account',false,2);g.setSource('block',true,3);g.setSource('account',true,3)
  const client=electronic(g,'tv',{setSupply:(_,r,v)=>{edges.push([r,v]);return true},read:()=>({watts:0}),on:()=>()=>{}},'player',1,assert.fail)
  assert.deepEqual(edges,[[2,false],[3,true]]);assert(client.capacity(110))
  g.setSource('water',false,2);g.setSource('water',true,3)
  assert.deepEqual(water,[true,false,true]);client.release()
})
test('calibrated panel, fixed mass, seven points, tolerance and complete clearance',async t=>{
  const signal=new AbortController().signal,api=furniture(signal)
  const p=stock(api,JSON.parse(readFileSync('public/assets/things/home-utilities-and-hvac/panel/files.json')))
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
  for(let i=0;i<3;i++){const l=await p.load(signal,i);assert.equal(l.parts.size,9);l.release()}
  assert.equal(p.definition.data.roles.reduce((n,r)=>n+r.grams,0),16000)
  const pose={center:[0,0,0],rotation:[0,0,0,1]}
  const r={instance:'dry',connected:true,obstacles:[],required:['lights'],route:()=>true,support:{id:'wall',pose,ancestors:[],gap:q=>q[2]}}
  const fit=()=>api.fit(p.definition,pose,r)
  assert.equal(fit().points.length,7);assert(fit().ok)
  r.obstacles=[{...pose,type:'box',kind:'solid',id:'shelf',center:[.5,0,.5],size:[.1,.1,.1]}]
  assert(fit().ok);r.obstacles[0].center[0]=.499;assert(!fit().ok)
})
test('branch faults settle before aggregate main, 24000 inclusive, retained demand blocks reset',()=>{
  const g=graph(initial('building',{electric:true,block:true,account:true},['a','b','c','d','e','f','g']))
  const loads=Object.fromEntries([...'abcdefg'].map((id,i)=>[id,{port:'strip/'+id,watts:i===6?2400:3600}]))
  g.confirmed({...loads,other:{port:'pump',watts:1801}})
  assert.equal(g.stats().watts,24000);assert(!g.supply('pump'))
  g.confirmed({g:{port:'strip/g',watts:2401}})
  assert(!g.supply('main'));assert(!g.verb('main'))
  g.confirmed({g:{port:'strip/g',watts:2400}})
  assert.equal(g.verb('main'),'Reset')
  assert(g.operate('main',g.stats().revision));assert.equal(g.stats().watts,24000)
})
test('real isolated mains consumers follow independent block and account receipts',async()=>{
  const {electronics,catalogue,hands}=await import('../../../src/things/home-electronics/index.ts')
  const {readAsset}=await import('../../../src/things/asset-pipeline/index.ts')
  const {createInventory}=await import('../../../src/things/inventory-and-ownership/index.ts')
  const {DamageModel}=await import('../../../src/things/damage-model/model.ts')
  const inventory=createInventory(),api=furniture(new AbortController().signal,{inventory,damage:new DamageModel()})
  const devices=electronics(api,inventory,undefined,()=>{}),g=setup(),records={},leases=[]
  for(const model of ['full','router','phone']){
    const asset=readAsset(JSON.parse(readFileSync('public/assets/things/home-electronics/'+model+'/manifest.json')))
    const info=catalogue[model],fixed=model==='full',support=fixed?'wall':'desk',provider='qa/'+model
    const place={city:'Waterloo',room:provider,level:1,anchor:support,support,xyz:[0,fixed?1.2:.74,fixed?.04:0],q:[0,0,0,1]}
    const p={provider,place,key:model,owner:'H',permitted:['player'],revision:1}
    inventory.register(provider,1,{units:[{key:model,place,owner:p.owner,permitted:p.permitted,
      def:{kind:'home-electronics',mass:info.grams,size:[...info.size],hands:hands(model),bins:{},fixed}}]})
    const h=devices.bind(asset,p,{initial:1,paint(){},note(){},project(){},clear:()=>true,
      capacity:w=>!!g.previewLoad(h.id,'outlets',w),room:()=>({instance:provider,connected:true,required:['operate'],obstacles:[],route:()=>true,
      support:{id:support,ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:q=>fixed?q[2]:q[1]-.74}})})
    records[model]=h
    if(model!=='phone')leases.push(electronic(g,h.id,devices,'player',1,assert.fail))
  }
  const {router,full,phone}=records
  assert.equal(g.stats().watts,110+catalogue.router.watts)
  g.setSource('block',false,2,100);g.setSource('account',false,2,200);g.setSource('block',true,3,800)
  assert.equal(g.stats().watts,0);assert.equal(router.snapshot().supply,2)
  g.setSource('account',true,3,900)
  assert.equal(g.stats().watts,catalogue.router.watts);assert.equal(full.load(),0)
  assert.equal(phone.snapshot().channel,1);assert.equal(router.snapshot().supply,3)
  leases.forEach(l=>l.release());devices.dispose();api.clear()
})
test('subscriber writes follow the entire cut, independent of listener failure',()=>{
  const g=setup(),observed=[]
  g.on(()=>{throw Error('Disconnected view')})
  g.on(e=>{
    if(e.port==='cooler'&&!e.available)g.setSource('block',true,3)
    observed.push([e.port,e.available,g.supply(e.port)])
  })
  g.setSource('block',false,2)
  assert.equal(observed.length,14)
  for(const [i,[,v,actual]] of observed.entries()){assert.equal(v,i>=7);assert.equal(v,actual)}
})
test('verified route boundary, blocked and invalid cable lengths',()=>{
  const g=setup()
  for(const [length,bend,ok] of [[2000,25,true],[2001,25,false],[2000,24,false],[20,25,false],[NaN,25,false]]){
    assert.equal(g.route(length,bend,true),ok);assert(!g.route(length,bend,false))
  }
})
test('damage, repair and a failed checkpoint retain the isolated detent',()=>{
  let writes=0,durable
  const g=graph(setup().read(),()=>{if(++writes===1)throw Error('disk unavailable');durable=g.read()})
  g.damage('lights','broken',true)
  assert(!g.supply('lights'));assert(g.supply('outlets'));assert(!durable)
  g.damage('lights','broken',false)
  const restored=graph(durable)
  assert.equal(restored.verb('lights'),'Close');assert(!restored.supply('lights'))
})
test('panel binding owns one assembly, invalidates reservations on damage and disposes its meshes',async t=>{
  const {Scene}=await import('three')
  const {mount}=await import('../../../src/things/home-utilities-and-hvac/panel.ts')
  const {createInventory}=await import('../../../src/things/inventory-and-ownership/index.ts')
  const {DamageModel}=await import('../../../src/things/damage-model/model.ts')
  const damage=new DamageModel(),inventory=createInventory(),scope=new AbortController(),api=furniture(scope.signal,{inventory,damage})
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
  const g=setup(),scene=new Scene(),room=()=>({instance:'dry',connected:true,obstacles:[],required:['lights'],route:()=>true,
    support:{id:'wall',pose:{center:[0,0,0],rotation:[0,0,0,1]},ancestors:[],gap:p=>p[2]}})
  const ticket={id:'home',city:'Waterloo',owner:'H',permitted:['player'],xyz:[0,.95,0],level:1,room,scene,route:()=>true}
  const panel=await mount(api,ticket,g,scope.signal)
  assert.equal(scene.children.length,2)
  const e={profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true,actor:'player',target:'lights',confirmed:true}
  const id=panel.h.id,target=panel.h.keys.lights,producer='furniture-asset-contract'
  const q=api.points(id,'player','use',e).find(x=>x.id==='lights')
  assert.equal(q.reason,'ready')
  const token=api.reserve({id,actor:'player',producer:'home-utilities-and-hvac',target:'lights',operation:'1',expected:q.expected},e).token
  assert(token)
  damage.applyBatch([{producer,target,actor:'R',serial:damage.next(producer),revision:damage.readPart(target).revision,incident:'qa',event:'break',
    point:[0,0,0],normal:[1,0,0],zone:'torso',time:100,cause:'explicit',dose:100}])
  assert(!api.contact(token,e).ok);assert(!g.supply('lights'));assert(g.supply('outlets'))
  panel.release();panel.release();assert.equal(scene.children.length,0)
  const again=await mount(api,ticket,g,scope.signal);assert.equal(again.h.id,id);again.release();api.clear()
})
