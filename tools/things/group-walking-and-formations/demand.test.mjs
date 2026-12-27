import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calendarBook} from '../../../src/things/game-clock/calendar.ts'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {WalkGroups} from '../../../src/things/group-walking-and-formations/index.ts'
import {accepts} from '../../../src/things/group-walking-and-formations/save.ts'
import {allocate,consumers,ordinary,inferred,teaching} from '../../../src/things/group-walking-and-formations/demand.ts'
import {students} from '../../../src/things/group-walking-and-formations/patterns.ts'

const start=Date.parse('2026-10-06T13:50Z'),clock=calendarBook()
const departures=students.slice(0,120).map(id=>({id,site:'Waterloo',leg:'2467',metres:18,willing:true,free:true}))
test('dated Toronto dismissal, cancellations, teaching days and live release precedence',()=>{
  for(const [dt,ok] of [[-1000,false],[0,true],[599000,true],[600000,false]]){
    const day=clock.at(start+dt)
    assert.equal(inferred(day)===start,ok)
    assert.equal(teaching(day,{status:()=>({ready:true}),flow:()=>({status:'known',demand:[]})}),undefined)
  }
  assert.equal(inferred(clock.at(Date.parse('2026-10-12T13:55Z'))),undefined)
  assert.equal(inferred(clock.at(Date.parse('2026-10-11T13:55Z'))),undefined)
})
test('three cohorts, page order, partial groups, refusals, bookings and ordinary equality cuts',()=>{
  const result=allocate(departures,true,'oct',42)
  assert.deepEqual(allocate(departures.slice().reverse(),true,'oct',42),result)
  assert.equal(result.count,120);assert.equal(result.small,90)
  assert.deepEqual(result.groups.map(g=>g.length),[4,5,6].flatMap(n=>[2,3,2,2,3,2,2,3,2,2,3,2,2,n,...Array(10-n).fill(1)]))
  assert.deepEqual(result.groups.flat(),students.slice(0,120))
  assert.deepEqual([0,.5999,.6,.84,.94,.97,.99,.999].map(ordinary),[1,1,2,3,4,5,6,6])
  assert.equal(allocate(departures,false,'oct',42,undefined,0).groups.length,120)
  const rows=departures.slice(0,40).map((r,i)=>i<3?{...r,scheduled:'official'}:r)
  const booked=allocate(rows,true,'oct',42)
  assert.equal(booked.groups[0].length,3);assert.equal(booked.small,30)
  assert.deepEqual(allocate(departures.slice(0,4),true,'oct',42).groups.map(g=>g.length),[2,2])
  const [a,b,c]=rows.slice(3)
  const limited=allocate([a,a,{...b,willing:false},{...c,free:false}],true,'oct',42)
  assert.equal(limited.groups.length,2);assert.equal(limited.rejected.length,2);assert(limited.shortfall)
  assert.equal(allocate([a,{...b,site:'Kitchener'}],true,'oct',42).groups.length,2)
})
function fixture(){
  const people=createResidents(0)
  const ctx={people:{guidance:new Map(),selected:[],encounters:{active:new Map()},flee:new Map()},
    physics:{blocked:()=>false,move:(x,z,y,dx,dz)=>[x+dx,z+dz]},player:{x:-10,y:0,z:0}}
  const route={sections:[{id:'path',a:[0,0],b:[18,0],width:4,support:'ground'}]}
  const nav={quote:async()=>route,project:()=>({}),clearSection:()=>true,height:()=>0}
  const service=new WalkGroups(ctx,nav,people,{})
  const members=[-.4,.4].map((r,i)=>{
    const id=people.role('attendee',i),body={}
    people.bind(id,'fixture',body)
    service.register(id,{free:()=>true,pace:()=>1.25,body:()=>body,release:()=>{}})
    return {id,city:i,profile:{pace:1.25,mode:'walk'},available:true,walk:true,talk:false,s:3,r}
  })
  const manifest={start:{x:0,z:0,support:'ground'},goal:{x:18,z:0,support:'ground'},members,topic:'friends',departure:0,evidence:'outing'}
  return {people,service,manifest,nav,route,ctx}
}
for(const owner of consumers)test(owner+' request, read, hold, resume, withdrawal, event removal',async()=>{
  const {people,service,manifest}=fixture(),events=[]
  const off=service.on('*',e=>events.push(e))
  const {id,ready}=service.request(owner,1,manifest)
  assert(await ready)
  const member=manifest.members[1].id
  assert.equal(service.read(id).members.length,2)
  for(const held of [true,false])assert(service.amend(id,service.read(id).revision,{member,held}))
  assert(service.leave(id,member,'curfew'))
  assert.deepEqual(people.members(id),[])
  assert.equal(events.at(-1).event,'ended')
  off();assert.equal(service.stats().listeners,0)
})
test('stream removal preserves cursor and receipts, changed facts veto stale restart',async()=>{
  const {people,service,manifest}=fixture()
  const {id,ready}=service.request('trip',1,manifest)
  assert(await ready)
  for(let i=0;i<120;i++)service.update(1/60,i/60)
  const row=service.read(id),before=service.save()
  assert(accepts(before))
  assert.equal(accepts({...before,parties:[...before.parties,...before.parties]}),false)
  assert.equal(accepts({...before,serial:-1}),false)
  const bad=structuredClone(before);bad.parties[0].cursors[0].x=NaN
  assert(!accepts(bad))
  assert(service.stream(id))
  service.install(before)
  assert(await service.resume(id))
  assert.deepEqual(service.read(id).members,row.members)
  assert.deepEqual(service.save().parties[0].draws,before.parties[0].draws)
  service.leave(id,manifest.members[0].id,'withdrawn')
  assert(accepts(service.save()))
  assert.equal(service.request('trip',1,manifest).id,id)
  assert.deepEqual(people.members(id),[])
  service.install(before)
  assert.equal(await service.resume(id),undefined)
})
test('late quote after disposal cannot publish guidance, facts or callbacks',async()=>{
  const {people,service,manifest,nav,route,ctx}=fixture()
  const {promise,resolve}=Promise.withResolvers()
  nav.quote=()=>promise
  const {ready,id}=service.request('trip',1,manifest)
  await Promise.resolve()
  service.dispose();service.dispose();resolve(route)
  assert.equal(await ready,false)
  assert.deepEqual(people.members(id),[]);assert.equal(ctx.people.guidance.size,0)
  assert.deepEqual(service.stats(),{groups:0,owners:0,listeners:0})
})
test('offscreen withdrawal clears both facts and blocks replay even after installation',async()=>{
  const {people,service,manifest}=fixture()
  const {id,ready}=service.request('outing',1,manifest)
  assert(await ready)
  service.update(1,1)
  assert(service.stream(id))
  assert(service.leave(id,manifest.members[1].id,'declined'))
  assert.deepEqual(people.members(id),[])
  const data=service.save()
  assert(accepts(data))
  service.install(data)
  assert.equal(service.completed.get(id),'declined')
  assert.equal(await service.resume(id),undefined)
  assert(!await service.request('outing',1,manifest).ready)
})
test('a fresh negative decision beats a saved willingness to walk',async()=>{
  const {people,service,manifest}=fixture()
  const {id,ready}=service.request('outing',1,manifest)
  assert(await ready)
  assert(service.stream(id))
  service.owners.get(manifest.members[0].id).consent=()=>({walk:false})
  assert.equal(await service.resume(id),undefined)
  assert.deepEqual(people.members(id),[])
  assert.equal(service.dormant.size,0)
})
test('ordinary co-departure routes a confirmed team in either city and leaves solo owners alone',async()=>{
  for(const site of ['Kitchener','Waterloo']){
    const {people,service,manifest}=fixture()
    const rows=manifest.members.map(member=>({member,id:member.id,leg:'approach',site,metres:18,start:manifest.start,
      goal:manifest.goal,topic:'friends',evidence:'confirmed outing',willing:true,free:true,scheduled:'team'}))
    const plan=service.depart('volunteers-and-community-groups',1,start,rows)
    assert.equal(plan.receipts.length,1)
    const [r]=plan.receipts
    assert(await r.ready)
    assert.deepEqual(people.members(r.id),rows.map(t=>t.id))
    service.stop(r.id,'work stop')
    rows[0].willing=false
    assert.equal(service.depart('volunteers-and-community-groups',2,start,rows).receipts.length,0)
    service.dispose()
  }
})
test('ordinary size decisions survive checkpoints including single travellers',()=>{
  const {service,manifest}=fixture()
  const rows=manifest.members.map(member=>({member,id:member.id,leg:'approach',site:'Kitchener',metres:18,
    start:manifest.start,goal:manifest.goal,topic:'friends',evidence:'separate errands',willing:false,free:true}))
  const plan=service.depart('errands',1,start,rows)
  assert.equal(plan.ordinal,2)
  assert.equal(plan.receipts.length,0)
  const data=service.save()
  assert(accepts(data))
  assert(!accepts({...data,sizeOrdinals:[['errands',-1]]}))
  service.install(data)
  assert.deepEqual([...service.sizeOrdinals],[[JSON.stringify(['errands',1,start]),2]])
})
