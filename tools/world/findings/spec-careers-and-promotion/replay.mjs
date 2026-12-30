// Run from source with a fresh existing output folder outside source. Adapted from the home gear QA build.
import {build} from 'esbuild'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const url='http://127.0.0.1:58916/?qa'
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin()],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'view-'))
let browser
try{
  for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../../../things/'+name+'/pack.mjs')
    pack(scratch)
  }
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  {
    const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-12-17T16:00:00Z')
    await page.addInitScript(t=>{Date.now=()=>t},clock)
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
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:660,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:180000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    const pose=await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await w.materialQA.mode({legacy:true})
      w.renderer.shadowMap.enabled=false
      w.waterloo.set({minute:660,sky:'Clear'})
      await w.go(376.5,-244.87,-1.1088,.16)
      const room=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
      await room.ready
      w.rooms.enter(room)
      w.p.teleport(382.68852,room.y,-245.32957,-1.29234)
      w.chase.place(-1.29234,.14)
      w.update(0,true)
      for(let i=0;i<12;i++)w.update(1/24)
      await document.fonts.ready
      await w.materialQA.settled()
      w.render()
      const c=w.chase.camera
      return {info:w.info(),eye:c.position.toArray(),fov:c.fov,till:w.city.atTill(),date:w.city.workDay(),sky:w.waterloo.value.sky,minute:w.city.clock()}
    })
    console.log(pose)
    assert(pose.till)
    await snap('normal')
    const wide=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,p=w.p
      c.fov=86
      c.position.y+=.4
      c.lookAt(p.x,p.y+1,p.z)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render()
      const ms=[]
      let sum=0
      for(let k=0;k<8;k++){
        const t=performance.now()
        for(let i=0;i<100000;i++)sum+=w.city.clock()+w.city.workDay()+(w.city.state.data.employment?.paid??0)
        ms.push(performance.now()-t)
      }
      return {eye:c.position.toArray(),info:w.info(),ms,sum}
    })
    console.log(wide)
    await snap('wide')
    await page.evaluate(()=>{const w=walk,c=w.chase.camera;c.fov=68;c.updateProjectionMatrix();w.update(0,true);w.render()})
    const button=name=>page.getByRole('button',{name,exact:true})
    await page.keyboard.press('p')
    await page.keyboard.press('1')
    for(const label of ['Shifts','Call shift lead','Available until 22:00','Send résumé','Ask the cook']){
      await button(label).click({timeout:4000})
    }
    const frames=[]
    async function film(name,label){
      console.log(name,await page.locator('#phonePanel').innerText())
      const b=await button(label).boundingBox({timeout:4000})
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
      for(let i=0;i<5;i++){
        if(i===1)await page.mouse.down()
        if(i===3)await page.mouse.up()
        frames.push(await page.evaluate(()=>{const c=walk.city,d=c.state.data,s=d.employment
          return [s.phase,s.minute,s.modules,s.receipts.length,d.cash,s.ticket,s.served,c.atTill(),s.reliable,s.lead,s.reserve??null,document.querySelector("#phonePanel").innerText]}))
        await snap(name+i)
        await page.evaluate(()=>{walk.update(1/30);walk.render()})
      }
      writeFileSync(resolve(out,name+'.mjpeg'),Buffer.concat(Array.from({length:5},(_,i)=>readFileSync(resolve(out,name+i+'.jpg')))))
    }
    await page.evaluate(()=>{walk.city.state.data.employment.reliable=2})
    await button('Attend lesson').click()
    for(const label of ['Attend lesson','Attend lesson'])await button(label).click({timeout:4000})
    const vacancy=await page.evaluate(()=>structuredClone(walk.city.state.data.employment))
    await film('cover','Decline')
    await page.evaluate(s=>{walk.city.state.data.employment=s;walk.city.shifts()},vacancy)
    for(const label of ['Offer to cover','Accept shift'])await button(label).click({timeout:4000})
    await film('report','Sign in')
    // Fix both customer outcomes. The measured action starts with a served ticket.
    const served=()=>page.evaluate(()=>{const c=walk.city; c.state.data.employment.served=true;c.shifts()})
    await served()
    for(const label of ['Work until 18:00','Take meal break','Resume shift'])await button(label).click({timeout:4000})
    await served()
    await film('review','Work until 22:00')
    await film('accept','Accept lead position')

    console.log(frames.filter((_,i)=>i%5===3),errors)
    assert.deepEqual(errors,[])
    for(const [i,field,before,after] of [[0,10,null,'p0026'],[5,0,'booked','working'],[10,8,2,3],[15,9,false,true]]){
      assert.deepEqual(frames.slice(i,i+5).map(f=>f[field]),[before,before,before,after,after])
    }
    writeFileSync(resolve(out,'readings.json'),JSON.stringify({pose,wide,frames},null,2))
  }
}finally{
  try{await browser?.close()}finally{rmSync(scratch,{recursive:true,force:true})}
}
