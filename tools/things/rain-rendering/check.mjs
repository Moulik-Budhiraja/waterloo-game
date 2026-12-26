import {contacts} from './contacts.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'

const out=resolve(process.argv[3])
assert(['1','2'].includes(process.argv[2])&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const instant=1791306000000
const poses={E:[165.0124,-371.311,1.4,.16],B:[67.185,-295.369,1.743,.15]}
if(process.argv[2]==='2')poses.L=[1071.4383567266475,399.7322976740415,.6012-Math.PI,.24]
const probes={E:[[165.0124,6.371245,-371.311],[160.98249,6.395088,-378.7517],[168.8102278391396,6.381738,-369.2313185949112]],
  B:[[65,4.9,-297],[62.7,4.89885,-294.59]]}
function setup(place){
  const c=select('design/specs/capture-harness.md','quad')
  const cameras=[{id:'close',type:'player'}]
  const fixed=(id,at,angles)=>cameras.push({id,type:'fixed',at,angles})
  if(place==='E'){
    fixed('wide',[169.0124,13.002,-366.311],[.59,.47])
    fixed('tree',[164.31,8,-369.23],[-1.5708,.28])
    fixed('high',[165.0124,126.002,-356.311],[0,1.44])
  }else if(place==='L')fixed('wide',[1071,22,373],[-2.915,.615])
  else fixed('wide',[73,11,-293],[1.42,.53])
  c.wait.push('environment-state/published','rain-rendering/bound')
  const global={sky:'Rain',precipitation:'rain',rateMmH:12,wind:[5,0]}
  return Object.assign(c,{ticks:2,seed:17,inputs:[],stills:[0],level:'ground',pose:poses[place],when:'2026-10-06T13:00:00-04:00',sky:'Rain',
    fixtures:{'game-clock':{instant},'environment-state':{global}},cameras})
}
async function check(page,place,c,task){
  console.log('settling',place)
  const start=await page.evaluate(settle,c)
  console.log(start)
  await page.evaluate(async()=>{await walk.surfaceWeatherQA.ready();await __take.drain();walk.rainQA.reset();walk.rainQA.freezeActors()})
  try{await page.evaluate(boundary,{tick:0,views:c.cameras})}
  catch(e){
    if(!String(e).includes('Invalid capture observation'))throw e
    console.warn('Combined observation invalid. Reading rain directly.')
  }
  const state=()=>page.evaluate(()=>walk.rainQA.trace())
  const rows=[]
  async function show(label,views=c.cameras){
    for(const view of views){
      const before=await state()
      const {calls,triangles,png}=await page.evaluate(draw,{view,tick:0})
      const after=await state()
      const batches=(after.resources?.calls??0)-(before.resources?.calls??0)
      const faces=(after.resources?.triangles??0)-(before.resources?.triangles??0)
      console.log(label,view.id,calls,triangles,batches,faces)
      rows.push({label,view:view.id,calls,triangles,batches,faces,after})
      const path=join(out,place+'-'+label+'-'+view.id+'.jpg')
      if(png){
        const jpeg=await page.evaluate(async data=>{
          const img=new Image()
          img.src='data:image/png;base64,'+data
          await img.decode()
          const canvas=document.createElement('canvas')
          canvas.width=img.width;canvas.height=img.height
          canvas.getContext('2d').drawImage(img,0,0)
          return canvas.toDataURL('image/jpeg',.97).split(',')[1]
        },png)
        writeFileSync(path,Buffer.from(jpeg,'base64'))
      }else await page.screenshot({path,quality:97})
      assert(batches<=3&&faces<=49488)
    }
  }
  const first=await state()
  if(process.argv[2]==='2'&&place==='E'){
    const audit=await page.evaluate(()=>{
      const q=walk.rainQA
      return {forward:q.audit(),reverse:q.audit(true),fills:[0,2049,1024].map(l=>q.fill(2049,l))}
    })
    writeFileSync(join(out,'audit.json'),JSON.stringify(audit))
    assert.deepEqual(audit.forward,audit.reverse.reverse())
    assert(audit.forward.every(p=>p.exposure==='open'&&p.D===1))
    assert.deepEqual(audit.fills.map(f=>f.triangles),[12288,4096,8192])
    console.log('city samples',audit.forward.length*2)
  }
  const original=await page.evaluate(()=>[walk.chase.yaw,walk.chase.pitch,__take.seed])
  if(place==='E'){
    const measured=await page.evaluate(([x,y,z])=>{
      const q=walk.rainQA
      const before=q.trace()
      let rejected=false
      try{q.setWeather({rateMmH:1000.001})}catch(e){rejected=e instanceof RangeError}
      const film=q.film({x,y,z})
      return {throughfall:film?.throughfall,unchanged:before.revision===q.trace().revision,rejected}
    },probes.E[2])
    console.log('tree',measured)
    rows.push(measured)
    assert(measured.rejected&&measured.unchanged&&Math.abs(measured.throughfall-.373392)<.00001)
  }
  console.log(first)
  assert.equal(first.weight,18600)
  await show('start')
  assert.deepEqual(await page.evaluate(()=>[walk.chase.yaw,walk.chase.pitch,__take.seed]),original)
  if(process.argv[2]==='2'&&['contacts','audit'].includes(task)){
    await contacts(page,place,c,out,show,task)
    return
  }
  if(place==='L'&&task?.includes('contacts')){
    await contacts(page,place,c,out,show,'contacts')
    await page.evaluate(()=>walk.rainQA.reset())
  }
  const results=place==='L'?[]:await page.evaluate(points=>points.map(([x,y,z])=>{
    const qa=walk.rainQA
    const roof=walk.atmosphere.roof,t=roof.target,a=new Uint8Array(4)
    const {x:cx,y:cz}=roof.centre.value
    walk.renderer.readRenderTargetPixels(t,Math.floor((.5+(x-cx)/96)*t.width),Math.floor((.5-(z-cz)/96)*t.height),1,1,a)
    const atlas=(a[0]+a[1]/255)*.75-36
    return {point:[x,y,z],atlas,sample:qa.sample({x,y,z}),column:qa.column(x,z),slot:qa.forceSlot(x,y,z).primary.slot}
  }),probes[place])
  console.log(JSON.stringify(results))
  const drift=await page.evaluate(()=>{
    const qa=walk.rainQA
    qa.reset()
    qa.forceSlot(163,8.602,-372)
    const moved=qa.step(.1)
    qa.reset()
    return moved.primary.slot
  })
  console.log(drift)
  writeFileSync(join(out,place+'.json'),JSON.stringify({start,rows,results,drift}))
  if(place!=='L'){
    assert(results[0].atlas<results[0].point[1]&&results[1].atlas>results[1].point[1])
    assert.deepEqual(results.map(r=>r.slot.dead),place==='E'?[false,true,true]:[false,true])
    assert(Math.abs(results[1].column.hit.t-.5)<1e-6)
    if(place==='E')assert(Math.abs(drift.tip[0]-163.117)<.00001&&Math.abs(drift.tip[1]-7.302)<.00001)
  }
  const save=()=>writeFileSync(join(out,place+'.json'),JSON.stringify({start,rows,results,drift}))
  if(task==='quick')return
  if(task==='mobile'){
    await page.evaluate(()=>walk.rainQA.enabled(false))
    assert.equal(await page.evaluate(()=>walk.atmosphere.drops.geometry.instanceCount),8300)
    await page.evaluate(()=>walk.rainQA.enabled(true))
    assert.equal((await state()).weight,18600)
  }
  const step=dt=>page.evaluate(dt=>walk.rainQA.step(dt),dt)
  if(!task||task.includes('cost')){
    for(const view of c.cameras){
      // A repeated exposure omits a full-screen triangle. Give both
      // measurements a fresh history, with the same settled geometry.
      const measure=async()=>{
        await page.evaluate(async id=>{
          await __take.drain()
          walk.lens.exposure?.forget(id)
          const mirror=walk.scene.getObjectByName('Silver Lake')?.userData.reflections
          if(mirror)mirror.last=-Infinity
        },view.id)
        return page.evaluate(draw,{view,tick:0,control:true})
      }
      // Settle lazy reflection and detail work before both samples.
      await measure()
      const on=await measure()
      await page.evaluate(()=>walk.rainQA.enabled(false))
      const {calls,triangles}=await measure()
      console.log('paired',view.id,on.calls,on.triangles,calls,triangles)
      rows.push({baseline:view.id,calls,triangles,on})
      save()
      await page.evaluate(()=>walk.rainQA.enabled(true))
    }
  }
  if(!task||task.includes('parity')){
    await page.evaluate(async()=>{await __take.drain();await walk.surfaceWeatherQA.ready()})
    const actors=()=>page.evaluate(()=>{
      const {crowd,traffic}=walk
      const person=({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]
      return {selected:crowd.selected.map(person),riders:crowd.riders.map(person),seed:__take.seed,
        drivers:traffic.cars.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
    })
    const held=await actors()
    writeFileSync(join(out,place+'-actors.json'),JSON.stringify(held))
    const aim=await page.evaluate(()=>[walk.chase.yaw,walk.chase.pitch,__take.seed])
    for(const time of [0,.25]){
      if(time)await step(time)
      for(const mode of ['full','automatic','constrained','phone','flight']){
        const views=mode==='full'?c.cameras:[...c.cameras].reverse()
        for(const view of views){
          await page.evaluate(({mode,id})=>{
            const w=walk,draw=w.render
            w.rainQA.detail(mode)
            w.render=()=>{
              w.render=draw
              draw()
              const gl=w.renderer.getContext(),pixels=new Uint8Array(960*540*4)
              gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
              const frames=window.rainFrames??={}
              if(mode==='full')frames[id]=pixels
              let delta=0
              for(let i=0;i<pixels.length;i++)if(i%4!==3)delta=Math.max(delta,Math.abs(pixels[i]-frames[id][i]))
              window.rainDelta=delta
            }
          },{mode,id:view.id})
          const {calls,triangles}=await page.evaluate(draw,{view,tick:0,control:true})
          const delta=await page.evaluate(()=>window.rainDelta)
          console.log(time,mode,view.id,delta)
          rows.push({time,mode,id:view.id,delta,calls,triangles})
          save()

        }
      }
    }
    assert.deepEqual(await actors(),held)
    assert.deepEqual(await page.evaluate(()=>[walk.chase.yaw,walk.chase.pitch,__take.seed]),aim)
    await page.evaluate(()=>walk.rainQA.reset())
  }
  if(place==='E'&&(!task||task.includes('bench'))){
    await page.evaluate(()=>{
      const inspection=Object.create(walk.site.furniture)
      inspection.set=()=>{}
      const item=inspection.items[0]
      if(item.model!=='Backed'||item.finish!=='yellow')throw Error('Unexpected comparison bench')
      const copy=inspection.take(0)
      copy.position.set(163,6.002,-372)
      copy.rotation.set(0,0,0)
      copy.scale.setScalar(1)
      window.rainBench=copy
      walk.scene.add(copy)
    })
    try{await show('bench',c.cameras.slice(0,2))}
    finally{await page.evaluate(()=>{
      rainBench.removeFromParent()
      for(const m of rainBench.children)m.geometry.dispose()
      delete window.rainBench
    })}
  }
  if(process.argv[2]==='2'&&(!task||place!=='L'&&task.includes('contacts'))){
    await contacts(page,place,c,out,show,'contacts')
    await page.evaluate(()=>{
      const q=walk.rainQA
      q.setWeather({sky:'Rain',precipitation:'rain',rateMmH:12,wind:[5,0]})
      walk.update(0,true);q.reset()
    })
  }
  if(place==='E'&&(!task||task.includes('weather'))){
    const phases=[['drizzle',.25,0,2325],['rain',4,0,9300],['rain',1000,25,18600],['freezingRain',4,0,9300],
      ['snow',4,0,0],['none',0,0,0],['rain',4,-5,9300]]
    for(const [i,[precipitation,rateMmH,east,weight]] of phases.entries()){
      await step(1)
      const row=await page.evaluate(({instant,precipitation,rateMmH,east})=>{
        const sky=precipitation==='snow'?'Snow':precipitation==='none'?'Clear':'Rain'
        walk.environmentQA.release()
        walk.clockQA.pin(instant,sky)
        walk.rainQA.setWeather({sky,precipitation,rateMmH,wind:[east,0]})
        walk.update(0,true)
        walk.rainQA.step(0)
        const drops=walk.atmosphere.drops
        return {...walk.rainQA.trace(),visible:drops.visible,flakes:drops.material.uniforms.snowpack.value}
      },{instant:instant+(i===6?28800000:0),precipitation,rateMmH,east})
      console.log(i+1,row.kind,row.weight,row.F,row.flakes)
      rows.push({weather:row})
      save()
      assert.equal(row.weight,weight)
      assert.equal(row.flakes>0,i===4)
      assert.equal(row.visible,i!==5)
      await show(String(i+1),c.cameras.slice(0,2))
    }
  }
  if(place==='B'&&(!task||task.includes('life'))){
    // The snow owner can finish installation after liquid material staging.
    // Verify that the original hook still prepares the flake shader.
    const handback=await page.evaluate(()=>{
      const q=walk.rainQA
      q.setWeather({sky:'Snow',precipitation:'snow',rateMmH:4,wind:[0,0]})
      walk.update(0,true)
      walk.render()
      const snow=walk.snowQA?.trace()
      const result={flakes:walk.atmosphere.drops.material.uniforms.snowpack.value,
        liquid:q.current().weight,snowInstances:snow?.instances??null,errors:snow?.errors??[]}
      q.setWeather({sky:'Rain',precipitation:'rain',rateMmH:12,wind:[5,0]})
      walk.update(0,true)
      q.reset()
      return result
    })
    console.log('handback',handback)
    rows.push(handback)
    save()
    assert(handback.flakes>0&&handback.liquid===0&&!handback.errors.length)
    if(handback.snowInstances!==null)assert(handback.snowInstances>0)
    const states=await page.evaluate(async()=>{
      const q=walk.rainQA,states=[await q.fault()]
      for(const on of [true,false,false,true,false,true]){
        await q.enabled(on)
        states.push(q.trace())
      }
      const recovery=await q.recover()
      if(recovery.stale||!recovery.trace.ready)throw Error('Late callback')
      return states
    })
    rows.push({states})
    save()
    console.log('recovery',states.map(r=>r.generation))
    for(const key of ['E','B']){
      states.push(await page.evaluate(async pose=>{
        const q=walk.rainQA
        if(!await walk.go(...pose))throw Error('Jump rejected')
        await __take.drain()
        await walk.surfaceWeatherQA.ready()
        q.reset()
        return q.trace()
      },poses[key]))
      save()
    }
    assert.deepEqual(states.map(r=>r.ready),[false,true,false,false,true,false,true,true,true])
    assert.equal(states.at(-1).primary.stops,0)
    console.log('lifecycle',states.map(r=>r.generation))
  }
  save()
  const added=process.argv[2]==='2'?2:0
  for(const r of rows)if(r.baseline)assert(r.on.calls<=r.calls+added&&r.on.triangles<=r.triangles+added*6144,JSON.stringify(r))
  for(const r of rows)if('delta' in r)assert(r.delta<=1,JSON.stringify(r))
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    for(const place of Object.keys(poses)){
      if(process.argv[4]&&place!==process.argv[4])continue
      const c=setup(place)
      const page=await browser.newPage({hasTouch:process.argv[5]==='mobile',viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
      const errors=[]
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,1500))}})
      try{
        await page.route('**/conditions',r=>r.fulfill({json:{clock:instant,report:null}}))
        await page.addInitScript(prime,c)
        await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
        await page.waitForFunction(()=>{
          if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
          return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
        },null,{timeout:120000})
        await check(page,place,c,process.argv[5])
        await page.evaluate(()=>{__take.close();capture.dispose()})
        writeFileSync(join(out,place+'-console.json'),JSON.stringify(errors))
        assert.deepEqual(errors.filter(s=>!s.includes('Missing buildings ')&&!s.includes('grt-network-and-timetables save Error: Unsupported or cyclic save value')),[])
      }finally{await page.close()}
    }
  }finally{await browser?.close();server.kill()}
})
