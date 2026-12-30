// These functions execute in the isolated game document via Playwright.
export function prime(c){
 let seed=c.seed,elapsed=0
 const epoch=Date.parse(c.when),NativeDate=Date
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 window.Date=class extends NativeDate{
  constructor(...args){super(...(args.length?args:[epoch+elapsed]))}
  static now(){return epoch+elapsed}
 }
 performance.now=()=>elapsed
 Object.defineProperty(Event.prototype,'timeStamp',{get:()=>elapsed})
 // Moving the test cursor for hit testing is not relative look input.
 window.addEventListener('mousemove',e=>e.stopImmediatePropagation(),true)
 localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:c.sky,minute:+c.when.slice(11,13)*60 + +c.when.slice(14,16)}))
 // The selected sky controls today's rain. The ground also reads the past
 // fortnight from the world's forecast, normally seeded outside Math.random.
 const key='waterloo.thing.1.weather-system'
 if(localStorage.getItem(key)===null){
  const seed=c.fixtures?.['weather-system']?.seed??c.seed
  localStorage.setItem(key,JSON.stringify({version:1,data:{model:1,seed}}))
 }
 const timers=new Map()
 let next=1
 window.setTimeout=(fn,delay=0,...args)=>{
  const id=next++
  timers.set(id,{at:elapsed+delay,fn:()=>fn(...args)})
  return id
 }
 window.clearTimeout=id=>timers.delete(id)
 // Complete concurrent asset reads together, in URL order, before passing them to loaders.
 const fetch=window.fetch.bind(window),pending=new Set()
 let loading,finish,failed
 Object.defineProperty(window,'captureLoads',{set(manager){
  manager.onStart=()=>{loading=new Promise(resolve=>{finish=resolve})}
  manager.onLoad=()=>{loading=null;finish()}
  manager.onError=url=>{failed=url}
 }})
 let batch=[]
 function flush(){
  const jobs=batch
  batch=[]
  Promise.all(jobs.map(j=>j.result)).then(results=>{
   for(const {i} of jobs.map(({url},i)=>({url,i})).sort((a,b)=>a.url<b.url?-1:a.url>b.url?1:0)){
    const job=jobs[i],result=results[i]
    pending.delete(job)
    if(result.error)job.reject(result.error)
    else job.resolve(result.response)
   }
  })
 }
 window.fetch=(input,options)=>new Promise((resolve,reject)=>{
  const url=input.url??String(input)
  const result=fetch(input,options).then(async r=>{
   const bytes=await r.arrayBuffer()
   return {response:new Response(bytes,{headers:r.headers,status:r.status,statusText:r.statusText})}
  }).catch(error=>({error}))
  const job={url,resolve,reject,result}
  pending.add(job)
  if(!batch.length)queueMicrotask(flush)
  batch.push(job)
 })
 document.addEventListener('webglcontextlost',()=>{throw Error('Lost WebGL context')},true)
 window.__take={
  get seed(){return seed},
  set seed(value){seed=value},
  async rooms(){
   // A view through a shop window can open rooms during the draw itself.
   // Wait for the first display and light map before sampling another view.
   const ready=[]
   for(const base of walk.rooms.live.values()){
    if(base.layers)for(const r of base.layers)ready.push(r.ready)
    else ready.push(base.ready)
   }
   await Promise.all(ready)
  },
  async drain(){
   await this.rooms()
   while(loading||pending.size||walk.terrain.pending.size){
    await Promise.all([loading,...walk.terrain.pending.values(),...Array.from(pending,j=>j.result)])
   }
   await window.ambientQA?.drain?.()
   if(failed)throw Error('Asset failed: '+failed)
   await document.fonts.ready
  },
  advance(tick){
   elapsed=tick*1000/60
   for(const [id,t] of timers)if(t.at<=elapsed&&timers.delete(id))t.fn()
   walk.advance()
  },
  starts:new WeakMap(),
  animations(tick){
   for(const a of document.getAnimations()){
    if(!this.starts.has(a))this.starts.set(a,tick)
    a.pause()
    a.currentTime=(tick-this.starts.get(a))*1000/60
   }
  }
 }
}
export async function settle(c){
 const {terrain,controls,waterloo,renderer,lens}=walk
 walk.freeze()
 controls.clear()
 await document.fonts.ready
 const minute=Number(c.when.slice(11,13))*60+Number(c.when.slice(14,16))
 waterloo.set({sky:c.sky,minute})
 const {year,month,day,offset}=waterloo.value
 if(waterloo.value.minute!==minute||waterloo.value.sky!==c.sky||
   Date.UTC(year,month-1,day,0,minute-offset)!==Date.parse(c.when))throw Error('Wrong conditions '+c.when)
 if(renderer.getPixelRatio()!==1){renderer.setPixelRatio(1);lens.resize(renderer)}
 if(!await walk.go(...c.pose))throw Error('Destination rejected')
 await terrain.loadStart(c.pose[0],c.pose[1],410)
 const observers=new Map()
 __take.observers=observers
 __take.region=async(id,x,z)=>{
  const local=terrain.near(x,z).every(([i,j])=>!terrain.all.has(i+'_'+j)||terrain.ground.pages.has(i+'_'+j))
  let slot=observers.get(id)
  if(local){
   if(slot){slot.session.stop();slot.tiles.group.removeFromParent();observers.delete(id)}
   await terrain.loadStart(x,z,410)
   return
  }
  if(!slot){
   const session=await capture.observer({x,z})
   const tiles=new terrain.constructor({tiles:[...terrain.all]},session.ground,terrain.gfx)
   session.bind(tiles)
   tiles.group.visible=false
   terrain.group.parent.add(tiles.group)
   const arch=new walk.arch.constructor(walk.plan,walk.gfx,c.device==='phone')
   const site=Object.create(walk.site)
   site.cells=new Map([...walk.site.cells].map(([k,v])=>[k,{...v,obj:undefined}]))
   site.group=new terrain.group.constructor()
   tiles.group.add(arch.group,site.group)
   slot={tiles,session,arch,site}
   observers.set(id,slot)
  }
  await slot.session.move({x,z})
  await slot.tiles.loadStart(x,z,410)
  slot.tiles.update(x,z)
  const pages=terrain.ground.pages
  try{
   terrain.ground.pages=slot.session.ground.pages
   slot.arch.update(x,z,true)
   slot.site.updateCells(x,z)
  }finally{terrain.ground.pages=pages}
 }
 __take.close=()=>{
  for(const v of c.cameras??[])lens.exposure?.forget(v.id)
  for(const {session,tiles} of observers.values()){session.stop();tiles.group.removeFromParent()}
 }
 if(c.level!==undefined)capture.level(c.level)
 const fixtures=await capture.prepare(c.fixtures??{},c.seed)
 await __take.drain()
 walk.update(0,true)
 await capture.ready(c.wait)
 // A worker can finish between two observer draws. Publish the initial
 // lighting page before tick zero unless the case drives a fault itself.
 const ambient='ambient-light-and-occlusion'
 if(window.ambientQA&&!c.wait.some(g=>g.startsWith(ambient+'/'))&&!c.fixtures?.[ambient]?.fault){
  const seed=__take.seed
  try{await capture.ready([ambient+'/applied'])}finally{__take.seed=seed}
 }
 await __take.drain()
 // A live warmup is not a ninth camera in an eight-observer take.
 lens.exposure?.cut()
 const {x,y,z,blocked,yaw,pitch}=walk.info()
 if(blocked||!Number.isFinite(y)||Math.hypot(x-c.pose[0],z-c.pose[1])>.1)throw Error('Obstructed or displaced pose')
 const level=walk.rooms.active?.level??'ground'
 if(c.level!==undefined&&c.level!=='ground'&&String(level)!==c.level)throw Error('Unresolved level '+c.level)
 return {fixtures,x,y,z,level,heading:walk.p.heading,yaw,pitch,minute,sky:c.sky,offset,
  graphics:renderer.getContext().getParameter(renderer.getContext().RENDERER)}
}
export async function boundary({tick,views}){
 const {p,chase,traffic,crowd,waterloo,controls,life}=walk
 // A WASD press or scene click after the previous sample can request a
 // browser lock. Let Controls receive the result before presenting the next
 // camera pose. The game clock (including its timers) is frozen here.
 if(controls.pointerState()==='pending'){
  const deadline=AbortSignal.timeout(1000)
  await new Promise((resolve,reject)=>{
   const wait=new AbortController()
   function settled(){
    const pending=controls.pointerState()==='pending'
    if(pending&&!deadline.aborted)return
    wait.abort()
    if(pending)reject(Error('Pointer lock still pending before tick '+tick))
    else resolve()
   }
   document.addEventListener('pointerlockchange',settled,{signal:wait.signal})
   document.addEventListener('pointerlockerror',settled,{signal:wait.signal})
   deadline.addEventListener('abort',settled,{signal:wait.signal})
  })
 }
 if(tick)__take.advance(tick)
 await capture.region()
 await __take.drain()
 __take.animations(tick)
 const {sky,year,month,day,minute,offset}=waterloo.value
 const actors={
  people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
  traffic:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity]),
  seed:__take.seed
 }
 const {x,y,z,heading,moving,running,grounded,swimming,elapsed}=p
 const cameras=Object.create(null),seed=__take.seed
 for(const v of views){
  const cam=chase.camera.clone()
  if(v.type==='follow'){
   const origin=v.target==='player'?[x,y,z]:capture.target(v.target)
   v.at=origin.map((n,i)=>n+v.offset[i])
  }
  if(v.at){
   const frame=v.track?.findLast(f=>f[0]<=tick)
   if(frame)v.angles=frame.slice(1)
   await __take.region(v.id,v.at[0],v.at[2])
   cam.position.fromArray(v.at)
   cam.rotation.set(-v.angles[1],v.angles[0],0,'YXZ')
   Object.assign(cam,{fov:56,near:.052,far:1250,zoom:1})
   cam.updateProjectionMatrix()
  }
  cameras[v.id]={at:cam.position.toArray(),angles:v.angles,rotation:cam.quaternion.toArray(),projection:cam.projectionMatrix.toArray()}
 }
 await __take.drain()
 __take.seed=seed
 const activity=life.motion??(life.seat?'seated':p.mantle?'climbing':swimming?'swimming':!grounded?'airborne':running?'running':moving?'walking':'idle')
 return {tick,player:{x,y,z,activity,heading,moving,running,grounded,swimming,elapsed,yaw:chase.yaw,pitch:chase.pitch},
  held:[...controls.keys],environment:{sky,year,month,day,minute,offset},actors,cameras,...capture.observe(tick)}
}
export function draw({view,tick,control}){
 const {chase,woods,gfx,renderer,terrain,atmosphere}=walk
 const seed=__take.seed
 const lens=walk.lens,drawScene=lens.draw,prior=lens.presentation
 let draws=0
 const cam=chase.camera,original=cam.clone(),target=renderer.getRenderTarget()
 // Restore the exact cached player tree selection, including its normal refresh cadence.
 const trees=[]
 if(view.at)woods.group.traverse(mesh=>{
  if(mesh.isInstancedMesh)trees.push([mesh,mesh.count,mesh.visible,mesh.instanceMatrix.array.slice(0,16*mesh.count),mesh.instanceColor?.array.slice(0,3*mesh.count)])
 })
 const remote=__take.observers.get(view.id)?.tiles
 const layers=[terrain.group,walk.arch.group,walk.site.group,walk.grass.mesh]
 const saved=layers.map(o=>o.visible)
 const visibility=Array.from(terrain.tiles.values(),t=>[t.mesh,t.mesh.visible])
 function refresh(x,z){
  gfx.sky.position.copy(cam.position)
  woods.update(x,z,cam)
  atmosphere.view(renderer,cam,true)
 }
 try{
  if(view.at){
   if(remote){
    for(const o of layers)o.visible=false
    remote.group.visible=true

   }
   cam.position.fromArray(view.at)
   cam.rotation.set(-view.angles[1],view.angles[0],0,'YXZ')
   Object.assign(cam,{fov:56,near:.052,far:1250,zoom:1})
   cam.updateProjectionMatrix()
   const keys=new Set(terrain.near(cam.position.x,cam.position.z).map(([i,j])=>i+'_'+j))
   for(const [key,t] of terrain.tiles)t.mesh.visible=keys.has(key)
   refresh(cam.position.x,cam.position.z)
  }else __take.animations(tick)
  lens.presentation={id:view.id,seconds:tick/60,primary:!view.at}
  lens.draw=function(...args){draws++;return drawScene.apply(this,args)}
  walk.render()
  if(draws!==1)throw Error('Expected one lens draw, received '+draws)
  const {calls,triangles}=renderer.info.render
  return {calls,triangles,draws,png:!control&&view.at?renderer.domElement.toDataURL().split(',')[1]:null}
 }finally{
  lens.draw=drawScene
  lens.presentation=prior
  if(view.at){
   if(remote){
    layers.forEach((o,i)=>o.visible=saved[i])
    remote.group.visible=false

   }
   cam.copy(original)
   for(const [mesh,visible] of visibility)mesh.visible=visible
   for(const [mesh,count,visible,matrices,colors] of trees){
    mesh.count=count;mesh.visible=visible
    mesh.instanceMatrix.array.set(matrices);mesh.instanceMatrix.needsUpdate=true
    if(colors){mesh.instanceColor.array.set(colors);mesh.instanceColor.needsUpdate=true}
   }
   gfx.sky.position.copy(cam.position)
   atmosphere.view(renderer,cam,true)
   renderer.setRenderTarget(target)
  }
  __take.seed=seed
 }
}
