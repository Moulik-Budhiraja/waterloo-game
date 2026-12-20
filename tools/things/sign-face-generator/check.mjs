import {catalogueChecks,quality,stress} from './final.mjs'
import {lighting} from './lighting.mjs'
import {coverage} from './coverage.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {demo} from '../../world/demo.mjs'
import {build} from '../asset-pipeline/asset.mjs'
import {sha} from '../asset-pipeline/measure.mjs'
import {compileFace,compileSet,fit,verifyFonts,pins} from './compile.mjs'
import {entries,stop,blade} from './entries.mjs'
import {checkedRows,external} from './build.mjs'
import {readCatalogue} from '../../../src/things/sign-face-generator/catalogue.ts'

const option=k=>process.argv[process.argv.indexOf(k)+1]
assert.ok(process.argv.includes('--out')&&process.argv.includes('--case'))
const out=external(option('--out')),n=Number(option('--case'))
assert.ok([1,2,3,4,5,6,7,8,9].includes(n)&&!readdirSync(out).length,'fresh external output and case 1 through 9 required')
const root='public/assets/things/sign-face-generator/'
const read=p=>JSON.parse(readFileSync(p))
const book=readCatalogue(read(root+'catalogue.json'))
coverage(out,book.faces,3)
const face=id=>book.faces.find(f=>f.entry.id===id)
const evidence={case:n,checks:[],views:{}}
const save=()=>writeFileSync(join(out,'checks.json'),JSON.stringify(evidence,null,2)+'\n')
const near=(a,b,eps=.001)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b)
function note(at,data){evidence.checks.push({at,...data});save()}
const first=['','daleside','stop-758','bricker','stop-758','daleside','edwin','waterloo-park','stop-758','stop-758'][n]
if(n===1){
  const models=Object.groupBy(compileSet(entries),f=>f.recipe.model)
  const model=face(first).model
  const folder=join(out,'build')
  const asset=await build('sign-face-generator/'+model,folder,{compare:true})
  const rows=await checkedRows(model,models[model],folder)
  for(const row of rows)assert.deepEqual(row,face(row.entry.id))
  for(const f of compileSet(entries)){
    const row=face(f.entry.id)
    assert.equal(f.layoutDigest,row.layoutDigest)
    assert.equal(f.fontDigest,row.fontDigest)
    for(const side of f.layout.sides)if(f.entry.family==='cw-611'){
      assert.deepEqual(side.runs.map(r=>r.cap),side.runs.map((_,i)=>i?76:102))
      assert.equal(f.layout.border,25)
      assert.equal(f.layout.field,153)
    }
  }
  note(0,{canonical:asset.files['daleside-l0.glb'].canonical,layout:face(first).layoutDigest,font:face(first).fontDigest})
}
async function run(page,replay){
  const errors=[]
  page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,1700));if(/WebGL|GL_INVALID|Shader Error/.test(m.text()))errors.push(m.text())}})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  await page.waitForFunction(()=>window.walk?.things.ready&&window.faceQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const start=await page.evaluate(async()=>{
    await document.fonts.ready
    walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
    if(!await walk.go(-180.8,-19.2,.334,.06))throw Error('Invalid pose')
    walk.update(0,true)
    await walk.materialQA.settled()
    await Promise.all(walk.terrain.pending.values())
    walk.render()
    const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
  })
  await page.waitForFunction(()=>walk.scene.getObjectByName('Stop')?.visible)
  const original=await page.evaluate(async()=>{
    await walk.materialQA.settled()
    walk.render();walk.render()
    return faceQA.reset()
  })
  const {base,physical,batch}=original
  ;[-180.7,2.074,-21.98].forEach((x,i)=>near(base[i],x))
  ;[-180.8,-.318,-19.2].forEach((x,i)=>near([physical.x,physical.y,physical.z][i],x))
  near(physical.post[4],.054)
  assert.equal(physical.blocked,false);assert.equal(physical.wet,false)
  assert.equal(original.panels,0)
  note(0,{renderer:start,physical,base,batch})
  const stats=()=>page.evaluate(()=>faceQA.stats())
  async function shot(name,pose,host=false){
    const {png,stats:state}=await page.evaluate(async view=>{
      await faceQA.settled()
      faceQA.capture(view)
      return faceQA.capture(view)
    },pose)
    assert.deepEqual(state.physical,physical)
    assert.equal(state.panels,host?0:1)
    assert.equal(state.batch.count,batch.count-(host===true?0:1))
    if(host===true)assert.deepEqual(state.batch,batch)
    if(pose==='C'){
      ;[-179.212912,1.352825,-14.626263].forEach((x,i)=>near(state.view[i],x,.01))
      near(state.fov,55)
    }
    const path=join(out,name+'.png'),bytes=Buffer.from(png,'base64')
    writeFileSync(path,bytes)
    if(['close','wide','detail','lit-detail','night-lit','night-wide'].includes(name))writeFileSync(join(out,name+'.jpg'),Buffer.from(await demo(path),'base64'))
    const digest=sha(bytes)
    evidence.views[name]={pose,digest,view:state.view,triangles:state.triangles,calls:state.calls,face:state.current?.id,
      generation:state.current?.generation,cost:state.current?.cost}
    save()
    console.log(name,digest.slice(0,12),state.panels,state.current?.phase)
    return digest
  }
  async function select(at,id){
    const result=await page.evaluate(async id=>{await faceQA.select(id);return faceQA.settled()},id)
    assert.equal(result.status,'ready',result.reason)
    const state=await stats()
    assert.equal(state.current.cost.colourDraws,1)
    assert.equal(state.current.cost.triangles,read(root+face(id).model+'/manifest.json').files[id+'-l0.glb'].triangles+12)
    note(at,{result,fit:face(id).fit,measured:face(id).levels[0].measured})
  }
  if(replay){
    await lighting({page,n,out,note,shot,near,stats,face:face(first),replay})
    await page.evaluate(()=>faceQA.cancel())
    assert.equal((await stats()).service.owners,0)
    await shot('restored','C',true)
    await page.evaluate(()=>faceQA.dispose())
    assert.deepEqual(errors,[])
    return
  }
  const hostC=await shot('host','C',true)
  await select(0,first)
  const close=await shot('close','C')
  const wide=await shot('wide','W')
  await shot('back','B')
  assert.equal(await shot('return','C'),close,'C changed')
  await shot('detail','detail')
  await shot('reverse','reverse')
  await shot('edge','edge')
  if(n===1){
    const samples=await page.evaluate(()=>['front','reverse'].map(side=>[[-256,0],[-231,0],[0,91]].map(p=>faceQA.sample(side,p)?.region)))
    assert.deepEqual(samples,[[3,2,1],[3,2,1]])
    for(const [i,id] of ['bricker','lake-louise','king','waterton'].entries()){
      await select(i+4,id)
      await shot(id,'detail');await shot(id+'-back','reverse')
    }
  }else if(n===2){
    const {field,border,width}=face(first).layout
    near(width,758);near(field,709);near(border,24.5)
    near(base[1]-width/2000,1.695);near(base[1]+width/2000,2.453)
    for(const size of [600,750,900,1200]){
      const id='stop-'+size
      assert.equal(compileFace(stop(size)).layoutDigest,face(id).layoutDigest)
      await select(4,id);await shot(id,'detail')
    }
    assert.throws(()=>compileFace(stop(599)),/minimum-width/)
    assert.throws(()=>compileFace(stop(600,199)),/minimum-cap/)
    note(5,{rejected:599});note(6,{rejected:199})
  }else if(n===3){
    const results=[610,610.1,914,922].map(v=>fit(v))
    assert.deepEqual(results.map(r=>r.width),[610,611,914,914]);near(results.at(-1).gap,16)
    assert.throws(()=>fit(922.1),e=>Math.abs(e.required-e.available-.1)<1e-6)
    note(4,{results,rejected:922.1})
    const street=read('public/assets/campus.json').streetPlan.posts.find(p=>p[3]==='street'&&p[4]==='Pommel Gate Crescent')
    assert.ok(street)
    const test=compileFace(blade('pommel',street[4].slice(0,-9),'Cres'))
    assert.equal(test.layoutDigest,face('pommel').layoutDigest)
    const [a,b]=face('pommel').levels[0].measured[0].runs
    near(b.box[0]-a.box[2],test.fit[0].gap,.25)
    await select(5,'pommel')
    await shot('pommel','detail')
    const sample=t=>compileFace(blade('accent',t,'Pl'))
    assert.equal(sample('é').layoutDigest,sample('e\u0301').layoutDigest)
    assert.throws(()=>sample('☃'),/missing-glyph/)
    assert.throws(()=>verifyFonts({...pins,[Object.keys(pins)[1]]:'0'.repeat(64)}),/bad-font-digest/)
    assert.throws(()=>compileFace({...entries[0],outline:[[0,0],[5,5],[0,5],[5,0]]}),/crossed-outline/)
    note(6,{canonical:sample('é').layoutDigest,rejected:['missing-glyph','bad-font-digest','crossed-outline']})
    await page.evaluate(async()=>{
      faceQA.fault('hold')
      const waiting=faceQA.select('daleside').catch(e=>String(e))
      await Promise.race([faceQA.started(),waiting.then(e=>{throw Error(JSON.stringify(e))})])
      faceQA.cancel();faceQA.fault('normal')
      await waiting
    })
    await select(7,'bricker')
    const before=await stats()
    await page.evaluate(async()=>{faceQA.fault('deliver');await faceQA.settled()})
    const after=await stats()
    assert.equal(after.scheduler.late,1);assert.equal(after.panels,1)
    assert.deepEqual(before.notices,after.notices)
    const route='**/bricker-l0.glb'
    await page.route(route,async r=>{
      const response=await r.fetch()
      const data=await response.body()
      await r.fulfill({body:data.subarray(0,128),contentType:'model/gltf-binary'})
    })
    const failure=await page.evaluate(()=>faceQA.select('bricker'))
    await page.unroute(route)
    assert.equal(failure.event,'faceFailed');assert.match(failure.reason,/digest/)
    assert.equal(await shot('retained','C'),close)
    await select(8,'bricker')
    assert.equal(await shot('recovered-c','C'),close);assert.equal(await shot('recovered-w','W'),wide)
    const stalled=await page.evaluate(async()=>{
      faceQA.cancel();faceQA.fault('stall')
      const result=faceQA.select('king')
      await Promise.race([faceQA.started(),result.then(e=>{throw Error(JSON.stringify(e))})])
      faceQA.fault('advance',7999)
      const early=faceQA.stats().current.phase
      faceQA.fault('advance',1)
      const failure=await result
      faceQA.fault('normal')
      return {failure,early,...faceQA.stats().scheduler}
    })
    assert.equal(stalled.early,'loading');assert.match(stalled.failure.reason,/face-timeout/)
    assert.equal(stalled.now,8000);assert.equal(stalled.timers,0)
    note(9,{late:after.scheduler.late,failure,stalled})
    assert.equal(await shot('timeout','C',true),hostC)
  }else{
    if(n>=6){
      const runner=n<=7?catalogueChecks:n===8?quality:stress
      await runner({page,n,out,note,shot,near,stats,face,select})
    }
    const record=n>=6?null:await lighting({page,n,out,note,shot,near,stats,face:face(first)})
    if(record){
      await page.evaluate(()=>faceQA.dispose())
      assert.deepEqual(errors,[])
      return record
    }
  }
  const end=await page.evaluate(()=>{faceQA.cancel();return faceQA.stats()})
  assert.equal(end.service.owners,0);assert.equal(end.service.pending,0)
  assert.deepEqual(end.batch,batch)
  const restored=await shot('restored','C',true)
  if(n<=3)assert.equal(restored,hostC,'restoration changed pixels')
  note(n===2?7:10,{restored:true,notices:end.notices})
  const cleaned=await page.evaluate(()=>{faceQA.dispose();faceQA.dispose();return faceQA.stats()})
  assert.equal(cleaned.panels+cleaned.service.listeners+cleaned.service.owners+cleaned.service.pending+cleaned.scheduler.timers,0)
  note(10,{cleanup:cleaned.service,timers:cleaned.scheduler.timers})
  assert.deepEqual(errors,[])
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const closed=once(server,'close')
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    page.setDefaultTimeout(90000)
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let seed=713
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    })
    await page.goto(url,{waitUntil:'commit'})
    const record=await run(page)
    if(record){
      await page.reload({waitUntil:'commit'})
      await run(page,record)
    }
  }finally{try{await browser?.close()}finally{server.kill();await closed}}
})
