// RSH kitchen, adapted from the lighting fixture and room furnishing probes.
import {build} from 'esbuild'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
const url='http://127.0.0.1:58247/?qa'
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin()],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'decor-'))
let browser
try{
  for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../../../things/'+name+'/pack.mjs')
    pack(scratch)
  }
  browser=await chromium.launch({channel:'chromium',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  {
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(100000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-12-19T17:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const item=outputFiles.find(f=>f.path===out+path)
      if(item)return r.fulfill({body:Buffer.from(item.contents),contentType:path.endsWith('.css')?'text/css':'text/javascript'})
      if(path==='/')return r.fulfill({path:'index.html',contentType:'text/html'})
      const match=path.match(/^\/assets\/([a-z-]+)-(\d+)\.woff2$/)
      if(match)return r.fulfill({path:'node_modules/@fontsource/'+match[1]+'/files/'+match[1]+'-latin-'+match[2]+'-normal.woff2'})
      if(existsSync(scratch+path))return r.fulfill({path:scratch+path})
      if(existsSync('public'+path))return r.fulfill({path:'public'+path})
      console.warn('missing',path)
      return r.abort()
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
     let seed=12345
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:100000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    await page.waitForFunction(()=>walk.things.ready&&walk.furnitureQA)
    const setup=await page.evaluate(async()=>{
      const w=walk
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-391.6,72.27,0,.3)
      const l=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-390.091959,r.y,71.183208,1.9173197024)
      w.chase.place(1.9173197024,.14)
      w.update(0,true)
      return [l.b.id,r.level,r.y,w.waterloo.value.sky,w.waterloo.value.minute]
    })
    console.log(setup)
    assert.deepEqual(setup.slice(0,2),[440380006,1])
    assert.deepEqual(setup.slice(3),['Clear',720])
    assert(Math.abs(setup[2]-3.099)<.001)
    await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
    await page.evaluate(async()=>{await document.fonts.ready;await walk.materialQA.settled()})
    const views=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,gl=w.renderer.getContext(),views={}
      w.update(0,true)
      const saved=c.clone()
      for(const name of ['follow','wide']){
        if(name==='wide'){
          c.position.set(-387.447883,5.779,72.096370)
          c.lookAt(-392.300248,4.049,72.841055)
          c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld()
        }
        w.render();gl.finish()
        const times=[]
        for(let i=0;i<31;i++){
          const t=performance.now();w.render();times.push(performance.now()-t)
          gl.finish()
        }
        const {x,y,z,blocked,wet,calls,triangles,textures,geometries}=w.info()
        views[name]={x,y,z,blocked,wet,calls,triangles,textures,geometries,eye:c.position.toArray(),
          fov:c.fov,median:times.sort((a,b)=>a-b)[15],times,png:w.renderer.domElement.toDataURL().split(',')[1]}
      }
      c.copy(saved);c.updateMatrixWorld()
      return views
    })
    for(const [name,v] of Object.entries(views)){
      writeFileSync(join(out,name+'.png'),Buffer.from(v.png,'base64'))
      delete v.png
      assert(!v.blocked&&!v.wet)
      console.log(name,v.calls,v.triangles,v.median,v.eye)
    }
    writeFileSync(join(out,'results.json'),JSON.stringify({setup,views,errors},null,2))
    assert.deepEqual(errors,[])
    await page.context().close()
  }
}finally{await browser?.close();rmSync(scratch,{recursive:true,force:true})}
