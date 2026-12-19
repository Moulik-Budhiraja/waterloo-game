import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Run from source with an existing output directory outside source.
// Optional second argument is the reference GIF from the spec. No game server is needed.
// Keep the raw module loader in step with spec-interior-layout-generator/baseline.mjs.
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'

const read=f=>readFileSync(f,'utf8')
const out=resolve(process.argv[2])
const url='http://127.0.0.1/?qa'
let browser
try{
    browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const clock=Date.parse('2026-10-06T17:00:00Z')
    // Use the raw module loader from tests/shifts-play.mjs so the probe needs no server.
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
      if(path==='/'){
        const imports={three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/','three/':'/three/'}
        const map='<script type="importmap">'+JSON.stringify({imports})+'</script>'
        return send(read('index.html').replace('<script type="module"',map+'<script type="module"'),'text/html')
      }
      if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css')+read('src/handset.css'),'text/css')
      if(path==='/main.js'||path.endsWith('.ts')){
        const file=path==='/main.js'?'src/main.ts':'src'+path
        return send(stripTypeScriptTypes((isCatalog(file)?catalogSource():read(file)).replace(/import '.+\.css'/g,''),{mode:'transform'}))
      }
      if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
      if(path.endsWith('.woff2')){
        const [,face,wt]=path.match(/assets\/(.+)-(\d+)/)
        return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'})
      }
      return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
    })
    await page.route(url.split('?')[0]+'conditions',r=>r.fulfill({json:{clock,report:null}}))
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
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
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
    const views=await page.evaluate(async()=>{
      await document.fonts.ready
      walk.waterloo.set({sky:'Clear',minute:780})
      if(!await walk.go(264.561834,-260.781460,.85,.15))throw Error('go failed')
      walk.update(0,true)
      const camera=walk.chase.camera,old=camera.clone()
      const s=walk.city.stock()
      const before={...s}
      function take(){
        walk.render()
        const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info()
        const png=walk.renderer.domElement.toDataURL()
        const costs=[]
        for(let n=0;n<6;n++){
          let total=0
          const t=performance.now()
          for(let i=0;i<100000;i++)total+=Math.min(s.chicken,Math.floor(s.rice/2))
          costs.push([performance.now()-t,total])
        }
        walk.render()
        return {x,y,z,inside,level:walk.rooms.active.level,blocked,wet,calls,triangles,after:[walk.info().calls,walk.info().triangles],costs,position:camera.position.toArray(),png}
      }
      function pair(){
        const close=take()
        camera.position.set(267.663454,10.25,-259.17135)
        camera.rotation.set(-.22,1.35,0,'YXZ')
        camera.updateMatrixWorld()
        const wide=take()
        camera.copy(old)
        return {close,wide}
      }
      const initial=pair()
      const ok=walk.city.buy('rocks')
      const final=pair()
      const {year,month,day,minute,sky}=walk.waterloo.value
      return {year,month,day,minute,sky,initial,final,before,ok,after:{...s},cash:walk.city.state.data.cash}
    })
    for(const stage of ['initial','final'])for(const view of ['close','wide']){
      const row=views[stage][view]
      writeFileSync(join(out,stage+'-'+view+'.png'),Buffer.from(row.png.split(',')[1],'base64'))
      delete row.png
    }
    console.log(JSON.stringify(views))
    assert.deepEqual([views.year,views.month,views.day,views.minute,views.sky],[2026,10,6,780,'Clear'])
    const {x,y,z,level,blocked,wet}=views.initial.close
    assert.deepEqual([x,y,z,level,blocked,wet],[264.561834,7.755,-260.78146,1,false,false])
    assert.deepEqual([views.ok,views.after.rice,views.after.chicken,views.cash],[true,0,3,31])
    for(const stage of ['initial','final'])for(const row of Object.values(views[stage])){
      assert.equal(row.inside,'Lazeez Shawarma')
      assert.deepEqual(row.after,[row.calls,row.triangles])
      assert.ok(row.costs.every(([,sum])=>sum===(stage==='initial'?100000:0)))
    }
    if(errors.length)throw Error(errors.join('\n'))
}finally{await browser?.close()}
