import {settle} from '../../../src/things/capture-harness/browser.mjs'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

export async function coverage({page,reset,laurel,bay,photo,out,tap,time,c,url}){
 const report={}
 await reset(laurel)
 report.parity=await page.evaluate(()=>{
  const q=walk.bicycleQA,results=[]
  function trial(resident,profile,speed,patch,rear,lock,step,hz,actions){
   q.reset()
   if(resident)q.resident(speed,profile)
   else q.place(speed,profile)
   q.pin('bench');q.patches(patch,rear)
   if(lock)walk.cycles.bike.steer=1
   if(step)q.obstacle(1.5,.12)
   for(const [duration,pedal=0,brake=0,steer=0,hop=false,blur=false] of actions){
    if(blur)q.interrupt()
    q.commands({pedal,brake,steer},hop);q.advance(duration,hz)
   }
   return q.trace().filter((r,i,a)=>!i||!a[i-1].fallen).map(({tick,speed,d,gear,rpm,phase,wheels,air,height,fallen,events,offset})=>
    [tick,speed,d,gear,rpm,phase,wheels,air,height,fallen,events,offset])
  }
  function pair(name,actions,{profile='road',speed=5,patch='asphalt',rear=patch,lock=false,step=false,hz=60}={}){
   const run=r=>trial(r,profile,speed,patch,rear,lock,step,hz,actions)
   const player=run(false)
   if(q.read().fallen){
    for(let i=0;i<600&&!q.read().recovered;i++)walk.update(1/60)
    if(!q.read().recovered)throw Error('Player still recovering')
   }
   const npc=run(true)
   const diff=player.findIndex((a,i)=>JSON.stringify(a)!==JSON.stringify(npc[i]))
   if(diff>=0||player.length!==npc.length)throw Error(JSON.stringify({name,diff,a:player[diff],b:npc[diff]}))
   results.push({name,ticks:npc.length,last:npc.at(-1)})
  }
  for(const profile of ['road','cargo'])for(const hz of [30,60,120])pair(profile+hz,[[6,1]],{profile,speed:0,hz})
  for(const patch of ['asphalt','paint','gravel','ice','wetIce'])pair('stop '+patch,[[7,0,1]],{patch})
  for(const patch of ['asphalt','gravel'])pair('coast '+patch,[[1]],{patch})
  pair('mixed',[[1]],{patch:'gravel',rear:'asphalt'})
  for(const patch of ['ice','asphalt']){
   pair('straighten '+patch,[[.1,0,0,1],[.5]],{patch,lock:true})
   pair('hold '+patch,[[.3,0,0,1]],{patch,lock:true})
  }
  const jump=[.1,0,0,0,true]
  pair('step',[jump,[.65]],{step:true});pair('strike',[[.4]],{step:true})
  pair('level',[jump,[.65,0,0,0,true]])
  for(const t of [.1,.2])pair('blur '+t,[[t,0,0,0,true],[.8-t,0,0,0,false,true]])
  return results
 })
 console.log('paired',report.parity.length)
 await reset(laurel)
 await page.evaluate(()=>walk.update(0,true))
 report.live=await page.evaluate(()=>{
  const q=walk.bicycleQA;q.reset()
  const actor=q.resident()
  const {phys}=walk
  const obstacles=[-.57,0,.57].map(d=>{
   const x=830.36+d*Math.sin(2.450673538),z=325.4-d*Math.cos(2.450673538),y=phys.height(x,z)
   return ['outdoor','vehicles','walls','parcels','furniture','coach'].filter(k=>phys[k].blocked(x,y+.04,z,.34,2))
  })
  q.commands({pedal:1,brake:0,steer:0})
  const last=q.advance(1),track=q.track(),closure=q.close()
  q.present()
  return {actor,obstacles,last,track,closure,pose:q.compare()}
 })
 console.log(report.live)
 assert(report.live.closure.invalidated&&report.live.last.d>0&&report.live.track.length===2&&report.live.track.every(x=>x<1.946))
 assert(report.live.pose.rig&&!report.live.pose.student)
 await photo('resident',true)
 report.policy=await page.evaluate(()=>{
  const q=walk.bicycleQA;q.reset();q.resident(5,'rental');q.pin('bench');q.policy(false)
  q.commands({pedal:1,brake:0,steer:0})
  const first=q.advance(1)
  q.commands({pedal:0,brake:0,steer:0})
  const stale=q.suspend(),paused=q.advance(1),ready=q.resume(),current=q.advance(.5)
  const old=q.restart(),last=q.advance(1)
  return {first,stale,paused,ready,current,old,last,census:q.census()}
 })
 const {first,stale,paused,ready,current,old,last,census}=report.policy
 console.log('zone',first.speed,first.charge,paused.tick,current.tick,last.tick,census)
 assert(first.speed>3&&first.charge===100&&!stale&&ready&&paused.tick===120&&paused.d===first.d&&current.tick===180&&!old.accepted)
 assert(census.bindings.length===1&&census.seats.occupants.length===1)
 report.deps=readdirSync('design/wishlist').filter(x=>x.endsWith('.json')).flatMap(x=>JSON.parse(readFileSync('design/wishlist/'+x))).filter(x=>x.deps?.includes('bicycle-riding')).map(x=>x.id)
 const pack=JSON.parse(readFileSync('public/assets/campus.json'))
 report.pack={date:pack.date,tiles:pack.tiles.length,bike:pack.streets.filter(s=>s.type==='bike').length,
  foot:pack.streets.filter(s=>s.type==='foot').length}
 assert.equal(report.deps.length,13)
 assert.equal(report.pack.bike,census.bike);assert.equal(report.pack.foot,census.foot)
 assert.equal(report.pack.tiles,141)
 await photo('policy',true)
 writeFileSync(join(out,'coverage.json'),JSON.stringify(report,null,2))
 await reset(bay)
 await comparisons({page,reset,laurel,bay,photo,out,tap,time,c,url})
}

async function comparisons({page,reset,laurel,bay,photo,out,tap,time,c,url}){
 const results={}
 for(const [site,pose] of [['bay',bay],['laurel',laurel]]){
  await reset(pose)
  for(const stage of ['rest','mount','settled']){
   if(stage==='mount'){
    if(site==='bay')for(let i=0;i<3;i++)await tap('r',10)
    else {await time(30);await page.evaluate(()=>walk.bicycleQA.place())}
   }
   if(stage==='settled')await time(30)
   const name=site+'-'+stage
   await photo(name)
   for(const wide of [false,true]){
    const result=await page.evaluate(({wide,pose})=>{
     const {chase,renderer,phys,cycles}=walk,cam=chase.camera,gl=renderer.getContext()
     const [x,z]=pose,y=phys.height(x,z)
     walk.update(0,true)
     if(wide){cam.position.set(x,y+12,z+6);cam.lookAt(x,y,z);cam.updateMatrixWorld()}
     function draw(mode){
      walk.groundQA.flightMode(mode)
      walk.render()
      const pixels=new Uint8Array(960*600*4)
      gl.readPixels(0,0,960,600,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      const {calls,triangles}=renderer.info.render
      return {pixels,cost:[calls,triangles,renderer.info.memory.textures]}
     }
     draw('auto')
     const a=draw('auto'),b=draw('full')
     walk.groundQA.flightMode('auto')
     let max=0,count=0
     for(let i=0;i<a.pixels.length;i++)if(i%4!==3){
      const delta=Math.abs(a.pixels[i]-b.pixels[i])
      max=Math.max(max,delta);if(delta>1)count++
     }
     return {max,count,a:a.cost,b:b.cost,mounted:cycles.mounted}
    },{wide,pose})
    console.log(name,wide,result);results[name+wide]=result
    assert.equal(result.mounted,stage!=='rest')
    assert.equal(result.count,0)
   }
  }
 }
 await reset(bay)
 results.performance=[]
 for(const enabled of [false,true]){
  await page.evaluate(()=>localStorage.clear())
  await page.goto(url+(enabled?'':'&without-bicycle'))
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&
   getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
  await page.evaluate(settle,{...c,wait:['ground-surfaces/ready']})
  results.performance.push(await page.evaluate(async({laurel,bay,enabled})=>{
   if(!!walk.bicycleQA!==enabled)throw Error('Service switch')
   for(const pose of [laurel,bay]){
    if(!await walk.go(...pose))throw Error('visit')
    await walk.groundQA.settled();await __take.drain()
   }
   const {renderer,chase,p}=walk,gl=renderer.getContext(),pixel=new Uint8Array(4),times=[]
   walk.update(0,true)
   chase.camera.position.set(p.x,p.y+12,p.z+6);chase.camera.lookAt(p.x,p.y,p.z);chase.camera.updateMatrixWorld()
   for(let i=0;i<25;i++){
    const start=nativeNow()
    walk.render();gl.readPixels(480,300,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=5)times.push(nativeNow()-start)
   }
   const {calls,triangles}=renderer.info.render
   times.sort((a,b)=>a-b)
   return {enabled,times,median:times[9],p95:times[18],cost:[calls,triangles,renderer.info.memory.textures]}
  },{laurel,bay,enabled}))
 }
 console.log(results.performance)
 writeFileSync(join(out,'comparison.json'),JSON.stringify(results,null,2))
 const [a,b]=results.performance
 assert.deepEqual(a.cost,b.cost)
 assert(b.median<=a.median+Math.max(2,.1*a.median))
}
