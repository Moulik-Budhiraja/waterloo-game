import {catalogue,parity,performanceCase} from './coverage.mjs'
import {motion} from './motion.mjs'
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {demo} from '../../world/demo.mjs'
import assert from 'node:assert/strict'
import {floors,rect} from '../../../src/things/interior-shell-kit/plan.ts'
const flag=k=>process.argv[process.argv.indexOf(k)+1]
const output=resolve(flag('--out')),cases=flag('--case').split(',').map(Number)
const profile=process.argv.includes('--profile')
if(profile)assert(cases.length===1&&cases[0]===4&&process.argv.includes('--paired'))
assert(cases.every(id=>[1,2,3,4,5,6,7,8,9,10].includes(id))&&process.argv.includes('--out')&&output!==process.cwd()&&!output.startsWith(process.cwd()+'/'))
mkdirSync(output,{recursive:true})
const matrix=cases.includes(8)?(await import('./audit.mjs')).combinations():undefined
if(matrix)console.log(matrix)
await withViewBuild(output,async root=>{
 for(const id of cases){
 const out=cases.length===1?output:join(output,String(id))
 mkdirSync(out,{recursive:true})
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser,page
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,3000))}})
  page.setDefaultTimeout(180000)
  const clock=Date.parse('2026-10-06T17:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',route=>route.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(()=>{
   window.__take={}
   let seed=37
   Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  })
  await page.goto(url)
  await page.waitForFunction(()=>window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  const base=await page.evaluate(async()=>{
   walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
   await walk.go(57.8,58.1,0,.15);walk.update(0,true);walk.render()
   await walk.materialQA.settled()
   walk.shellQA.reset()
   const gl=walk.renderer.getContext()
   return {...walk.info(),camera:walk.chase.camera.position.toArray(),gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}
  })
  console.log(base)
  assert(!base.blocked&&!base.wet&&Math.abs(base.y-5.207)<.001&&/Metal/.test(base.gpu))
  const log={base},call=(key,...args)=>page.evaluate(([key,args])=>walk.shellQA[key](...args),[key,args])
  async function frame(time,view='C',change){
   if(change)await call('force',change)
   const [data,probe]=await page.evaluate(async([time,view])=>{
    const q=walk.shellQA
    if(time)await capture.ready(['interior-shell-kit/ready'])
    q.pose(view);walk.render()
    const data=walk.renderer.domElement.toDataURL()
    q.pose('C')
    return [data,time?q.probe():null]
   },[time,view])
   const name=time+'-'+view,path=join(out,name+'.png')
   const bytes=Buffer.from(data.split(',')[1],'base64')
   // Two identical empty GPU readbacks are not evidence of a successful restore.
   const image=await loadImage(bytes)
   assert.equal(image.width,1440);assert.equal(image.height,900)
   const thumb=createCanvas(16,10).getContext('2d')
   thumb.drawImage(image,0,0,16,10)
   assert(new Set(thumb.getImageData(0,0,16,10).data).size>2,'blank capture '+name)
   writeFileSync(path,bytes)
   if(time===1||time===2)writeFileSync(join(out,time===1?'close.jpg':'wide.jpg'),Buffer.from(await demo(path),'base64'))
   console.log(name,probe?.floor,probe?.wall?.finish,probe?.panels,probe?.cost.triangles)
   log[name]=probe
   writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
   assert.equal(errors.length,0)
   return probe
  }
  const measure=()=>page.evaluate(()=>{
   const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),times=[]
   for(let i=-5;i<20;i++){
    const start=performance.now()
    walk.render();gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=0)times.push(performance.now()-start)
   }
   const {calls,triangles,textures}=walk.info()
   times.sort((a,b)=>a-b)
   return {calls,triangles,textures,median:times[9],p95:times[18]}
  })
  await frame(0)
  if(id===4&&!profile)log.before=await measure()
  const opening={x:.8128,hand:'left',swing:'in',type:'large',leaf:'panelled'}
  await page.evaluate(p=>capture.prepare({'interior-shell-kit':p},37),{openings:[id>=4?opening:{...opening,leaf:undefined}]})
  const first=await frame(1)
  await frame(2,'W');await frame(3)
  const same=(a,b)=>assert(readFileSync(join(out,a+'.png')).equals(readFileSync(join(out,b+'.png'))),a+' differs from '+b)
  same('1-C','3-C')
  assert(!first.degraded&&first.nodes===1&&first.groups===1)
  if(id===4&&!profile)log.mounted=await measure()
  if(id===4&&process.argv.includes('--paired')){
   // Alternate which measurement comes first to expose device-wide drift
   // during the two longer sequential samples. Keep scene residency fixed.
   log.paired=await page.evaluate(()=>{
    const shell=walk.scene.children.find(o=>o.name.startsWith('shell/'))
    const gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
    const results={}
    try{
     for(const camera of ['C','W']){
      walk.shellQA.pose(camera)
      const times=[[],[]],counters=[]
      for(let i=-5;i<20;i++)for(const j of i%2?[1,0]:[0,1]){
       shell.visible=!!j
       const start=performance.now()
       walk.render();gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
       if(i>=0)times[j].push(performance.now()-start)
       const {calls,triangles,textures}=walk.info()
       counters[j]={calls,triangles,textures}
      }
      results[camera]=times.map((values,j)=>{
       const sorted=values.slice().sort((a,b)=>a-b)
       return {...counters[j],median:sorted[9],p95:sorted[18],values}
      })
     }
    }finally{shell.visible=true;walk.shellQA.pose('C');walk.render()}
    return results
   })
  }
  async function returnTrip(){
   await page.evaluate(async()=>{
    await walk.go(17.65,66.7,2.45,.38);walk.update(0,true);walk.render()
    walk.waterloo.set({sky:'Rain',minute:1260})
    await walk.go(57.8,58.1,0,.15);walk.update(0,true);walk.render()
    await walk.materialQA.settled()
   })
  }
  if(id===8){log.matrix=matrix;await catalogue({page,call,frame,log,out})}
  if(id===9)await parity({page,call,out,log,errors})
  if(id===10)await performanceCase({page,call,out,log,errors})
  if(id>=4&&id<=7&&!profile)await motion({id,opening,call,frame,log,returnTrip})
  if(id===1){
   const p=await frame(4)
   assert(p.clear&&Math.abs(p.width-818.8)<.01&&Math.abs(p.height-2045)<.01&&Math.abs(p.depth-114.4)<.01&&p.base===184)
   assert(Math.abs(p.bothEnds[0][1]-311.4)<.001&&Math.abs(p.bothEnds[1][0]-1314.2)<.001)
   await frame(4,'detail');await frame(4,'back')
   const light=await frame(5,'W',{lights:[rect(-1.8288,1.2192,.6096,1.2192)]})
   assert(light.panels===11&&light.lightClear)
   await frame(5,'up')
   assert.equal((await frame(6,'C',{ceiling:'square',lights:[]})).panels,24)
   await frame(6,'up')
   const smooth=await frame(7,'C',{ceiling:'smooth'})
   await frame(7,'up')
   const popcorn=await frame(8,'C',{ceiling:'popcorn'})
   await frame(8,'up')
   assert(Math.abs(smooth.underside-popcorn.underside)<.0001&&Math.abs(smooth.underside-7.8454)<.0001)
   assert.notDeepEqual(smooth.normal.normal,popcorn.normal.normal)
  }
  if(id===2){
   for(const [i,floor] of floors.entries()){
    const p=await frame(4+i,i%2?'W':'C',{floor})
    assert.equal(p.modules,[32,1,12,1,96,1][i])
    assert(p.floor===floor&&Math.abs(p.top-5.407)<.001)
    await frame(i+4,'detail')
   }
   let tick=10
   for(const substrate of ['drywall','plaster'])for(const cover of ['neutral','sage','clay','paper']){
    const p=await frame(tick++,'C',{substrate,cover})
    assert.equal(p.wall.finish,substrate+cover)
    if(cover==='paper')await frame(tick-1,'detail')
   }
   for(let era=0;era<4;era++){
    const p=await frame(18+era,'C',{era})
    assert(p.measured.every((n,i)=>Math.abs(n-p.profile[i])<.001))
    await frame(18+era,'detail')
   }
   let previous=[]
   for(const [i,wear] of ['clean','used','worn'].entries()){
    await frame(22+i,'C',{wear})
    const {marks,count,sample}=await call('wear')
    console.log(wear,count,sample)
    log[wear]={count,sample}
    if(i){
     const clean=log.clean.sample
     assert.equal(clean.seed,sample.seed)
     assert(Math.abs(sample.roughness-clean.roughness-.1*sample.wear)<.001)
     assert(sample.colour.every((v,j)=>Math.abs(v-clean.colour[j]*(1+.15*sample.wear))<.001))
    }
    assert(Math.abs(count-[0,1200,3600][i])<=(i?200:0)&&previous.every(j=>marks.includes(j)))
    previous=marks
   }
   await page.evaluate(async()=>{walk.waterloo.set({sky:'Rain',minute:1260});await walk.go(57.8,58.1,0,.15);walk.update(0,true)})
   await frame(25,'R')
   assert.deepEqual((await call('wear')).marks,previous)
  }
  if(id===3){
   const opening=m=>({x:(1828.8-428.4-m)/1000,type:'large',hand:'left',swing:'in'})
   await assert.rejects(call('validate',{openings:[opening(37)]}),/margin/)
   await call('validate',{openings:[opening(38)]})
   await assert.rejects(call('validate',{openings:[opening(38),opening(39)]}),/overlap/)
   await assert.rejects(call('validate',{outline:[[0,0],[1,1],[1,0],[0,1]]}),/outline/)
   await frame(4,'C',{openings:[opening(38)]});await call('mount',{openings:[{...opening(38),x:.8128}]})
   await assert.rejects(call('fail','decode'),/decode level 1/)
   await frame(5);await frame(5,'W');same('1-C','5-C');same('2-W','5-W')
   await call('fail','cancel');await call('mount');await frame(7)
   await call('fail','late');const current=await frame(8)
   assert(current.nodes===1&&current.shapes===first.shapes&&current.groups===1)
   await call('dispose')
   await assert.rejects(call('fail','manifest'),/Invalid/)
   assert.equal((await call('stats')).groups,0)
   await call('mount');await frame(9);await call('dispose');await call('dispose')
   const s=await call('stats')
   assert(!s.groups&&!s.shapes&&!s.nodes&&!s.bindings)
   await call('mount');assert.equal((await frame(10)).shapes,first.shapes);same('1-C','10-C')
  }
  await call('dispose')
  const released=await call('stats')
  assert(!released.groups&&!released.bindings&&!released.nodes&&!released.shapes)
  log.released=released
  writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
  assert.equal(errors.length,0)
  const over=Object.keys(log.paired??{}).filter(view=>log.paired[view].timing===false)
  if(id===10&&over.length){
   console.warn('Case 10 incremental timing limit exceeded at',over.join(', '))
   process.exitCode=1
  }else console.log(profile?'PROFILE only':'PASS',id)
 }finally{
  await page?.evaluate(()=>window.walk?.shellQA?.dispose()).catch(()=>{})
  try{await browser?.close()}finally{server.kill()}
 }
 }
})
