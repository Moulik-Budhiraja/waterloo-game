import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {accepts} from './world.ts'
import {fixture} from './district-fixture.mjs'
import {Stager} from './stage.ts'
import {Bounds,Walker} from '../../physics.ts'
import {PlayerController} from '../player-controller/controller.ts'
import {attach,slider} from './mounts.ts'
import {publish} from './collision.ts'
import {Architecture} from '../../buildings.ts'
import {shell} from './mounts.ts'

test('closed panels retain exactly the same transform through a handoff and after a swing',()=>{
  for(const options of [{single:true},{single:true,rightHinge:true},{},{leftSwingWidth:1.24},{sliding:true}]){
    const {layout,item,panel,close}=fixture({center:[270.57,-239.73],yaw:.507433,width:1.896,open:.125,...options})
    try{
      for(const part of panel.parts)part.rotation.y=panel.yaw
      Object.create(Architecture.prototype).moveDoor(panel,item,{x:0,y:0,z:0},1,false)
      const pose=()=>panel.parts.map(part=>{part.updateMatrix();return part.matrix.toArray()})
      const closed=pose(),mount=shell(layout,item,panel)
      for(const q of [0,.7,0]){
        mount.leaves.forEach((leaf,i)=>{leaf.q=q;mount.draw(leaf,i)})
        if(q)assert.notDeepEqual(pose(),closed)
        else assert.deepEqual(pose(),closed)
      }
    }finally{close()}
  }
})

test('a right-hung single stays seated at proximity, refuses a closed policy, rotates from its jamb and freezes a closer over unload',()=>{
  const f=fixture({single:true,rightHinge:true,width:.9})
  f.enter();f.run(48)
  const [leaf]=f.world.audit('Waterloo')
  assert.equal(leaf.q,0)
  const unlock=f.world.access((key,side)=>({locked:side>0,reason:'exit only',revision:1}))
  assert.equal(f.world.read(leaf.key).policy,'exit only')
  assert(f.world.read(leaf.key).locked)
  assert.equal(f.world.request(leaf.key,leaf.revision,'visitor',1,'open').status,'refused')
  unlock()
  assert.equal(f.world.request(leaf.key,leaf.revision,'visitor',2,'open').status,'accepted')
  f.run(58+72)
  const open=f.world.read(leaf.key)
  assert.equal(open.q,1);assert.equal(open.angle,1.531)
  assert(Math.abs(f.panel.parts[0].position.x-.45*(1-Math.cos(1.531)))<1e-8)
  const relock=f.world.access(()=>({locked:true,revision:2}))
  assert(f.world.read(leaf.key).pendingLock)
  assert(!f.world.read(leaf.key).locked)
  relock()
  const saved=f.world.save()
  assert(accepts(saved))
  assert(!accepts({...saved,local:[{...saved.local[0],q:3}]}))
  const remaining=saved.local[0].delay
  f.world.district.clear();f.run(480);f.enter()
  assert.equal(f.world.save().local[0].delay,remaining)
  f.run(370)
  assert.equal(f.panel.open,0)
  f.close()
})
test('unequal leaves and their notices rotate independently, the neighbouring half stays solid',()=>{
  const f=fixture({leftSwingWidth:.798})
  f.enter()
  const rows=f.world.audit('Waterloo')
  const l=rows.find(r=>r.width===.798)
  assert.equal(f.world.request(l.key,1,'resident',1,'open').status,'accepted')
  f.run(58)
  assert.equal(f.panel.parts[0].rotation.y,-1.554)
  assert.equal(f.panel.parts[1].rotation.y,0)
  assert.equal(f.ctx.physics.movingDoors.blocked(.4,.1,.012,.30,1.5),true)
  f.close()
})
test('automatic pairs use inward approach and protect the return, even with a stopped visitor',()=>{
  const f=fixture({width:3.4,sliding:true})
  f.enter();f.run(24)
  assert.equal(f.panel.open,0)
  f.ctx.player.z=1.7;f.run(48)
  assert(Math.abs(f.panel.open-.5)<1e-8)
  f.run(48);assert.equal(f.panel.open,1)
  f.ctx.player.z=.4;f.run(260);assert.equal(f.panel.open,1)
  f.ctx.player.z=2.1;f.run(312);assert(Math.abs(f.panel.open-.5)<.01)
  f.ctx.player.z=.41;f.run(51);assert.equal(f.panel.open,1)
  f.close()
})
function slidingEntry(t,paired=false){
  const f=fixture({},undefined,()=>true,new Bounds()),phys=f.ctx.physics
  t.after(()=>f.close())
  const entry=paired?{width:2.116,height:2.114,building:'Waterloo Heights',role:'foyer',variant:'twin'}:
    {width:1.286,height:2.299,building:'Westmount',role:'accessible',variant:'single'}
  const m=slider(attach(phys,{at:{x:0,y:0,z:0,yaw:0},...entry,level:1,mode:'slide',leaves:[],draw(){}}),
    paired?2:1,paired?1.058:1.361)
  return {f,phys,m,leaf:m.leaves[0]}
}
function runThrough(t,side,offset,paired){
  const {f,phys,m,leaf}=slidingEntry(t,paired),p=f.ctx.player=new Walker()
  Object.assign(phys,{plan:{floor:()=>0,terrain:{},blocks:{around:()=>[]}},wet:()=>false,
    swimmable:()=>false,roof:()=>Infinity,furniture:new Bounds()})
  p.teleport(offset,0,side*5,0)
  const controller=new PlayerController(p,phys,f.solver,()=>{})
  try{
    for(let frame=0;frame<120&&(side*p.z> -2||leaf.q<1);frame++){
      f.world.district.prepare()
      controller.frame()
      controller.collect(1/60,{forward:1,right:0,run:true,jump:false},side===1?0:Math.PI)
      f.solver.advance(1/60)
    }
    assert.ok(side*p.z<=-2,`stalled at z=${p.z}, q=${leaf.q}`)
    assert.ok(m.leaves.every(l=>l.q===1))
  }finally{controller.dispose()}
}
for(const side of [1,-1]){
  test(`Westmount single slider clears a running approach from side ${side}`,t=>runThrough(t,side,0,false))
  for(const offset of [-.42,0,.42])test(`Waterloo Heights sliders clear a run from side ${side} at ${offset} m`,
    t=>runThrough(t,side,offset,true))
  test(`Waterloo Heights stops both panels for penetration and the leading edge on side ${side}`,t=>{
    const {f,m}=slidingEntry(t,true),p=f.ctx.player
    const edge=m.leaves[side<0?0:1]
    p.x=side*.42;p.z=.32
    f.world.district.prepare()
    m.call=true
    f.run(12)
    assert.ok(m.leaves.every(l=>l.q===0))
    p.x=side*1.6;p.z=0
    f.run(96)
    assert.ok(edge.q>0&&edge.q<1&&m.leaves.every(l=>l.q===edge.q))
    assert.ok(edge.distance({...p,r:.30,h:1.74})>=.05)
    p.z=2
    f.run(96)
    assert.ok(m.leaves.every(l=>l.q===1))
  })
}
test('Westmount opening still stops for penetration and an approaching leading edge',t=>{
  const {f,m,leaf}=slidingEntry(t),p=f.ctx.player
  p.z=.32
  f.world.district.prepare()
  m.call=true
  f.run(12)
  assert.equal(leaf.q,0)
  p.x=1.18;p.z=0
  f.run(96)
  assert.ok(leaf.q>0&&leaf.q<1)
  assert.ok(leaf.distance({...p,r:.30,h:1.74})>=.05)
  p.z=2
  f.run(96)
  assert.equal(leaf.q,1)
})
test('a committed pane receipt removes only the pane and its grip once',()=>{
  const f=fixture()
  f.enter()
  const [leaf]=f.world.audit('Waterloo')
  let calls=0
  f.world.breakage({read:()=>f.world.read(leaf.key),impact(key,actor,serial,hit){
    calls++
    return {...hit,serial,revision:leaf.revision,condition:'removed'}
  }})
  const hit={phase:'impact',part:'pane',producer:'collision',incident:'case',generation:leaf.generation,
    material:'glass',retention:'latched',strength:12,point:[-.45,1.5,0],direction:[0,0,-1],velocity:[0,0,-4]}
  const send=()=>f.world.request(leaf.key,leaf.revision,'fixture',7,hit)
  const a=send(),b=send()
  assert.equal(a.status,'accepted');assert.deepEqual(a,b)
  assert.equal(calls,1)
  assert.equal(f.events.filter(e=>e.event==='removed'&&e.part==='pane').length,1)
  assert.equal(f.world.read(leaf.key).grip,undefined)
  assert.equal(f.panel.parts[0].children[1].visible,false)
  const ray=x=>f.solver.ray([x,1.5,1],[x,1.5,-1],{owner:'door-handling'})
  assert.equal(ray(-.45).length,0)
  assert(ray(-.88).some(hit=>hit.part.startsWith('frame/')))
  assert(ray(.45).length)
  assert.equal(f.world.request(leaf.key,a.revision,'fixture',8,'open').status,'refused')
  const saved=f.world.save()
  const fresh=fixture({},saved)
  fresh.enter()
  assert.equal(fresh.world.read(leaf.key).parts,'damaged')
  assert.equal(fresh.world.read(leaf.key).grip,undefined)
  assert.equal(fresh.panel.parts[0].children[1].visible,false)
  fresh.close()
  f.close()
})
test('both controller projections survive independent disposal and late cleanup',()=>{
  const phys={},a=new Bounds(),b=new Bounds()
  a.circle(0,0,.04,0,2);b.circle(2,0,.04,0,2)
  publish(phys,'local',a);publish(phys,'entrances',b)
  for(const x of [0,2])assert(phys.movingDoors.blocked(x,0,0,.2,1.7))
  publish(phys,'entrances',undefined,b)
  assert.equal(phys.movingDoors,a)
  publish(phys,'local',undefined,b)
  assert.equal(phys.movingDoors,a)
})
test('two failed preparations leave the incumbent, a late resolution retires its own lease',async()=>{
  const slot=new Stager(),log=[]
  const load=value=>({value,release:()=>log.push('stop '+value)})
  const publish=value=>log.push('start '+value)
  await slot.replace(async()=>load('first'),publish)
  let attempts=0,complete
  assert.equal(await slot.replace(async()=>{attempts++;throw Error('missing track')},publish,8,0),'failed')
  assert.equal(attempts,2);assert.equal(slot.current,'first')
  const old=slot.replace(()=>new Promise(resolve=>{complete=resolve}),publish)
  assert.equal(await slot.replace(async()=>load('new'),publish),'live')
  complete(load('late'))
  assert.equal(await old,'stale')
  slot.clear();slot.clear()
  assert.deepEqual(log,['start first','start new','stop first','stop late','stop new'])
})
test('external family owns commands, projected storefront and forced receipts, release is idempotent',async()=>{
  const f=fixture(),key=JSON.stringify(['waterloo-walk','Kitchener','owner','unit',2,'north','pair','left','leaf'])
  const calls=[],updates=[]
  let view={key,generation:9,revision:1,q:0,matrix:new Matrix4().toArray(),parts:['grip','pane'],locked:false,power:true,owner:'facade'}
  let listener
  const record={key,exterior:{read:()=>view,parts:()=>view.parts,sweep:()=>null,aperture:()=>!!view.q,
    suspendFallback(){calls.push('suspend');return ()=>calls.push('resume')},
    subscribe(k,fn){listener=fn;return ()=>{listener=undefined}},
    request(k,r,a,s,i){calls.push(s);view={...view,q:i.target,revision:r+1};listener();return {status:'accepted',revision:r+1}},
    apply(k,r,receipt){assert.equal(receipt.part,'pane');view={...view,parts:[],revision:r+1};listener();return {status:'accepted',revision:r+1}}},
    storefront:{bind(){return {ready:Promise.resolve(),release:()=>calls.push('stop')}},subscribe(){return ()=>{}},apply(k,r){updates.push(r)}},
    force:{read:()=>view,impact(k,a,serial,intent){return {...intent,serial,revision:view.revision,condition:'removed'}}}}
  const binding=f.world.bind('owner',1,[record]);await binding.ready
  assert.equal(f.world.audit('Kitchener').length,1)
  const grip={phase:'drive',generation:9,side:1,part:'grip',target:1}
  assert.equal(f.world.request(key,1,'actor',1,grip).status,'accepted')
  assert(f.world.aperture(key,{}))
  const hit={phase:'impact',generation:9,producer:'force',incident:'hit',part:'pane',strength:4,
    velocity:[0,0,1],direction:[0,0,1],point:[0,1,0],material:'glass',retention:'latched'}
  for(let i=0;i<2;i++)assert.equal(f.world.request(key,2,'actor',42,hit).status,'accepted')
  assert.equal(f.world.request(key,3,'actor',2,grip).status,'refused')
  assert.deepEqual(updates,[1,2,3]);binding.release();binding.release()
  assert.deepEqual(calls,['suspend',1,'stop','resume'])
  assert.equal(f.world.read(key),undefined)
  f.close()
})
test('a staged storefront takes both leaves together, re-reads the latest revision and returns the local bank',async()=>{
  const f=fixture()
  f.enter()
  const local=f.world.audit('Waterloo')
  let ready,revision=1,bindings=0,leases=0
  const updates=[]
  const kit={bind(owner,rev,rows){
    assert.equal(rows.length,2)
    bindings++
    return {ready:new Promise(resolve=>{ready=resolve}),release:()=>bindings--}
  },subscribe:()=>()=>{},apply:(k,rev)=>updates.push(rev)}
  const records=local.map(({key})=>({key,storefront:kit,exterior:{
    read:()=>({key,owner:'family',parts:['frame'],q:0,generation:4,revision,matrix:new Matrix4().toArray(),power:true,locked:false}),
    parts:()=>['frame'],subscribe:()=>()=>{},suspendFallback:()=>{leases++;return ()=>leases--}
  }}))
  const transfer=f.world.bind('family',1,records)
  assert.equal(bindings,1)
  assert.equal(f.solver.states().length,4)
  assert.equal(f.world.read(local[0].key).owner,'door-handling')
  revision=2;ready();await transfer.ready
  f.enter()
  assert.equal(leases,2)
  assert.deepEqual(updates,[2,2])
  assert.equal(f.world.read(local[0].key).owner,'family')
  assert.equal(f.world.audit('Waterloo').length,2)
  assert.equal(f.solver.states().length,0)
  transfer.release();transfer.release()
  f.enter()
  assert.equal(f.solver.states().length,4)
  assert.equal(bindings,0);assert.equal(leases,0)
  f.close()
})

test('a fresh approach opens a partly retracted sliding pair after the entrance unloads',()=>{
  const f=fixture({width:3.4,sliding:true})
  try{
    f.enter()
    f.ctx.player.z=1.7;f.run(12)
    assert(Math.abs(f.panel.open-.125)<1e-8)
    f.world.district.clear()
    f.ctx.player.z=2.1;f.enter()
    f.ctx.player.z=1.6;f.run(48)
    f.ctx.player.z=.5;f.run(48)
    assert.equal(f.panel.open,1)
    assert.equal(f.ctx.physics.movingDoors.blocked(0,.14,.024,.30,1.56),false)
  }finally{f.close()}
})

test('returning to an open sliding entrance restarts its full wait before closing',()=>{
  const f=fixture({width:3.4,sliding:true})
  try{
    f.enter()
    f.ctx.player.z=1.7;f.run(96)
    assert.equal(f.panel.open,1)
    f.ctx.player.z=2.1;f.run(230)
    f.ctx.player.z=1.6;f.run(240)
    assert.equal(f.panel.open,1)
    f.run(72)
    assert(Math.abs(f.panel.open-.5)<1e-8)
  }finally{f.close()}
})

test('the repair shop closer takes over after evacuation, including an interrupted opening',()=>{
  for(const ticks of [120,420]){
    const f=fixture({single:true,width:1.09})
    try{
      const override=value=>assert(f.ctx.sound.architecture.operate(f.layout,f.item,f.panel,value))
      override(true)
      f.run(ticks)
      const [leaf]=f.world.audit('Waterloo')
      assert(leaf.q>0)
      if(ticks<360)assert(leaf.q<1)
      else assert.equal(leaf.q,1)
      override(false)
      assert(f.world.read(leaf.key).pendingLock)
      f.run(60)
      assert.equal(f.panel.open,leaf.q,'hand off without snapping the panel closed')
      assert.deepEqual(f.events.filter(e=>e.event==='sound').map(e=>e.sound),['belt-start','belt-stop'])
      for(let i=0;i<8;i++){override(false);f.run(60)}
      assert.equal(f.panel.open,0)
      assert(f.world.read(leaf.key).locked)
    }finally{f.close()}
  }
})
