import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {measure} from './fleet.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'

// Run the two worlds consecutively. The seed, preroll and draw history are
// identical. Only the second world receives the independent remote prefix.
export async function trafficReplay(browser,url,out,config,budget=false){
 const epoch=Date.parse(config.when),errors=[]
 const json=(k,v)=>writeFileSync(resolve(out,k+'.json'),JSON.stringify(v))
 async function take(name,samples){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',reducedMotion:'no-preference'})
  const frames=[],images=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  page.setDefaultTimeout(90000)
  let timer
  try{
   await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
   await page.addInitScript(prime,config)
   await page.goto(url+'?qa')
   await page.waitForFunction(()=>window.walk?.cityServices&&walk.things.ready&&walk.navigation.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
   await page.evaluate(settle,config)
   await page.evaluate(async({epoch,samples})=>{
    const {traffic:t,sound,cityServices:city}=walk
    await Promise.all([...walk.rooms.live.values()].map(r=>r.ready))
    await __take.drain()
    sound.enable(true)
    await sound.engine.ready
    walk.update(0,true);walk.render()
    const d=t.cars.find(q=>q.id===61),lane=d.lane,base=d.s
    const pose=s=>{const [x,z]=lane.at(s);return {x,z,support:'lane:8'}}
    const report=(q,tick)=>({tick,instant:epoch+Math.round(tick*1000/30),pose:{...pose(q.s),x:q.x,z:q.z,y:q.y},
     metres:q.s-base,speed:q.velocity,yaw:q.a,wheel:q.wheel,brake:q.brake,braking:q.braking})
    const choices=[]
    const rng=t.rng
    t.rng=()=>{const value=rng();choices.push(value);return value}
    window.run={d,base,choices,report}
    if(!samples)return
    // The prefix uses surveyed pieces of the actual drive in its own clock
    // and navigation instance. Its only progress input is the recorded arc.
    const end=880,dist=[base,...lane.dist.filter(x=>x>base&&x<end),end]
    const edges=dist.slice(1).map((s,i)=>({
     id:'drive8.'+i,row:8,start:dist[i],end:s,a:lane.at(dist[i]),b:lane.at(s),
     limit:15,support:'lane:8',kind:'drive',surface:'asphalt',width:3.2,oneWay:true
    }))
    const {generation}=await city.reset({epoch,edges,observer:pose(end),recorded:true})
    const profile={mode:'drive',pace:15,role:'police',length:d.half*2}
    const owner='Region',unit='car61'
    const adapter={
     stageLive(){
      return {publish({state}){
       if(t.cars.includes(d)||state.authority!=='live')throw Error('Duplicate traffic publication')
       // Keep the original full-detail body, lane, matrix, driver identity,
       // colliders, generator state and road sound channel.
       Object.assign(d,{x:state.pose.x,y:state.pose.y,z:state.pose.z,s:state.lane,
        velocity:state.speed,a:state.yaw,...state.motion})
       t.cars.splice(run.slot,0,d)
       run.detach=city.guideVehicle(walk.navigation.service,d,run.handle)
      },refresh(){},dispose(){}}
     },
     snapshotLive(_g,tick){return report(d,tick)},
     releaseLive(){
      run.detach?.()
      const i=t.cars.indexOf(d)
      if(i>=0)t.cars.splice(i,1)
     }
    }
    city.register(owner,{generation,source:'traffic',coverage:['Waterloo'],units:[{id:unit,vehicle:'vehicle61',
     crew:['driver61'],seats:1,capacity:0,kind:'police',pose:pose(base),profile}]},adapter)
    city.order({id:'replay',unit,owner,generation,sequence:1,issued:epoch,earliest:epoch,priority:1,calls:[{id:'end',pose:pose(end)}]})
    await city.drain()
    for(let i=0;i<=20;i++){
     if(i)city.advanceTo(Math.round(1000*i/30))
     if(!city.body(unit,report(samples[i],i),true))throw Error('Rejected remote sample '+i)
    }
    run.prefix=city.trace(unit)
   },{epoch,samples})
   for(let i=0;i<=30;i++){
    const row=await Promise.race([page.evaluate(async({i,second})=>{
     const {d,choices}=run,{traffic:t,cityServices:city}=walk
     if(i)walk.update(1/30)
     if(second&&i===20){
      // Until here the normal seeded world is hidden, including its sound
      // output. Bind before exposing the first frame, without an extra tick.
      const nav=walk.navigation.service
      const [x,z]=d.lane.at(1100)
      run.handle=nav.plan({actor:'handoff61',trip:'replay',vehicle:'vehicle61',departure:nav.elapsed,
       start:{x:d.x,z:d.z,support:'lane:8'},goal:{x,z,support:'lane:8'},profile:{mode:'drive',pace:18,length:d.half*2,role:'police'}})
      if(!await run.handle.result)throw Error('No guided lane route')
      run.slot=t.cars.indexOf(d);t.cars.splice(run.slot,1)
      await city.transfer('enter','car61');await city.drain()
     }
     if(second&&i>20)city.step(Math.round(1000*i/30),i)
     const {matrix,lane,pass,...state}=d
     const vehicles=t.cars.map(q=>[q.id,q.lane.index,q.s,q.x,q.y,q.z,q.a,q.velocity,q.brake,q.wheel])
     const people=walk.crowd.selected.map(q=>[q.id,q.x,q.y,q.z,q.a,q.action])
     return {state:{...state,matrix:matrix.toArray(),pass:pass?.side,lane:lane.index},
      vehicles,people,keys:[...walk.controls.keys],choices:choices.splice(0),seed:__take.seed,
      drivers:t.cars.filter(q=>q.id===61).length,visible:t.visible.filter(q=>q.id===61).length,
      guidance:t.guidance.has(d),sound:walk.sound.engine.cars.map(u=>u.driver),
      prefix:second&&i===20?run.prefix:undefined,service:second&&i>=20?city.trace('car61'):undefined}
    },{i,second:!!samples}),new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('Traffic timeout '+i)),90000))])
    clearTimeout(timer);frames.push(row)
    if(i===0||i===20||i===30)for(const wide of [false,true]){
     const frame=await page.evaluate(({wide,full})=>{
      const {chase,renderer}=walk,cam=chase.camera,save=cam.clone(),seed=__take.seed
      try{
       if(wide){cam.position.set(508,22,-265);cam.rotation.set(-.45,2.08,0,'YXZ')}
       window.courtDetail.full=full
       cam.updateMatrixWorld();walk.render()
       const {calls,triangles}=renderer.info.render
       return {calls,triangles,png:renderer.domElement.toDataURL().split(',')[1]}
      }finally{cam.copy(save);cam.updateMatrixWorld();__take.seed=seed;window.courtDetail.full=false}
     },{wide,full:!samples})
     const file=name+'-'+i+(wide?'-wide':'-close')+'.png'
     writeFileSync(resolve(out,file),Buffer.from(frame.png,'base64'))
     images.push({file,calls:frame.calls,triangles:frame.triangles})
    }
   }
   if(budget&&!samples)await measure(page,epoch,json)
   const recovery=samples&&await page.evaluate(async()=>{
    const {cityServices:city,chase,traffic}=walk
    const yaw=chase.camera.rotation.y
    chase.camera.rotation.y+=Math.PI;walk.render()
    const turned=city.trace('car61')
    chase.camera.rotation.y=yaw
    await city.transfer('leave','car61')
    walk.update(0,true)
    const left=city.trace('car61')
    const retained={visible:traffic.visible.filter(d=>d.id===61).length,
     audio:walk.sound.engine.cars.filter(u=>u.driver===61).length,guidance:traffic.guidance.has(run.d)}
    const count=traffic.cars.filter(q=>q.id===61).length
    await city.restart()
    return {turned,left,count,retained,reloaded:city.trace('car61')}
   })
   if(recovery){
    // Resume free roam in the real world with the test controller removed.
    const before=await page.evaluate(()=>walk.info())
    await page.keyboard.down('w')
    try{await page.evaluate(()=>{for(let i=0;i<15;i++)walk.update(1/30)})}
    finally{await page.keyboard.up('w')}
    const after=await page.evaluate(()=>{
     walk.update(1/30);walk.render()
     return {player:walk.info(),cars:walk.traffic.cars.filter(d=>d.id===61).length,held:[...walk.controls.keys]}
    })
    const distance=Math.hypot(before.x-after.player.x,before.z-after.player.z)
    recovery.walk={before,after,distance}
    assert(distance>.1&&after.cars===0&&!after.held.length,'Free roam recovery')
   }
   json(name,{frames,images,recovery,errors})
   return {frames,images,recovery}
  }finally{clearTimeout(timer);await page.close()}
 }
 const reference=await take('continuous')
 console.log('Continuous car 61',reference.frames[20].state.s,reference.frames[30].state.s)
 const result=await take('handoff',reference.frames.slice(0,21).map(f=>f.state))
 assert.deepEqual(errors,[])
 const near=(a,b)=>assert(Math.abs(a-b)<=.001,a+' expected '+b)
 const comparison=[]
 for(const [i,{file}] of result.images.entries()){
  const pixels=async f=>{
   const ctx=createCanvas(960,540).getContext('2d')
   ctx.drawImage(await loadImage(resolve(out,f)),0,0)
   return ctx.getImageData(0,0,960,540).data
  }
  const a=await pixels(file),b=await pixels(reference.images[i].file)
  let bad=0,max=0
  for(let j=0;j<a.length;j+=4){
   const delta=Math.max(...[0,1,2].map(k=>Math.abs(a[j+k]-b[j+k])))
   if(delta>1)bad++
   max=Math.max(max,delta)
  }
  comparison.push({file,bad,max})
 }
 json('pixels',comparison)
 console.log(comparison)
 assert(comparison.every(x=>x.bad===0))
 for(const [i,f] of result.frames.entries()){
  const r=reference.frames[i]
  assert.equal(f.drivers,1);assert.equal(f.visible,1)
  assert.equal(f.guidance,i>=20)
  for(const k of ['people','choices','keys','sound','seed'])assert.deepEqual(f[k],r[k],k+' at '+i)
  // The packed hold subtracts half-length before arc progress. Traffic
  // subtracts progress first. Permit only roundoff on the enrolled car.
  const others=f=>f.vehicles.filter(([id])=>id!==61)
  assert.deepEqual(others(f),others(r),'ambient vehicles at '+i)
  for(const k of Object.keys(r.state)){
   const a=f.state[k],b=r.state[k]
   if(typeof b==='number')assert(Math.abs(a-b)<1e-9,k+' at '+i)
   else assert.deepEqual(a,b,k+' at '+i)
  }
  if(i<20)continue
  assert.equal(f.service.state.authority,'live')
  assert.equal(f.service.stats.service.live,1)
  const q=f.service.state
  for(const [a,b] of [[q.speed,r.state.velocity],[q.yaw,r.state.a],[q.motion.wheel,r.state.wheel],
   [q.motion.brake,r.state.brake],[q.lane,r.state.s],[q.pose.x,r.state.x],[q.pose.z,r.state.z]])near(a,b)
  assert.equal(q.motion.braking,r.state.braking)
 }
 for(const [i,x,v] of [[20,854.086406,10.350695],[30,857.415463,9.626622]]){
  const {state,sound}=reference.frames[i]
  near(state.s,x);near(state.velocity,v)
  assert.equal(sound.filter(d=>d===61).length,1)
 }
 const {turned,left,count,reloaded}=result.recovery
 assert.equal(result.frames[20].prefix.state.authority,'remote')
 assert.equal(turned.state.authority,'live')
 assert.equal(count,0)
 assert.deepEqual(result.recovery.retained,{visible:0,audio:0,guidance:false})
 for(const q of [left,reloaded]){
  assert.equal(q.state.authority,'remote')
  near(q.state.lane,857.415463);near(q.state.speed,9.626622)
  assert.equal(q.events.filter(e=>e.event==='arrived').length,0)
 }
 assert.deepEqual(left.state.motion,reloaded.state.motion)
 console.log('Traffic replay passed')
}
