import {test} from 'node:test'
import assert from 'node:assert/strict'
import {installStartup} from './startup.mjs'
import {ambient,night} from './lighting.mjs'

function harness(owner,control,rows){
 const original=Math.random
 const globals={__take:{seed:17}}
 globalThis.window=globals
 Math.random=()=>((globals.__take.seed=(Math.imul(1664525,globals.__take.seed)+1013904223)>>>0)/4294967296)
 installStartup({owner,control,rows})
 const tape=globals.budgetStartup
 const cleanups=[],log=[]
 const ctx={signal:new AbortController().signal,scene:{},city:{},rooms:{live:new Map()},
   onCleanup(f){cleanups.push(f)}}
 let descriptor,adapter
 const registerCost=(id,d)=>{assert.equal(id,owner);descriptor=d;return ()=>{}}
 const registerCapture=(id,a)=>{assert.equal(id,owner);adapter=a;return ()=>{}}
 const start=()=>{tape.start();if(control)descriptor.control()}
 const before=(i,out)=>{tape.before(i);if(control)descriptor.replay(i,out)}
 function done(){
   Math.random=original
   delete globalThis.window
 }
 tape.setup()
 return {tape,globals,ctx,registerCost,registerCapture,log,start,before,get adapter(){return adapter},done}
}

async function ambientCall(control,rows,mutate){
 const h=harness(ambient,control,rows)
 try{
   let n=0,allocations=0
   const {ctx,tape,log,globals,registerCost,registerCapture}=h
   const views=new Map(),lens={enabled:true,localContacts:false}
   const notices=[]
   let notify
   const render=local=>log.push([lens.localContacts,globals.__take.seed,notices.length,local])
   function listen(service){
     return service.subscribe(mutate==='subscriber'?'unexpected':'wet-reflections-at-night',revision=>{
       notices.push([revision,Math.random()])
       if(mutate==='callback')Math.random()
     })
   }
   const renderer={getContext(){return {isContextLost:()=>false}}}
   const source={subscribe(){return ()=>{}}}
   let stop
   if(control){
     const service=tape.suppressAmbient({ctx,views,renderer,registerCost,registerCapture,weather:source,nightLights:source})
     globals.walk={render:()=>views.get(ctx.city)(ctx.scene,lens,{},render)}
     if(mutate==='consumer')service.service.wetAt({})
     stop=listen(service.service)
     await h.adapter.ready('applied')
   }else{
     stop=listen(tape.publicAmbient({subscribe(_key,fn){notify=fn;return ()=>{notify=undefined}}}))
     globals.walk={render(){
       tape.begin('ambient',[false,false])
       for(let i=0;i<4;i++)Math.random()
       allocations++
       lens.localContacts=++n>1
       if(n===2||n>=4)notify?.(n-1)
       tape.end('ambient',lens.localContacts)
       render(lens.localContacts)
       lens.localContacts=false
     }}
     tape.gate('applied')
     globals.walk.render()
     globals.walk.render()
     tape.applied()
   }
   h.start()
   for(let i=0;i<3;i++){
     h.before(i,null)
     if(mutate==='seed')Math.random()
     if(i===2){stop();stop()}
     globals.walk.render()
     assert.equal(lens.localContacts,false)
     tape.after(i)
   }
   return {log,notices,allocations,...tape.finish(2)}
 }finally{h.done()}
}
test('ambient startup replay omits owner allocations with identical contact gates and UUID stream',async()=>{
 const {rows,log}=await ambientCall(false)
 const full=await ambientCall(false,rows),control=await ambientCall(true,rows)
 assert.equal(full.allocations,5)
 assert.equal(control.allocations,0)
 assert.deepEqual(log.map(row=>row[0]),[false,true,true,true,true])
 assert.deepEqual(log.map(row=>row[2]),[0,1,1,2,2])
 assert.deepEqual(control.log.map(row=>row[3]),[false,true,true,true,true])
 assert.deepEqual(full.notices.map(row=>row[0]),[1,3])
 assert.deepEqual(control.notices,full.notices)
 assert.deepEqual(control.log,full.log)
 assert.equal(control.count,rows.length)
 await assert.rejects(ambientCall(true,rows,'consumer'),/unrecorded ambient/)
 await assert.rejects(ambientCall(true,rows,'subscriber'),/expected subscribe/)
 await assert.rejects(ambientCall(true,rows,'callback'),/generator mismatch/)
 await assert.rejects(ambientCall(true,rows,'seed'),/generator mismatch/)
 const missing=structuredClone(rows)
 missing.find(row=>row[1]==='effect')[3]=JSON.stringify(['notice',['absent',1]])
 await assert.rejects(ambientCall(true,missing),/invalid ambient notice/)
 const bad=structuredClone(rows)
 bad.push(rows.at(-1))
 await assert.rejects(ambientCall(true,bad),/incomplete replay/)
})

function nightCall(control,rows,mutate){
 const h=harness(night,control,rows)
 try{
   const {ctx,tape,log,globals,registerCost}=h
   let clockSubscriber,lightReader,pages,service,cost=0,notify
   const readPoint={x:1,y:7,z:-2,surface:'pavement'}
   const current={instant:6400,twilight:.38}
   const clock={current:()=>current,subscribe(_,cb){clockSubscriber=cb;return ()=>{}}}
   const read=()=>{log.push(['light',lightReader({},mutate==='point'?{...readPoint,x:200}:readPoint)?.light])}
   const environment={
     register(_owner,slot,reader){assert.equal(slot,'light');lightReader=reader;read();return ()=>{}},
     invalidate(){log.push('invalidate');read()}
   }
   const perception={registerScene(){return ()=>{}}},presentations=new Map()
   const stream={register(provider){pages=provider;return ()=>{}},on(){return ()=>{}}}
   const beam=()=>({mesh:{visible:true,geometry:{setDrawRange(){}}}})
   const road=beam(),rail=beam(),links=new Map([[ctx.city,{transit:{beams:rail}}]])
   ctx.city.motors={beams:road}
   const air={bake(){log.push('bake');Math.random()}}
   const flares={visible:true},animated=new Map(),roomResponses=new Map()
   const room={level:1,l:{b:{id:4}}}
   const spill={uuid:'a1',visible:true,parent:ctx.scene}
   ctx.rooms.live.set('room',room);roomResponses.set(room,{w:0})
   animated.set(spill,'spill')
   ctx.scene.getObjectByProperty=(_key,id)=>id===spill.uuid?spill:undefined
   const output={instant:6400,twilight:.38}
   if(control){
     service=tape.suppressNight({ctx,clock,environment,perception,air,flares,presentations,registerCost,stream,registerCapture:h.registerCapture,
       links,animated,roomResponses,refreshFloors(){log.push('refresh')}}).service
     assert.equal(typeof h.adapter.ready,'function')
     assert.equal(h.adapter.observe,undefined)
     assert.ok(road.shared&&rail.shared)
     road.shared.road();rail.shared.train()
     assert.ok(!road.mesh.visible&&!rail.mesh.visible&&!flares.visible)
   }else{
     tape.begin('create');Math.random();cost++;tape.end('create')
     tape.begin('fixtures');Math.random();cost++;tape.end('fixtures')
     tape.pages(stream,{stage(){return {publish(){},rollback(){},dispose(){},snapshot(){return ['a','b']}}}})
     clockSubscriber=s=>tape.run('project',[s.instant,s.twilight],()=>{})
     clockSubscriber(clock.current())
     environment.register(night,'light',(_state,p)=>tape.read(p,.25))
     presentations.set(ctx.city,()=>{
       log.push('refresh')
       tape.run('present',null,()=>{
         Math.random();cost++
         tape.deliver('spill','a1',()=>{spill.visible=false})
         tape.deliver('room',[4,1,1],()=>{roomResponses.get(room).w=1})
         tape.deliver('invalidate',null,()=>environment.invalidate(night))
         notify({revision:3,added:['new'],changed:[],removed:['old']})
       })
     })
     tape.run('resume',null,()=>{Math.random();cost++})
     air.bake()
     service=tape.publicLights({subscribe(_key,cb){notify=cb;return ()=>{}},at(){return {light:.25}},
       streetLamps(){return {...output,revision:3,sources:18000}}})
   }
   service.subscribe(ambient,change=>log.push(['notice',change]))
   const page=pages.stage({key:'5_1'},ctx.signal)
   page.publish()
   log.push(['page',page.snapshot()])
   h.start()
   for(let i=0;i<3;i++){
     h.before(i,mutate==='clock'?{...output,instant:0}:output)
     clockSubscriber(current)
     presentations.get(ctx.city)()
     log.push(['surface',spill.visible,roomResponses.get(room).w,globals.__take.seed])
     log.push(service.at(readPoint))
     log.push(service.streetLamps())
     tape.after(i)
   }
   return {log,cost,...tape.finish(2)}
 }finally{h.done()}
}
test('night control routes beams, replays actual probes, pages and events with no light uploads',()=>{
 const {rows}=nightCall(false)
 const full=nightCall(false,rows),control=nightCall(true,rows)
 assert.deepEqual(control.log,full.log)
 assert.equal(full.cost,6)
 assert.equal(control.cost,0)
 assert.equal(control.count,rows.length)
 assert.throws(()=>nightCall(true,rows,'clock'),/clock output/)
 assert.throws(()=>nightCall(true,rows,'point'),/expected light/)
 const bad=structuredClone(rows)
 bad.find(row=>row[1]==='effect')[3]='["unknown",null]'
 assert.throws(()=>nightCall(true,bad),/unexpected effect/)
 const stale=structuredClone(rows)
 stale.find(row=>row[1]==='light')[3]='0.5'
 assert.throws(()=>nightCall(false,stale),/different output/)
 const lamps=structuredClone(rows)
 const counts=lamps.filter(row=>row[1]==='streetLamps')
 assert.equal(counts.length,3)
 assert(counts.every(row=>row[3].length<100))
 counts[0][3]=counts[0][3].replace('18000','17999')
 assert.throws(()=>nightCall(false,lamps),/different output for streetLamps/)
})

test('Ring Road validates the injected grid and readiness without allocating lights in the control',async()=>{
 async function run(control,rows,change){
   const h=harness(night,control,rows)
   try{
     const {tape}=h
     let lights,ready=false
     const anchor=()=>tape.read({x:2,y:3,z:4},control?undefined:.2)
     const adapter=tape.nightFixture(control?undefined:{
       prepare(input){Math.random();lights=input.records},
       dispose(){Math.random();lights=undefined},
       async ready(){anchor();ready=true},
       observe(){return lights.length}
     },anchor)
     await adapter.ready('applied')
     const input={records:[{id:'grid/0/0/0',candela:change==='grid'?81:80}]}
     assert.deepEqual(adapter.prepare(input),input)
     await adapter.ready(change==='gate'?'unsupported':'applied')
     assert.equal(adapter.observe?.(),control?undefined:1)
     assert.equal(ready,!control)
     tape.start();tape.before(0);tape.after(0)
     if(control)adapter.dispose()
     const result=tape.finish(0)
     adapter.dispose()
     assert.equal(lights,undefined)
     return {seed:h.globals.__take.seed,...result}
   }finally{h.done()}
 }
 const {rows}=await run(false)
 const full=await run(false,rows),control=await run(true,rows)
 assert.equal(full.seed,control.seed)
 assert.equal(control.count,rows.length)
 await assert.rejects(run(true,rows,'grid'),/expected begin\/grid/)
 await assert.rejects(run(true,rows,'gate'),/unexpected night gate/)
})

test('parallel light pages may finish in either order but must agree before publication',()=>{
 const run=(rows,keys,order=['a','b'],random=false)=>{
   const h=harness(night,!!rows,rows)
   try{
     let pages
     h.tape.pages({register(p){pages=p}},rows?undefined:{
       stage(){if(random)Math.random();return {publish(){}}}
     })
     const pending=new Map(keys.map(key=>[key,pages.stage({key},h.ctx.signal)]))
     for(const key of order)pending.get(key).publish()
     h.tape.start()
     h.tape.before(0)
     h.tape.after(0)
     return h.tape.finish(0)
   }finally{h.done()}
 }
 const {rows}=run(undefined,['b','a'])
 assert.equal(run(rows,['a','b']).count,rows.length)
 assert.throws(()=>run(rows,['a','b','b']),/expected stage/)
 assert.throws(()=>run(rows,['a','b'],['b','a']),/expected publish/)
 assert.throws(()=>run(undefined,['a'],['a'],true),/random draw/)
})
