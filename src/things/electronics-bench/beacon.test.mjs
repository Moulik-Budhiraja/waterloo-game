import test from 'node:test'
import assert from 'node:assert/strict'
import {Quaternion,Vector3 as V} from 'three'
import {createCrafting} from '../crafting-system/index.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {createInventory,itemId,key,bin} from '../inventory-and-ownership/index.ts'
import {rangeBeacon,beacon,indicator,nearest,readingAt,distance} from './beacon.ts'
import {sources} from './sources.ts'
import {loadRegistry} from './load.ts'
import catalogue from '../home-electronics/devices.ts'

const player='player',family='electronics-bench',place={anchor:'test',room:'E5',city:'waterloo',level:1}
const tray={parent:itemId('qa','station'),slot:'input'}
function setup(){
  const inv=createInventory()
  inv.register('qa',1,{units:[{key:'station',owner:player,place:{anchor:'test',offsite:true},
    def:{kind:'bench',mass:48000,size:[1200,1350,750],fixed:true,bins:{input:bin([500,450,140],5000,4),
      output:{...bin([400,300,150],2000,1),separate:true}}}}]})
  const runtime=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),c=runtime.service
  c.registerRecipes(family,1,[rangeBeacon])
  c.registerActor(player,{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
  c.registerStation({id:'test',place,family,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
    input:{unit:tray.parent,slot:'input'},output:{unit:tray.parent,slot:'output'},
    tools:rangeBeacon.routes[0].needs.map(n=>({...n,id:n.capability,powered:true}))})
  return {runtime,inv,c}
}
for(const route of rangeBeacon.routes)for(const draw of [39,40])test(route.id+' at '+draw,()=>{
  const {inv,c,runtime}=setup(),ids=[]
  for(const {id} of route.slots){
    const x={'controller-board':-.22,'led-strip':.145,'radio-module':-.09}[id]
    const r=c.supply(player,id,id,player,x?{...place,xyz:[x,.912,-.4],q:[0,0,0,1]}:tray,'fixture')
    assert.equal(r.status,'committed',r.reason)
    ids.push(r.id)
  }
  const p=c.preview(player,'test',key(beacon,route.id))
  assert.equal(p.status,'ready',p.reason)
  assert.deepEqual([p.failure,p.quality,p.strokes],[40,30,32])
  runtime.test.force(draw)
  const start=c.start(p.plan,c.nextStart(player))
  assert.equal(start.status,'started',start.reason)
  runtime.advance(19.09)
  assert.ok(ids.every(id=>inv.get(id)))
  runtime.advance(.01)
  const r=c.job(start.job.id).result
  if(draw===39){
    assert.equal(r.waste,60)
    assert.deepEqual(ids.filter(id=>!inv.get(id)),[ids[5]])
  }else{
    assert.equal(r.waste,route.id==='geared'?60:100)
    assert.equal(c.product(r.item).mass,850)
    for(const id of ids){
      assert.ok(!inv.get(id))
      assert.deepEqual(inv.history(id).at(-1).terms.changes.find(v=>v.id===id).successors,[r.item])
    }
  }
  runtime.advance(.1)
  runtime.dispose()
})
test('exact dimensional and mass rejection for all seven slots',()=>{
  const {c,inv}=setup()
  for(const slot of rangeBeacon.routes[0].slots){
    const kind=slot.id
    const supply=(label,size,mass)=>c.supply(player,kind+label,kind,player,{anchor:'qa',offsite:true},'fixture',size,mass).id
    const good=supply('a'),{mass,size}=inv.get(good).def
    assert.equal(c.matches(slot,good),true)
    assert.equal(c.matches(slot,supply('b',size,mass+1)),false)
    assert.equal(c.matches(slot,supply('c',[size[0],size[1]+1,size[2]])),false)
  }
})
test('near face, ties, pulse and meter eligibility',()=>{
  assert.deepEqual([0,.4995,.5,.501,2,2.001].map(readingAt),[0,500,500,501,2000,'OL'])
  for(const [n,deg,lens] of [[0,0,'amber'],[500,22.5,'amber'],[501,22.545,'green'],[2000,90,'green'],['OL',0,'dark']]){
    assert.deepEqual(indicator(n,.3),{degrees:deg,lens})
    assert.equal(indicator(n,1.7).degrees,deg)
    assert.equal(indicator(n,2).degrees,0)
  }
  const meter=(id,z,allowed=true)=>({id,point:new V(0,0,z),available:()=>allowed})
  const list=[meter('z',8),meter('b',8),meter('a',1,false),meter('c',8.001)]
  assert.equal(nearest(new V(),list,()=>true).id,'b')
  assert.equal(nearest(new V(),list,()=>false),undefined)
  assert.equal(nearest(new V(),list.slice(2),()=>true),undefined)
})
test('portable donor, atomic retry, persistent receipt, no double harvest',()=>{
  const {inv}=setup(),home={catalogue:()=>catalogue,read:()=>undefined}
  let m={model:'monitor',confirmed:true,disconnected:true,parts:['led-strip'],working:'backlight',points:25,circuitGrams:1560}
  const producer='crafting-system',def={kind:'monitor',size:catalogue.monitor.size,mass:3900}
  const donor=itemId(producer,'released',1),q={producer,actor:player,serial:1,minute:720,expected:{},
    changes:[{id:donor,kind:'issue',owner:player,def,place:{anchor:'test',offsite:true}}]}
  q.expected=inv.preview(q).expected
  assert.equal(inv.commit(q).status,'committed')
  const api=sources(inv,home,()=>720)
  api.bindSource('salvage',()=>m)
  const t={donor,revision:0,producer:'salvage',actor:player,place:tray,receipt:'r1',location:'E5'}
  for(const patch of [{points:24},{circuitGrams:59},{parts:[]},{confirmed:false},{disconnected:false}]){
    const old=m;m={...m,...patch};assert.equal(api.recover(t),undefined);m=old
  }
  inv.pause(true);assert.equal(api.recover(t),undefined);inv.pause(false)
  const strip=api.recover(t)
  assert.equal(strip.def.mass,60)
  assert.equal(api.recover(t),undefined)
  const restored=createInventory(inv.save())
  assert.equal(restored.get(donor),undefined)
  assert.equal(JSON.parse(restored.history(strip.id)[0].cause[0]).waste,3840)
  const after=sources(restored,home,()=>720)
  after.bindSource('salvage',()=>m)
  assert.equal(after.recover(t),undefined)
})
test('a pane closer than the physics hit wins and missing coverage refuses',()=>{
  const wall={a:[.305,-.15],b:[.305,.15],r:.005,base:0,top:2}
  const world={walls:{grid:{around:()=>[wall]}}}
  const physics={ray:()=>[{fraction:.5/2.001}]}
  const scan=()=>distance(world,physics,new V(0,1,0),new V(1,0,0),'probe')
  assert.equal(scan(),300)
  wall.a[0]=wall.b[0]=.8
  assert.equal(scan(),500)
  world.walls=undefined
  assert.equal(scan(),undefined)
})

test('load registration accepts only complete beacon circuits and releases by revision',()=>{
  const {bindLoad,loads}=loadRegistry()
  const spec={result:beacon,use:'signal',components:rangeBeacon.routes[0].slots.map(s=>s.id),
    frame:'project-box',drive:'small-motor',supply:'battery-pack',sensor:'distance-scanner',output:'range',listener:'meter'}
  const release=bindLoad('test',1,spec)
  assert.equal(bindLoad('test',1,spec),release)
  for(const edit of [{drive:'servo-set'},{use:'unknown'},{components:spec.components.slice(1)},{output:'other'},{extra:true}]){
    assert.throws(()=>bindLoad('test',2,{...spec,...edit}))
  }
  const next=bindLoad('test',2,spec)
  release()
  assert.equal(loads()[0].revision,2)
  assert.ok(Object.isFrozen(loads()[0].components))
  next();next()
  assert.deepEqual(loads(),[])
})

test('rotated physical plates resolve both one-millimetre boundaries at E5 coordinates',()=>{
  const physics=new PhysicsService(),world={walls:{grid:{around:()=>[]}}}
  const start=new V(152.822009,7.3,-324.405893)
  const axis=new V(1,0,0).applyAxisAngle(new V(0,1,0),-1.0744295121)
  const orientation=new Quaternion().setFromUnitVectors(new V(0,0,-1),axis).toArray()
  const scan=()=>distance(world,physics,start,axis,'probe')
  try{
    assert.equal(scan(),'OL')
    for(const mm of [300,500,501,2000,2001]){
      const body=physics.registerBody({owner:'bench-test',id:'plate',mode:'static',level:1,
        position:start.clone().addScaledVector(axis,mm/1000+.005).toArray(),orientation,
        parts:[{id:'plate',shape:{kind:'box',half:[.15,.15,.005]}}]})
      assert.ok(body.ok,body.reason)
      assert.equal(scan(),mm>2000?'OL':mm)
      body.remove()
    }
  }finally{physics.dispose()}
})
