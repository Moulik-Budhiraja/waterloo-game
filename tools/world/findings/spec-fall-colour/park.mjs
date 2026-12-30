// Adapted from the seasonal-phenology audit. Run from the source root with a new output folder beside source.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    const time=Date.parse('2026-07-15T16:00:00-04:00')
    await page.addInitScript(t=>{Date.now=()=>t},time)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:time,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:120000})
    await page.evaluate(async()=>{
      walk.controls.clear()
      await document.fonts.ready
      walk.clockQA.live()
      if(!await walk.go(203,503,0,-.12))throw Error('Travel failed')
      await walk.terrain.loadStart(203,503,410)
      await walk.streaming.drain()
      while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    })
    for(const season of ['10-15','10-08','10-28','10-29','10-30','11-10','11-12','01-15']){
      const when='2026-'+season+'T12:00:00'+(season<'03'||season>'11'?'-05:00':'-04:00')
      for(const wide of [false,true]){
        const name=season+(wide?'-wide':'-near')
        const {jpg,...data}=await page.evaluate(({when,wide})=>{
          const e=walk.environmentQA
          walk.clockQA.pin(Date.parse(when),undefined)
          e.replacePins('season-check',{wind:[0,0],celsius:15,humidityPct:60,sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
          walk.phenologyQA.setDepartures(0,0)
          walk.update(0,true)
          const s=e.current()
          if(s.instant!==Date.parse(when)||s.sky!=='Clear'||s.source!=='offline')throw Error(JSON.stringify(s))
          const cam=walk.chase.camera
          if(wide){
            cam.position.set(205,26,521)
            cam.rotation.set(-.7,0,0,'YXZ')
            cam.updateMatrixWorld(true)
            walk.gfx.sky.position.copy(cam.position)
            walk.woods.update(cam.position.x,cam.position.z,cam)
            walk.atmosphere.view(walk.renderer,cam,true)
          }
          walk.render()
          const gl=walk.renderer.getContext(),jpg=gl.canvas.toDataURL('image/jpeg',.88)
          const tree=[...walk.woods.grid.around(203,503,20)].find(t=>t.x===205.41&&t.z===497.45)
          if(!tree)throw Error('Missing park control')
          const service=walk.phenologyQA.service
          const readings={}
          for(const key of ['sugar-maple','red-maple','honey-locust','ginkgo','oak','norway-maple','crimson-king','spruce','tamarack']){
            const {K,D,cover,dry}=service.plant(key,service.current())
            readings[key]=[K,D,cover,dry]
          }
          const {x,y,z,h,type,variant,row,col}=tree
          const {calls,triangles,blocked,inside,wet,y:grade}=walk.info()
          return {jpg,camera:cam.position.toArray(),fov:cam.fov,grade,blocked,inside,wet,calls,triangles,
            tree:{x,y,z,h,type,variant,row,col:col.toArray()},instant:s.instant,wind:s.wind,readings,error:gl.getError()}
        },{when,wide})
        writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
        console.log(name,JSON.stringify(data))
        assert(!data.blocked&&!data.inside&&!data.wet&&!data.error)
      }
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
