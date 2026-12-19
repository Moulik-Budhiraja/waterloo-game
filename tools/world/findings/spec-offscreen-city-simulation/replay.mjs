// Run against the pre-migration game from source. Keep the frame sequences outside source.
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+"/")&&out!==process.cwd())
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    const epoch=Date.parse(process.argv[3]==='night'?'2026-12-19T04:59:58Z':'2026-12-19T15:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.at=t
      Date.now=()=>window.at
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    const base=await page.evaluate(async()=>{
      const w=walk
      await document.fonts.ready
      await w.go(492,-259,2.22,.14)
      w.update(0,true);w.render()
      return {info:w.info(),eye:w.chase.camera.position.toArray(),local:w.waterloo.value,lanes:w.traffic.lanes.length}
    })
    console.log(base)
    assert(!base.info.blocked&&!base.info.wet&&!base.info.inside)
    const readings=[]
    for(let i=0;i<=30;i++){
      const row=await page.evaluate(i=>{
        const w=walk
        if(i)w.update(1/30)
        w.render()
        return w.traffic.visible.filter(c=>Math.hypot(c.x-473,c.z+239)<60).map(c=>[c.id,c.lane.index,c.s,c.x,c.z,c.velocity])
      },i)
      readings.push(row)
      await snap('car-'+i)
    }
    console.log(readings[0],readings.at(-1))
    const stats=[]
    for(const wide of [false,true]){
      stats.push(await page.evaluate(wide=>{
        const w=walk,c=w.chase.camera
        if(wide){
          c.position.set(508,22,-265)
          c.rotation.set(-.45,2.08,0,'YXZ')
          c.updateMatrixWorld()
        }
        w.render()
        const lane=w.traffic.lanes[9],ms=[]
        let sum=0
        for(let run=0;run<11;run++){
          const start=performance.now()
          for(let j=0;j<500;j++)for(let k=0;k<256;k++)sum+=lane.at(850+k/16)[0]
          ms.push(performance.now()-start)
        }
        return {wide,eye:c.position.toArray(),ms,sum}
      },wide))
      await snap(wide?'wide':'normal')
    }
    writeFileSync(resolve(out,'traffic-30fps.mjpeg'),Buffer.concat(readings.map((_,i)=>readFileSync(resolve(out,'car-'+i+'.jpg')))))
    console.log(stats,errors)
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify({base,readings,stats,errors},null,2))
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
