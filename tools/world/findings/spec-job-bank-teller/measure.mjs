// From source, pass an output directory outside source. Add --order for the two 30 Hz clips.
// Uses the grocery clerk's in-memory game routing and the work task kit's till sequence.
import {build} from 'esbuild'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const url='http://127.0.0.1:54762/?qa'
const {sites}=JSON.parse(readFileSync('public/assets/things/banking-and-cards/coverage.json'))
const counters=sites.filter(s=>s.counter)
console.log({sites:sites.length, unique:new Set(counters.map(s=>s.id)).size, machinesOnly:sites.length-counters.length,
  cities:Object.fromEntries(['Waterloo','Kitchener'].map(city=>[city,counters.filter(s=>s.city===city).length])),
  campus:counters.find(s=>s.id==='laurel-slc')})
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin()],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'teller-'))
let browser
try{
  for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../../../things/'+name+'/pack.mjs')
    pack(scratch)
  }
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const rows=[]
  {
    const page=await browser.newPage({viewport:{width:1060,height:648},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(100000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const recordOrder=process.argv.includes('--order')
    const clock=Date.parse(recordOrder?'2026-12-17T16:00:00Z':'2026-09-17T16:00:00Z')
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
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body?.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
    if(recordOrder){
      const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
      const pose=await page.evaluate(async()=>{
        const w=walk
        w.freeze()
        w.waterloo.set({minute:660,sky:'Clear'})
        await w.go(376.5,-244.87,-1.1088,.16)
        const room=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
        await room.ready
        w.rooms.enter(room)
        w.p.teleport(382.68852,room.y,-245.32957,-1.29234)
        w.chase.place(-1.29234,.14)
        w.update(0,true)
        for(let i=0;i<12;i++)w.update(1/24)
        w.render()
        const c=w.chase.camera
        return {info:w.info(),eye:c.position.toArray(),fov:c.fov,till:w.city.atTill(),date:w.city.workDay(),sky:w.waterloo.value.sky,minute:w.city.clock()}
      })
      console.log(pose)
      assert(pose.till)
      await snap('normal')
      const button=name=>page.getByRole('button',{name,exact:true})
      await page.keyboard.press('p')
      await page.keyboard.press('1')
      for(const label of ['Shifts','Call shift lead','Available until 22:00','Send résumé','Ask the cook']){
        await button(label).click({timeout:4000})
      }
      const frames=[]
      async function film(name,label){
        const b=await button(label).boundingBox({timeout:4000})
        await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
        for(let i=0;i<5;i++){
          if(i===1)await page.mouse.down()
          if(i===3)await page.mouse.up()
          frames.push(await page.evaluate(()=>{const c=walk.city,d=c.state.data,s=d.employment
            return [s.phase,s.minute,s.modules,s.receipts.length,d.cash,s.ticket,s.served,c.atTill()]}))
          await snap(name+i)
          await page.evaluate(()=>{walk.update(1/30);walk.render()})
        }
        writeFileSync(resolve(out,name+'.mjpeg'),Buffer.concat(Array.from({length:5},(_,i)=>readFileSync(resolve(out,name+i+'.jpg')))))
      }
      for(const label of ['Attend lesson','Attend lesson','Attend lesson','Offer to cover','Accept shift','Sign in'])await button(label).click({timeout:4000})
      await film('order','Ask for order')
      await film('sale','Ring up order')
      console.log(frames)
      assert.equal(frames[3][5],9000000018)
      assert.equal(frames[8][6],true)
    }else{
      await page.evaluate(async()=>{
        const w=walk
        if(!await w.go(-258.4074,-228.9661,1.4466,.12))throw Error('travel')
        const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='SLC'),0)
        await r.ready
        await document.fonts.ready
        w.rooms.enter(r)
        w.waterloo.set({minute:720,sky:'Clear'})
      })
      for(const [name,u,v,turn,pitch,eye,aim] of [
        ['desk',-15.64,-16.56,2,.48,[-19.5,2.6,-12.15],[-15.64,1.1,-15.57]]
      ])for(const wide of [false,true]){
        const row=await page.evaluate(({u,v,turn,pitch,eye,aim,wide})=>{
          const w=walk,r=w.rooms.active,c=w.chase.camera
          const [x,z]=r.world(u,v),a=r.yaw+turn*Math.PI/2
          w.p.teleport(x,r.y,z,a)
          w.chase.distance=4.5
          w.chase.place(a,pitch)
          w.update(0,true)
          const old=c.clone()
          const at=([u,y,v])=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
          if(wide){
            c.position.set(...at(eye))
            c.lookAt(...at(aim))
            c.fov=72
            c.updateProjectionMatrix()
            c.updateMatrixWorld(true)
          }
          const gl=w.renderer.getContext(),pixel=new Uint8Array(4),times=[]
          for(let i=-3;i<20;i++){
            const start=performance.now()
            w.render()
            gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            if(i>=0)times.push(performance.now()-start)
          }
          const {y,yaw,blocked,wet,calls,triangles,textures}=w.info()
          const result={x,y,z,yaw,blocked,wet,calls,triangles,textures,minute:w.waterloo.value.minute,
            sky:w.waterloo.value.sky,level:r.level,fov:c.fov,eye:c.position.toArray(),times:times.sort((a,b)=>a-b),
            roomYaw:r.yaw,probes:[[-15.64,-16.56],[-15.64,-15.57],[-15.64,-14.54],[-15.64,-13.44],[-15.64,-12.34]].map(([u,v])=>{
              const [x,z]=r.world(u,v);return [u,v,w.phys.blocked(x,r.y+.2,z)]
            })}
          c.copy(old);c.updateMatrixWorld(true)
          return result
        },{u,v,turn,pitch,eye,aim,wide})
        rows.push({name,wide,...row})
        console.log(name,wide,row)
        await page.screenshot({path:resolve(out,name+(wide?'-wide':'')+'.jpg')})
        assert.equal(row.minute,720)
        assert.equal(row.sky,'Clear')
        assert.ok(!row.blocked&&!row.wet)
        assert.equal(row.level,0)
      }
    }
    await page.close()
    assert.deepEqual(errors,[])
    if(!recordOrder)writeFileSync(resolve(out,'baseline.json'),JSON.stringify({rows},null,2)+'\n')
  }
}finally{
  try{await browser?.close()}finally{rmSync(scratch,{recursive:true,force:true})}
}
