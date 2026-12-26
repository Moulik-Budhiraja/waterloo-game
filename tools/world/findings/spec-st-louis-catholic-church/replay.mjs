// From source, pass a fresh absolute directory outside this checkout.
// Uses the public gallery as a control while the parish is outside the map.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {isAbsolute,resolve,sep} from 'node:path'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import assert from 'node:assert/strict'

const dest=process.argv[2]
assert(dest&&isAbsolute(dest))
const parent=realpathSync(resolve(dest,'..'))
assert(!(parent+sep).startsWith(realpathSync('.')+sep))
mkdirSync(dest)
await withViewBuild(dest,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
  {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const clock=Date.parse('2026-12-27T14:30:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null}}))
  await page.addInitScript(()=>{
   let s=12345
   Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
  })
  page.setDefaultTimeout(110000)
  await page.goto(url)
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
  })
  await page.evaluate(t=>{walk.freeze();walk.clockQA.pin(t,'Clear');walk.waterloo.set({minute:570,sky:'Clear'});walk.chase.distance=2.7},clock)
  for(const [key,x,z,eye,target] of [
   ['A',1290.05602,569.51614,[1294,0,566],[1285,-2.2,569]],
   ['B',1278.0715,568.90685,[1280,-.6,571],[1276,-2.35,568]]]){
   const result=await page.evaluate(async({x,z,eye,target})=>{
    if(!await walk.go(x,z,1.52,.14))throw Error('Control travel failed')
    walk.chase.place(1.52,.14)
    walk.update(0,true)
    await Promise.all([...walk.terrain.pending.values()])
    const room=[...walk.rooms.live.values()].find(r=>r.l.b.id===109829660)
    if(room)await room.ready
    const cam=walk.chase.camera,orig=cam.clone()
    function take(){
     walk.render()
     const {x,y,z,calls,triangles,blocked,inside}=walk.info()
     return {x,y,z,calls,triangles,blocked,inside,cam:cam.position.toArray(),image:walk.renderer.domElement.toDataURL('image/png')}
    }
    const normal=take()
    cam.position.set(...eye);cam.lookAt(...target);cam.updateMatrixWorld(true)
    const wide=take()
    cam.copy(orig);cam.updateMatrixWorld(true)
    return {normal,wide,active:walk.rooms.active?.l.b.id,level:room?.level,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute}
   },{x,z,eye,target})
   for(const view of ['normal','wide']){
    writeFileSync(resolve(dest,key+'-'+view+'.png'),Buffer.from(result[view].image.split(',')[1],'base64'),{flag:'wx'})
    delete result[view].image
   }
   console.log(key,JSON.stringify(result))
  }
  console.log('Remote',await page.evaluate(async()=>{
   let response
   try{response=await walk.go(2073,853,-2.23,.14)}catch(e){response=e.message}
   return {response,x:walk.p.x,z:walk.p.z}
  }))
  assert.deepEqual(errors,[])
 }finally{await browser?.close();server.kill()}
})
