import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep,isAbsolute} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'

const [, ,milestone,destination]=process.argv
assert(['1','2'].includes(milestone)&&destination&&isAbsolute(destination),'Pass 1 or 2 and an absolute output directory')
const out=resolve(destination)
assert(!(out+sep).startsWith(resolve('.')+sep),'Output must be outside source')
mkdirSync(out)
const when='2026-06-16T12:00:00-04:00'
const config={when,seed:138,sky:'Clear',viewport:[960,600],device:'desktop',pose:[588.2,172.3,0,.18],
  fixtures:{'environment-state':{global:{wind:[0,0],wetness:0,ice:0,snowDepthM:0}},'player-activity-state':{isolate:true}},wait:['player-activity-state/ready']}
const results={}
function save(name,value){
  results[name]=value
  writeFileSync(resolve(out,'checks.json'),JSON.stringify(results,null,2)+'\n')
  console.log(name,JSON.stringify(value))
}
const near=(n,target,tol=.001)=>assert.ok(Math.abs(n-target)<=tol,n+' != '+target)
const box=(id,x,z,w,d)=>({id,position:[x,1.4,z],half:[w,1,d]})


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
    page.setDefaultTimeout(360000)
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
      for(const view of ['follow','wide','shoe']){
        const data=await page.evaluate(wide=>walk.controllerTest.record(wide),view==='shoe'?'shoe':view==='wide')
        const bytes=Buffer.from(data.split(',')[1],'base64')
        assert(bytes.length>5000)
        writeFileSync(resolve(out,label+'-'+view+'.jpg'),bytes)
      }
    }
    try{
      if(milestone==='2')for(const name of ['exit','entry','tread','edge','jump','blur','remove']){
        const walking=['exit','entry','tread','edge'].includes(name)
        await page.evaluate(async({name,walking})=>{
          const t=walk.rideTest
          const near={id:'near',position:[0,.35,1.5],half:[5,.05,2.5],driven:true}
          const far={id:'far',position:[0,name==='tread'?.45:.35,-3],half:[5,.05,2],driven:true}
          if(walking)await t.reset('F',name==='edge'?[near]:[near,far],[0,.4,0])
          else await t.reset('P',[],undefined,true)
          await capture.ready(['player-controller/ready','player-activity-state/ready'])
          await __take.drain()
          if(!walking)t.drive('plate',[2,0,0],2)
          else{
            if(name!=='entry')t.drive('near',[2.9,0,0],2)
            if(name==='entry'||name==='tread')t.drive('far',[2.9,0,0],2)
          }
        },{name,walking})
        await snap(name+'-start')
        if(walking)await down('w')
        let last=0
        const times=walking?[.5,81/120,.7,1,1.2]:[.5,62/120,.6,.7,1.2,146/120,1.3]
        for(const time of times){
          const q=await page.evaluate(seconds=>{
            const {rideTest:t,bodyLab:l}=walk
            t.advance(seconds)
            const a=t.trace(),[x,y,z]=a.motion.feet.map((v,i)=>v-l.origin[i])
            const [u,v,w]=a.motion.feet
            const pitch=l.service.ray([u,v+.01,w],[u,v-.05,w],{actors:false,sensors:false})[0]
            return {...a,x,y,z,origin:l.origin[1],pitchHeight:pitch&&pitch.point[1]-l.origin[1],plate:!!l.handle('plate')}
          },time-last)
          last=time
          if(walking&&time===1)await up('w')
          if(!walking&&time===.5){
            if(name==='remove')await page.evaluate(()=>{
              const l=walk.bodyLab
              l.traceSteps(true);l.command(.5,{kind:'remove',id:'plate'})
            })
            else{
              await down('Space')
              if(name==='blur')await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
              await up('Space')
            }
          }
          await snap(name+'-'+time)
          const m=q.motion,events=q.events.filter(e=>e.kind!=='motion')
          writeFileSync(resolve(out,name+'-'+time+'.json'),JSON.stringify(q))
          save(name+time,[q.tick,m.step,q.x,q.y,q.z,m.velocity,m.relative,m.floor?.part,events.slice(0,6)])
          const count=kind=>events.filter(e=>e.kind===kind&&e.step>1).length
          assert.equal(q.tick,Math.round(time*120))
          assert.equal(m.step,q.tick)
          assert.equal(q.events.filter(e=>e.kind==='motion').length,q.tick)
          assert(!events.some(e=>e.fault||e.kind==='driveStop'))
          if(walking&&name!=='edge'){
            assert(!q.events.some(e=>e.state==='airborne'))
            if(time>=.675){
              assert.equal(count('supportLoss'),1)
              assert.equal(count('supportGain'),1)
              assert.equal(m.floor.part,'far')
              const sign=name==='entry'?-1:name==='exit'?1:0
              const crossing=.3+(1-.2895)/1.93
              near(m.residual[0],sign*Math.max(0,1.45-29*(time-crossing)))
              near(q.y,name==='tread'?.5:.4)
              if(time===1.2){
                near(q.x,name==='entry'?.734955:name==='exit'?1.005045:1.74)
                near(q.z,-1.8335)
              }
            }
          }else if(name==='edge'){
            if(time===.7){
              assert.equal(m.state,'airborne')
              near(m.velocity[0],1.45);near(q.x,1.015)
              near(m.sole-q.origin,.391978)
              near(q.y,.4-.29+Math.sqrt(.29**2-.0615**2))
            }
            if(time===1.2){
              assert.equal(count('landing'),1)
              assert.equal(m.state,'supported')
              near(q.y,q.pitchHeight)
            }
          }else{
            assert.equal(count('launch'),name==='jump'&&time>.5?1:0)
            if(name==='remove'&&time>.5){
              assert(!q.plate)
              assert.equal(count('supportLoss'),1)
              if(time===.6){near(q.x,.6);near(q.y,.321);assert.equal(m.lastGround,-1)}
            }else near(q.x,time)
            if(name==='jump'&&time===.7)near(q.y,1.194)
            if(time===1.3){
              assert.equal(count('landing'),name==='blur'?0:1)
              if(name==='jump'){
                near(events.find(e=>e.kind==='landing').step/120,1.202532,1/120)
                near(m.relative[0],0)
              }
            }
          }

        }
      }
      else
      for(const name of ['idle','aisle','turn','rock','lift','pinch']){
        const walk=name==='aisle',east=walk||name==='idle'
        const boxes=walk?[-1,1].map(i=>({...box('wall'+i,.35*i,-1.5,.05,1),driven:true})):
          name==='pinch'?[{id:'ceiling',position:[0,2.25,0],half:[2,.05,2]}]:[]
        await page.evaluate(async({boxes,name,east})=>{
          const t=walk.rideTest
          await t.reset('P',boxes,undefined,true)
          await capture.ready(['player-controller/ready','player-activity-state/ready'])
          await __take.drain()
          for(const id of ['plate',...boxes.filter(b=>b.driven).map(b=>b.id)]){
            if(east)t.drive(id,[2,0,0],2)
            else if(name==='turn')t.drive(id,[0,0,0],1,.2)
            else if(name==='rock')t.drive(id,[0,0,0],1,-.04,[1,0,0])
            else t.drive(id,[0,.5,0],1)
          }
        },{boxes,name,east})
        await snap(name+'-start')
        if(walk)await down('w')
        let last=0
        for(const time of [...(name==='pinch'?[.125]:[]),.5,1,...(east?[1.3]:[])]){
          const q=await page.evaluate(seconds=>{
            const {rideTest:t,chase,bodyLab:l}=walk
            t.advance(seconds)
            const a=t.trace(),[x,y,z]=a.motion.feet.map((v,i)=>v-l.origin[i])
            return {...a,x,y,z,yaw:chase.yaw,pitch:chase.pitch,centre:l.service.read(l.handle('plate')).position[1]-l.origin[1]}
          },time-last)
          last=time
          if(walk&&time===1)await up('w')
          await snap(name+'-'+time)
          const {motion:m,events,shoes}=q
          writeFileSync(resolve(out,name+'-'+time+'.json'),JSON.stringify(q))
          save(name+time,[q.tick,m.step,q.x,q.y,q.z,m.heading,q.yaw,q.pitch,m.phase,m.floor?.velocity,shoes.map(s=>[s.drift,Math.min(...s.gap)]),events.filter(e=>e.kind!=='motion').slice(0,4)])
          assert.equal(q.tick,Math.round(time*120));assert.equal(m.step,q.tick)
          assert.equal(events.filter(e=>e.kind==='motion').length,q.tick)
          assert(!events.some(e=>e.fault||e.state==='airborne'||e.kind==='contact'))
          assert(q.ride&&!m.slide)
          near(q.pitch,.18)
          const angle=name==='turn'?.2*time:0
          near(q.yaw,angle);near(m.heading,angle)
          near(q.x,east?time:5*Math.sin(angle))
          const stride=walk?1.93*(time===1.3?.95:time-.15):0
          const roll=name==='rock'?.04*time:0
          near(q.z,5*(Math.cos(angle+roll)-1)-.05*Math.sin(roll)-stride)
          for(const shoe of shoes){
            assert(shoe.drift===null||shoe.drift<=.005)
            assert(Math.min(...shoe.gap)>=-.002)
          }
          if(!walk)assert(shoes.every(s=>s.drift!==null))
          near(m.phase,stride*2*Math.PI/1.62)
          if(!walk)m.relative.forEach(n=>near(n,0))
          if(name==='turn'&&time===.5){
            near(q.ride.point[0],Math.cos(angle));near(q.ride.point[2],-Math.sin(angle))
          }
          if(name==='rock')near(q.y,.35+.05*Math.cos(.04*time)+5*Math.sin(.04*time))
          else near(q.y,name==='lift'?.4+.5*time:name==='pinch'?.46:.4)
          if(name==='pinch'){
            const stop=events.find(e=>e.kind==='driveStop')
            near((stop.step-1+stop.stop.fraction)/120,.12,1/120)
            near(q.centre,.41);assert.equal(events.filter(e=>e.kind==='driveStop').length,1)
          }
        }
      }
      assert.deepEqual(errors,[])
    }finally{
      await page.evaluate(()=>{walk.controls.clear();walk.rideTest.lifecycle();walk.things.stop()}).catch(()=>{})
    }
  }finally{
    await browser?.close()
    if(server.exitCode===null){const closed=once(server,'exit');server.kill();await closed}
  }
})
