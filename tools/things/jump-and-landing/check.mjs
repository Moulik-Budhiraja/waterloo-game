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
const config={when,seed:138,sky:'Clear',viewport:[640,400],device:'desktop',pose:[588.2,172.3,0,.18],
  fixtures:{'player-activity-state':{isolate:true}},wait:['player-activity-state/ready']}
const results={}
function save(name,value){
  results[name]=value
  writeFileSync(resolve(out,'checks.json'),JSON.stringify(results,null,2)+'\n')
  console.log(name,JSON.stringify(value))
}
const near=(n,target,tol=.002)=>assert.ok(Math.abs(n-target)<=tol,n+' != '+target)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:640,height:400},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/context lost/i.test(m.text()))errors.push('WebGL context lost')
      if(/jump-and-landing cleanup/i.test(m.text()))errors.push(m.text())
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
    const signal=q=>page.evaluate(q=>walk.jumpTest.signal(q),q)
    async function snap(label){
      if(process.argv.includes('--metrics'))return
      if(label==='live-injury'){
        await page.evaluate(()=>walk.render())
        await page.screenshot({path:resolve(out,label+'.jpg'),type:'jpeg',quality:92})
        return
      }
      const angles=label.endsWith('-close')?['shoe']:label==='sprint-apex'||label==='walk-apex'||label==='lintel-2.501-clip'?[false,true,'shoe']:[false,true]
      for(const wide of angles){
        const url=await page.evaluate(w=>walk.jumpTest.record(w),wide)
        const bytes=Buffer.from(url.split(',')[1],'base64')
        assert(bytes.length>5000)
        writeFileSync(resolve(out,label+(wide==='shoe'?'-side':wide?'-wide':'-follow')+'.jpg'),bytes)
      }
    }
    async function detail(label){
      for(const wide of [false,true]){
        const shot=await page.evaluate(({w,rest})=>{
          const {controllerTest:c,jumpTest:j}=walk
          const shot=c.compare(w)
          if(rest){
            const frame=j.record(w)
            j.legacy()
            try{
              const off=c.compare(w)
              if(j.record(w)!==frame)throw Error('Rest view changed after detaching jump')
              if(off.max>1||off.control>1||off.events)throw Error('Detached detail changed')
              shot.detached=off.reduced
            }finally{j.flight.bind()}
          }
          return shot
        },{w:wide,rest:label==='rest'})
        save(label+(wide?'-wide':'-follow'),shot)
        assert(shot.lit>10000&&shot.max<=1&&shot.control<=1&&shot.events===0)
        assert.deepEqual(shot.reduced,shot.disabled)
        if(shot.detached)assert.deepEqual(shot.reduced,shot.detached)
      }
    }
    async function reset(start,boxes=[],feet,ordinary=false){
      const origin=await page.evaluate(args=>walk.jumpTest.reset(...args),[start,boxes,feet,ordinary])
      near(origin[1],-2.1355)
    }
    const advance=steps=>page.evaluate(n=>{
      const {jumpTest:j,p,bodyLab:l,activityTest:a,chase}=walk
      const start=l.tick
      if(j.ordinary)for(let i=0;i<n;i++)a.advance(1/120)
      else l.advance(n/120,120)
      if(l.tick!==start+n)throw Error('Unsolved ticks '+[start,n,l.tick])
      const {events,markers,sample,pose,health,ready,attack}=j.trace()
      const launches=markers.filter(e=>e.kind==='launch'),touch=markers.filter(e=>e.kind==='landingResolved')
      const hits=events.filter(e=>e.kind==='contact')
      const repairs=events.filter(e=>e.kind==='repair')
      if(repairs.length)throw Error('Unexpected movement repair '+JSON.stringify(repairs[0].fault))
      if(health?.hp!==100)throw Error('Unexpected health change')
      return {step:l.tick,z:l.origin[2]-p.z,y:p.y-l.origin[1],vz:p.vz,vy:p.vy,phase:p.phase,
        peak:Math.max(0,...events.map(e=>e.after.feet[1]-l.origin[1]),...hits.map(e=>e.contact.at[1]-l.origin[1])),
        contacts:hits.map(e=>e.contact.part),owner:sample.owner,grounded:p.grounded,
        launches:launches.length,lift:launches.at(-1)?.lift,landings:touch.length,
        grip:markers.filter(e=>e.kind==='gripAccepted').length,
        touch:touch[0]&&{t:(touch[0].step-1+touch[0].fraction)/120,z:l.origin[2]-touch[0].feet[2],speed:touch[0].closing},
        ...pose,hp:health.hp,ready,attack,edge:sample.edge,land:sample.land,
        markers:markers.map(m=>m.kind),outcome:touch[0]?.outcome,weight:touch[0]?.weight,drop:touch[0]?.drop,
        receipt:touch[0]?.receipt?.id,amount:touch[0]?.receipt?.changes.length,
        roll:chase.camera.matrixWorld.elements[1],down:!!l.service.falls.player}
    },steps)
    const blur=()=>page.evaluate(()=>window.dispatchEvent(new Event('blur')))
    const touch=await page.context().newCDPSession(page)
    async function pointer(type){
      if(type==='touchStart')await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2})
      const points=[]
      if(type==='touchStart'){
        const rect=await page.locator('#jump').boundingBox()
        assert(rect,'Missing touch button')
        points.push({x:rect.x+rect.width/2,y:rect.y+rect.height/2,id:1})
      }
      await touch.send('Input.dispatchTouchEvent',{type,touchPoints:points})
      if(type!=='touchStart')await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false})
    }
    try{
      if(process.argv.includes('--physics')){
        const {regressions}=await import('../player-controller/regressions.mjs')
        if(process.argv.includes('--detached'))await page.evaluate(()=>walk.jumpTest.legacy())
        await regressions({page,save})
        assert.deepEqual(errors,[])
        return
      }
      await reset('F')
      const cost=await page.evaluate(()=>walk.jumpTest.cost(wallClock))
      save('cost',cost)
      await reset('F')
      await detail('rest')
      if(milestone==='3'){
        const {highFalls}=await import('./high-falls.mjs')
        await highFalls({page,save,near,reset,down,up,snap,signal,detail,settle,config})
        assert.deepEqual(errors,[])
        assert(cost.paired<=.10,'Jump p95 exceeds 0.10 ms/step')
        return
      }
      if(milestone==='2'){
        const {landings}=await import('./landings.mjs')
        await landings({page,save,near,reset,advance,down,up,snap,signal,detail,blur})
        assert.deepEqual(errors,[])
        assert(cost.paired<=.10,'Jump p95 exceeds 0.10 ms/step')
        return
      }
      for(const name of ['walk','sprint','touch']){
        await reset('P')
        const stick=name==='touch',sprint=name!=='walk'
        const keys=sprint?['w','Shift']:['w']
        if(stick)await signal({stick:1})
        else await down(...keys)
        await snap(name+'-start')
        const before=await advance(60)
        if(stick)await pointer('touchStart')
        else await down('Space')
        const takeoff=await advance(1)
        await snap(name+'-launch')
        await advance(5)
        if(stick)await pointer('touchEnd')
        else await up('Space')
        const apex=await advance(sprint?42:36)
        await snap(name+'-apex')
        if(!stick)await detail(name+'-detail')
        const contact=await advance(sprint?48:43)
        await snap(name+'-contact')
        const end=await advance(sprint?24:35)
        await snap(name+'-return')
        if(stick)await signal({stick:0})
        else await up(...keys)
        save(name,{before,takeoff,apex,contact,end})
        near(before.z,sprint?2.03:.6755);near(apex.y-.4,sprint?1.264:5.55**2/31.6)
        near(contact.touch.t-.5,sprint?.8:11.1/15.8,.00001)
        near(contact.touch.z-before.z,sprint?4.64:1.93*11.1/15.8)
        near(Math.max(...apex.knees),sprint?95:65,3)
        near(Math.min(...apex.knees),30,3);near(apex.lean,10,3);near(apex.roll,0)
        assert.equal(apex.contacts.length,0);assert.equal(end.landings,1);assert.equal(end.launches,1)
      }
      for(const speed of [3.999,4]){
        await reset('P')
        await down('w','Shift')
        await signal({speed})
        await down('Space')
        const result=await advance(1)
        await up('Space','w','Shift')
        save('speed-'+speed,result)
        near(result.lift,speed<4?5.55:6.32)
      }
      for(const mode of ['two','held','accept','refuse','stale','blur']){
        await reset('F',[],undefined,true)
        if(['accept','refuse','stale'].includes(mode))await signal({grip:mode})
        if(mode==='two')await snap('two-start')
        await down('Space')
        const first=await advance(6);near(first.vy,4.76)
        if(mode!=='held')await up('Space')
        if(mode==='two')await snap('two-launch')
        await advance(36)
        if(mode==='two')await snap('two-apex')
        await advance(30)
        if(mode!=='held')await down('Space')
        const attempt=await advance(6)
        if(mode!=='held')await up('Space')
        if(mode==='blur')await blur()
        if(mode==='accept')await snap('grip')
        await advance(7)
        if(mode==='two')await snap('two-contact')
        if(mode==='two'){
          const second=await advance(1)
          assert.equal(second.launches,2)
          await snap('two-second-launch')
          await advance(41);await snap('two-second-apex')
          await advance(43);await snap('two-second-contact')
        }
        const result=await advance(mode==='two'?22:107)
        if(mode==='held')await up('Space')
        save(mode,{first,attempt,result})
        if(mode==='two')await snap('two-return')
        assert.equal(result.launches,['two','refuse','stale'].includes(mode)?2:1)
        assert.equal(result.grip,+(mode==='accept'))
        assert.equal(result.landings,mode==='accept'?0:result.launches)
        assert(result.grounded)
      }
      for(const mode of ['immediate','pointer','focus']){
        await reset('F',[],undefined,true)
        if(mode==='pointer'){
          await pointer('touchStart');await pointer('touchCancel')
        }else{
          await down('Space')
          if(mode==='focus')await page.evaluate(()=>walk.activityTest.signal('focus','map',{focus:{owner:'map',page:'map'}}))
          else await blur()
          await up('Space')
        }
        const cancelled=await advance(24)
        if(mode==='focus')await page.evaluate(()=>walk.activityTest.signal('focus','map',{focus:null}))
        await down('Space')
        const launch=await advance(6)
        await up('Space')
        const end=await advance(162)
        save(mode,{cancelled,launch,end})
        assert.equal(cancelled.launches,0)
        near(launch.vy,4.76);near(launch.y,.25775)
        assert.equal(end.launches,1);assert.equal(end.landings,1)
      }
      for(const ticks of [10,11]){
        await reset('P',[{id:'lip',position:[0,1.35,1],half:[2,.05,1]}],[0,1.4,0])
        await signal({speed:1.93})
        await down('w')
        const label='lip-'+ticks
        await snap(label+'-start')
        const air=await advance(ticks)
        await down('Space')
        const decision=await advance(1)
        await up('Space')
        await snap(label+'-decision')
        const at=ticks===10?112:44
        if(ticks===10){
          await advance(41)
          await snap(label+'-apex')
        }
        const contact=await advance(at-ticks-1-(ticks===10?41:0))
        await snap(label+'-contact')
        assert.equal(contact.landings,1)
        assert.equal(Math.ceil(contact.touch.t*120),at)
        const result=await advance(ticks+134-at)
        await up('w')
        await snap(label+'-return')
        save(label,{air,decision,contact,result})
        assert(!air.grounded);assert.equal(decision.launches,+(ticks===10))
        near(air.z,ticks*1.93/120)
        assert(result.grounded&&result.landings===1);near(result.y,.4)
        assert.equal(decision.vy>0,ticks===10)
      }
      for(const grace of [0,.089999,.09]){
        await reset('P')
        await page.evaluate(()=>walk.jumpTest.release(.1))
        await signal({grace});await down('Space')
        const decision=await advance(1)
        await up('Space');save('grace-'+grace,decision)
        assert.equal(decision.launches,+(grace<.09))
      }
      for(const ticks of [17,18]){
        await reset('P')
        await page.evaluate(n=>walk.jumpTest.release(7.9*(n/120)**2),ticks)
        await down('Space');await advance(1);await up('Space')
        const touch=await advance(ticks-1),decision=await advance(1)
        save('buffer-'+ticks,{touch,decision})
        assert(touch.grounded);assert.equal(decision.launches,+(ticks===17))
      }
      await reset('P')
      await down('Space');await advance(1);await up('Space');await advance(23)
      await down('Space');await advance(24);await up('Space')
      const spent=await advance(96)
      save('spent',spent)
      assert.equal(spent.launches,1);assert.equal(spent.landings,1)
      for(const height of [2.5,2.501]){
        const label='lintel-'+height
        await reset('P',[{id:'lintel',position:[0,height,0],half:[1,.05,1]}])
        await snap(label+'-start')
        await down('Space');await advance(1)
        await snap(label+'-decision')
        await advance(5);await up('Space')
        const hit=await advance(2)
        const crown=await page.evaluate(()=>{
          const {avatar,p}=walk,point=avatar.group.position.clone()
          avatar.group.updateWorldMatrix(true,true)
          avatar.group.updateMatrixWorld(true)
          let top=-Infinity
          avatar.model.traverse(mesh=>{
            if(!mesh.isMesh)return
            mesh.skeleton?.update()
            for(let i=0;i<mesh.geometry.attributes.position.count;i++){
              mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld)
              top=Math.max(top,point.y-p.y)
            }
          })
          return top
        })
        await snap(label+'-clip')
        const decision=await advance(16)
        if(height>2.5){
          const contact=await advance(8)
          assert(contact.grounded)
          await snap(label+'-contact')
        }
        const end=await advance(height>2.5?88:96)
        await snap(label+'-return')
        save(label,{hit,crown,decision,end})
        assert(hit.y+crown<=height-.05,'Mesh clips the lintel')
        assert.equal(decision.launches,+(height>2.5))
        near(decision.peak-.4,height===2.5?0:.311)
        assert(end.grounded)
      }
      for(const post of [false,true]){
        await reset('F',[],undefined,true)
        if(post){await signal({post});await snap('stem-start')}
        await down('w','Shift')
        const start=await advance(60)
        await down('Space');await advance(1)
        if(post)await snap('stem-launch')
        const first=await advance(5);await up('Space')
        await advance(36)
        if(post){
          await snap('stem-apex')
          const contact=await advance(43)
          assert(contact.grounded)
          await snap('stem-contact')
        }
        const land=await advance(post?35:78)
        await up('w','Shift');await down('s')
        const away=await advance(1),back=await advance(59)
        await up('s')
        if(post)await snap('stem-reverse')
        save(post?'stem':'clear',{start,first,land,away,back})
        near(start.z,post?.7:2.03);near(first.lift,post?5.55:6.32)
        if(post){near(start.vz,0);near(land.z,start.z);near(land.vz,0);assert(away.z<land.z);near(land.z-back.z,.6755)}
      }
      // Repeat on the live field after leaving the lab, with normal
      // bystanders, Life, interaction routing, and the world physics clock.
      for(const post of [false,true]){
        await page.evaluate(async post=>{
          const {jumpTest,activityTest}=walk
          jumpTest.clear()
          activityTest.isolate(false)
          if(!await walk.go(588.2,172.3,0,.18))throw Error('Field unavailable')
          await __take.drain()
          if(post)jumpTest.signal({post})
        },post)
        try{
          const measure=n=>page.evaluate(n=>{
            const {p,phys}=walk,first=phys.bodies.tick
            let peak=p.y,inward=0
            for(let i=0;i<n;i++){
              walk.update(1/120)
              peak=Math.max(peak,p.y);inward=Math.max(inward,-p.vz)
            }
            if(phys.bodies.tick-first!==n)throw Error('Unsolved free roam steps')
            return {z:172.3-p.z,y:p.y,peak,inward,vz:p.vz,vy:p.vy,grounded:p.grounded}
          },n)
          await down('w','Shift')
          const before=await measure(60)
          await down('Space')
          const start=await measure(6)
          await up('Space')
          const end=await measure(114)
          await up('w','Shift')
          await down('s')
          const separate=await measure(1),back=await measure(59)
          await up('s')
          save(post?'livePost':'liveOpen',{before,start,end,separate,back})
          near(before.z,post?.70:2.03);near(start.vy,post?4.76:5.53);assert(end.grounded)
          near(end.peak-before.y,post?.97476:1.264)
          if(post){
            near(end.z,before.z);near(end.inward,0);assert(separate.z<end.z);near(end.z-back.z,.6755)
          }
        }finally{await page.evaluate(()=>{walk.jumpTest.clear();walk.controls.clear()})}
      }
      for(const stale of [-1,1.6]){
        await reset('F')
        await page.evaluate(age=>{walk.p.lastGround=age;walk.jumpTest.release(4)},stale)
        const falling=await advance(72)
        await down('Space');const after=await advance(1);await up('Space')
        const result=await advance(13)
        save('release-'+stale,{falling,after,result})
        near(falling.vy,-9.48);near(after.vy,-9.6116667)
        assert.equal(after.launches,0);assert.equal(result.outcome,'roll')
        const end=await advance(120)
        assert(!end.down&&end.ready)
        assert.equal(end.launches,0)
      }
      assert(cost.paired<=.10,'Jump p95 exceeds 0.10 ms/step')
      assert.deepEqual(errors,[])
    }finally{
      await page.evaluate(()=>{walk.jumpTest?.clear();walk.controls.clear();walk.things.stop()}).catch(()=>{})
    }
  }finally{
    await browser?.close()
    if(server.exitCode===null){const closed=once(server,'exit');server.kill();await closed}
  }
})
