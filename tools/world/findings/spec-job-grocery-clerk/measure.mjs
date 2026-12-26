// Source-only game probe using T&T level 1 and the source-only routing from spec-home-lighting-fixtures.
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
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin()],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'grocer-'))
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
    const clock=Date.parse('2026-09-17T21:03:00Z')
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
    await page.evaluate(async()=>{
      const w=walk
      if(!await w.go(320.82624,837.80547,.677,.14))throw Error('travel')
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===225058918),1)
      await r.ready
      await document.fonts.ready
      w.rooms.enter(r)
      w.waterloo.set({minute:1023,sky:'Clear'})
    })
    for(const [name,u,v,turn,pitch,eye,aim] of [
      ['lane',-22.7425,10.192,1,.65,[-22.3,3.5,15],[-23.667,1,10]],
      ['aisle',-20.49,1.3,-1,.43,[-20.5,3.6,5.9],[-20,1,1.3]],
      ['floor',-20.49,4.9,0,.78,[-17.3,3.7,6.5],[-20.49,0,4.1]]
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
          probes:[[-24.647,10.314],[-22.466,9.54],[-22.466,12.2],[-20.49,4.1],[-20.49,3],[-22.7425,10.192],[-22.4725,10.615],[-20.49,2.35]].map(([u,v])=>{
            const [x,z]=r.world(u,v);return [u,v,w.phys.blocked(x,r.y+.2,z)]
          })}
        c.copy(old);c.updateMatrixWorld(true)
        return result
      },{u,v,turn,pitch,eye,aim,wide})
      rows.push({name,wide,...row})
      console.log(name,wide,row)
      await page.screenshot({path:resolve(out,name+(wide?'-wide':'')+'.jpg')})
      assert.equal(row.minute,1023)
      assert.equal(row.sky,'Clear')
      assert.ok(!row.blocked&&!row.wet)
      assert.equal(row.level,1)
    }
    await page.close()
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify({rows},null,2)+'\n')
  }
}finally{
  try{await browser?.close()}finally{rmSync(scratch,{recursive:true,force:true})}
}
