import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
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
  function save(result){
   for(const [key,image] of Object.entries(result.images??{}))writeFileSync(resolve(out,key+'.jpg'),Buffer.from(image,'base64'))
   delete result.images;console.log(JSON.stringify(result))
  }
  const g=await arrive(true)
  save({images:await g.evaluate(()=>lineup())})
  await g.evaluate(async()=>{fresh();await walk.go(70,41,0,.12);await __take.drain();walk.update(0,true)})
  const day=await g.evaluate(async()=>{
   const a=walk.animals,h=await addBody('rabbit',70,28)
   const seen=[a.probe(h.id,'player').seen],images={close:shot()}
   walk.waterloo.set({minute:1350,sky:'Clear'});await __take.drain()
   for(const night of [.4,0,1]){
    fresh();a.light(0)
    const rabbit=await addBody('rabbit',70,28,{night})
    seen.push(a.probe(rabbit.id,'player').seen)
   }
   return {seen,images,minute:walk.waterloo.value.minute}
  })
  save(day);await g.close()
  const m=await arrive(false)
  const deer=await m.evaluate(async()=>{
   const a=walk.animals,x=-251.3,z=-321.6
   a.only(['walker']);a.wind(4,0,-1)
   const h=await addBody('deer',x,z,{sight:false},0)
   const rows=[],images={}
   for(const [speed,angle,sky] of [[4,0,'Clear'],[4,45,'Clear'],[4,180,'Clear'],[0,0,'Clear'],[4,0,'Rain']]){
    walk.waterloo.set({minute:600,sky});await __take.drain()
    a.wind(speed,0,-1)
    const row=[]
    for(const d of [20,29,31,59,61]){
     const t=angle*Math.PI/180
     a.threat('walker','adult',[[0,x+Math.sin(t)*d,z+Math.cos(t)*d]])
     walk.update(1/60)
     const p=a.probe(h.id,'walker')
     row.push(p.scent?.sector??null)
     if(h.read().state==='flee')throw Error('fled from scent')
     if(!rows.length&&d===20){a.view([-236,9,-306],[-251,.5,-321]);images.wide=shot()}
    }
    rows.push(row)
   }
   return {rows,images}
  })
  save(deer);await m.close()
  async function comparison(page,on){
   return page.evaluate(async on=>{
    const a=walk.animals,x=-251.3,z=-321.6
    fresh();walk.waterloo.set({minute:780,sky:'Clear'});await __take.drain()
    const goose=await addBody('goose',x,z)
    // A low obstacle hides the body centre but leaves an adult's upper chest exposed.
    const sight=[[-245,-306.4],[-243.1,-301.7]].map(([x,z])=>a.probe(goose.id,{x,z,height:.8}).seen)
    fresh();a.wind(4,0,-1)
    const h=await addBody('rabbit',x,z)
    const panels=['wall','door','pane',null].map(k=>{
     a.panel(k,'z',z+3)
     const s=a.probe(h.id,{x,z:z+7,speed:1.93,R:6})
     return [s.seen,!!s.heard,!!s.scent]
    })
    if(!on)a.enable(false)
    const receipt=a.gunshot(x,z+7),last=a.trace(h.id).at(-1)
    const r=walk.residents.service,ids=r.snapshot().people.map(p=>p.id)
    const accounts=ids.map(id=>[id,r.recall(id,{kind:'perception'})]).filter(([,rows])=>rows.length)
    return {sight,panels,receipt,last,total:ids.length,accounts:JSON.stringify(accounts).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g,'handle')}
   },on)
  }
  const test=await arrive(false),live=await comparison(test,true)
  console.log({...live,accounts:live.accounts.length})
  await test.close()
  const control=await arrive(false),off=await comparison(control,false)
  await control.close()
  assert.equal(live.total,off.total);assert.ok(live.accounts===off.accounts,'perception accounts differ');assert.ok(live.accounts.length>2)
  assert.equal(live.last.heard.kind,'gunshot');assert.equal(live.receipt.status,'committed')
  assert.deepEqual(day.seen,[true,true,false,true]);assert.equal(day.minute,1350)
  assert.deepEqual(deer.rows,[[4,4,4,4,null],[4,4,null,null,null],[null,null,null,null,null],[4,null,null,null,null],[4,4,null,null,null]])
  assert.deepEqual(live.sight,[true,false])
  assert.deepEqual(live.panels,[[false,false,false],[false,false,false],[true,true,false],[true,true,true]])
  assert.deepEqual(errors,[])
  console.log('PASS',live.total,'residents')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
