// Use a fresh output directory. For milestone 2 run coverage (SCAN=1 includes
// both lease orders), flight, return, travel. FIRST and LAST split long sweeps.
// REDUCED_FIRST=1 changes the redraw order for the actual trip.
import {coverage} from './coverage.mjs'
import {flight,travel} from './flight.mjs'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=process.argv[2]
const parent=realpathSync(join(out,'..'))+sep
assert(!parent.startsWith(realpathSync('.')+sep),'Choose an output directory outside source')
mkdirSync(out)
const pose=[78.829,-300,-Math.PI/2,.48],at=[78.829,34.42316,-285],angles=[0,Math.atan(2)]
const cases=[['july',pose,at,angles,'2026-07-10T12:00:00-04:00','Clear'],['may',pose,at,angles,'2026-05-10T12:00:00-04:00','Clear'],['winter',pose,at,angles,'2026-01-16T12:00:00-05:00','Clear']]
for(const variant of ['off','reverse','return','flight','coverage','audit','backwards','travel','isolate'])cases.push([variant,...cases[0].slice(1)])
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--js-flags=--expose-gc --max-old-space-size=1792','--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist']})
  for(const [name,pose,at,angles,when,sky] of cases){
   const compact=process.argv.includes('compact')
   if(compact?name!=='july':process.argv[3]&&!process.argv.slice(3).includes(name))continue
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published','weeds-and-volunteer-plants/ready')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'weeds-and-volunteer-plants':{},'seasonal-phenology':{march:0,september:0,liquidMm:20},'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[5,0]}}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
   if(!['may','winter'].includes(name))c.cameras.push({id:'high',type:'fixed',at:[78.829,154.42316,-225],angles})
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:name==='travel'?'no-preference':'reduce'})
   page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1400))})
   const errors=[]
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
    await page.addInitScript(prime,c)
    await page.addInitScript(()=>{
     const report=()=>console.info('plants: loader',document.body?.className,document.querySelector('#status')?.textContent,!!window.walk,!!window.volunteers)
     window.loaderTimer=setInterval(report,15000)
    })
    page.on('console',m=>{if(m.text().startsWith('plants:'))console.log(m.text())})
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:138000})
    await page.evaluate(()=>{clearInterval(window.loaderTimer);window.gc?.()})
    console.log(name,'ready')
    const {x,y,z,level,minute,sky:actual}=await page.evaluate(settle,c)
    await page.evaluate(()=>window.gc?.())
    console.log(name,'settled')
    assert.equal(level,'ground')
    assert.equal(actual,sky)
    assert.equal(minute,720)
    // Exercise view preparation without serializing unrelated capture observers.
    const state=await page.evaluate(async views=>{
     await capture.region()
     await __take.drain()
     __take.animations(0)
     for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
     await __take.drain()
     return {eye:walk.chase.camera.position.toArray()}
    },c.cameras)
    const info=await page.evaluate(()=>{
     const {grass,terrain,p,gfx,environmentQA}=walk
     const s=environmentQA.at({x:p.x,y:p.y+1,z:p.z})
     const q=walk.phenologyQA.service
     return {epoch:q.current().instant,V:q.ground('turf').V,blooms:['dandelion','plantain','crabgrass','thistle','wayside-chicory'].map(k=>q.plant(k).flower),hits:[78.829,79.829,80.08,80.23,80.5,80.829,81.5].map(x=>{
       const h=terrain.ground.surfaces.groundAt(x,-300)
       return [x,h?.part,h?.code,h?.y]
      }),strip:[-302,-301,-300,-299,-298].map(z=>{
       const h=terrain.ground.surfaces.groundAt(80.23,z)
       return [z,h?.part,h?.code,h?.y]
      }),wind:s.wind,snow:gfx.air.snowpack.value,clumps:grass.mesh.count,code:terrain.ground.surface(p.x,p.z),wet:walk.phys.wet(p.x,p.z)}
    })
    assert.equal(info.wet,false)
    assert.deepEqual(info.wind,[5,0])
    console.log(name,JSON.stringify({x,y,z,level,minute,actual,...info,eye:state.eye}))
    const species=name==='may'?['dandelion','plantain']:name==='winter'?
     ['dandelion','plantain','crabgrass','thistle','chicory']:['chicory','thistle','crabgrass']
    const trio=species.map((s,i)=>({id:'ABCDE'[i],species:s,x:[80.23,80.23,81.5,80.23,80.23][i],
     z:[-301,-302,-300,-299,-298][i],habitat:'curb',snowDepthM:0}))
    const start=await page.evaluate(rows=>{
     volunteers.sites(rows)
     return volunteers.stats()
    },trio)
    const save=(file,value)=>writeFileSync(join(out,name+'-'+file+'.json'),JSON.stringify(value))
    save('ledger',start)
    console.log(name,'loaded',start.live,start.error,start.calls,start.triangles,start.bytes,start.openings,
     JSON.stringify(start.poses.filter(p=>p.id.length===1)))
    assert.ok(start.live&&!start.error)
    const initial=start.poses.filter(p=>p.id.length===1)
    assert.equal(initial.length,species.length)
    const shoot=async(view,label)=>{
     const {png,...counts}=await page.evaluate(draw,{view,tick:0})
     const path=join(out,name+'-'+label+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'))
     else await page.screenshot({path})
     return counts
    }
    const mode=value=>page.evaluate(v=>volunteers.mode(v),value)
    if(name==='coverage'){
     // Independent checks must still run if an earlier assertion fails.
     try{await coverage(page,shoot,c.cameras,trio,save)}
     catch(e){console.error('coverage failed',e);process.exitCode=1;await page.evaluate(()=>volunteers.reset())}
     const seed=await page.evaluate(()=>volunteers.stats())
     console.log('submitted roots',seed.rooted,seed.visible)
    }
    if(name==='coverage'&&process.env.SCAN){
     await page.evaluate(()=>volunteers.reset())
     let first
     try{for(const reverse of [false,true]){
      const report=await page.evaluate(reverse=>volunteers.scan(reverse),reverse)
      save(reverse?'reverse':'forward',report)
      console.log('survey',reverse,JSON.stringify({...report,roots:report.roots.length}))
      if(first)assert.deepEqual(report,first)
      first=report
      assert.equal(report.handles,0)
      assert.equal(report.roots.length,new Set(report.roots).size)
      assert.equal(report.totals.pending??0,0)
     }}catch(e){console.error('scan failed',e);process.exitCode=1}
    }
    if(name==='coverage'&&process.env.SWEEP){
     await page.evaluate(rows=>{volunteers.reset();volunteers.sites(rows)},trio)
     const reverse=process.env.SWEEP==='reverse'
     const isolated=await page.evaluate(reverse=>volunteers.sweep(reverse),reverse)
     save('isolated',isolated)
     console.log('isolated',isolated[0],isolated[20])
     assert(isolated[0][4]>0&&isolated.every(r=>r[5]<=1&&r[7]===0))
     const frames=[]
     for(let i=0;i<=80;i+=21){
      frames.push(...await page.evaluate(flight,{reverse,first:i,last:Math.min(80,i+20)}))
      save('frames',frames)
      console.log('frames',frames.length,Math.max(...frames.map(f=>f.delta)))
     }
     assert(frames.length===81&&frames.every(f=>f.delta<=1))
    }
    if(name==='audit'||name==='backwards'){
     await page.evaluate(()=>volunteers.reset())
     const report=await page.evaluate(reverse=>volunteers.scan(reverse),name==='backwards')
     save('report',report)
     console.log(name,JSON.stringify({...report,roots:report.roots.length}))
     assert.equal(report.handles,0)
     assert.equal(report.roots.length,new Set(report.roots).size)
     assert.equal(report.totals.pending??0,0)
    }
    if(name==='travel'){
     const result=await page.evaluate(travel,process.env.REDUCED_FIRST==='1')
     save('trip',result)
     console.log(JSON.stringify(result))
     assert(result.some(r=>r.mix>0&&r.mix<1)&&result.some(r=>r.mix===1))
     assert(result.every(r=>r.delta<=1))
    }
    if(compact){
     await shoot({id:'wide',at:[79.42,5.07,-300.4],angles:[-.93,.25]},'detail')
     const fissure=start.poses.find(p=>p.id.length>1&&p.z>-20)
     if(fissure)await shoot({id:'wide',at:[fissure.x-.47,fissure.y+.44,fissure.z+.49],angles:[-.765,.51]},'opening')
     // A second way to exercise the transitions on a machine with a short
     // capture deadline. Re-pin the installed clock and keep the same actors.
     const rebase=async (date,rows)=>{
      const result=await page.evaluate(async({instant,rows})=>{
       await capture.prepare({'game-clock':{instant}},17)
       walk.update(0,true)
       await __take.drain()
       volunteers.sites(rows)
       volunteers.sample(instant)
       await volunteers.ready()
       return volunteers.stats()
      },{instant:Date.parse(date),rows})
      save(date.slice(0,10),result)
      return result
     }
     const spring=trio.slice(0,2).map((p,i)=>({...p,species:['dandelion','plantain'][i]}))
     const may=await rebase(cases[1][4],spring)
     console.log('spring',may.poses.slice(0,2).map(p=>[p.group,p.head,p.height]))
     await shoot(c.cameras[0],'spring-close')
     await shoot({id:'wide',at:[79.91,4.84,-300.64],angles:[-.726,.4]},'spring-detail')
     await shoot(c.cameras[1],'spring-wide')
     const globe=await page.evaluate(()=>volunteers.sample(Date.parse('2026-05-24T12:00:00-04:00')))
     console.log('May 24',globe[0].head)
     await shoot(c.cameras[0],'globe')
     await page.evaluate(()=>volunteers.sample())
     await shoot(c.cameras[0],'restored')
     const dormant=await rebase(cases[2][4],[...spring,...[
      ['crabgrass',81.5,-300],['thistle',80.23,-299],['chicory',80.23,-298]
     ].map(([species,x,z],i)=>({id:'CDE'[i],species,x,z,snowDepthM:0}))])
     console.log('winter',dormant.triangles,dormant.poses.slice(0,5).map(p=>p.cover))
     await shoot(c.cameras[0],'winter-close')
     await shoot(c.cameras[1],'winter-wide')
     await rebase(when,trio)
     await page.evaluate(()=>volunteers.sample())
    }
    if(['july','may','winter'].includes(name)){
     for(const view of c.cameras){
      await mode('off')
      const off=await page.evaluate(draw,{view,tick:0,control:true})
      await mode('auto')
      const auto=await shoot(view,view.id)
      console.log(name,view.id,off.calls,off.triangles,auto.calls,auto.triangles)
      assert.ok(auto.calls-off.calls<=16&&auto.triangles-off.triangles<=760560)
     }
    }
    if(name==='flight'||name==='return'){
     const first=Number(process.env.FIRST??0),last=Number(process.env.LAST??80)
     const reverse=name==='return',frames=[]
     for(let i=first;i<=last;i+=21){
      frames.push(...await page.evaluate(flight,{reverse,first:i,last:Math.min(last,i+20)}))
      save('frames',frames)
     }
     const sweep=await page.evaluate(r=>volunteers.sweep(r),reverse)
     save('isolated',sweep)
     console.log('isolated',sweep[0],sweep[20],sweep[40])
     assert(sweep[0][4]>0&&sweep.every(r=>r[5]<=1&&r[7]===0))
     console.log('flight',name,Math.max(...frames.map(f=>f.delta)))
     assert.equal(frames.length,last-first+1)
     assert.ok(frames.every(f=>f.delta<=1))
    }
    if(name==='winter'){
     assert.equal(start.triangles,0)
     assert.ok(initial.every(p=>p.cover===0))
    }
    if(name==='may'){
     assert.deepEqual(initial.map(p=>p.head),['flower','closed'])
     const may24=await page.evaluate(()=>volunteers.sample(Date.parse('2026-05-24T12:00:00-04:00')))
     assert.equal(may24.find(p=>p.id==='A').head,'seed')
     await shoot(c.cameras[0],'seed')
     assert.deepEqual(await page.evaluate(()=>volunteers.sample()),start.poses)
     await shoot(c.cameras[0],'restored')
    }
    if(name==='july'){
     assert.deepEqual(initial.map(p=>p.head),['flower','flower','fan'])
     assert.ok(Math.abs(initial[0].tip[0]-.03)<1e-6)
     assert.deepEqual(initial.map(p=>Math.round(p.y*1000)),[4559,4624,4590])
     assert.deepEqual(info.hits.slice(0,4).filter((_,i)=>i!==2).map(h=>h[2]),[5,3,1])
     assert.equal(start.ring.length,132)
     const checks=await page.evaluate(rows=>{
      const dry=volunteers.sample(undefined,{id:'A',liquidMm:5})
      const snow=volunteers.sample(undefined,{id:'A',snowDepthM:.6})
      const restored=volunteers.sites(rows)
      const r=volunteers.stats().poses
      const crack={...rows[0],habitat:'crack',species:'dandelion',length:.4,width:.012,detached:true}
      const fit=[{width:.009},{width:.010},{},{sealed:true},{wall:true},{deck:true}].map(p=>volunteers.sites([{...crack,...p}])[0].reason)
      const road=[78.829,79.829].map(x=>volunteers.sites([{...rows[0],x,z:-300}])[0].reason)
      volunteers.sites(rows)
      return {dry,snow,r,fit,road,restored}
     },trio)
     save('checks',checks)
     assert.equal(checks.dry.find(p=>p.id==='A').height,.5625)
     assert.equal(checks.snow.find(p=>p.id==='A').visible,false)
     assert.deepEqual(checks.snow.find(p=>p.id==='B'),initial[1])
     assert.deepEqual(checks.r,start.poses)
     assert.deepEqual(checks.fit,['sealed or too small','occupied','occupied','sealed or too small','obstructed','obstructed'])
     assert.ok(checks.road.every(reason=>reason==='substrate'||reason==='grade'))
     const groups=[]
     for(const s of ['dandelion','plantain','crabgrass','thistle','chicory'])for(const form of [0,.25,.75]){
      groups.push(await page.evaluate(({row,form})=>{
       volunteers.sites([row])
       return volunteers.draws({A:{form}}).poses.find(p=>p.id==='A').group
      },{row:{...trio[0],species:s},form}))
      await page.evaluate(draw,{view:c.cameras[0],tick:0,control:true})
     }
     assert.equal(new Set(groups).size,15)
     await page.evaluate(rows=>{volunteers.draws({});volunteers.sites(rows)},trio)
     if(!compact)await shoot({id:'detail',at:[79.42,5.07,-300.4],angles:[-.93,.25]},'detail')
    }
    if(['off','july'].includes(name)){
     await mode(name==='off'?'off':'auto')
     const walkTrace=()=>page.evaluate(()=>{
      const log=[],marks=[],listen=e=>marks.push([e.type,e.side])
      walk.avatar.body?.listeners.add(listen)
      walk.controls.keys.add('KeyW')
      for(let i=1;i<=90;i++){
       if(i===61)walk.controls.keys.delete('KeyW')
       __take.advance(i)
       const {x,y,z,grounded}=walk.p
       const hit=walk.terrain.ground.surfaces.groundAt(x,z)
       log.push([i,x,y,z,grounded,hit?.part,Array.from(walk.controls.keys),marks.slice(),
        volunteers.stats().poses.filter(p=>p.id.length===1).map(p=>[p.x,p.y,p.z])])
      }
      walk.avatar.body?.listeners.delete(listen)
      return log
     })
     const trace=await walkTrace()
     save('trace',trace)
     if(compact){
      await mode('off')
      await page.evaluate(async pose=>{walk.controls.clear();await walk.go(...pose);walk.update(0,true);await __take.drain()},pose)
      const off=await walkTrace()
      save('off',off)
      console.log('paired trace',JSON.stringify(off)===JSON.stringify(trace))
      await mode('auto')
     }
     console.log('movement',trace.filter((_,i)=>i%30===29).map(r=>r.slice(0,6)))
     assert.ok(trace.every(r=>JSON.stringify(r[8])===JSON.stringify(trace[0][8])))
    }
    if(name==='july'){
     const faults=await page.evaluate(async()=>{
      const qa=volunteers,initial=qa.stats()
      await qa.fault('stall')
      await qa.fault('tick',9.5)
      await qa.fault('tick',11.5)
      await qa.fault('cancel',12.5)
      await qa.restart()
      await qa.fault('late')
      const replacement=qa.stats()
      await qa.fault('stop');await qa.fault('stop')
      const stopped=qa.stats()
      await qa.fault('stall')
      await qa.fault('tick',20.5);await qa.fault('tick',22.5);await qa.fault('tick',30.5)
      const failed=qa.stats(),ground=walk.terrain.ground.surfaces.groundAt(78.829,-300)
      await qa.restart()
      const restored=qa.stats()
      return {initial,replacement,stopped,failed,ground,restored}
     })
     save('faults',faults)
     const {initial,replacement,stopped,failed,ground,restored}=faults
     assert.equal(replacement.ready,initial.ready+1)
     assert.equal(stopped.bytes,0)
     assert.equal(failed.live,false)
     assert.match(failed.error,/volunteers.glb/)
     assert.equal(ground.code,5)
     assert.equal(restored.ready,replacement.ready+1)
     assert.deepEqual(restored.poses.map(p=>p.id),initial.poses.map(p=>p.id))
     assert.equal(restored.materials.arrays,initial.materials.arrays)
     console.log('faults',replacement.ready,stopped.bytes,failed.error,restored.ready)
    }
    if(name==='july'||name==='reverse'||name==='isolate'){
     if(name==='july')await page.evaluate(async pose=>{
      walk.controls.clear();await walk.go(...pose);walk.update(0,true);await __take.drain()
     },pose)
     const sweep=await page.evaluate(reverse=>volunteers.sweep(reverse),name==='reverse')
     save('sweep',sweep)
     console.log('sweep',sweep[0],sweep[20],sweep[40],Math.max(...sweep.map(r=>r[5])),Math.max(...sweep.map(r=>r[7])))
     if(!compact)assert.ok(sweep[0][4]>0&&sweep.length===81&&sweep.every(r=>r[5]<=1&&r[7]===0))
    }
    if(compact){
     const reduced=await page.evaluate(()=>volunteers.sweep(true))
     save('reduced-first',reduced)
     console.log('reduced-first',reduced[0],reduced[20],Math.max(...reduced.map(r=>r[5])))
     for(const reverse of [false,true]){
      const frames=await page.evaluate(flight,reverse)
      save(reverse?'return':'flight',frames)
      console.log('lens colour',reverse,Math.max(...frames.map(f=>f.delta)))
     }
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
   }catch(error){console.error(name,error);process.exitCode=1}finally{await page.close()}
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
