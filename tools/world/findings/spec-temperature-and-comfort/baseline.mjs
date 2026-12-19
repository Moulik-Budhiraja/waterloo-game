// Run from the source root with a new output folder beside source.
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const tiles=JSON.parse(readFileSync('public/assets/campus.json')).tiles
const readers=load().filter(x=>x.deps.includes('temperature-and-comfort'))
console.log({tiles:tiles.length,distinct:new Set(tiles).size,readers:readers.length,ids:readers.map(x=>x.id)})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    const time=Date.parse('2026-07-15T16:00:00-04:00')
    await page.clock.setFixedTime(time)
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
      if(!await walk.go(57.8,58.1,1.438,.084))throw Error('Travel failed')
      await walk.terrain.loadStart(57.8,58.1,410)
      await walk.streaming.drain()
      while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    })
    for(const [season,when] of [['jan','2026-01-15T06:00:00-05:00'],['jul','2026-07-15T16:00:00-04:00']]){
      for(const wide of [false,true]){
        const name=season+(wide?'-wide':'-near')
        const {jpg,...data}=await page.evaluate(({when,wide})=>{
          const e=walk.environmentQA
          walk.clockQA.pin(Date.parse(when),undefined)
          e.replacePins('comfort-check',{wind:[3,4],sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
          walk.update(0,true)
          const s=e.current()
          if(s.instant!==Date.parse(when)||s.sky!=='Clear'||s.source!=='offline')throw Error(JSON.stringify(s))
          const cam=walk.chase.camera
          if(wide){
            cam.position.set(69,18,63)
            cam.lookAt(57.8,6.4,58.1)
            cam.updateMatrixWorld(true)
            walk.gfx.sky.position.copy(cam.position)
            walk.woods.update(cam.position.x,cam.position.z,cam)
            walk.atmosphere.view(walk.renderer,cam,true)
          }
          walk.render()
          const gl=walk.renderer.getContext(),jpg=gl.canvas.toDataURL('image/jpeg',.88)
          const points=Array.from(walk.terrain.all).sort().map(key=>{
            const [x,z]=key.split('_').map(n=>Number(n)*256+128)
            return {x,y:0,z,enclosure:{exposure:'open'}}
          })
          let sum=0
          const times=[]
          for(let k=0;k<110;k++){
            const t=performance.now()
            for(const p of points)sum+=e.at(p).celsius
            if(k>=10)times.push(performance.now()-t)
          }
          times.sort((a,b)=>a-b)
          return {jpg,info:walk.info(),position:cam.position.toArray(),angles:cam.rotation.toArray(),date:s.date,instant:s.instant,sky:s.sky,wind:s.wind,temp:s.celsius,rh:s.humidityPct,count:points.length,sum,p50:times[49],p95:times[94],error:gl.getError()}
        },{when,wide})
        writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
        console.log(name,JSON.stringify(data))
        assert.equal(data.count,tiles.length)
        assert(!data.info.blocked&&!data.info.inside&&!data.info.wet&&!data.error)
      }
    }
    const result=await page.evaluate(()=>{
      const t=Date.parse('2026-07-15T16:00:00-04:00')
      const fixture=walk.environmentQA.sandbox(t)
      try{
        const packet={time:t,source:'Open-Meteo',code:0,celsius:20,humidityPct:50,cloud:0,rate:0,wind:18,direction:270}
        const report=fixture.inject(packet)
        const cached=fixture.advanceWall(t+10800000)
        const expired=fixture.advanceWall(t+10800001)
        fixture.replacePins('check',{celsius:-10,humidityPct:85})
        const point={x:57.8,y:5.207,z:58.1}
        const indoor=fixture.at({...point,enclosure:{exposure:'inside'}})
        const covered=fixture.at({...point,enclosure:{exposure:'covered'}})
        const old=fixture.current()
        let rejected=false
        try{fixture.replacePins('check',{humidityPct:101})}catch(e){rejected=e instanceof RangeError}
        return [report.source,cached.source,expired.source,indoor.wind,Math.round(100*Math.hypot(...covered.wind))/100,rejected&&old===fixture.current()]
      }finally{fixture.stop()}
    })
    console.log('fixture',result)
    assert.deepEqual(result,['report','cached','offline',[0,0],2.5,true])
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
