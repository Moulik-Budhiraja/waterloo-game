import {live} from './live.mjs'
// From source with Node 24. Supply a new output directory outside source.
// Pass milestone 1, 2 or 3 and an absolute evidence directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'

import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

const milestone=Number(process.argv[2])
assert.ok([1,2,3].includes(milestone))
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
    for(const hasTouch of milestone>=2?[milestone===3&&/[po]/.test(process.env.PICKUP_CASES??'')]:[false,true]){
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
    const qa=(name,...args)=>page.evaluate(([n,...a])=>walk.pickupQA[n](...a),[name,...args])
    async function view(label){
      if(label.endsWith('-carry-sat')){
        await qa('capture','close')
        await page.screenshot({path:resolve(out,label+'-close.jpg')})
      }
      if(label==='coffee-hold-contact'||label==='box-carry-contact'){
        await qa('capture','close')
        await page.screenshot({path:resolve(out,'close.jpg')})
      }
      for(const wide of [false,true]){
        await qa('capture',wide)
        await page.screenshot({path:resolve(out,label+(wide?'-wide':'')+'.jpg')})
      }
    }
    if(milestone===3){
      const failures=[]
      for(const part of (process.env.PICKUP_CASES??'8567s').split(',')){
        try{await live(page,out,records,qa,view,part)}
        catch(error){
          failures.push(error);console.error(part,error)
          await page.evaluate(()=>localStorage.clear())
          await page.reload()
          await page.waitForFunction(()=>window.walk?.things.ready&&walk.pickupQA&&walk.avatar.body&&walk.city.satchels.model&&document.body.classList.contains('ready'))
        }
      }
      await page.close()
      if(failures.length)throw failures[0]
      continue
    }
    let label
    const mark=async(t,name)=>{
      const row=await qa('advanceTo',t)
      records.push({label,name,...row})
      if(milestone===2)for(const sample of row.samples)for(const f of sample.fits)
        assert.ok(f.status==='fit'&&f.position<=.005&&f.angle<=.05236&&f.gap>=-.002,JSON.stringify([label,sample]))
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
    if(milestone===2){
      const tap=async t=>{
        await page.keyboard.down('e');await mark(t+.05);await page.keyboard.up('e')
      }
      const home=async()=>page.evaluate(async()=>{
        walk.pickupQA.reset()
        await walk.arbitrationQA.reset({live:true,aim:'a'});walk.arbitrationQA.dispose()
      })
      const fit=v=>{
        assert.equal(v.grip,v.kind==='coffee'?1:2,JSON.stringify([v.events.map(e=>[e.type,e.reason]),v.fits]))
        assert.equal(v.fits.length,v.grip)
        assert.equal(v.hands.id,v.selection)
        assert.equal(v.hands.hands,v.grip)
        assert.equal(count(v,'commit'),1)
        for(const f of v.fits)assert.ok(f.status==='fit'&&f.position<=.005&&f.angle<=.05236&&f.gap>=-.002,JSON.stringify(f))
      }
      async function walkBack(){
        const first=await mark(1.2)
        await page.keyboard.down('s')
        const walk=await mark(1.4,'walk')
        await page.keyboard.down('Shift')
        const run=await mark(1.65,'run')
        await page.keyboard.up('Shift');await page.keyboard.up('s')
        const coast=await mark(1.65+20/60,'coast')
        assert.ok(walk.speed>0&&run.running>0,JSON.stringify([walk.speed,run.running]))
        return [walk,run,coast].map(v=>{
          if(first.grip)fit(v)
          return v.feet.map((n,i)=>n-first.feet[i])
        })
      }
      await home()
      await stage('box','empty')
      await qa('permission',false)
      const reference=await walkBack()
      for(const kind of ['box','laptop','bag','coffee','natural']){
        await home()
        const start=await stage(kind,'carry')
        await view(label+'-start')
        await tap(0)
        empty(await mark(.57))
        const contact=await mark(.58,'contact')
        fit(contact)
        assert.deepEqual(contact.pose,start.pose)
        if(kind==='bag'){
          assert.equal(contact.gross,520)
          assert.deepEqual(contact.held.map(v=>v[1]).sort(),[0,2])
        }
        assert.deepEqual((await mark(.64)).pose,start.pose)
        const end=await mark(1.12,'transport')
        fit(end)
        if(kind==='natural')continue
        await page.mouse.click(480,270)
        const used=await mark(1.18)
        assert.equal(used.uses,1)
        assert.equal(used.strike,end.strike)
        if(kind==='coffee'){
          const cycles=await qa('gait')
          records.push({label,cycles})
          for(const cycle of cycles){
            const x=cycle.map(row=>row.arm[0])
            assert.ok(Math.max(...x)-Math.min(...x)>.1)
            for(const row of cycle)assert.equal(row.fits[0].status,'fit')
          }
        }
        const path=await walkBack()
        for(let i=0;i<3;i++)assert.ok(Math.hypot(...path[i].map((n,j)=>n-reference[i][j]))<.001,JSON.stringify([reference,path]))
        await page.evaluate(async()=>{
          await walk.arbitrationQA.reset({live:true,aim:'a'});walk.arbitrationQA.dispose();walk.update(0,true)
        })
        const now=await qa('clock')
        await mark(now,'bench')
        await tap(now)
        const sat=await mark(now+.75,'sat')
        assert.ok(sat.seat,JSON.stringify([sat.winner,sat.action,sat.hands]));fit(sat)
        const early=await mark(now+.8)
        await tap(now+.8)
        // The live bench retains the transfer through its 200 ms settle.
        // A fresh edge after recovery is required on that path.
        if(early.action?.phase==='recovering'){
          const ready=await mark(now+1.05)
          assert.match(ready.winner??'',/stand$/)
          await tap(now+1.05)
        }
        const stood=await mark(now+1.55,'stood')
        assert.ok(!stood.seat);fit(stood)
        await mark(now+2.1)
        await qa('aim',true)
        assert.match((await qa('trace')).winner??'',/sit$/)
        await qa('obstacle','lap')
        await tap(now+2.1)
        const denied=await mark(now+2.85,'blocked')
        assert.ok(!denied.seat);fit(denied)
      }
      for(const kind of ['large','heavy','fixed','occupied','box']){
        await home()
        await stage(kind,'refuse')
        if(kind==='box')await qa('simulateFailure','left')
        await view(label+'-start')
        await tap(0)
        const refused=await mark(.58,'refusal')
        empty(refused)
        assert.equal(count(refused,kind==='box'?'miss':'refusal'),1)
        empty(await mark(1.12,'final'))
      }
      await home()
      await stage('box','drop')
      await view(label+'-start')
      await tap(0)
      fit(await mark(.58,'contact'))
      await mark(1.30)
      await qa('obstacle','exits')
      await page.keyboard.press('t')
      const held=await mark(1.4,'blocked')
      fit(held);assert.equal(count(held,'release'),0)
      await qa('obstacle','')
      await mark(1.5);await page.keyboard.press('t')
      const air=await mark(1.67,'air')
      assert.equal(count(air,'release'),1)
      assert.equal(air.grip,0)
      assert.doesNotMatch(air.winner??'',/^pick-up-and-hold/)
      await mark(1.86);await qa('aim')
      const landed=await mark(1.86,'landed')
      assert.equal(count(landed,'settled'),1)
      assert.match(landed.winner??'',/^pick-up-and-hold/)
      await page.close();continue
    }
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
    console.log('M'+milestone+' passed')
  }finally{
    await browser?.close();server.kill()
    writeFileSync(resolve(out,'trace.json'),JSON.stringify({records,errors},null,2))
  }
})
if(milestone===3&&!process.env.PICKUP_CASES){
  const counter=spawn(process.execPath,['tools/things/pick-up-and-hold/orders.mjs',resolve(out,'orders')],{stdio:'inherit'})
  assert.equal((await once(counter,'exit'))[0],0)
}
