import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Equipment,Generation,models} from './equipment.ts'
import {fixture,propose} from './thing.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {peakCost} from '../asset-pipeline/index.ts'
const pack={id:'A',width:200,height:200,depth:200,grams:350}
test('belt limits and second parcel clearance',()=>{
  const e=new Equipment('short')
  assert.ok(e.load(pack))
  assert.ok(!e.load({...pack,id:'B'}))
  e.tick(1)
  assert.equal(e.run,450)
  assert.ok(e.load({...pack,id:'B'}))
  e.tick(2)
  assert.deepEqual(e.loads.map(p=>p.x),[1054,824])
  const blocked=new Equipment('short')
  blocked.load(pack)
  blocked.tick(3,300)
  assert.equal(blocked.run,100)
  blocked.tick(1,300)
  assert.equal(blocked.run,100)
  const l=new Equipment('long')
  l.load(pack)
  l.tick(50)
  assert.equal(l.run,1421)
})
test('drawer stops, resumes and hides the manifest before close',()=>{
  const e=new Equipment('short')
  assert.ok(!e.slide(true,false))
  assert.ok(e.count([0,0,0,0,0,1,1,2,0,1]))
  assert.ok(!e.count(Array(10).fill(51)))
  e.slide(true,true)
  e.tick(.24,Infinity,150)
  e.tick(1)
  assert.equal(e.extension,150)
  assert.deepEqual(e.wells,[])
  for(const open of [true,false,true]){
    assert.ok(e.slide(open,true))
    assert.deepEqual(e.wells,[])
    e.tick(.48)
    assert.equal(e.wells.reduce((a,b)=>a+b,0),open?5:0)
  }
  assert.ok(!new Equipment('conversion').slide(true,true))
})
test('rack, guard, roll and interrupted feed',()=>{
  const e=new Equipment('rack')
  for(let i=0;i<25;i++)assert.equal(e.load({id:String(i),width:100,height:210,depth:90,grams:500}),i<24)
  const c=new Equipment('compact')
  c.guard=true
  assert.ok(c.pass(220)&&!c.pass(331))
  c.paper=119
  assert.ok(!c.print())
  c.paper=120
  assert.ok(c.print()&&!c.print())
  c.tick(.6)
  assert.deepEqual([c.paper,c.slips],[0,1])
  c.paper=120
  c.print()
  c.tick(.101)
  c.power(false)
  c.power(true)
  c.tick(1)
  assert.deepEqual([c.paper,c.slips],[99,1])
})
test('abort held load after restart releases only old result',async()=>{
  const g=new Generation(),old=new AbortController(),held=Promise.withResolvers(),released=[]
  const pending=g.replace(()=>held.promise,old.signal)
  old.abort()
  g.stop()
  const current=await g.replace(async()=>({release:()=>released.push('new')}),new AbortController().signal)
  held.resolve({release:()=>released.push('old')})
  await assert.rejects(pending,{name:'AbortError'})
  assert.equal(g.current,current)
  assert.deepEqual(released,['old'])
  g.stop()
  g.stop()
  assert.deepEqual(released,['old','new'])
})
test('fixed shells, route refusals, owner contacts and exact butt joint on eight metre plane',()=>{
  const controller=new AbortController()
  const f=furniture(controller.signal,{inventory:createInventory(),damage:new DamageModel()})
  const pose={center:[0,0,0],rotation:[0,0,0,1]}
  for(const model of Object.keys(models)){
    const m=JSON.parse(readFileSync('public/assets/things/checkout-counters-and-tills/'+model+'/manifest.json'))
    const def=propose(f,model,m),room=fixture(model)
    assert.ok(peakCost(def.asset,'used').triangles<=264000)
    assert.ok(f.fit(def,pose,room).ok)
    assert.ok(!f.fit(def,pose,{...room,route:()=>false}).ok)
    if(model==='straight'){
      const other={...m.parts[0].shapes[0],kind:'solid',center:[1.8,.475,0]}
      assert.ok(f.fit(def,pose,{...room,obstacles:[other]}).ok)
      other.center[0]=1.799
      assert.ok(!f.fit(def,pose,{...room,obstacles:[other]}).ok)
    }
    let calls=0
    const h=f.bind(def,{provider:'checkout-'+model,key:model,revision:1,owner:'H',permitted:['R'],
      place:{city:'Waterloo',anchor:'floor',support:'floor',xyz:[0,0,0],q:pose.rotation,level:1,room:'test'}},
      {room:()=>room,perform:()=>{calls++;return true},dismount:()=>{}})
    const q={id:h.id,actor:'R',target:'use',producer:'activity',operation:model,expected:f.read(h.id,'H').revision}
    const ev={profile:'adult',minute:1023,clear:true,stance:true,level:true,reach:true,confirmed:true}
    assert.ok(!f.reserve(q,{...ev,clear:false}).ok)
    const result=f.reserve(q,ev)
    assert.ok(result.ok,result.reason)
    const hit=f.contact(result.token,{...ev,actor:'R',target:'use'})
    assert.ok(hit.ok,hit.reason)
    assert.equal(calls,1)
    f.release(result.token,'exit')
    h.release()
  }
  assert.equal(f.catalogue().length,7)
  f.clear()
})
test('side, inward facing, actual shoulder and transparent obstruction',()=>{
  const k=new Equipment('conversion')
  const pose={x:-162,z:980,shoulder:[-162,1270,660],facing:Math.PI,level:true,route:true,clear:true}
  assert.ok(k.reach('reader',pose))
  for(const change of [{x:0},{z:-980},{facing:0},{clear:false},{level:false},{route:false},{shoulder:[-162,1270,980]}])
    assert.ok(!k.reach('reader',{...pose,...change}))
  const c=new Equipment('short')
  assert.ok(c.reach('drawer',{...pose,x:744,z:-1126.5,facing:0,shoulder:[744,1270,-806.5]}))
  assert.ok(!c.lift(true))
  c.portable=true
  assert.ok(c.lift(true)&&!c.lift(true)&&c.lift(false))
  c.power(false)
  assert.ok(!c.present(true))
})
test('only the replaced draw disappears, logical registers stay in order',async()=>{
  const {Furnishings}=await import('../../furniture.ts')
  const {Group,MeshBasicMaterial}=await import('three')
  const items=new Furnishings(),group=new Group(),material=new MeshBasicMaterial()
  for(let i=0;i<9;i++){
    const matrix=items.add('register',i,1,0)
    if(i%3===1)items.replaceDraw(matrix)
  }
  items.populate(group,material)
  assert.equal(items.entries.get('register').length,9)
  assert.equal(group.children[0].count,6)
  assert.deepEqual(Array.from(group.children[0].instanceMatrix.array).filter((_,i)=>i%16===12),[0,2,3,5,6,8])
  material.dispose()
})
