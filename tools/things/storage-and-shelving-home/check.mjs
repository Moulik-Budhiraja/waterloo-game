import {acceptance} from './acceptance.mjs'
import {operations} from './operations.mjs'
// Run from the claimed source with Node 24 and a separate output directory.
// Reproduce the interaction kit's temporary TV-bay cupboard in the actual game.
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

import {trials} from './trials.mjs'
import {matrix} from './matrix.mjs'
import {execFileSync} from 'node:child_process'
const option=k=>process.argv[process.argv.indexOf(k)+1]
const cases=option('--case').split(',').map(Number),id=cases[0]
assert(cases.every(n=>[6,7,8].includes(n))|| (cases.length===1?[1,2,3,4,5].includes(id):cases.every(n=>[3,4,5].includes(n))))
const out=resolve(option('--out'))
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
execFileSync(process.execPath,['tools/world/findings/spec-storage-and-shelving-home/probe.mjs'],{stdio:'inherit'})
writeFileSync(join(out,'proposals.json'),JSON.stringify(matrix(),null,2))
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH??[chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>existsSync(p)),timeout:90000,args:['--mute-audio','--enable-gpu',...(process.platform==='linux'?['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']:['--use-angle=metal']),'--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
      const obs=new MutationObserver(()=>{
        if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();obs.disconnect()}
      })
      obs.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.furnitureQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-392,73,0,.3)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='RSH'),1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
    })
    await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate'))
    const live=await page.evaluate(async()=>{
      const w=walk,f=w.furnitureQA,c=w.chase.camera
      f.reset()
      w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23)
      w.update(0,true)
      await f.stage('cupboard')
      f.record()
      const saved=c.clone(),shown=w.avatar.model.visible
      function snap(){w.render();return w.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]}
      const state=f.snapshot(),eye=c.position.toArray(),normal=snap()
      c.fov=55;c.updateProjectionMatrix();c.position.set(-382.157532,5.499,81.264962)
      c.lookAt(-378.769394,4.559,80.883438);c.updateMatrixWorld()
      w.avatar.model.visible=true
      const wide=snap()
      w.avatar.model.visible=shown;c.copy(saved);c.updateMatrixWorld()
      return {normal,wide,state,eye,dry:!w.p.swimming}
    })
    function image(key,data){writeFileSync(join(out,key+'.jpg'),Buffer.from(data,'base64'))}
    image('N',live.normal);image('W',live.wide)
    const {state,eye,dry}=live
    console.log('control',state.winner,state.control,eye,state.grounded,dry)
    assert(state.grounded&&dry&&!state.busy&&state.winner==='Open')
    const near=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<=.001)
    assert(near(eye,[-378.993152,6.189689,81.872014]))
    assert(near(['x','y','z'].map(k=>state.control[k]),[-379.212241,4.289,81.092106]))
    const records={state,eye}
    const names='tall short cube low study display console bench wall china narrow shoe boot tub wire deep'.split(' ')
    if(id>=6)await acceptance(page,out,cases,names,image)
    else if(id>2)for(const n of cases)await operations(page,out,n,image)
    else for(const key of names){
      const steps=trials(id,key)
      const result=await page.evaluate(async({key,steps})=>{
        const q=window.storageQA
        q.fixture(key)
        await q.prepare()
        const start=q.settled(),shots={}
        for(const name of ['normal','wide','detail'])shots[name]=q.capture(name)
        const outcomes=[]
        for(const {ms,controls,extra} of steps){
          q.force(controls,extra);outcomes.push(q.advanceTo(ms).ok)
          for(const view of ['normal','wide']){
            if(q.capture(view)!==shots[view])throw Error(key+' mesh changed during preview '+ms)
          }
        }
        return {start,shots,outcomes}
      },{key,steps})
      for(const [view,data] of Object.entries(result.shots))image(key+'-'+view,data)
      console.log(key,result.start.ok,result.start.points,result.start.info.size)
      assert(result.start.ok)
      assert.deepEqual(result.outcomes,steps.map(s=>s.expected))
      for(const {error,surface,period,sample,repeated} of result.start.info.samples){
        assert(surface.part&&period>0&&Number.isFinite(sample.roughness))
        assert(error<.000001,key+' metric UV '+error)
        assert.equal(period,['metals','plastics'].includes(sample.family)?.25:.5)
        assert([...sample.normal,...repeated.normal,...sample.colour,...repeated.colour].every(Number.isFinite))
      }
      records[key]={...result.start,steps,outcomes:result.outcomes}
    }
    await page.evaluate(()=>storageQA.dispose())
    writeFileSync(join(out,'records.json'),JSON.stringify(records,null,2))
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
