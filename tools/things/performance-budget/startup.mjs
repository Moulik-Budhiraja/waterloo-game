// Runs solely in a fresh paired QA document. The preflight records interface
// calls in order, including calls before the game exposes its ready marker.
// Both measured arms carry the same tape and validate its complete consumption.
export function installStartup({owner,control,rows}){
 const ambient='ambient-light-and-occlusion',night='night-light-rendering'
 if(![ambient,night].includes(owner)||control&&!rows)throw Error('Invalid lighting preflight')
 const record=!rows
 rows??=[]
 let cursor=0,tick='load',failure,ready=false,complete=false,claimed=false,stamp
 let effect,checkClock
 function fail(label){
   failure??=new Error('Invalid '+owner+' replay at '+tick+' event '+cursor+': '+label)
   throw failure
 }
 function check(value,label){if(!value)fail(label)}
 function encode(x){
   return JSON.stringify(x,(_k,v)=>{
     if(typeof v==='number'&&!Number.isFinite(v))fail('nonfinite interface value')
     return v
   })
 }
 function next(){return rows[cursor]?.[1]}
 // Neighbouring pages stage concurrently after independent file reads.
 // A light lease is private until publication. Compare the exact multiset
 // staged between two observable calls, including repeated keys.
 const staged=[]
 function flushStages(){
   if(staged.length)event('stage',staged.splice(0).sort())
 }
 // Three generates UUIDs inside exclusive allocations. Consume just those
 // draws, failing if the preceding state or a non-owner callback changed.
 function event(kind,input,output,exclusive=false){
   check(!complete,'closed tape')
   flushStages()
   const args=encode(input??null),data=encode(output??null)
   const seed=window.__take.seed
   if(record){
     let count=0
     if(exclusive){
       let state=stamp
       while(state!==seed){
         if(++count>65536)fail('unbounded owner random stream')
         state=(Math.imul(1664525,state)+1013904223)>>>0
       }
     }
     rows.push([tick,kind,args,data,seed,count])
   }
   const row=rows[cursor]
   check(row&&row[0]===tick&&row[1]===kind&&row[2]===args,'expected '+row?.[1]+', received '+kind)
   if(control&&exclusive){
     check(seed===stamp&&Number.isSafeInteger(row[5])&&row[5]>=0&&row[5]<=65536,'owner random state')
     for(let i=0;i<row[5];i++)Math.random()
   }
   check(row[4]===window.__take.seed,'generator mismatch in '+kind)
   if(!control||output!==undefined)check(row[3]===data,'different output for '+kind)
   cursor++
   return JSON.parse(row[3])
 }
 function begin(key,args){
   event('begin/'+key,args)
   stamp=window.__take.seed
 }
 function end(key,value){
   const result=event('end/'+key,null,value,true)
   stamp=undefined
   return result
 }
 function deliver(name,payload,callback){
   event('effect',null,[name,payload],true)
   callback()
   event('delivered',name)
   stamp=window.__take.seed
 }
 function run(key,args,work){
   begin(key,args)
   if(!control)return end(key,work())
   while(next()==='effect'){
     const [name,payload]=event('effect',null,undefined,true)
     effect(name,payload)
     event('delivered',name)
     stamp=window.__take.seed
   }
   return end(key)
 }
 function setup(){
   check(!claimed,'duplicate owner setup')
   claimed=true
   event('setup',owner)
 }
 function gate(name){
   check(name==='applied'&&!ready,'unexpected readiness gate')
   event('ready',name)
 }
 function applied(){
   event('applied',owner)
   ready=true
 }
 function read(p,value){
   const result=event('light',p,value)
   check(!p?result===null:Number.isFinite(result),'light sample')
   return p?{light:result}:undefined
 }
 function arm(ctx,registerCost,clock){
   const cases=['budget-quad','budget-shops']
   const extra=owner===ambient?
     {peak:2,resources:['substrates','field'],batches:[]}:
     {peak:16384,resources:['pools','glows'],batches:['pools','glows']}
   if(owner===night)cases.push('night-ring-road')
   let installed=false,expected
   ctx.onCleanup(registerCost(owner,{cases,...extra,active:()=>[],
     control(){
       check(!installed,'duplicate control')
       installed=true
       return ()=>{installed=false}
     },
     replay(i,value){
       check(installed&&i===tick,'boundary order')
       if(owner===ambient)check(value===null,'ambient output')
       else expected=value
     }
   }))
   if(clock)checkClock=()=>{
     const {instant,twilight}=clock.current()
     check(expected?.instant===instant&&expected?.twilight===twilight,'clock output')
     expected=undefined
   }
 }
 function suppressAmbient({ctx,renderer,registerCost,registerCapture,views,nightLights,weather}){
   check(control&&owner===ambient,'unexpected ambient control')
   arm(ctx,registerCost)
   // Keep subscribed producers' delivery schedules and fail any unexpected
   // external query instead of returning a fabricated surface.
   ctx.onCleanup(nightLights.subscribe(owner,()=>{}))
   ctx.onCleanup(weather.subscribe(owner,()=>{}))
   // A new ambient field also advances the wet reflections revision.
   // Deliver it at the same point in the draw, before rendering the view.
   effect=(name,payload)=>{
     check(name==='notice'&&Array.isArray(payload)&&payload.length===2,'unexpected ambient effect')
     const [key,revision]=payload
     check(listeners.has(key)&&Number.isSafeInteger(revision)&&revision>0,'invalid ambient notice')
     listeners.get(key)(revision)
   }
   let busy=false
   function draw(world,lens,_camera,render,flight){
     if(busy||!lens.enabled)return render()
     const previous=lens.localContacts
     busy=true
     try{
       const applied=run('ambient',[world!==ctx.scene,!!flight])
       check(typeof applied==='boolean','contact flag')
       if(applied)lens.localContacts=true
       // Keep reflection updates on the same frames as the measured draw.
       return render(applied)
     }finally{lens.localContacts=previous;busy=false}
   }
   views.set(ctx.city,draw)
   ctx.onCleanup(()=>views.delete(ctx.city))
   const adapter={
     async ready(name){
       gate(name)
       let renders=0
       while(next()==='begin/ambient'){
         check(++renders<=4,'unexpected warmup')
         window.walk.render()
         await Promise.resolve()
       }
       check(renders&& !renderer.getContext().isContextLost(),'ambient readiness')
       applied()
     },
     dispose(){delete window.ambientQA}
   }
   window.ambientQA=adapter
   ctx.onCleanup(registerCapture(owner,adapter))
   const unsupported=()=>fail('unrecorded ambient consumer')
   return {service:publicAmbient({at:unsupported,opening:unsupported,wetAt:unsupported,probe:unsupported,invalidate:unsupported})}
 }
 const listeners=new Map()
 function subscriptions(service){
   return function subscribe(key,fn){
     event('subscribe',key)
     check(key&&!listeners.has(key)&&typeof fn==='function','invalid subscriber')
     listeners.set(key,fn)
     const stop=service?.subscribe(key,change=>deliver('notice',[key,change],()=>fn(change)))
     return ()=>{
       if(listeners.get(key)!==fn)return
       event('unsubscribe',key)
       listeners.delete(key)
       stop?.()
     }
   }
 }
 function publicAmbient(service){
   return {...service,subscribe:subscriptions(control?undefined:service)}
 }
 function publicLights(service){
   function register(key){
     event('register',key)
     const real=service?.register(key)
     const transaction=method=>(...args)=>{run('fixture',[key,method,args],()=>real[method](...args))}
     return {replace:transaction('replace'),patch:transaction('patch'),dispose:transaction('dispose')}
   }
   function sample(name){return (...args)=>{
     const current=service?.[name](...args)
     const replayed=event(name,args,current)
     return control?replayed:current
   }}
   return Object.freeze({register,subscribe:subscriptions(service),at:sample('at'),current:sample('current'),
     streetLamps:sample('streetLamps'),query:sample('query')})
 }
 // A streaming transaction can ask for the original list of names again,
 // even if the light owner no longer holds any CPU or graphics resources.
 function pages(stream,provider){
   return stream.register({id:owner,layer:'detail',stage(page,signal){
     const key=page.key
     signal.throwIfAborted()
     check(!complete,'closed tape')
     const seed=window.__take.seed
     const batch=provider?.stage(page,signal)
     check(window.__take.seed===seed,'random draw in private light stage')
     staged.push(key)
     return {
       publish(){event('publish',key);batch?.publish()},
       rollback(){event('rollback',key);batch?.rollback()},
       dispose(){event('dispose',key);batch?.dispose()},
       snapshot(){
         const list=batch?.snapshot()
         const saved=event('snapshot',key,list)
         return control?Object.freeze(saved):list
       }
     }
   }})
 }
 // Ring Road adds emitters after the player has settled. Validate the
 // same grid and readiness calls in both arms. Only the full arm owns
 // the renderer, keeps the records or reports a light population.
 let clearGrid
 function nightFixture(adapter,anchor){
   check(owner===night&&control===!adapter,'unexpected night fixture')
   function dispose(){
     if(clearGrid!==dispose)return
     clearGrid=undefined
     run('clearGrid',null,()=>{adapter.dispose()})
   }
   return {...adapter,
     prepare(input){
       check(input&&Object.keys(input).length===1&&Array.isArray(input.records),'unexpected light grid')
       run('grid',input,()=>{adapter.prepare(input)})
       clearGrid=dispose
       return input
     },
     dispose,
     async ready(name){
       check(name==='applied','unexpected night gate')
       // Read the clock at the actual player position in either arm.
       // The full adapter does this while checking the applied revision.
       if(adapter)await adapter.ready(name)
       else await anchor()
       event('nightReady',name)
     }
   }
 }
 function suppressNight({ctx,clock,environment,perception,world,sight,air,flares,presentations,registerCost,registerCapture,
   stream,links,animated,roomResponses,refreshFloors}){
   check(control&&owner===night,'unexpected night control')
   const hidden=new Map()
   effect=(name,value)=>{
     if(name==='invalidate')return environment.invalidate(owner)
     if(name==='notice'){
       const [key,change]=value
       check(listeners.has(key),'missing light subscriber')
       for(const k of ['added','changed','removed'])Object.freeze(change[k])
       listeners.get(key)(Object.freeze(change))
       return
     }
     if(name==='spill'){
       const object=hidden.get(value)?.object??ctx.scene.getObjectByProperty('uuid',value)
       check(object&&animated.get(object)==='spill','unresolved spill')
       if(!hidden.has(value))hidden.set(value,{object,visible:object.visible})
       object.visible=false
       return
     }
     if(name==='room'){
       const [building,level,lit]=value
       for(const r of ctx.rooms.live.values())for(const layer of r.layers??[r]){
         if(layer.l.b.id!==building||layer.level!==level)continue
         const size=roomResponses.get(layer)
         check(size,'missing room light response')
         size.w=lit
         return
       }
       fail('missing room')
     }
     fail('unexpected effect '+name)
   }
   run('create')
   if(stream)ctx.onCleanup(stream.on('ready',()=>{
     const generation=stream.current()
     queueMicrotask(()=>{
       if(!ctx.signal.aborted&&stream.current()===generation)run('refresh')
     })
   }))
   run('fixtures')
   if(stream)ctx.onCleanup(pages(stream))
   arm(ctx,registerCost,clock)
   ctx.onCleanup(registerCapture(owner,nightFixture(undefined,()=>clock.at(ctx.player))))
   const clockChange=({instant,twilight})=>{run('project',[instant,twilight])}
   clockChange(clock.current())
   ctx.onCleanup(clock.subscribe(owner,clockChange))
   ctx.onCleanup(environment.register(owner,'light',(_state,p)=>read(p)))
   ctx.onCleanup(perception.registerScene(e=>e.world===world&&e.revision===0?
     {...sight(),light:p=>environment.at(p).light}:undefined))
   const road=ctx.city.motors.beams,rail=links.get(ctx.city)?.transit?.beams
   for(const b of [road,rail])if(b){
     // A missing shared route enables the legacy beam renderer.
     b.shared={rows:[],road(){},train(){}}
     b.mesh.visible=false
     b.mesh.geometry.setDrawRange(0,0)
     ctx.onCleanup(()=>{b.shared=undefined})
   }
   presentations.set(ctx.city,()=>{
     refreshFloors()
     run('present')
     for(const [id,entry] of hidden){
       let parent=entry.object
       while(parent&&parent!==ctx.scene)parent=parent.parent
       if(!parent){entry.object.visible=entry.visible;hidden.delete(id)}
     }
   })
   ctx.onCleanup(()=>{
     presentations.delete(ctx.city)
     for(const {object,visible} of hidden.values())object.visible=visible
     hidden.clear()
   })
   run('resume')
   air.transport={add:row=>{run('add',row)},illumination:()=>0}
   air.bake()
   flares.visible=false
   ctx.onCleanup(()=>{air.transport=undefined;air.bake();flares.visible=air.twilight.value>.001})
   return {service:publicLights()}
 }
 let count=0
 window.budgetStartup={owner,control,setup,begin,end,run,deliver,event,read,publicAmbient,publicLights,pages,
   suppressAmbient,suppressNight,nightFixture,gate,applied,
   start(){
     check(claimed&&(owner!==ambient||ready),'missing setup or ready')
     event('settled',owner)
   },
   before(i){
     check(i===count,'nonsequential boundary')
     flushStages()
     tick=i
     event('before',i)
   },
   after(i){
     check(tick===i&&count++===i,'incomplete boundary')
     checkClock?.()
     event('after',i)
   },
   finish(ticks){
     if(failure)throw failure
     // Memory measurement drains the capture first. Draw measurement
     // closes it later, so record the same removal before sealing the tape.
     clearGrid?.()
     flushStages()
     check(count===ticks+1&&cursor===rows.length&&!complete,'incomplete replay')
     complete=true
     return record?{rows}:{count:cursor,owner,control}
   }
 }
}
export function startupInit(owner,control,rows){
 return {content:'('+installStartup.toString()+')('+JSON.stringify({owner,control,rows})+')'}
}
