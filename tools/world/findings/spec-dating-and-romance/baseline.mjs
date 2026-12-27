// Offline view build adapted from spec-phone-calls and spec-messaging-backend. Lester pose from relationships/check.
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
  console.log(load().filter(x=>x.deps.includes('dating-and-romance')).map(x=>x.id))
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
    const snap=name=>page.screenshot({path:resolve(out,name+'.png')})
    const result=await page.evaluate(async()=>{
      const w=walk,c=w.chase.camera,h=w.homes,t=h.town
      await document.fonts.ready
      w.residents.pin()
      if(t.people.length<2493)await w.streaming.auditTown()
      await w.go(461.62,-688.55,-.32,.17)
      await w.streaming?.drain()
      w.chase.distance=2.7
      w.chase.place(-.32,.17)
      w.update(0,true)
      window.follow=c.clone()
      window.measure=()=>{
        w.render()
        const {x,y,z,yaw,pitch,wet,blocked,calls,triangles,textures}=w.info()
        return {x,y,z,yaw,pitch,wet,blocked,calls,triangles,textures,eye:c.position.toArray(),fov:c.fov}
      }
      const {year,month,day,minute,sky}=w.waterloo.value
      return {year,month,day,minute,sky,follow:measure(),nora:h.actors[2].group.position.toArray(),
        phase:h.s.phase,offer:h.offer(),crowd:w.crowd.selected.map(x=>x.id),
        adults:t.people.filter(p=>p.age>=18).length,singles:t.people.filter(p=>p.age>=18&&!t.edges.some(([a,r,b])=>r==='partners'&&[a,b].includes(p.id))).length,
        people:new Set(t.people.map(p=>p.id)).size,households:t.households.length,
        shared:t.households.filter(x=>x.type==='nonFamilyShared').length,
        shared3:t.households.filter(x=>x.type==='nonFamilyShared'&&x.members.length>=3).length,
        ties:Object.fromEntries(['friend','housemates','partners','parentOf'].map(k=>[k,t.edges.filter(e=>e[1]===k).length]))}
    })
    console.log(result)
    assert.equal(result.offer[0],'hello')
    await snap('follow')
    Object.assign(result,await page.evaluate(()=>{
      const c=walk.chase.camera
      c.fov=72
      c.position.set(459,15.22875,-685)
      c.lookAt(462.8,12.42875,-689.15)
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
      const wide=measure(),batches=[]
      const ids=walk.homes.town.people.map(p=>p.id)
      const index=new Map(ids.map(id=>[id,0]))
      for(let b=0;b<6;b++){
        let matches=0
        const start=performance.now()
        for(let i=0;i<1000000;i++)if(index.get(ids[i%ids.length])===0)matches++
        batches.push([performance.now()-start,matches])
      }
      let t=performance.now()
      while(performance.now()===t){}
      return {wide,batches,resolution:performance.now()-t}
    }))
    await snap('wide')
    result.detail=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,wide=c.clone()
      const canvas=document.createElement('canvas')
      canvas.width=960
      canvas.height=540
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      const pixels=pose=>{
        c.copy(pose)
        c.updateMatrixWorld()
        w.render()
        ctx.drawImage(w.renderer.domElement,0,0)
        return ctx.getImageData(0,0,960,540).data
      }
      const normal=[pixels(follow),pixels(wide)]
      const original=[...w.terrain.tiles.values()].map(t=>[t.mesh,t.mesh.visible])
      w.streaming.fullDetail()
      const delta=[follow,wide].map((pose,j)=>{
        const data=pixels(pose)
        let max=0
        for(let i=0;i<data.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(data[i]-normal[j][i]))
        return max
      })
      for(const [tile,v] of original)tile.visible=v
      c.copy(follow)
      c.updateMatrixWorld()
      w.render()
      return delta
    })
    const key=async k=>{
      await page.keyboard.press(k)
      return page.evaluate(()=>{
        walk.step(.016)
        const s=walk.homes.s
        return [s.phase,s.revision,s.inventory.books,document.querySelector('#phonePanel').innerText]
      })
    }
    result.bootShaders=bootShaders
    result.inputs=[]
    for(const k of ['e','1','1']){
      result.inputs.push(await key(k))
      await snap('step'+result.inputs.length)
    }
    console.log(result.inputs)
    console.log(JSON.stringify(result))
    assert.deepEqual(result.inputs.map(r=>r[0]),['offered','offered','agreed'])
    await page.keyboard.press('p')
    await page.evaluate(()=>walk.ui.seek(300))
    const panel=page.locator('#phonePanel')
    await panel.waitFor({state:'visible',timeout:5000})
    result.home=await panel.innerText()
    await panel.getByText(/^Messages/).first().click({timeout:4000})
    await page.evaluate(()=>walk.ui.seek(600))
    result.messages=await panel.innerText()
    await snap('inbox')
    result.consumers=load().filter(i=>i.deps.includes('dating-and-romance')).map(i=>i.id)
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
 }finally{
  await browser?.close()
  rmSync(scratch,{recursive:true,force:true})
}
