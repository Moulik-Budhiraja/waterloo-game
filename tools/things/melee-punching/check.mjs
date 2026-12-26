// Node 24 from source, with an external output folder. Uses the held-item-use probe boot and pose.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T16:00:00Z'
const actions=[],views=[],errors=[]
const save=()=>writeFileSync(resolve(out,'run.json'),JSON.stringify({actions,views,errors},null,2)+'\n')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,timeout:180000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    async function fresh(viewport={width:960,height:540},hasTouch=false){
    const page=await browser.newPage({viewport,hasTouch,deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(300000)
    // Playwright's virtual clock quantizes performance.now to integer
    // milliseconds. Freeze only the calendar for the sub-ms cost court.
    if(process.env.MELEE_CITY)await page.addInitScript(stamp=>{
      const NativeDate=Date
      window.Date=class extends NativeDate {
        constructor(...args){super(...(args.length?args:[stamp]))}
        static now(){return stamp}
      }
    },Date.parse(utc))
    else await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    return page
    }
    let page=await fresh()
    async function ready(){
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&walk.arbitrationQA&&walk.inventoryQA&&walk.avatar.body&&
          document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
      })
      await page.evaluate(async()=>{
        await document.fonts.ready
        window.logUse=[]
        walk.controls.arbitration.service.subscribe(e=>{
          if(!['selection','reject'].includes(e.event))logUse.push([e.event,e.key,e.reason,e.serial,e.time])
        })
      })
    }
    if(!process.env.ONLY_CONTACT){
    page.on('pageerror',e=>console.error(e))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,350))})
    await page.goto(url);await ready()
    await page.click('#audio');await page.waitForFunction(()=>walk.sound.enabled&&!walk.sound.pending)
    await page.evaluate(async()=>{
      walk.waterloo.set({minute:720,sky:'Clear'})
      if(!await walk.go(37.20973231,42.02292283,Math.PI,.92))throw Error('travel')
      walk.chase.distance=4.85;walk.update(0,true);walk.render()
      window.q=walk.meleeQA
      window.setup=hp=>{
        q.isolate()
        const {x,z}=walk.p
        q.actor('W',{x:x+.83,z:z+1.34,a:Math.atan2(.83,1.34)})
        if(hp)q.actor('R',{x:x-.42,z:z+.85,a:0},hp)
      }
      window.tap=(t,d='mouse')=>{q.edge(t,d,true);q.edge(t,d,false)}
    })
    async function run(name,fn){
      const result=await page.evaluate(fn)
      actions.push({name,...result});save();console.log(name,JSON.stringify(result))
      return result
    }
    async function capture(name,wide){
      await page.evaluate(w=>q.record(w),wide)
      await page.screenshot({path:resolve(out,name+'.jpg'),quality:94})
    }
    if(process.env.MELEE_CITY){await (await import('./city.mjs')).city(page,capture,r=>{actions.push(r);save()},ready);assert.deepEqual(errors,[]);return}
    const {heavy,verify}=await import('./heavy.mjs')
    const traces=await heavy(page,capture,row=>{actions.push(row);save()})
    verify(traces)
    if(process.env.ONLY_HEAVY)return
    await run('air',async()=>{setup();if(!await q.fixtureReady)throw Error(JSON.stringify(q.read()));tap(0);return q.until('',100)})
    await capture('close',false);await capture('wide',true)
    await page.evaluate(()=>q.until('',450))
    await run('skin',()=>{setup(100);tap(0);return q.until('',100)})
    await capture('body',true)
    await page.evaluate(()=>q.until('',450))
    await page.evaluate(async()=>{
      q.leave()
      window.live=[]
      walk.city.melee.subscribe(n=>live.push(n))
      await walk.go(45.899,42.648,5.342,.22)
      walk.update(0,true);walk.render()
    })
    await page.mouse.click(480,270)
    const live=await run('B',()=>{for(let i=0;i<32;i++)walk.update(1/60);return {events:live,owed:walk.city.state.data.owed,primary:walk.controls.arbitration.service.current().primary?.key}})
    assert.equal(live.events.find(e=>e.event==='contact')?.target,100064)
    await page.evaluate(async()=>{await walk.go(37.20973231,42.02292283,Math.PI,.92);walk.chase.distance=4.85;walk.update(0,true);walk.render()})
    const pairs=new Map()
    for(const wide of [false,true]){
      for(const name of ['combo','reset','late','three','small','removed','turned','before','after','item','touch','recorder','moving']){
        const row=await page.evaluate(async({name,wide})=>{
          setup(['combo','reset','late'].includes(name)?0:name==='small'?60:100)
          if(!await q.fixtureReady)throw Error(JSON.stringify(q.read()))
          if(name==='item')walk.controls.activity.sync('life',{hands:{owner:'life',id:'coffee',kind:'food',hands:1}})
          q.until('',0)
          if(name==='item')walk.controls.arbitration.present(walk.p.heading,true)
          logUse.length=0
          tap(0,name==='touch'?'touch':'mouse')
          q.until('',40)
          if(name==='removed')q.remove('R')
          if(name==='moving')q.setVelocity('R',-9,0)
          if(name==='turned')q.targets().find(r=>r.id===100063).a+=Math.PI
          if(name==='before')q.edge(40,'M',true)
          if(name==='recorder'||wide)q.record(wide)
          if(name==='after'){
            const contact=q.until('contact',150).events.find(e=>e.event==='contact')
            q.edge(contact.time+10,'M',true)
          }
          if(name==='before'||name==='after')q.edge(500,'M',false)
          if(name==='before')tap(600)
          if(name==='combo')tap(150)
          if(['combo','three','small'].includes(name)){tap(300);tap(650)}
          if(['reset','late'].includes(name))tap(name==='reset'?1150:1149)
          const result=q.until('',1650)
          if(name==='item')walk.controls.activity.sync('life',{hands:null})
          result.refusals=logUse.filter(e=>e[0]==='refusal').length
          return result
        },{name,wide})
        actions.push({name,wide,...row});save()
        const events=k=>row.events.filter(e=>e.event===k)
        const swings=events('swing'),hits=events('contact')
        console.log(name,wide,row.hp,row.owed,swings.map(s=>s.time),hits.map(h=>[h.time,h.gap,h.reaction]))
        const trace=row.events.map(({event,time,style,side,target,hp,reaction,stop,witnesses})=>({event,time,style,side,target,hp,reaction,stop,witnesses}))
        if(wide)assert.deepEqual(trace,pairs.get(name))
        else pairs.set(name,trace)
        if(name==='combo'){
          assert.equal(row.refusals,1)
          assert.deepEqual(swings.map(s=>s.time),[0,450,750])
          assert.deepEqual(swings.map(s=>s.peak),[100,550,850])
          assert.deepEqual(events('miss').map(s=>s.time),[150,600,900])
          assert.equal(events('finish').at(-1).time,1450)
          assert(swings.every(s=>s.witnesses.length===1&&s.swish))
          assert.equal(row.owed,0)
        }else if(['reset','late'].includes(name))assert.deepEqual(swings.map(s=>s.side),['R',name==='reset'?'R':'L'])
        else if(['three','small'].includes(name)){
          assert.deepEqual(hits.map(c=>c.hp),name==='three'?[80,60,40]:[40,20,0])
          assert.deepEqual(hits.map(c=>c.stop),[40,40,60])
          assert.deepEqual(hits.map(c=>c.reaction),name==='three'?['flinch','flinch','stagger']:['stagger','stagger','unconscious'])
          assert(hits.every((c,i)=>c.gap<=.005&&c.thud&&c.time>=swings[i].time+50&&c.time<swings[i].time+150))
        }else if(name==='item')assert.equal(swings.length,0)
        else if(['removed','moving'].includes(name)){assert.equal(events('miss').length,1);assert.equal(row.owed,0)}
        else{
          assert.equal(hits.length,1);assert.equal(row.hp,80)
          assert.equal(row.owed,name==='turned'?0:25)
          assert.equal(hits[0].side,'R')
          if(name==='before')assert(hits[0].time>=650)
          if(name==='after')assert(hits[0].receipt)
        }
      }
    }
    if(process.env.MELEE_LIVE){
      await page.evaluate(async()=>{
        q.leave()
        await walk.go(37.20973231,42.02292283,Math.PI,.92)
        walk.update(0,true);live.length=0
      })
      const frames=n=>page.evaluate(n=>{
        for(let i=0;i<n;i++)walk.update(1/60)
        return {z:walk.p.z,speed:walk.p.speed,events:live.slice()}
      },n)
      await page.mouse.down()
      await frames(48)
      await page.mouse.up()
      const held=await frames(44)
      console.log('live hold',held.events.map(e=>[e.event,e.kind,e.time]))
      assert.deepEqual(held.events.filter(e=>e.event==='swing').map(e=>e.kind),['heavy'])
      await page.keyboard.down('Shift');await page.keyboard.down('w')
      const start=await frames(24)
      await page.mouse.click(480,270)
      const step=await frames(12),peak=await frames(6)
      await page.keyboard.up('w');await page.keyboard.up('Shift')
      console.log('live run',start.speed,step.z-start.z,peak.z-start.z,peak.events.map(e=>e.event))
      actions.push({name:'live run',start,step,peak});save()
      assert.equal(peak.events.filter(e=>e.event==='swing').at(-1)?.kind,'run')
      assert(Math.abs(step.z-start.z-start.speed*.2-.4)<.04&&Math.abs(peak.z-start.z-start.speed*.3-.4)<.04)
    }
    }
    if(process.env.MELEE_OWNERS){
      await page.close()
      page=await fresh()
      await page.goto(url);await ready()
      const {exercise}=await import('../player-activity-state/owners.mjs')
      for(const name of ['combat','hands']){
        try{await page.evaluate(exercise,name)}
        catch(e){errors.push(e.message);console.error(e.message);continue}
        console.log('activity',name,'passed')
      }
    }
    if(process.env.MELEE_CONTACT){
      await page.close()
      const direct=!process.env.MELEE_ASSISTED
      page=await fresh({width:1200,height:750},direct)
      await page.goto(url);await ready()
      if(!direct)await page.evaluate(()=>walk.pickupQA.assisted(true))
      const {contact}=await import('../../../tests/contact.mjs')
      const advance=(p,n)=>p.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
      try{await contact(page,advance,async(p,name)=>{
        if(name==='ground')await p.screenshot({path:resolve(out,'ground.jpg'),quality:94})
      },false,direct)}
      finally{console.log('free roam',await page.evaluate(()=>window.contactLog?.map(e=>[e.event,e.time,e.target,e.hp,e.style,e.line])))}
    }
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill();save()}}
})
