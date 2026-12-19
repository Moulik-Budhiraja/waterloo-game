import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Run from source with an existing output directory outside source.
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
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
    },clock)
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const views=await page.evaluate(async()=>{
      walk.freeze()
      await document.fonts.ready
      walk.waterloo.set({sky:'Clear',minute:780})
      if(!await walk.go(-46,1285,1.98,.21))throw Error('go failed')
      walk.update(0,true)
      const camera=walk.chase.camera,old=camera.clone()
      function take(){
        walk.render()
        return {info:walk.info(),position:camera.position.toArray(),png:walk.renderer.domElement.toDataURL()}
      }
      const close=take()
      camera.position.set(-37,21,1281)
      camera.rotation.set(-.41,1.99,0,'YXZ')
      camera.updateMatrixWorld()
      const wide=take()
      camera.copy(old)
      return {close,wide,weather:walk.waterloo.value}
    })
    const {year,month,day,minute,sky}=views.weather
    assert.deepEqual([year,month,day,minute,sky],[2026,10,6,780,'Clear'])
    const {x,y,z,blocked,wet}=views.close.info
    assert.deepEqual([x,y,z,blocked,wet],[-46,9.255,1285,false,false])
    for(const key of ['close','wide']){
      writeFileSync(join(out,key+'.png'),Buffer.from(views[key].png.split(',')[1],'base64'))
      delete views[key].png
    }
    console.log(JSON.stringify(views))
    if(errors.length)throw Error(errors.join('\n'))
}finally{await browser?.close()}
