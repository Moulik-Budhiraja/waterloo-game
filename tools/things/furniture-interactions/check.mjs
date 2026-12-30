import {verifyWater} from './water.mjs'
import {verifyWork} from './operate.mjs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,mkdirSync,statSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chromium',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    // Optional combined regression run. Use separate contexts and traces
    // for each milestone against the exact same built game.
    const cases=[[process.argv[2],out]]
    if(process.argv[2]==='2'&&existsSync(join(out,'include-water')))cases.unshift(['3',join(out,'water')])
    const failures=[]
    for(const [milestone,folder] of cases){
      mkdirSync(folder,{recursive:true})
      try{await runMilestone(milestone,folder)}catch(e){console.error(e);failures.push(e)}
      finally{for(const context of browser.contexts())await context.close()}
    }
    if(failures.length)throw new AggregateError(failures)
    async function runMilestone(milestone,out){
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    const epoch=Date.parse('2026-10-06T16:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
    },epoch)
    await page.goto(url+"?qa")
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-392,73,0,.3)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='RSH'),1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
    })
    await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate'))
    for(const name of ['sink','chair','tv']){
      const result=await page.evaluate(async name=>{
        const w=walk,r=w.rooms.active,cam=w.chase.camera
        const pitch={sink:.52,chair:.54,tv:.23}[name]
        const [x,z,angle,eyePos,look]={sink:[-392.560872,73.116903,.734633,[-390.671480,5.459,72.137909],[-393.152005,4.099,72.465010]],chair:[-382.503132,79.524793,-.836163,[-381.885329,5.549,81.760245],[-381.689371,3.899,79.157612]],tv:[-379.511470,81.553753,-.836163,[-382.157532,5.499,81.264962],[-378.769394,4.559,80.883438]]}[name]
        w.p.teleport(x,r.y,z,angle)
        w.chase.place(angle,pitch)
        w.update(0,true)
        w.render()
        const step=[0,.1,.2,.3,.38].map(d=>w.phys.blocked(x-d*Math.sin(angle),r.y+.11,z-d*Math.cos(angle)))
        const info={...w.info(),candidate:w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.point?.x,offer:w.controls.arbitration.service.current().interact},old=cam.clone(),png=()=>w.renderer.domElement.toDataURL('image/png')
        const close=png(),offer=w.furnitureQA.measure
        const counts=()=>{
          w.render()
          const {render,memory}=w.renderer.info
          return [render.calls,render.triangles,memory.textures]
        }
        const before=w.life.furnitureFree
        w.life.furnitureFree=undefined
        const legacy=counts()
        w.life.furnitureFree=before
        const bound=counts()
        const labels=new Set(),samples=[]
        for(let b=0;b<110;b++){
          let label
          const start=performance.now()
          for(let j=0;j<1000;j++)label=offer()
          samples.push(performance.now()-start)
          labels.add(label)
        }
        cam.position.set(...eyePos);cam.lookAt(...look);cam.updateMatrixWorld()
        w.render()
        const wide=png()
        cam.copy(old)
        return {name,x,z,angle,pitch,step,info,legacy,bound,eye:eyePos,target:look,labels:[...labels],p95:samples.slice(10).sort((a,b)=>a-b)[94],close,wide,weather:w.waterloo.value}
      },name)
      for(const key of ['close','wide']){
        writeFileSync(join(out,name+'-'+key+'.png'),Buffer.from(result[key].split(',')[1],'base64'))
        delete result[key]
      }
      console.log(JSON.stringify(result))
      if(name==='sink'&&milestone==='3'){
        writeFileSync(join(out,'kitchen.json'),JSON.stringify(result,null,2))
        assert.deepEqual(result.legacy,result.bound)
        assert.deepEqual(result.labels,[result.info.offer.label])
        if(result.p95>50)errors.push('K p95 '+result.p95)
      }
      if(name==='tv'&&milestone==='2'){
        writeFileSync(join(out,'television.json'),JSON.stringify(result,null,2))
        assert.deepEqual(result.legacy,result.bound)
        assert.deepEqual(result.labels,['Talk'])
        assert(result.p95<=50)
      }
      if(name==='chair'){
        assert.deepEqual(result.labels,['Sit down'])
        assert.deepEqual(result.legacy,result.bound)
        writeFileSync(join(out,'performance.json'),JSON.stringify(result,null,2))
        assert(result.p95<=50)
      }
      assert.equal(result.info.blocked,false)
      assert.deepEqual(result.step.slice(0,name==='chair'?3:5).filter(Boolean),[])
      const {year,month,day,minute,sky}=result.weather
      assert.deepEqual([year,month,day,minute,sky],[2026,10,6,720,'Clear'])
      assert.ok(Math.abs(result.info.y-3.099)<.001)
      assert.equal(result.info.wet,false)
    }
    if(milestone==='3')return await verifyWater(page,out,errors)
    if(milestone==='2')return await verifyWork(page,out,errors)
    assert.equal(milestone,'1')
    const traces={}
    async function run(kind,mode='key',variant='normal'){
      const name=kind+'-'+mode+'-'+variant
      const resident=mode==='resident',bed=kind==='bed',chair=kind==='chair'
      const start=await page.evaluate(async({kind,resident,variant})=>{
        const w=walk,f=w.furnitureQA
        f.reset()
        const chair=kind==='chair'
        w.p.teleport(chair?-382.503132:-379.511470,w.rooms.active.y,chair?79.524793:81.553753,-.836163)
        w.chase.place(-.836163,chair?.54:.23)
        w.update(0,true)
        await f.stage(kind)
        if(resident)f.actor()
        if(variant==='busy')f.fault('busy')
        f.record()
        return f.snapshot()
      },{kind,resident,variant})
      console.log(name,start)
      const events=traces[name]=[]
      async function at(ms,photo=false){
        const result=await page.evaluate(({ms,chair,photo})=>{
          const w=walk,f=w.furnitureQA,c=w.chase.camera
          f.advanceTo(ms)
          if(!photo)return {s:f.snapshot()}
          f.record()
          const old=c.clone()
          function picture(){
            w.render()
            return w.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]
          }
          const close=picture()
          c.fov=55;c.updateProjectionMatrix()
          c.position.set(...chair?[-381.885329,5.549,81.760245]:[-382.157532,5.499,81.264962])
          c.lookAt(...chair?[-381.689371,3.899,79.157612]:[-378.769394,4.559,80.883438])
          c.updateMatrixWorld()
          const shown=w.avatar.model.visible
          w.avatar.model.visible=true
          const wide=picture()
          w.avatar.model.visible=shown
          c.copy(old);c.updateMatrixWorld()
          return {s:f.snapshot(),wide,close}
        },{ms,chair,photo})
        if(photo)for(const view of ['close','wide']){
          const file=join(out,name+'-'+String(ms).padStart(4,'0')+'-'+view+'.jpg')
          writeFileSync(file,Buffer.from(result[view],'base64'))
          assert(statSync(file).size>8000)
        }
        events.push(result.s)
        writeFileSync(join(out,'trace.json'),JSON.stringify(traces,null,2))
        return result.s
      }
      await at(0,true)
      if(mode==='touch'){
        await at(50)
        await page.evaluate(()=>{
          const [x,y]=walk.furnitureQA.aim()
          window.release=walk.controls.arbitration.service.tap(x,y,'touch','scene')
          window.end=()=>window.release(x,y)
        })
      }
      await at(100)
      if(resident)await page.evaluate(()=>walk.furnitureQA.request())
      else if(mode==='touch')await page.evaluate(()=>window.end())
      else await page.keyboard.down('e')
      const down=await at(150)
      console.log('down',down)
      if(variant==='busy'){await page.keyboard.up('e');assert.equal(down.trace.length,0);return}
      assert.equal(down.trace[0]?.event,'begin')
      if(mode==='key'){await at(200);await page.keyboard.down('e')}
      await at(500)
      if(variant==='interrupt'){
        await page.keyboard.down('w')
        const interrupted=await at(510,true)
        await page.keyboard.up('w');await page.keyboard.up('e')
        assert(!interrupted.seat&&!interrupted.target&&interrupted.trace.filter(e=>e.event==='cancel').length===1)
        return
      }
      const blocked=['pane','wall','door','slab'].includes(variant)
      if(blocked||variant==='open')await page.evaluate(v=>walk.furnitureQA.obstacle(v),variant)
      const hit=await at(650,true)
      const seated=await at(850,true)
      console.log('sit',seated)
      await at(1000)
      if(mode==='key')await page.keyboard.up('e')
      const count=(s,event,t)=>s.trace.filter(e=>e.event===event&&(t==null||e.time===t)).length
      if(blocked){assert(!seated.seat&&!seated.target&&!count(seated,'commit'));return}
      assert.equal(count(hit,'contact',650),1)
      if(bed){
        const peak=await at(1330,true)
        assert(Math.abs(peak.quilt-.86735)<.001)
        await at(1989)
        if(variant==='lost')await page.evaluate(()=>walk.furnitureQA.fault('remove'))
        const lie=await at(1990,true)
        if(variant==='lost'){assert(!lie.grounded&&!lie.seat&&!count(lie,'commit')&&count(lie,'handoff')===1);return}
        assert(lie.seat&&count(lie,'commit',1990)===1)
        await at(2200)
        if(resident)await page.evaluate(()=>walk.furnitureQA.request())
        else await page.keyboard.down('Space')
        await at(2250)
        if(!resident)await page.keyboard.up('Space')
        const final=await at(3690,true)
        assert(!final.seat&&final.grounded&&!final.target&&count(final,'vacated',3690)===1)
      }else{
        assert(seated.seat&&count(seated,'finish',850)===1)
        await at(1100)
        if(!chair){
          await page.keyboard.down('d')
          await at(1150);await page.keyboard.up('d')
          const mid=await at(1264,true),end=await at(1428,true)
          console.log(mid,end)
          assert(Math.abs(mid.y-start.y-.149)<.001&&end.target!==seated.target&&end.seat&&count(end,'shift',1428)===1)
          return
        }
        if(variant==='return')await page.evaluate(()=>walk.furnitureQA.obstacle('return'))
        const stand=async t=>{
          await at(t)
          if(resident)await page.evaluate(()=>walk.furnitureQA.request())
          else await page.keyboard.down('e')
          await at(t+50)
          if(!resident)await page.keyboard.up('e')
          return at(t+350,true)
        }
        let final=await stand(1200)
        if(variant==='return'){
          assert(final.seat)
          await at(1700);await page.evaluate(()=>walk.furnitureQA.obstacle('open'))
          final=await stand(1800)
        }
        console.log('final',final)
        assert(!final.seat&&!final.target&&Math.hypot(final.x-start.x,final.z-start.z)<.001)
      }
    }
    const verify=async(...args)=>{
      try{await run(...args)}catch(e){
        errors.push(args.join('/')+' '+String(e));console.error(args,e)
        for(const key of ['e','d','Space'])await page.keyboard.up(key)
      }
    }
    for(const mode of ['key','touch','resident'])for(const kind of ['chair','sofa','bed'])await verify(kind,mode)
    for(const variant of ['busy','lost'])await verify('bed','key',variant)
    for(const variant of ['pane','wall','door','slab','open','return','interrupt'])await verify('chair','key',variant)
    // One ordinary full-frame playthrough as well as the isolated 10 ms trials.
    await page.evaluate(()=>{
      const w=walk
      w.furnitureQA.reset()
      w.p.teleport(-382.503132,w.rooms.active.y,79.524793,-.836163)
      w.chase.place(-.836163,.54)
      w.update(0,true)
    })
    const live=async n=>page.evaluate(n=>{
      for(let i=0;i<n;i++)walk.update(.01)
      return walk.furnitureQA.snapshot()
    },n)
    await page.keyboard.press('e')
    const sat=await live(80)
    console.log('live seated',sat)
    await page.keyboard.press('e')
    const stood=await live(40)
    console.log('live standing',stood)
    writeFileSync(join(out,'live.json'),JSON.stringify({sat,stood},null,2))
    assert(sat.seat&&!stood.seat&&!stood.target)
    await page.evaluate(()=>walk.furnitureQA.dispose())
    if(errors.length)throw Error(errors.join('\n'))
    }
}finally{await browser?.close();server.kill()}
})
