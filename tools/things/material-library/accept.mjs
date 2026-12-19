import {city,coverage,programs,normalPlay} from './city.mjs'
import {parts} from './parts.mjs'
import {recovery} from './recovery.mjs'
import {sweep,wide} from './sweep.mjs'
import {pairs,performanceCheck} from './pairs.mjs'
import {probes,marks} from './probes.mjs'
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {catalogue} from '../../../src/things/material-library/catalog.ts'
import {demo} from '../../world/demo.mjs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2]),cases=process.argv.slice(3)
mkdirSync(out,{recursive:true})
const pose=[57.8,58.1,1.438,.35]
async function start(browser,url){
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
 page.setDefaultTimeout(90000)
 const clock=Date.parse('2026-10-06T17:00:00Z')
 await page.clock.setFixedTime(new Date(clock))
 await page.route('**/conditions',route=>route.fulfill({json:{clock,report:null,stale:false}}))
 await page.addInitScript(()=>{
  let seed=713
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 })
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_'))console.log(m.text().slice(0,3000))})
 page.on('pageerror',e=>console.log(e))
 await page.goto(url)
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
 console.log(await page.evaluate(async pose=>{
  walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
  if(!await walk.go(...pose))throw Error('Destination rejected')
  walk.update(0,true);walk.render()
  window.qa=walk.materialQA
  qa.reset()
  if(!location.search.includes("city"))await qa.override({});await qa.settled();walk.render()
  const {x,y,z,blocked}=walk.info()
  return {x,y,z,blocked,camera:walk.chase.camera.position.toArray(),stats:qa.stats(),sample:qa.stats().arrays?qa.sample():null}
 },pose))
 return page
}
async function shot(page,name){
 const png=await page.evaluate(()=>{walk.render();return walk.renderer.domElement.toDataURL().split(',')[1]})
 const file=out+'/'+name+'.png'
 writeFileSync(file,Buffer.from(png,'base64'))
 if(['close','wide'].includes(name))writeFileSync(out+'/'+name+'.jpg',Buffer.from(await demo(file),'base64'))
}
async function run(page,id){
 if(id.startsWith('sweep'))await sweep(page,shot,id.endsWith('0')?0:713)
 if(id.startsWith('wide'))await wide(page,shot,id.endsWith('0')?0:713)
 if(id==='recovery')await recovery(page)
 if(id==='programs')await programs(page)
 if(id==='parts')await parts(page,shot)
 if(id==='pairs')await pairs(page,out,shot)
 if(id==='perf')await performanceCheck(page)
 if(id==='grid'){
  for(const seed of [713,0]){
   await page.evaluate(decoded=>qa.mode({decoded}),seed===0)
   for(const r of catalogue){
    const args={...r,seed}
    const counts=await page.evaluate(marks,args),correlation=await page.evaluate(probes,args)
    console.log(counts,correlation)
    assert.ok(counts.every((v,i)=>Math.abs(v-[0,7864,23593][i])<=(i?1310:0)))
    assert.ok(correlation.max<.35)
   }
  }
 }
 if(id==='map')await city(page,shot)
 if(id==='edges')await coverage(page)
 if(id==='smoke'){
  await shot(page,'close')
  await page.evaluate(()=>qa.pose('wide'));await shot(page,'wide')
  console.log(await page.evaluate(()=>qa.stats()))
 }
}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  for(const id of cases){
   if(id==='play'){await normalPlay(browser,url);continue}
   const page=await start(browser,url+(id.startsWith("city")?"&city":""))
   try{await run(page,id.replace(/^city-/,""))}catch(error){console.error(error);process.exitCode=1}finally{await page.close()}
  }
 }finally{try{await browser?.close()}finally{server.kill()}}
})
