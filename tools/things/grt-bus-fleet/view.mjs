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
        if(view===8){c.position.set(85.12,8.09,-448.82);c.lookAt(87.75,7.38,-446.3)}
        const visible=w.avatar.group.visible
        // The pinned observer stands in the synthetic sweep. Exclude only
        // this observer in the equipment detail, retaining both normal views.
        if(view===8)w.avatar.group.visible=false
        if(view===9){c.position.set(94.15,8,-448.15);c.lookAt(92.41,7.62,-446.35)}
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
        w.avatar.group.visible=visible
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
      for(let i=0;i<33;i++)walk.update(.05)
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
    if(process.argv.includes('--access')){
      const at=async(t,action,extra={})=>lab('at',t,action?{action,...extra}:undefined)
      async function capture(name,t){
        const a=(await at(t)).access
        console.log(name,t,a)
        await pair(name)
        return a
      }
      const device={width:.65,length:1.05,kg:272}
      await reset('lfs',false,'Snow','bank')
      await capture('snow-start',0)
      assert(await at(0,'deploy'))
      const first=await capture('open-low',1)
      assert(first.door===1&&!first.passage)
      const low=await capture('kneel',1.5)
      assert(Math.abs(low.front-.254)<.001&&Math.abs(low.rear-.305)<.001)
      const locked=await capture('locked',4.5)
      assert(locked.passage&&Math.abs(locked.rise-.136)<.001&&Math.abs(locked.run-1.2124)<.001)
      await shot('ramp-close',8)
      assert(await at(4.5,'cross',{device}))
      assert.equal(await at(5,'stow'),false)
      await capture('held',5)
      await at(6.1)
      await shot('boarding',8)
      await shot('boarding-wide',1)
      assert((await capture('clear',18.5)).passenger)
      assert(await at(18.5,'stow'))
      assert((await capture('sealed',23)).sealed)
      for(const change of [{kg:272.01},{width:.751}]){
        await reset('lfs',false,'Snow','bank')
        await capture('limit-start-'+Object.keys(change)[0],0)
        await at(0,'deploy')
        assert.equal(await at(4.5,'cross',{device:{...device,...change}}),false)
        await capture('denied-'+Object.keys(change)[0],4.5)
      }
      await reset('lfs',false,'Clear','open')
      await capture('obstacle-start',0)
      assert(await at(0,'deploy',{cube:true}))
      assert.equal((await capture('blocked',1.5)).blocked,'ramp')
      await shot('blocked-close',8)
      await lab('at',2,{cube:false})
      assert((await capture('paused',2.1)).blocked)
      assert(await at(2.1,'deploy'))
      assert((await capture('resumed',5.1)).passage)
      await reset()
      await capture('fold-start',0)
      assert(await at(0,'fold'))
      assert.equal((await capture('left',.8)).capacity,37)
      assert(await at(1,'fold',{side:'right'}))
      assert.equal((await capture('both',1.8)).capacity,34)
      assert(await at(2,'park'))
      assert(await at(2,'belt'))
      await capture('belt',2)
      await shot('bay',9)
      assert.equal(await at(2.5,'unfold'),false)
      await capture('protected',2.5)
      await reset()
      assert.equal(await at(0,'fold',{occupied:true}),false)
      assert.equal((await capture('occupied',.8)).capacity,40)
      console.log('Passed access checks')
    }else{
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
    }
    await lab('dispose')
    }
    if(process.argv.includes('--access')){
      await start(27)
      await page.keyboard.down('d')
      await page.evaluate(()=>{for(let i=0;i<16;i++)walk.update(.05)})
      await page.keyboard.up('d')
      await page.evaluate(()=>{
        for(let i=0;i<6;i++)walk.update(.05)
        walk.chase.place(-1.72,.43)
        for(let i=0;i<8;i++)walk.update(.05)
      })
      await shot('signal')
      await page.keyboard.down('e')
      await page.evaluate(()=>walk.update(.05))
      await page.keyboard.up('e')
      await page.evaluate(()=>{for(let i=0;i<74;i++)walk.update(.05)})
      const deployed=await page.evaluate(()=>walk.grtLab.record().access)
      console.log('live ramp',deployed)
      assert(deployed.ramp===1&&deployed.passage&&!deployed.ready)
      await shot('requested')
      // Finish the call, allowing stow and closure before the early trial.
      await page.evaluate(()=>{pin(0);for(let i=0;i<100;i++)walk.update(.05)})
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
    await page.evaluate(()=>{walk.transit.shift.passengers.get(4235941).delete('q0');walk.update(0,true);for(let i=0;i<33;i++)walk.update(.05)})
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
      await page.evaluate(()=>{for(let i=0;i<108;i++)walk.update(1/60)})
      return page.evaluate(()=>{
        const {offer,reason,state,events,resolver}=walk.reachQA.snapshot()
        return {offer,reason,state,events:events.slice(-5),resolver:resolver.slice(-3),declined:walk.transit.shift.declinedUntil,ticket:obs().ticket}
      })
    }
    // Aim the ordinary chase at the aisle face of the kneeling reader.
    // Reproject after obstruction shortens or offsets the camera boom.
    const aimed=await page.evaluate(()=>{
      const c=walk.chase.camera
      const pad=c.position.clone().set(88.44354,7.6411,-445.81127)
      let yaw=-.28,pitch=.56
      for(let i=0;i<10;i++){
        walk.chase.place(yaw,pitch)
        for(let n=0;n<5;n++)walk.update(.05)
        c.updateMatrixWorld()
        const q=pad.clone().project(c)
        if(Math.hypot(q.x,q.y)<.01)break
        yaw-=q.x*c.aspect*.45
        pitch=Math.min(1.2,Math.max(-.38,pitch-q.y*.45))
      }
      return [yaw,pitch]
    })
    console.log('reader aim',aimed)
    for(const [yaw,pitch] of [aimed,[-.28,.6],[.14,.7]]){
      console.log('reader',await look(yaw,pitch))
      const r=await tap()
      console.log('foreign tap',r)
      if(r.declined)break
    }
    const foreign=await shot('foreign')
    assert.deepEqual([foreign.ticket,foreign.history],[0,back.history])
    await page.evaluate(pass=>{walk.city.state.data.transitPass=pass;pin(31)},pass)
    await look(...aimed)
    console.log('owned tap',await tap())
    console.log('repeat',await tap())
    const ticket=await shot('ticket')

    for(const t of [60,65,70]){
      await page.evaluate(t=>{pin(t);for(let i=0;i<33;i++)walk.update(.05)},t)
      const {offset:[x,,z],aboard}=await shot('pull'+t)
      assert.equal(aboard,4235941)
      assert(Math.abs(Math.hypot(x,z)-(t-60)*2.3)<.001)
    }
    assert.deepEqual([ticket.ticket,ticket.history-back.history],[4235941,1])
    assert.deepEqual(errors,[])
    console.log('Passed UW legacy bus observations')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
