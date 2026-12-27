import {test} from 'node:test'
import assert from 'node:assert/strict'
import {layout,Track,bypass,sweep} from '../src/things/group-walking-and-formations/formation.ts'
import {WalkGroups} from '../src/things/group-walking-and-formations/index.ts'
import {createResidents} from '../src/things/resident-model/index.ts'

test('width is raw and larger walkers retain their margins',()=>{
  for(const [w,n] of [[.599,0],[.6,0],[.601,1],[1.599,1],[1.6,2],[2.399,2],[2.4,3]])
    assert.equal(layout([.3,.3,.3],w).filter(m=>!m.row).length,n)
  assert.deepEqual(layout([.4,.3],1.699).map(s=>s.row),[0,1])
  assert.deepEqual(layout([.4,.3],1.7).map(s=>s.row),[0,0])
  assert.equal(layout([.4,.3],.8).length,0)
  assert.equal(layout([.3,.3,.3],2.4)[1].back,.15)
  assert.equal(layout([.3,.3,.3],3.2)[1].back,0)
  assert.equal(layout(Array(6).fill(.3),1.36).at(-1).back,5)
})
test('turning file uses each local normal and checks crossing sweeps',()=>{
  const route=new Track({sections:[{a:[0,0],b:[2,0],width:4},{a:[2,0],b:[2,0],width:4},{a:[2,0],b:[2,4],width:4}]})
  assert.deepEqual(route.point(1,.5),{x:1,z:.5})
  assert.deepEqual(route.point(3,.5),{x:1.5,z:1})
  assert(route.width(1,4,[])<1.6)
  assert.equal(sweep({x:-1,z:0},{x:1,z:0},{x:0,z:1},{x:0,z:-1}),0)
  const slots=layout([.3,.3],3)
  assert.deepEqual(bypass(3,{r:-.8,radius:.3},[.3,.3],slots).map(l=>l.rank),[0,1])
  assert.deepEqual(bypass(1.6,{r:0,radius:.3},[.3,.3],slots),[])
})
async function setup(positions,width=4,network,origin=0){
  const people=createResidents(0)
  const ctx={people:{guidance:new Map(),selected:[],encounters:{active:new Map()},flee:new Map()},
    physics:{blocked:()=>false,move:(x,z,y,dx,dz)=>[x+dx,z+dz]},player:{x:-10,y:0,z:0}}
  const nav=network??{quote:async()=>({sections:[{id:'path',a:[0,0],b:[18,0],width,support:'ground'}]}),
    project:()=>({}),clearSection:()=>true,height:()=>0}
  const service=new WalkGroups(ctx,nav,people,{})
  const members=positions.map(([s,r],i)=>{
    const id=people.role('groupQA',i),body={}
    people.bind(id,'fixture',body)
    service.register(id,{free:()=>true,pace:()=>1.25,body:()=>body,release:()=>{}})
    return {id,city:i,profile:{pace:1.25,mode:'walk'},available:true,walk:true,talk:false,s,r}
  })
  const manifest={origin,start:{x:origin,z:0,support:'ground'},goal:{x:18,z:0,support:'ground'},members,topic:'friends',departure:0,evidence:'outing'}
  const events=[]
  service.on('*',e=>events.push(e))
  const receipt=service.request('fixture',1,manifest)
  assert.equal(await receipt.ready,true,service.read(receipt.id).reason)
  const p=service.active.get(receipt.id)
  const advance=time=>{while(p.time<time-1e-8&&p.state!=='ended')p.step(Math.min(1/60,time-p.time),p.time)}
  return {service,people,receipt,p,advance,events,manifest}
}
test('single ownership, serial, revision and release',async()=>{
  const {service,people,receipt,p,manifest}=await setup([[3,-.8],[3,0],[3,.8]])
  assert.equal(receipt,service.request('fixture',1,manifest))
  assert.throws(()=>service.request('fixture',1,{...manifest,departure:1}))
  assert.throws(()=>service.request('fixture',2,manifest))
  assert.equal(people.members(p.id).length,3)
  assert(!service.amend(p.id,0,{member:p.leader,held:true}))
  const old=p.leader
  const serial=people.serial('group-walking-and-formations')
  assert(service.leave(p.id,old,'parted'))
  assert.equal(people.serial('group-walking-and-formations'),serial+1)
  assert.equal(service.forMember(old),undefined)
  assert.equal(people.members(p.id).length,2)
  service.stop(p.id,'cancelled')
  assert.equal(people.members(p.id).length,0)
  assert.equal(service.ctx.people.guidance.size,0)
})
test('six in file, lag hysteresis, independent phases',async()=>{
  const {p,advance,events}=await setup(Array.from({length:6},(_,i)=>[6-i,0]),1.36)
  p.members[5].held=true
  advance(2.4)
  assert(Math.abs(p.members[0].s-7.5)<1e-8)
  p.members[5].held=false
  advance(4)
  assert(Math.abs(events.find(e=>e.event==='waiting').time-1.2)<1e-8)
  assert(Math.abs(events.find(e=>e.event==='together').time-3.32)<1/60)
  assert(p.maxSpeed<=1.250001)
  assert.equal(new Set(p.members.map(w=>w.g.phase)).size,6)
})
test('split, queue, blocked strip, and return to original sides',async()=>{
  for(const kind of ['split','queue','blocked']){
    const {p,advance}=await setup([[3,-.4],[3,.4]])
    if(kind==='split')p.obstacle={s:9,r:0,radius:.3}
    else p.strips=[{from:9,to:11,width:kind==='queue'?1.36:.6}]
    advance(5)
    if(kind==='blocked'){
      assert.equal(p.state,'suspended')
      p.strips=[]
    }else if(kind==='split'){
      assert(p.members[0].r<=-.6&&p.members[1].r>=.6)
    }else{
      assert(p.members.every(w=>Math.abs(w.r)<1e-6))
      assert(Math.abs(p.members[0].s-p.members[1].s-1)<.001)
    }
    advance(kind==='blocked'?14:10)
    assert(p.maxSpeed<=1.250001&&p.maxSide<=.600001&&p.minGap>=0)
    assert(p.members.every(w=>w.s>12))
    assert(Math.abs(p.members[0].s-p.members[1].s)<.001)
    assert(Math.abs(p.members[0].r+.4)<.001&&Math.abs(p.members[1].r-.4)<.001)
  }
})

test('ambient return keeps the original direction after a long outing',async()=>{
  const {closest,retime}=await import('../src/things/group-walking-and-formations/stroll.ts')
  const {sample}=await import('../src/paths.ts')
  const route={points:3,path:[[0,0],[3,0],[3,5]],times:[0,3,8],span:8,speed:1.25,time:12}
  const at=closest(route,{x:3.4,z:2})
  retime(route,at,0,86401)
  sample(route,86401)
  assert(Math.hypot(route.x-3,route.z-2)<1e-8)
  assert(Math.cos(route.a)>.99)
})

test('Navigation holds one grant across section changes and defers occupied cancellation',async()=>{
  const {Navigation}=await import('../src/things/navigation/index.ts')
  for(const cancel of [.5,3,Infinity]){
    const nav=new Navigation({register:()=>()=>{},on:()=>()=>{}},{})
    const calls=[]
    const gate='cross:test'
    nav.registerGate('signals',gate,(_,t)=>({walk:t>=1&&t<2||t>=10,conflict:false,exit:true}))
    nav.on('*',e=>calls.push(e))
    const parts=[[-3,0],[0,2],[2,5],[5,9]].map(([a,b],i)=>({id:String(i),a:[a,0],b:[b,0],width:2,
      support:'ground',gate:i===1||i===2?gate:undefined,metres:b-a,kind:'footway'}))
    nav.quote=async request=>({sections:request.start.x===0&&request.trip&&request.start.z===0?
      parts.slice(1):parts})
    nav.height=()=>0;nav.project=()=>({});nav.clearSection=()=>true
    const {service,p,advance}=await setup([[-1,0],[-2,0]],2,nav,-3)
    advance(Math.min(cancel,3))
    if(cancel!==Infinity)service.stop(p.id,'cancel')
    if(cancel===3)assert.equal(nav.available(gate),false)
    advance(18)
    const count=cancel===.5?0:cancel===3?1:2
    assert.equal(calls.filter(e=>e.event==='entered').length,count)
    assert.equal(calls.filter(e=>e.event==='cleared').length,count)
    assert(nav.available(gate))
    assert.equal(nav.stats().handles,0)
    nav.stop()
  }
})

test('mapped footways and CTR15897 with the real floor, physics, signals and navigation occupancy',async t=>{
  const {phys,data}=await import('./world.mjs')
  const {partition}=await import('../tools/things/navigation/pack.mjs')
  const {Navigation}=await import('../src/things/navigation/index.ts')
  const {search}=await import('../src/things/navigation/search.ts')
  const {Controller}=await import('../src/things/junction-control-and-signal-timing/index.ts')
  const {compile}=await import('../src/things/junction-control-and-signal-timing/plan.ts')
  const {gates}=await import('../src/things/junction-control-and-signal-timing/adapters.ts')
  const {controls}=await import('../src/things/junction-control-and-signal-timing/qa.ts')
  const pages=partition(data.streets,data.streetPlan.signals)
  const key=(x,z)=>Math.floor(x/256)+'_'+Math.floor(z/256)
  const ground=([x,z])=>({x,z,support:'ground'})
  const before=globalThis.Worker
  // Only the message transport is local. Send every quote to the game search.
  globalThis.Worker=class{
    postMessage({edges,request,gates,windows}){
      const route=search(edges,request,gates,windows)
      queueMicrotask(()=>this.onmessage({data:{route,bends:[],peak:0,evictions:0}}))
    }
    terminate(){}
  }
  t.after(()=>{if(before)globalThis.Worker=before;else delete globalThis.Worker})
  const near=(n,target,tolerance=.001)=>assert(Math.abs(n-target)<=tolerance,n+' expected '+target)
  for(const name of ['trio','file','held','split','narrow','stop','grant','early','late','live'])await t.test(name,async()=>{
    const street=['grant','early','late','live'].includes(name),file=['file','held'].includes(name)
    const [a,b,length]=street?[[465.57,-247.05],[478.41,-220.64]]:file?
      [[346.64,-461.1],[361.19,-468.7],16]:[[43.16,38.32],[21.34,9.6],18]
    const start=ground(a),scale=length?length/Math.hypot(b[0]-a[0],b[1]-a[1]):1
    const goal=ground([a[0]+scale*(b[0]-a[0]),a[1]+scale*(b[1]-a[1])])
    const tile=key(...a)
    const world={key,current:()=>({keys:[tile]}),on:()=>()=>{},register(layer){
      layer.stage({key:tile,navigation:pages.get(tile)},new AbortController().signal).publish()
      return ()=>{}
    }}
    const nav=new Navigation(world,phys),people=createResidents(0)
    const ctx={physics:phys,player:{...start,y:phys.plan.floor(...a)},
      people:{guidance:new Map(),selected:[],encounters:{active:new Map()},flee:new Map()}}
    const service=new WalkGroups(ctx,nav,people,{})
    const events=[]
    service.on('*',e=>events.push(e))
    const positions=street?[[-1,0],[-2,0]]:file?Array.from({length:6},(_,i)=>[6-i,0]):
      name==='trio'?[[3,-.8],[3,0],[3,.8]]:[[3,-.4],[3,.4]]
    const members=positions.map(([s,r],i)=>{
      const body={},id=people.role('groupQA','ABCDEF'[i])
      people.bind(id,'fixture',body)
      service.register(id,{body:()=>body,pace:()=>1.25,free:()=>true,release:()=>{}})
      return {id,city:i,profile:{mode:'walk',pace:1.25},available:true,walk:true,talk:false,s,r}
    })
    const gate='cross:1356'
    let junction
    if(name==='live'){
      const controller=new Controller(compile(data),Date.parse('2026-10-06T13:55:00Z'),0)
      const adapter={reset(){}}
      gates(nav,controller,adapter,()=>{})
      junction=controls(ctx,controller,nav,adapter)
      junction.reset(1);junction.request(gate,'A');junction.request(gate,'B')
    }else if(street)nav.registerGate('fixture',gate,(_,time)=>({walk:time>=1-1e-9&&time<2||time>=24-1e-9,exit:true,conflict:false}))
    const receipt=service.request('mapped',1,{members,topic:'class',departure:0,evidence:'confirmed',
      start,goal,origin:street?-Math.hypot(2.84,2.63):0})
    assert(await receipt.ready,service.read(receipt.id).reason)
    const p=service.active.get(receipt.id)
    p.pinned=true;p.draw=()=>.999
    if(name==='split')p.obstacle={s:9,r:0,radius:.3}
    if(name==='narrow'||name==='stop')service.reserve(p.id,[{from:9,to:11,width:name==='stop'?.6:1.36}])
    if(name==='held')p.members[5].held=true
    const advance=to=>{
      while(p.time<to-1e-9&&p.state!=='ended'){
        junction?.advanceTo(Math.round(p.time*1000))
        p.step(Math.min(to-p.time,1/60),p.time)
      }
    }
    if(street){
      for(const w of p.members)w.held=true
      if(name==='early'){advance(.5);p.end('cancel')}
      advance(1)
      for(const w of p.members)w.held=false
      if(name==='late'){advance(3);p.end('cancel')}
      if(name==='live'){advance(10);near(p.members[0].s,10.25);near(p.members[1].s,-1)}
      advance(name==='live'?22:43)
      const n=name==='early'?0:name==='grant'?2:1
      const entries=events.filter(e=>e.event==='entered'),exits=events.filter(e=>e.event==='cleared')
      assert.equal(entries.length,n);assert.equal(exits.length,n)
      if(n){near(entries[0].time,1.8,.016668);near(exits[0].time,19.73969,.016668)}
      if(n===2){near(exits[1].time,42.73969,.016668);near(p.members[1].s,22.524613)}
      if(name==='live'||n===2)near(p.members[0].s,23.524613)
      assert(nav.available(gate))
    }else if(file||name==='trio'){
      if(name==='held'){advance(2.4);near(p.members[0].s,7.5);p.members[5].held=false}
      advance(4)
      if(name==='held')near(events.find(e=>e.event==='together').time,3.32,1/60)
      else p.members.forEach((m,i)=>{near(m.s,positions[i][0]+5);near(m.r,positions[i][1])})
    }else{
      advance(5)
      if(name==='stop'){advance(8);near(p.members[0].s,3);service.reserve(p.id,[])}
      if(name==='narrow'){near(p.members[0].r,0);near(p.members[0].s-p.members[1].s,1)}
      if(name==='split')assert(p.members[0].r<=-.6&&p.members[1].r>=.6)
      advance(name==='stop'?16:10)
      assert(p.members.every(w=>w.s>12));near(p.members[0].r,-.4);near(p.members[1].r,.4)
    }
    assert(p.maxSpeed<=1.250001&&p.maxSide<=.600001&&p.minGap>=-1e-9)
    console.log(name,p.members.map(w=>[w.s,w.r]),p.minGap,p.maxSpeed,p.maxSide,events.map(e=>[e.event,e.time]))
    service.dispose();nav.stop();junction?.stop()
  })
})
