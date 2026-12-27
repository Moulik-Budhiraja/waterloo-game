// Run from the claimed source with Node 24 and a separate output directory.
// Reproduce current shop sight lines using the waiting-room-furniture rig.
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,2500))})
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
      const obs=new MutationObserver(()=>{
        if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();obs.disconnect()}
      })
      obs.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.furnitureQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const {where,interior,navigation}=await import('../../../../tests/world.mjs')
    function pose(id,u,v,angle,pitch,wide,look){
      const r=interior(where(id),1),n=navigation(r,.10)
      assert(n.main>0&&n.component([u,v])===n.main)
      const eye=([a,h,b])=>[r.world(a,b)[0],r.y+h,r.world(a,b)[1]]
      return {id,go:[...r.world(u,v),r.yaw+angle,pitch],wide:eye(wide),look:eye(look)}
    }
    const poses={
      window:pose(39606061,1.65,1.52,-Math.PI/2,.18,[.03,2.47,4.79],[2.65,1.03,1.55]),
      door:pose(39606061,.59,-1,0,.12,[1.43,2.4,2.47],[.59,1.05,-1.967]),
      chair:pose(2100330006,-.41,1.17,Math.PI/2,.24,[-.08,2.77,2.47],[-2.53,.95,1.182])
    }
    const log={}
    const forceLegacy=process.argv.includes('--legacy')
    if(forceLegacy)await page.evaluate(async()=>{
      await walk.materialQA.mode({legacy:true})
      window.clinicMode='legacy'
    })
    for(const [name,pose] of Object.entries(poses)){
      await page.evaluate(async pose=>{
        const w=walk
        w.freeze()
        await document.fonts.ready
        w.clockQA.pin(Date.parse('2026-10-06T16:00:00Z'),'Clear')
        w.waterloo.set({sky:'Clear',minute:720})
        if(!await w.go(...pose.go))throw Error('Travel failed')
        {
          const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===pose.id),1)
          await r.ready
          w.rooms.enter(r)
          const [x,z,a,b]=pose.go
          w.p.teleport(x,r.y,z,a)
          w.chase.place(a,b)
          if(r.level!==1||r.l.b.id!==pose.id)throw Error('Wrong shop')
        }
        w.update(0,true)
        await w.groundQA.settled()
        await w.materialQA.settled()
        w.render()
        const r=w.rooms.active,room=r.group.children.find(o=>o.geometry===r.body)
        const gl=w.renderer.getContext()
        const linked=()=>{
          const prog=w.renderer.properties.get(room.material).currentProgram?.program
          return !!prog&&gl.getProgramParameter(prog,gl.LINK_STATUS)
        }
        window.clinicMode??='standard'
        if(!linked()){
          await w.materialQA.mode({legacy:true})
          w.render()
          window.clinicMode='legacy'
        }
        if(!linked())throw Error('Room shader unavailable')
      },pose)
      for(const view of ['normal','wide','front',30,90,200]){
        const {data,...result}=await page.evaluate(({view,pose})=>{
          const w=walk,c=w.chase.camera,saved=c.clone(),shown=w.avatar.model.visible
          const offer=w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)
          if(view==='wide'){
            c.fov=55
            c.updateProjectionMatrix()
            c.position.set(...pose.wide)
            c.lookAt(...pose.look)
            c.updateMatrixWorld()
            w.avatar.model.visible=true
          }
          if(view==='front'||typeof view==='number'){
            const room=w.rooms.active,d=room.l.doors[0]
            c.fov=55
            c.updateProjectionMatrix()
            if(view==='front'){
              c.position.set(d.x+3*Math.sin(d.yaw),room.y+1.6,d.z+3*Math.cos(d.yaw))
              const [x,z]=room.world(...(pose.id===39606061?[2.65,1.55]:[1.19,4.46]))
              c.lookAt(x,room.y+1.05,z)
            }else{
              c.position.set(w.p.x,room.y+view,w.p.z)
              c.rotation.set(-Math.PI/2,pose.go[2],0,'YXZ')
            }
            c.updateMatrixWorld()
          }
          w.render()
          w.render()
          const result={data:w.renderer.domElement.toDataURL(),eye:c.position.toArray(),fov:c.fov,
            mode:window.clinicMode,minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,offer:offer?.label,level:w.rooms.active?.level,info:w.info()}
          w.avatar.model.visible=shown
          c.copy(saved)
          c.updateMatrixWorld()
          return result
        },{view,pose})
        log[name+view]=result
        console.log(name,view,result)
        writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(data.split(',')[1],'base64'))
      }
    }
    writeFileSync(join(out,'views.json'),JSON.stringify({poses,log,errors},null,2))
    assert.deepEqual(errors,[])
    for(const r of Object.values(log))assert(!r.info.blocked&&r.level===1&&r.minute===720&&r.sky==='Clear')
  }finally{await browser?.close();server.kill()}
})
