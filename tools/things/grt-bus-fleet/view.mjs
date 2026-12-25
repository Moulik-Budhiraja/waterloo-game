// Run in the source root with an absolute, disposable output directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import {isAbsolute,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'

const out=process.argv[2]
assert(isAbsolute(out)&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chromium',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('console',m=>{if(/GRT|error/i.test(m.text()))console.log(m.text().slice(0,240))})
    page.on('pageerror' ,e=>errors.push(String(e)))
    const c={when:'2026-12-17T08:16:00-05:00',seed:1262,sky:'Clear',wait:[],pose:[85.7,-449.7,-2.35,.13]}
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    page.setDefaultTimeout(90000)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&walk.navigation?.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    console.log(await page.evaluate(settle,c))
    // Only time, weather and starting pose are forced for the first trials.
    await page.evaluate(()=>{
      window.obs=()=>{
        const {p,transit,city,chase,site}=walk,s=transit.shift
        return {now:s.now,position:[p.x,p.y,p.z],heading:chase.yaw,sky:walk.waterloo.value.sky,
          offset:site.coachGroup.position.toArray(),stage:s.resident.stage,ticket:s.resident.ticket,
          aboard:s.aboard,history:city.state.data.history.length,seats:s.passengers.get(4235941)?.size||0,
          offer:s.offer(p),boarding:s.boarding()?.id,blocked:walk.info().blocked}
      }
      window.pin=(sec,sky='Clear')=>{
        walk.clockQA.pin(Date.parse('2026-12-17T13:16:00Z')+sec*1000,sky)
        walk.update(0,true)
      }
    })
    const shot=async(name,view=0)=>{
      const details=await page.evaluate(view=>{
        const w=walk,c=w.chase.camera,o=c.position.clone(),q=c.quaternion.clone()
        if(view===1){c.position.set(78,16,-420);c.lookAt(90,7,-447)}
        if(view===5){c.position.set(82,9,-439);c.lookAt(91,7.95,-446)}
        if(view===6){c.position.set(83,8.7,-444);c.lookAt(89,8.06,-445)}
        if(view===7){c.position.set(101,9,-447);c.lookAt(95,8,-448)}
        if(view>=2&&view<5){
          c.position.set(87.29,[26,81,202][view-2],-447.01)
          c.rotation.set(-Math.PI/2,-2.653,0,'YXZ')
        }
        c.updateMatrixWorld()
        w.render()
        const a=w.info()
        w.render()
        const b=w.info()
        const x={...obs(),eye:c.position.toArray(),fov:c.fov,
          stats:[a.calls,a.triangles,b.calls,b.triangles],wet:a.wet}
        c.position.copy(o)
        c.quaternion.copy(q)
        c.updateMatrixWorld()
        return x
      },view)
      console.log(name,JSON.stringify(details))
      await page.screenshot({path:resolve(out,name+'.jpg'),quality:85})
      return details
    }
    const start=async(t,sky='Clear')=>page.evaluate(async([t,sky])=>{
      walk.controls.clear()
      pin(t,sky)
      if(!await walk.go(87.29,-447.01,-2.653,.13))throw Error('Bay unavailable')
      await __take.drain()
      walk.update(0,true)
    },[t,sky])
    const move=async(yaw,n=21)=>{
      await page.evaluate(y=>walk.chase.yaw=y,yaw)
      await page.keyboard.down('w')
      await page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(.05)},n)
      await page.keyboard.up('w')
      await page.evaluate(()=>{for(let i=0;i<6;i++)walk.update(.05)})
    }
    if(!process.argv.includes('--ride-only')){
    const lab=(op,...args)=>page.evaluate(async([op,args])=>{
      let timer
      try{
        return await Promise.race([walk.grtLab[op](...args),new Promise((_,fail)=>{
          timer=setTimeout(()=>fail(Error('Coach wait expired '+op)),90000)
        })])
      }finally{clearTimeout(timer)}
    },[op,args])
    const pair=async name=>{await shot(name);await shot(name+'-wide',1)}
    const reset=async(...args)=>{
      const r=await lab('reset',...args)
      await page.evaluate(async()=>{await document.fonts.ready;await __take.drain()})
      assert.deepEqual([r.bodies,r.drivers,r.wheels.length,r.places],[1,1,6,41])
      console.log('binding',JSON.stringify(r))
      return r
    }
    for(const model of await page.evaluate(()=>walk.grtLab.variants)){
      await reset(model)
      await pair(model)
      await shot(model+'-nose',5)
      await shot(model+'-close',6)
      await shot(model+'-tail',7)
      assert.equal(await lab('at',.2,{duplicate:true}),false)
      assert.equal((await lab('trace')).filter(e=>e.error).length,1)
      await pair(model+'-invalid')
      assert.equal(await lab('at',.4,{duplicate:false}),true)
      const r=await lab('record')
      assert.deepEqual([r.bodies,r.drivers,r.model],[1,1,model])
      await pair(model+'-valid')
    }
    const startSign=(await reset()).sign
    assert.deepEqual([startSign.route,startSign.front],['13','The Boardwalk Station'])
    await pair('service')
    const destination={revision:2,route:'13',run:'fixture',head:'Southwood/Cedar via Ainslie Terminal'}
    await lab('at',.5,{destination});await pair('long')
    const paged=await lab('at',3)
    console.log('second page',paged.sign)
    assert.equal(paged.sign.side,'inal')
    await pair('page')
    await lab('at',3.1,{broken:'side'})
    const dark=(await lab('record')).sign
    assert.deepEqual([dark.side,dark.front,dark.rear],['',destination.head,'13'])
    await pair('broken')
    assert.equal(await lab('at',3.2,{destination:{...destination,revision:1,route:'9'}}),false)
    assert.deepEqual((await lab('record')).sign,dark)
    await pair('stale')
    await lab('at',3.3,{circuit:false})
    const outage=await lab('record')
    assert.deepEqual([outage.sign.front,outage.sign.side,outage.sign.rear,outage.power.traction],['','','','diesel'])
    await pair('outage')
    await lab('at',3.4,{circuit:true})
    assert.deepEqual((await lab('record')).sign,dark)
    await pair('restored')
    await lab('at',3.5,{lights:false})
    assert.equal((await lab('record')).lights,false)
    await pair('lights-off')
    await lab('at',3.6,{lights:true})
    await pair('lights-on')
    for(const model of ['lfse','hev','lfs']){
      await reset(model,true)
      await pair(model+'-last')
      const buffer=model==='hev'
      await lab('fixture',{delta:-1,buffer})
      const expected=buffer?'diesel':'stalled'
      assert.equal((await lab('record')).power.traction,expected)
      await pair(model+'-empty')
      await lab('at',.5,{delta:1,buffer})
      assert.equal((await lab('record')).power.traction,buffer?'motor':expected)
      await pair(model+'-refill')
      await lab('at',1,{restart:true})
      assert.equal((await lab('record')).power.traction,model==='lfs'?'diesel':'motor')
      console.log('power',model,await lab('trace'))
      await pair(model+'-restart')
    }
    await lab('dispose')
    }
    await start(0)
    assert.equal((await shot('closed')).now,29760)
    await move(-2.653)
    assert.equal((await shot('early')).aboard,0)
    await start(27)
    const open=await shot('open')
    assert.equal(open.boarding,4235941)
    assert(!open.blocked&&!open.wet)
    await shot('wide',1)
    for(let f=2;f<=4;f++)await shot('flight'+f,f)
    await move(-2.653)
    assert.equal((await shot('inside')).aboard,4235941)
    await page.keyboard.press('e')
    await page.evaluate(()=>{for(let i=0;i<10;i++)walk.update(.05)})
    assert.equal(await page.evaluate(()=>obs().ticket),0)
    await move(.48859)
    assert.equal((await shot('exit')).seats,0)
    await start(27,'Snow')
    await shot('snow')
    await shot('snowwide',1)
    await move(-2.653,4)
    assert.equal((await shot('interrupted')).aboard,0)
    await start(27,'Snow')
    await move(-2.653)
    assert.equal((await shot('snow-entry')).aboard,4235941)
    await move(.48859)
    await start(27,'Snow')
    // Synthetic load only. Keep weather, door approach, input and time unchanged.
    await page.evaluate(()=>{
      const s=walk.transit.shift
      s.passengers.set(4235941,new Set(Array.from({length:40},(_,i)=>'q'+i)))
      walk.update(0,true)
    })
    await move(-2.653)
    const full=await shot('full')
    assert.deepEqual([full.aboard,full.seats],[0,40])
    await start(27,'Snow')
    await page.evaluate(()=>{walk.transit.shift.passengers.get(4235941).delete('q0');walk.update(0,true)})
    await move(-2.653)
    const back=await shot('recovered')
    assert.deepEqual([back.aboard,back.seats,back.ticket],[4235941,40,0])
    // Supply the transfer prerequisite separately. No rail journey is simulated here.
    await page.evaluate(()=>{
      const r=walk.transit.shift.resident
      r.stage=4
      r.ready=0
      pin(27)
    })
    // Stop inside the aisle, then turn back to the reader. At the end
    // of the first walk the player can still be on its curb side.
    await move(-2.653,11)
    const look=async(yaw,pitch)=>page.evaluate(([yaw,pitch])=>{
      walk.chase.place(yaw,pitch)
      for(let i=0;i<5;i++)walk.update(.05)
      const {offer,reason,state}=walk.reachQA.snapshot()
      return {offer,reason,state,position:obs().position}
    },[yaw,pitch])
    const pass=await page.evaluate(()=>{
      const data=walk.city.state.data,original=data.transitPass
      data.transitPass={owner:'other',valid:true}
      walk.update(0,true)
      return original
    })
    async function tap(){
      await page.keyboard.down('e')
      await page.evaluate(()=>walk.update(.05))
      await page.keyboard.up('e')
      await page.evaluate(()=>{for(let i=0;i<36;i++)walk.update(.05)})
      return page.evaluate(()=>{
        const {offer,reason,state}=walk.reachQA.snapshot()
        return {offer,reason,state,declined:walk.transit.shift.declinedUntil,ticket:obs().ticket}
      })
    }
    for(const [yaw,pitch] of [[1.13,.35],[.49,.22],[1.45,.5],[.9,.64],[.49,.13]]){
      console.log('reader',await look(yaw,pitch))
      const r=await tap()
      console.log('foreign tap',r)
      if(r.declined)break
    }
    const foreign=await shot('foreign')
    assert.deepEqual([foreign.ticket,foreign.history],[0,back.history])
    await page.evaluate(pass=>{walk.city.state.data.transitPass=pass;pin(31)},pass)
    console.log('owned tap',await tap())
    console.log('repeat',await tap())
    const ticket=await shot('ticket')

    for(const t of [60,65,70]){
      await page.evaluate(t=>pin(t),t)
      const {offset:[x,,z],aboard}=await shot('pull'+t)
      assert.equal(aboard,4235941)
      assert(Math.abs(Math.hypot(x,z)-(t-60)*2.3)<.001)
    }
    assert.deepEqual([ticket.ticket,ticket.history-back.history],[4235941,1])
    assert.deepEqual(errors,[])
    console.log('Passed UW legacy bus observations')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
