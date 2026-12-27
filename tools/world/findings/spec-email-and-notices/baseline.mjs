// Uses spec-phone-calls offline build and spec-phone-shell camera and film controls.
// From source run with ../proof for account and course inputs, or ../jobs jobs for the interview.
import {load} from '../../wishlist.mjs'
import {realpathSync} from 'node:fs'
import {build} from 'esbuild'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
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
  console.log(load().filter(x=>x.deps.includes('email-and-notices')).map(x=>x.id))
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
  await page.evaluate(async()=>{
    await document.fonts.ready
    const p=window.probe={},w=walk
    w.residents.pin()
    p.rect=n=>{
      const {x,y,width,height}=n.getBoundingClientRect()
      return [x,y,width,height]
    }
    p.go=async()=>{
      w.controls.clear()
      const c=w.chase.camera
      c.fov=56;c.updateProjectionMatrix()
      if(!await w.go(57.8,58.1,1.438,.084))throw Error('Arts Quad')
      await w.streaming.drain()
      w.update(0,true);w.render()
    }
    p.view=wide=>{
      const c=w.chase.camera,b=w.p
      if(wide){
        p.saved=c.clone(false)
        c.position.lerp({x:b.x,y:b.y+1.4,z:b.z},.2);c.position.y+=.35
        c.fov=76;c.lookAt(b.x,b.y+1.2,b.z)
        c.updateProjectionMatrix();c.updateMatrixWorld()
      }
      w.render()
    }
    p.restore=()=>{
      const c=w.chase.camera
      c.copy(p.saved,false);c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
    }
  })
  const width=960,rows=[],film=[]
  const read=async(label,ms,record=false)=>{
    const row=await page.evaluate(ms=>{
      const w=walk,p=probe,panel=document.querySelector('#phonePanel'),region=panel.querySelector('.ui-pages')
      if(ms!==undefined)w.ui.seek(ms)
      const rect=p.rect
      const tiles=region&&panel.classList.contains('apps')?[...region.querySelectorAll('button:not(.contextual)')].map(b=>({
        name:b.innerText,key:b.dataset.control,symbol:b.querySelector('svg')?.dataset.mapDrawing,
        font:getComputedStyle(b).fontSize,box:rect(b),icon:rect(b.querySelector('span'))
      })):[]
      const counts=()=>{w.render();const {calls,triangles,textures}=w.info();return [calls,triangles,textures]}
      const b=w.p,c=w.chase.camera,u=w.ui.read()
      return {learning:w.city.state.data.learning,title:document.querySelector('h1').innerText,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,
        owner:u.owner,page:u.page,focus:u.focus,revision:u.revision,safe:u.safe,input:{...w.controls.input},
        player:[b.x,b.y,b.z,w.chase.yaw,w.chase.pitch],eye:c.position.toArray(),fov:c.fov,
        launcher:document.getElementById('phone').getAttribute('aria-label'),panel:rect(panel),time:panel.querySelector('time')?.innerText,
        text:panel.hidden?'':panel.innerText,actions:panel.hidden?[]:[...panel.querySelectorAll('div button')].map(n=>n.dataset.control),
        scroll:region&&[...rect(region),region.scrollTop,region.scrollHeight,region.scrollWidth],tiles,
        clip:tiles.length?Math.max(0,...tiles.slice(3).map(t=>t.box[1]+t.box[3]-region.getBoundingClientRect().bottom)):0,
        remaining:w.phoneQA.phone.plan().remaining,reason:w.phoneQA.phone.status().reason,notice:w.city.message,counts:[counts(),counts()]}
    },ms)

    rows.push({label,...row})
    const shot=await page.screenshot({type:'jpeg',quality:88})
    if(record)film.push(shot)
    else writeFileSync(resolve(out,width+'-'+label+'.jpg'),shot)
    return row
  }
  await page.waitForFunction(()=>walk.city.devices.mobile&&walk.phoneQA.phone)
  await page.evaluate(()=>probe.go())
  const base=await read('near')
  await page.evaluate(()=>probe.view(true))
  const wide=await read('wide')
  const measurements=await page.evaluate(()=>{
    const index=new Map(Array.from({length:10000},(_,i)=>[String(i),i]))
    const ids=[...index.keys()],times=[]
    for(let j=0;j<6;j++){
      let count=0,t=performance.now()
      for(let i=0;i<1000000;i++)if(index.get(ids[i%10000])===i%10000)count++
      times.push([performance.now()-t,count])
    }
    const t=performance.now()
    while(performance.now()===t){}
    return {times,resolution:performance.now()-t,ledger:walk.phoneQA.ledger(),status:walk.phoneQA.phone.status()}
  })
  console.log(base.player,base.eye,base.counts,wide.eye,wide.counts,measurements)
  await page.evaluate(()=>probe.restore())
  const frame=async ms=>{
    const row=await read('f'+film.length,ms,true)
    console.log(film.length-1,row.page,row.text.slice(0,220))
  }
  await frame()
  await page.keyboard.press('p')
  for(let i=0;i<=6;i++)await frame(i*40)
  const button=async pattern=>{
    const node=page.locator('#phonePanel button').filter({hasText:pattern}).first()
    await node.scrollIntoViewIfNeeded()
    const r=await node.boundingBox()
    await page.mouse.move(r.x+r.width/2,r.y+r.height/2)
  }
  const jobs=process.argv[3]==='jobs'
  if(jobs){
    for(const key of [/Find work/i,/^Shifts$/i,/Call shift lead/i,/Send résumé/i,/Available until 22:00/i,/Send résumé/i,/Ask the cook/i]){
      await button(key)
      await page.mouse.down();await frame();await page.mouse.up();await frame()
      console.log('Phase',await page.evaluate(()=>walk.city.state.data.employment?.phase))
    }
    assert.equal(await page.evaluate(()=>walk.city.state.data.employment.phase),'training')
  }else{
    await page.evaluate(()=>{walk.city.devices.a.inbox.unshift({text:'Second notice',read:false},{text:'First notice',read:false});walk.city.phone()})
    await button(/Messages/i)
    await frame()
    await page.mouse.down();await frame();await page.mouse.up();await frame()
    await button(/Older/i)
    await page.mouse.down();await frame();await page.mouse.up();await frame()
    await button(/Newer/i)
    await page.mouse.down();await frame();await page.mouse.up();await frame()
    await button(/Back/i)
    await page.mouse.down();await frame();await page.mouse.up();await frame()
    await page.keyboard.down('Escape');await frame();await page.keyboard.up('Escape');await frame()
    await page.keyboard.press('p');await frame(240)
    for(const key of [/Timetable/i,/^Enrol$/i,/Wait until class/i]){
      await button(key)
      await page.mouse.down();await frame();await page.mouse.up();await frame()
      console.log('Course',await page.evaluate(()=>walk.city.state.data.learning))
    }
    assert.equal(rows.at(-1).text.includes('2065'),true)
  }
  writeFileSync(resolve(out,jobs?'jobs-25fps.mjpeg':'mail-25fps.mjpeg'),Buffer.concat(film))
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify({bootShaders,measurements,rows,errors},null,2))
  assert.deepEqual(errors,[])

 }finally{try{await browser?.close()}finally{rmSync(scratch,{recursive:true,force:true})}}
