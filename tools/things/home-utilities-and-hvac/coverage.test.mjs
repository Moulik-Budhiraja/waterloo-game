import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,cohort,heat,reservations} from '../../../src/things/home-utilities-and-hvac/planning.ts'
import {stockEquipment} from '../../../src/things/home-utilities-and-hvac/equipment.ts'
import {fit,furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {read as load} from '../building-classification/pages.mjs'

const read=f=>JSON.parse(readFileSync('public/assets/things/'+f))
test('100 ms, classify every mapped dwelling once',()=>{
  const rows=load('manifest.json').cells.flatMap(c=>load(c.file).rows)
  const hosts=cohort(rows)
  for(const [city,expected] of [['Waterloo',[27719,54523,32433,7177,14913,13820,10607]],['Kitchener',[65656,113720,74729,13678,25313,28130,25672]]]){
    const subset=hosts.filter(p=>p.city===city),units=subset.flatMap(p=>p.proposals),slots=subset.flatMap(p=>p.slots)
    assert.deepEqual([subset.length,new Set(units.map(u=>u.key)).size,...['furnace','boiler','strip'].map(m=>units.filter(u=>u.system===m).length),
      units.filter(u=>u.window).length,slots.filter(s=>s.model==='sump').length],expected)
    for(const m of ['panel','electric-tank'])assert.equal(slots.filter(s=>s.model===m).length,units.length)
    assert(slots.every(s=>!s.selected&&s.blocking.length))
  }
  for(const [year,n] of [[1945,45],[1980,15],[1981,3]])assert.deepEqual([n-1,n].map(k=>heat(false,year,k)),['boiler','furnace'])
  assert.deepEqual([69,70,89,90].map(k=>heat(true,2000,k)),['strip','boiler','boiler','furnace'])
})
const rotation=[0,0,0,1],pose=center=>({center,rotation})
const box=(id,center,size)=>({id,type:'box',...pose(center),size})
const service={electric:true,gas:true,vent:true,programme:{heat:'furnace'}}
function fixture(id,intrusion){
  const api=furniture(new AbortController().signal)
  const host={id,city:'Waterloo',attributes:{type:'house',era:'1945'}}
  const rooms=['furnace','electric-tank','duct','duct'].map((model,i)=>{
    const x=i*2,y=i<2?0:2.6
    const key=id+['/heat/u','/water/u','/heat/u/supply','/heat/u/return'][i]
    const {definition}=stockEquipment(api,model,read('home-utilities-and-hvac/'+model+'/files.json'))
    return {id:key,key,model,definition,pose:pose([x,y,0]),location:'basement',routeMm:1000,approved:true,
      terminalIds:i===0?['intake','exhaust']:[key+'/terminal'],
      reservations:[box(key,[x,y+.15,.5],[.9,.3,1])],
      room:{instance:id,support:{id:i<2?'floor':'channel',pose:pose([0,0,0]),ancestors:[],gap:p=>p[1]-y},
        connected:true,required:[],route:()=>true,obstacles:[{...box('shelf',[.55-intrusion,1,1.3],[.2,.4,.2]),kind:'solid'}]}}
  })
  return plan(host,['u'],rooms,{u:service},()=>99,fit)
}
test('200–300 ms, both basement finishes, touching vs 1 mm shelf intrusion',()=>{
  for(const id of ['finished','unfinished']){
    const selected=p=>p.slots.filter(s=>s.selected).map(s=>s.model)
    assert.deepEqual(selected(fixture(id,0)),['furnace','duct','duct','electric-tank'])
    const blocked=fixture(id,.001)
    assert.deepEqual(selected(blocked),['duct','duct','electric-tank'])
    assert(blocked.slots.find(s=>s.model==='furnace').blocking.includes('shelf'))
  }
})
test('400–600 ms, failed and superseded publication, retry checkpoint',async()=>{
  const p=fixture('retry',0)
  p.slots=p.slots.filter(s=>s.model==='furnace')
  const host=reservations(new AbortController().signal),old=new AbortController()
  const pending=Promise.withResolvers()
  const late=host.prepare(p,old.signal,()=>pending.promise)
  old.abort()
  let writes=0,leases=0
  function lease(){leases++;return {publish(){writes++},release(){leases--}}}
  const fresh=await host.prepare(p,new AbortController().signal,async()=>lease())
  fresh.publish();fresh.publish()
  pending.resolve(lease())
  await assert.rejects(late,{name:'AbortError'})
  assert.deepEqual([leases,writes],[1,1])
  const save=write=>write(JSON.stringify(host.active()))
  assert.throws(()=>save(()=>{throw Error('quota')}))
  const saved=save(JSON.parse)
  assert.deepEqual(saved,['retry/heat/u'])
  fresh.release();fresh.release()
  assert.equal(leases,0)
  await assert.rejects(host.prepare(p,new AbortController().signal,async()=>{throw Error('load')}),/load/)
})
test('shared services, tankless and recorded central cooling',()=>{
  const s={...service,plant:'common',main:'common',centralCooling:true,evidence:{tank:'external',source:'host',date:'2026-12-25'}}
  const p=plan({id:'host',attributes:{type:'house'}},['b','a'],[],{a:s,b:s},()=>0)
  assert.deepEqual(p.slots.map(s=>s.model).sort(),['duct','duct','furnace','panel','sump','thermostat','thermostat'])
})
test('all checked Blender exports load within authored bounds and individual triangle ceilings',async()=>{
  const {loadLevel,costFor}=await import('../../../src/things/asset-pipeline/index.ts')
  const {recipe}=await import('../../../src/things/home-utilities-and-hvac/equipment.ts')
  const {stock}=await import('../../../src/things/home-utilities-and-hvac/panel.ts')
  const original=globalThis.fetch,api=furniture(new AbortController().signal)
  globalThis.fetch=async url=>new Response(readFileSync('public'+url))
  try{
    for(const model of ['panel','furnace','duct','grille','boiler','radiator','strip','cooler','thermostat','electric-tank','gas-tank','sump']){
      const files=read('home-utilities-and-hvac/'+model+'/files.json')
      const asset=model==='panel'?stock(api,files).definition.asset:recipe(model,files).asset
      for(let i=0;i<3;i++){
        const level=await loadLevel(asset,'clean',i,new AbortController().signal)
        level.release()
        const cost=costFor(asset,'clean',i,{instance:model},1)
        assert(cost.triangles<=[3600,900,180][i],model+' '+cost.triangles)
        assert.equal(cost.textureBytes,0)
      }
    }
  }finally{globalThis.fetch=original}
})

test('commission both mechanical rooms, evict, retry durable write and rebind original issues',async t=>{
  const {Scene}=await import('three')
  const {createInventory}=await import('../../../src/things/inventory-and-ownership/index.ts')
  const {DamageModel}=await import('../../../src/things/damage-model/model.ts')
  const {install}=await import('../../../src/things/home-utilities-and-hvac/equipment.ts')
  const {graph,initial}=await import('../../../src/things/home-utilities-and-hvac/index.ts')
  const {climate,zone}=await import('../../../src/things/home-utilities-and-hvac/climate.ts')
  const {water}=await import('../../../src/things/home-utilities-and-hvac/water.ts')
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
  for(const id of ['finished','unfinished']){
    const p=fixture(id,0)
    const state=initial(id,{electric:true,account:true,block:true,gas:true,gasAccount:true,water:true,waterAccount:true})
    state.climate=climate('furnace',[zone('u')],20)
    state.water=water('electric-tank',false)
    let durable,ids
    for(let trial=0;trial<2;trial++){
      const scope=new AbortController(),scene=new Scene(),host=reservations(scope.signal)
      const inventory=createInventory(durable?.inventory),damage=new DamageModel(),api=furniture(scope.signal,{inventory,damage})
      const g=graph(durable?.graph??state),current=[]
      const ticket=await host.prepare(p,scope.signal,async(slot,signal)=>{
        const x=slot.model==='duct'?slot.key.endsWith('supply')?4:6:slot.model==='furnace'?0:2
        const y=x>=4?2.6:0
        const staged=new Scene()
        const m=await install(api,{model:slot.model,zone:'u',id:slot.key,xyz:[x,y,0],city:'Waterloo',level:0,owner:'H',
          permitted:['player'],scene:staged,flue:true,channel:true,route:()=>true,
          room:()=>({instance:id,connected:true,required:[],obstacles:[],route:()=>true,
            support:{id:y?'channel':'floor',pose:pose([0,0,0]),ancestors:[],gap:p=>p[1]-y}})},g,signal)
        current.push(m.h.id)
        return {publish:()=>scene.add(...staged.children.slice()),release:m.release}
      })
      assert.equal(scene.children.length,0)
      ticket.publish();ticket.publish()
      assert.equal(scene.children.length,4)
      assert.equal(new Set(current).size,4)
      if(ids)assert.deepEqual(current,ids)
      ids=current
      for(const slot of host.active())assert.equal(inventory.byProvider('home-utilities-and-hvac/'+slot).length,1)
      const save=write=>write(JSON.stringify({inventory:inventory.save(),graph:g.read()}))
      if(!trial)assert.throws(()=>save(()=>{throw Error('disk full')}))
      durable=save(JSON.parse)
      ticket.release();api.clear();scope.abort()
      assert.equal(scene.children.length,0)
    }
  }
})
test('per-room systems and window priority survive input order',()=>{
  const rooms=[['living','living',30],['b','bedroom',9],['a','bedroom',14]].map(([id,kind,area])=>({id,kind,area}))
  const propose=heat=>plan({id:'suite',attributes:{type:'apartment'}},['1'],[],{'1':{electric:true,gas:true,rooms,programme:{heat}}},()=>0).slots
  const air=propose('furnace')
  assert.equal(air.filter(s=>s.model==='branch').length,6)
  assert.deepEqual(air.find(s=>s.model==='cooler').zones,['a','b','living'])
  for(const model of ['strip','thermostat'])assert.equal(propose('strip').filter(s=>s.model===model).length,3)
  assert.equal(propose('boiler').filter(s=>s.model==='radiator').length,3)
})
