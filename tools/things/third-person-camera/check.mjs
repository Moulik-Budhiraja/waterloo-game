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
assert(['1','2'].includes(process.argv[2])&&!((out+sep).startsWith(process.cwd()+sep)))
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
    for(const name of process.argv[2]==='2'?['turn','early','later','views','cap','return','return30','return120','restart','reload','threshold']:['pan','keys','native','strike','reverse','opposites','reject','late','blur','reduced','pan30','pan120','noLock']){
      if(process.argv[4]&&!process.argv.slice(4).includes(name))continue
      const lib=['turn','early','later','reload'].includes(name)
      config.pose=lib?[-11.983033567,53.271872988,.46342,.146]:[588.2,172.3,0,.18]
      if(lib)delete config.fixtures['player-activity-state']
      else config.fixtures['player-activity-state']={isolate:true}
      const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      page.setDefaultTimeout(300000)
      page.on('pageerror',e=>console.error(name,e.message))
      await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
      config.fixtures[id].reduced=name==='reduced'
      await page.addInitScript({content:'window.clockNow=performance.now.bind(performance);('+prime.toString().replace(/window.addEventListener\('mousemove'.*/,'')+')('+JSON.stringify(config)+')'})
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
        window.limit=Infinity
        // Limit axial reach alone. Physical casts also check diagonal and corner paths.
        const solve=chase.safety.resolve.bind(chase.safety)
        if(name==='cap')chase.safety.resolve=(q,physics,max)=>solve(q,physics,Math.min(limit,max))
        // Repeat leaf-view's player ID pass in a small region around the
        // posed head. Keep the real depth buffer, door and scene materials.
        const headPixels=([x,y])=>{
          const m=avatar.material,gl=walk.renderer.getContext()
          const saved=[m.color.getHex(),m.emissive.getHex(),m.emissiveIntensity]
          const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
          const w=18,h=18,pixels=new Uint8Array(w*h*4)
          try{
            m.color.setHex(0);m.emissive.setHex(0xff00ff);m.emissiveIntensity=4
            walk.render()
            gl.bindFramebuffer(gl.FRAMEBUFFER,null)
            gl.readPixels(Math.round(x*width/640-w/2),Math.round((1-y/360)*height-h/2),w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            let n=0
            for(let i=0;i<pixels.length;i+=4)if(pixels[i]>165&&pixels[i+2]>165&&pixels[i+1]<105)n++
            return n
          }finally{
            m.color.setHex(saved[0]);m.emissive.setHex(saved[1]);m.emissiveIntensity=saved[2]
          }
        }
        window.sample=()=>{
          const c=chase.camera,d=document.querySelector('#crosshair').getBoundingClientRect()
          const project=v=>{v.project(c);return [320*(1+v.x),180*(1-v.y)]}
          const h=c.position.clone().set(p.x,chase.base+1.6,p.z)
          const door=['turn','early','later'].includes(name)?walk.doorQA.pose():{}
          const {serial,socket,target,fit,inside,level,offer,leaves}=door
          const head=project(avatar.bones.Head.getWorldPosition(h.clone()))
          if(name==='early'||name==='later'){
            // Replay both compositions against this exact solved hand and hinge.
            const q=chase.requested
            if(q){
              const before=JSON.stringify([p.x,p.y,p.z,p.heading,door])
              const alt=new chase.safety.constructor()
              for(const side of [q.side,0]){
                const eye=q.eye.clone().addScaledVector(q.direction.clone().set(-q.direction.z,0,q.direction.x).normalize(),side-q.side)
                alt.resolve({...q,eye,side,snap:true},walk.phys,q.distance)
              }
              if(before!==JSON.stringify([p.x,p.y,p.z,p.heading,walk.doorQA.pose()]))throw Error('Camera wrote to door or player')
            }
          }
          const pixels=name==='turn'||name==='early'||name==='later'?headPixels(head):undefined
          return {tick,pixels,door:{serial,socket,target,fit,inside,level,offer,leaves},model:avatar.model.visible,...chase.follow.read(),heading:p.heading,x:p.x,z:p.z,
            speed:p.speed,H:project(h),head,
            dot:[d.x+d.width/2,d.y+d.height/2,d.width],locked:document.pointerLockElement===scene,
            paused:document.body.classList.contains('paused'),swing:walk.crowd.encounters.swing?.yaw}
        }
        window.route=name;window.tick=0
      },name)
      const rows=[],key=page.keyboard,mouse=page.mouse
      const step=async end=>{
        rows.push(...await page.evaluate(([end,hz],start=window.tick)=>{
          const result=[]
          if(!start&&!end)return [sample()]
          while(tick<end){
            const delta=Math.min(60/hz,end-tick)
            if(['turn','early'].includes(window.route)&&tick>=240&&tick<300)walk.chase.rotate(-Math.PI/.24,0)
            tick+=delta
            if(!document.body.classList.contains('paused'))walk.update(delta/60)
            result.push(sample())
          }
          return result
        },[end,name.endsWith('30')?30:name.endsWith('120')?120:60]))
        return rows.at(-1)
      }
      const relative=(x,y=0)=>page.evaluate(([x,y])=>walk.controls.relative(x,y),[x,y])
      const snap=async label=>{
        const tick=rows.at(-1).tick
        await page.evaluate(draw,{view:{id:'follow'},tick})
        await page.screenshot({path:resolve(out,label+'.jpg'),quality:94})
        for(const tracking of [false,true]){
          const {x,z}=rows.at(-1),at=lib?[-9+(tracking?x-config.pose[0]:0),10,58+(tracking?z-config.pose[1]:0)]:tracking?[595.2+x-588.2,3.8645,177.3+z-172.3]:[595.2,3.8645,177.3]
          const {png}=await page.evaluate(draw,{view:{id:'wide',at,angles:lib?[.46342,.41]:[.778,.456]},tick})
          writeFileSync(resolve(out,label+(tracking?'-tracking':'-wide')+'.png'),Buffer.from(png,'base64'))
        }
      }
      const initial=await step(0)
      console.log(name,initial.displayYaw,initial.H,initial.dot)
      if(name==='views'||name==='turn'){
        const cost=await page.evaluate(()=>{
          const {chase,p,phys}=walk,c=new chase.constructor()
          c.camera.aspect=chase.camera.aspect;c.follow=chase.follow;c.head=chase.head;c.place(chase.yaw,chase.pitch)
          c.tick(0,p,phys,true)
          const times=[]
          let solves=0
          const solve=c.safety.resolve.bind(c.safety)
          c.safety.resolve=(...args)=>{solves++;return solve(...args)}
          for(let i=-1;i<20;i++){
            const start=clockNow()
            for(let j=0;j<20;j++)c.tick(1/60,p,phys)
            if(i>=0)times.push((clockNow()-start)/20)
          }
          if(solves!==420)throw Error('Unexpected safety solve count '+solves)
          // Repeat with a pass-through resolver to isolate the camera portion.
          c.safety.resolver=q=>({eye:q.eye,side:q.side,distance:q.distance,reason:'control',visible:true})
          const isolated=[]
          for(let i=-1;i<20;i++){
            const start=clockNow()
            for(let j=0;j<20;j++)c.tick(1/60,p,phys)
            if(i>=0)isolated.push((clockNow()-start)/20)
          }
          return [times,isolated].map(values=>values.sort((a,b)=>a-b))
        })
        console.log(name,'cost',cost.map(values=>[values[9],values[18]]))
        await page.evaluate(draw,{view:{id:'follow'},tick:0})
        // Warm both frusta before comparing resident textures. The first
        // draw of the wider scene can upload previously unseen materials.
        await page.evaluate(draw,{view:{id:'wide',at:lib?[-9,10,58]:[595.2,3.8645,177.3],
          angles:lib?[.46342,.41]:[.778,.456]},tick:0,control:true})
        const before=await page.evaluate(draw,{view:{id:'follow'},tick:0})
        const state=()=>page.evaluate(()=>({
          pose:walk.avatar.model.matrixWorld.elements,view:walk.chase.camera.matrixWorld.elements,
          follow:walk.chase.follow.read(),textures:walk.renderer.info.memory.textures
        }))
        const saved=await state()
        await page.evaluate(()=>{
          window.writes=0
          const monitor=new MutationObserver(rows=>window.writes+=rows.length)
          monitor.observe(document.querySelector('#crosshair'),{attributes:true,childList:true})
        })
        const a=await page.screenshot()
        await snap(name+'Start')
        const after=await page.evaluate(draw,{view:{id:'follow'},tick:0})
        console.log('paired',after,before)
        assert.deepEqual(after,before)
        assert.deepEqual(await state(),saved)
        assert.equal(await page.evaluate(()=>window.writes),0)
        const same=a.equals(await page.screenshot())
        console.log(name,before,'identical',same)
        assert(same)
        assert.equal(await page.locator('#crosshair').count(),1)
      }
      const wheel=(deltaY,deltaMode=0)=>page.evaluate(([deltaY,deltaMode])=>document.querySelector('#scene').dispatchEvent(new WheelEvent('wheel',{deltaMode,deltaY,bubbles:true})),[deltaY,deltaMode])
      if(name==='views'){
        await snap('middle')
        await wheel(-90);near(name,(await step(6)).arm,3.775);near(name,(await step(12)).arm,2.7);await snap('near')
        await wheel(90);near(name,(await step(18)).arm,3.775);near(name,(await step(24)).arm,4.85)
        await step(30);await key.press('x');near(name,(await step(36)).shoulder,0);await snap('cross')
        near(name,(await step(42)).shoulder,-.42);await snap('left')
        for(const [k,t,d] of [[']',54,7.2],[']',66,7.2],['x',78,7.2],['[',90,4.85],['[',102,2.7],['x',114,2.7]]){
          await key.press(k);near(name,(await step(t)).arm,d)
          if([54,78,114].includes(t))await snap('selection'+t)
        }
        await key.press('m');await wheel(160);await key.press('Escape');near(name,(await step(115)).distance,2.7)
      }else if(name.startsWith('return')){
        await wheel(-90);await key.press('x');await step(6);await wheel(90);await key.down('x');await key.down('x')
        near(name,(await step(12)).arm,4.3125);near(name,rows.at(-1).shoulder,.21)
        near(name,(await step(18)).arm,4.85);near(name,rows.at(-1).shoulder,.42);await step(24);await key.up('x')
      }else if(name==='cap'){
        await page.evaluate(()=>window.limit=.88);await key.press('x');await step(12);await snap('blocked')
        await page.evaluate(()=>window.limit=Infinity);near(name,(await step(36)).arm,1.50877)
        await page.evaluate(()=>window.limit=.88);await step(42);await page.evaluate(()=>window.limit=Infinity)
        near(name,(await step(120)).arm,4.85)
      }else if(name==='threshold'){
        await wheel(79);near(name,(await step(9)).distance,4.85)
        await wheel(1);near(name,(await step(18)).distance,4.85)
        await wheel(80);near(name,(await step(30)).distance,7.2)
        await wheel(-5,1);near(name,(await step(42)).distance,4.85)
        await wheel(-1,2);near(name,(await step(54)).distance,2.7)
      }else if(name==='restart'){
        await key.press('[');await key.press('x');await step(12)
        const held=await page.evaluate(()=>{
          const c=walk.chase,pose={yaw:c.yaw,pitch:c.pitch,side:c.shoulder,distance:c.arm,field:c.camera.fov}
          window.oldBinding=c.follow
          window.oldLease=c.views.request('fixture','close',pose,1)
          return !!oldLease&&!c.views.request('second','close',pose,1)
        })
        assert(held)
        await step(18)
        await page.evaluate(async()=>{
          walk.things.stop();walk.things.stop()
          await walk.things.restart()
          walk.freeze()
          walk.update(0,true)
        })
        await step(24)
        assert(await page.evaluate(async()=>{
          if(!await walk.go(-11.983033567,53.271872988,.46342,.146))return false
          walk.update(0,true)
          oldLease.release()
          return walk.chase.follow!==oldBinding&&!walk.chase.views.active
        }))
        const fresh=await step(25)
        near(name,fresh.yaw,.46342);near(name,fresh.pitch,.146)
        near(name,fresh.side,-.42);near(name,fresh.distance,2.7)
        assert.notEqual(fresh.generation,initial.generation)
      }else if(name==='reload'){
        near(name,initial.distance,4.85);near(name,initial.side,.42)
        await page.evaluate(()=>walk.chase.camera.aspect=0)
        await step(6)
        await page.evaluate(()=>walk.chase.camera.aspect=640/360)
        await relative(NaN);await step(12);await relative(-50);near(name,(await step(18)).displayYaw,.66342)
      }else if(lib){
        const turn=name==='turn',early=name==='early',end=turn?218:early?138:154
        await key.down('w');await step(end);await key.up('w')
        if(turn){
          await step(272);await snap('post');await step(300);await snap('wall')
          await key.down('ArrowRight');await step(387);await key.up('ArrowRight')
          near(name,(await step(393)).displayYaw,.473013)
          await step(410);await key.down('s');await step(456);await key.up('s');near(name,(await step(490)).arm,4.85)
        }else{
          await key.down('e');await step(end+3);await key.up('e');await step(early?195:210)
          await key.down('w');await step(early?295:320);await key.up('w');await step(early?312:360);await snap(name)
        }
        for(const r of rows)if(!r.model||r.head[0]<32||r.head[0]>608||r.head[1]<18||r.head[1]>342||r.dot[2]!==5)
          failures.push([name,r.tick,r.reason,r.head])
        console.log(name,'ID misses',rows.filter(r=>!r.pixels).map(r=>r.tick).slice(0,10))
        console.log(name,'hidden',rows.filter(r=>!r.model).length,'min',Math.min(...rows.map(r=>r.arm)))
      }else if(name.startsWith('pan')||name==='reduced'){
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
