import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve,join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const n=Number(process.argv[2]),out=resolve(process.argv[3])
assert([0,1,2].includes(n)&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chromium',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(100000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-10-07T02:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
     let seed=12345
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:1320,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:100000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    await page.waitForFunction(()=>walk.things.ready&&walk.furnitureQA)
    const setup=await page.evaluate(async()=>{
      const w=walk
      w.waterloo.set({sky:'Clear',minute:1320})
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
    assert.deepEqual(setup.slice(3),['Clear',1320])
    assert(Math.abs(setup[2]-3.099)<.001)
    await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
    await page.evaluate(async()=>{await document.fonts.ready;await walk.materialQA.settled()})
    await page.evaluate(async()=>{
      const w=walk,f=w.furnitureQA
      f.reset();w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23);w.update(0,true);await f.stage('switch');f.record();f.reset()
    })
    const call=(method,...args)=>page.evaluate(([method,args])=>walk.homeLightsQA.active[method](...args),[method,args])
    const stage=mode=>page.evaluate(mode=>walk.homeLightsQA.stage(mode),mode)
    const advance=ms=>call('advanceTo',ms)
    const down=()=>page.keyboard.down('e'),up=()=>page.keyboard.up('e')
    const records=[]
    async function take(name,ms){
      await advance(ms)
      const [s,follow,wide]=await page.evaluate(()=>{
        const f=walk.homeLightsQA.active
        f.record()
        return [f.stats(),f.camera(walk.renderer),f.camera(walk.renderer,true)]
      })
      for(const [view,bytes] of Object.entries({follow,wide}))writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(bytes,'base64'))
      records.push({name,...s})
      writeFileSync(join(out,'trace.json'),JSON.stringify(records,null,2))
      console.log(name,s.now,s.winner,s.cd,s.lux,s.events.map(e=>[e.event,e.time,e.detail]))
      return s
    }
    const times=(s,event)=>s.events.filter(e=>e.event===event).map(e=>e.time)
    const confirmed=(s,t=550)=>{
      assert.deepEqual(times(s,'commit'),[t]);assert.deepEqual(times(s,'sound'),[t])
      assert.deepEqual(times(s,'contact'),[t]);assert.equal(s.angle,.3)
    }
    if(n!==2)for(const mode of ['player','resident','interrupt','hold','touch','unpowered']){
      await stage()
      if(mode==='resident')await call('actor')
      if(mode==='unpowered')await call('supply',false)
      const before=await take(mode+'-initial',0)
      assert.equal(before.angle,-.3);assert.equal(before.cd,0)
      if(mode!=='resident')assert.equal(before.winner,'Turn on')
      await advance(100)
      if(mode==='resident')assert.equal(await call('plan'),'accepted')
      else if(mode==='touch')await page.evaluate(()=>walk.controls.arbitration.edge('interact',true,'1','touch'))
      else await down()
      await advance(150)
      if(mode==='touch')await page.evaluate(()=>walk.controls.arbitration.edge('interact',false,'1','touch'))
      else if(mode!=='hold'&&mode!=='resident')await up()
      await advance(200)
      if(mode==='hold')await down()
      if(mode==='interrupt')await page.keyboard.down('w')
      await advance(250)
      if(mode==='interrupt')await page.keyboard.up('w')
      const prior=await advance(549)
      assert.equal(prior.on,false);assert.deepEqual(times(prior,'sound'),[]);assert.deepEqual(times(prior,'commit'),[])
      const hit=await take(mode+'-contact',550),end=await take(mode+'-end',700)
      if(mode==='interrupt'){
        assert.deepEqual(times(end,'cancel'),[200]);assert(!end.on&&!times(end,'sound').length)
        continue
      }
      confirmed(hit);confirmed(end);assert.deepEqual(times(end,'finish'),[700])
      assert.deepEqual(end.events.map(e=>e.event),['begin','fit','contact','sound','commit','finish'])
      assert.equal(end.events[0].time,100);assert.equal(end.events[1].time,550)
      assert.equal(end.events[3].detail,537)
      if(mode==='unpowered')assert.equal(end.cd,0)
      else{
        assert.equal(end.cd,105);assert(Math.abs(end.lux-104.832)<.001)
        await call('supply',false)
        const cut=await take(mode+'-cut',700);assert(cut.on&&cut.cd===0)
      }
      await advance(800);await call('supply',true)
      assert.equal((await take(mode+'-restored',800)).cd,105)
      await advance(900);if(mode==='hold')await up()
      assert(await call('save'));await advance(1000);await call('reload')
      const loaded=await take(mode+'-reload',1000)
      confirmed(loaded);assert.equal(loaded.cd,105);assert.equal(loaded.controls,1);assert.equal(loaded.heads,1)
    }
    if(n!==2){
      // Leave the bay on a dead branch, stream out, then re-enter with power still absent.
      await stage();await call('supply',false);await take('away-initial',0);await advance(100);await down();await advance(150);await up()
      confirmed(await take('away-off',700));assert(await call('save'))
      await call('remove');assert.equal((await call('stats')).heads,0)
      await page.evaluate(()=>walk.p.teleport(-392.5,3.099,73,.73463))
      await advance(800);await call('pin');await call('reload')
      const off=await take('return-off',900)
      assert(off.on&&!off.cd);confirmed(off)
      await call('supply',true);confirmed(await take('return-lit',1000))
      await down();await advance(1050);await up()
      const flipped=await take('return-manual',1600)
      assert.deepEqual(times(flipped,'commit'),[550,1450]);assert(!flipped.on&&!flipped.cd)
    }
    if(n!==1){
      for(const kind of ['door','glass','wall','floor']){
        await stage();await call('barrier',kind)
        const start=await take(kind+'-initial',0)
        await advance(100);await down();await advance(150);await up()
        await take(kind+'-contact',550)
        const end=await take(kind+'-end',700)
        assert.deepEqual(end.feet,start.feet);assert.deepEqual(end.events,[])
        if(kind==='door'){
          await advance(900);await call('barrier','open');await take('opened',900)
          await advance(1000);await down();await advance(1050);await up()
          confirmed(await take('retry',1450),1450)
          assert.deepEqual(times(await take('recovered',1600),'finish'),[1600])
        }
      }
      for(const kind of ['access','hand','after','supply']){
        await stage();await take(kind+'-initial',0);await advance(100);await down();await advance(150);await up()
        await advance(549)
        if(kind!=='after')await call('tie',kind)
        await take(kind+'-contact',550)
        if(kind==='after'){await advance(560);await page.keyboard.down('w')}
        const end=await take(kind+'-end',700)
        if(kind==='after'){await page.keyboard.up('w');confirmed(end);assert.deepEqual(times(end,'cancel'),[560])}
        else{
          assert(!end.on&&!times(end,'sound').length)
          assert.deepEqual(times(end,kind==='hand'?'miss':'cancel'),[550])
        }
      }
      await stage('delay');await advance(100);await call('remove');await advance(200);await call('stage')
      await advance(300);assert(await call('settle'))
      const recovered=await take('late',300)
      assert.equal(recovered.heads,1);assert.equal(recovered.controls,1)
      await assert.rejects(stage('reject'),/rejected finish/)
      assert.equal((await call('stats')).heads,0)
      await call('stage');const retry=await take('finish-retry',300)
      assert.equal(retry.heads,1);assert.equal(retry.controls,1)
    }
    await page.evaluate(()=>walk.homeLightsQA.reset())
    assert.deepEqual(errors,[])
    console.log('PASS',n,records.length)
  }finally{await browser?.close();server.kill()}
})
