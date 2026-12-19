// From source, pass a fresh existing output folder outside source.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'
if(!process.argv[2])throw Error('Pass an output folder')
const out=resolve(process.argv[2])
const consumers=load().filter(i=>i.deps.includes('lecture-hall-kit')).map(i=>i.id).sort()
const {davisWorld,hallZ}=await import('../../../../src/davis-plan.ts')
const {plan,where}=await import('../../../../tests/world.mjs')
const {floor}=await import('../../../../tests/routes.mjs')
const {sightlines}=await import('../../../survey/sight.mjs')
const counts={consumers,ev:plan.data.assembly['EV3-1'][3][0].map(r=>r.length)}
for(const ref of ['DC','MC','EV3','HH']){
 counts[ref]=sightlines(ref).filter(s=>/135[01]|206[56]|1408|1101/.test(s.owner)).map(({owner,seats,obscured})=>({owner,seats,obscured}))
}
counts.rows={}
for(const [ref,level,owners] of [['DC',1,['DC 1350']],['MC',2,['MC 2065','MC 2066']],['EV3',1,['EV3 1408']]]){
 const room=floor(where(ref),level)
 for(const id of owners){
  const matrices=[...room.items.entries].flatMap(([type,items])=>items.filter(m=>room.chairOwners.get(m)===id))
  const rows=Object.values(Object.groupBy(matrices,m=>m.elements[13].toFixed(4))).map(row=>row.length)
  const minSpacing=Math.min(...matrices.flatMap((a,i)=>matrices.slice(i+1).map(b=>Math.hypot(...[12,13,14].map(k=>a.elements[k]-b.elements[k])))))
  counts.rows[id]={rows,minSpacing,screens:room.screens.filter(s=>s.owner===id)}
 }
}
counts.syntheticHH=[8,9,10,11,12,12,13,13,14].map(n=>n*2)
counts.fixed=Object.values(counts.rows).flatMap(o=>o.rows).concat(counts.syntheticHH).reduce((s,n)=>s+n,0)
const dc=counts.rows['DC 1350'].rows.length,mc=counts.rows['MC 2065'].rows.length
const ev=counts.ev.length,hh=counts.syntheticHH.length
counts.fit={
 desks:2*dc+ev+2*hh,
 lamps:2*(dc+hh-1+2*2*(mc-1)*2+2*(ev-1)),
 leftTablets:2*mc*3,
 rays:9*(counts.fixed+counts.ev.reduce((a,b)=>a+b,0))
}
console.log(counts)
const r=floor(where('DC'),1)
const point=(x,h,z)=>{const [e,s]=davisWorld(x,hallZ+z);return [e,h+r.y,s]}
const setup={player:davisWorld(50,hallZ),eye:point(46.3,2.8,0),target:point(60.5,-.35,0)}
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,timezoneId:'America/Toronto'})
 page.on('pageerror',e=>console.error(e))
 await page.clock.setFixedTime(new Date('2026-10-06T17:00:00Z'))
 await page.addInitScript(()=>{let seed=37;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-10-06T17:00:00Z'),report:null,stale:false}}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
 const {images,data}=await page.evaluate(async({player,eye,target})=>{
 const {freeze,go,waterloo,controls,chase,renderer,update,render,info}=walk
 freeze();controls.clear();waterloo.set({sky:'Clear',minute:780})
 chase.distance=2.7
 if(!await go(...player,.463022251-Math.PI/2,.24))throw Error('go')
 await document.fonts.ready
 update(0,true)
 const cam=chase.camera,normal=cam.clone(),data={player,eye,target,weather:waterloo.value,views:{}},images={}
 for(const view of ['normal','wide','return','wideAgain']){
 cam.copy(normal)
 if(view.startsWith('wide')){cam.position.set(...eye);cam.lookAt(...target);cam.fov=70;cam.updateProjectionMatrix()}
 render()
 data.views[view]={eye:cam.position.toArray(),fov:cam.fov,info:info()}
 images[view]=renderer.domElement.toDataURL('image/png')
 }
 cam.copy(normal)
 if(images.normal!==images.return||images.wide!==images.wideAgain)throw Error('Camera restore')
 if(data.views.normal.info.inside!=='Davis Centre'||data.views.normal.info.blocked)throw Error('Wrong aisle')
 return {data,images}
 },setup)
 for(const [name,url] of Object.entries(images))writeFileSync(resolve(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
 writeFileSync(resolve(out,'baseline.json'),JSON.stringify({...counts,...data},null,2)+'\n')
 console.log(JSON.stringify(data))
 }finally{try{await browser?.close()}finally{
 if(server.exitCode===null&&server.signalCode===null){const stopped=once(server,'exit');server.kill();await stopped}
 }}
})
