import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {workChecks} from './work.mjs'
import {trafficReplay} from './traffic.mjs'
import {survey,avenue} from './audit.mjs'

const [flag,m,opt,path]=process.argv.slice(2)
assert(flag==='--through'&&['1','2','3'].includes(m)&&opt==='--out'&&path)
const out=resolve(path)
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const corridor=survey(out)
const near=(actual,expected)=>assert(Math.abs(actual-expected)<=.001,actual+' expected '+expected)
const when='2026-12-19T10:00:00-05:00',epoch=Date.parse(when)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',reducedMotion:'no-preference'})
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const config={seed:12345,when,wait:[],sky:'Clear',pose:[492,-259,2.22,.14]}
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(prime,config)
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk?.cityServices&&walk.things.ready&&walk.navigation.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  })
  async function evaluate(fn,arg){
   let timer
   try{return await Promise.race([page.evaluate(fn,arg),new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('Replay timeout')),90000))])}
   finally{clearTimeout(timer)}
  }
  const base=await evaluate(settle,config)
  const setup=await evaluate(async()=>{
   await Promise.all([...walk.rooms.live.values()].map(r=>r.ready));await __take.drain()
   walk.update(0,true);walk.render();await __take.drain()
   return {info:walk.info(),eye:walk.chase.camera.position.toArray(),points:[850,860,870].map(s=>walk.traffic.lanes[9].at(s))}
  })
  assert(!setup.info.wet&&!setup.info.blocked&&!setup.info.inside)
  near(setup.info.y,10.605)
  setup.eye.forEach((v,i)=>near(v,[495.825544,12.661784,-261.903391][i]))
  // Compare against an unmodified live-page quote before isolating the test
  // hold at 860 m. The real traffic stop is farther down University Avenue.
  setup.liveRoute=await evaluate(async()=>{
   const at=s=>{const [x,z]=walk.traffic.lanes[9].at(s);return {x,z,support:'lane:9'}}
   const nav=walk.navigation.service
   const r=await nav.quote({actor:'city-survey',trip:'original',start:at(850),goal:at(870),
    profile:{mode:'drive',pace:5,role:'police'},departure:nav.elapsed})
   return r&&{metres:r.metres,holds:r.sections.filter(e=>e.gate).map(e=>e.start)}
  })
  near(setup.liveRoute.metres,20);near(setup.liveRoute.holds[0],868.434)
  const method=(name,...args)=>evaluate(([name,args])=>walk.cityServices[name](...args),[name,args])
  const frames=[],references=new Map()
  const json=(name,value)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(value,null,2))
  json('setup',{setup,base,corridor})
  let take
  async function capture(label,pending=false){
   if(!pending)await method('drain')
   const data=await method('trace','cruiser')
   const images=[]
   for(const wide of [false,true]){
    const view=await evaluate(wide=>{
     const {chase,renderer}=walk,cam=chase.camera,save=cam.clone(),seed=__take.seed
     try{
      if(wide){cam.position.set(508,22,-265);cam.rotation.set(-.45,2.08,0,'YXZ')}
      cam.updateMatrixWorld();walk.render()
      const {calls,triangles}=renderer.info.render
      return {calls,triangles,eye:cam.position.toArray(),jpg:renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]}
     }finally{cam.copy(save);cam.updateMatrixWorld();__take.seed=seed}
    },wide)
    const file=take+'-'+label+(wide?'-wide':'-close')+'.jpg'
    writeFileSync(resolve(out,file),Buffer.from(view.jpg,'base64'))
    if(!references.has(wide))references.set(wide,view.jpg)
    const unchanged=references.get(wide)===view.jpg
    delete view.jpg;images.push({file,unchanged,...view})
   }
   console.log(take,label,data.state.status,data.state.metres,data.state.reason,images.map(i=>i.unchanged))
   frames.push({take,label,data,images});json('trace',frames)
   assert.deepEqual(errors,[]);assert.equal(data.stats.reads,0);assert.equal(data.stats.live.remote,0)
   return data
  }
  async function start(name,r,closed=false,pointProbe=false){
   take=name
   const {generation,now,service}=await method('reset',{epoch,edges:r.edges,observer:r.goal,pointProbe})
   assert.equal(now,0);assert.equal(service.remote,0)
   const owner='Region',unit='cruiser'
   const {a,b}=r.edges[0],yaw=Math.atan2(a[0]-b[0],a[1]-b[1])
   const [registered]=await method('register',owner,{generation,source:'CentralDivision',coverage:['Kitchener','Waterloo'],
    units:[{id:unit,vehicle:'car',kind:'police',crew:['driver'],seats:4,capacity:1,...name==='transfer'?{passengers:['rider'],load:['parcel']}:{},yaw,pose:r.start,profile:{mode:'drive',pace:r.pace,role:'police'}}]})
   assert.deepEqual(registered.pose,r.start);near(registered.yaw,yaw);assert.equal(registered.status,'idle')
   if(closed)await method('gate','signal',false)
   const order={id:'dispatch',owner,generation,unit,issued:epoch,earliest:epoch,sequence:1,priority:1,calls:[{id:'attendance',pose:r.goal,...r.via?{via:r.via}:{}}]}
   await capture('setup')
   assert.equal(await method('order',order),'dispatch')
   assert.equal(await method('order',order),'dispatch')
   return capture('accepted')
  }
  const go=async ms=>{const r=await method('advanceTo',ms);assert.equal(r.reached,epoch+ms);return capture(ms)}
  const drive=async ms=>{
   const r=await method('step',ms,ms)
   assert.equal(r.reached,epoch+ms)
   const state=await capture(ms)
   assert(state.stats.confirmed>0)
   return state
  }
  const events=(r,name)=>r.events.filter(e=>e.event===name).map(e=>e.instant-epoch)
  const at=(r,d,x,z)=>{near(r.state.metres,d);near(r.state.pose.x,x);near(r.state.pose.z,z)}
  const initial=await start('central',corridor)
  near(initial.state.remaining,3287.538634);near(initial.state.speed,10);assert.equal(initial.state.eta,epoch+328754)
  const before=await method('advanceTo',328754,true)
  assert.equal(before.reached,epoch+328754)
  assert.deepEqual((await method('trace','cruiser')).state,initial.state)
  const ten=await go(10000)
  at(ten,100,4675.375170,1955.532157);assert.equal(ten.state.row,6754)
  for(const [s,row] of [[212,1575],[213,1576]]){
   const r=await go(s*1000);near(r.state.metres,s*10);assert.equal(r.state.row,row)
  }
  const end=await go(300000)
  at(end,3000,2608.288363,232.505598);near(end.state.remaining,287.538634)
  assert.deepEqual(events(await go(328753),'arrived'),[])
  const arrived=await go(328754)
  assert.deepEqual(events(arrived,'arrived'),[328754])
  at(arrived,3287.538634,2409.942989,26.393324)
  await start('single',corridor)
  assert.deepEqual((await go(328754)).events,arrived.events)
  const lane=avenue(setup.points)
  for(const cancel of [false,true]){
   const r=await start(cancel?'cancel':'wait',lane,true)
   assert.deepEqual(events(r,'departed'),[0])
   const waiting=await go(2000)
   assert.equal(waiting.state.status,'waiting');near(waiting.state.speed,0)
   at(waiting,10,486.923857,-245.703971)
   const four=await go(4000)
   near(four.state.metres,10)
   if(cancel){
    assert(await method('cancel','Region','dispatch',four.state.revision))
    await capture('cancelled')
   }
   await go(5000);await method('gate','signal',true)
   const released=await capture('grant')
   near(released.state.metres,10)
   const result=await go(7000)
   assert.deepEqual(events(result,'arrived'),cancel?[]:[7000])
   assert.deepEqual(events(result,'resumed'),cancel?[]:[5000])
   near(result.state.metres,cancel?10:20)
   assert.equal(result.stats.service.reservations,0)
  }
  await start('replan',lane)
  near((await go(1000)).state.lane,855)
  await method('change',[{id:'exit',closed:true}])
  const failed=await capture('closed')
  assert.deepEqual(events(failed,'invalidated'),[1000]);assert.deepEqual(events(failed,'failed'),[1000])
  assert.equal(failed.state.reason,'unreachable');near(failed.state.lane,855)
  assert.deepEqual(events(await go(3000),'arrived'),[])
  await method('change',[]);await method('hold')
  assert(await method('retry','dispatch',failed.state.revision))
  await page.waitForFunction(()=>walk.cityServices.stats().held)
  assert.equal((await capture('held',true)).state.status,'planning')
  await method('change',[{id:'exit',limit:5}])
  await page.waitForFunction(()=>walk.cityServices.trace('cruiser').state.status==='moving')
  near((await capture('retry-start',true)).state.lane,855)
  await method('advanceTo',6000)
  assert.deepEqual(events(await capture('before-stale',true),'arrived'),[6000])
  await method('release')
  const final=await capture('retry')
  assert.deepEqual(events(final,'arrived'),[6000]);near(final.state.lane,870)
  assert.deepEqual(events(final,'departed'),[0,3000]);assert.equal(final.stats.service.lateDiscards,1)
  assert.equal(final.stats.nav.handles,0)
  const gap=await start('gap',{...corridor,edges:corridor.edges.filter(e=>e.row!==1576)})
  assert.equal(gap.state.reason,'unreachable')
  assert.deepEqual(events(await go(328754),'arrived'),[])
  if(m!=='1'){
   for(const blocked of [false,true]){
    await start(blocked?'occupied':'window',corridor,false,true)
    await method('transfer','window')
    const before=await go(240263)
    near(before.state.metres,2402.63);assert.equal(before.state.row,10301)
    assert.equal(before.state.authority,'remote')
    if(blocked)await method('transfer','block')
    const boundary=await go(240264)
    let entry=boundary
    if(blocked){
     assert.equal(boundary.stats.bodies.length,0)
     assert.equal(boundary.state.reason,'occupied entry')
     const held=await go(242263)
     near(held.state.metres,2402.63)
     assert.equal(held.state.speed,0)
     await method('transfer','clear')
     entry=await go(242264)
    }
    const wait=blocked?2000:0
    assert.equal(entry.state.authority,'live')
    assert.equal(entry.stats.bodies.length,1)
    assert.equal(entry.state.row,10301)
    near(entry.state.speed,10);near(entry.state.metres,2402.64)
    assert.deepEqual(events(entry,'ownershipChanged'),[240264+wait])
    assert.deepEqual(events(await drive(328753+wait),'arrived'),[])
    const end=await drive(328754+wait)
    at(end,3287.538634,2409.942989,26.393324)
    assert.deepEqual(events(end,'arrived'),[328754+wait])
   }
   await start('transfer',lane,true)
   const waiting=await go(2000)
   assert.equal(waiting.state.gate,'signal')
   await method('transfer','hold')
   assert((await capture('held',true)).stats.ticket)
   await method('transfer','leave')
   assert.equal((await capture('cancelled')).stats.service.transfers.cancelled,1)
   await method('transfer','fail')
   assert.equal((await capture('rejected')).stats.service.transfers.failed,1)
   await method('transfer','retry')
   const commit=await capture('published')
   assert.equal(commit.state.authority,'live')
   assert.equal(commit.stats.bodies.length,1)
   const [body]=commit.stats.bodies
   assert.deepEqual([body.unit.vehicle,...body.unit.crew,...body.unit.passengers,...body.unit.load],['car','driver','rider','parcel'])
   assert.equal(body.state.gate,'signal')
   await method('transfer','release')
   const late=await capture('late')
   assert.equal(late.stats.disposed,1)
   assert.deepEqual(events(late,'ownershipChanged'),[2000])
   await go(5000);await method('gate','signal',true);await capture('grant')
   const middle=await drive(6000)
   near(middle.state.lane,865);assert.deepEqual(middle.state.occupied,['signal'])
   await method('transfer','leave')
   const left=await capture('departure')
   assert.equal(left.state.authority,'remote');near(left.state.lane,865)
   assert.equal(left.stats.bodies.length,0)
   await method('restart')
   const restart=await capture('restore')
   near(restart.state.lane,865);near(restart.state.remaining,5)
   assert.deepEqual(restart.state.occupied,['signal'])
   assert.deepEqual(events(await go(6999),'arrived'),[])
   assert.deepEqual(events(await go(7000),'arrived'),[7000])
   await start('cleanup',lane)
   const clean=await capture('initial')
   await method('transfer','hold')
   await method('transfer','leave')
   const old=await capture('cancelled')
   await method('transfer','reject')
   assert.deepEqual((await capture('late-error')).events,old.events)
   await method('restart',true)
   const fresh=await capture('restarted')
   for(const k of ['subscriptions','live','queued','reservations','handles','queuedReads'])
    assert.equal(fresh.stats.service[k],clean.stats.service[k],k)
   assert.equal(fresh.stats.nav.subscriptions,clean.stats.nav.subscriptions)
  }
  assert(frames.every(f=>f.images.every(v=>v.unchanged)),'Surroundings changed')
  await method('stop')
  assert.deepEqual(errors,[])
  console.log('Passed',frames.length,'pairs')
  await page.close()
  if(m==='3')await workChecks(browser,url,out,config,corridor)
  if(m!=='1')await trafficReplay(browser,url,out,config,m==='3')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
