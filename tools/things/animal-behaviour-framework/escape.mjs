import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {withViewBuild,withStagedViews} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const capture=async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data'),url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({channel:'chrome',timeout:120000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const errors=[]
  async function arrive(g){
   const config={when:g?'2026-10-13T13:00:00-04:00':'2027-04-20T10:00:00-04:00',sky:'Clear',seed:73,wait:[],pose:g?[70,41,0,.12]:[-251.3,-309.6,0,.12]}
   const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
   page.setDefaultTimeout(240000)
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   page.on('console',m=>{if(m.type()==='error'||m.text().startsWith('QA '))console.log(m.text().slice(0,600))})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(config.when),report:null}}))
   if(g){
    const reference=await build({entryPoints:['tools/things/animal-behaviour-framework/reference.mjs'],preserveSymlinks:true,bundle:true,write:false,format:'iife'})
    await page.addInitScript({content:reference.outputFiles[0].text})
   }
   await page.addInitScript(prime,config)
   await page.goto(url+'?qa')
   await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   })
   console.log(await page.evaluate(settle,config))
   await page.evaluate(()=>{
    const a=walk.animals
    window.fresh=()=>{a.reset(73);a.only(['player']);a.draw('wariness',1);a.draw('memory',1);a.draw('reaction',.15)}
    window.addBody=async(kind,x,z,opts={},yaw=Math.PI)=>{
     const h=a.spawn(kind,x,z,yaw,opts)
     await __take.drain()
     if(!await h.ready)throw Error('failed '+kind)
     walk.update(1/60);return h
    }
    window.shot=()=>{walk.render();return walk.renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]}
    fresh()
   })
   console.log('QA ready')
   return page
  }
  const evidence={}
  function save(result){
   for(const [key,image] of Object.entries(result.images??{}))writeFileSync(resolve(out,key+'.jpg'),Buffer.from(image,'base64'))
   delete result.images;Object.assign(evidence,result);console.log(JSON.stringify(result))
  }
  const g=await arrive(true)
  await g.evaluate(()=>{
   walk.gaitTest.legacy(true);window.a=walk.animals
   window.steps=n=>{for(let i=0;i<n;i++)walk.update(1/60)}
   window.sim=n=>{for(let i=0;i<n;i++)a.step(1/60)}
   window.logEvents=()=>a.trace(h.id).filter(e=>e.type)
   window.start=async()=>{
    fresh();await walk.go(70,41,0,.12);await __take.drain();walk.update(0,true)
    window.h=await addBody('squirrel',70,28,{state:'feed'});steps(1)
   }
  })
  await g.evaluate(()=>start())
  await g.keyboard.down('w')
  save(await g.evaluate(()=>{
   const images={}
   for(let i=0;i<240;i++){
    walk.update(1/60)
    if(h.read().phase==='alert'&&!images.close)images.close=shot()
    if(h.read().phase==='load'&&!images.load)images.load=shot()
    if(i===239)images.run=shot()
   }
   return {images,walk:logEvents(),end:h.read(),last:a.trace(h.id).at(-1)}
  }))
  await g.keyboard.up('w')
  save(await g.evaluate(()=>{steps(20);sim(200);return {images:{hidden:shot()},hidden:h.read(),events:logEvents().slice(-2)}}))
  await g.evaluate(()=>start())
  await g.keyboard.down('w')
  await g.evaluate(()=>steps(161))
  await g.keyboard.up('w')
  save(await g.evaluate(()=>{steps(20);sim(260);return {stopped:h.read(),events:logEvents(),last:a.trace(h.id).at(-1)}}))
  save(await g.evaluate(async()=>{
   fresh();a.only(['runner'])
   a.threat('runner','adult',[[0,74,8],[Math.hypot(4,20)/3.1,70,28]],{looking:true})
   window.h=await addBody('squirrel',70,28,{},0)
   sim(292)
   a.view([48,9,42],[70,.5,26])
   return {wide:logEvents(),end:h.read(),images:{wide:shot()}}
  }))
  save(await g.evaluate(async()=>{
   const cases=[]
   for(const miss of [2,8,12]){
    fresh();a.only(['car']);a.threat('car','car',[[0,70+miss,66],[5,70+miss,16]])
    window.h=await addBody('goose',70,28)
    sim(150)
    cases.push([miss,logEvents(),a.trace(h.id).at(-1)])
   }
   fresh();a.only(['person']);a.threat('person','adult',[[0,70,31]])
   window.h=await addBody('squirrel',70,28)
   sim(35)
   const tree=logEvents().find(e=>e.type==='load')?.site
   if(tree)a.taken(tree.id)
   sim(10)
   const reroute=logEvents()
   fresh();a.only(['person']);a.wall('x',69,27,29);a.wall('x',71,27,29);a.wall('z',27,69,71)
   a.threat('person','adult',[[0,70,32],[3,70,28.8]])
   window.h=await addBody('groundhog',70,28)
   let margin=Infinity
   for(let i=0;i<180;i++){sim(1);const p=h.read();margin=Math.min(margin,32-3.2*(i+1)/180-p.z-.575)}
   return {cases,reroute,box:logEvents().slice(-5),margin,end:h.read()}
  }))
  save(await g.evaluate(async()=>{
   let x=-5,p=0
   const counts=[0,0]
   for(let i=0;i<200;i++){
    while(p<(i+.5)/200){p+=Math.exp(-x*x/2)*.00001/Math.sqrt(2*Math.PI);x+=.00001}
    for(const k of [0,1]){
     fresh();a.only(['adult'])
     a.threat('adult','adult',[[0,60,30],[20/1.33,80,30]],{looking:!!k,onPath:!k})
     const h=a.spawn('squirrel',70,28,Math.PI,{wariness:Math.max(.3,Math.min(2,1+.4*x))})
     await h.ready
     for(let j=0;j<600&&h.read().phase!=='flee';j++)a.step(1/60)
     if(h.read().phase==='flee')counts[k]++
    }
   }
   return {counts}
  }))
  assert.deepEqual(errors,[])
  verify(evidence)
 }finally{try{await browser?.close()}finally{server.kill()}}
}
if(process.argv[3])await withStagedViews(process.argv[3],()=>withViewBuild(out,capture))
else await withViewBuild(out,capture)

export function verify({walk,hidden,stopped,events,wide,cases,reroute,box,margin,counts}){
 const event=(rows,type)=>rows.find(e=>e.type===type)
 const notice=event(walk,'notice'),load=event(walk,'load')
 assert.ok(notice.d>=8.9&&notice.d<=9.1)
 assert.ok(load.d>=6.89&&load.d<=7.09)
 assert.ok(Math.abs(event(walk,'flee').time-load.time-.06)<1e-6)
 assert.ok(walk.slice(0,5).every(v=>v.x===70&&v.z===28))
 assert.deepEqual([load.site.x,load.site.z],[70.29,19.71])
 assert.ok(hidden.phase==='hide'&&hidden.z<load.site.z)
 assert.ok(stopped.state==='feed'&&event(events,'alert')&&!event(events,'load'))
 const tree=event(wide,'load').site
 assert.deepEqual([tree.x,tree.z],[81.1,39.37])
 assert.ok(Math.abs(counts[0]-11)<=2&&Math.abs(counts[1]-190)<=3)
 assert.deepEqual(cases.map(([,rows])=>rows[0]?.F??0),[36,25,0])
 const changed=event(reroute,'reroute'),freeze=event(reroute,'load').time-event(reroute,'alert').time
 assert.ok(freeze>=.24&&freeze<=.35)
 assert.ok(changed.speed>0&&changed.time-.6<=.2&&changed.site.id!==event(reroute,'load').site.id)
 const corner=event(box,'cornered')
 assert.ok(corner.d<=2&&corner.d>=1.88&&margin>=-.01&&corner.P===100)
}
