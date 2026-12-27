// Run from the source root with a proof directory outside source. Record the Plaza counter before reviews. The isolated catalogue, routes and cameras follow spec-touch-hud-layout/replay.mjs.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {pack} from '../../../things/world-streaming/pack.mjs'
import {catalogSource} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {basename,dirname,extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2]??'.')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep),'Pass a proof directory outside source')
mkdirSync(out,{recursive:true})
const temp=mkdtempSync(resolve(out,'view-'))
const epoch=Date.parse('2026-10-13T16:00:00Z')
let browser
try{
  pack(temp)
  const bundle=await build({absWorkingDir:'/',entryPoints:{main:'./src/main.ts',worker:'./src/things/ambient-light-and-occlusion/worker.ts'},bundle:true,minify:true,
    outdir:'/view',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'phone-observation',setup(b){
      b.onResolve({filter:/.*/},({path,importer})=>{
        if(path.startsWith('/assets/'))return {path,external:true}
        return {namespace:'game',path:path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path):fileURLToPath(import.meta.resolve(path))}
      })
      b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
        contents:catalogSource().replace('return [','return [probe,')+`
          const probe={id:'probe-readouts',requires:['ui-framework','localized-text-system'],
            setup(ctx){
              window.probe={ui:ctx.get('ui-framework'),text:ctx.get('localized-text-system')}
              ctx.onCleanup(()=>{delete window.probe})
              return {}
            }}`,loader:'ts',resolveDir:resolve('src/things/feature-modules')
      }))
      b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:readFileSync(path),loader:extname(path).slice(1)}))
    }}]})
  const files=new Map(bundle.outputFiles.map(f=>[basename(f.path),f.text]))
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  console.log('Chrome',browser.version())
  {
    const width=1152,height=720,touch=true
    const context=await browser.newContext({hasTouch:touch,isMobile:false,viewport:{width,height},deviceScaleFactor:1,reducedMotion:'no-preference'})
    try{await inspect(await context.newPage(),files,width,touch)}finally{await context.close()}
  }
}finally{try{await browser?.close()}finally{rmSync(temp,{recursive:true,force:true})}}

async function inspect(page,files,width,touch){
  const errors=[]
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  await page.route('**/*',r=>{
    const url=new URL(r.request().url()),name=url.pathname.slice(1)
    if(url.origin!=='http://127.0.0.1'||name.startsWith('/')||name.includes('..'))return r.abort()
    if(!name)return r.fulfill({path:resolve('index.html')})
    if(name==='conditions')return r.fulfill({json:{clock:epoch,report:null}})
    if(name==='assets/things/ambient-light-and-occlusion/worker.js')return r.fulfill({body:files.get('worker.js'),contentType:'text/javascript'})
    if(files.has(name))return r.fulfill({body:files.get(name),contentType:name.endsWith('.css')?'text/css':'text/javascript'})
    if(name==='core.js')return r.fulfill({path:resolve('node_modules/three/build/three.core.js')})
    const f=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
    const path=f?'node_modules/@fontsource/'+f[1]+'/files/'+f[1]+'-latin-'+f[2]+'-normal.woff2':resolve(name.startsWith('assets/things/world-streaming/')?temp:'public',name)
    return r.fulfill({path})
  })
  await page.addInitScript(t=>{
    let seed=12345
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    window.__take=true
    Date.now=()=>t
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  page.on('requestfailed',r=>console.error(new URL(r.url()).pathname,r.failure()))
  await page.goto('http://127.0.0.1/?qa',{waitUntil:'commit',timeout:90000})
  await page.waitForFunction(()=>window.walk?.things.ready&&window.probe&&walk.ui&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000}).catch(async error=>{
    console.error(await page.evaluate(()=>[document.readyState,document.body?.className,document.getElementById('status')?.textContent]))
    throw error
  })
  await page.evaluate(async()=>{
    await document.fonts.ready
    const p=probe,w=walk
    p.view=wide=>{
      const c=w.chase.camera,b=w.p
      if(wide){
        p.saved=c.clone(false)
        c.position.lerp({x:b.x,y:b.y+1.4,z:b.z},.05);c.position.y+=.22
        c.fov=90;c.lookAt(b.x,b.y+1.2,b.z)
        c.updateProjectionMatrix();c.updateMatrixWorld()
      }
      w.render()
    }
    p.restore=()=>{
      const c=w.chase.camera
      c.copy(p.saved,false);c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
    }
  })
 console.log('pose',await page.evaluate(async()=>{
 const w=walk
 w.controls.clear()
 w.waterloo.set({sky:'Clear',minute:720})
 if(!await w.go(376.5,-244.87,-1.1088,.16))throw Error('travel')
 await w.streaming.drain()
 const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
 await r.ready
 w.rooms.enter(r);w.p.teleport(382.68852,r.y,-245.32957,-1.29234);w.chase.place(-1.29234,.14)
 await w.streaming.drain()
 w.update(0,true); w.render()
 const b=w.p,c=w.chase.camera
 return [w.rooms.active?.l.b.id,r.y,w.city.atTill(),w.city.counter(),w.city.servicePoint()?.till,w.waterloo.value.sky,w.waterloo.value.minute,[b.x,b.y,b.z,w.chase.yaw,w.chase.pitch],c.position.toArray(),c.fov,w.city.state.data.cash,w.info().calls,w.info().triangles]
 }))
 for(const name of ['follow','wide']){
 console.log(name,await page.evaluate(wide=>{probe.view(wide);const c=walk.chase.camera;return [c.position.toArray(),c.fov]},name==='wide'))
 await page.screenshot({path:resolve(out,name+'.jpg'),quality:88})
 if(name==='wide')await page.evaluate(()=>probe.restore())
 }
 console.log('perf',await page.evaluate(()=>{
 const a=[];for(let j=0;j<11;j++){const start=performance.now(); for(let i=0;i<50;i++)walk.update(0,true);a.push((performance.now()-start)/50)}
 return [a.sort((x,y)=>x-y),a[5]]
 }))
 console.log('charge',await page.evaluate(()=>{const w=walk,q=w.city.servicePoint();const result=w.life.charge(q.product,q); w.update(.04);w.render();return [result,w.city.message,w.city.state.data.cash,w.city.state.data.item?.type,w.city.atTill(),w.phoneQA.phone.status().bars]}))
 await page.keyboard.press('p');await page.evaluate(()=>{walk.update(.04);walk.render()})
 console.log('P',await page.evaluate(()=>[walk.city.panel.innerText,walk.city.panel.getBoundingClientRect().toJSON()]))
 await page.screenshot({path:resolve(out,'phone.jpg'),quality:88})
 await page.evaluate(()=>{walk.ui.seek(500);document.querySelector('#phonePanel .ui-pages').scrollTop=90})
 const map=page.locator('#phonePanel [data-control=Map]')
 await map.scrollIntoViewIfNeeded()
 await map.tap()
 console.log('map',await page.evaluate(()=>[walk.ui.read().owner,walk.city.open,document.querySelector('#overlay').hidden]))
 // The pre-review phone handoff can close the handset without opening the map.
 if(await page.locator('#overlay').isHidden())await page.keyboard.press('m')
 await page.locator('#overlay').waitFor({state:'visible'})
 await page.screenshot({path:resolve(out,'map.jpg'),quality:88})
}
