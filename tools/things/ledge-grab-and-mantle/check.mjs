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
const config={when,seed:138,sky:'Clear',viewport:[640,400],device:'desktop',pose:milestone==='3'&&!process.argv.includes('--field')?[1066.5183,300.9884,.63166,.18]:[588.2,172.3,0,.18],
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
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:640,height:400},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/context lost/i.test(m.text()))errors.push('WebGL context lost')
      if(/(jump-and-landing|ledge-grab-and-mantle) cleanup/i.test(m.text()))errors.push(m.text())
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
      if(milestone==='2'&&!process.argv.includes('--regression')){
        await interruption({page,save,out,near,down,up,settle,config})
        assert.deepEqual(errors,[])
        return
      }
      if(milestone==='3'){
        if(!process.argv.includes('--field'))await park(page,down,up)
        if(!process.argv.includes('--park')){
          if(!process.argv.includes('--field'))await page.evaluate(settle,{...config,pose:[588.2,172.3,0,.18]})
          await field(page,down,up)
          if(!process.argv.includes('--cost')&&!process.argv.includes('--field'))await recovery(page,down,up)
        }
        assert.deepEqual(errors,[])
        return
      }
      const failures=[]
      let keyboard
      const cases=[['default',{},true],['touch',{},true],['high',{H:2.8},true],['above',{H:2.801},false],
        ['reach',{g:.56},true],['far',{g:.561},false],['angle',{yaw:Math.PI/3},true],
        ['past',{yaw:Math.PI/3+.001},false],['panel',{panel:true},false],['lintel',{lintel:true},false],['blur',{},false]]
      for(const [name,options,ok] of cases){
        await page.evaluate(o=>walk.mantleTest.reset(o),options)
        const rows=[]
        async function sample(t,photo=false){
          const row=await page.evaluate(t=>{
            const {bodyLab:l,mantleTest:m,p}=walk
            if(t>l.tick)l.advance((t-l.tick)/120,120)
            if(l.tick!==t)throw Error('Unsolved '+l.tick+'/'+t)
            const {events,sample:s,health,markers,palms,probe}=m.trace()
            return {t,probe,y:p.y-l.origin[1],z:p.z-l.origin[2],x:p.x-l.origin[0],yaw:p.heading,vy:p.vy,
              grounded:p.grounded,hp:health.hp,edge:s.edge,events,markers:markers.map(e=>e.kind),palms}
          },t)
          rows.push(row)
          if(photo&&!process.argv.includes('--metrics')){
            for(const w of name==='default'&&t===12?[false,true,'shoe']:[false,true]){
              const data=await page.evaluate(w=>walk.mantleTest.record(w),w)
              const bytes=Buffer.from(data.split(',')[1],'base64')
              assert(bytes.length>5000)
              writeFileSync(resolve(out,name+'-'+t+'-'+(w||'follow')+'.jpg'),bytes)
            }
          }
          return row
        }
        await sample(0,true)
        if(name==='touch')await pointer('touchStart')
        else await down('Space')
        if(name==='blur')await blur()
        const first=await sample(1,true)
        await sample(3)
        if(name==='touch')await pointer('touchEnd')
        else await up('Space')
        for(let i=12;i<=24;i++)await sample(i,i===12&&ok)
        for(const t of [38,57,63,90])await sample(t,t===38||t===63&&ok)
        writeFileSync(resolve(out,name+'.json'),JSON.stringify(rows))
        const last=rows.at(-1),lock=rows.filter(r=>r.t>=12&&r.t<=24)
        save(name,{first,last,gap:Math.max(...lock.flatMap(r=>r.palms?.gaps??[]))})
        try{assert.equal(first.events.length,+ok)
        assert.equal(last.hp,100);assert(last.grounded)
        if(ok){
          if(name==='default')keyboard=rows
          if(name==='touch')assert.deepEqual(rows,keyboard)
          assert.deepEqual(last.events.map(e=>e.step),[1,12,32,63,63])
          assert.deepEqual(last.events.filter(e=>e.gain).map(e=>e.gain),[.35,1])
          assert.deepEqual(last.events.map(e=>e.kind),['reserved','planted','handsFree','supported','finished'])
          assert.deepEqual(last.markers,['gripAccepted'])
          const top=.4+(options.H??1.6)
          for(const [tick,y] of [[12,Math.max(.9,top-1.75)],[24,top-.9],[38,top+.085],[57,top+.085*(1-.028)],[63,top],[90,top]])
            near(rows.find(r=>r.t===tick).y,y)
          near(last.z,-(options.g??.4)-.3);near(last.x,0)
          for(const r of lock){
            near(r.yaw,0,.01745)
            for(const [i,[x,y,z]] of r.palms.hands.entries()){
              near(x,588.2+(i?.2:-.2));near(y,top-2.1355);near(z,172.3-(options.g??.4)-.02)
            }
            assert(r.palms.penetration<=.001&&Math.max(...r.palms.gaps)<=.0025)
          }
        }else{
          near(first.vy,-15.8/120);near(first.y,.9-7.9/14400)
          assert.equal(last.events.length,0);near(last.y,.4)
          if(name==='blur')assert.equal(first.edge,0)
        }}catch(e){failures.push(name+" "+e.message)}
      }
      await page.evaluate(()=>walk.mantleTest.reset({ordinary:true,g:.85}))
      await down('w','Space')
      const ordinary=await page.evaluate(()=>{
        const {activityTest:a,mantleTest:m,bodyLab:l,p}=walk
        for(let i=0;i<148;i++)a.advance(1/120)
        const {events,markers}=m.trace()
        return {events,markers:markers.map(e=>e.kind),y:p.y-l.origin[1],z:p.z-l.origin[2],grounded:p.grounded}
      })
      await up('Space','w')
      save('ordinary',ordinary)
      assert.deepEqual(ordinary.markers,['launch','gripAccepted'])
      assert(ordinary.grounded&&ordinary.z< -1.15)
      assert.deepEqual(failures,[])
      if(milestone==='2')await interruption({page,save,out,near,down,up,settle,config})
      assert.deepEqual(errors,[])
    }finally{await page.evaluate(()=>walk.mantleTest?.clear())}
  }finally{
    await browser?.close()
    if(server.exitCode===null){const closed=once(server,'exit');server.kill();await closed}
  }
})

async function interruption({page,save,out,near,down,up,settle,config}){
  const reset=o=>page.evaluate(o=>walk.mantleTest.reset(o),o)
  const signal=o=>page.evaluate(o=>walk.mantleTest.signal(o),o)
  async function sample(name,t,photo=true){
    const row=await page.evaluate(t=>{
      const {bodyLab:l,mantleTest:m,p}=walk
      if(t>l.tick)l.advance((t-l.tick)/120,120)
      const {events,sample:s,health,markers,palms,probe}=m.trace()
      return {t:l.tick,probe,y:p.y-l.origin[1],z:p.z-l.origin[2],vy:p.vy,origin:p.launchY-l.origin[1],
        grounded:p.grounded,hp:health.hp,edge:s.edge,events,markers:markers.map(e=>e.kind),palms,
        record:m.readMantle(),land:markers.filter(e=>e.kind==='landingResolved').map(e=>({
          drop:e.drop,closing:e.closing,outcome:e.outcome,loss:e.receipt?.results[0]?.loss}))}
    },t)
    assert.equal(row.t,t)
    writeFileSync(resolve(out,name+'-'+t+'.json'),JSON.stringify(row))
    if(photo&&!process.argv.includes('--metrics')){
      for(const w of name==='short'&&t===12?[false,true,'shoe']:[false,true]){
        const data=await page.evaluate(w=>walk.mantleTest.record(w),w)
        const bytes=Buffer.from(data.split(',')[1],'base64')
        assert(bytes.length>5000)
        writeFileSync(resolve(out,name+'-'+t+'-'+(w||'follow')+'.jpg'),bytes)
      }
    }
    return row
  }
  const kinds=r=>r.events.map(e=>e.kind)
  const clear=['reserved','planted','handsFree','supported','finished']
  let old
  for(const name of ['short','lintel','retire','stop','return']){
    await reset({})
    if(old)assert(await page.evaluate(o=>!walk.mantleTest.resumeFromGrip(o)&&!walk.mantleTest.trace().events.length,old))
    if(name==='short')await signal({departure:11.999,vy:-14})
    await sample(name,0)
    await down('Space')
    const first=await sample(name,1)
    await sample(name,3,false);await up('Space')
    assert.deepEqual(kinds(first),['reserved'])
    if(name==='retire'){
      old=(await sample(name,6)).record
      await signal({remove:true})
      const r=await sample(name,7)
      save(name,r);near(r.vy,-.79-15.8/120);near(r.origin,.9)
      assert.deepEqual(kinds(r),['reserved','aborted'])
      continue
    }
    await sample(name,12)
    const pull=await sample(name,24)
    if(name==='stop'){
      old=pull.record
      await page.evaluate(()=>{walk.mantleTest.clear();walk.mantleTest.clear()})
      await reset({ordinary:true})
      await down('Space');await sample('restart',3,false);await up('Space')
      const r=await sample('restart',12)
      save('restart',r);assert.deepEqual(r.markers,['launch']);assert(!r.events.length)
      continue
    }
    if(name==='lintel'){
      await signal({lintel:true})
      const r=await sample(name,25);save('abort',r)
      assert.deepEqual(kinds(r),['reserved','planted','aborted'])
      near(r.origin,1.1);near(r.vy,-15.8/120)
      const end=await sample(name,90);save(name,end)
      assert.deepEqual(kinds(end),kinds(r));assert.equal(end.land[0].outcome,'soft')
      near(end.land[0].drop,.7);assert.equal(end.hp,100)
      continue
    }
    await sample(name,38)
    const r=await sample(name,63);save(name,r)
    assert.deepEqual(kinds(r),clear);assert(r.grounded&&r.hp===100&&!r.land.length)
  }
  for(const panel of [false,true]){
    await reset({panel})
    const probes=await page.evaluate(()=>{
      const m=walk.mantleTest,before=m.trace().sample
      return ['ledge-hang-and-shimmy','vault-and-hurdle','wall-scramble','fence-climbing','tree-climbing',
        'water-entry-and-exit','climb-onto-vehicles','sport-rock-climbing','sport-parkour'].map(owner=>{
        const q=m.probeGrip()
        return {owner,reason:q.reason,hands:q.hands?.length,exit:q.exit,frozen:Object.isFrozen(q),
          same:JSON.stringify(before)===JSON.stringify(m.trace().sample)}
      })
    })
    save('probes-'+panel,probes)
    assert(probes.every(q=>q.same&&q.frozen&&(panel?q.reason==='blocked':q.hands===2&&q.exit)))
  }
  for(const [age,stick,ok,stale] of [[34,0,true],[35,0,false],[35,.1,false],[35,.101,true],[34,0,false,true]]){
    const name='age'+age+'-'+stick+(stale?'-old':'')
    await reset({panel:true})
    await sample(name,0)
    await down('Space');await sample(name,3);if(!stick)await up('Space')
    await signal({age,stick,generation:stale?old.generation:undefined})
    const r=await sample(name,4);if(stick)await up('Space')
    save(name,r);assert.equal(r.events.length,+ok)
  }
  let hit
  for(const tap of [true,false]){
    const name=tap?'long':'without'
    if(!tap){
      // Reload preserves the prior landing's injury. Use an independent
      // ephemeral context, leaving the first profile untouched.
      const url=page.url()
      await page.evaluate(()=>walk.mantleTest.clear())
      page=await page.context().browser().newPage({viewport:{width:640,height:400},deviceScaleFactor:1,timezoneId:'America/Toronto'})
      page.on('pageerror',e=>{throw e})
      page.setDefaultTimeout(180000)
      await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
      await page.addInitScript({content:'window.wallClock=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(config)+')'})
      await page.goto(url)
      await page.waitForFunction(()=>window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await page.evaluate(settle,config)
    }
    await reset({});await signal({departure:12,vy:-14})
    await sample(name,0)
    if(tap)await down('Space')
    const first=await sample(name,1)
    await sample(name,3,false);if(tap)await up('Space')
    const r=await sample(name,6);save(name,{first,r})
    assert.equal(first.hp,100);near(first.y,.782785);near(first.vy,-14.131667)
    assert(!r.events.length&&r.hp===40&&r.land.length===1)
    const [e]=r.land
    near(e.drop,12.5);near(e.closing,14.553);assert.equal(e.outcome,'down')
    if(hit)assert.deepEqual(e,hit)
    hit=e
    if(!tap)await page.evaluate(()=>walk.mantleTest.clear())
  }
}

async function park(page,down,up){
  for(const jump of [true,false]){
    if(!jump)await page.evaluate(settle,config)
    await page.evaluate(()=>{
      window.receipts=[]
      window.unsubscribe=walk.mantleTest.onMantle(e=>receipts.push(e))
    })
    await down('w','Shift')
    const rows=[]
    for(const t of [0,30,54,55,58,62,...Array.from({length:13},(_,i)=>66+i),80,85,90,92,100,117,124,156,165]){
      if(t===54&&jump)await down('Space')
      if(t===165)await up('w','Shift','Space')
      const row=await page.evaluate(([n,t])=>{
        const {p,activityTest:a,mantleTest:m}=walk
        for(let i=n;i<t;i++)a.advance(1/120)
        return {t,x:p.x,y:p.y,z:p.z,yaw:p.heading,ground:p.grounded,roof:p.support?.top,
          gap:p.mantle?.grip,palms:m.palms(),...m.city.status(),event:m.readMantle()?.kind}
      },[rows.at(-1)?.t??0,t])
      rows.push(row)
      if([0,55,73,92,117,165].includes(t)&&!process.argv.includes('--metrics')){
        for(const view of t===73?['follow','close','wide']:['follow','wide']){
          const jpg=await page.evaluate(view=>{
            const {chase:{camera:c},p}=walk,old=c.clone()
            try{
              if(view==='wide'){c.position.set(1072,3.2872925,302);c.lookAt(1065,.8872925,299)}
              if(view==='close'){c.position.set(p.x+2.4,p.y+1.7,p.z-.5);c.lookAt(p.x,p.y+1,p.z-.25)}
              return walk.mantleTest.record(false)
            }finally{c.copy(old);c.updateMatrixWorld()}
          },view)
          writeFileSync(resolve(out,'park-'+jump+'-'+t+'-'+view+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
        }
      }
    }
    const events=await page.evaluate(()=>{unsubscribe();return receipts})
    save('park'+jump,{rows,events})
    if(!jump)assert(rows.every(r=>r.ground&&r.y<0&&!r.roof))
    assert.deepEqual(events.map(e=>e.kind),jump?['reserved','planted','handsFree','supported','finished']:[])
    if(jump){
      const lock=rows.filter(r=>r.event==='planted'&&r.t<=78)
      assert(lock.length>=12)
      assert(Math.max(...lock.flatMap(r=>r.palms.gaps))<.01)
      assert(Math.max(...lock.map(r=>r.palms.penetration))<=.001)
      near(rows.at(-1).y,1.502)
      near(events[1].contacts[0][1],1.495)
      near(rows.find(r=>r.t===74).yaw,.63166)
      assert.equal(events.at(-1).step-events[0].step,62)
    }
  }
}

async function field(page,down,up){
  const reset=o=>page.evaluate(o=>walk.mantleTest.reset(o),o)
  for(const lip of [false,true])save(lip?'lipCost':'bareCost',await page.evaluate(lip=>walk.mantleTest.cost(lip,wallClock),lip))
  if(process.argv.includes('--cost'))return
  const trials=[]
  for(const source of ['wall','planter','loading dock','retaining wall','bus shelter roof','low flat roof'])
    for(const panel of [false,true])trials.push({source,panel})
  const references=['generated','authored']
  trials.push({references},{references:[...references].reverse()},{remove:true})
  for(const [i,o] of trials.entries()){
    await reset(o)
    if(o.remove)await page.evaluate(()=>walk.mantleTest.signal({remove:true}))
    await down('Space')
    await page.evaluate(()=>walk.bodyLab.advance(3/120,120))
    await up('Space')
    const row=await page.evaluate(()=>{
      walk.bodyLab.advance(87/120,120)
      const {probe,events}=walk.mantleTest.trace()
      return {probe,events:events.map(e=>e.kind),y:walk.p.y}
    })
    save('mapping'+i,{o,row})
    assert.deepEqual(row.events,o.panel||o.remove?[]:['reserved','planted','handsFree','supported','finished'])
  }
  for(const hz of [30,60,120]){
    await reset({})
    await down('Space','Space')
    const rows=await page.evaluate(hz=>{
      const {bodyLab:l,mantleTest:m}=walk,rows=[]
      for(let i=0;i<hz;i++){
        l.advance(1/hz,hz)
        if(l.tick===12)rows.push(m.palms())
      }
      return {rows,events:m.trace().events}
    },hz)
    await up('Space')
    save('rate'+hz,rows)
    assert.deepEqual(rows.events.map(e=>e.step),[1,12,32,63,63])
    assert.deepEqual(rows,results.rate30)
  }
  await reset({})
  await down('Space')
  await page.evaluate(()=>walk.bodyLab.advance(3/120,120))
  await up('Space')
  for(const t of [12,24,38,63]){
    await page.evaluate(t=>walk.bodyLab.advance((t-walk.bodyLab.tick)/120,120),t)
    for(const wide of [false,true]){
      const pair=await page.evaluate(wide=>{
        const {renderer:r,mantleTest:m,terrain,scene}=walk,g=terrain.ground.surfaces,gl=r.getContext()
        const old=[courtDetail.full,g.full],lab=scene.getObjectByName('Temporary body laboratory')
        if(!lab?.visible)throw Error('Gauge hidden')
        function draw(full){
          courtDetail.full=g.full=full
          const jpg=m.record(wide)
          const data=new Uint8Array(640*400*4)
          gl.readPixels(0,0,640,400,gl.RGBA,gl.UNSIGNED_BYTE,data)
          if(gl.isContextLost()||gl.getError()||!data.some((v,i)=>i%4!==3&&v))throw Error('Invalid capture')
          return {data,jpg,stats:[r.info.render.calls,r.info.render.triangles,r.info.memory.textures]}
        }
        try{
          draw(false);draw(true)
          const a=draw(false),b=draw(true)
          m.toggle(false)
          const c=draw(false)
          let max=0,control=0
          a.data.forEach((v,i)=>{if(i%4!==3){
            max=Math.max(max,Math.abs(v-b.data[i]));control=Math.max(control,Math.abs(v-c.data[i]))
          }})
          return {max,control,on:a.stats,full:b.stats,off:c.stats,jpg:a.jpg}
        }finally{m.toggle(true);[courtDetail.full,g.full]=old}
      },wide)
      const {jpg,...stats}=pair,name='detail-'+t+'-'+wide
      save(name,stats)
      writeFileSync(resolve(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
      assert.deepEqual(stats.on,stats.off)
      assert(stats.max<=1&&stats.control===0)
    }
  }
}

async function recovery(page,down,up){
  await page.evaluate(()=>walk.mantleTest.reset({H:.9,g:.55}))
  await down('Space')
  await page.evaluate(()=>walk.bodyLab.advance(3/120,120))
  await up('Space')
  for(const t of [12,24,38,63]){
    const result=await page.evaluate(t=>{
      const {bodyLab:l,mantleTest:m}=walk
      l.advance((t-l.tick)/120,120)
      return {jpg:m.record('shoe'),events:m.trace().events,palms:m.palms()}
    },t)
    writeFileSync(resolve(out,'low-'+t+'.jpg'),Buffer.from(result.jpg.split(',')[1],'base64'))
    save('low'+t,{events:result.events,palms:result.palms})
  }
  assert.equal(results.low63.events.at(-1)?.kind,'finished')
  // Stop during a planted pull. Exercise actual host cleanup separately
  // from the isolated fixture retirement in check 4.
  await page.evaluate(()=>walk.mantleTest.reset({}))
  await down('Space')
  await page.evaluate(()=>walk.bodyLab.advance(.2,120))
  await up('Space')
  const restarted=await page.evaluate(async()=>{
    const old=walk.mantleTest,token=old.readMantle()
    walk.things.stop();walk.things.stop()
    await walk.things.restart()
    await __take.drain()
    return {last:token.kind,newInstance:old!==walk.mantleTest,bound:walk.mantleTest.city.status().bound,
      stale:walk.mantleTest.resumeFromGrip(token)}
  })
  save('host',restarted)
  assert.deepEqual(restarted,{last:'planted',newInstance:true,bound:true,stale:false})
  const pose=[-303.5,-198,0,.18]
  for(const [name,bound,rim] of [['legacy',false,true],['managed',true,true],['absent',true,false]]){
    await page.evaluate(settle,{...config,pose})
    await page.evaluate(([bound,rim])=>{
      walk.mantleTest.city.enable(bound)
      walk.mantleTest.inferredRim(rim)
    },[bound,rim])
    const trace=[]
    for(let t=0;t<204;t++){
      if(t===0||t===178)await down('w')
      if(t===17||t===20)await down('Space')
      if(t===17||t===22)await up('Space')
      if(t===45||t===190)await up('w')
      if(t===105)await down('s')
      if(t===147)await up('s')
      trace.push(await page.evaluate(()=>{
        const {activityTest:a,p,mantleTest:m}=walk
        a.advance(1/60)
        return [p.x,p.y,p.z,p.mantle?.ty,p.support?.top,m.readMantle()?.kind,p.mantle?.grip,m.city.status().probe]
      }))
    }
    writeFileSync(resolve(out,name+'.json'),JSON.stringify(trace))
    save(name,{first:trace.find(r=>r[3]),finish:trace.find(r=>r[4]),last:trace.at(-1)})
    await page.evaluate(()=>{walk.mantleTest.inferredRim(false);walk.mantleTest.city.enable(true)})
    assert.equal(!!results[name].finish,rim)
  }
}
