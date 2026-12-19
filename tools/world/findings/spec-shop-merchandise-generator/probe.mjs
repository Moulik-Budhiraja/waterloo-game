import {pack} from '../../../things/world-streaming/pack.mjs'
// Run from source with an existing output directory outside source.
// The optional second argument is the reference GIF from the spec.
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
await withGame(out,async root=>{
 pack(root)
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
    },clock)
    await page.goto(url)
    await page.waitForFunction(()=>!document.querySelector('#retry').hidden||window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert.deepEqual(errors,[])
    if(process.argv[3]){
      const result=await page.evaluate(async encoded=>{
        const decoder=new ImageDecoder({type:'image/gif',data:Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))})
        await decoder.tracks.ready
        const c=document.createElement('canvas')
        c.width=996;c.height=774
        const times=[]
        for(let i=0;i<decoder.tracks.selectedTrack.frameCount;i++){
          const {image}=await decoder.decode({frameIndex:i})
          if(i>=15&&i<=20)c.getContext('2d').drawImage(image,(i-15)%2*498,Math.floor((i-15)/2)*258)
          times.push(image.duration)
          image.close()
        }
        decoder.close()
        return {times,png:c.toDataURL()}
      },readFileSync(process.argv[3]).toString('base64'))
      console.log('Reference duration in microseconds',result.times.length,[...new Set(result.times)])
      writeFileSync(join(out,'frames.png'),Buffer.from(result.png.split(',')[1],'base64'))
    }
    const result=await page.evaluate(async()=>{
      await document.fonts.ready
      walk.waterloo.set({sky:'Clear',minute:780})
      if(!await walk.go(264.561834,-260.781460,.85,.15))throw Error('entry failed')
      const room=walk.rooms.active
      const [x,z]=room.world(4.25,7.74)
      if(!await walk.go(x,z,-.55,.12))throw Error('approach failed')
      await walk.rooms.active.ready
      walk.update(0,true)
      const camera=walk.chase.camera,old=camera.clone()
      const {year,month,day,minute,sky}=walk.waterloo.value
      const state={year,month,day,minute,sky,level:room.level,centre:room.world(5.398,7.148)}
      function take(){
        camera.updateMatrixWorld()
        walk.render()
        const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info()
        const png=walk.renderer.domElement.toDataURL()
        walk.render()
        return {x,y,z,inside,blocked,wet,calls,triangles,repeat:[walk.info().calls,walk.info().triangles],position:camera.position.toArray(),rotation:camera.rotation.toArray(),png}
      }
      const chase=take()
      function at(u,v,h,tx,tz,th){
        const [x,z]=room.world(u,v),[a,b]=room.world(tx,tz)
        camera.position.set(x,room.y+h,z)
        camera.lookAt(a,room.y+th,b)
        return take()
      }
      const wide=at(2.64,9.2,2.32,5.398,7.148,1.1)
      const detail=at(4.52,7.148,1.095,5.398,7.148,1.095)
      const right=at(4.52,7.911,1.095,5.398,7.911,1.095)
      const flight=at(5.398,7.149,96,5.398,7.148,1.095)
      camera.copy(old)
      return {state,views:{chase,wide,detail,right,flight}}
    })
    for(const [name,row] of Object.entries(result.views)){
      writeFileSync(join(out,name+'.png'),Buffer.from(row.png.split(',')[1],'base64'))
      delete row.png
    }
    console.log(JSON.stringify(result))
    const {year,month,day,minute,sky,level}=result.state
    assert.deepEqual([year,month,day,minute,sky,level],[2026,10,6,780,'Clear',1])
    for(const row of Object.values(result.views)){
      assert.deepEqual([row.inside,row.blocked,row.wet,row.y],['Lazeez Shawarma',false,false,7.755])
      assert.deepEqual(row.repeat,[row.calls,row.triangles])
    }
    assert.deepEqual(errors,[])
 }finally{
   try{await browser?.close()}finally{if(server.exitCode===null)server.kill('SIGTERM')}
 }
})
