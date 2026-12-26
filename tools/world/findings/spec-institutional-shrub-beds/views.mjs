// Adapted from the perennial-flower-beds camera survey.
// Pass a prepared game distribution and a fresh sibling output directory.
// This collects setup evidence only. The caller records how the build was made.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {keys,roots} from './survey.mjs'

const root=realpathSync(process.argv[2]),out=resolve(process.argv[3])
assert.equal(realpathSync(dirname(out)),dirname(realpathSync('.')))
mkdirSync(out)
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
    ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  const instant=Date.parse('2026-07-15T16:00:00Z')
  await page.clock.setFixedTime(new Date(instant))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:instant,report:null}}))
  await page.addInitScript(()=>{
    let s=17
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
  })
  await page.goto(url,{timeout:90000})
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
    +getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(async()=>{
    walk.freeze()
    walk.controls.clear()
    await document.fonts.ready
    walk.clockQA.live()
    walk.phenologyQA.setDepartures(0,0)
    walk.phenologyQA.setWater(20)
  })
  for(const [name,pose] of [['west',[105.045,151.667,-1.59,.32]],['east',[110.378,148.913,2.45,.35]]]){
    console.log(name,JSON.stringify(await page.evaluate(async({pose,roots})=>{
      if(!await walk.go(...pose))throw Error('Travel failed')
      await walk.streaming.drain()
      walk.update(0,true)
      await Promise.all([...walk.gfx.lights.maps.values()].map(m=>m.ready))
      await walk.groundQA.settled()
      return [pose,...roots,[107.97,152.42],[112.4,152.5],[113.4,150.3],[102.71,124.54]].map(([x,z])=>{
        const {hit,code,height,grass}=walk.groundQA.probe(x,z)
        return {x,z,code,height,grass,ground:hit?.code,part:hit?.part,level:hit?.level}
      })
    },{pose,roots})))
    for(const date of ['07-15','01-15','06-20','10-15'])for(const view of (date==='07-15'?['follow','wide','flight']:['follow','wide'])){
      const epoch=Date.parse('2026-'+date+(date==='01-15'?'T17:00:00Z':'T16:00:00Z'))
      const {jpg,...data}=await page.evaluate(({epoch,view,keys})=>{
        walk.clockQA.pin(epoch,undefined)
        const env=walk.environmentQA
        env.replacePins('shrub-check',{wind:[0,0],celsius:new Date(epoch).getUTCMonth()===0?-5:15,humidityPct:60,sky:'Clear',
          precipitation:'none',rateMmH:0,cloud:0,storm:false})
        walk.update(0,true)
        const s=env.current(),svc=walk.phenologyQA.service
        if(s.instant!==epoch||s.sky!=='Clear'||svc.current().instant!==epoch)throw Error('Pin failed')
        const cam=walk.chase.camera,saved=cam.clone()
        if(view!=='follow'){
          if(view==='wide')cam.position.set(104,17,142)
          else cam.position.set(108.5,154,77)
          cam.lookAt(108.5,4.2,152)
          cam.updateMatrixWorld(true)
          walk.gfx.sky.position.copy(cam.position)
          walk.woods.update(cam.position.x,cam.position.z,cam)
          walk.atmosphere.view(walk.renderer,cam,true)
        }
        walk.render()
        const {x,y,z,wet,inside,blocked,calls,triangles}=walk.info()
        const jpg=walk.renderer.domElement.toDataURL('image/jpeg',.92)
        const result={x,y,z,wet,inside,blocked,calls,triangles,eye:cam.position.toArray(),fov:cam.fov,
          instant:s.instant,sky:s.sky,plants:keys.map(k=>{
            const {green,coloured,dry,flower}=svc.plant(k)
            return [green,coloured,dry,flower]
          }),temperature:s.celsius,wind:s.wind,rate:s.rateMmH,
          stress:svc.ground('bed').S,jpg}
        cam.copy(saved)
        return result
      },{epoch,view,keys})
      console.log(name,date,view,JSON.stringify(data))
      assert(!data.blocked&&!data.inside&&!data.wet&&Math.hypot(data.x-pose[0],data.z-pose[1])<.001)
      writeFileSync(join(out,name+'-'+date+'-'+view+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
    }
  }
  assert.deepEqual(errors,[])
}finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
}
