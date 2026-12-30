import {launchOptions} from './replay.mjs'
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

export async function run(out,n,exercise,touch=false){
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({timeout:90000,...launchOptions(['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist'])})
    const page=await browser.newPage({hasTouch:touch,viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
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
    async function enter(){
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
    await page.evaluate(()=>{
      walk.furnitureQA.reset()
      walk.p.teleport(-382.503132,walk.rooms.active.y,79.524793,-.836163)
      walk.chase.place(-.836163,.54)
      walk.update(0,true)
    })
    }
    await enter()
    const call=(name,...args)=>page.evaluate(([k,...a])=>walk.homeDesksQA[k](...a),[name,...args])
    const at=ms=>call('advanceTo',ms)
    const log={}
    async function capture(id,show=true){
      for(const wide of [false,true]){
        const {data,...camera}=await call('capture',wide,show)
        const key=id+(wide?'-wide':'-normal')
        writeFileSync(join(out,key+'.jpg'),Buffer.from(data,'base64'))
        log[key]={camera,state:await call('inspect')}
      }
    }
    const {desks,chairs}=await import('../../../src/things/desks-and-office-chairs-home/fit.ts')
    const failures=[]
    if(exercise)await exercise({page,call,at,log,capture,out})
    else if(n>=4){for(const i of n===47?[4,5,6,7]:[n]){await (await import("./work.mjs")).exercise({n:i,call,at,page,capture,log,out,enter});console.log("passed",i)}}else if(n===1){
      for(const desk of desks)for(const chair of chairs){
        const f=await call('fixture',desk,chair)
        assert(f.fit.ok)
        console.log(desk,chair,f.winner,f.fit.sides)
        await capture(desk+'-'+chair)
        const {data,...camera}=await call('capture',false,false,true)
        writeFileSync(join(out,desk+'-'+chair+'-detail.jpg'),Buffer.from(data,'base64'))
        log[desk+'-'+chair+'-detail']=camera
        await at(100);await call('record');await page.keyboard.down('e');await at(150);await page.keyboard.up('e')
        const seated=await at(850)
        await at(1200);await call('record');await page.keyboard.down('e');await at(1250);await page.keyboard.up('e')
        const stood=await at(1550)
        log[desk+'-'+chair+'-cycle']={seated,stood}
        if(!seated.seat||stood.seat)failures.push(desk+'-'+chair)

      }
      await call('fixture','full','task','player',true)
      await capture('bench',false)
    }
    if(n===3){
      for(const chair of chairs){
        for(const kind of ['key','touch','resident','busy','glass','door','wall','floor','move','support','thigh','return','jump']){
          const name=chair+'-'+kind
          try{
          const start=await call('fixture','full',chair,kind==='resident'?'resident':'player')
          console.log('start',name,start.winner,start.pos)
          const key=async down=>{
            if(down)await call('record')
            if(kind==='resident'){if(down)await call('input','resident')}
            else if(kind==='touch')await call('input','touch',down)
            else if(down)await page.keyboard.down('e')
            else await page.keyboard.up('e')
          }
          const tap=async ms=>{await at(ms);await key(true);await at(ms+50);await key(false)}
          const barrier=['glass','door','wall','floor'].includes(kind)
          if(barrier)await call('obstacle',kind)
          if(kind==='busy'){
            await call('input','resident')
            assert((await at(800)).resident)
            await tap(1000)
            const end=log[name]=await at(1800)
            assert(!end.seat&&end.resident&&!end.trace.some(e=>e.actor==='player'&&e.event==='begin'))
            continue
          }
          await at(100)
          await key(true)
          if(kind==='key'){await at(200);await key(true)}
          if(barrier){
            await at(150);await key(false)
            assert.equal((await at(900)).trace.length,0)
            await call('obstacle','open')
            await tap(1100)
            const end=log[name]=await at(1850)
            assert(end.seat,name)
            continue
          }
          if(kind==='move'){
            await at(500);await page.keyboard.down('w');await at(550);await page.keyboard.up('w')
          }
          if(kind==='support'||kind==='thigh'){await at(640);await call('force',kind)}
          const contact=await at(650)
          await at(850)
          if(kind==='key'||kind==='resident'){
            await capture(name+'-850')
            const {sole,gaps}=log[name+'-850-wide'].state.contacts
            assert(sole.every(v=>Math.abs(v)<=.001))
            assert(gaps.length===3&&gaps.every(v=>v!==null&&v>=-.002&&v<=.005))
          }
          await at(900);await key(false)
          if(['move','support','thigh'].includes(kind)){
            const end=log[name]=await at(1000)
            if(kind==='thigh')assert.deepEqual(end.trace.filter(e=>['miss','recovered'].includes(e.event)).map(e=>[e.event,e.time]),[['miss',650],['recovered',750]])
            assert(!end.seat&&!end.trace.some(e=>e.event==='contact')&&end.trace.some(e=>e.event==='cancel'),name)
            continue
          }
          if(kind==='return'){await at(1100);await call('obstacle','return')}
          if(kind==='jump'){await at(1200);await page.keyboard.down('Space');await at(1250);await page.keyboard.up('Space')}
          else await tap(1200)
          let end=await at(1550)
          if(kind==='return'){
            assert(end.seat)
            await at(1700);await call('obstacle','open');await tap(1800)
            assert((await at(2140)).seat);end=await at(2150)
          }
          console.log(name,start.winner,end.trace.map(e=>[e.event,e.time]),start.pos,end.pos)
          log[name]={start,contact,end}
          assert.deepEqual(contact.trace.map(e=>[e.event,e.time]),[['begin',100],['contact',650],['occupied',650],['commit',650]])
          assert.equal(end.trace[4].time,850)
          assert(!end.seat&&!end.resident)
          assert.equal(end.trace.find(e=>e.event==='vacated')?.time,kind==='return'?2150:1550)
          assert(end.pos.every((x,i)=>Math.abs(x-start.pos[i])<.001))
          }catch(error){
            console.error(name,String(error))
            failures.push(name)
            log[name+'-failure']=await call('inspect')
            await page.keyboard.up('e')
          }
        }
      }
    }
    await call('reset')
    writeFileSync(join(out,'evidence.json'),JSON.stringify({log,errors},null,2))
    assert.deepEqual(errors,[])
    assert.deepEqual(failures,[])
  }finally{await browser?.close();server.kill()}
})
}
