// node tools/things/tree-framework/check.mjs OUT [private staged view root]
import {withViewBuild,withStagedViews} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as delay} from 'node:timers/promises'
import {join,resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2]);mkdirSync(out)
const run=()=>withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,args:['--mute-audio','--enable-gpu','--no-sandbox','--disable-dev-shm-usage',process.platform==='win32'?'--use-angle=swiftshader':'--use-angle=metal']})
  for(const row of [3784,11742]){
   const summer=row===3784,when='2026-07-16T13:00:00-04:00',sky='Clear'
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published','tree-framework/ready')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:summer?[-727,-688,0,-.18]:[1072,-638,0,-.15],when,sky,
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}},'tree-framework':{row}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:summer?[-729,34,-664]:[1074,26,-625],angles:summer?[0,.43]:[0,.6]}]})
   if(summer)c.cameras.push({id:'ring',type:'fixed',at:[-728.98,16.8445,-691.6],angles:[0,0]},{id:'fork',type:'fixed',at:[-728.98,21,-689],angles:[0,0]})
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
   page.on('console',m=>{if(m.type()==='error'||/GL_INVALID_|Shader Error/.test(m.text())){errors.push(m.text().slice(0,1200));console.error(errors.at(-1))}})
   page.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
   await page.addInitScript(prime,c)
   console.log('starting',row)
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:120000})
   // prime freezes the game clock. Poll from Node so the readiness deadline
   // does not depend on the next simulated tick or a compositor callback.
   const limit=Date.now()+180000
   while(!await page.evaluate(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return !!window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   })){
    if(Date.now()>=limit)throw Error('Tree capture ready timeout at row '+row)
    await delay(250)
   }
   console.log(await page.evaluate(settle,c))
   const snapshot=await page.evaluate(boundary,{views:c.cameras,tick:0})
   const neighbors=()=>page.evaluate(row=>[...walk.woods.grid.around(walk.p.x,walk.p.z,20)].filter(t=>t.row!==row).map(t=>[t.row,t.x,t.y,t.z,t.turn,t.variant,t.sx,t.sz]),row)
   const prior=await neighbors()
   for(let s=0;s<=(summer?6:9);s++){
    if(s===(summer?6:9))await page.evaluate(()=>walk.treeQA.restore())
    else if(summer&&s)await page.evaluate(([row,dbh])=>walk.treeQA.replace(row,{dbh}),[row,[3,14,41,61,90][s-1]])
    else if(!summer&&s>=3)await page.evaluate(([row,s])=>walk.treeQA.replace(row,{kind:Math.floor((s-3)/2),variant:(s-3)%2}),[row,s])
    else if(!summer&&s===1)assert.deepEqual(await page.evaluate(()=>{
     const bounds=walk.phys.outdoor,probe=new bounds.constructor()
     for(const w of bounds.grid.at(1074,-643.57))if(w.a[0]===1074&&w.a[1]===-643.57)probe.line(w.a,w.b,w.r,w.base,w.top)
     return [.283934,.285934].map(x=>probe.blocked(1074+x,2.65,-643.57,.05,.01))
    }),[true,false])
    else if(!summer&&s===2)assert.deepEqual(await page.evaluate(()=>{
     const q=walk.treeQA
     return [()=>q.registerSpecies({key:'upright',kind:1}),()=>q.validateGraph([{parent:0}])].map(fn=>{try{fn();return false}catch{return true}})
    }),[true,true])
    for(const view of c.cameras){
     if(s&&view.id==='fork')continue
     const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
     const gl=await page.evaluate(()=>{const g=walk.renderer.getContext();return {error:g.getError(),lost:g.isContextLost()}})
     console.log(row,s,view.id,{calls,triangles,...gl})
     assert.deepEqual(gl,{error:0,lost:false});assert.deepEqual(errors,[])
     const path=join(out,`${row}-${s}-${view.id}.png`)
     if(png)writeFileSync(path,Buffer.from(png,'base64'));else await page.screenshot({path})
    }
    const data=await page.evaluate(()=>walk.treeQA.observe())
    console.log(s,JSON.stringify(data));const t=data.find(t=>t.row===row)
    assert.ok(Math.abs(t.ringDiameter-t.dbh/100)<.001&&t.maxEllipse<=1.00001)
    assert.ok(Math.abs(t.exportDiameter-.222289)<.001)
    if(summer){
     assert.equal(t.name,'upright-a');assert.deepEqual(t.blade,[.08,.045])
     assert.ok(Math.abs(t.h-[9.74,3.65,7.008,15.972,22,22,9.74][s])<.001)
    }else{
     assert.ok(Math.abs(t.h-7.58)<.001&&Math.abs(t.yaw-.47022)<1e-5)
     assert.equal(t.name,['upright-b','upright-b','upright-b','spreading-a','spreading-b','upright-a','upright-b','tiered-a','tiered-b','upright-b'][s])
    }
    assert.equal(t.colliders.length,1);assert.equal(t.clusters,t.kind===2?768:288)
    if(!summer)assert.ok(Math.abs(t.colliders[0]-.234934)<1e-6)
    assert.deepEqual(await neighbors(),prior)
   }
   assert.deepEqual((await page.evaluate(boundary,{views:c.cameras,tick:0})).actors,snapshot.actors)
   await page.evaluate(()=>{__take.close();capture.dispose()});await page.close()
  }
 }finally{server.kill();await browser?.close()}
})
await (process.argv[3]?withStagedViews(process.argv[3],run):run())
