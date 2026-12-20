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
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/context lost/i.test(m.text()))errors.push('WebGL context lost')
      if(/player-controller cleanup/i.test(m.text()))errors.push(m.text())
      if(m.type()==='error')console.error(m.text().slice(0,300))
    })
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript({content:'window.wallClock=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(config)+')'})
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    save('start',await page.evaluate(settle,config))
    const down=async(...keys)=>{for(const key of keys)await page.keyboard.down(key)}
    const up=async(...keys)=>{for(const key of keys)await page.keyboard.up(key)}
    async function snap(label){
      if(process.argv.includes('--metrics'))return
      for(const view of label==='rise-edge'?['follow','wide','shoe']:['follow','wide']){
        const data=await page.evaluate(wide=>walk.controllerTest.record(wide),view==='shoe'?'shoe':view==='wide')
        const bytes=Buffer.from(data.split(',')[1],'base64')
        assert(bytes.length>5000)
        writeFileSync(resolve(out,label+'-'+view+'.jpg'),bytes)
      }
    }
    const reset=async(name,boxes=[],floor='P',feet,driven=false)=>{
      const origin=await page.evaluate(async({boxes,floor,feet,driven})=>{
        const origin=await walk.controllerTest.reset(floor,boxes,feet,driven)
        await capture.ready(['player-controller/ready','player-activity-state/ready'])
        await __take.drain()
        return origin
      },{boxes,floor,feet,driven})
      near(origin[1],floor==='A'?4.294641:floor==='B'?5.271565:-2.1355)
      await snap(name+'-start')
    }
    const advance=(seconds,hz=60)=>page.evaluate(([seconds,hz])=>{
      const {bodyLab:l,controllerTest:c,p}=walk,initial=l.tick
      l.advance(seconds,hz)
      const a=c.read(),trace=c.trace(),events=trace.filter(e=>e.kind!=='motion')
      if(l.tick!==initial+Math.round(seconds*120)||a.step!==l.tick)throw Error('Unsolved motion '+[l.tick,initial,seconds,a.step])
      const hits=events.filter(e=>e.kind==='contact')
      return {step:a.step,d:l.origin[2]-p.z,x:p.x-l.origin[0],y:p.y-l.origin[1],
        vx:p.vx,vy:p.vy,vz:p.vz,speed:p.speed,gait:a.gait,phase:p.phase,owner:a.owner,
        state:a.state,slide:a.slide,normal:a.normal,sole:a.sole-l.origin[1],air:trace.filter(e=>e.kind==='motion'&&e.after.state==='airborne'&&!e.after.slide).length,contacts:hits.length,at:hits.map(e=>(e.after.step-1+e.contact.fraction)/120),
        launches:events.filter(e=>e.kind==='launch').length,landings:events.filter(e=>e.kind==='landing').length,
        falls:!!l.service.falls.player,held:walk.controls.keys.size}
    },[seconds,hz])
    try{
      if(process.argv.includes('--physics')){
        const {regressions}=await import('./regressions.mjs')
        await regressions({page,save})
        assert.deepEqual(errors,[])
        return
      }
      if(milestone==='3'){
        const {ownership}=await import('./ownership.mjs')
        await ownership({page,save,near,down,up,snap,reset,advance})
        assert.deepEqual(errors,[])
        return
      }
      if(milestone==='2'){
        const {crossings}=await import('./crossings.mjs')
        await crossings({page,save,near,down,up,snap,reset,advance})
      }else{
      for(const [name,keys,stick,speed,total] of [
        ['walk',['w'],0,1.93,1.8335],['run',['w','Shift'],0,5.8,5.51],
        ['stick91',[],.91,1.7563,1.7563*(1-.05*.91)],['stick100',[],1,5.8,5.51]]){
        await reset(name)
        await down(...keys)
        if(stick)await page.evaluate(v=>walk.controllerTest.signal(v),stick)
        const start=await advance(.30)
        await snap(name+'-plant')
        const hold=await advance(.70)
        await up(...keys)
        if(stick)await page.evaluate(()=>walk.controllerTest.signal(0))
        const end=await advance(.20),idle=await advance(.1)
        save(name,{start,hold,end})
        near(start.speed,speed);near(hold.speed,speed)
        if(!stick){near(start.d,speed*.15);near(hold.d,speed*.85)}
        near(end.d,total);near(idle.phase,end.phase);assert.equal(end.gait,'idle')
        near(end.y,.4);near(end.vz,0)
        await snap(name+'-stop')
      }

      for(const gap of [.6,.58,.579]){
        const name='aisle'+Math.round(gap*1000)
        await reset(name,[-1,1].map(i=>box('jamb'+i,i*(gap/2+.05),-1.5,.05,1)))
        await down('w')
        await advance(49/120);await snap(name+'-jamb')
        await advance(131/120);await up('w')
        const end=await advance(.2)
        await snap(name+'-stop')
        await down('s');const back=await advance(.5);await up('s')
        save(name,{end,back})
        near(end.d,gap<.58?.5-Math.sqrt(.29**2-(gap/2)**2):2.7985)
        assert.equal(end.contacts,gap<.58?2:0);near(end.d-back.d,.6755);near(end.x,0)
        await snap(name+'-reverse')
      }

      for(const [name,boxes,target] of [['post',[post],.70],['pane',[pane],.705],['removed',[],1.8335]]){
        await reset(name,boxes)
        if(name==='post'){
          const hit=await page.evaluate(()=>walk.controllerTest.cast(2))
          near(hit.fraction,.35);save('sweep',hit)
        }
        await down('w');const contact=await advance(62/120)
        await snap(name+'-contact')
        const held=await advance(58/120)
        await up('w');const end=await advance(.2)
        save(name,{contact,held,end})
        near(end.d,target);near(end.vz,0)
        if(boxes.length){
          assert.equal(end.contacts,1);near(held.vz,0);near(held.phase,contact.phase)
          near(end.at[0],.3+(target-.2895)/1.93,1/120)
        }
        await snap(name+'-stop')
      }
      await reset('graze',[box('edge',.30,-1,.01,.01)])
      await down('w','Shift');const graze=await advance(.5);await up('w','Shift')
      save('graze',graze);near(graze.d,2.03);assert.equal(graze.contacts,0)
      await snap('graze-end')
      await reset('slide',[pane])
      await down('w');await advance(62/120);await snap('slide-contact');await advance(10/120)
      await down('d');const slide=await advance(.4);await up('w','d')
      save('slide',slide);near(slide.d,.705);near(slide.vx,1.93/Math.SQRT2);assert.equal(slide.contacts,1)
      await snap('slide-end')

      await reset('blur',[],'F')
      await down('w','Shift');await advance(.3);await down('Space')
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      await up('Space','w','Shift')
      const cancelled=await advance(.75)
      await snap('blur-cancel')
      await down('w');const fresh=await advance(.3);await up('w');const idle=await advance(.2)
      await down('Space');const air=await advance(.05);await up('Space')
      await snap('blur-air')
      await advance(.65);await snap('blur-touchdown')
      const landed=await advance(.3)
      save('interruption',{cancelled,fresh,idle,air,landed})
      near(cancelled.speed,0);assert.equal(cancelled.launches+cancelled.held,0)
      near(fresh.speed,1.93);near(idle.speed,0);near(air.vy,4.76)
      assert.equal(landed.launches,1);assert.equal(landed.landings,1);assert.equal(landed.falls,false)
      await snap('blur-landed')
      }
      const timing=await page.evaluate(async()=>{
        await walk.controllerTest.reset('F')
        return walk.controllerTest.measure(wallClock)
      })
      save('cost',timing)
      near(timing.managed.distance,1.351)
      assert.ok((timing.managed.p95-timing.legacy.p95)/120<=.25,'Controller exceeded the p95 budget')
      await page.evaluate(()=>walk.controllerTest.clear())
      const {extra}=await import('./extra.mjs')
      if(!process.argv.includes('--crossings'))await extra({page,save,near,down,up})
      assert.deepEqual(errors,[])
    }finally{
      await page.evaluate(()=>{walk.controllerTest.clear();walk.bodyLab.clear();walk.controls.clear();walk.things.stop()}).catch(()=>{})
    }
  }finally{
    await browser?.close()
    if(server.exitCode===null){const closed=once(server,'exit');server.kill();await closed}
  }
})
