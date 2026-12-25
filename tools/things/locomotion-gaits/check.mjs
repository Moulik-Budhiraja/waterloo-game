import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep,isAbsolute} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'

const [, ,milestone,destination]=process.argv
assert(milestone==='1'&&destination&&isAbsolute(destination),'Pass 1 and an absolute output directory')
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
const pane=box('pane',0,-1,1,.005)

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/context lost/i.test(m.text()))errors.push('WebGL context lost')
      if(/player-controller cleanup/i.test(m.text()))errors.push(m.text())
      if(m.type()==='error'||m.text().includes('locomotion-gaits'))console.error(m.text().slice(0,300))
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
      for(const view of label.endsWith('-entry')?['follow','wide','shoe']:['follow','wide']){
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
      await page.evaluate(()=>walk.gaitTest.reset());await snap(name+'-start')
    }
    const advance=(seconds,hz=60)=>page.evaluate(([seconds,hz])=>{
      const {bodyLab:l,controllerTest:c,p}=walk,initial=l.tick
      const frames=Math.round(seconds*hz)
      for(let i=0;i<frames;i++){
        l.advance(1/hz,hz)
        const shoes=c.shoes(true),r=walk.gaitTest.read()
        for(const shoe of shoes){
          if(shoe.drift!==null&&shoe.drift>.005)throw Error('Pivot drift '+shoe.drift+' at '+l.tick)
          if(Math.min(...shoe.gap)<-.002)throw Error('Penetration '+JSON.stringify(shoe)+' at '+l.tick)
        }
        if(r?.side&&!r.strike)throw Error('Missed plant '+l.tick)
      }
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
      await page.waitForFunction(()=>walk.gaitTest?.ready,null,{timeout:15000})
      const state=()=>page.evaluate(()=>{
        const a=walk.gaitTest.trace(),last=a.at(-1)
        return {last,markers:walk.gaitTest.markers().map(e=>[e.type,e.side]),plants:a.filter(r=>r.strike).map(r=>[r.tick,r.side]),locks:walk.controllerTest.shoes(true)}
      })
      const stick=(v,x=0)=>page.evaluate(([v,x])=>walk.controllerTest.signal(v,x),[v,x])
      for(const [id,m,speed] of [['walk',null,1.4],['shift',null,7],['quarter',.25,1.4],['jog',.5,3],['run',.91,5.8],['sprint',1,7]]){
        for(const hold of m?[1,1.5]:[1]){
          const name=id+hold
          await reset(name)
          const keys=id==='shift'?['Shift','w']:['w']
          if(m)await stick(m);else await down(...keys)
          const a=await advance(.3)
          await snap(name+'-entry')
          const b=await advance(.55)
          await snap(name+'-transfer')
          const c=await advance(hold-.85)
          const moving=await state()
          if(m)await stick(0);else await up(...keys)
          const d=await advance(.4)
          await snap(name+'-end')
          const result=await state()
          save(name,{start:a.d,speed:a.speed,transfer:b.d,release:c.d,stop:d.d,plants:result.plants,markers:result.markers,track:moving.last?.track,feet:result.locks})
          near(a.d,.15*speed);near(a.speed,speed);near(d.d,(hold-.05)*speed);near(d.speed,0)
          assert.deepEqual(result.plants[0],[36,'R']);assert(result.locks.every(s=>s.drift!==null&&s.drift<=.005&&Math.min(...s.gap)>=-.002))
          if(speed===1.4)assert.deepEqual(result.plants.slice(0,2),[[36,'R'],[102,'L']])
          if(hold===1.5){
            const period=[1.1,.8,.7,.53][[1.4,3,5.8,7].indexOf(speed)]
            const end=36+Math.round(period*120)
            const interval=await page.evaluate(end=>walk.gaitTest.trace().slice(36,end).map(a=>[a.stride,a.strike,a.side]),end)
            near(interval.reduce((n,[v])=>n+v,0),speed*period,.001+speed/240)
            assert.deepEqual(interval.filter(a=>a[1]).map(a=>a[2]),['L','R'])
          }
        }
      }
      const source=(kind,m,sprint=false)=>page.evaluate(([kind,m,sprint])=>{
        const size=document.getElementById('stick').getBoundingClientRect().width||100
        walk.gaitTest.source(kind,0,kind==='pad'?-(.1+.9*m):-.32*size*m,sprint)
      },[kind,m,sprint])
      for(const kind of ['touch','pad']){
        for(const [m,v] of [[0,0],[.125,.7],[.375,2.2],[.705,4.4],[.909,5.79317],[.91,5.8],[.911,5.81333],[.955,6.4],[1,7],[.5,kind==='pad'?3:3.5]]){
          const name=kind+m
          await reset(name);await source(kind,m,m===.5&&kind==='touch')
          const a=await advance(.5),{last}=await state()
          await snap(name+'-hold')
          save(name,{speed:a.speed,raw:last.request.run})
          near(a.speed,v)
          if(m!==.5)assert.equal(last.request.run,m>.91)
          await source(kind==='pad'?'disconnect':'cancel',0)
          near((await advance(.2)).speed,0)
          await snap(name+'-stop')
        }
      }
      await reset('diagonal');await stick(1,1)
      const diag=await advance(.5)
      near(diag.vx,7/Math.SQRT2);near(diag.vz,-7/Math.SQRT2)
      save('diagonal',diag)
      for(const blocked of [true,false]){
        const name=blocked?'pane':'clear'
        await reset(name,blocked?[pane]:[])
        await down('w')
        const a=await advance(.7)
        await snap(name+'-press')
        await advance(.3);await up('w')
        const b=await advance(.4),{plants}=await state()
        await snap(name+'-finish')
        save(name,{distance:b.d,contacts:b.contacts,plants})
        near(b.d,blocked?.705:1.33);assert.equal(b.contacts,Number(blocked))
        if(blocked){near(b.phase,a.phase);assert.equal(plants.length,1)}
      }
      await reset('blur');await down('w');await advance(.1)
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      await up('w');await advance(.3)
      await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
      const a=await advance(.2)
      near(a.d,.038889);assert.deepEqual((await state()).plants,[])
      await down('w');const b=await advance(.3);await up('w')
      near(b.d-a.d,.21);near(b.speed,1.4)
      save('blur',{cancel:a.d,fresh:b.d-a.d})
      await advance(.4);await snap('blur-end')
      await reset('opposed');await down('w','s','Shift');near((await advance(.5)).d,0);await up('w','s','Shift')
      await reset('limit')
      await down('Shift','w')
      await advance(.4)
      await page.evaluate(()=>{window.removeLimit=walk.gaitTest.owner('sprint-and-stamina',()=>3)})
      const capped=await advance(.2)
      near(capped.speed,3)
      await page.evaluate(()=>window.removeLimit())
      const resumed=await advance(.4)
      near(resumed.speed,7)
      await up('Shift','w')
      await advance(.4)
      save('recovery',{capped:capped.speed,resumed:resumed.speed})
      await reset('sprint-pane',[pane])
      await down('Shift','w');await advance(1);await up('Shift','w')
      const effort=await page.evaluate(()=>walk.gaitTest.trace().reduce((v,r)=>[v[0]+r.sprintSeconds,v[1]+r.sprintMetres],[0,0]))
      near(effort[0],Math.sqrt(.705*.6/7));near(effort[1],.705)
      save('supported sprint',{seconds:effort[0],metres:effort[1]})
      await reset('field',[],'F')
      await down('w');await page.evaluate(()=>walk.bodyLab.advance(.7));await snap('field-walk')
      await up('w');await page.evaluate(()=>walk.bodyLab.advance(.4))
      assert.deepEqual(errors,[])
    }finally{
      await page.evaluate(()=>{walk.controllerTest.clear();walk.bodyLab.clear();walk.controls.clear();walk.things.stop()}).catch(()=>{})
    }
  }finally{
    await browser?.close()
    if(server.exitCode===null){const closed=once(server,'exit');server.kill();await closed}
  }
})
