// Adapted from the temperature-and-comfort audit. Run from the source root with a new output folder beside source.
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
const {tiles,trees}=JSON.parse(readFileSync('public/assets/campus.json'))
console.log('tree rows',trees.length, [0,1,2].map(type=>trees.filter(t=>t[3]===type).length))
console.log('tree items',load().filter(x=>x.deps.includes('seasonal-phenology')&&x.id.startsWith('tree-')).length)
const readers=load().filter(x=>x.deps.includes('seasonal-phenology'))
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
      if(!await walk.go(57.8,58.1,1.438,.084))throw Error('Travel failed')
      await walk.terrain.loadStart(57.8,58.1,410)
      await walk.streaming.drain()
      while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    })
    for(const [season,when] of ['01-15','04-25','05-15','06-05','08-15','10-15','11-10'].map(d=>[d,'2026-'+d+'T12:00:00'+(d<'03'||d>'11-01'?'-05:00':'-04:00')])){
      for(const wide of [false,true]){
        const name=season+(wide?'-wide':'-near')
        const {jpg,...data}=await page.evaluate(({when,wide})=>{
          const e=walk.environmentQA
          walk.clockQA.pin(Date.parse(when),undefined)
          e.replacePins('season-check',{wind:[0,0],celsius:15,humidityPct:60,sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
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
          const keys=Array.from(walk.terrain.all).sort()
          const c=walk.clockQA.create(s.instant)
          let t0=performance.now(),t1=t0
          for(let i=0;i<1000000&&t1===t0;i++)t1=performance.now()
          if(t1===t0)throw Error('No timer resolution')
          let sum=0
          const times=[]
          for(let k=0;k<11;k++){
            const t=performance.now()
            for(let j=0;j<2000000;j++)sum+=c.now().dayKey
            if(k>=2)times.push(performance.now()-t)
          }
          const day=c.now().dayKey
          if(sum!==22000000*day||s.celsius!==15||s.humidityPct!==60)throw Error('Probe mismatch')
          walk.clockQA.stop()
          times.sort((a,b)=>a-b)
          return {jpg,info:walk.info(),position:cam.position.toArray(),date:s.date,instant:s.instant,sky:s.sky,wind:s.wind,temp:s.celsius,rh:s.humidityPct,count:keys.length,sum,day,ms:times[4],tick:t1-t0,error:gl.getError()}
        },{when,wide})
        writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
        console.log(name,JSON.stringify(data))
        assert.equal(data.count,tiles.length)
        assert(!data.info.blocked&&!data.info.inside&&!data.info.wet&&!data.error)
      }
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})
