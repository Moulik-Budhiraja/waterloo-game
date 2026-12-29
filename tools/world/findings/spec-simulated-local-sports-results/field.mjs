// From the source root, pass an existing view build and a new output directory outside source.
// The start and field1..6 stills are a 10 Hz strip. Read phone0..7 at 25 Hz.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,realpathSync} from 'node:fs'
import {chromium} from 'playwright-core'

const [root,dest]=process.argv.slice(2)
if(!root||!dest)throw Error('Pass a staged view build and a new external output directory')
const out=resolve(dest)
if(out===process.cwd()||out.startsWith(process.cwd()+sep))throw Error('Keep the recording outside source')
mkdirSync(out)
const server=spawn(process.execPath,['tools/server.mjs','--view-root',realpathSync(root)],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
 const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('View server exited')})])
 const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 const page=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:1})
 page.setDefaultTimeout(100000)
 page.on('pageerror',error=>console.error(error.message))
 const when=Date.parse('2026-10-03T17:00:00Z')
 await page.clock.setFixedTime(when)
 await page.route('**/conditions',r=>r.fulfill({json:{clock:when,report:null}}))
 await page.addInitScript(()=>{window.__take=true;let s=12345;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 new MutationObserver((_,o)=>{if(document.body?.matches('.ready')&&window.walk){walk.freeze();o.disconnect()}}).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})})
 await page.goto(url,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
 console.log('ready',await page.evaluate(async t=>{walk.freeze(true);walk.clockQA.pin(t,'Clear');walk.chase.distance=2.7
 const ok=await walk.go(-612.273,-451.815,.45477,.09)
 if(!ok)throw Error('Field pose rejected')
 walk.update(0,true);walk.render();await document.fonts.ready
 window.cameraCopy=walk.chase.camera.clone()
 return {ok,info:walk.info(),cam:cameraCopy.position.toArray(),time:walk.clockQA.live().now(),weather:walk.waterloo.choice,trace:walk.things.trace().filter(x=>JSON.stringify(x).includes('sports-rules')).slice(-3),game:!!walk.city.games}
 },when))
 const collect=async name=>{
  const info=await page.evaluate(()=>({info:walk.info(),clock:walk.clockQA.live().now().instant,rows:Array.from(document.querySelectorAll('.readout-extra'),e=>e.innerText)}))
  console.log(name,JSON.stringify(info))
  await page.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:92})
 }
 await collect('start')
 for(let i=1;i<=6;i++){
  await page.evaluate(()=>{for(let j=0;j<6;j++)walk.update(1/60);walk.render()})
  await collect('field'+i)
 }
 console.log('probe',await page.evaluate(()=>{
 const read=()=>{let n=0;const t=performance.now();for(let i=0;i<10000;i++)n+=walk.clockQA.live().now().minuteOfDay;return [n,performance.now()-t]}
 read();return Array.from({length:11},read)
 }))
 await page.evaluate(()=>{const c=walk.chase.camera;c.position.set(-600,48,-421);c.lookAt(-622.376,16.271,-472.477);c.updateMatrixWorld(true);walk.render()})
 await collect('wide')
 await page.evaluate(()=>{const c=walk.chase.camera;c.copy(cameraCopy,false);c.updateMatrixWorld(true);walk.render()})
 await collect('phone0')
 await page.keyboard.down('p')
 for(let i=1;i<=7;i++){
  if(i===2)await page.keyboard.up('p')
  if(i===7)await page.keyboard.press('Escape')
  console.log('phone',i,await page.evaluate(i=>{if(i<=6)walk.ui.seek((i-1)*40);const p=document.querySelector('#phonePanel');return [walk.ui.read().owner,p.hidden,p.getBoundingClientRect().top,p.innerText.slice(0,195)]},i))
  await collect('phone'+i)
 }
}finally{await browser?.close();server.kill()}
