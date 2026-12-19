import {detail} from './detail.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {porterPoint as P} from '../../../src/porter-plan.ts'
export async function interiors({scene,page,evaluate,snapshot,out,near,fixed,third}){
 const baseline=await evaluate(async lift=>{
  const l=walk.plan.layouts.find(l=>l.b.ref==='LIB')
  if(lift)await walk.go(...l.origin,0)
  const r=walk.rooms.load(l,2)
  if(lift){
   walk.rooms.enter(r)
   walk.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle)
   walk.chase.place(r.lift.angle,.063)
  }
  await Promise.all(r.layers.map(q=>q.ready));await __take.drain()
  walk.update(0,true);walk.render();await __take.drain()
  walk.motors.group.visible=false;walk.cabins.group.visible=false
  return {id:l.b.id,seed:__take.seed,people:walk.crowd.selected.map(({id,x,y,z,a,action,route})=>({id,x,y,z,a,action,route})),
   lift:r.lift,y:r.y,doors:l.doors}
 },scene==='lift')
 const key=n=>'room:'+baseline.id+':'+n
 const pose=([x,z],support='ground')=>({x,z,support})
 const actor=baseline.people.find(r=>r.route)?.id
 const profile={mode:'walk',pace:1.25}
 const save=(name,frames,trace)=>writeFileSync(join(out,name+'.json'),JSON.stringify({baseline,frames,trace}))
 if(scene==='steps'){
  for(const name of third?['steps','ramp','locked','delivery']:['steps','ramp','locked']){
   const frames=[],ramp=name==='ramp'
   const request={actor:String(actor),trip:name,start:pose(ramp?[27.34,63.11]:P(1.499,30.999)),goal:pose(P(1.499,17.5),key(2)),
    via:ramp?[]:[pose(P(1.499,28.167))],profile:{...profile,stepFree:ramp},departure:0,
    entrances:baseline.doors.map((_,i)=>'door:'+baseline.id+':'+i)}
   const route=await evaluate(async({actor,baseline,request,name})=>{
    const nav=walk.navigation
    __take.seed=baseline.seed;nav.setCase(actor,baseline)
    if(name==='locked'){
     const remove=request.entrances.map(id=>nav.service.registerGate('doors',id,()=>({walk:false,denied:true,exit:false,conflict:false})))
     try{const h=nav.service.plan(request);await h.result;return h.status}finally{remove.forEach(f=>f())}
    }
    nav.gate(request.entrances[1],{walk:true,exit:true,conflict:false})
    if(name==='delivery'){
     const c=nav.service.calls([request.start],'parked-vehicle','curb')
     if(c.current().done||nav.stats().handles)throw Error('Walk before parking')
     if(!c.confirm('curb',1,0,0,request.start,'board')||!c.confirm('curb',1,60,0,request.start,'arrive')||!c.current().done)throw Error('Parking')
     request.vehicle=c.current().vehicle
     if(request.vehicle!=='parked-vehicle')throw Error('Lost car')
    }
    return nav.request(request)
   },{actor,baseline,request,name})
   console.log(name,route?.sections?.map(e=>e.id)??route)
   async function frame(t,label){
    const result=await evaluate(t=>walk.navigation.advance(t),t)
    await snapshot(name,label,t,result,frames)
    return result
   }
   if(name==='locked'){
    assert.equal(route,'unreachable')
    await snapshot(name,'closed',0,route,frames)
   }else{
    const start=await frame(0,'start')
    if(ramp){
     assert.equal(route.sections.filter(e=>e.kind==='ramp').length,2)
     assert(!route.sections.some(e=>e.kind==='steps'))
     let meters=0
     for(const e of route.sections){
      meters+=e.metres
      if(e.kind==='ramp')await frame(Math.round(meters*48),'bend-'+Math.round(meters))
     }
    }else{
     near(start.y,5.472)
     await frame(68,'climb')
     const apron=await frame(136,'apron')
     near(apron.y-start.y,1.291);near(route.sections[0].metres,2.832);near(route.sections[0].seconds,2.2656)
    }
    const door=route.sections.find(e=>e.kind==='door')
    near(door.b[0],-11.484433);near(door.b[1],47.562858)
    await frame(Math.round(route.sections.slice(0,route.sections.indexOf(door)+1).reduce((t,e)=>t+e.seconds,0)*60),'door')
    const end=await frame(Math.ceil(route.seconds*60),'inside')
    console.log(name,end.status,end.support,end.metres,end.y)
    assert.equal(end.status,'arrived');assert.equal(end.support,key(2));near(end.y,6.788)
    assert.equal(end.stats.reservations,0)
    for(const k of ['waiting','entered','cleared','arrived'])assert.equal(end.events.filter(e=>e.event===k).length,1)
   }
   save(name,frames,await evaluate(()=>walk.navigation.trace()))
  }
  return
 }
 if(third)await detail(evaluate,out,'lift-view',fixed)
 await liftChecks({page,evaluate,snapshot,save,fixed,key,baseline,near,profile})
 if(third)await detail(evaluate,out,'upper',fixed)
}
async function liftChecks({page,evaluate,snapshot,save,fixed,key,baseline,near,profile}){
 const {x,z,name:bank,stops}=baseline.lift
 assert.deepEqual(stops,[1,2,3,6,7,8,9,10])
 near(baseline.y,6.788);near(x,-25.070383);near(z,34.021715)
 const request={start:{x,z,support:key(2)},goal:{x,z,support:key(3)},actor:'passenger',trip:'lift',profile:{...profile,stepFree:true},bank,departure:0}
 for(const name of ['quote','lift','cancel','full','unserved','wall']){
  const frames=[]
  const route=await evaluate(async({name,request,baseline})=>{
   const nav=walk.navigation,s=nav.service
   nav.setCase(-1,baseline)
   window.testLift={name,request,progress:[],gate:{walk:false,conflict:false,exit:true,ready:false}}
   const t=testLift
   nav.gate('lift:'+baseline.id+':'+request.bank,t.gate)
   if(name==='unserved')request.goal.support=request.goal.support.replace(/:3$/,':4')
   if(name==='wall'){
    const r=walk.rooms.active,{x,z}=request.start
    const original=r.barriers
    const w=new original.constructor()
    w.line([x+.5,z-1],[x+.5,z+1],.01,r.y,r.y+2)
    r.barriers=w
    try{
     const edge={a:[x,z],b:[x+1,z],kind:'floor',room:request.start.support,y0:r.y,y1:r.y}
     return s.clearSection(edge,edge.a,edge.b,request.profile)
    }finally{r.barriers=original}
   }
   if(name==='quote'||name==='unserved')return s.quote(request)
   t.h=s.plan(request)
   return t.h.result
  },{name,request,baseline})
  console.log(name,route?.sections?.map(e=>e.id)??route)
  async function frame(t,label,phase){
   const result=await evaluate(async({t,phase})=>{
    const {h,gate,name,progress}=testLift,nav=walk.navigation,s=nav.service
    for(let k=(progress.at(-1)?.t??-1)+1;k<t;k++){
     s.elapsed=k/60
     if(h)progress.push({t:k,action:s.next(h,h.pose,k/60).action,pose:h.pose,status:h.status})
    }
    gate.walk=t>=60;gate.ready=name==='full'||t>=120;gate.full=name==='full'&&t>=60&&t<120
    nav.acknowledge(gate)
    if(h&&name==='cancel'&&t===60)s.cancel(h)
    s.elapsed=t/60
    const action=h&&s.next(h,h.pose,t/60).action
    if(h&&t>=120&&phase==='board')await s.landing(h)
    const accepted=!!(phase&&h&&s.acknowledge(h,phase,{tick:t,time:t/60,revision:h.revision,generation:h.generation}))
    const result={t,phase,action,accepted,pose:h?.pose,status:h?.status,player:walk.rooms.active.level,events:nav.trace().events,stats:s.stats()}
    progress.push(result)
    return result
   },{t,phase})
   assert.equal(result.player,2)
   await snapshot(name,label,t,result,frames)
   return result
  }
  await frame(0,'start')
  if(name==='wall')assert.equal(route,false)
  else if(name==='unserved')assert.equal(route,undefined)
  else{
   assert.equal(route.sections.length,1)
   const e=route.sections[0]
   assert.equal(e.kind,'lift');near(e.y1-e.y0,4.374)
   const call=await frame(60,'call','call')
   if(name==='quote'){
    assert.equal(call.stats.handles,0);await frame(120,'ready')
   }else if(name==='cancel'){
    const late=await frame(120,'late','board')
    assert(!late.accepted);assert.equal(late.status,'cancelled');assert.equal(late.pose.support,key(2))
   }else{
    assert(call.accepted)
    const early=await frame(61,'hold','board')
    assert.equal(early.action,'wait');assert(!early.accepted);assert.equal(early.pose.support,key(2))
    assert((await frame(120,'board','board')).accepted)
    const destination=await frame(121,'destination','destination')
    assert(destination.accepted);assert.equal(destination.pose.support,key(2))
    const end=await frame(122,'exit','exit')
    assert(end.accepted);assert.equal(end.pose.support,key(3));near(end.pose.y,11.162)
    assert.equal(end.status,'arrived');assert.equal(end.stats.reservations,0)
    for(const k of ['waiting','entered','cleared','arrived'])assert.equal(end.events.filter(e=>e.event===k).length,1)
   }
  }
  save(name,frames,{route,progress:await evaluate(()=>testLift.progress)})
 }
 const frames=[]
 await snapshot('player','start',0,{},frames)
 await page.keyboard.press('e')
 await page.waitForSelector('#lift')
 await snapshot('player','panel',0,{},frames)
 await page.locator('[data-stop="3"]').click()
 await page.waitForSelector('#lift',{state:'hidden'})
 const exit=await evaluate(async()=>{
  const {rooms,p,chase}=walk
  await rooms.active.ready;await __take.drain()
  walk.update(0,true);walk.render()
  return {x:p.x,y:p.y,z:p.z,level:rooms.active.level,stats:walk.navigation.stats()}
 })
 console.log('player',exit)
 assert.equal(exit.level,3);near(exit.x,-23.648082);near(exit.z,33.310969);near(exit.y,11.162)
 fixed[1]=13.712
 await snapshot('player','exit',0,exit,frames)
 await evaluate(()=>{
  const r=walk.rooms.active
  walk.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle)
  walk.chase.place(r.lift.angle,.063);walk.update(0,true);walk.render()
 })
 await snapshot('player','upper',0,exit,frames)
 save('player',frames,exit)
}
