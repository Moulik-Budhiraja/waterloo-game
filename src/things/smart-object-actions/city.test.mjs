import test from 'node:test'
import assert from 'node:assert/strict'
import {define,fit} from '../furniture-asset-contract/index.ts'
import {chair,room,pose} from '../../../tools/things/furniture-asset-contract/fixture.mjs'
import {createActions,fittedSeat,keyOf} from './index.ts'
import {starters,owner,circuit,kitchenOpen,motion} from './work.ts'
import {station} from './city.ts'

test('fitted seat uses world sockets once and rejects profile, handler or route loss',()=>{
  const {asset,data}=chair(),d=define(asset,data).definition,r=room()
  const result=fit(d,pose(1,0,2),r)
  const match={id:'chair-a',level:0,point:'sit',handler:'sit',profile:'adult',part:'seat',revision:1,verbs:[owner+'/sit']}
  const p=fittedSeat(d,result,match)
  assert.equal(p.slots[0].frame.x,1)
  assert.equal(p.slots[0].exits.length,1)
  for(const change of [{profile:'invalid'},{handler:'other'},{part:'frame'}])
    assert(!fittedSeat(d,result,{...match,...change}))
  r.route=()=>false
  assert(!fittedSeat(d,fit(d,pose(),r),match))
})
test('half-open kitchen windows and full mower circuit',()=>{
  for(const [a,b] of [[480,510],[765,795],[1110,1170]])assert.deepEqual([a-1,a,b-1,b].map(kitchenOpen),[false,true,true,false])
  const deck=t=>motion('mow',t,17104,219955608).deck
  assert.deepEqual(deck(0),deck(17104))
  assert.equal(Math.ceil(circuit*1000),17104)
  assert(Math.abs(deck(1000).x-deck(0).x-.81)<1e-6)
})
test('waiting caps the stay and uses only complete toe cycles',()=>{
  const s=createActions(()=>true),origin={x:0,y:0,z:0,yaw:0}
  const p=station('boarding',0,origin,'wait'),k=keyOf('test',p)
  s.define(owner,starters().actions);s.place('test',[p]);s.bind(k,1,{ready:()=>true,clear:()=>true})
  const q={actor:'a',level:0,origin,radius:1,access:true,trip:'trip',platform:'boarding',route:()=>0}
  assert.deepEqual([0,1,120000,120001].map(stay=>s.offers({...q,stay})[0]?.stay),[undefined,1,120000,120000])
  assert.equal(motion('wait',15100,15199).toe,0)
  assert.equal(motion('wait',15100,15200).toe,.1)
  s.stop()
})

test('live room, diner, legacy chore and player share exclusion across unload',async()=>{
  const {Activity}=await import('../../actions.ts')
  const {city,cityOwner,kitchen,admissions,descriptions}=await import('./city.ts')
  const {Grid}=await import('../../geo.ts')
  const s=createActions(()=>true)
  s.define(owner,starters().actions)
  const site=new Activity(),q=site.seat(1,0,1,0),p=station('bench',0,{x:1,y:0,z:1,yaw:0},'sit')
  const k=keyOf('court',p)
  s.place('court',[p]);s.bind(k,1,{ready:()=>true,clear:()=>true})
  const seats=new Grid(36),guidance=new Map()
  seats.add({action:'dining',id:8,x:1,z:1},1,1,84)
  const room={l:{b:{id:33}},level:2,patrons:[],activity:new Activity(),toRoom:p=>p,barriers:{blocked:()=>false}}
  const chair=room.activity.seat(9,3,9,0)
  const rooms={live:new Map([[33,room]])}
  const ctx={city:{life:{}},player:{elapsed:0},physics:{streetActivity:site,blocked:()=>false},rooms,
    people:{seats,guidance,encounters:{active:new Map()},flee:new Map(),selected:[]}}
  const points=new Map([[q,{key:k,id:'0'}]])
  const link=city(ctx,s,points,{resolve:()=> 'a'})
  const key=keyOf(cityOwner,descriptions(room.activity,room).get(chair))
  assert.equal(points.get(chair).key,key)
  assert(!s.free(k,['0']))
  guidance.set(8,{});link.sync()
  assert(s.free(k,['0']))
  const admit=admissions.get(ctx.city),sink=keyOf(cityOwner,kitchen())
  const release=s.occupy(sink,['0'],'other','test')
  assert(!admit('RSH',true))
  release();assert(admit('RSH',true));assert(!s.free(sink,['0']))
  admit('RSH',false);assert(s.free(sink,['0']))
  const stand=s.occupy(key,['0'],'player','test')
  rooms.live.clear();link.sync();assert(!s.inspect(key))
  rooms.live.set(33,room);link.sync()
  const next=s.occupy(key,['0'],'player','new')
  stand();assert(!s.free(key,['0']));next()
  link.dispose();assert(!admissions.has(ctx.city));s.stop()
})
