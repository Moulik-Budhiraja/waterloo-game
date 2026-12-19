import {load} from '../../world/wishlist.mjs'
import {coverage,party} from './coverage.mjs'
import {budget} from './budget.mjs'
import town from '../../../public/assets/population.json' with {type:'json'}
const providers={consumers:load().filter(i=>i.deps.includes('perception')).map(i=>i.id),profiles:town.people.map(p=>p.id),
 roles:['town','picnic','response','care','residence','yard','porter','eng-ping','lawn','dish','fleet','duty','trail','traffic','cabins','encounter','walk','seat','train','patron','pickup','counter','steward','terrace','diner','service','phone','quest','offscreen']}
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import station from '../../world/findings/spec-perception/station.json' with {type:'json'}
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {start,stationCheck} from './live.mjs'
import {checks} from './cases.mjs'
assert(['1','2','3'].includes(process.argv[2]))
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
const config={when:'2026-10-13T13:00:00-04:00',sky:'Clear',seed:73,pose:[44,-425,-.96,.19],wait:[]}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data'),url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  page.on('console',m=>{if(['error','log'].includes(m.type()))console.log(m.text().slice(0,400))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(config.when),report:null}}))
  await page.addInitScript(prime,config)
  async function arrival(){
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
   return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  console.log(await page.evaluate(settle,config))
  }
  const extra=+process.argv[2]>=2?['6','6-away','6-none','7','8']:[]
  if(+process.argv[2]===3)extra.push('9','10','11','11N')
  for(const n of [1,2,3,5,4,...extra]){
   if(n===1||typeof n==='string'){
    if(n!==1)await page.evaluate(()=>localStorage.clear())
    await arrival()
   }
   if(n===4||n==='11N')await page.evaluate(async()=>{
    walk.waterloo.set({sky:'Rain',minute:60})
    await walk.go(44,-425,-.96,.19);await __take.drain();walk.update(0,true);walk.render()
    if(!walk.waterloo.value.rain)throw Error('missing rain')
   })
   await page.evaluate(rows=>{
    const w=walk
    w.perception.reset()
    for(const [id,x,y,z,heading] of rows){
     const actor=w.response.residents.find(a=>a.id===id)
     Object.assign(actor,{x,z,heading})
     if(Math.abs(w.plan.floor(x,z)-y)>.001)throw Error('wrong floor '+id)
    }
    if(w.response.offer(w.p)?.act!=='push'||w.response.cases.some(c=>c.state!=='quiet'||c.holder!==c.owner))throw Error('station not ready')
    w.update(0,true);w.render()
   },station.observations[0].actors)
   async function views(stage){
    const pair=await page.evaluate(()=>{
     const q=walk.perception,pair=[],p=walk.p
     const sample={world:'waterloo',revision:0,points:[{role:'torso',x:p.x,y:p.y+1.38,z:p.z}]}
     const snapshot=()=>JSON.stringify([q.read(),q.probe('A',sample,true),q.probe('B',sample,true),walk.response.cases.map(c=>c.reports),walk.residents.service.serial('perception')])
     const before=snapshot()
     q.renderPair(()=>{walk.render();pair.push(walk.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1])
      if(before!==snapshot())throw Error('camera changed observations')})
     return pair
    })
    for(const [i,name] of ['close','wide'].entries())writeFileSync(resolve(out,n+'-'+stage+'-'+name+'.jpg'),Buffer.from(pair[i],'base64'))
   }
   if(typeof n==='string'&&+n[0]>=6&&+n[0]<=8)await page.evaluate(start,n)
   await views('reset')
   let result
   if(typeof n==='number')result=await page.evaluate(checks,n)
   else if(n==='9')result=await page.evaluate(coverage,providers)
   else if(n==='10')result=await page.evaluate(party)
   else if(n.startsWith('11')){
    result=await page.evaluate(budget,n==='11N')
    for(const [i,row] of result.entries()){
     for(const [j,data] of row.frames.entries())writeFileSync(resolve(out,n+'-'+i+'-'+j+'.png'),Buffer.from(data,'base64'))
     delete row.frames
    }
   }
   else if(n==='7')result=await page.evaluate((await import('./city.mjs')).cityCheck)
   else{
    await page.keyboard.down('e');await page.keyboard.down('e')
    const initial=await page.evaluate(stationCheck,'down')
    await page.keyboard.up('e')
    await views('queued')
    result={initial,final:await page.evaluate(stationCheck,'final')}
    if(n==='8')result.memory=await page.evaluate((await import('./memory.mjs')).memoryCheck)
   }
   console.log(n,JSON.stringify(result).slice(0,1200))
   writeFileSync(resolve(out,n+'.json'),JSON.stringify(result,null,2))
   await views('final')
   assert.deepEqual(errors,[])
  }
 }finally{await browser?.close();server.kill()}
})
