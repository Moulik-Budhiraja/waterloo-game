// Run with Node 24 from source. Pass a fresh, external output directory.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {position} from '../../../things/junction-control-and-signal-timing/frames.mjs'
import {prepare,verify2} from '../../../things/junction-control-and-signal-timing/replay.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!realpathSync(resolve(out,'..')).startsWith(process.cwd()+sep))
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
mkdirSync(out)
const owner='junction-control-and-signal-timing',poses=[[430,-208,-Math.atan(2),.22],[498,-247,Math.PI-Math.atan(2),.22]]
const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:poses[0],
 fixtures:{'game-clock':{instant:Date.parse('2026-10-06T17:00:00Z')},'ground-surfaces':{},[owner]:{}},
 wait:['ground-surfaces/ready',owner+'/ready']}
const log={}
function save(id,{jpg,...row}){
 writeFileSync(join(out,id+'.jpg'),Buffer.from(jpg,'base64'))
 log[id]=row
 console.log(id,row.eye,row.calls,row.triangles,row.state?.view.fault??'-',row.state?.lens?.map(h=>h[1]).join('')??'-')
}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>window.realNow=performance.now.bind(performance))
  await page.addInitScript(prime,c)
  await page.goto(url+'?qa',{timeout:120000})
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk?.navigation?.ready&&walk.junctionQA?.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  await page.evaluate(settle,c)
  for(const [index,pose] of [...poses,poses[0]].entries()){
   const setup=await page.evaluate(position,{pose,index})
   console.log(setup)
   for(const dark of [false,true]){
    const when=Date.parse(dark?'2026-10-06T21:00:00-04:00':c.when)
    const row=await page.evaluate(({when,dark})=>{
     walk.clockQA.pin(when,dark?'Rain':'Clear')
     const j=walk.junctionQA
     j.pin(when);j.setPlan(0,{mode:'semi',peak:false})
     return {...frame(),state:j.inspect(),sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute}
    },{when,dark})
    assert.equal(row.minute,dark?1260:780)
    assert.equal(row.sky,dark?'Rain':'Clear')
    save((dark?'rain':'day')+index,{...row,setup})
    if(index===0)for(const rise of [96,192,0]){
     const view=await page.evaluate(rise=>{
      const cam=walk.chase.camera,save=cam.clone(),sky=walk.gfx.sky.position.clone()
      try{
       if(rise){
        cam.position.set(464.15,9.65845+rise,-203.13);cam.lookAt(464.15,9.65845,-227.13)
       }else{
        const x=480.79,z=-223.34,a=.4636-Math.PI/2,h=walk.plan.terrain.at(x,z)+5.561
        const c=Math.cos(a),s=Math.sin(a)
        const point=v=>[x-7.99*c+v*s,h,z+7.99*s+v*c]
        cam.position.set(...point(2.178));cam.lookAt(...point(.178))
       }
       cam.updateProjectionMatrix();walk.gfx.sky.position.copy(cam.position)
       return frame()
      }finally{cam.copy(save);walk.gfx.sky.position.copy(sky)}
     },rise)
     save((dark?'wet':'clear')+(rise||'close'),view)
    }
   }
  }
  await page.evaluate(t=>walk.clockQA.pin(t,'Clear'),Date.parse(c.when))
  await page.evaluate(position,{pose:poses[0],index:0})
  for(const [kind,times] of Object.entries({side:[1000,38000,42000,44000,52000,58000],withdraw:[1000,2000,44000],miss:[1000,44000]})){
   await page.evaluate(prepare,{kind,west:false,peak:false,when:Date.parse(c.when)})
   for(const ms of times){
    const row=await page.evaluate(ms=>sample(ms),ms)
    verify2(assert,kind,row,false,false)
    save(kind+ms,row)
   }
  }
  for(const ms of [0,1000,1500,2000,2499,2500,3000,4000,5000,6000,7000,8999,9000]){
   const row=await page.evaluate(ms=>{
    const j=walk.junctionQA
    if(ms===0)j.setPlan(0,{mode:'semi',peak:false})
    j.advanceTo(ms)
    if(ms===1000)j.fail('signals:15:0',true,1)
    if(ms===1500)j.fail('signals:15:1',true,1)
    if(ms===2000)j.fail('signals:15:2',true,1)
    if(ms===3000)j.fail('power',true,1)
    if(ms===4000){
     j.fail('power',false,2);j.occupancy('stop:9:4','tail',true)
     j.reload(JSON.parse(JSON.stringify(j.service.save())))
    }
    if(ms===5000){
     j.fail('signals:15:0',false,2)
     if(j.fail('signals:15:0',true,1))throw Error('Stale event accepted')
    }
    if(ms===7000)j.occupancy('stop:9:4','tail',false)
    return {...frame(),state:j.inspect()}
   },ms)
   save('fault'+ms,row)
   const slots=ms<1000?'00000022':ms<1500?'30000022':ms<2000?'33000022':
    ms<2500?'33322222':ms<4000?'33333333':ms<5000?'33322222':ms<9000?'23322222':'03300022'
   assert.equal(row.state.lens.map(h=>h[1]).join(''),slots)
   assert.equal(row.state.view.fault,ms<2000||ms>=9000?null:ms<3000?'flash':ms<4000?'dark':ms<5000?'flash':'recovering')
  }
  const away=await page.evaluate(position,{pose:poses[1],index:1})
  const back=await page.evaluate(position,{pose:poses[0],index:0})
  save('return',{away,back,...await page.evaluate(()=>({...frame(),state:walk.junctionQA.inspect()}))})
  assert.deepEqual(log.return.state.lens,log.fault9000.state.lens)
  for(const [priority,expected] of [[0,50],[1,88]]){
   const result=await page.evaluate(priority=>{
    const t=walk.traffic,j=walk.junctionQA
    j.setPlan(0,{mode:'semi',peak:false});j.fail('power',true,1)
    t.cars.length=0;t.cells.cells.clear();t.rng=()=>0
    const lane=t.lanes[9],bar=lane.line.stops[4][0]
    const start=Math.min(bar-2.958,(lane.entries[4]??Infinity)-.8)
    const d=t.spawn(lane,start)
    Object.assign(d,{velocity:0,acceleration:1.5,priority,ratio:1,turn:undefined})
    let first=null,entries=0
    for(let i=0;i<720;i++){
     const previous=d.s
     j.advanceTo(Math.round(i*1000/60))
     t.advance(1/60,i/60,walk.p,walk.transit)
     if(d.s>start&&first===null)first=i
     if(previous<bar&&d.s>=bar)entries++
    }
    return {priority,start,bar,first,entries,occupied:j.stats().occupied}
   },priority)
   console.log('driver',result)
   log['driver'+priority]=result
   assert.equal(result.first,expected)
   assert.equal(result.entries,1)
   assert.equal(result.occupied,0)
  }
  await page.evaluate(()=>walk.junctionQA.setPlan(0,{mode:'semi',peak:false}))
  for(const [index,pose] of [[308.68,-88.4,-1.95,.2],[333.73,-77.52,Math.PI-1.95,.2],[308.68,-88.4,-1.95,.2]].entries()){
   const setup=await page.evaluate(position,{pose,index:0})
   const row=await page.evaluate(index=>{
    const cam=walk.chase.camera,save=cam.clone(),sky=walk.gfx.sky.position.clone()
    try{
     if(index===2){
      cam.position.set(321,48,-62);cam.lookAt(321,6,-84);cam.updateProjectionMatrix()
      walk.gfx.sky.position.copy(cam.position)
     }
     const sites=walk.junctionQA.audit().filter(p=>p.site==='CTR44292'||p.walks.some(x=>['cross:1586','cross:3080'].includes(x)))
     const samples=[[310.81,-87.62],[319.78,-84],[323.29,-82.58],[331.55,-79.23]].map(([x,z])=>{
      const {hit,height,code}=walk.groundQA.probe(x,z)
      return [x,z,height,hit?.part,code]
     })
     return {...frame(),sites,samples}
    }finally{cam.copy(save);walk.gfx.sky.position.copy(sky)}
   },index)
   save('trail'+index,{setup,...row})
  }
  assert.deepEqual(errors,[])
  await page.close()
 }finally{
  try{await browser?.close()}finally{
   if(server.exitCode===null){const done=once(server,'exit');server.kill('SIGTERM');await done}
   writeFileSync(join(out,'measured.json'),JSON.stringify(log,null,1))
  }
 }
})
