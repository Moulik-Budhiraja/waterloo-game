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
assert(process.argv[2]==='1'&&!out.startsWith(process.cwd()+sep))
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
 await page.addInitScript(prime,c)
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
 const photo=async name=>{
  for(const wide of [false,true]){
   await page.evaluate(wide=>{
    const {chase,p}=walk
    walk.update(0,true)
    if(wide){const cam=chase.camera;cam.position.set(p.x,p.y+12,p.z+6);cam.lookAt(p.x,p.y,p.z);cam.updateMatrixWorld()}
    walk.render()
   },wide)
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

 assert.deepEqual(errors,[])
 writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
 }finally{await browser?.close();server.kill()}
})
