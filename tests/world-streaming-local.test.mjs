import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Group,Matrix4} from 'three'
import {bounds,Grid} from '../src/geo.ts'
import {Bounds} from '../src/physics.ts'
import {accessMark,paint} from '../src/streets-paint.ts'
import {WorldStreaming} from '../src/things/world-streaming/index.ts'
import {LocalScene} from '../src/things/world-streaming/local.ts'

function scene(t,pages){
  const files=new Map()
  for(const [key,records] of Object.entries(pages)){
    const data=JSON.stringify(records),digest=createHash('sha256').update(data).digest('hex')
    files.set(digest,data)
    files.set(key,JSON.stringify({key,schema:1,version:'v',covered:true,bounds:[0,0,256,256],
      ground:{bytes:4},records:{digest,url:digest+'.json',bytes:Buffer.byteLength(data)}}))
  }
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return new Response(files.get(key)??JSON.stringify({key,schema:1,version:'v',covered:false}))
  })
  const world=new WorldStreaming('v'),local=new LocalScene({})
  local.register(world)
  t.after(()=>world.stop())
  const plan={layouts:[],blocks:new Grid(),data:{trees:[]},nearEntrance:()=>false,terrain:{at:()=>0}}
  const physics={plan,outdoor:new Bounds(),walls:new Bounds(),headers:new Bounds()}
  const site={physics,plan,cars:[],tracks:[],group:new Group(),points:new Grid()}
  const crowd={walks:{grid:new Grid(57),paths:[]},dogs:{routes:new Map()}}
  const traffic={routes:new Grid(12),lanes:[{index:0,line:{p:[[100,100],[101,101],[102,102],[103,103]]}}],transfer(){}}
  const motors={map:new Grid(52)},freed=[]
  const woods={attach:(_tree,_offset,row)=>()=>freed.push(row)}
  const bind=()=>local.bind(crowd,woods,site,motors,traffic)
  const move=x=>world.prepare({x,z:100},'move')
  return {world,local,site,outdoor:physics.outdoor,crowd,traffic,motors,freed,bind,move}
}

const car={id:'parked:1',row:1,value:{x:100,z:100,y:0,a:0,body:0,coat:1,key:'stall',matrix:new Matrix4().toArray()}}
const tree=(row,x)=>({id:'trees:'+row,row,offset:0,value:[x,100,8,0]})
const walk=(tag,row)=>({id:'walk:'+tag,row,value:{identity:{k:'h',slot:tag},dog:{},path:{tag,time:0,path:[[100,100],[102,102]]}}})
const road=i=>({id:'roadSegment:'+i,row:i,value:{lane:0,i}})

test('overlapping pages retain one owner, stable route order and the same snapshots through rollback',async t=>{
  const shared=[tree(1,100),car,walk(1,8),road(2)]
  const {world,local,site,outdoor,crowd,traffic,freed,bind,move}=scene(t,{
    '-2_0':[...shared,walk(2,2),walk(3,5),walk(4,5),road(0)],
    '-1_0':[...shared,walk(5,3),road(1)],
    '3_0':[tree(2,600)]
  })
  const start=move(100)
  await start.staged
  const ids=['trees:1','parked:1','roadSegment:2','roadSegment:0']
  assert.deepEqual(start.sample('-2_0','props'),ids)
  const before=await start.commit()
  bind()
  assert.deepEqual(world.sample('-2_0','props','props'),ids)
  assert.equal(site.cars.length,1)
  assert.equal(site.plan.data.trees.length,1)
  assert.deepEqual(traffic.routes.at(100,100).map(r=>r.i),[0,1,2])
  for(const list of [crowd.walks.paths,...crowd.walks.grid.cells.values()])
    assert.deepEqual(list.map(p=>p.tag),[2,5,3,4,1])
  const parked=site.cars[0]
  const original=Array.from(outdoor.grid.cells,([k,v])=>[k,v.slice()])
  const bad=move(375)
  await bad.staged
  assert.throws(()=>local.query(['3_0'],{x:600,z:100},()=>{
    assert.ok(outdoor.blocked(600,0,100,.3,1.8))
    throw Error('abort search')
  }),/abort search/)
  assert.deepEqual([...outdoor.grid.cells],original)
  local.fault='people'
  await assert.rejects(bad.commit(),/Injected people fault/)
  assert.equal(world.current(),before)
  assert.deepEqual([...outdoor.grid.cells],original)
  assert.deepEqual(freed,[2])
  local.fault=undefined
  await move(375).commit()
  assert.equal(site.cars[0],parked)
  assert.deepEqual(freed,[2])
  assert.deepEqual(crowd.walks.paths.map(p=>p.tag),[5,1])
  assert.deepEqual(traffic.routes.at(100,100).map(r=>r.i),[1,2])
  local.revise(1,1,28,true)
  await move(640).commit()
  assert.deepEqual(freed,[2,1])
  assert.equal(outdoor.grid.at(100,100),undefined)
  assert.equal(site.cars.length,0)
  assert.equal(crowd.walks.grid.cells.size,0)
  assert.equal(crowd.dogs.routes.size,0)
  assert.equal(traffic.routes.cells.size,0)
  assert.deepEqual((await move(100).commit()).ids,before.ids)
  assert.deepEqual(crowd.walks.paths.map(p=>p.tag),[2,5,3,4,1])
  const revised=crowd.walks.paths.at(-1)
  assert.equal(revised.time,28)
  assert.equal(revised.absent,true)
  world.stop()
  assert.deepEqual(freed,[2,1,2,1])
  assert.equal(outdoor.grid.cells.size,0)
})

test('a moved car keeps its new walls and is never restored at the old parking space',async t=>{
  const {move,bind,site,outdoor,motors}=scene(t,{'-2_0':[car],'3_0':[]})
  await move(100).commit()
  bind()
  const moved=site.cars[0]
  outdoor.grid.cells.clear()
  motors.map.cells.clear()
  moved.x=220
  moved.parking.walls=outdoor.box(220,100,2,4,0,0,1.5)
  const original=Array.from(outdoor.grid.cells,([k,v])=>[k,v.slice()])
  motors.map.add(moved,220,100)
  await move(375).commit()
  await move(100).commit()
  assert.equal(site.cars.length,0)
  assert.equal(motors.map.at(220,100)[0],moved)
  assert.equal(outdoor.grid.at(100,100),undefined)
  assert.deepEqual([...outdoor.grid.cells],original)
})

test('a delayed light keeps the active scene intact and both kinds of marking draw in survey order',async t=>{
  const line=[[379,101],[381,99],.106,0xfabcde],access=[378,103,.23]
  const {move,bind,site,local,world}=scene(t,{'-2_0':[],'3_0':[
    {id:'marking:8',row:8,value:{x:380,z:100,line}},
    {id:'streets:7',row:7,value:{}},
    {id:'assembly:test',value:{room:42}},
    {id:'lights:42',value:{id:42,file:'42_0.webp'}},
    {id:'marking:1',row:1,value:{x:378,z:103,access}}
  ]})
  const draws=new Map(),started=Promise.withResolvers(),ready=Promise.withResolvers()
  let released=0
  site.plan.layouts.push({b:{id:42},doors:[{x:375,z:100}]})
  site.plan.terrain.at=(x,z)=>x*.02-z*.03
  site.addOwned=(x,z,draw)=>{draws.set(draw,[x,z]);return ()=>draws.delete(draw)}
  site.gfx={lights:{reserve(file){
    started.resolve(file)
    return {ready:ready.promise,release(){released++}}
  }}}
  const previous=await move(100).commit()
  bind()
  const ticket=move(375)
  assert.equal(await started.promise,'42_0')
  assert.equal(world.current(),previous)
  assert.equal(draws.size,0)
  assert.equal(local.assembly.test,undefined)
  ready.resolve()
  await ticket.staged
  assert.deepEqual(ticket.sample('3_0','props'),['marking:8','marking:1'])
  await ticket.commit()
  assert.deepEqual(local.assembly.test,{room:42})
  assert.deepEqual([...draws.values()],[[380,100],[378,103]])
  const commands=draw=>{
    const operations=[]
    draw({quad:(...args)=>operations.push(['quad',...args]),tri:(...args)=>operations.push(['tri',...args])})
    return operations
  }
  const [stripe,accessibility]=draws.keys()
  assert.deepEqual(commands(stripe),commands(m=>paint(m,site.plan.terrain,...line)))
  assert.deepEqual(commands(accessibility),commands(m=>accessMark(m,site.plan.terrain,...access)))
  await move(100).commit()
  assert.equal(draws.size,0)
  assert.equal(released,1)
  assert.equal(local.assembly.test,undefined)
})

test('streamed obstacles preserve segment ownership, signed cell order and original memberships',async t=>{
  const vehicles=[[-20,-30],[100,100],[.09,-.11],[9.99,9.99]].map(([x,z],body)=>({
    id:'parked:'+body,row:body,value:{...car.value,x,z,a:.41*body,body,key:'stall/'+body}
  }))
  const {move,bind,site,outdoor,freed}=scene(t,{'-2_0':[...vehicles,tree(7,100)],'3_0':[]})
  const fixed=outdoor.line([98,98],[102,102],.03,-1,2)
  await move(100).commit()
  bind()
  const expected=new Grid(10)
  const add=w=>expected.addBox(w,bounds([w.a,w.b]),w.r+.65)
  add(fixed)
  assert.equal(site.cars.length,4)
  for(const {parking:{walls}} of site.cars){
    assert.deepEqual(walls.map(w=>w.segment),[0,1,2,3,4])
    for(let i=0;i<4;i++){
      assert.equal(walls[i].b,walls[(i+1)%4].a)
      assert.equal(walls[i].partition,walls[0].partition)
      assert.equal(walls[i].ledge,walls[0].ledge)
    }
    assert.ok(walls[0].ledge)
    assert.ok(walls[0].partition)
    assert.ok(!('ledge' in walls[4])&&!('partition' in walls[4]))
    walls.forEach(add)
  }
  const trunk=outdoor.grid.at(100,100).find(w=>'slender' in w)
  assert.equal(trunk.segment,0)
  add(trunk)
  assert.deepEqual([...outdoor.grid.cells.keys()],[...expected.cells.keys()])
  for(const [key,walls] of expected.cells){
    const actual=outdoor.grid.cells.get(key)
    assert.equal(actual.length,walls.length)
    walls.forEach((w,i)=>assert.equal(actual[i],w))
  }
  // A listener can edit a wall or its array after insertion.
  trunk.r=0
  trunk.a[0]=trunk.b[0]=500
  for(const {parking:{walls}} of site.cars){
    walls[0].a[0]=500
    walls.length=0
  }
  await move(375).commit()
  const original=new Grid(10)
  original.addBox(fixed,bounds([fixed.a,fixed.b]),fixed.r+.65)
  assert.deepEqual([...outdoor.grid.cells],[...original.cells])
  assert.deepEqual(freed,[7])
  assert.equal(outdoor.circle(100,100,.12,-1,2).segment,1)
})

test('streamed cars sort stably after a driver returns a car out of order',async t=>{
  const vehicle=(key,row)=>({id:'parked:'+key,row,value:{...car.value,key}})
  const {move,bind,motors}=scene(t,{
    '-1_0':[vehicle('a',9),vehicle('b',2),vehicle('c',9),vehicle('d',4)],
    '3_0':[vehicle('e',4),vehicle('f',1)]
  })
  const resident={parking:{key:'existing'}}
  motors.map.add(resident,100,100)
  await move(100).commit()
  bind()
  const list=motors.map.at(100,100),keys=()=>list.map(c=>c.parking.key)
  assert.deepEqual(keys(),['b','d','a','c','existing'])
  const returned=list.shift()
  motors.map.add(returned,100,100)
  await move(375).commit()
  assert.deepEqual(keys(),['f','b','d','e','a','c','existing'])
  await move(640).commit()
  assert.deepEqual(keys(),['f','e','existing'])
})
