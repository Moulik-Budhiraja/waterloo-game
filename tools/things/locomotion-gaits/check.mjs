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
      if(milestone==='3'){
        const frames=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.bodyLab.advance(1/60)},n)
        const stairs=stop=>page.evaluate(stop=>{
          const {controllerTest:c,bodyLab:l,gaitTest:g,p}=walk
          let drift=0,gap=Infinity,worst=[]
          for(let i=0;i<480;i++){
            l.advance(1/60)
            for(const s of c.shoes()){
              if(s.drift>drift||Math.min(...s.gap)<gap)worst=[l.tick,p.x,s.side,g.read()?.state];drift=Math.max(drift,s.drift??0);gap=Math.min(gap,...s.gap)
            }
            if(stop?g.trace().filter(r=>r.stair?.load).length>=stop:
              (l.origin[0]<-10?p.x>=-6.201:p.x<=-12.743))break
          }
          return {x:p.x,y:p.y,t:l.tick,drift,gap,worst,air:c.trace().filter(e=>e.kind==='motion'&&e.after.state==='airborne').length,
            edges:g.trace().filter(r=>r.stair?.crossed).map(r=>[r.tick,r.stair.index,r.side,r.strike,r.loaded.find(l=>l.side===r.side)?.position]),
            lost:g.markers().filter(e=>e.type==='lost').length}
        },stop)
        for(const floor of ['A','B'])for(const sprint of [false,true]){
          const id=floor+(sprint?'-fast':'-walk')
          await reset(id,[],floor)
          await down(...sprint?['Shift','w']:['w'])
          const first=await stairs(1)
          save(id+'-first',first);await snap(id+'-entry')
          const run=await stairs(0)
          save(id,run)
          for(const sample of [first,run])assert(sample.drift<=.005&&sample.gap>=-.002&&!sample.lost)
          assert.equal(run.air,0);assert(run.t<=960)
          assert.equal(run.edges.length,9)
          assert.deepEqual(run.edges.filter(e=>e[3]).map(e=>e[1]),Array(3).fill(floor==='B'?[2,1,0]:sprint?[2,3]:[1,2,3]).flat())
          await up('w','Shift');await frames(24);await snap(id+'-end')
        }
        for(const sprint of [false,true]){
          await reset('pause'+sprint,[],'A');await down('w');await stairs(1);await up('w');await frames(36)
          const rest=await state();rest.locks=await page.evaluate(()=>walk.controllerTest.shoes())
          await down(...sprint?['Shift','w']:['w'])
          const run=await stairs(sprint?2:3)
          save('restart'+sprint,{locks:rest.locks,speed:rest.last.speed,run})
          assert.equal(rest.last.speed,0);assert(rest.locks.every(s=>s.drift!==null&&s.drift<.005))
          assert.deepEqual(run.edges.filter(e=>e[3]).map(e=>e[1]),sprint?[1,3]:[1,2,3])
          await up('w','Shift');await reset('return'+sprint,[],'B');await frames(30)
          const clean=await state();assert.equal(clean.plants.length,0);assert.equal(clean.last.loaded.length,2)
        }
        for(const owner of ['sprint-and-stamina','phone-in-hand','health-and-injury-effects','injury-mobility-aids','vault-and-hurdle','crouch-and-sneak','slope-slide']){
          const phone=owner==='phone-in-hand'
          await reset(owner)
          await page.evaluate(id=>{
            const g=walk.gaitTest
            window.records=0
            window.detach=g.observe(()=>records++)
            window.removeLimit=g.owner(id,r=>walk.bodyLab.tick>=48&&walk.bodyLab.tick<72?
              id==='phone-in-hand'?1.16*r.magnitude:id==='sprint-and-stamina'?3:null:null)
          },owner)
          if(phone)await stick(.5)
          else await down('Shift','w')
          await frames(60)
          const report=await page.evaluate(()=>{
            const a=walk.gaitTest.trace()
            detach();removeLimit()
            return {records,speeds:[47,49,119].map(i=>a[i].speed)}
          })
          if(phone)await stick(0)
          else await up('Shift','w')
          await frames(24)
          report.distance=await page.evaluate(()=>walk.bodyLab.origin[2]-walk.p.z)
          save(owner,report)
          assert.equal(report.records,120)
          near(report.speeds[0],phone?3:7);near(report.speeds[1],phone?.58:owner==='sprint-and-stamina'?3:7)
          near(report.speeds[2],phone?3:7)
          if(!phone&&owner!=='sprint-and-stamina')near(report.distance,6.65)
        }
        await reset('replacement')
        const request=()=>page.evaluate(()=>walk.gaitTest.request())
        const old=await request();await frames(6);await page.evaluate(()=>walk.gaitTest.interrupt());await frames(6)
        const retry=await request();await frames(6)
        await page.evaluate(id=>walk.gaitTest.deliver(id),old);await frames(6)
        await page.evaluate(id=>walk.gaitTest.deliver(id,true),retry);await frames(6)
        const status=await page.evaluate(()=>{const g=walk.gaitTest;g.legacy(true);g.legacy(true);return g.status()})
        assert.deepEqual(status,{faults:1,handles:0})
        await frames(6);await page.evaluate(()=>walk.gaitTest.legacy(false))
        await down('w');await frames(60);await up('w');await frames(24)
        const d=await page.evaluate(()=>walk.bodyLab.origin[2]-walk.p.z)
        save('replacement result',{status,d,plants:(await state()).plants});near(d,1.33)
        await reset('jump');await down('Shift','w');await frames(18);await down('Space');await frames(3)
        await up('Space');await frames(9);await up('Shift','w');await frames(100)
        const jump=await page.evaluate(()=>{
          const t=walk.controllerTest.trace(),a=walk.gaitTest.trace().filter(r=>r.floor===null)
          return {launch:t.filter(e=>e.kind==='launch').length,land:t.filter(e=>e.kind==='landing').length,
            air:a.length,writes:a.filter(r=>r.strike||r.state!=='suspended').length}
        })
        save('jump result',jump);assert(jump.launch===1&&jump.land===1&&jump.air>0&&!jump.writes)
        await reset('cost',[],'F')
        const timing=await page.evaluate(()=>{
          const c=walk.controllerTest
          let t=wallClock(),u=t
          while(u===t)u=wallClock()
          function profile(){
            const times=[],result=c.measure(()=>{const t=wallClock();times.push(t);return t})
            return {...result,batches:Array.from({length:21},(_,i)=>times[7+4*i]-times[6+4*i])}
          }
          c.legacyGaits(true);const off=profile()
          c.legacyGaits(false);const on=profile()
          return {resolution:u-t,off,on,added:on.batches.map((t,i)=>(t-off.batches[i])/120).sort((a,b)=>a-b)[19]}
        })
        save('timing',timing);assert(timing.resolution<1&&timing.added<=.2)
        for(const f of ['F','P','A','B']){
          await reset('compare'+f,[],f)
          for(const moving of [false,true]){
            if(moving){await down('w');await frames(42);await up('w');await snap('compare'+f+'-walk')}
            const result=await page.evaluate(()=>{
              const g=walk.gaitTest,c=walk.controllerTest,before=g.markers().length
              const views=[false,true,false,true].map(wide=>c.compare(wide))
              return {views,markers:g.markers().length-before,providers:g.providers(),floor:c.read().floor?.part}
            })
            save('detail'+f+moving,result)
            assert.equal(result.markers,0)
            for(const v of result.views){
              assert(v.lit&&v.max<=1&&!v.control&&!v.events)
              assert.deepEqual(v.reduced,v.disabled)
            }
          }
        }
        assert.deepEqual(errors,[])
        return
      }
      if(milestone==='2'){
        const aim=yaw=>page.evaluate(y=>y===null?walk.gaitTest.clearAim('aim-mode',1):walk.gaitTest.setAim('aim-mode',1,y),yaw)
        const camera=yaw=>page.evaluate(y=>walk.chase.place(y,.18),yaw)
        const trace=()=>page.evaluate(()=>walk.gaitTest.trace())
        const angle=(a,b)=>near(Math.atan2(Math.sin(a-b),Math.cos(a-b)),0,Math.PI/180)
        for(const pivot of [false,true]){
          const id=pivot?'pivot':'reverse'
          await reset(id);await down('w');near((await advance(1)).d,1.19)
          if(pivot)await camera(Math.PI)
          else{await up('w');await down('s')}
          const stop=await advance(.2)
          await snap(id+'-load')
          const out=await advance(.3),r=(await state()).last
          await snap(id+'-entry')
          await up(pivot?'w':'s')
          const end=await advance(.4)
          save(id,{stop:stop.d,out:out.d,velocity:out.vz,heading:r.heading,direction:r.direction,end:end.d,markers:(await state()).markers})
          near(stop.d,1.33);near(stop.speed,0);near(out.d,1.12);near(out.vz,1.4);near(end.d,.98)
          angle(r.heading,pivot?Math.PI:0)
          if(!pivot)near(r.direction[2],1)
        }
        await reset('opposed');await down('w','s');near((await advance(1)).d,0);await up('w','s')
        assert.equal((await state()).plants.length,0)
        for(const [id,keys,x,z] of [['east',['d'],1,0],['west',['a'],-1,0],['back',['s'],0,1],
          ['diagonal',['s','d'],Math.SQRT1_2,Math.SQRT1_2],['release',['d'],1,0]]){
          await reset(id)
          assert(await aim(0))
          await down(...keys)
          await advance(.3);await snap(id+'-entry')
          const first=(await state()).last
          await advance(.2)
          if(id==='release')assert(await aim(null))
          await advance(.5);await up(...keys)
          const r=(await state()).last
          await snap(id+'-stride')
          const end=await advance(.4)
          await aim(null)
          const a=await trace()
          save(id,{x:end.x,z:-end.d,heading:r.heading,first:first.side,pivot:first.pivot,weights:first.direction,plants:(await state()).plants,markers:(await state()).markers})
          near(end.x,x*1.33);near(-end.d,z*1.33);angle(r.heading,id==='release'?-Math.PI/2:0)
          assert(!a.some(r=>r.side&&!r.strike))
          assert.equal(first.side,x<0?'L':'R')
          assert.equal(a.filter((v,i)=>v.state==='start'&&a[i-1]?.state!=='start').length,1)
          if(id==='back')assert.equal(first.pivot,1)
          if(id==='diagonal'){near(first.direction[1],.5);near(first.direction[2],.5)}
        }
        for(const [id,degrees] of [['quarter',90],['orbit',0],['threshold',30],['half',180],['interrupt',90],['left',-45]]){
          await reset(id)
          const yaw=-degrees*Math.PI/180
          await camera(yaw||-Math.PI/2)
          if(degrees)assert(await aim(yaw))
          await advance(.1);await snap(id+'-open')
          if(id==='interrupt'){
            await down('w')
            const start=await advance(1/60)
            assert(start.x>0)
            const end=await advance(17/60)
            await up('w');await aim(null);await advance(.4)
            near(end.x,.21);save(id,{first:start.x,end:end.x})
            continue
          }
          const end=await advance(.9)
          await snap(id+'-end')
          const a=await trace(),ticks=a.filter(v=>v.turn).length
          const r=(await state())
          await aim(null);await advance(.4)
          save(id,{ticks,heading:r.last.heading,markers:r.markers,feet:r.locks})
          near(end.phase,0);near(end.x,0);near(end.d,0);assert.equal(r.plants.length,0)
          assert.equal(ticks,Math.abs(degrees)>30?Math.abs(degrees)*.6:0)
          angle(r.last.heading,ticks?yaw:0)
          if(id==='quarter'){
            assert.deepEqual(a[0].loaded.map(l=>l.side),['L'])
            assert.equal(a[26].loaded.length,2)
            assert.equal(a[53].loaded.length,2)
          }
        }
        await reset('owner')
        assert(await aim(-Math.PI/2))
        assert.deepEqual(await page.evaluate(()=>[
          walk.gaitTest.setAim('aim-mode',2,0),walk.gaitTest.clearAim('aim-mode',2),
          walk.gaitTest.setAim('other',1,0),walk.gaitTest.setAim('aim-mode',1,null)
        ]),[false,false,false,true])
        await advance(.1)
        const pending=(await state()).last
        angle(pending.aim,-Math.PI/2)
        await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
        await advance(.4)
        const cancelled=(await state()).last
        assert.equal(cancelled.aim,null);assert.equal(cancelled.turn,null)
        angle(cancelled.heading,pending.heading)
        await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
        save('owner',{aim:pending.aim,cancelled:cancelled.heading})
        await reset('mouse')
        await page.mouse.move(480,300);await page.mouse.down({button:'right'})
        await down('Shift','d')
        await advance(.3)
        const hold=(await state()).last
        await page.mouse.up({button:'right'});await advance(.3)
        const released=(await state()).last
        await up('Shift','d')
        save('mouse',{aim:hold.aim,speed:hold.speed,released:released.aim,free:released.speed})
        assert.equal(hold.aim,0);near(hold.speed,1.4);assert.equal(released.aim,null);near(released.speed,7)
        assert.deepEqual(errors,[])
        return
      }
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
