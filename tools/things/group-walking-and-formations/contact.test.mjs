import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Group} from 'three'
import {Bindings} from '../../../src/things/character-animation/rig.ts'
import {Feet} from '../../../src/things/character-animation/feet.ts'
import {evaluate} from '../../../src/things/character-animation/base.ts'
import {owns} from '../../../src/things/character-animation/layers.ts'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {WalkGroups} from '../../../src/things/group-walking-and-formations/index.ts'
import {file} from '../../../src/things/group-walking-and-formations/tour.ts'

const near=(a,b)=>assert(Math.abs(a-b)<.001,`${a} != ${b}`)
async function rig(id,child){
  const bytes=await readFile('public/assets/'+(child?'things/group-walking-and-formations/child':'pedestrian')+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const body=new Bindings().attach(id,1,scene,5),group=new Group()
  group.add(scene)
  body.root=group
  return {body,group,model:scene,bones:body.bones,npc:true,feet:new Feet(),shadow:[new Group(),new Group()],footShade:new Group(),
    poseTime:0,pose(...args){evaluate.call(this,...args)}}
}
async function start(topic='couple',consent=true,draw=0){
  const town=JSON.parse(await readFile('public/assets/population.json','utf8'))
  const people=createResidents(0,town),events=[],balance=[]
  const ctx={people:{guidance:new Map(),selected:[],encounters:{active:new Map()},flee:new Map()},
    physics:{blocked:()=>false,move:(x,z,y,dx,dz)=>[x+dx,z+dz]},player:{x:-10,y:0,z:0}}
  const nav={quote:async()=>({sections:[{id:'path',a:[0,0],b:[0,-18],width:4,support:'ground'}]}),
    project:()=>({}),clearSection:()=>true,height:()=>0}
  const service=new WalkGroups(ctx,nav,people,{speak:()=>({state:'started',interrupt(){}})})
  service.on('*',e=>events.push(e))
  const members=[],family=topic==='family'
  for(let i=0;i<(topic==='tour'?7:2);i++){
    const id=family?(i?'p0019':'p0017'):people.role('groupQA',i)
    const body=await rig(id,family&&i)
    people.bind(id,'fixture',body)
    service.register(id,{body:()=>body,pace:()=>1.25,free:()=>true,release:()=>{},balanceLost:poses=>balance.push(poses)})
    members.push({id,city:i,s:topic==='tour'?(i?7.8-i:8):3,r:topic==='tour'?0:(i?1:-1)*(family?.3:.35),
      walk:true,talk:topic==='tour',available:true,
      hands:!family&&(!i||consent),carry:family&&(!i||consent),dependentOn:family&&i?'p0017':undefined,
      profile:{mode:'walk',pace:1.25,radius:family&&i?.22:.3,height:family&&i?1.04:1.74}})
  }
  const receipt=service.request('test',1,{topic,members,leader:members[0].id,booking:topic==='tour'?'test':undefined,departure:0,evidence:'outing',
    start:{x:0,z:0,support:'ground'},goal:{x:0,z:-18,support:'ground'}})
  const p=service.active.get(receipt.id)
  p.pinned=true;p.draw=()=>.999;p.handDraw=p.carryDraw=()=>draw
  assert(await receipt.ready,p.reason)
  p.offer()
  const advance=time=>{
    while(p.time<time-1e-9&&p.state!=='ended'){
      p.step(Math.min(1/60,time-p.time),p.time)
      for(const w of p.members)p.pose(w)
      if(p.transfer?.loaded)assert(p.transfer.fit.every(Boolean),'Support lost at '+p.time+' '+p.transfer.fit)
    }
  }
  return {p,service,advance,events,balance,names:()=>events.slice(3).map(e=>e.event)}
}
test('mutual palms on real rigs, one request, withdrawal, no drag',async()=>{
  const {p,advance,service,names}=await start()
  advance(.3)
  assert.deepEqual(names(),['begin','contact','linked'])
  const pair=p.read().contacts[0]
  assert.equal(pair.fits.length,2)
  for(const f of pair.fits)assert(f.position<=.005&&f.angle<=.05236)
  advance(1);near(p.members[0].s,3)
  service.contact(p.id,'hands')
  advance(3)
  for(const m of p.members)near(m.s,5.5)
  assert(service.amend(p.id,p.revision,{member:p.members[1].id,hands:false}))
  assert(!owns(p.members[0].body.body,'ArmR'))
  advance(3.1)
  assert.deepEqual(names(),['begin','contact','linked','released','amended','finish'])
})
test('refuse, cancel, miss and exact probability threshold',async()=>{
  for(const action of ['refuse','cancel','miss','threshold']){
    const {p,service,advance,names}=await start('couple',action!=='refuse',action==='threshold'?.5:0)
    advance(.2)
    if(action==='cancel')service.contact(p.id,'cancel')
    if(action==='miss')p.pairs[0].height=2
    advance(.4)
    assert.deepEqual(names(),action==='refuse'?['refused']:action==='threshold'?[]:['begin',action,'finish'])
    assert(!owns(p.members[1].body.body,'ArmL'))
  }
})
test('parent and age-four rig transfer, walk and land',async()=>{
  const {p,advance,service,names}=await start('family')
  for(const mark of [.267,.601,1.268,1.602]){
    advance(mark)
    console.log(mark,p.read().transfer,names())
  }
  assert.deepEqual(names(),['begin','back-contact','seat-contact','lifted','settled'])
  advance(2.202)
  const phase=p.members[1].g.phase
  advance(4.202)
  near(p.members[0].s,5.2);near(p.members[1].g.phase,phase)
  service.contact(p.id,'lower')
  advance(5.203)
  assert.equal(p.transfer.loaded,false)
  near(p.members[1].r-p.members[0].r,.6)
  advance(5.804)
  assert.deepEqual(names().slice(-3),['lowering','grounded','finish'])
})
test('pickup reversal, receiving denial and single loss-of-balance handoff',async()=>{
  const {advance,names,service,p}=await start('family')
  advance(.5);service.contact(p.id,'cancel');advance(1)
  assert.deepEqual(names(),['begin','back-contact','cancel','finish'])
  near(p.members[1].r,.3)
  const f=await start('family')
  f.advance(2.202);f.service.contact(f.p.id,'lower');f.advance(3.102)
  f.p.transfer.denied=true;f.advance(4.01)
  assert(f.p.transfer.loaded)
  assert.deepEqual(f.names().slice(-3),['lowering','miss','settled'])
  f.p.members[0].body.body.controlled=true
  f.advance(4.05)
  assert.equal(f.balance.length,1)
  assert(f.balance[0].every(w=>w.pose.Hips))
})
test('tour file keeps visitor order and enlarges for bodies',()=>{
  const party=Array.from({length:7},()=>({radius:.3}))
  near(file(party).at(-1).back,6.2);near(file(party,true).at(-1).back,5.2)
  party[2].radius=.7
  near(file(party)[2].back,2.4)
})
test('reverse gait, buffer obstruction, visitor departure and safe handover',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(await readFile('public'+url)))
  const {p,service,advance,events}=await start('tour')
  advance(.78)
  assert.equal(p.tour.phase,'back')
  assert(p.tour.dots[0]>=.5&&p.tour.dots[1]<=-.5)
  advance(1.78);near(p.members[0].s,9)
  p.obstacle={s:10.8,r:0,radius:.3}
  advance(4);near(p.members[0].s,9)
  assert.equal(p.tour.phase,'waiting')
  near(p.members.at(-1).s,3.8)
  const ids=p.members.map(w=>w.id)
  service.leave(p.id,ids.at(-1),'left')
  assert.equal(service.forMember(ids.at(-1)),undefined)
  p.obstacle=undefined
  advance(4.78);advance(5.78);near(p.members[0].s,10)
  advance(6.56)
  assert.deepEqual(p.members.map(w=>w.id),ids.slice(0,6))
  assert.equal(p.tour.phase,'done')
  assert(p.tour.toes>=3)
  advance(6.9)
  assert(p.members[0].s>10)
  assert(events.some(e=>e.event==='speech-start'&&e.member===ids[0]))
  service.leave(p.id,ids[0],'relief')
  advance(7)
  assert.equal(p.state,'suspended')
})
test('release ahead of a narrow strip and reach again only after clearance',async()=>{
  const {p,advance,service,names,events}=await start()
  advance(2)
  service.reserve(p.id,[{from:6,to:8,width:1.36}])
  advance(2.5)
  near(p.members[0].s,4.25)
  assert.deepEqual(names().slice(-2),['released','finish'])
  advance(10)
  console.log('rejoin',events.map(e=>[e.event,e.time]))
  assert(events.filter(e=>e.event==='linked')[1]?.time>events.find(e=>e.event==='regrouping').time)
  assert(p.members.every(m=>m.s>8))
  assert.equal(names().filter(e=>e==='linked').length,2)
})
test('one fitted age-four skin with the original palette regions and no images',async()=>{
  const bytes=await readFile('public/assets/things/group-walking-and-formations/child.glb')
  const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
  assert.equal(gltf.images?.length??0,0)
  assert.equal(gltf.meshes.length,1)
  const [mesh]=gltf.meshes
  assert.equal(mesh.primitives.length,1)
  const [{attributes,indices}]=mesh.primitives
  assert(gltf.accessors[indices].count/3<=8172)
  assert('_PART' in attributes&&'COLOR_0' in attributes)
  const {min,max}=gltf.accessors[attributes.POSITION]
  near(min[1],0);near(max[1],1.04)
  const bone=name=>gltf.nodes.find(n=>n.name===name).translation
  near(bone('Hips')[1],.46);near(bone('ArmR')[0]-bone('ArmL')[0],.25)
})
test('a new overhead obstruction at commitment keeps the original ground support',async()=>{
  const {p,advance,names}=await start('family')
  advance(1.2)
  p.system.ctx.physics.blocked=(_x,y,_z,_r,height)=>height>1&&y>.4
  advance(1.268)
  assert.equal(p.transfer.loaded,false)
  assert.equal(names().at(-1),'miss')
  advance(2.536)
  near(p.members[1].r,.3)
  assert(!names().includes('lifted'))
})
test('a withdrawn carry after lift completes onto one clear landing',async()=>{
  const {p,advance,service,names}=await start('family')
  advance(1.3)
  assert.equal(service.occupied('ground',[2,4]).length,1)
  service.stop(p.id,'owner cancelled')
  advance(4)
  assert.equal(p.state,'ended')
  assert.deepEqual(names().slice(-4),['lowering','grounded','finish','ended'])
  assert.equal(service.ctx.people.guidance.size,0)
})
test('an interrupted pickup releases both layers even if one body disappears',async()=>{
  const {p,advance,service}=await start('family')
  advance(.45)
  const [adult,child]=p.members,rig=child.body.body
  child.owner.body=()=>undefined
  p.step(1/60,p.time)
  assert.equal(p.state,'ended')
  assert(!owns(adult.body.body,'ArmL')&&!owns(rig,'Hips'))
  assert.equal(service.ctx.people.guidance.size,0)
})
test('no backing across a step hidden between level endpoints',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(await readFile('public'+url)))
  const {p,advance}=await start('tour')
  advance(.78);advance(1.78)
  p.system.nav.height=(_edge,[,z])=>z< -9.9&&z> -10.2?.13:0
  advance(2.78)
  near(p.members[0].s,9)
  assert.equal(p.tour.phase,'waiting')
})
test('stream and restart restore consented palms and loaded support before motion',async()=>{
  for(const mode of ['couple','family']){
    const {p,service,advance,events}=await start(mode)
    advance(mode==='family'?3:2)
    const before=p.read(),data=service.save(),n=events.length
    assert(service.stream(p.id))
    service.install(data)
    const restored=await service.resume(p.id,true)
    assert(restored)
    const after=restored.read()
    assert.equal(events.length,n)
    assert.equal(after.time,before.time)
    assert(after.generation>before.generation)
    assert.deepEqual(service.people.members(p.id),p.members.map(w=>w.id))
    for(const [i,w] of after.members.entries())for(const k of ['s','r','x','y','z','phase'])near(w[k],before.members[i][k])
    if(mode==='couple'){
      assert.equal(after.contacts[0].phase,'linked')
      near(after.members[0].s,4.25)
    }else{
      assert(after.transfer.loaded&&after.transfer.fit.every(Boolean))
      assert.equal(after.members[1].carriedBy,'p0017')
    }
    restored.step(1/60,after.time)
    assert(restored.members[0].s>after.members[0].s)
    service.dispose()
  }
})
