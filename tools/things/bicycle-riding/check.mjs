import {coverage} from './coverage.mjs'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {contact} from '../../../tests/cycle-contact.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[3])
assert(['1','2','3'].includes(process.argv[2])&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const bay=[254.153,-244.229,-2.64,.19],laurel=[830.36,325.4,-2.450673538,.35]
const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:bay,
 fixtures:{'game-clock':{instant:Date.parse('2026-10-06T17:00:00Z')},'ground-surfaces':{}},
 wait:['ground-surfaces/ready','bicycle-riding/ready']}
const near=(a,b,t=.01)=>assert(Math.abs(a-b)<t,a+' expected '+b)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'}})
 let browser
 try{
 const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
 browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--mute-audio','--enable-gpu','--use-angle=metal','--disable-gpu-rasterization']})
 const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,hasTouch:true,timezoneId:'America/Toronto',locale:'en-CA'})
 const errors=[]
 page.on('pageerror',e=>{errors.push(String(e));console.log(e)})
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
 await page.addInitScript(()=>window.nativeNow=performance.now.bind(performance));await page.addInitScript(prime,c)
 await page.goto(url)
 await page.waitForFunction(()=>{
  if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
  return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
 },null,{timeout:120000})
 console.log(await page.evaluate(settle,c))
 await page.evaluate(async()=>{await walk.groundQA.settled();await __take.drain();if(!await walk.bicycleQA.settled())throw Error('rig')})
 await contact(page)
 const log={}
 const read=async name=>{
  const result=await page.evaluate(()=>({...walk.bicycleQA.read(),look:walk.chase.yaw,message:walk.cycles.message}))
  console.log(name,result);log[name]=result;return result
 }
 const photo=async (name,resident=false)=>{
  for(const wide of [false,true]){
   await page.evaluate(([wide,resident])=>{
    const {chase,p}=walk
    walk.update(0,true)
    if(resident){
     walk.bicycleQA.present()
     // Follow the resident with the spec's measured Laurel eye offset.
     // The player camera otherwise shortens its arm against the vacant saddle.
     const cam=chase.camera
     cam.position.set(p.x-3.12764,p.y+3.68996,p.z-3.12336)
     cam.rotation.set(-.35,-2.450673538,0,'YXZ')
     cam.updateMatrixWorld()
    }
    if(wide){const cam=chase.camera;cam.position.set(p.x,p.y+12,p.z+6);cam.lookAt(p.x,p.y,p.z);cam.updateMatrixWorld()}
    walk.render()
   },[wide,resident])
   await page.screenshot({path:join(out,name+(wide?'-wide':'')+'.jpg'),quality:91})
  }
  await page.evaluate(()=>walk.update(0,true))
 }
 const time=t=>page.evaluate(t=>{for(let i=0;i<t;i+=2)walk.update(Math.min(2,t-i)/120)},t)
 const tap=async(k,t=12)=>{await page.keyboard.down(k);await time(3);await page.keyboard.up(k);await time(t-3)}
 const pin=name=>page.evaluate(name=>walk.bicycleQA.pin(name),name)
 const reset=async pose=>page.evaluate(async pose=>{
  walk.bicycleQA.reset();walk.controls.clear()
  if(!await walk.go(...pose))throw Error('go')
  await walk.groundQA.settled();await __take.drain()
 },pose)
 if(process.argv[2]==='3'){await coverage({page,reset,laurel,bay,photo,out,tap,time,c,url});assert.deepEqual(errors,[]);return}
 if(process.argv[2]==='2'){
  await reset(laurel)
  const start=async(speed=5,patch='asphalt',lock=false,obstacle)=>page.evaluate(({speed,patch,lock,obstacle})=>{
   const q=walk.bicycleQA
   window.dispatchEvent(new Event('focus'))
   q.reset();walk.controls.clear();q.place(speed);q.pin('bench');q.patches(patch)
   if(lock)walk.cycles.bike.steer=1
   if(obstacle)q.obstacle(...obstacle)
   walk.update(0,true)
  },{speed,patch,lock,obstacle})
  const solved=async(name)=>{
   const r=await page.evaluate(()=>walk.bicycleQA.read())
   console.log(name,r.tick,r.speed,r.d,r.events,r.mounted,r.recovered)
   log[name]=r;return r
  }
  const count=(r,name)=>r.events.filter(e=>e.name===name).length
  for(const [kind,d] of Object.entries({asphalt:2.043,paint:2.043,gravel:2.317,ice:11.798,wetIce:16.766})){
   await start(5,kind)
   const r=await page.evaluate(()=>{
    const q=walk.bicycleQA
    q.commands({steer:0,pedal:0,brake:1})
    const last=q.advance(7)
    return {last,onset:q.trace()[2]}
   })
   log[kind]=r;console.log(kind,r.last.d)
   near(r.last.d,d);assert(r.last.mounted&&!r.last.speed)
   if(kind==='ice')assert(r.onset.wheels[1].locked&&r.onset.events[0].tick===3)
  }
  for(const [front,rear,v] of [['asphalt','asphalt',4.88228],['gravel','gravel',4.7057],['gravel','asphalt',4.79399]]){
   await start()
   await page.evaluate(([a,b])=>walk.bicycleQA.patches(a,b),[front,rear])
   await time(120)
   const r=await solved(front+'-'+rear)
   near(r.speed,v)
   if(front!==rear){
    assert(r.wheels[0].grit&&!r.wheels[1].grit)
    await photo('mixed')
   }
  }
  const recover=async()=>{
   await page.evaluate(()=>{
    for(let i=0;i<600&&!walk.bicycleQA.read().recovered;i++)walk.update(1/60)
   })
   assert((await solved('recovery')).recovered)
  }
  for(const [kind,ticks] of [['ice',12],['asphalt',36],['ice',36]]){
   await start(5,kind,true)
   await page.keyboard.down('d');await time(ticks);await page.keyboard.up('d')
   const r=await solved(kind+ticks)
   if(ticks===12){
    assert(r.offset<0&&r.sound.skid.band===3200&&r.sound.skid.gain>0)
    await photo('slide');await time(60)
    const end=await solved('straight')
    assert(end.mounted&&!end.wheels[1].skid);near(end.offset,0)
   }else if(kind==='ice'){
    assert(!r.mounted&&count(r,'crash')===1&&r.tick===36)
    await recover()
   }else assert(r.mounted&&!r.wheels[1].skid)
  }
  for(const mode of ['step','level','early','late','strike']){
   await start(5,'asphalt',false,['step','strike'].includes(mode)?[1.5,.12]:undefined)
   if(mode==='strike'){
    await time(36);assert.equal(count(await solved(mode),'impact'),1);await recover();continue
   }
   await tap('Space',6);await time(6)
   if(mode==='early')await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   if(mode==='level')await tap('Space',6)
   else await time(6)
   const launch=await solved(mode+'18')
   if(mode!=='early'){near(launch.speed,4.98234);near(launch.d,.74868)}
   await time(6)
   if(mode==='late')await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await time(24)
   if(mode==='step'){near((await solved('apex')).height,.30656);await photo('air')}
   await time(36)
   const end=await solved(mode)
   assert.equal(count(end,'takeoff'),+(mode!=='early'))
   if(mode!=='early'){
    assert.equal(count(end,'land'),1)
    near(end.events.find(e=>e.name==='land').tick,mode==='step'?71.4:78,1.01)
    near(end.height,mode==='step'?.12:0)
   }
  }
  for(const mode of ['slow','right','locked','save']){
   await start(mode==='slow'?3.999:4,'asphalt',false,[.35,3])
   await time(60)
   const r=await solved(mode)
   assert.equal(count(r,'impact'),1);assert(!r.speed)
   await page.evaluate(()=>walk.bicycleQA.obstacle())
   if(mode==='slow'){assert(r.mounted);continue}
   assert(!r.mounted&&r.fallen)
   const data=await page.evaluate(()=>walk.bicycleQA.snapshot())
   await recover()
   if(mode==='save'){
    await time(120)
    await page.reload()
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
    await page.evaluate(settle,c)
    await page.evaluate(async()=>{await walk.groundQA.settled();await __take.drain()})
    assert.deepEqual(await page.evaluate(()=>walk.bicycleQA.snapshot()),data)
    await page.evaluate(async pose=>{await walk.go(...pose);await __take.drain()},laurel)
    assert.deepEqual(await page.evaluate(()=>walk.bicycleQA.snapshot()),data)
    const after=await solved('restored')
    assert(!after.mounted&&after.cents===r.cents&&!count(after,'impact'))
   }else{
    await page.evaluate(lock=>walk.bicycleQA.left(lock),mode==='locked')
    await time(12)
    if(mode==='right')await photo('fallen')
    await tap('e',3)
    console.log('approach',await page.evaluate(()=>{const c=walk.cycles;return [c.near(),c.enabled(),c.bike.lifting,c.helmet,c.resident.lease,c.message,walk.controls.activity.read()]}))
    await time(47)
    const end=await solved('remount-'+mode)
    assert.equal(end.mounted,mode==='right')
    if(end.mounted)assert.equal(count(end,'mounted'),1)
   }
  }
  assert.deepEqual(errors,[])
  writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
  return
 }
 async function mount(){
  await reset(bay);await pin('person');await tap('r')
  const denied=await read('refused');assert(!denied.lease&&denied.cents===4500)
  await pin('clear');await time(12)
  for(const k of ['lease','helmet','mounted']){await tap('r',24);assert((await read(k))[k])}
 }
 await mount()
 await page.keyboard.down('w');await time(120);await page.keyboard.up('w')
 const start=await read('drive')
 await time(60);const coast=await read('coast')
 assert(start.d>0&&coast.roll>start.roll&&coast.phase===start.phase)
 await photo('bay')
 await page.keyboard.down('s')
 await page.evaluate(()=>{for(let i=0;i<120&&walk.cycles.speed;i++)walk.update(1/120)})
 await page.keyboard.up('s')
 assert.equal((await read('braked')).speed,0)
 await pin('blocked');await tap('e')
 const blocked=await read('blocked');assert(blocked.mounted&&blocked.message)
 await pin('right');await tap('e')
 assert(!(await read('park')).mounted)
 await tap('f');const away=await read('away');assert(away.lease&&away.cents===4500)
 await mount();await time(24);await tap('e',24);await tap('f');await tap('f')
 assert.equal((await read('paid')).cents,4365)
 await reset(bay)
 for(const stage of ['lease','helmet','mounted']){
  await tap('e',24);assert((await read('E-'+stage))[stage])
 }
 await page.keyboard.down('w');await page.keyboard.down('s');await time(18)
 assert.equal((await read('opposed')).speed,0)
 await page.keyboard.up('s');await time(60);await page.keyboard.up('w')
 assert((await read('resume')).speed>0)
 await reset(laurel)
 const place=async speed=>page.evaluate(speed=>{
  walk.bicycleQA.reset();walk.controls.clear();walk.bicycleQA.place(speed);walk.update(0,true)
 },speed)
 for(const profile of ['road','cargo']){
  let baseline
  for(const hz of [60,30,120]){
   const run=await page.evaluate(({profile,hz})=>{
    const q=walk.bicycleQA
    q.reset();q.place(0,profile);q.pin('bench')
    q.commands({pedal:1,brake:0,steer:0})
    const first=q.advance(1,hz),last=q.advance(5,hz)
    const events=q.trace().filter((v,i,a)=>i&&v.gear!==a[i-1].gear).map(v=>v.tick)
    return {first,last,events}
   },{profile,hz})
   if(baseline)assert.deepEqual(run,baseline)
   baseline=run
   if(profile==='road'){near(run.first.speed,2.4);near(run.first.d,1.2);near(run.first.phase/Math.PI/2,.605)}
   assert.deepEqual(run.events,profile==='road'?[181,351]:[166,321])
   near(run.last.speed*3.6,profile==='road'?35:18);near(run.last.rpm,100,1)
  }
  log[profile]=baseline;console.log(profile,baseline)
 }
 await place(0);await photo('laurel')
 const session=await page.context().newCDPSession(page)
 const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 for(const key of ['d','a','touch','look']){
  await place(3)
  const first=await read(key+'0')
  if(key==='touch'){
   const pt=await page.evaluate(()=>{const b=document.querySelector('#stick').getBoundingClientRect();return {x:b.x+b.width*.89,y:b.y+b.height*.5}})
   await touch('touchStart',[pt])
  }else if(key!=='look')await page.keyboard.down(key)
  await time(18)
  const turn=await read(key+'18')
  if(key==='d')await photo('bank')
  if(key==='touch')await touch('touchEnd',[])
  else if(key!=='look')await page.keyboard.up(key)
  await time(6)
  const before=await page.evaluate(()=>walk.chase.yaw)
  if(key==='touch'){
   await touch('touchStart',[{x:690,y:330}]);await touch('touchMove',[{x:602,y:330}]);await touch('touchEnd',[])
  }else await page.evaluate(()=>walk.controls.relative(-125/walk.chase.options.gain,0))
  await time(42)
  const last=await read(key+'66')
  const tr=await page.evaluate(()=>walk.bicycleQA.trace())
  near(tr[32].bar,0,.005);near(tr[62].lean,0,.005);near(last.look-before,.5,.01)
  if(key==='look')near(last.yaw,first.yaw,.005)
  else{
   const sign=key==='a'?-1:1
   assert(sign*turn.lean>0&&sign*(turn.yaw-first.yaw)<0)
  }
 }
 await place(3);await pin('bench')
 await page.keyboard.down('a');await page.keyboard.down('d');await time(36)
 const both=await read('both');near(both.yaw,laurel[2],.005);assert(both.d>0)
 await page.keyboard.up('a');await page.keyboard.up('d')
 for(const speed of [.551,.55]){
  await place(speed);await tap('e',15)
  const exit=await read(String(speed));assert.equal(exit.mounted,speed>.55);near(exit.speed,0)
 }
 await place(3);await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 near((await read('blur')).speed,3);await time(72);near((await read('stopped')).speed,0)

 await reset(bay)
 for(let i=0;i<3;i++)await tap('r',24)
 await page.keyboard.down('w');await time(144);await page.keyboard.up('w')
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await time(96);await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await tap('r');await tap('r');await tap('r')
async function returnBike(){
 const cdp=await page.context().newCDPSession(page)
 const pt=await page.evaluate(()=>{const r=document.querySelector('#stick').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.14}})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]})
 await page.evaluate(()=>{for(let i=0;i<11;i++)walk.update(.08)})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert((await read("touch-start")).speed>1)
 await photo('return')
 await page.keyboard.down('w')
 for(const [key,metres] of [['a',2.10],['d',10.45],['a',2.10],['',12]]){
  if(key)await page.keyboard.down(key)
  const result=await page.evaluate(([key,metres])=>{
   const c=walk.cycles
   let rail=Infinity
   const start=c.distance
   for(let i=0;i<2400&&c.distance-start<metres;){
    const left=c.vehicles[0].at.distanceTo({x:255.031,y:-244.709})
    if(!key&&left<=Math.max(.15,c.speed**2/12.24))break
    const n=key&&metres-(c.distance-start)>.2?8:1
    walk.update(n/120);i+=n
    if(!c.speed)throw Error('Blocked on '+key+' at '+c.vehicles[0].at.toArray())
    for(const {path} of walk.transit.trains){
     const q=path.sample(path.nearest(walk.p.x,walk.p.z))
     rail=Math.min(rail,Math.hypot(q.x-walk.p.x,q.z-walk.p.z))
    }
   }
   return [rail,c.vehicles[0].at.toArray()]
  },[key,metres])
  assert(result[0]>60)
  if(key)await page.keyboard.up(key)
 }
 await page.keyboard.up('w');await page.keyboard.down('s')
 await page.evaluate(()=>{for(let i=0;i<10;i++)walk.update(.08)})
 await page.keyboard.up('s')
 assert(await page.evaluate(()=>walk.cycles.arrived))
 await page.evaluate(()=>{walk.cycles.resident.started=walk.p.elapsed-270})
}
await returnBike()

 await tap('e');await tap('f');await tap('f')
 assert.equal((await read('five-minutes')).cents,4090)
 assert.deepEqual(errors,[])
 writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
 }finally{await browser?.close();server.kill()}
})
