// Run in the source root with an absolute, disposable output directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import {isAbsolute,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'

const out=process.argv[2]
assert(isAbsolute(out)&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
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
        if(view>=2){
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
    await page.keyboard.press('e')
    await page.keyboard.press('e')
    const ticket=await shot('ticket')
    assert.deepEqual([ticket.ticket,ticket.history-back.history],[4235941,1])
    for(const t of [60,65,70]){
      await page.evaluate(t=>pin(t),t)
      const {offset:[x,,z],aboard}=await shot('pull'+t)
      assert.equal(aboard,4235941)
      assert(Math.abs(Math.hypot(x,z)-(t-60)*2.3)<.001)
    }
    assert.deepEqual(errors,[])
    console.log('Passed UW legacy bus observations')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
