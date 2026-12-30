// From source with Node 24, pass an existing external output folder and a free port.
import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [out,port]=process.argv.slice(2)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:port},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('server failed')})])
    browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--use-angle=vulkan','--enable-gpu','--mute-audio']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    page.on('pageerror',e=>console.error(e))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,350))})
    page.setDefaultTimeout(90000)
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null}}))
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      let seed=421
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
    },clock)
    console.log('Opening the private CIF view')
    page.on('response',res=>{if(res.status()>=400)console.error(res.status(),res.url().slice(0,180))})
    await page.goto('http://127.0.0.1:'+port+'/?qa&gym')
    console.log('Waiting for the player')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    console.log('Loading CIF')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-460,-607,0,.3)
      const room=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='CIF'),1)
      await room.ready
      w.rooms.enter(room)
    })
    console.log('CIF ready')
    const report={},failures=[]
    const reload=async()=>{
      await page.reload()
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await page.evaluate(async()=>{
        const w=walk
        w.freeze()
        await document.fonts.ready
        w.waterloo.set({sky:'Clear',minute:720})
        await w.go(-460,-607,0,.3)
        const room=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='CIF'),1)
        await room.ready
        w.rooms.enter(room)
      })
    }
    const run=(fn,arg)=>page.evaluate(fn,arg)
    const check=(ok,label)=>{if(!ok){failures.push(label);console.error('FAILED',label)}}
    const down=()=>page.keyboard.down('e'),up=()=>page.keyboard.up('e')
    const press=async()=>{await down();await up()}
    let name
    async function place(kind,variant='key'){
      name=kind+'-'+variant
      report[name]=[]
      const result=await run(async({kind,variant})=>{
        const w=walk,g=w.GymCase
        await g.place(kind,variant==='rolled')
        w.update(0,true)
        const a=g.capture().aim.clone().project(w.chase.camera)
        return {aim:a.toArray(),winner:w.controls.arbitration.service.current().interact?.key,
          grounded:w.p.grounded,y:w.p.y,bindings:g.counters().bindings}
      },{kind,variant})
      console.log(name,result)
      check(result.bindings===1&&result.grounded&&Math.abs(result.y-17.021)<.001,name+' room')
      return result.aim
    }
    async function at(ms,photo=false){
      const {state,close,wide}=await run(({ms,photo})=>{
        const w=walk,g=w.GymCase,c=w.chase.camera
        const state=g.advanceTo(ms)
        w.controls.arbitration.present(w.chase.bearing,true)
        if(!photo)return {state}
        const old=c.clone()
        function picture(){w.render();return w.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]}
        const close=picture()
        c.position.set(-463.204934,20.555,-610.340797);c.lookAt(-457.771095,18.005,-607.876373);c.updateMatrixWorld()
        const wide=picture()
        c.copy(old);c.updateMatrixWorld()
        return {state,close,wide}
      },{ms,photo})
      report[name].push(state)
      writeFileSync(join(out,'trace.json'),JSON.stringify(report))
      if(photo)for(const [view,data] of Object.entries({close,wide}))writeFileSync(join(out,name+'-'+String(ms).padStart(4,'0')+'-'+view+'.jpg'),Buffer.from(data,'base64'))
      return state
    }
    const has=(state,event,time)=>state.trace.some(e=>e.event===event&&e.time===time)
    const checks=[
      ['treadmill',750,2550,[550,750,1650,1800,2100,2550]],['elliptical',750,1750,[750,1000,1250,1500,1750]],
      ['bike',750,1750,[750,1000,1250,1500,1750]],['rower',750,3250,[750,1450,1750,3250]],
      ['power-rack',2290,3790],['bench',2590,4090],['dumbbell-rack',1150,2650],['cable-machine',750,2250],['kettlebell',1150,2650],
      ['mat',1277,2277,[1277,1777,2277]],['punching-bag',600,960,[600,840,960,1040,1840]]
    ]
    const filter=process.argv.slice(4)
    for(const [i,[kind,S,end,frames]] of checks.entries()){
      if(filter.length&&!filter.includes(kind))continue
      try{
        await place(kind);await down();await at(50);await up()
        if(kind==='punching-bag'){
          await page.mouse.click(480,270)
          await at(600,true);await at(700);await page.mouse.click(480,270)
        }
        for(const t of frames??[S,S+700,end-1,end]){
          if(kind==='punching-bag'&&t===600)continue
          const state=await at(t,t!==end-1)
          if(t===S)check(has(state,'commit',S),name+' start')
          if(t===end-1)check(!state.cycles,name+' early')
          if(t===end)check(state.cycles===1,name+' cycle')
          if(t>=S&&state.errors.some(e=>!(e.mm<=5)||e.angle>.05236))check(false,name+' fit '+t)
        }
        await at(Math.max(end,...frames??[])+1)
        await press()
        const final=await at(end+3800)
        check(final.phase==='idle'&&final.cycles===1&&has(final,'commit',S),name+' departure')
        if(i<4)for(const variant of ['hold','touch']){
          const [x,y]=await place(kind,variant)
          if(variant==='hold')await down()
          else await run(([x,y])=>{const end=walk.controls.arbitration.service.tap(x,y,'finger','scene');end(x,y)},[x,y])
          const state=await at(900)
          if(variant==='hold')await up()
          check(has(state,'contact',550)&&has(state,'commit',750),name+' entry')
        }
      }catch(error){console.error(error);failures.push(name);await up()}
    }
    if(!filter.length||filter.includes('extras')){
      await place('treadmill','power');await press();await at(549);await run(()=>walk.GymCase.supply(false));await at(900)
      await run(()=>walk.GymCase.supply(true));await at(1000);await press()
      check(has(await at(1750),'commit',1750),'power retry')
      await place('dumbbell-rack','empty');await run(()=>walk.GymCase.fail('slot'));await press()
      check(!(await at(1200)).trace.length,'empty rack')
      await place('cable-machine','stop');await run(()=>walk.GymCase.fail('stack'));await press()
      check(has(await at(1100,true),'blocked',1100),'stack collision')
      await at(1600);await run(()=>walk.GymCase.fail('stack'));check((await at(2400)).cycles===0,'unloaded return')
      await place('mat','rolled');await press()
      for(const t of [450,650,850,1150])await at(t,true)
      await place('punching-bag','miss');await run(()=>walk.GymCase.fail('miss'));await press();await at(700)
      await page.mouse.click(480,270);check(has(await at(960),'miss',840),'bag miss')
      await place('bike','resident');await run(()=>walk.GymCase.actor(true));await at(1);await press()
      for(const t of [750,1000,1750])await at(t,true)
      await at(1751);await run(()=>walk.GymCase.actor(false))
      check(has(await at(2101,true),'vacated',2101),'resident exit')
      check(has(await at(2901),'reset',2901),'pedal reset')
      await at(3000);await press();await at(3549);await page.keyboard.down('w')
      await run(()=>walk.update(.001));await page.keyboard.up('w')
      check(has(await at(3550),'cancel',3549),'movement before load')
      await place('bike','glass');await run(()=>walk.GymCase.block(true));await press()
      check(!(await at(500)).trace.length,'glass');await run(()=>walk.GymCase.block(false));await at(600);await press()
      check(has(await at(1350),'commit',1350),'aperture')
      for(const gap of [5,6]){
        await place('bike','gap'+gap);await run(n=>walk.GymCase.condition(n),gap);await press()
        check(has(await at(750),gap===5?'commit':'miss',gap===5?750:550),name)
      }
      await place('dumbbell-rack','break');await press();await at(1149);await run(()=>walk.GymCase.fail('support'))
      check(!has(await at(1150),'commit',1150),'support loss')
      await place('dumbbell-rack','forced');await press()
      const held=await at(1200)
      await run(()=>walk.GymCase.cradle(true))
      await at(1300)
      const released=await run(()=>walk.GymCase.force())
      check(released,'forced drop')
      if(released){
        const settled=await run(()=>{
          for(let i=0;i<120&&!walk.GymCase.capture().settled;i++)walk.update(.05)
          return walk.GymCase.capture()
        })
        check(settled.settled&&settled.cycles===0,'settled original')
        await run(async()=>{await walk.go(-473.969060,-612.096935,2.025358,.36)})
        await reload()
        await place('dumbbell-rack','reload')
        const found=await at(0,true)
        check(found.children[0].id===held.children[0].id&&found.children[0].place.anchor?.includes('/loose/'),'reload')
        await run(()=>{walk.GymCase.grant(true);walk.GymCase.cradle(false)})
        await at(100)
        await press()
        const restored=await at(200,true)
        check(restored.children[0].place.slot===held.slot,'return original')
      }
      // Let two real room loads finish out of order. Use different URLs so
      // Three's loader cannot coalesce both requests into one network read.
      let unblock,arrive
      const pending=new Promise(resolve=>{unblock=resolve}),seen=new Promise(resolve=>{arrive=resolve})
      await page.route('**/gym-equipment/rower.glb',async route=>{arrive();await pending;await route.continue()},{times:1})
      await page.route('**/gym-equipment/bench.glb',route=>route.abort(),{times:1})
      await run(()=>{window.oldLoad=walk.GymCase.place('rower')})
      await seen
      await run(async()=>{try{await walk.GymCase.place('bench')}catch{walk.GymCase.reset()}})
      await place('bike','restart')
      unblock()
      check(await run(async()=>!(await window.oldLoad)&&walk.GymCase.counters().bindings===1),'late completion')
      await press()
      check((await at(750)).trace.filter(e=>e.event==='commit').length===1,'single replacement binding')
    }
    console.log('failures',failures)
    writeFileSync(join(out,'failures.json'),JSON.stringify(failures))
    if(failures.length)process.exitCode=1
  }finally{server.kill();await browser?.close()}
})
