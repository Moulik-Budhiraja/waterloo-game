// From source with Node 24. Supply a new output directory outside source.
// Run from source with milestone 1 and an absolute evidence directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'

import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

assert.equal(process.argv[2],"1")
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T16:00:00Z',errors=[],records=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const hasTouch of [false,true]){
    const page=await browser.newPage({viewport:{width:960,height:540},hasTouch,deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    page.setDefaultTimeout(90000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&walk.pickupQA&&walk.inventoryQA?.service&&walk.arbitrationQA&&walk.avatar.body&&walk.city.satchels.model&&
        document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    await page.evaluate(async()=>{
      await document.fonts.ready
      walk.freeze()
      await walk.arbitrationQA.reset({live:true,aim:'a'})
      walk.arbitrationQA.dispose()
      walk.chase.distance=2.7
      if(!await walk.go(37.20973230972723,42.02292282666313,-Math.PI/2,.6))throw Error('Travel failed')
    })
    const qa=(name,arg)=>page.evaluate(([n,a])=>walk.pickupQA[n](a),[name,arg])
    async function view(label){
      if(label==='coffee-hold-contact'){
        await qa('capture','close')
        await page.screenshot({path:resolve(out,'close.jpg')})
      }
      for(const wide of [false,true]){
        await qa('capture',wide)
        await page.screenshot({path:resolve(out,label+(wide?'-wide':'')+'.jpg')})
      }
    }
    let label
    const mark=async(t,name)=>{
      const row=await qa('advanceTo',t)
      records.push({label,name,...row})
      if(name)await view(label+'-'+name)
      return row
    }
    const stage=async(kind,variant)=>{
      label=kind+'-'+variant
      const start=await qa('stage',kind)
      console.log(label,start.winner)
      assert.match(start.winner??'',/^pick-up-and-hold\//)
      records.push({label,name:'start',...start})
      return start
    }
    const count=(v,type)=>v.events.filter(e=>e.type===type).length
    const fitted=v=>{
      assert.equal(v.grip,1,JSON.stringify(v))
      assert.equal(v.place.slot,'right')
      assert.equal(v.hands.id,v.selection)
      assert.equal(count(v,'commit'),1)
      assert.ok(v.fit.position<=.005&&v.fit.angle<=.05236&&v.fit.gap>=-.002,JSON.stringify(v.fit))
    }
    const empty=v=>{assert.equal(count(v,'commit'),0);assert.equal(v.grip,0);assert.ok(!v.hands)}
    for(const kind of ['coffee','phone','wallet','book']){
      for(const mode of hasTouch?['touch']:['hold','tap']){
        const start=await stage(kind,mode)
        await view(label+'-start')
        if(mode==='touch')await page.tap('#act')
        else await page.keyboard.down('e')
        if(mode==='hold'){await mark(.2);await page.keyboard.down('e')}
        if(mode==='tap'){await mark(.05);await page.keyboard.up('e')}
        empty(await mark(.57))
        const contact=await mark(.58,'contact')
        fitted(contact)
        assert.equal(count(contact,'begin'),1)
        assert.equal(count(contact,'fit'),1)
        assert.deepEqual(contact.pose,start.pose)
        assert.deepEqual((await mark(.64)).pose,start.pose)
        if(mode==='hold'){await mark(.9);await page.keyboard.up('e')}
        const end=await mark(1.12,'transport')
        fitted(end)
        assert.equal(count(end,'finish'),1)
        assert.notDeepEqual(end.pose,start.pose)
      }
    }
    if(hasTouch){await page.close();continue}
    await stage('coffee','bench')
    await qa('aim',true)
    await view(label+'-aim')
    await page.keyboard.press('e')
    const away=await mark(.75,'final')
    assert.equal(count(away,'begin'),0)
    await qa('reset')
    await page.evaluate(async()=>{await walk.arbitrationQA.reset({live:true});walk.arbitrationQA.dispose()})
    for(const mode of ['wall','door','glass','floor','exit','miss','replace','take','permission']){
      const start=await stage('phone',mode)
      if(mode==='exit')await qa('obstacle','exit')
      await view(label+'-start')
      if(mode==='replace'||mode==='miss')await qa('simulateFailure',mode)
      await page.keyboard.down('e')
      await mark(.05)
      await page.keyboard.up('e')
      if(['exit','replace'].includes(mode)){
        const refused=await mark(.58,'refused')
        empty(refused);assert.equal(count(refused,'begin'),0)
        continue
      }
      if(mode==='miss'||mode==='take'||mode==='permission'){
        await mark(.57)
        if(mode==='take')await qa('simulateFailure',mode)
        if(mode==='permission')await qa('permission',false)
        const v=await mark(.58,'failed')
        empty(v)
        assert.equal(count(v,mode==='miss'?'miss':'cancel'),1)
        assert.equal(count(await mark(.68,'final'),'finish'),1)
        continue
      }
      await mark(.30)
      await qa('obstacle',mode)
      await page.evaluate(()=>walk.update(0,true))
      const interrupted=await mark(.30,'blocked')
      assert.equal(count(interrupted,'cancel'),1)
      const recovered=await mark(.40,'recovered')
      empty(recovered)
      assert.deepEqual(recovered.pose,start.pose)
      assert.ok(Math.hypot(...start.feet.map((n,i)=>n-recovered.feet[i]))<.001)
      await mark(.50)
      await qa('obstacle','')
      await mark(.60);await qa("aim")
      await page.keyboard.down('e')
      await mark(.65);await page.keyboard.up('e')
      fitted(await mark(1.18,'contact'))
      fitted(await mark(1.72,'final'))
    }
    await stage('ordinary','chase')
    await view(label+'-start')
    await page.keyboard.press('e')
    fitted(await mark(.58,'contact'))
    fitted(await mark(1.12,'final'))
    await stage('ground','paving')
    await view(label+'-start')
    await page.keyboard.press('e')
    await mark(.20)
    await page.keyboard.down('s')
    const stopped=await mark(.20+1/60,'interrupt')
    await page.keyboard.up('s')
    empty(stopped)
    assert.equal(count(stopped,'cancel'),1)
    empty(await mark(.60,'final'))
    await page.close()
    }
    assert.deepEqual(errors,[])
    console.log('M1 passed')
  }finally{
    await browser?.close();server.kill()
    writeFileSync(resolve(out,'trace.json'),JSON.stringify({records,errors},null,2))
  }
})
