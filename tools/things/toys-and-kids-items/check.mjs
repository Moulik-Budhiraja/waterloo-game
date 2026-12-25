import {addresses} from './addresses.mjs'
// Source-only game probe using the interaction check poses and tests/shifts-play.mjs request isolation.
import {build} from 'esbuild'
import {catalogPlugin} from '../../things/feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {createServer} from 'node:net'
const cases=process.argv[process.argv.indexOf('--case')+1].split(',').map(Number);assert(cases.every(n=>[1,2,3,4,5,6,7].includes(n)))
const base=resolve(process.argv[process.argv.indexOf('--out')+1])
assert(base!==process.cwd()&&!base.startsWith(process.cwd()+sep))
mkdirSync(base,{recursive:true})
const socket=createServer()
await new Promise(r=>socket.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+socket.address().port+'/?qa'
socket.close()
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:base,plugins:[catalogPlugin(),{name:'kids-qa',setup(b){
    b.onLoad({filter:/\/src\/main\.ts$/},({path})=>({loader:'ts',contents:readFileSync(path,'utf8')+"\nimport '../tools/things/toys-and-kids-items/qa.mjs'"}))
  }}],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const packed=process.env.KIDS_PACKED
const scratch=packed||mkdtempSync(join(base,'kids-'))
let browser
try{
  if(!packed)for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../../things/'+name+'/pack.mjs')
    pack(scratch)
  }
  console.log("Waiting for Chrome")
  browser=await chromium.launch({channel:'chrome',headless:true,timeout:180000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  console.log("Chrome ready")
  for(const n of cases){
  const out=cases.length===1?base:join(base,'case'+n)
  mkdirSync(out,{recursive:true})
  const runs=[]
  {
    const kind='chair'
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(720000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error'||msg.text().startsWith('detail'))console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const item=outputFiles.find(f=>f.path===base+path)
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
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:720000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    await page.waitForFunction(()=>walk.things.ready&&walk.furnitureQA)
    const setup=await page.evaluate(async()=>{
      const w=walk
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-392,73,0,.3)
      const l=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
      return [l.b.id,r.level,r.y,w.waterloo.value.sky,w.waterloo.value.minute]
    })
    console.log(setup)
    assert.deepEqual(setup.slice(0,2),[440380006,1])
    assert.deepEqual(setup.slice(3),['Clear',720])
    assert(Math.abs(setup[2]-3.099)<.001)
    await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
    await page.evaluate(async()=>{await document.fonts.ready;await walk.materialQA.settled()})
    for(const interrupt of [false,true]){
      const start=await page.evaluate(async kind=>{
        const w=walk,f=w.furnitureQA
        f.reset()
        w.p.teleport(-382.503132,w.rooms.active.y,79.524793,-.836163)
        w.chase.place(-.836163,.54)
        w.update(0,true)
        await f.stage(kind)
        window.stopLoungeTrace?.()
        window.loungeTrace=[]
        window.stopLoungeTrace=w.controls.arbitration.service.subscribe(e=>window.loungeTrace.push(e))
        f.record()
        return {view:w.info(),snap:f.snapshot()}
      },kind)
      assert(!start.view.blocked&&!start.view.wet)
      const frames=[]
      async function take(ms,photo=false){
        const entry=await page.evaluate(({kind,ms,photo})=>{
          const w=walk,f=w.furnitureQA,c=w.chase.camera
          f.advanceTo(ms)
          if(!photo)return {state:f.snapshot()}
          f.record()
          const saved=c.clone()
          const views={}
          for(const view of ['follow','wide']){
            if(view==='wide'){
              c.position.set(-381.885329,5.549,81.760245)
              c.lookAt(-381.689371,3.899,79.157612)
              c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
            }
            w.render()
            const times=[]
            for(let i=0;i<3;i++){
              const t=performance.now();w.render();times.push(performance.now()-t)
            }
            const {calls,triangles,textures}=w.info()
            views[view]={calls,triangles,textures,eye:c.position.toArray(),fov:c.fov,
              median:times.sort((a,b)=>a-b)[1],png:w.renderer.domElement.toDataURL().split(',')[1]}
          }
          c.copy(saved);c.updateMatrixWorld()
          return {state:f.snapshot(),views}
        },{kind,ms,photo})
        for(const [key,v] of Object.entries(entry.views??{})){
          writeFileSync(join(out,kind+(interrupt?'-cancel':'')+'-'+ms+'-'+key+'.png'),Buffer.from(v.png,'base64'))
          assert(v.calls>0&&v.triangles>0&&v.png.length>30000, 'invalid draw')
          delete v.png
        }
        frames.push(entry)
      }
      await take(0,!interrupt)
      await take(100)
      await page.keyboard.down('e')
      await take(150)
      await page.keyboard.up('e')
      await take(200)
      if(interrupt)await page.keyboard.down('w')
      await take(250)
      if(interrupt)await page.keyboard.up('w')
      await take(1000,true)
      if(!interrupt){
        await page.keyboard.down('w')
        await take(1050)
        await page.keyboard.up('w')
        await take(1500,true)
      }
      const arbitration=await page.evaluate(()=>window.loungeTrace)
      console.log(kind,interrupt,arbitration.map(e=>[e.event,e.reason]))
      runs.push({kind,interrupt,start,frames,arbitration})
      writeFileSync(join(out,'baseline.json'),JSON.stringify({setup,runs},null,2))
      console.log(kind,interrupt,start.snap.winner,frames[0].views,frames.at(-1).state.trace.map(e=>[e.event,e.time]))
    }
    const audit=await page.evaluate(async()=>{
      const w=walk,f=w.furnitureQA
      f.reset();w.p.teleport(-382.503132,w.rooms.active.y,79.524793,-.836163)
      w.chase.place(-.836163,.54);w.update(0,true);await f.stage('chair');f.record()
      const qa=await window.kidsQA()
      return qa.audit()
    })
    console.log(audit)
    assert.equal(audit.models.length,32)
    assert(audit.eye.every((x,i)=>Math.abs(x-[-383.615279,6.159057,81.095370][i])<.001))
    const evidence=[]
    if(n===7){
      await page.exposeFunction('saveKids',(name,png)=>writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64')))
      const control=await page.evaluate(()=>window.kidsQA.controls())
      for(const [state,pair] of Object.entries(control))for(const [i,v] of pair.entries()){
       writeFileSync(join(out,state+i+'.png'),Buffer.from(v.png,'base64'))
      }
      assert.deepEqual(control.enabled,control.disabled,'unassigned control changed')
      evidence.push(control.enabled.map(({png,...v})=>v))
      evidence.push(await page.evaluate(()=>window.kidsQA.vacancy()))
      const {grid,...result}=await page.evaluate(()=>window.kidsQA.detail())
      writeFileSync(join(out,'grid.png'),Buffer.from(grid,'base64'))
      console.log(result.costs,result.levels,result.next)
      evidence.push(result)
      assert.deepEqual([...result.levels].sort(),[0,1,2])
    }else if(n!==1){
      const {result,stages}=await page.evaluate(n=>window.kidsQA.trials(n),n)
      if(n===6)Object.assign(result,addresses())
      evidence.push({result,stages})
      const seen=new Map()
      for(const s of stages){
        const id=JSON.stringify({...s,name:undefined})
        const frames=seen.get(id)??await page.evaluate(s=>window.kidsQA.renderStage(s),s)
        seen.set(id,frames)
        for(const [view,png] of Object.entries(frames))writeFileSync(join(out,s.name+'-'+view+'.png'),Buffer.from(png,'base64'))
        console.log(s.name)
      }
    }else for(const [index,model] of audit.models.entries())for(let palette=0;palette<4;palette++){
      const name=model+'-'+palette
      const {frames,receipt}=await page.evaluate(async({index,palette})=>{
        const q=window.kidsQA
        await q.stage(index,palette)
        if(!q.fault(.001)||q.fault(.002))throw Error('bearing gap')
        return {frames:q.pair(),receipt:q.evidence()}
      },{index,palette})
      assert.equal(receipt.calls,receipt.cost.colourDraws)
      assert.equal(receipt.child,model.startsWith('chair'));assert(!receipt.adult)
      if(model.startsWith('pack'))assert(!receipt.oneHand)
      evidence.push({name,receipt})
      for(const [view,png] of Object.entries(frames))writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(png,'base64'))
      console.log(name,receipt.calls)
    }
    await page.evaluate(()=>window.kidsQA.release())
    writeFileSync(join(out,'evidence.json'),JSON.stringify({audit,evidence,errors},null,2))
    assert.deepEqual(errors,[])
    await page.context().close()
  }
  for(const {kind,interrupt,frames} of runs){
    const state=frames.find(f=>f.state.now===1000).state
    assert(state.trace.some(e=>e.event==='begin'))
    assert.equal(state.trace.filter(e=>e.event==='commit').length,interrupt?0:1)
    assert.equal(state.seat,!interrupt)
    if(!interrupt)assert(!frames.at(-1).state.seat)
    const events=frames.at(-1).state.trace
    for(const [marker,ms] of interrupt?[['cancel',210]]:[['contact',650],['commit',650],['finish',850],['vacated',1350]]){
      assert.equal(events.find(e=>e.event===marker)?.time,ms)
    }
  }
  }
}finally{await browser?.close();if(!packed)rmSync(scratch,{recursive:true,force:true})}
