import {coverage} from './coverage.mjs'
import {readers} from './readers.mjs'
import {detail} from './detail.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {trafficLight} from '../../../src/streets.ts'
import {itinerary} from '../../../src/shift.ts'
import {portals} from './portals.mjs'
export async function city({scene,evaluate,snapshot,out,near,fixed,root}){
 const frames=[]
 const take=async(label,t,result)=>snapshot('city-'+scene,label,t,result,frames)
 const save=trace=>writeFileSync(join(out,'city-'+scene+'.json'),JSON.stringify({frames,trace}))
 await evaluate(async()=>{
  await Promise.all([...walk.rooms.live.values()].map(r=>r.ready));await __take.drain()
  walk.update(0,true);walk.render();await __take.drain()
 })
 if(scene!=='lift')await detail(evaluate,out,scene,fixed)
 if(scene==='path'){
  await take('before',0,await evaluate(()=>walk.navigation.stats()))
  const audit=coverage(out,root)
  audit.portals=await portals()
  console.log('boundary pairs',audit.pairs,audit.closures)
  const chain=await evaluate(readers,{chain:true})
  await take('handoff',0,chain.progress)
  const rounds=[]
  for(let i=0;i<10;i++){
   const stats=await evaluate(async()=>{
    const s=walk.navigation.service
    const p=(x,z)=>({x,z,support:'ground'}),d=Math.hypot(21.82,28.72)
    const request={actor:'test',trip:'path',profile:{mode:'walk',pace:1.25},departure:0,start:p(43.16,38.32),goal:p(43.16-218.2/d,38.32-287.2/d)}
    for(let j=0;j<100;j++){
     const r=await s.quote(request)
     if(!r||Math.abs(r.metres-10)>.001)throw Error('Lost quote')
    }
    await walk.streaming.drain()
    return {service:s.stats(),world:walk.streaming.stats()}
   })
   assert(!stats.service.handles&&!stats.service.pending&&!stats.service.reads&&!stats.service.reservations)
   assert(stats.world.fetchPeak<=6&&stats.world.decodePeak<=2&&stats.world.livePeak<=72)
   assert.equal(stats.service.subscriptions,frames[0].result.subscriptions)
   rounds.push(stats)
   await take('round-'+i,0,stats)
   for(const j of [0,1])for(const field of ['triangles','calls'])assert.equal(frames.at(j-2)[field],frames[j][field])
  }
  const remote=await evaluate(async()=>{
   const s=walk.navigation.service,keys=walk.streaming.stats().keys
   const lanes=walk.traffic.lanes
   for(const l of lanes){
    const pose=v=>{const [x,z]=l.at(v);return {x,z,support:'lane:'+l.index}}
    for(let i=20;i<l.length-20;i+=10){
     const start=pose(i),goal=pose(i+20)
     if(!keys.includes(walk.streaming.key(start.x,start.z))||keys.includes(walk.streaming.key(goal.x,goal.z)))continue
     const route=await s.quote({actor:'remote',trip:'out',profile:{mode:'drive'},departure:0,start,goal})
     if(!route||Math.abs(route.metres-20)>.001)throw Error('Remote route '+JSON.stringify({start,goal}))
     if(keys.join()!==walk.streaming.stats().keys.join())throw Error('Published preview')
     return {route,stats:s.stats()}
    }
   }
   throw Error('No seam')
  })
  await take('preview',0,remote.stats)
  save({rounds,audit,chain,remote})
 }
 if(scene==='street'){
  const trip=await evaluate(async()=>{
   const {traffic:t,navigation:n,crowd,p,transit,motors}=walk,s=n.service
   const pose=(i,v)=>{const [x,z]=t.lanes[i].at(v);return {x,z,support:'lane:'+i}}
   const request={actor:'driver',trip:'street',start:pose(9,868.434),goal:pose(16,32),profile:{mode:'drive',width:1.814,length:4.736},departure:0}
   n.setCase(crowd.selected.find(r=>r.route).id)
   for(const r of crowd.selected)if(r.actor)r.actor.person.group.visible=false
   const d=t.cars.find(d=>d.body===0)
   t.cars.length=0;t.cars.push(d);t.obstacles=new Set()
   for(const l of t.lanes)l.entering=Infinity
   const init=()=>{
    Object.assign(d,{lane:t.lanes[9],s:868.434,segment:t.lanes[9].find(868.434),half:2.368,velocity:0,lastStop:-1,ratio:1,priority:0,acceleration:1.5,wheel:0,wait:0,offset:0,turn:undefined,change:undefined,pass:undefined})
    d.lane.pose(d)
   }
   init()
   const h=s.plan(request),route=await h.result
   if(!route)throw Error('Driver '+JSON.stringify(n.trace().events))
   const gate=route.sections[0].gate
   let conflict=true
   const hold=s.registerGate('crosswalk',gate,()=>({walk:true,conflict,exit:true}))
   await h.result;s.drive(d,h)
   const progress=[]
   let tick=0
   const step=(until,stop)=>{
    while(tick<until&&h.status==='ready'){
     const time=tick/60
     s.elapsed=time;conflict=time<28
     t.advance(1/60,time,p,transit)
     progress.push({tick:++tick,lane:d.lane.index,s:d.s,x:d.x,z:d.z,v:d.velocity,status:h.status})
     if(stop&&d.lane.index===16&&d.s>=stop)break
    }
    p.elapsed=tick/60;walk.gfx.time.value=p.elapsed
    t.tick(0,p,transit);walk.cabins.update(t,p,walk.city,walk.avatar,false);motors.drive(t.visible,p.x,p.z,p.elapsed)
    return {tick,lane:d.lane.index,s:d.s,x:d.x,z:d.z,status:h.status,events:n.trace().events,stats:s.stats()}
   }
   window.driveCase={d,request,pose,h,init,step,progress,hold}
   return route
  })
  near(trip.sections[0].wait,27)
  const turns=trip.sections.filter(q=>q.kind==='turn')
  assert.equal(turns.length,1);near(turns[0].start,875.45);near(turns[0].end,0)
  const cut=trip.sections.find(e=>e.support==='lane:16'&&e.b[1]===-256)
  near(cut.end,31.214177);near(cut.b[0],451.675789)
  for(const [label,t,stop] of [['start',0],['red',60],['green',1620],['release',1680],['entry',1681],['turn',3000,.00001],['cut',3000,31.214177],['arrival',3000]]){
   const v=await evaluate(([t,stop])=>driveCase.step(t,stop),[t,stop])
   console.log(label,v.tick,v.s,v.status)
   if(t<=1680)near(v.s,868.434)
   await take(label,v.tick,v)
   if(label==='arrival'){
    assert.equal(v.status,'arrived');near(v.x,451.300345);near(v.z,-256.690333)
    assert.equal(v.events.filter(e=>e.event==='turn').length,1)
    assert.equal(v.stats.reservations,0)
   }
  }
  const progress=await evaluate(()=>driveCase.progress)
  assert(progress.every((q,i)=>!i||q.lane!==progress[i-1].lane||q.s>=progress[i-1].s))
  assert(progress.slice(0,1680).every(p=>p.s===868.434))
  const phases=[54.499,54.5,58,27].map(t=>trafficLight(t,0,39))
  assert.deepEqual(phases,['green','amber','red','green'])
  await evaluate(()=>driveCase.hold())
  for(const [i,time] of [54.499,54.5,58,27].entries()){
   const probe=await evaluate(async t=>{
    const {d,init,request}=driveCase,s=walk.navigation.service
    init();s.elapsed=t
    const h=s.plan({...request,departure:t});await h.result;s.drive(d,h)
    walk.traffic.advance(1/60,t,walk.p,walk.transit)
    walk.p.elapsed=t;walk.gfx.time.value=t
    walk.traffic.tick(0,walk.p,walk.transit)
    walk.cabins.update(walk.traffic,walk.p,walk.city,walk.avatar,false)
    walk.motors.drive(walk.traffic.visible,walk.p.x,walk.p.z,t)
    const result={s:d.s,velocity:d.velocity,wait:h.route.sections[0].wait}
    s.cancel(h)
    if(h.occupied){
     // Each take removes the physical car before resetting to the line.
     const exit=driveCase.pose(16,6)
     s.advance(h,{...exit,tick:h.tick+1,revision:h.revision,generation:h.generation,time:t+1})
     if(h.occupied)throw Error('Trailing clearance lost')
    }
    return result
   },time)
   assert.equal(probe.velocity>0,phases[i]==='green')
   await take('phase-'+i,time*60,probe)
  }
  const roles=await evaluate(async turn=>{
   const {request,hold,init,d,pose}=driveCase,s=walk.navigation.service
   hold();init();s.elapsed=0
   const group=['resident','police','delivery'].map(actor=>s.plan({...request,actor,profile:{...request.profile,role:actor}}))
   const routes=await Promise.all(group.map(h=>h.result))
   s.elapsed=1
   const allow=s.prohibit('delivery',turn)
   await group[2].result
   const states=group.map(h=>[h.revision,h.status])
   group.forEach(h=>s.cancel(h));allow()
   const h=s.plan(request);await h.result;s.drive(d,h)
   for(let i=0;i<60;i++)walk.traffic.advance(1/60,i/60,walk.p,walk.transit)
   const reopen=s.change('closure',1,[{id:turn,closed:true}])
   await h.result
   walk.p.elapsed=1;walk.gfx.time.value=1;walk.traffic.tick(0,walk.p,walk.transit)
   walk.cabins.update(walk.traffic,walk.p,walk.city,walk.avatar,false)
   walk.motors.drive(walk.traffic.visible,walk.p.x,walk.p.z,1)
   const closed={revision:h.revision,status:h.status,used:h.route?.sections.some(e=>e.id===turn),lane:d.lane.index}
   s.cancel(h);reopen()
   const restore=await s.quote({...request,start:pose(16,30.214177)})
   const reverse=await s.quote({...request,start:pose(16,32),goal:pose(16,31)})
   return {routes,states,closed,restore,reverse,keys:[walk.streaming.key(451.675789,-256),walk.streaming.key(451.675789,-256.001)]}
  },turns[0].id)
  assert.deepEqual(roles.routes[0],roles.routes[1]);assert.deepEqual(roles.routes[1],roles.routes[2])
  assert.deepEqual(roles.states.map(s=>s[0]),[1,1,2]);assert.equal(roles.closed.revision,2)
  assert(!roles.closed.used&&roles.closed.lane===9);near(roles.restore.metres,1.785823)
  assert(!roles.reverse||roles.reverse.metres>1);assert.deepEqual(roles.keys,['1_-1','1_-2'])
  await take('closure',60,roles.closed)
  const curves=itinerary(JSON.parse(readFileSync('public/assets/campus.json')).drives)
  const stops=curves.map(c=>{const {x,z}=c.getPoint(1);return {x,z,support:'bus'}})
  const origin=curves[0].getPoint(0)
  near(origin.x,167.577716);near(origin.z,-487.399551)
  const calls=await evaluate(({stops,origin})=>{
   const c=walk.navigation.service.shift('coach','shift')
   if(Math.hypot(c.origin.x-origin.x,c.origin.z-origin.z)>.001)throw Error('Wrong coach origin')
   if(c.confirm('shift',1,60,0,stops[0],'arrive')||c.confirm('shift',1,60,1,stops[1],'arrive'))throw Error('Early arrival')
   if(!c.confirm('shift',1,120,0,origin,'board'))throw Error('No boarding')
   return stops.map((p,i)=>{
    if(!c.confirm('shift',1,(2+i)*60+.1,i,p,'arrive'))throw Error('Wrong stop')
    return c.current()
   })
  },{stops,origin})
  assert.equal(calls.length,7);assert.deepEqual(calls.map(c=>c.last),stops)
  for(const c of calls)await take('call-'+c.index,60*(1+c.index),c)
  const faults=await evaluate(readers,{chain:false,request:await evaluate(()=>driveCase.request)})
  near(faults.route.metres,trip.metres);near(faults.route.seconds,trip.seconds)
  await take('retry',120,faults.after)
  save({trip,progress,roles,calls,phases,faults})
 }
}
