import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {withViewBuild} from '../../build.mjs'

const [folder,mode='stock',stage]=process.argv.slice(2),out=resolve(folder)
mkdirSync(out,{recursive:true})
const id='ladders-and-fire-escapes',yaw=-2.645226
const cameras=[{id:'C'},...[[172.7674,42,-355.9527,.32],[168.9575,48,-362.9872,.54],[150,100,-398,.84]]
 .map(([x,y,z,pitch],i)=>({id:'RWF'[i],at:[x,y,z],angles:[yaw,pitch]}))]
const config={when:'2026-10-06T13:00:00-04:00',sky:'Clear',seed:17,pose:[168.9575,-362.9872,yaw,.15],cameras,wait:[]}
async function check(root){
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',args:['--js-flags=--max-old-space-size=1280','--disable-background-networking','--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA',hasTouch:mode==='touch'})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,600))}})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('crash',()=>console.error('Renderer crashed'))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(config.when),report:null}}))
  await page.addInitScript(prime,config)
  page.setDefaultTimeout(115000)
  await page.goto(url)
  console.log('navigated')
  await page.waitForFunction(()=>{
   if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&document.body.classList.contains('ready')
  })
  console.log('ready')
  console.log(await page.evaluate(settle,config))
  const session=await page.context().newCDPSession(page)
  const collect=()=>session.send('HeapProfiler.collectGarbage')
  await collect()
  async function snap(label,views=cameras){
   await collect()
   for(const view of views){
    const {png,...counts}=await page.evaluate(draw,{view,tick:0})
    const path=join(out,label+'-'+view.id)
    if(png)writeFileSync(path+'.png',Buffer.from(png,'base64'))
    else await page.screenshot({path:path+'.jpg',quality:96})
    console.log(label,view.id,counts)
    if(errors.length)throw Error(errors[0].slice(0,900))
   }
  }
  if(mode==='stock')return await snap('stock')
  const prepare=async params=>{
   await page.evaluate(async({id,params})=>{
    walk.controls.clear()
    await capture.prepare({[id]:params},17)
    await capture.ready([id+'/ready'])
    await __take.drain()
   },{id,params})
  }
  await prepare({hatch:mode==='hatch'})
  if(!['variants','travel','touch'].includes(mode))await snap('rest')
  if(mode==='cost'){
   for(const level of [0,1,2,-1]){
    console.log('ledger',level,await page.evaluate(l=>window.ladderQA.cluster(l),level))
    await snap('level'+level)
   }
   return
  }
  const tick=async(n)=>{
   let state
   while(n>0){
    const steps=Math.min(n,30);n-=steps
    state=await page.evaluate(n=>{
   for(let i=0;i<n;i++)__take.advance(++window.ladderQA.tick)
   return window.ladderQA.observe()
    },steps)
   }
   return state
  }
  const keys=async(down,...names)=>{for(const key of names)await page.keyboard[down?'down':'up'](key)}
  const record=async(label,n)=>{
   const state=await tick(n)
   writeFileSync(join(out,label+'.json'),JSON.stringify(state))
   console.log(label,state.height,state.phase,state.events.map(e=>e.name+'@'+e.time.toFixed(3)).join(' '))
   return state
  }
  if(mode==='variants'){
   for(const [label,options] of [['pane',{barrier:'pane'}],['door',{barrier:'door'}],['reverse',{reverse:true}],['clear',{}]]){
    await prepare(options);await keys(true,'e');await tick(3);await keys(false,'e');await record(label,57)
   }
   for(const n of [6,12]){
    await prepare({});await keys(true,'w');await tick(n);await keys(false,'w');await record('release-'+n,60-n)
   }
   await prepare({});await keys(true,'w');await tick(90);await page.evaluate(()=>ladderQA.damage(4))
   await record('broken',150);await keys(false,'w');await keys(true,'Space');await tick(3);await keys(false,'Space')
   await record('landed',87);await page.evaluate(()=>ladderQA.damage(4,false));await record('repaired',1)
   return
  }
  if(mode==='travel'){
   for(const hatch of [false,true]){
    await prepare({above:true,hatch});await keys(true,'e');await tick(3);await keys(false,'e');await tick(15)
    await keys(true,'Shift','s');await tick(42)
    if(hatch)console.log('close attempt',await page.evaluate(()=>ladderQA.operate(false)))
    await record(hatch?'through':'descent',96);await keys(false,'Shift','s')
   }
   await prepare({});await keys(true,'Shift','w');await record('fast',216);await keys(false,'Shift','w')
   await prepare({hatch:true,locked:true});await keys(true,'w');await record('locked',240)
   await page.evaluate(()=>ladderQA.lock(false));await keys(false,'w');await tick(6);await keys(true,'w')
   await record('unlocked',90);await keys(false,'w')
   return
  }
  if(mode==='touch'){
   await page.evaluate(()=>Object.assign(walk.controls,{touching:true,stickY:1,sprint:true})&&true)
   await record('touch',216);return
  }
  await keys(true,'w')
  for(const n of mode==='hatch'?[9,18,54,164,173,197,215,447]:[9,18,54,396]){
   const state=await tick(n-(await page.evaluate(()=>window.ladderQA.tick)))
   writeFileSync(join(out,n+'.json'),JSON.stringify(state))
   console.log(n,state.height,state.phase,state.events.map(e=>e.name+'@'+e.time.toFixed(3)))
   await snap('at-'+n,cameras.slice(0,3))
  }
  await keys(false,'w')
 }finally{await browser?.close();server.kill()}
}
if(stage)await check(resolve(stage))
else await withViewBuild(out,check)
