import {records} from '../../../src/things/sofas-and-armchairs/generated.ts'
import {execFileSync} from 'node:child_process'
import {play} from './play.mjs'
// Reproduce the RSH sofa control with the Dining baseline clock and seed.
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {verify,coffee,end} from './verify.mjs'
import {frames} from '../../../src/things/sofas-and-armchairs/index.ts'
const option=k=>process.argv[process.argv.indexOf(k)+1]
const cases=option('--case').split(',').map(Number)
const out=resolve(option('--out'))
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
if(cases.some(n=>n===9||n===10))execFileSync(process.execPath,['--test','tools/things/sofas-and-armchairs/publication.test.mjs'],{stdio:'inherit'})
for(const n of cases)if(n<4)verify(n)
if(cases.includes(2))await import('../../world/findings/spec-sofas-and-armchairs/fit.mjs')
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chromium',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.setDefaultTimeout(360000)
  const errors=[]
  page.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text().slice(0,1200));if(msg.text().includes('Shader Error'))errors.push(msg.text())}})
  page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
  const clock=Date.parse('2026-12-19T17:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let seed=12345
   Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
   const observer=new MutationObserver(()=>{
    if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
   })
   observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:360000})
  await page.waitForFunction(()=>window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const room=await page.evaluate(async()=>{
   const w=walk
   w.waterloo.set({sky:'Clear',minute:720})
   await w.go(-392,73,0,.3)
   const layout=w.plan.layouts.find(l=>l.b.ref==='RSH')
   const r=w.rooms.load(layout,1)
   await r.ready
   w.rooms.enter(r)
   w.p.teleport(-379.511470,r.y,81.553753,-.836163)
   w.chase.place(-.836163,.23)
   w.update(0,true)
   return [layout.b.id,r.level,w.waterloo.value.sky,w.waterloo.value.minute]
  })
  assert.deepEqual(room,[440380006,1,'Clear',720])
  await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate')&&walk.furnitureQA)
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await page.evaluate(()=>walk.materialQA.settled())
  const report={room}
  async function views(name){
   for(const wide of [false,true]){
    const result=await page.evaluate(wide=>{
     const w=walk,c=w.chase.camera,old=c.clone(),shown=w.avatar.model.visible
     if(wide){
      w.avatar.model.visible=true
      c.position.set(-382.157532,5.499,81.264962)
      c.lookAt(-378.769394,4.559,80.883438)
      c.fov=68;c.updateProjectionMatrix();c.updateMatrixWorld()
     }
     w.render()
     const times=[]
     for(let i=0;i<31;i++){
      const start=performance.now()
      w.render()
      times.push(performance.now()-start)
     }
     const result={info:w.info(),eye:c.position.toArray(),fov:c.fov,median:times.sort((a,b)=>a-b)[15],times,
       png:w.renderer.domElement.toDataURL('image/png').split(',')[1]}
     w.avatar.model.visible=shown
     c.copy(old);c.updateMatrixWorld()
     return result
    },wide)
    const key=name+(wide?'-wide':'-follow')
    writeFileSync(join(out,key+'.png'),Buffer.from(result.png,'base64'))
    delete result.png
    console.log(key,result.info,result.median)
    report[key]=result
   }
  }
  async function paired(name){
   if(!cases.includes(12))return views(name)
   await views(name+'-warm')
   await page.evaluate(()=>walk.softSeatingQA.registration(false))
   await views(name+'-off')
   await page.evaluate(()=>walk.softSeatingQA.registration(true))
   await views(name)
   for(const suffix of ['-follow','-wide']){
    const a=name+'-off'+suffix,b=name+suffix
    const matches=readFileSync(join(out,a+'.png')).equals(readFileSync(join(out,b+'.png')))
    console.log('paired',b,matches,report[b].median-report[a].median)
    assert(matches)
    for(const key of ['calls','triangles','textures'])assert.equal(report[a].info[key],report[b].info[key])
    assert(report[b].median-report[a].median<=2)
   }
  }
  await paired('room')
  await page.evaluate(async()=>{
   const w=walk,f=w.furnitureQA
   f.reset()
   w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
   w.chase.place(-.836163,.23);w.update(0,true)
   await f.stage('sofa');f.record()
  })
  await paired('staged')
  await page.evaluate(()=>{walk.furnitureQA.reset();walk.update(0,true)})
  async function snap(key,view){
   const data=await page.evaluate(view=>walk.softSeatingQA.record(view),view)
   writeFileSync(join(out,key+'.jpg'),Buffer.from(data,'base64'))
  }
  for(const n of cases){
   if(n===9||n===10){
    const audit=await page.evaluate(()=>['Waterloo','Kitchener'].map(city=>walk.softSeatingQA.audit(city)))
    console.log('live',audit)
    report[n]={audit}
    if(n===9)for(const city of ['Waterloo','Kitchener']){
     const {images,audit}=await page.evaluate(city=>walk.softSeatingQA.programme(city),city)
     assert.equal(audit.places,city==='Waterloo'?5:3)
     report[n][city]=audit
     images.forEach((data,i)=>writeFileSync(join(out,'9-'+city+'-'+['C','W','detail'][i]+'.jpg'),Buffer.from(data,'base64')))
    }
    if(n===10){
     const replacement=await page.evaluate(async()=>{
      const s=walk.softSeatingQA
      await s.prepare()
      s.aim('bay2')
      if(!s.actor('resident','bay1'))throw Error('No resident')
      s.advance(750)
      await s.replace(true)
      s.delay(45000)
      const occupied=s.inspect().state.occupants
      const next=s.replace()
      s.interrupt('resident');s.advance(350);s.delay(350)
      await next
      s.resume()
      s.fail(true)
      const failed=s.replace().catch(e=>e.message)
      s.delay(8000);s.delay(2000);s.delay(8000)
      const reason=await failed
      s.fail(false)
      return {occupied,reason,actors:s.inspect().state.occupants,stats:s.stats(),events:s.inspect().motion.events}
     })
     console.log('replacement',replacement)
     assert.deepEqual(replacement.occupied,['bay1'])
     assert.deepEqual(replacement.actors,[])
     assert.equal(replacement.reason,'materials failed')
     assert.equal(replacement.stats.loaded,1)
     assert.equal(replacement.stats.listeners,0)
     report[n].replacement=replacement
     const cycles=await page.evaluate(async()=>{
      const s=walk.softSeatingQA
      await s.prepare();s.record();s.dispose()
      const before=s.stats()
      for(let i=0;i<10;i++){await s.prepare();s.record();s.dispose()}
      return {before,after:s.stats()}
     })
     console.log('cycles',cycles)
     report[n].cycles=cycles
     assert.deepEqual(cycles.before,cycles.after)
    }
    continue
   }
   if(n===11){
    report[n]={}
    for(const frame of frames){
     const x=records[frame].parts.pad0[1]
     await page.evaluate(async({frame,x})=>{
      const s=walk.softSeatingQA
      await s.prepare(frame)
      s.force({recipe:frame==='floral'?3:frame==='recliner'?24:0,wear:16})
      if(!s.receipt({serial:1,part:'pad0',kind:'tea',amount:50,x:x-100})||
       !s.receipt({serial:2,part:'pad0',kind:'heat',amount:1,x:x+100}))throw Error('marks')
     },{frame,x})
     for(const v of ['C','W','detail'])await snap('11-'+frame+'-'+v,v)
     const result=await page.evaluate(()=>walk.softSeatingQA.levels())
     const {thresholds,flight}=result
     console.log(frame,thresholds,Math.max(...flight.map(p=>p.trialError)))
     writeFileSync(join(out,frame+'.json'),JSON.stringify(result))
     assert.deepEqual(thresholds.map(p=>p.attempt),[0,0,1,1,1,2])
     assert(thresholds.every((p,i)=>Math.abs(p.width-[101,100,99,25,24,23][i])<.01))
     assert.equal(flight.length,204)
     assert([...thresholds,...flight].every(p=>p.error<=2))
     report[n][frame]=result
    }
    continue
   }
   if(n===12){
    await page.evaluate(async()=>{await walk.softSeatingQA.prepare('right');walk.softSeatingQA.advance(1000)})
    const result=await page.evaluate(()=>walk.softSeatingQA.stress())
    console.log('grid',result)
    report[n]=result
    for(const p of result)assert(p.calls<=80&&p.triangles<=72960&&p.roots===56&&!p.textures&&p.error<=2)
    continue
   }
   if(n>=4){report[n]=await play(n,page,snap);continue}
   for(const name of n===1?frames:n===2?['track','right']:['recliner','futon']){
    for(const lod of n===1?[2,1,0]:[0]){
     const result=await page.evaluate(([name,lod])=>walk.softSeatingQA.prepare(name,lod),[name,lod])
     console.log(n,name,lod,result.triangles)
     assert.equal(result.cost.triangles,result.triangles)
     assert(result.triangles<=[4000,1600,480][lod]);assert(result.fit.ok)
     report[[n,name,lod].join('-')]=result
    }
    const tables=n===2&&name==='track'?[coffee(4450),end(5475)]:n===3&&name==='futon'?[coffee(4890)]:[]
    const placed=await page.evaluate(t=>walk.softSeatingQA.obstacle(t),tables)
    assert(placed.fit.ok)
    assert.equal(placed.state.grade,100)
    assert.equal(placed.state.available.includes('lie'),['track','floral','left','right','recliner'].includes(name))
    for(const view of ['C','W','rear'])await snap(n+'-'+name+'-'+view,view)
    if(n===1){
     const choice={floral:[3,9,9],recliner:[24,21,20],loveseat:[10,5,10],wing:[19,13,0],futon:[5,2,0],left:[4,1,0],right:[8,2,0],compact:[14,15,0],track:[20,3,0]}[name]
     await page.evaluate(([recipe,colour,wear])=>walk.softSeatingQA.force({recipe,colour,wear}),choice)
     await snap('styled-'+name,'detail')
     if(name==='floral'){
      const furnished=await page.evaluate(t=>walk.softSeatingQA.obstacle(t),[coffee(4450),end(5600)])
      assert(furnished.fit.ok)
      report.furnished=furnished
     }
     await snap('context-'+name,'W')
     if(name==='track'){
      for(const key of ['recipe','colour','wear']){
       for(let i=0;i<(key==='recipe'?25:24);i++){
        const c=await page.evaluate(change=>walk.softSeatingQA.force(change),{recipe:0,colour:0,wear:0,[key]:i})
        assert(c.ground&&c.focus)
        await snap(key+'-'+String(i).padStart(2,'0'),'detail')
       }
      }
     }
    }
   }
  }
  await page.evaluate(()=>walk.softSeatingQA.dispose())
  writeFileSync(join(out,'report.json'),JSON.stringify(report))
  assert.deepEqual(errors,[])
 }finally{await browser?.close();server.kill()}
})
