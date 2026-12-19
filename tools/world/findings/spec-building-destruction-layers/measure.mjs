// From synchronized source, pass an existing output directory outside source.
// Record only the current house, with no candidate geometry or damage applied.
import {readFileSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'

const out=resolve(process.argv[2])
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const target=blocks.find(b=>b.id===222365343)
const counts=Object.fromEntries(Object.entries(Object.groupBy(blocks,b=>b.city?.style??'unknown')).sort().map(([k,v])=>[k,v.length]))
const result={target,rows:blocks.length,unique:new Set(blocks.map(b=>b.id)).size,counts,
 consumers:load().filter(i=>i.deps.includes('building-destruction-layers')).map(i=>i.id).sort(),views:[]}
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,timezoneId:'America/Toronto'})
  page.on('pageerror',e=>console.error(e))
  const date='2026-10-06T17:00:00Z'
  await page.clock.setFixedTime(new Date(date))
  await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(date),report:null,stale:false}}))
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  result.ground=await page.evaluate(async target=>{
   const {freeze,controls,waterloo,go,update,render,phys,arch}=walk
   freeze();controls.clear();waterloo.set({sky:'Clear',minute:780})
   if(!await go(-243.36,556.05,-.6246,-.08))throw Error('travel failed')
   await document.fonts.ready
   update(0,true);render()
   if(![...arch.live.keys()].some(l=>l.b.id===target.id))throw Error('missing dwelling')
   return {corners:target.p.map(([x,z])=>phys.height(x,z)),local:waterloo.value}
  },target)
  for(const view of ['C','W','F','C2']){
   const {image,...data}=await page.evaluate(view=>{
    const {chase,render,renderer,info}=walk
    const cam=chase.camera,saved=cam.clone()
    try{
     if(view==='W'){cam.position.set(-260,27,566);cam.lookAt(-236.3,7,546.29)}
     if(view==='F'){cam.position.set(-243.36,202,556.05);cam.rotation.set(-Math.PI/2,-.6246,0,'YXZ')}
     cam.updateMatrixWorld();render()
     return {view,eye:cam.position.toArray(),fov:cam.fov,stats:info(),image:renderer.domElement.toDataURL('image/jpeg',.94)}
    }finally{cam.copy(saved)}
   },view)
   result.views.push(data)
   writeFileSync(resolve(out,view+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
  }
  console.log(JSON.stringify(result))
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
 }finally{
  try{await browser?.close()}finally{
   if(server.exitCode===null&&server.signalCode===null){const stop=once(server,'exit');server.kill();await stop}
  }
 }
})
