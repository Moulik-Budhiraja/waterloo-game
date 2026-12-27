// Run from source with a fresh existing output folder outside source. Adapted from the home gear QA build.
import {build} from 'esbuild'
import {catalogPlugin} from '../feature-modules/catalog.mjs'
import {mkdirSync,readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {load} from '../../world/wishlist.mjs'
const consumers=load().filter(i=>i.deps.includes('tabletop-and-bar-games-equipment')).map(i=>i.id).sort()
const n=Number(process.argv[3]),out=resolve(process.argv[5])
assert(process.argv[2]==='--case'&&[0,1,2,3,4,34].includes(n)&&process.argv[4]==='--out')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const url='http://127.0.0.1:58916/?qa'
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin(),{name:'equipment',setup(b){
   b.onLoad({filter:/\/src\/main\.ts$/},({path})=>({loader:'ts',contents:readFileSync(path,'utf8')+
    "\nimport {library} from './things/tabletop-and-bar-games-equipment/render.ts';import {trials} from '../tools/things/tabletop-and-bar-games-equipment/trials.mjs';import {barArt} from './things/tabletop-and-bar-games-equipment/bar-art.ts';import {barTrials} from '../tools/things/tabletop-and-bar-games-equipment/bar-trials.mjs';window.equipmentCase={library,trials,barArt,barTrials}"}))
  }}],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'decor-'))
let browser
try{
  for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../'+name+'/pack.mjs')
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
    const data=await page.evaluate(async n=>{
     const {freeze,go,waterloo,controls,p,chase,renderer,update,render,info,site,scene}=walk
     freeze();controls.clear();waterloo.set({sky:'Clear',minute:780})
     if(!await go(-24.241775,84.789945,-.225376,.38))throw Error('go')
     await document.fonts.ready;await walk.materialQA.settled();update(0,true)
     const cam=chase.camera,normal=cam.clone()
     const ends=[...new Set([...site.points.cells.values()].flat())].filter(p=>p.volley).map(({x,y,z,yaw})=>({x,y,z,yaw}))
     if(ends.length!==4||info().blocked||info().wet||Math.abs(p.y-4.291849)>.001)throw Error(JSON.stringify({ends,info:info()}))
     const views={},images={},results=[]
     function shot(name,target){
      cam.copy(normal)
      if(name.endsWith('wide')){cam.position.set(-31,11,89);cam.lookAt(-22,5,83)}
      if(target){
       const [x,y,z]=target
       cam.position.set(x,y+(name.endsWith("front")?.04:.6),z+(name.endsWith("front")?.64:.4));cam.lookAt(x,y,z)
      }
      render();views[name]={eye:cam.position.toArray(),...info()}
      images[name]=renderer.domElement.toDataURL('image/jpeg',.96);cam.copy(normal)
     }
     shot('default');shot('default-wide')
     await walk.materialQA.mode({legacy:true});update(0,true)
     shot('court');shot('court-wide')
     const art=await equipmentCase.library(renderer,new AbortController().signal)
     try{
      scene.add(art.root);art.root.position.set(-22,5.07,79)
      for(const id of n===34?[3,4]:n?[n]:[1,2,3,4]){
       if(id>=3){
        const a=equipmentCase.barTrials(id,30),b=equipmentCase.barTrials(id,60)
        if(JSON.stringify(a)!==JSON.stringify(b))throw Error('bar cadence')
        results.push(a)
        for(const kind of new Set(a.result.map(r=>r.state.kind))){
         const bar=await equipmentCase.barArt(renderer,kind,new AbortController().signal)
         try{
          const lane=id===4,z=lane?79:77.5+(kind==='bristle'?.04:.347)
          scene.add(bar.root);bar.root.position.set(-22,4.31,z)
          art.root.clear();art.root.position.set(-22,4.31,79)
          if(!lane){
           art.part('block',0,0,-1530,1400,2500,60,0x8c7964)
           art.part('block',0,2,(z-79)*1000+(kind==='bristle'?2370:2440),1200,3,18,0xe8ce87)
          }
          for(const {label,state} of a.result.filter(r=>r.state.kind===kind)){
           bar.draw(state)
           const [x,y,d]=state.pieces[0].pos
           const target=lane?[-22+x,4.31+y,79+d]:[-22,6.04,z]
           shot(label+'-close',target)
           if(label==='gutter'){
            cam.copy(normal);cam.position.set(-22,5.8,79.28);cam.lookAt(...target)
            render();images['gutter-overhead']=renderer.domElement.toDataURL('image/jpeg',.96);cam.copy(normal)
           }
           shot(label+'-wide');shot(label+'-chase')
           if(!lane)shot(label+'-front',target)
          }
         }finally{bar.release()}
        }
        continue
       }
       const a=equipmentCase.trials(id,30),b=equipmentCase.trials(id,60)
       if(JSON.stringify(a.result)!==JSON.stringify(b.result)||a.events.map(e=>e.phase).join()!==b.events.map(e=>e.phase).join())throw Error('cadence')
       results.push(a)
       for(const {label,state} of a.result){
        art.draw(state,label==='private'?'R':'P')
        if(label==='wedge')art.part('block',0,50,0,200,20,200,0x65472e).rotation.z=11*Math.PI/180
        art.part('block',0,-40,0,1200,40,800,0x93674a)
        for(const x of [-550,550])for(const z of [-350,350])art.part('block',x,-760,z,55,720,55,0x573d30)
        const target=label==='dice-0.65'?[-21.35,4.318,79]:[-22,5.08,79]
        if(label==='dice-0.65'){
         // The independent floor is below the sloped court pavement.
         art.part('block',0,-800,0,6000,40,6000,0xaaa49b)
         const hidden=[]
         scene.traverseVisible(o=>{if(o.isMesh&&!art.root.children.includes(o)){hidden.push(o);o.visible=false}})
         try{shot(label+'-close',target)}finally{for(const o of hidden)o.visible=true}
        }else shot(label+'-close',target)
        shot(label+'-wide');shot(label+'-chase')
       }
      }
     }finally{art.release();cam.copy(normal);render()}
     return {ends,views,results,images}
    },n)
    for(const [name,url] of Object.entries(data.images))writeFileSync(join(out,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
    delete data.images
    writeFileSync(join(out,'results.json'),JSON.stringify({consumers,...data,errors},null,2))
    console.log(Object.keys(data.views))
  }
}finally{
  try{await browser?.close()}finally{rmSync(scratch,{recursive:true,force:true})}
}
