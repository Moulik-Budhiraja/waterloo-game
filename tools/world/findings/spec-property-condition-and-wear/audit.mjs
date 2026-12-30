// From source: node tools/world/findings/spec-property-condition-and-wear/audit.mjs ../proof
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {pack as stream} from '../../../things/world-streaming/pack.mjs'
import {pack as navigation} from '../../../things/navigation/pack.mjs'
import {pack as sound} from '../../../things/sound-asset-pipeline/pack.mjs'
import {build} from 'esbuild'
// Adapted from the occupancy audit for a packaged view and footprint reads.
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const rows=[]
await withGame(out,async root=>{
 copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
 sound(root,true)
 await build({entryPoints:['src/things/ambient-light-and-occlusion/worker.ts'],outfile:resolve(root,'assets/things/ambient-light-and-occlusion/worker.js'),bundle:true,format:'esm',preserveSymlinks:true})
 stream(root)
 navigation(root)
 console.log('view ready')
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.setDefaultTimeout(240000)
  page.on('pageerror',console.error)
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())})
  const instant=new Date('2026-09-17T21:03:00Z')
  await page.clock.setFixedTime(instant)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+instant,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  for(const stage of ['before']){
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   await page.waitForFunction(()=>{if(document.querySelector('#retry')?.hidden===false)throw Error(document.querySelector('#status')?.textContent);return window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0},null,{timeout:240000})
   await page.evaluate(async()=>{if(!await walk.go(461.62,-688.55,-.32,.17))throw Error('arrival failed');await walk.streaming.drain();walk.chase.distance=2.7;walk.chase.place(-.32,.17);walk.update(0,true)})
   for(const wide of [false,true]){
    const row=await page.evaluate(wide=>{
     const c=walk.chase.camera
     if(wide){c.position.set(459,15.22875,-685);c.lookAt(462.8,12.42875,-689.15);c.fov=72;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,blocked,wet,calls,triangles,textures}=walk.info()
     const stats={x,y,z,inside,blocked,wet,calls,triangles,textures,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),nora:walk.homes.actors[2].group.position.toArray(),offer:walk.homes.offer(),phase:walk.homes.s.phase,elapsed:walk.p.elapsed}
     if(wide){
      const list=walk.plan.data.blocks,byId=new Map(list.map(p=>[p.id,p]))
      const batches=[]
      for(let b=0;b<=5;b++){
       const t=performance.now()
       let sum=0
       for(let j=0;j<100000;j++){const p=list[j%list.length];if(byId.get(p.id)===p)sum++}
       batches.push([performance.now()-t,sum])
      }
      walk.render()
      Object.assign(stats,{batches,after:[walk.info().calls,walk.info().triangles]})
     }
     return stats
    },wide)
    console.log(stage,wide,row)
    rows.push({stage,wide,...row})
    await page.screenshot({path:resolve(out,stage+(wide?'-wide':'')+'.jpg')})
    assert.equal(row.minute,1023)
    assert.equal(row.offer[0],'hello')
    assert.equal(row.blocked,false)
   }
  }
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({rows},null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
