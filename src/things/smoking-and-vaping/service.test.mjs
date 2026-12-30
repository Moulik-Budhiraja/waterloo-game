import test from 'node:test'
import assert from 'node:assert/strict'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {Grips} from '../held-props-and-grips/index.ts'
import {connect,emptyLedger} from './service.ts'
import {draw} from './policy.ts'

function fixture(){
  const controller=new AbortController(),cleanup=[]
  const inventory=createInventory(),grips=new Grips(inventory)
  const site='site-way-123',t=Date.UTC(2026,9,6,17),day='2026-10-06'
  const exit=[4000,3000],observed={permitted:true,diningKnown:true,doors:[exit],source:'test',zones:[],
    areas:[{polygon:[[4007.9,2999.9],[4008.1,2999.9],[4008.1,3000.1],[4007.9,3000.1]],width:2.4,designated:true}]}
  const selected=[],guidance=new Map(),ledger=emptyLedger()
  const state={released:0,open:true,checked:0,plans:0}
  const place={id:site,roles:[],parts:[],category:'office',services:['office'],name:'office'}
  const marks={coverage:()=>({revision:'r1'}),persistence:()=>({revision:2}),get:id=>id===site?place:undefined,
    availability:()=>({open:state.open}),approaches:()=>[{point:exit}],subscribe:()=>()=>{},
    near:async()=>({places:[],rows:[],release:()=>state.released++})}
  const people={get:id=>({id,age:19}),resolve:(_,source)=>selected.find(r=>r.id===source)?.actor.person.id,
    forBody:p=>p.id,current:()=>({present:true})}
  const navigation={elapsed:0,quote:async q=>({seconds:7,goal:q.goal}),plan(q,signal){
    state.plans++
    return {status:'ready',abort:{signal},result:Promise.resolve({seconds:7})}
  },guide(source,h){
    const g={x:exit[0],z:exit[1],a:0,y:0,moving:1,phase:0}
    h.abort.signal.addEventListener('abort',()=>guidance.delete(source),{once:true})
    guidance.set(source,g)
    return g
  }}
  const services={'inventory-and-ownership':inventory,'held-props-and-grips':grips,'landmark-register':marks,
    'game-clock':{now:()=>({instant:t}),at:()=>({date:day})},'resident-model':people,navigation,'wind-field':{sample:()=>({speed:0})}}
  const ctx={signal:controller.signal,onCleanup:fn=>cleanup.push(fn),checkpoint:()=>state.checked++,get:id=>services[id],
    people:{selected,guidance,encounters:{active:new Map()},flee:new Map()},player:{elapsed:0},
    plan:{layouts:[],roads:{at:()=>[]},data:{areas:[]}},physics:{wet:()=>false,blocked:()=>false,roof:()=>Infinity,height:()=>0}}
  function input(prefix,source){
    let actor=prefix
    while(draw('habit',actor)>=145||draw('attendance',actor+'/'+day+'/pause/0')>=400)actor+='x'
    selected.push({id:source,x:4000,y:0,z:3000,a:0,action:'idle',actor:{person:{body:{},id:actor}}})
    return {actor,source,namespace:'city',role:'staff',site,service:'office',hostRevision:'r1',entranceRevision:2,
      exit,opportunity:'pause',day,start:t,end:t+600000,released:true,confirmed:true,itinerary:'shift',observed}
  }
  const {service,update}=connect(ctx,ledger)
  return {service,input,state,ledger,selected,guidance,update,people,marks,ctx,dispose(){
    controller.abort();cleanup.reverse().forEach(fn=>fn());grips.dispose()
  }}
}
test('ordered reservations, survey handle release, repeat, stale and preemption',async()=>{
  const f=fixture(),b=f.input('b',22),a=f.input('a',21)
  const events=[]
  const unsubscribe=f.service.subscribe(a.actor,e=>events.push(e))
  const [second,first,repeat]=await Promise.all([f.service.request(b),f.service.request(a),f.service.request(a)])
  assert.deepEqual(first.point,[4008,3000])
  assert.deepEqual(first,repeat)
  assert(Object.isFrozen(first)&&Object.isFrozen(first.point))
  assert.equal(second.reason,'occupied')
  assert.equal(f.state.plans,1)
  assert.equal(f.state.released,2)
  assert.equal((await f.service.request({...a,confirmed:false})).reason,'stale')
  assert.equal(f.service.cancel(first.token,'hearing'),true)
  assert.equal(f.service.cancel(first.token),false)
  assert.equal(f.guidance.size,0)
  assert.deepEqual(events.map(e=>e.marker),['planned','departed','closed'])
  assert.equal((await f.service.request(a)).reason,'hearing')
  unsubscribe();unsubscribe();f.dispose()
})
test('closed premises, identity change and unrelated guidance never grant control',async()=>{
  const f=fixture(),a=f.input('a',1)
  f.state.open=false
  assert.equal((await f.service.request(a)).reason,'closed entrance')
  f.state.open=true
  assert.equal((await f.service.request(a)).reason,'closed entrance')
  const b=f.input('b',2),outside={x:0}
  f.guidance.set(2,outside)
  assert.equal((await f.service.request(b)).reason,'busy')
  f.selected[1].actor.person.id='recycled'
  assert.equal((await f.service.request({...b,opportunity:'different'})).reason,'unavailable')
  assert.equal(f.guidance.get(2),outside)
  assert.equal(f.state.plans,0)
  f.dispose()
})

import {arc,cleanupAt} from './loose.ts'
import {boundary,iso} from '../game-clock/calendar.ts'
test('release arc and cleanup are independent of the owner, including the autumn fold',()=>{
  const cast={start:{xyz:[0,1,0]},end:{xyz:[.8,.004,0]}}
  assert.deepEqual(arc(cast,0).toArray(),[0,1,0])
  assert.equal(arc(cast,.5).x,.4)
  assert(Math.abs(arc(cast,.5).y-.622)<1e-9)
  const clock={boundary,at:t=>({dayKey:Math.floor((t-4*3600000)/86400000)})}
  assert.equal(cleanupAt(clock,boundary('2026-10-06',1080)),boundary('2026-10-07',360))
  assert.equal(cleanupAt(clock,boundary('2026-10-06',1081)),boundary('2026-10-08',360))
  assert.equal(cleanupAt(clock,boundary('2026-10-31',1110)),boundary('2026-11-01',360))
  assert.equal(iso(clock.at(boundary('2026-10-07',360)).dayKey),'2026-10-07')
})

test('idle adapter requires an actual visit or a released workplace and remembers a refusal',async()=>{
  const f=fixture(),a=f.input('c',31)
  f.people.get=id=>({id,age:30,workplace:a.site,assignments:[],shift:null})
  f.people.current=()=>({present:true,destination:a.site,activity:{decision:'work'}})
  f.update({dt:1/60,elapsed:1})
  assert.equal(Object.keys(f.ledger.windows).length,0)
  f.people.current=()=>({present:true,destination:a.site})
  f.state.open=false
  f.update({dt:1/60,elapsed:2})
  await new Promise(resolve=>setImmediate(resolve))
  const [row]=Object.values(f.ledger.windows)
  assert.equal(row.receipt.reason,'closed entrance')
  f.state.open=true
  f.update({dt:1/60,elapsed:3})
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(Object.keys(f.ledger.windows).length,1)
  assert.equal(f.state.plans,0)
  f.dispose()
})

test('navigation can prefer a longer straight line and skip an unreachable return',async()=>{
  const f=fixture(),a=f.input('a',32)
  a.observed.areas[0].polygon=[[4007.9,2999.9],[4009.1,2999.9],[4009.1,3000.1],[4007.9,3000.1]]
  const examined=[]
  f.ctx.get('navigation').quote=async q=>{
    if(!q.alternatives)return q.start.x===4009?undefined:{seconds:8,goal:q.goal}
    examined.push(q.alternatives.map(g=>g.x))
    return {seconds:8,goal:q.alternatives.at(-1)}
  }
  const receipt=await f.service.request(a)
  assert.deepEqual(examined,[[4008,4008.5,4009],[4008,4008.5]])
  assert.deepEqual(receipt.point,[4008.5,3000])
  f.dispose()
})

for(const [change,reason] of [['conversation','busy'],['counter','busy'],['replacement','stale'],['clock','deadline'],['longer walk','deadline']])
test('recheck a pending break before departure ('+change+')',async t=>{
 const f=fixture(),q=f.input('a',21),events=[]
 t.after(()=>f.dispose())
 f.service.subscribe(q.actor,e=>events.push(e.marker))
 const nav=f.ctx.get('navigation'),plan=nav.plan
 let ready,resolve,signal
 const planning=new Promise(r=>ready=r)
 nav.plan=(request,stop)=>{
  signal=stop
  const h=plan(request,stop)
  h.result=new Promise(r=>resolve=r)
  ready()
  return h
 }
 const pending=f.service.request(q)
 await planning
 if(change==='conversation')f.ctx.people.hold=q.source
 if(change==='counter')f.selected[0].action='counter'
 if(change==='replacement')f.selected[0].actor.person={id:q.actor,body:{}}
 if(change==='clock')f.ctx.get('game-clock').now=()=>({instant:q.end-185000})
 resolve({seconds:change==='longer walk'?421:7})
 const receipt=await pending
 assert.equal(receipt.busy,false)
 assert.equal(receipt.reason,reason)
 assert.equal(signal.aborted,true)
 assert.equal(f.ledger.windows[receipt.token].started,null)
 assert.deepEqual(events,[])
 assert.equal(f.guidance.size,0)
})
