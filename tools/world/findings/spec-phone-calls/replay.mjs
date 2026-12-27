// Offline view build adapted from spec-careers-and-promotion. Lester pose from relationships/check.
import {load} from '../../wishlist.mjs'
import {realpathSync} from 'node:fs'
import {build} from 'esbuild'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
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
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  console.log('Chrome',browser.version())
  console.log(load().filter(x=>x.deps.includes('phone-calls')).map(x=>x.id))
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  let starting=true,bootShaders=0
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){
    if(starting&&m.text().startsWith('THREE.WebGLProgram: Shader Error')&&m.text().includes('texture image units count exceeds MAX_TEXTURE_IMAGE_UNITS(16)'))bootShaders++
    else {errors.push(m.text());console.error(m.text())}
  }})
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
      errors.push('missing '+path)
      return r.abort()
    })
    const epoch=Date.parse('2026-09-17T21:03:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.__take=true;Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){
        w.freeze();w.renderer.shadowMap.enabled=false;w.materialQA?.mode({legacy:true});Object.defineProperty(window,'walk',{value:w})
      }})
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
    await page.evaluate(async()=>{await walk.materialQA.mode({legacy:true});await walk.materialQA.settled()})
    starting=false
    console.log('startup sampler errors before legacy mode',bootShaders)
    console.log(await page.evaluate(async()=>{
      const w=walk,h=w.homes,r=w.residents.service,q=w.phoneQA
      await document.fonts.ready
      w.residents.pin()
      if(h.town.people.length<2493)await w.streaming.auditTown()
      await w.go(461.62,-688.55,-.32,.17)
      await w.streaming.drain()
      w.chase.distance=2.7;w.chase.place(-.32,.17);w.update(0,true);w.render()
      const b=q.probe.businesses(),ids=h.actors.map(a=>r.forBody(a))
      return {minute:r.minute(),local:w.waterloo.value.minute,sky:w.waterloo.value.sky,
        player:[w.p.x,w.p.y,w.p.z],eye:w.chase.camera.position.toArray(),fov:w.chase.camera.fov,
        actors:h.actors.map((a,i)=>[ids[i],...a.group.position.toArray()]),town:h.town.people.length,
        pairs:h.town.edges.length,registry:r.size(),lines:h.town.people.filter(a=>q.probe.self(a.id)).length,
        first:b[0],businesses:b.length,public:b.filter(([k])=>q.probe.business(k)).length,
        status:q.phone.status(),fight:w.crowd.encounters.active.size,flee:w.crowd.flee.size}
    }))
    await page.waitForLoadState('networkidle')
    const shot=name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:92})
    for(const wide of [false,true]){
      await page.evaluate(v=>walk.relationshipProbe.renderPair(v),wide)
      await shot(wide?'wide':'close')
    }
    console.log(await page.evaluate(()=>{
      const w=walk,q=w.phoneQA,p=q.probe,b=p.businesses()[0][0],digits=p.business(b).digits
      const stats=[]
      const ids=w.residents.service.walletOwners()
      console.log('owners',ids.length)
      for(let i=0;i<6;i++){
        let count=0
        const start=performance.now()
        for(let j=0;j<10000;j++)if(p.resolveDial('player',digits)?.id===b&&!q.route.busy(b))count++
        stats.push([performance.now()-start,count])
      }
      const trace=[],off=q.route.listenAnswered(e=>trace.push(e))
      const handle=q.route.admit({actor:'player',device:q.phone.status().id,channel:'call',event:'calls.probe',target:b})
      if(typeof handle==='string')throw Error(handle)
      const busy=q.route.busy(b),answer=q.route.complete(handle),release=q.route.release(handle)
      off()
      return {stats,trace,busy,answer,release,free:!q.route.busy(b),
        owners:ids.length,assigned:ids.filter(id=>p.self(id)).length}
    }))
    for(const x of [434,437,440]){
    console.log('street',await page.evaluate(x=>{
      const w=walk,c=w.chase.camera,n=w.homes.actors[2].group.position
      const saved=c.clone()
      c.position.set(x,13.6,-682)
      c.fov=32;c.lookAt(n.x,n.y+1,n.z);c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render()
      const pose=[...c.position.toArray(),c.fov]
      c.copy(saved);c.updateMatrixWorld()
      return pose
    },x))
    await shot('street'+x)
    }
    await page.evaluate(()=>walk.render())
    await page.keyboard.press('p')
    await page.evaluate(()=>walk.ui.seek(300))
    console.log(await page.locator('#phonePanel').innerText())
    await shot('home')
    const directory=page.getByRole('button',{name:'Business directory',exact:true})
    await directory.scrollIntoViewIfNeeded()
    const box=await directory.boundingBox()
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
    for(let i=0;i<6;i++){
      if(i===1)await page.mouse.down()
      if(i===3)await page.mouse.up()
      if(i===4)await page.keyboard.press('Escape')
      await page.evaluate(ms=>walk.ui.seek(ms),300+40*i)
      await shot('frame'+i)
    }
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{rmSync(scratch,{recursive:true,force:true})}}
