import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {select} from '../capture-harness/schema.mjs'

const out=resolve(process.argv[3])
assert(process.argv[2]==='1'&&!((out+sep).startsWith(process.cwd()+sep)))
mkdirSync(out,{recursive:true})
assert.equal(readdirSync(out).length,0)
const when='2026-06-21T13:24:00-04:00',id='third-person-camera'
const config={...select('design/specs/capture-harness.md','quad'),seed:17,when,sky:'Clear',level:'ground',
  pose:[588.2,172.3,0,.18],viewport:[640,360],wait:[id+'/bound','environment-state/published'],
  fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{wind:[0,0],cloud:0,
    storm:false,precipitation:'none',rateMmH:0,wetness:0,snowDepthM:0}},'player-activity-state':{isolate:true},[id]:{}}}
const failures=[]
function near(key,n,v,t=.0001){
  if(!(Math.abs(n-v)<=t))failures.push([key,n,v])
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:process.env.CAMERA_BROWSER??'chromium',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const name of ['pan','keys','native','strike','reverse','opposites','reject','late','blur','reduced','pan30','pan120','noLock']){
      if(process.argv[4]&&!process.argv.slice(4).includes(name))continue
      const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      page.setDefaultTimeout(120000)
      page.on('pageerror',e=>console.error(name,e.message))
      await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
      config.fixtures[id].reduced=name==='reduced'
      await page.addInitScript({content:'('+prime.toString().replace(/window.addEventListener\('mousemove'.*/,'')+')('+JSON.stringify(config)+')'})
      await page.goto(url)
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
      })
      await page.evaluate(settle,config)
      await page.evaluate(name=>{
        const {controls,chase,p,avatar}=walk,a=controls.arbitration,edge=a.edge
        window.events=[];window.edges=[]
        a.service.subscribe(e=>events.push([window.tick,e.event,e.key]))
        a.edge=(...args)=>{edges.push([window.tick,...args]);return edge(...args)}
        const scene=document.querySelector('#scene')
        if(name==='noLock')scene.requestPointerLock=undefined
        if(name==='reject')scene.requestPointerLock=()=>Promise.reject(Error('denied'))
        if(name==='late'){
          let locked=null
          Object.defineProperty(document,'pointerLockElement',{get:()=>locked})
          document.exitPointerLock=()=>{locked=null}
          scene.requestPointerLock=()=>{}
          window.grant=()=>{locked=scene;document.dispatchEvent(new Event('pointerlockchange'))}
        }
        window.sample=()=>{
          const c=chase.camera,d=document.querySelector('#crosshair').getBoundingClientRect()
          const project=v=>{v.project(c);return [320*(1+v.x),180*(1-v.y)]}
          const h=c.position.clone().set(p.x,chase.base+1.6,p.z)
          return {tick,...capture.observe(tick).observations['third-person-camera'],heading:p.heading,x:p.x,z:p.z,
            speed:p.speed,H:project(h),head:project(avatar.bones.Head.getWorldPosition(h)),
            dot:[d.x+d.width/2,d.y+d.height/2,d.width],locked:document.pointerLockElement===scene,
            paused:document.body.classList.contains('paused'),swing:walk.crowd.encounters.swing?.yaw}
        }
        window.tick=0
      },name)
      const rows=[],key=page.keyboard,mouse=page.mouse
      const step=async end=>{
        rows.push(...await page.evaluate(([end,hz],start=window.tick)=>{
          const result=[]
          if(!start&&!end)return [sample()]
          while(tick<end){
            const delta=Math.min(60/hz,end-tick)
            tick+=delta
            if(!document.body.classList.contains('paused'))walk.update(delta/60)
            result.push(sample())
          }
          return result
        },[end,name==='pan30'?30:name==='pan120'?120:60]))
        return rows.at(-1)
      }
      const relative=(x,y=0)=>page.evaluate(([x,y])=>walk.controls.relative(x,y),[x,y])
      const snap=async label=>{
        const tick=rows.at(-1).tick
        await page.evaluate(draw,{view:{id:'follow'},tick})
        await page.screenshot({path:resolve(out,label+'.jpg'),quality:94})
        for(const tracking of [false,true]){
          const {x,z}=rows.at(-1),at=tracking?[595.2+x-588.2,3.8645,177.3+z-172.3]:[595.2,3.8645,177.3]
          const {png}=await page.evaluate(draw,{view:{id:'wide',at,angles:[.778,.456]},tick})
          writeFileSync(resolve(out,label+(tracking?'-tracking':'-wide')+'.png'),Buffer.from(png,'base64'))
        }
      }
      const initial=await step(0)
      console.log(name,initial.displayYaw,initial.H,initial.dot)
      if(name.startsWith('pan')||name==='reduced'){
        near(name,initial.arm,4.85);near(name,initial.H[0],290.06,.5);near(name,initial.H[1],212.4,.5)
        if(name==='pan')await snap('field')
        await step(42);await relative(-100,20)
        const mid=await step(45)
        near(name,mid.displayYaw,name==='reduced'?.4:.37);near(name,mid.displayPitch,name==='reduced'?.252:.2466)
        near(name,(await step(48)).displayYaw,.4);near(name,(await step(54)).heading,0)
        await key.down('w');near(name,(await step(66)).heading,.38370)
        near(name,(await step(78)).heading,.39934);await key.up('w')
        near(name,(await step(100)).heading,.39934)
      }else if(name==='keys'||name==='noLock'||name==='opposites'){
        const both=name==='opposites'
        if(both)await key.down('ArrowRight')
        await key.down('ArrowLeft');near(name,(await step(15)).yaw,both?0:.54)
        await key.up('ArrowLeft');await key.up('ArrowRight');await key.down('d')
        near(name,(await step(30)).heading,both?0:.53011)
        near(name,(await step(45)).heading,both?0:.53982)
        if(name==='keys')await snap('stride')
        await key.up('d');await step(60)
        const arrow=both?'ArrowUp':'ArrowRight'
        await key.down(arrow);await step(75);await key.up(arrow)
        const end=await step(96)
        near(name,end.displayYaw,0);near(name,end.displayPitch,both?.52:.18);near(name,end.heading,both?0:.53982)
      }else if(name==='reverse'){
        await relative(-100);await step(3);await relative(100)
        near(name,(await step(6)).displayYaw,.02775);near(name,(await step(9)).displayYaw,0)
        for(const [t,y,v] of [[12,1000,1.22],[21,-1000,-.38],[30,10,-.344]]){
          await step(t);await relative(0,y);near(name,(await step(t+6)).pitch,v)
        }
      }else if(name==='strike'){
        await relative(-100);await step(3);await mouse.down();await step(6);await mouse.up()
        near(name,rows.at(-1).swing,.37);await step(32)
      }else{
        await mouse.click(320,180)
        if(name==='native')await page.waitForFunction(()=>!!document.pointerLockElement)
        await step(6)
        if(name==='late'){
          await key.press('m');await page.evaluate(()=>{grant();walk.controls.relative(100,20)})
          await step(12);await key.press('Escape');await key.down('ArrowRight')
          near(name,(await step(18)).yaw,-.216);assert(!rows.at(-1).locked)
        }else if(name==='blur'){
          await key.down('w');await step(12);await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
          await step(18);await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
          await key.down('w');await step(24);await key.up('w');near(name,(await step(30)).speed,0)
          await key.down('w');assert((await step(36)).speed>0)
        }else{
          if(name==='reject')await page.evaluate(()=>{
            const a=document.querySelector('#scene')
            a.dispatchEvent(new MouseEvent('mouseleave'))
            for(const x of [25,100])a.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:x,movementY:20}))
          })
          else await relative(100,20)
          near(name,(await step(12)).displayYaw,-.4)
          if(name==='native'){
            await snap('swing')
            await page.evaluate(()=>document.exitPointerLock())
            await page.waitForFunction(()=>document.body.classList.contains('free-cursor'))
            await step(15);await mouse.move(350,210);near(name,(await step(18)).dot[2],0)
            await mouse.click(320,180);await step(24);await key.press('m');await step(30);await key.press('Escape')
            await step(36);await key.down('ArrowRight');await step(42);await key.up('ArrowRight')
            near(name,(await step(48)).yaw,-.616);near(name,rows.at(-1).dot[2],5)
          }
        }
      }
      const trace=await page.evaluate(()=>({edges,events}))
      if(name==='native')assert.deepEqual(trace.edges.map(e=>e[2]),[true,false])
      if(name==='strike')for(const [tick,event] of [[23,'miss'],[32,'finish']])
        near(event,trace.events.find(e=>e[1]===event)?.[0],tick)
      writeFileSync(resolve(out,name+'.json'),JSON.stringify({rows,...trace}))
      console.log(name,trace.edges,trace.events.filter(e=>e[1]!=='selection').slice(-5),failures)
      await page.close()
    }
    assert.deepEqual(failures,[])
  }finally{await browser?.close();server.kill()}
})
