import {inventory} from '../character-animation/inventory.mjs'
import {citywide} from './citywide.mjs'
import {counter} from './counter.mjs'
import {impact} from './impact.mjs'
import {checks} from './shared.mjs'
// Node 24, repository root. Drive ordinary desktop inputs on the contact.mjs route.
// Only the recording camera changes between exposures. Keep output outside source.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

const arg=name=>process.argv[process.argv.indexOf(name)+1]
const cases=arg('--case').split(',').map(Number)
assert(cases.every(n=>[1,2,3,4,5,6,7,8,9,10].includes(n))&&process.argv.includes('--out'),'--case 1|2|3|4|5|6|7|8|9|10 --out DIR')
const out=resolve(arg('--out'))
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T17:00:00Z'
await withViewBuild(out,async root=>{
  for(const n of cases){
    if(n!==9){await run(root,n);continue}
    // Bound peak Metal residency on small hosts. Every batch uses the
    // same compiled build and a new browser, with all checks enabled.
    const skins=inventory(),selected=process.argv.includes('--skins')?arg('--skins').split(','):skins.map(s=>s.name)
    assert(selected.length>0&&new Set(selected).size===selected.length&&selected.every(name=>skins.some(s=>s.name===name)))
    const trace=[]
    for(let i=0;i<selected.length;i+=4)await run(root,n,trace,selected.slice(i,i+4))
  }
})
async function run(root,n,trace=[],selected=[]){
  const errors=[]
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    if(n===8){
      await counter(browser,url,out,trace,errors)
      assert.deepEqual(errors,[])
      return
    }
    const page=await browser.newPage({viewport:{width:1200,height:720},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(/WebGL.*(?:ERROR|INVALID|lost)/i.test(m.text()))console.error(m.text())})
    page.setDefaultTimeout(90000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=37
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&walk.avatar.body&&walk.inventoryQA?.service&&
        walk.city.satchels.model&&walk.city.devices.mobile&&walk.gripQA&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    const go=async(x,z,yaw)=>page.evaluate(async a=>{
      await document.fonts.ready
      walk.waterloo.set({minute:780,sky:'Clear'})
      if(!await walk.go(...a,.22))throw Error('Travel failed')
      walk.update(0,true)
      walk.render()
    },[x,z,yaw])
    const near=(a,b,e=.001)=>assert(Math.abs(a-b)<=e,a+' != '+b)
    const at=async(x,y,z,yaw)=>{
      await go(x,z,yaw)
      const v=await page.evaluate(()=>{
        const {x,y,z,blocked,wet,yaw,pitch}=walk.info()
        const {year,month,day,minute,sky}=walk.waterloo.value
        const a=walk.crowd.selected.find(v=>v.id===100064)
        return {x,y,z,yaw,pitch,blocked,wet,year,month,day,minute,sky,actor:a&&[a.x,a.y,a.z,a.a,a.action],
          eye:walk.chase.camera.position.toArray(),bones:Object.keys(walk.avatar.bones).length}
      })
      trace.push(v)
      near(v.x,x);near(v.z,z);near(v.y,y);near(v.yaw,yaw);near(v.pitch,.22)
      assert(!v.wet&&!v.blocked)
      assert.deepEqual([v.year,v.month,v.day,v.minute,v.sky,v.bones],[2026,10,6,780,'Clear',17])
      return v
    }
    await at(47.81,5.536150,42.16,Math.PI/2)
    await page.mouse.move(600,360)
    await page.mouse.down()
    await page.evaluate(()=>{for(let i=0;i<12;i++)walk.update(1/60)})
    await page.mouse.up()
    await page.evaluate(()=>{for(let i=0;i<18;i++)walk.update(1/60)})
    assert(await page.evaluate(()=>!walk.crowd.encounters.bags.has(100064)&&!walk.crowd.encounters.active.has(100064)))
    const p=await at(45.899,5.529550,42.648,5.342)
    console.log('P',p)
    ;[46.57,5.54235,42.16,2.2].forEach((x,i)=>near(x,p.actor[i]))
    assert.equal(p.actor[4],'talk')
    ;[42.073439,7.967964,45.434995].forEach((x,i)=>near(x,p.eye[i]))
    const call=(method,...args)=>page.evaluate(([name,args])=>walk.gripQA[name](...args),[method,args])
    await call('ready')
    async function views(label,close=false){
      try{
        for(const v of ['chase','wide','side',...close?['close']:[]]){
          const jpg=await page.evaluate(view=>{
            walk.gripQA.capture(view)
            return walk.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
          },v)
          assert(jpg?.length>4096,'blank '+label)
          writeFileSync(resolve(out,label+'-'+v+'.jpg'),Buffer.from(jpg,'base64'))
        }
      }finally{await call('capture','restore')}
    }
    const actions=(events,type)=>events.filter(e=>e.type===type)
    async function trial(label,scenario,boundaries,check){
      const {track,side}=scenario
      let first
      for(let run=0;run<2;run++){
        const before=await call('reset')
        await call('stage',scenario)
        await call('drive',track==='load'?'load':'begin')
        const frames=[]
        for(const [t,action,arg] of boundaries){
          if(action==='barrier'){
            await call('advanceTo',t-1/60)
            await call(action,arg)
          }
          let v=await call('advanceTo',t)
          if(action&&action!=='barrier'){
            await call('drive',action)
            v=await call('advanceTo',t)
          }
          frames.push(v)
          if(!run)await views(label+'-'+Math.round(t*1000),n===1&&track!=='empty'&&t===0)
        }
        const {samples,events}=await call('trace')
        const worst=key=>Math.max(0,...samples.map(v=>v.read?.[key]??0))
        const summary={label,run,count:samples.length,position:worst('position'),angle:worst('angle'),
          penetration:Math.max(0,...samples.map(v=>-(v.read?.gap??0))),
          outcomes:events.map(e=>[e.type,e.time,e.cause]),last:frames.at(-1).reason}
        console.log(JSON.stringify(summary))
        trace.push({summary,events,frames})
        writeFileSync(resolve(out,label+'-samples.json'),JSON.stringify(samples))
        assert(summary.position<=.005&&summary.angle<=.05236&&summary.penetration<=.002)
        for(const v of samples)if(v.read?.available){
          assert.equal(v.hand[side].unit,v.unit)
          assert.equal(v.hand[side==='R'?'L':'R'],null)
          assert.equal(v.grip,1)
          assert.equal(v.slot,side==='R'?'right':'left')
          assert.deepEqual(v.scale,[1,1,1])
        }
        check({frames,samples,events})
        const after=await call('reset')
        assert.equal(after.subscriptions,before.subscriptions)
        if(run)assert.deepEqual({samples,events},first)
        else first={samples,events}
      }
      return first
    }
    if(n>=9)await citywide({n,page,views,trace,call,out,selected})
    else if(n>=6)await impact({n,page,views,trace,call,go,out})
    else if(n>=3)await checks(n,call,views,out,trace)
    else if(n===1){
      const steps=[[0],[1.1],[2.2]]
      for(const side of ['R','L']){
        const empty=await trial('empty-'+side,{side,track:'empty',kind:'phone'},steps,()=>{})
        for(const [track,kind,times] of [
          ['walk','phone',steps],['sip','coffee',[[0],[.6],[1.2]]],
          ['moving','coffee',[[0],[.42],[.84],[1.44]]],['carry','satchel',[[0],[.5]]]
        ]){
          await trial(track+'-'+side,{track,side,kind},times,({frames,samples,events})=>{
            assert.equal(actions(events,'attach').length,1)
            for(const [i,v] of samples.entries()){
              assert(v.visible&&v.read?.available,'lost '+track+' at '+v.time+' '+v.reason)
              assert.deepEqual(v.read.patch,frames[0].read.patch)
              if(track==='walk'){
                assert(v.facing>.98)
                assert.deepEqual(v.free,empty.samples[i].free)
              }
            }
            if(track==='moving')frames.forEach((v,i)=>{
              near(Math.hypot(...v.contact.map((x,j)=>x-frames[0].contact[j])),[0,.06,.12,0][i],.001)
            })
            if(track==='sip'){
              near(frames[1].relative-frames[2].relative,.12)
              near(frames[0].pose[5],Math.cos(.776)*Math.cos(.141),.003)
              near(frames[1].pose[5],1);near(frames[2].pose[5],1)
            }
          })
        }
      }
    }else{
      const reach={track:'shelf',side:'R',kind:'phone'}
      const attached=(events,t)=>{
        const a=actions(events,'attach');assert.equal(a.length,1);near(a[0].time,t,1e-10)
      }
      for(const material of ['wall','glass','door','slab']){
        await trial(material,reach,[[0],[.4,'barrier',material],[.58],[.7,'barrier',''],[1,'begin'],[1.58]],({frames,events})=>{
          assert.equal(frames[1].reason,'blocked')
          assert.equal(frames[2].bar,material)
          assert.equal(frames[1].panel.length,16)
          assert.deepEqual(frames[1].panel,frames[2].panel)
          for(const f of frames.slice(0,-1)){
            assert.deepEqual(f.pose,frames[0].pose)
            assert.equal(f.grip,0);assert.equal(f.revision,0)
          }
          attached(events,1.58)
          assert.equal(frames.at(-1).grip,1)
        })
      }
      for(const [name,options,reason] of [
        ['far',{distance:2},'unreachable'],['missing',{fault:'missing'},'missing'],
        ['position-pass',{fault:'residual/.005/0'},''],['position-fail',{fault:'residual/.006/0'},'unreachable'],
        ['angle-pass',{fault:'residual/0/.05236'},''],['angle-fail',{fault:'residual/0/.05237'},'unreachable']
      ])await trial(name,{...reach,...options},[[0],[.58]],({frames,events})=>{
        assert.equal(frames[1].reason,reason)
        if(!reason)attached(events,.58)
        else assert.equal(actions(events,'attach').length,0)
      })
      await trial('extra-stow',reach,[[0],[.2,'cancel'],[.3],[1,'begin'],[1.58],[2.12],[2.2,'stow']],({frames,events})=>{
        attached(events,1.58)
        assert.equal(frames.at(-1).slot,'pocket1')
        assert.equal(frames.at(-1).audit.reservations,0)
        assert.equal(frames.at(-1).visible,false)
      })
      const load={track:'load',side:'R',kind:'phone'}
      await trial('replace',load,[[0],[.2,'stop'],[.3,'restart'],[.4,'complete']],({frames,events})=>{
        const ready=actions(events,'ready')
        assert.equal(ready.length,1);assert.equal(ready[0].generation,3)
        assert.equal(frames.at(-1).released,1)
        assert.equal(frames.at(-1).audit.timers,0)
      })
      await trial('timeout',load,[[0],[8],[10],[18]],({frames,events})=>{
        assert.equal(actions(events,'failed').length,1)
        near(actions(events,'failed')[0].time,18,1e-9)
        assert.deepEqual(frames.map(v=>v.audit.timers),[1,1,1,0])
      })
    }
    await page.close()
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{
      server.kill()
      writeFileSync(resolve(out,cases.length===1?'trace.json':'trace-'+n+'.json'),JSON.stringify({trace,errors},null,2)+'\n')
    }
  }
}
