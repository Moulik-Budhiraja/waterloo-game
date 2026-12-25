import {play} from './play.mjs'
// Reproduce the RSH sofa control with the Dining baseline clock and seed.
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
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
  await views('room')
  await page.evaluate(async()=>{
   const w=walk,f=w.furnitureQA
   f.reset()
   w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
   w.chase.place(-.836163,.23);w.update(0,true)
   await f.stage('sofa');f.record()
  })
  await views('staged')
  await page.evaluate(()=>{walk.furnitureQA.reset();walk.update(0,true)})
  async function snap(key,view){
   const data=await page.evaluate(view=>walk.softSeatingQA.record(view),view)
   writeFileSync(join(out,key+'.jpg'),Buffer.from(data,'base64'))
  }
  for(const n of cases){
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
