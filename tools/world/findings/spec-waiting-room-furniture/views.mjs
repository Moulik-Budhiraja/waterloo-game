// Run from the claimed source with Node 24 and a separate output directory.
// Extend the office-furniture rig to Health Services and Westmount.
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
    browser=await chromium.launch({channel:'chromium',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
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
    const {officePoint,officeYaw}=await import('../../../../src/west-office-plan.ts')
    const {hsWorld}=await import('../../../../src/west-health-plan.ts')
    const eye=(fn,x,h,z)=>[fn(x,z)[0],h,fn(x,z)[1]]
    const poses={
      bay:{go:[...hsWorld(-.2339,-8.55409),-2.3112835,.22],hs:true,
        wide:eye(hsWorld,0,3.60,-13.35),look:eye(hsWorld,0,.92,-8.36)},
      table:{go:[...hsWorld(-3.986434,-10.133775),-2.97023734,.44],hs:true,
        wide:eye(hsWorld,-5.42,2.60,-11.15),look:eye(hsWorld,-4.63,.96,-9.433)},
      ticket:{go:[...hsWorld(-2.17961,-27.002866),-2.97023734,.14],hs:true,
        wide:eye(hsWorld,-6,3.61,-29.55),look:eye(hsWorld,-4.4,1.54,-25.2)},
      west:{go:[...officePoint(10,2),officeYaw-Math.PI/2,.24],
        wide:eye(officePoint,5.1,2.59,3.9),look:eye(officePoint,11,.55,.7)}
    }
    const log={}
    for(const [name,pose] of Object.entries(poses)){
      await page.evaluate(async pose=>{
        const w=walk
        w.freeze()
        await document.fonts.ready
        w.waterloo.set({sky:'Clear',minute:720})
        if(!await w.go(...pose.go))throw Error('Travel failed')
        if(pose.hs){
          const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='HS'),1)
          await r.ready
          w.rooms.enter(r)
          const [x,z,a,b]=pose.go
          w.p.teleport(x,r.y,z,a)
          w.chase.place(a,b)
          if(!r.group.getObjectByName('HS number'))throw Error('Missing ticket machine')
        }
        w.update(0,true)
      },pose)
      for(const view of ['normal','wide']){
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
          w.render()
          const result={data:w.renderer.domElement.toDataURL(),eye:c.position.toArray(),fov:c.fov,
            offer:offer?.label,level:w.rooms.active?.level,info:w.info()}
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
    // Use the posted seat poses from west.mjs, without changing game bindings.
    const west= [
      [384.3471031766021,1006.3648405875314,-2.8810336233081038],
      [384.13097500475936,1006.733335653083,.8628268377875778],
      [381.77858550944177,1006.4526870074076,.35701851704705356],
      [380.1697548202481,1007.564740879083,-1.1765219740960764],
      [382.0114709523075,1009.6761578651168,-.25903293875609834]
    ]
    await page.evaluate(()=>{
      window.seatEvents=[]
      walk.controls.arbitration.service.subscribe(e=>{
        if(e.serial||e.reason?.includes('sit'))seatEvents.push([e.event,e.reason])
      })
    })
    const advance=ms=>page.evaluate(ms=>{
      const {life,p,controls,chase,phys}=walk
      for(let i=0;i<ms;i+=10){
        life.step(.01,p,controls.tick(.01,chase),chase,phys)
        controls.binding?.update()
      }
      walk.update(0,true)
      walk.render()
      return {point:life.seat&&[life.seat.point.x,life.seat.point.z],x:p.x,z:p.z,
        prompt:controls.arbitration.service.current().interact?.key,events:seatEvents.splice(0),focus:document.hasFocus(),blocked:controls.blocked,phase:life.bench.read()?.phase}
    },ms)
    for(const [i,pose] of west.entries()){
      await page.evaluate(([x,z,yaw])=>{
        const w=walk
        w.controls.clear()
        w.p.teleport(x,w.phys.height(x,z),z,yaw)
        w.chase.place(yaw,.16)
        w.p.heading=yaw
      },pose)
      const samples=[]
      for(const pitch of [.16,.52]){
        await page.evaluate(([yaw,b])=>walk.chase.place(yaw,b),[pose[2],pitch])
        const sample=await advance(0)
        samples.push({pitch,...sample})
        if(pitch===.16&&!sample.prompt){
          await page.keyboard.press('KeyE')
          samples.at(-1).refused=await advance(100)
        }
      }
      const initial=samples.at(-1)
      await page.keyboard.press('KeyE')
      const seated=await advance(2000)
      if(seated.point)await page.keyboard.press('KeyE')
      const after=await advance(2000)
      log['E'+i]={samples,seated,after}
      console.log('E',i,initial,seated,after)
    }
    writeFileSync(join(out,'views.json'),JSON.stringify({poses,log,errors},null,2))
    assert.deepEqual(errors,[])
    const {officeSeats}=await import('../../../../src/west-office-lobby.ts')
    for(const [i,[u,v]] of officeSeats.entries()){
      const [x,z]=officePoint(u,v),{samples,seated,after}=log['E'+i]
      assert(!samples[0].prompt&&!samples[0].refused.point)
      assert(seated.phase==='seated'&&Math.hypot(seated.point[0]-x,seated.point[1]-z)<.002)
      assert(!after.point&&Math.hypot(after.x-west[i][0],after.z-west[i][1])<.002)
    }
  }finally{await browser?.close();server.kill()}
})
