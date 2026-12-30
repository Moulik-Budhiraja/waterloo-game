// Run from the claimed source with Node 24 and a separate output directory.
// Use the same build and deterministic launch as the bedroom probe.
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

import {catalogue} from '../../../src/things/tools-and-yard-equipment/index.ts'
const number=Number(process.argv[process.argv.indexOf('--case')+1])
assert.ok([0,1,2,3,4,5,6,36].includes(number))
const out=resolve(process.argv[process.argv.indexOf('--out')+1])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',timeout:90000,args:['--mute-audio','--enable-gpu',...(process.platform==='win32'?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--use-angle=metal']),'--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(360000)
    const errors=[]
    page.on('pageerror',e=>console.error(String(e)))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.parse('2026-07-04T21:30:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:1050,sky:'Clear'}))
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
      w.waterloo.set({sky:'Clear',minute:1050})
      if(!await w.go(630.84,-540.13,0,.32))throw Error('Travel failed')
      w.p.elapsed=0
      w.update(0,true)
    })
    await page.waitForFunction(()=>[...walk.yardLife.actors.keys()].some(y=>y.home===219955608),null,{timeout:90000})
    await page.evaluate(()=>walk.update(0,true))
    const log={}
    for(const view of ['player','wide','high']){
      const {data,...row}=await page.evaluate(view=>{
        const w=walk,c=w.chase.camera,saved=c.clone()
        const [yard,{actor,tool}]=[...w.yardLife.actors].find(([y])=>y.home===219955608)
        if(view!=='player'){
          c.fov=55;c.updateProjectionMatrix()
          c.position.set(...(view==='wide'?[637,24,-535]:[638,98,-520]))
          c.lookAt(630.84,18,-543.13);c.updateMatrixWorld()
        }
        w.render()
        const info=w.info(),eye=c.position.toArray(),fov=c.fov
        const data=w.renderer.domElement.toDataURL()
        c.copy(saved);c.updateMatrixWorld()
        const {year,month,day,minute,sky,celsius}=w.waterloo.value
        return {data,eye,fov,info,year,month,day,minute,sky,celsius,yard,
          surface:w.terrain.ground.surface(w.p.x,w.p.z),actor:actor.group.position.toArray(),
          visible:tool.visible,deck:tool.position.toArray(),finishes:tool.children.length}
      },view)
      log[view]=row
      console.log(view,row)
      writeFileSync(join(out,view+'.png'),Buffer.from(data.split(',')[1],'base64'))
    }
    writeFileSync(join(out,'baseline.json'),JSON.stringify({log,errors},null,2))
    assert.deepEqual(errors,[])
    assert(log.player.visible)
    const qa=async (method,...args)=>page.evaluate(([m,args])=>window.equipmentQA[m](...args),[method,args])
    const trace=[]
    const record=async name=>{
      const state=await qa('inspect')
      trace.push({name,...state})
      writeFileSync(join(out,'trace.json'),JSON.stringify(trace,null,2))
      for(const view of ['C','W','detail']){
        const data=await qa('capture',view)
        writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(data.split(',')[1],'base64'))
      }
      console.log(name,state.measured,state.fit.ok)
      return state
    }
    const trial=async (ms,patch,label)=>{
      await qa('advanceTo',ms)
      await qa('force',patch)
      return record(label)
    }
    assert.ok(log.player.eye.every((x,i)=>Math.abs(x-[631.26,21.131833,-535.669165][i])<=.001))
    if(number>=3){
      const {cases}=await import('./cases.mjs')
      await cases(number,qa,record)
    }
    if(number===0||number===1){
      for(const model of catalogue){
        await qa('fixture',{model})
        for(const working of [false,true]){
          const label=model+(working?'-work':'-store')
          const s=await trial(100,{working},label)
          assert.ok(s.fit.ok&&s.mass===s.dry&&s.fit.grips.length>=s.hands&&s.fit.bearings.length)
          assert.deepEqual(s.stored.map(n=>Math.ceil(n-.001)),s.fit.envelope.map((n,i)=>working&&model==='snow'?[540,870,840][i]:working&&model==='ladder'?[500,1180,140][i]:n))
          if(['snow','ladder'].includes(model))assert.deepEqual(s.measured.map(Math.round),s.fit.envelope)
        }
        for(const [ms,gap] of [[200,1],[300,2],[400,-1]]){
          const s=await trial(ms,{gap},model+'-gap'+gap)
          assert.equal(s.fit.ok,gap===1)
        }
        assert.equal((await trial(500,{exit:false,gap:0},model+'-exit')).fit.ok,false)
        if(model==='push')assert.equal((await trial(500,{width:683,exit:true},'narrow')).fit.ok,false)
      }
      await qa('fixture',{model:'push',bench:true})
      await record('calibration')
    }
    if(number===0||number===2){
      await qa('fixture',{model:'drill',storage:true})
      assert.equal((await trial(100,{slot:'wire',rods:2},'wire')).storage.ok,false)
      const deep=(await trial(100,{slot:'deep'},'deep')).storage
      assert.ok(deep.ok&&deep.volume===61152000&&deep.limit===76204800&&deep.gross===13700&&!deep.drillAccess)
      for(const glass of [true,false]){
        const s=(await trial(glass?200:300,{glass},glass?'glass':'clear')).storage
        assert.ok(s.visible&&s.withdraw===!glass)
      }
      await qa('fixture',{model:'rake',backing:[true,true]})
      await record('clips')
      assert.equal((await trial(400,{backing:[false,false]},'cradle')).fit.support,'cradle')
      assert.equal((await trial(400,{floor:false},'unsupported')).fit.ok,false)
      await page.route('**/tools-and-yard-equipment/rake/base-l0.glb',r=>r.fulfill({body:'broken'}),{times:1})
      await assert.rejects(()=>qa('fixture',{model:'rake'}),/digest/)
      await qa('fixture',{model:'rake'})
      const r=await record('retry')
      assert.ok(r.bindings===1&&r.parts===r.collisions)
    }
    await qa('dispose')
    assert.deepEqual(errors,[])

  }finally{await browser?.close();server.kill()}
})
