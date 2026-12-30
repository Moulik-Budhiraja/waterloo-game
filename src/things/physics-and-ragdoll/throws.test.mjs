import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Group,Mesh,Quaternion,Vector3 as V} from 'three'
import {PhysicsService} from './service.ts'
import {Regions} from './regions.ts'
import {accepts,fit,launch,products,project} from './product.ts'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
const cup={id:'cup',owner:'throw',position:[0,1,0],mass:.35,material:'paper',
  parts:[{id:'wall',shape:{kind:'capsule',radius:.04,halfLength:.04}}]}
const reaction=[0,-.861,3.15]
test('legacy aim, inherited point velocity, spin in object axes and all product groups',()=>{
  const yaw=Math.PI/2,q=new Quaternion().setFromAxisAngle(new V(0,1,0),yaw)
  assert.equal(Object.keys(products).length,12)
  for(const name of Object.keys(products))for(const [pitch,up] of [[-.38,4.14],[0,3],[.18,2.46],[1.23,-.69]]){
    const {velocity,spin}=launch(name,yaw,pitch,q,new V(1,2,3))
    const mass=['coffee','drink','tea'].includes(name)?.35:['snack','cone'].includes(name)?.15:.65
    assert.equal(products[name],mass)
    near(velocity[0],1-(mass===.65?5:9));near(velocity[1],up+2);near(velocity[2],3)
    near(spin[0],0);near(spin[2],-6)
  }
})
test('measured visible geometry keeps its hand pose and rotates about its centre',()=>{
  const actor=new Group(),held=new Mesh(new BoxGeometry(5,5,5)),model=new Group()
  actor.position.set(588.2,-2.1355,172.3);actor.rotation.y=.7
  actor.add(held);held.position.set(.2,1,-.3);held.add(model);held.layers.mask=0
  const cup=new Mesh(new BoxGeometry(.08,.16,.08))
  model.position.y=.04;model.add(cup)
  const hidden=new Mesh(new BoxGeometry(1,1,1));hidden.visible=false;model.add(hidden)
  const result=fit(held),mesh=new Mesh()
  assert.equal(result.shape.kind,'capsule')
  near(result.shape.radius,.04);near(result.shape.halfLength,.04)
  project(mesh,result.center,result)
  near(mesh.position.distanceTo(held.getWorldPosition(new V())),0)
  near(mesh.quaternion.angleTo(held.getWorldQuaternion(new Quaternion())),0)
  cup.scale.x=4
  assert.equal(fit(held).shape.kind,'box')
  model.visible=false;assert.equal(fit(held),undefined)
})
test('blocked grip, denied inventory and invalid motion leave no release, retry once',()=>{
  const s=new PhysicsService(),published=[]
  let held=true
  const commit=()=>{held=false;return true}
  s.on('release',e=>{
    published.push([held,s.read(e.a)?.mode,e.reaction[1]])
  })
  const pane=s.registerBody({owner:'glass',id:'test',mode:'static',position:[0,1,-.04],
    parts:[{id:'pane',shape:{kind:'box',half:[1,1,.005]}}]})
  assert(pane.ok)
  assert(!s.launch(cup,'1',commit,reaction).ok)
  assert(held);pane.remove()
  assert(!s.launch({...cup,velocity:[NaN,0,0]},'1',commit,reaction).ok)
  assert(!s.launch(cup,'1',()=>false,reaction).ok)
  assert(held);assert.equal(s.states().length,0);assert.deepEqual(published,[])
  const result=s.launch(cup,'1',commit,reaction)
  assert(result.ok);assert(!s.launch(cup,'1',commit,reaction).ok)
  assert.deepEqual(published,[[false,'awake',reaction]])
  s.dispose();assert.equal(s.read(result.handle),null)
})
test('reject invalid and duplicate persistent identities',()=>{
  const object={...cup,serial:1,product:'coffee',shape:cup.parts[0].shape,level:0,city:'Waterloo',room:'exterior',
    center:[0,0,0],offset:[0,0,0],scale:[1,1,1],velocity:[0,2.46,-9],spin:[6,0,0],
    orientation:[0,0,0,1],mode:'awake',consumed:false,settled:false,support:null}
  assert(accepts({serial:1,objects:[object]}))
  assert(!accepts({serial:1,objects:[object,object]}))
  for(const invalid of [{position:[NaN,1,2]},{id:''},{product:'toString'},{serial:2},{orientation:[0,0,0,0]}])
    assert(!accepts({serial:1,objects:[{...object,...invalid}]}))
})
test('free thrower receives recoil once, only their overlap is ignored and returning throws collide',()=>{
  const s=new PhysicsService(),events=[]
  const actor=s.registerBody({owner:'resident',id:'1',position:[0,1,0],mass:70,gravity:false,
    parts:[{id:'body',shape:{kind:'capsule',halfLength:.58,radius:.29}}]})
  assert(actor.ok)
  const toss={...cup,position:[0,1,-.27],velocity:[0,0,-5],gravity:false,thrower:actor.handle}
  s.on('impact',e=>events.push(e))
  const first=s.launch(toss,'1',()=>true,[0,0,1.75])
  assert(first.ok)
  near(s.read(actor.handle).velocity[2],.025)
  s.advance(.025)
  assert(!events.length)
  s.impulseAt(first.handle,s.read(first.handle).position,[0,0,3.5])
  s.advance(.025)
  assert.equal(events.length,1)
})
test('slow overlapping release separates at 0.10 s, without passing another solid',()=>{
  const s=new PhysicsService()
  const actor=s.registerBody({owner:'resident',id:'1',mode:'driven',position:[0,1,0],
    parts:[{id:'body',shape:{kind:'capsule',halfLength:.58,radius:.29}}]})
  const tossed=s.launch({...cup,position:[0,1,-.29],gravity:false,thrower:actor.handle},'1',()=>true,[0,0,0])
  assert(tossed.ok)
  s.advance(11/120);near(s.read(tossed.handle).position[2],-.29)
  s.advance(1/120);near(s.read(tossed.handle).position[2],-.331)
})
test('a declined solver handoff never falls through to the legacy projectile',async()=>{
  const {registerHooks}=await import('node:module')
  const css=registerHooks({load(url,context,next){
    return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)
  }})
  const {Connections}=await import('../../connections.ts').finally(()=>css.deregister())
  const mesh=new Mesh(new BoxGeometry(.08,.12,.08))
  let attempts=0
  const city=Object.assign(Object.create(Connections.prototype),{
    state:{data:{item:{type:'coffee',left:3}},save(){}},
    scene:new Group(),life:{product:'coffee',hands:{held:mesh}},p:{elapsed:1},
    cam:{pitch:.18,yaw:0},drive:{},allows:()=>true,
    crowd:{phys:{bodies:{throws:{reserve:()=>({release:()=>++attempts===2})}}}}
  })
  const item=city.state.data.item
  city.throwItem()
  assert.equal(city.state.data.item,item)
  assert.equal(item.left,3)
  assert(!city.projectile)
  assert.equal(city.notice.key,'connections.notice.throw-failed')
  assert.equal(city.until,5)
  city.throwItem()
  assert.equal(attempts,2)
  assert.equal(city.until,0)
  assert(!city.projectile)
  city.crowd.phys.bodies=undefined
  city.throwItem()
  assert.equal(city.projectile.end,4)
  near(city.projectile.v.y,2.46)
  near(city.projectile.v.z,-9)
  assert(!city.state.data.item)
})

async function hand(){
  const {Throws}=await import('./throws.ts')
  const {motionOwners}=await import('../food-and-drink-items/live.ts')
  const scene=new Group(),actor=new Group(),held=new Mesh(new BoxGeometry(.09,.14,.09))
  actor.add(held);scene.add(actor);held.position.set(.2,1,-.32)
  const id='serving',item={type:'coffee',left:3,stolen:false}
  const unit={id,grip:1,revision:1,holder:'player',def:{kind:'coffee',portions:3}}
  const state={data:{item,property:{food:id}},save(){}}
  const life={hands:{held,models:new Map([['coffee',held]]),model:()=>held},product:'coffee',portions:3}
  const city={state,life,cam:{yaw:0,pitch:0},drive:{},allows:()=>true,remove(){life.product=undefined}}
  const ctx={city,scene,rooms:{},physics:{},checkpoint(){},avatar:{model:actor,body:{history:[]}},
    player:{x:0,y:0,z:0,vx:1,vy:0,vz:0,elapsed:0},people:{encounters:{active:new Map()},selected:[]},
    get(name){return name==='inventory-and-ownership'?{get:k=>k===id?unit:undefined}:{current(){}}}}
  let flight
  motionOwners.set(city,{
    launch(next,remove){
      if(!remove())return false
      flight=next
      Object.assign(unit,{holder:null,grip:0,place:{anchor:'food-projectile',offsite:true}})
      return true
    },
    impact(id,place){
      if(!flight||flight.id!==id)return false
      unit.place=place
      flight=undefined
      return true
    },
    active(){return [{id,flight}]}
  })
  function start(saved,regions){
    const s=new PhysicsService()
    if(regions)s.regions=regions
    s.throws=new Throws(ctx,s,saved)
    return s
  }
  const service=start()
  return {owner:service.throws,service,ctx,held,unit,start}
}
for(const solver of [true,false])test(`Renison ${solver?'solver':'legacy'} throw empties the vessel only on successful release`,async t=>{
  const {CityState}=await import('../../city-state.ts')
  const {bindCity}=await import('../inventory-and-ownership/city.ts')
  const {createInventory,itemId,key}=await import('../inventory-and-ownership/index.ts')
  const {adapters}=await import('../inventory-and-ownership/providers.ts')
  const state=new CityState({getItem:()=>null,setItem(){}}),inv=createInventory(),api=adapters(inv,()=>720)
  const binding=bindCity(state,inv,()=>720,n=>'citizen/'+n)
  const account=state.returns={item:'renison-token',dirty:0}
  api.restoreMeal(account,state.data)
  assert.ok(state.purchase('meal'))
  const item=state.data.item,id=state.data.property.food
  item.exchange=true
  account.item='meal';assert.ok(api.changeMeal(account))
  let changes=0
  account.changed=()=>{changes++;assert.ok(api.changeMeal(account))}
  assert.ok(binding.equip(true))
  // A dropped serving still has a recovery path, unlike a projectile.
  assert.ok(binding.dropOrder(id,{anchor:key('loose',id),city:'Waterloo',room:'exterior',level:0,xyz:[0,0,0],q:[0,0,0,1]}))
  assert.equal(binding.launch(),false)
  assert.equal(account.item,'meal')
  assert.ok(binding.recoverOrder(id,inv.get(id).revision))
  if(solver){
    const {ctx,held,start,service}=await hand()
    service.dispose()
    ctx.city.state=state
    const {life}=ctx.city
    life.product='meal';life.portions=item.left;life.hands.models.set('meal',held)
    const get=ctx.get
    ctx.get=name=>name==='inventory-and-ownership'?inv:get(name)
    const s=start()
    t.after(()=>s.dispose())
    const denied=s.throws.reserve()
    assert.ok(denied)
    life.seat={}
    assert.equal(denied.release(),false)
    assert.equal(account.item,'meal')
    life.seat=undefined
    assert.ok(s.throws.reserve().release())
  }else assert.ok(binding.launch())
  assert.equal(changes,1)
  assert.equal(state.data.item,undefined)
  assert.equal(account.item,'renison-empty')
  assert.equal(inv.get(itemId('renison','token',1)).holder,null)
  assert.equal(inv.get(itemId('renison',key('vessel',0),1)).def.condition,'renison-empty')
})

test('release revalidates custody, hand, actor and slot, samples aim late, and never reuses a ticket',async()=>{
  const {owner,ctx,unit,held}=await hand()
  const {city}=ctx
  for(const [object,field,bad] of [[city.state.data,'custody',{}],[city.drive,'car',{}],[city.life,'seat',{}],
    [city.life,'motion','eat'],[held,'visible',false],[ctx.avatar.body,'controlled',true],
    [ctx.people.encounters,'carrying',1],[unit,'revision',2],[unit,'holder','other']]){
    const old=object[field],t=owner.reserve()
    object[field]=bad
    assert.equal(t.release(),false)
    object[field]=old
    assert.equal(t.release(),false)
    assert(held.visible&&city.state.data.item.left===3)
  }
  const lost=owner.reserve()
  city.out=true;owner.prepare(.1);city.out=false
  assert(!lost.release())
  const t=owner.reserve()
  city.cam.yaw=Math.PI/2;city.cam.pitch=-.38
  assert(t.release());t.cancel()
  assert(!held.visible&&!t.release())
  const [row]=owner.save().objects
  near(row.velocity[0],-8);near(row.velocity[1],4.14);near(row.velocity[2],0)
})
test('a clear cup beyond a thin wall cannot be thrown through it after a blocked sweep',async()=>{
  const {owner,service,held,unit}=await hand()
  assert(service.registerBody({owner:'glass',id:'pane',mode:'static',position:[0,1,-.4],
    parts:[{id:'pane',shape:{kind:'box',half:[1,1,.005]}}]}).ok)
  owner.prepare(.02)
  held.position.z=-.5
  const pose=fit(held)
  assert.equal(service.overlap(pose.shape,pose).length,0)
  for(let i=0;i<3;i++){
    owner.prepare(.02)
    assert.equal(owner.reserve().release(),false)
  }
  assert.equal(unit.holder,'player');assert(held.visible)
  service.dispose()
})
test('a cup brushing a post can be thrown normally after walking clear',async()=>{
  const {owner,service,ctx,held,unit}=await hand()
  // Strafe at z=0: the post clears the player's .30 m radius but clips the cup at z=-.32.
  assert(service.registerBody({owner:'street',id:'post',mode:'static',position:[.7,.75,-.37],
    parts:[{id:'post',shape:{kind:'box',half:[.04,.75,.04]}}]}).ok)
  const p=ctx.player
  function step(x){
    p.x=ctx.avatar.model.position.x=x
    p.elapsed+=.02
    owner.prepare(.02)
  }
  for(let i=0;i<=25;i++)step(i*.02)
  assert.equal(owner.reserve().release(),false)
  assert.equal(unit.holder,'player');assert(held.visible)
  for(let i=26;i<=60;i++)step(i*.02)
  p.vx=0
  for(let i=0;i<10;i++)step(1.2)
  const pose=fit(held)
  assert.equal(service.sweep(pose.shape,{position:[p.x,1,p.z]},pose).length,0)
  assert(owner.reserve().release())
  const [row]=owner.save().objects
  near(row.velocity[0],0);near(row.velocity[1],3);near(row.velocity[2],-9)
  service.dispose()
})
test('committed receipt recovers a missing checkpoint, but an intervening pickup wins',async()=>{
  const {owner,service,unit,start,ctx}=await hand()
  assert(owner.reserve().release())
  const row=structuredClone(owner.save().objects[0])
  service.dispose()
  const s=start({serial:0,objects:[]})
  assert.deepEqual(s.throws.save(),{serial:1,objects:[row]})
  const launches=[]
  s.on('release',e=>launches.push(e))
  s.throws.prepare(.1);s.advance(.1);s.throws.finish()
  const saved=structuredClone(s.throws.save())
  assert.equal(launches.length,0)
  unit.holder='player'
  s.throws.prepare(.1)
  assert.equal(s.throws.save().objects.length,0)
  assert.equal(ctx.scene.getObjectByName('Thrown coffee'),undefined)
  s.dispose()
  assert.equal(start(saved).states().length,0)
})
for(const reload of [false,true])test(`${reload?'restored':'new'} throw keeps its storey when unloaded before the first step`,async()=>{
  const {owner,service,ctx,start}=await hand()
  let level=4,inside=true
  const source={ready:()=>true,room:(id,n)=>id==='202'&&n===level,
    locate:()=>inside?{id:'202',level}:undefined}
  ctx.rooms.active={l:{b:{id:202}},level}
  service.connectRegions(source)
  assert(owner.reserve().release())
  const saved=structuredClone(owner.save())
  if(reload)service.dispose()
  const s=reload?start(saved,new Regions(source)):service
  const record=()=>s.throws.save().objects[0]
  const initial=structuredClone(record().position)
  const step=()=>{s.throws.prepare(.03);s.advance(.03);s.throws.finish()}
  level=3
  ctx.rooms.active=undefined
  s.throws.finish() // A frame may finish without a solver substep.
  assert.equal(record().room,'["building",202]')
  assert.equal(record().level,4)
  step()
  assert.deepEqual(s.regions.missing(),['room/202/4'])
  assert.deepEqual(record().position,initial)
  assert.equal(s.throws.mesh(record().id).visible,false)
  level=4
  step()
  assert.notDeepEqual(record().position,initial)
  assert.equal(s.throws.mesh(record().id).visible,true)
  assert.equal(record().level,4)
  inside=false
  step()
  assert.equal(record().room,'exterior')
  assert.equal(record().level,0)
  s.dispose()
})

test('a throw survives another save while its floor is unloaded and restores once',async()=>{
  const {owner,service,start}=await hand()
  assert(owner.reserve().release())
  const saved=JSON.parse(JSON.stringify(owner.save()))
  service.dispose()
  let loaded=false
  const regions={canRestore:()=>loaded}
  const waiting=start(saved,regions)
  waiting.throws.reconcile()
  assert.equal(waiting.states().length,0)
  const again=JSON.parse(JSON.stringify(waiting.throws.save()))
  assert.deepEqual(again,saved)
  waiting.dispose()
  const restored=start(again,regions)
  assert.equal(restored.states().length,0)
  loaded=true
  restored.throws.reconcile()
  const mesh=restored.throws.mesh(saved.objects[0].id)
  assert(mesh)
  restored.throws.reconcile()
  assert.equal(restored.states().length,1)
  assert.equal(restored.throws.mesh(saved.objects[0].id),mesh)
  restored.dispose()
})
test('reloading a consumed hit still collides with a new target without repeating damage',async()=>{
  const {owner,service,ctx,start}=await hand()
  const hits=[]
  ctx.city.hit=r=>hits.push(r.id)
  const target={id:11,x:.2,y:0,z:-1}
  ctx.people.selected=[target]
  assert(owner.reserve().release({velocity:[0,0,-9],spin:[0,0,0]}))
  owner.prepare(.06);service.advance(.06);owner.finish()
  const saved=structuredClone(owner.save())
  assert.deepEqual(hits,[11])
  assert(saved.objects[0].consumed)
  service.dispose()
  const r=saved.objects[0]
  // A second resident steps into the path after the first hit.
  r.velocity=[0,0,-9]
  ctx.people.selected=[{...target,id:12,z:r.position[2]-.8}]
  const s=start(saved),contacts=[]
  s.on('impact',e=>contacts.push([e.a.id,e.b.id]))
  s.throws.prepare(.1);s.advance(.1);s.throws.finish()
  assert(contacts.some(ids=>ids.includes('12')))
  assert.deepEqual(hits,[11])
  s.dispose()
})
test('a resting receipt retains the same pose and support even before the first restored step',async()=>{
  const {owner,service,ctx,start,unit}=await hand()
  ctx.city.state.property={settle(producer,[change],actor,sale,apply){
    if(!apply())return false
    unit.place=change.place
    return true
  }}
  service.registerBody({id:'floor',owner:'test',mode:'static',position:[0,-.1,0],
    parts:[{id:'top',shape:{kind:'box',half:[3,.1,3]}}]})
  assert(owner.reserve().release({velocity:[0,0,0],spin:[0,0,0]}))
  for(let i=0;i<180;i++){
    owner.prepare(1/60);service.advance(1/60);owner.finish()
  }
  const saved=structuredClone(owner.save()),[row]=saved.objects
  assert(row.settled&&row.support&&row.consumed)
  assert.equal(row.mode,'sleeping')
  service.dispose()
  const recovered=start({serial:0,objects:[]})
  assert.deepEqual(recovered.throws.save(),saved)
  recovered.dispose()
})
