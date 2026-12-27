// Run from source with a fresh existing output folder outside source. Adapted from the home gear QA build.
import {build} from 'esbuild'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
const consumers=load().filter(i=>i.deps.includes('tabletop-and-bar-games-equipment')).map(i=>i.id).sort()
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
const url='http://127.0.0.1:58916/?qa'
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
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  {
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-10-06T17:00:00Z')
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
     let seed=37
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:180000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
 const {images,data}=await page.evaluate(async()=>{
 const {freeze,go,waterloo,controls,p,chase,renderer,update,render,info,site}=walk
 freeze();controls.clear();waterloo.set({sky:'Clear',minute:780})
 if(!await go(-24.241775,84.789945,-.225376,.38))throw Error('go')
 await document.fonts.ready
 await walk.materialQA.settled()
 update(0,true)
 const cam=chase.camera,normal=cam.clone()
 const ends=[...new Set([...site.points.cells.values()].flat())].filter(p=>p.volley).map(({x,y,z,yaw})=>({x,y,z,yaw}))
 const data={ends,weather:waterloo.value,views:{}},images={}
 for(const mode of ['normal','legacy','unshadowed']){
 if(mode==='legacy')await walk.materialQA.mode({legacy:true})
 if(mode==='unshadowed')renderer.shadowMap.enabled=false
 update(0,true)
 for(const view of ['normal','wide','high']){
   cam.copy(normal)
   if(view==='wide'){cam.position.set(-31,11,89);cam.lookAt(-22,5,83)}
   if(view==='high'){cam.position.set(-24,89,84);cam.lookAt(-22,5,83)}
   render()
   const counts=info()
   images[mode+'-'+view]=renderer.domElement.toDataURL('image/png')
   data.views[mode+'-'+view]={eye:cam.position.toArray(),fov:cam.fov,counts}
 }
 }
 cam.copy(normal)
 if(ends.length!==4)throw Error('Missing court')
 return {data,images}
 })
 for(const [name,url] of Object.entries(images))writeFileSync(resolve(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify({consumers,...data},null,2)+'\n')
 console.log(data)
  }
}finally{
  try{await browser?.close()}finally{rmSync(scratch,{recursive:true,force:true})}
}
