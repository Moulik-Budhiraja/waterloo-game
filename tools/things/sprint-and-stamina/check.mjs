import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep,isAbsolute} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'

const [, ,milestone,destination]=process.argv
assert(['1','2','3'].includes(milestone)&&destination&&isAbsolute(destination),'Pass 1, 2 or 3 and an absolute output directory')
const out=resolve(destination)
assert(!(out+sep).startsWith(resolve('.')+sep),'Output must be outside source')
mkdirSync(out,{recursive:true})
const when='2026-06-16T12:00:00-04:00'
const config={when,seed:138,sky:'Clear',viewport:[960,600],device:'desktop',pose:[588.2,172.3,0,.18],
  fixtures:{'player-activity-state':{isolate:true}},wait:['player-activity-state/ready']}
const results={}
function save(name,value){
  results[name]=value
  writeFileSync(resolve(out,'checks.json'),JSON.stringify(results,null,2)+'\n')
  console.log(name,JSON.stringify(value))
}
const near=(n,target,tol=.001)=>assert.ok(Math.abs(n-target)<=tol,n+' != '+target)
const box=(id,x,z,w,d)=>({id,position:[x,1.4,z],half:[w,1,d]})
const pane=box('pane',0,-1,1,.005),post=box('post',0,-1,.01,.01)

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:240000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(420000)
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/context lost/i.test(m.text()))errors.push('WebGL context lost')
      if(/player-controller cleanup/i.test(m.text()))errors.push(m.text())
      if(m.type()==='error')console.error(m.text().slice(0,300))
    })
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript({content:'window.wallClock=performance.now.bind(performance);('+prime.toString().replaceAll('epoch+elapsed','epoch').replace('advance(tick){','presentation(tick){').replace('walk.advance()', '')+')('+JSON.stringify(config)+')'})
    console.log("Opening game")
    await page.goto(url,{waitUntil:"domcontentloaded"})
    console.log("Loading world")
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    save('start',await page.evaluate(settle,config))
    const down=async(...keys)=>{for(const key of keys)await page.keyboard.down(key)}
    const up=async(...keys)=>{for(const key of keys)await page.keyboard.up(key)}
    await page.waitForFunction(()=>walk.gaitTest?.ready&&walk.staminaTest?.ready)
    console.log("Enabling sound")
    await page.click('#audio')
    await page.waitForFunction(()=>walk.sound.enabled&&!walk.sound.pending)
    let trial
    async function sample(label,seconds=0,hz=60){
      const name=trial+'-'+label
      const v=await page.evaluate(async([seconds,hz])=>{
        const {bodyLab:l,controllerTest:c,staminaTest:s,p,controls}=walk,initial=l.tick
        s.clock(seconds,hz)
        if(l.tick!==initial+Math.round(seconds*120))throw Error('Missing solve '+[l.tick,initial,seconds])
        await __take.drain()
        const {current,gate,weight,requests,starts,hud,sequence}=s.read()
        const events=c.trace().filter(e=>e.kind==='contact')
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        const row=document.querySelector('[data-gauge="stamina"]')
        return {phase:controls.activity.read().action?.phase,practice:s.read().practiceMetres,
          punches:s.trace().filter(e=>e.kind==='effort'&&e.interval.mode==='punch').length,current,gate,weight,requests,starts,sequence,d:l.origin[2]-p.z,speed:p.speed,held:controls.keys.size,
          meter:hud.stamina?.current,low:hud.stamina?.low,blocked:hud.suppressed,fill:row?.querySelector('.body-fill')?.getBoundingClientRect().width,
          notch:!!row?.querySelector('.body-alert'),contacts:events.map(e=>(e.after.step-1+e.contact.fraction)/120),
          events:s.trace().filter(e=>['empty','recovered'].includes(e.kind)).map(e=>e.kind)}
      },[seconds,hz])
      save(name,v)
      for(const wide of [false,true]){
        await page.evaluate(w=>walk.controllerTest.record(w),wide)
        await page.screenshot({path:resolve(out,name+(wide?'-wide':'-follow')+'.jpg'),quality:92})
      }
      near(v.meter,v.current)
      return v
    }
    async function reset(name,current=100,boxes=[],deny=false){
      trial=name
      await page.evaluate(async({current,boxes,deny})=>{
        await walk.controllerTest.reset('P',boxes)
        await capture.ready(['player-controller/ready','player-activity-state/ready'])
        await __take.drain()
        walk.gaitTest.reset()
        walk.staminaTest.isolate(true)
        walk.staminaTest.reset(current,deny)
        if(!walk.bodyLab.ready||Math.abs(walk.p.y+1.7355)>.001)throw Error('Wrong support')
      },{current,boxes,deny})
      return sample('reset')
    }
    const sprint=['Shift','w']
    try{
      if(milestone==='3'){
        await (await import('./training.mjs')).training({page,out,save,near,reset,sample,down,up,settle,config})
        assert.deepEqual(errors,[])
        return
      }
      if(milestone==='2'){
        await (await import('./shared.mjs')).shared({page,out,save,near,reset,sample,down,up})
        assert.deepEqual(errors,[])
        return
      }
      const start=await reset('sprint')
      assert.equal(start.fill,undefined)
      await down(...sprint)
      near((await sample('push',.3)).current,94)
      const run=await sample('release',.7)
      near(run.current,80);near(run.d,5.95);near(run.fill,80);assert.equal(run.sequence,120)
      await up(...sprint)
      const stop=await sample('brake',.2)
      near(stop.current,80);near(stop.d,6.65)
      near((await sample('delay',2.3)).current,80)
      near((await sample('refill',.5)).current,95)
      const full=await sample('full',1/6)
      near(full.current,100);assert.equal(full.fill,undefined)
      for(const [name,keys,hz] of [['walk',['w'],60],['still',['Shift'],60],['stick',[],60],['slow',sprint,30],['fast',sprint,120]]){
        await reset(name)
        if(keys.length)await down(...keys)
        else await page.evaluate(()=>walk.controllerTest.signal(1,0))
        const a=await sample('release',1,hz)
        if(keys.length)await up(...keys)
        else await page.evaluate(()=>walk.controllerTest.signal(0,0))
        near(a.current,keys.length===1?100:80);assert.equal(a.sequence,120)
        near(a.d,name==='walk'?1.19:name==='still'?0:5.95)
        const b=await sample('brake',.2,hz);near(b.current,a.current)
        near(b.d,name==='walk'?1.33:name==='still'?0:6.65)
      }
      await reset('warning',30)
      await down(...sprint)
      const quarter=await sample('quarter',.25)
      near(quarter.current,25);assert(quarter.low&&quarter.notch)
      const low=await sample('low',.25)
      near(low.current,20);assert(!low.gate)
      await up(...sprint)
      for(const deny of [false,true]){
        await page.emulateMedia({reducedMotion:deny?'reduce':'no-preference'})
        await reset(deny?'quiet':'winded',10,[],deny)
        await down(...sprint)
        const empty=await sample('empty',.5)
        near(empty.current,0);near(empty.d,2.45);assert(empty.gate)
        assert.deepEqual(empty.events,['empty']);assert.equal(empty.requests,1);assert.equal(empty.starts,deny?0:1)
        for(const [name,dt] of [['first',.35],['second',1],['third',1],['delay',.15]]){
          const a=await sample(name,dt)
          near(a.current,0);near(a.speed,3);near(a.weight,deny?0:name==='delay'?.5/.65:1)
        }
        const b=await sample('open',.5)
        near(b.d,11.45);near(b.current,15);assert(!b.gate);assert.deepEqual(b.events,['empty','recovered'])
        const c=await sample('again',.2)
        near(c.speed,7);near(c.current,11);assert.equal(c.requests,1)
        await up(...sprint)
      }
      await page.emulateMedia({reducedMotion:'no-preference'})
      await reset('pane',100,[pane])
      await down(...sprint)
      const hit=await sample('hit',1)
      near(hit.d,.705);assert.equal(hit.contacts.length,1);near(hit.contacts[0],.245822)
      near(hit.current,100-20*Math.sqrt(.6*.705/7))
      near((await sample('hold',1)).current,hit.current)
      await up(...sprint);await sample('release',.2);await down('s')
      near((await sample('retreat',.5)).d,.705-.49)
      await up('s')
      await reset('blur');await down(...sprint)
      near((await sample('before',.1)).current,98)
      await page.evaluate(()=>{
        window.dispatchEvent(new Event('blur'))
        walk.staminaTest.clock(10,60,true)
        window.dispatchEvent(new Event('focus'))
      })
      const resume=await sample('resume',.2)
      near(resume.current,98);near(resume.speed,0);assert.equal(resume.held,0)
      assert.deepEqual(await page.evaluate(()=>walk.staminaTest.faults()),[false,false,false])
      near((await sample('stale')).current,98)
      await up(...sprint)
      assert.deepEqual(errors,[])
    }finally{
      await page.evaluate(()=>{walk.controllerTest.clear();walk.bodyLab.clear();walk.controls.clear();walk.things.stop()}).catch(()=>{})
    }
  }finally{
    await browser?.close()
    if(server.exitCode===null){const closed=once(server,'exit');server.kill();await closed}
  }
})
