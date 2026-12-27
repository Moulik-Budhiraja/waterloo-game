import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const args=process.argv.slice(2),n=Number(args[args.indexOf('--case')+1]),out=resolve(args[args.indexOf('--out')+1])
assert([1,2,3].includes(n)&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const failure=[]
  for(const which of (args.includes('--all')?[1,2,3]:[n])){
  console.log('Case',which)
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.setDefaultTimeout(90000)
  try{
  const errors=[]
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(['warning','error'].includes(m.type())){
   if(m.type()==='error')errors.push(m.text().slice(0,450))
   if(errors.length<3)console.log(m.text().slice(0,450))
  }})
  const clock=Date.parse('2026-10-06T17:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let seed=37
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  })
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  await page.evaluate(async legacy=>{
   walk.freeze();walk.audioQA.record();walk.waterloo.set({sky:'Clear',minute:780})
   if(legacy)await walk.materialQA.mode({legacy:true})
   await walk.materialQA.settled()
   const l=walk.plan.layouts.find(l=>l.b.ref==='C2')
   await walk.go(...l.origin,l.yaw,.13)
  },args.includes('--legacy'))
  async function enter(h=false,reload=false){
   const info=await page.evaluate(async([h,reload])=>{
    const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='C2')
    if(reload){const old=w.rooms.active;w.rooms.enter();if(w.rooms.live.has(l))w.rooms.unload(old)}
    const r=w.rooms.load(l,0)
    w.rooms.enter(r);await r.ready
    const [x,z]=r.world(...(h?[-52.92,-13.25]:[-64,15])),yaw=h?.463022:3.604615
    w.p.teleport(x,r.y,z,yaw);w.chase.place(yaw,h?.12:.15)
    w.update(0,true);await labQA.ready();await w.materialQA.settled();w.render()
    return w.info()
   },[h,reload])
   console.log('start',info)
   assert(!info.blocked&&!info.wet)
  }
  const observe=()=>page.evaluate(()=>labQA.observe())
  const prepare=opts=>page.evaluate(opts=>labQA.prepare(opts),opts)
  const ready=()=>page.evaluate(()=>labQA.ready())
  async function views(name,h=false){
   for(const wide of [false,true]){
    const file=join(out,name+(wide?'-wide':'-chase'))
    const stats=await page.evaluate(({wide,h})=>{
     const w=walk,r=w.rooms.active,c=w.chase.camera
     if(wide){
      const point=([x,y,z])=>{const [a,b]=r.world(x,z);return [a,y+r.y,b]}
      c.position.set(...point(h?[-52.1,2.89,-14.85]:[-61,3.10,14]))
      c.lookAt(...point(h?[-53,1.1,-17.55]:[-64,1.1,18]))
     }
     w.render()
     return {sound:w.audioQA.trace(),info:w.info(),matrix:c.matrixWorld.toArray(),projection:c.projectionMatrix.toArray(),...labQA.observe()}
    },{wide,h})
    const {keys,png}=await page.evaluate(()=>labQA.mask())
    writeFileSync(file+'-mask.png',Buffer.from(png,'base64'))
    writeFileSync(file+'.json',JSON.stringify({...stats,keys}))
    await page.screenshot({path:file+'.png'})
    await page.evaluate(()=>{walk.update(0,true);walk.render()})
   }
  }
  await enter()
  await views('D'+which)
  const before=await observe()
  assert.equal(before.stations.length,5)
  assert.equal(before.groups,1)
  if(which===1){
   await enter(true);await views('H',true)
   await enter(false,true);await views('reload')
   const after=await observe()
   assert(after.published>before.published&&after.groups===1)
   assert.deepEqual(after.stations,before.stations)
  }else if(which===2){
   for(const fixture of ['wet','ducted','filtered','sink','eyewash','shower','electronics']){
    await prepare({fixture});await ready()
    const {stations}=await observe(),p=stations[0]
    assert.equal(p.model,fixture)
    if(fixture==='wet'){
     assert.equal(p.parts.filter(id=>id.startsWith('bottle')).length,11)
     assert(p.parts.includes('gas')&&p.parts.includes('water'))
    }
    if(['ducted','filtered'].includes(fixture))assert.equal(p.parts.filter(id=>id.startsWith('stand')).length,4)
    if(fixture==='eyewash')assert.equal(p.parts.filter(id=>id.startsWith('head')).length,2)
    if(fixture==='electronics')assert(['scope','generator','supply','meter'].every(id=>p.parts.includes(id)))
    console.log(fixture,p.cost,p.parts)
    await views(fixture)
   }
  }else{
   const results=await page.evaluate(()=>{
    const request={city:'Waterloo',building:'C2',level:0,room:'060',height:2.6,polygon:[[-3,-2.5],[3,-2.5],[3,2.5],[-3,2.5]],doors:[{x:0,z:2.5,w:1.2,d:.1}],windows:[],holes:[],inventory:[],forbidden:[],date:'2026-12-26',seed:37}
    const plan=(use,holes=[])=>labQA.planLab({...request,use,holes}).placements
    return [plan('wet').length,plan('wet').reduce((n,p)=>n+p.bottles,0),plan('electronics').length,plan('wet',[{x:0,z:0,w:6,d:5}]).length,
     ...[0,1.599,1.6,3.199,3.2,6.399,6.4,10].map(x=>labQA.capacity(x,4))]
   })
   assert.deepEqual(results,[6,22,4,0,0,0,1,1,2,3,4,4])
   await prepare({stall:true});await page.waitForTimeout(1000);await prepare({cancel:true})
   await page.waitForTimeout(1000);await prepare({});await ready()
   assert.equal((await observe()).groups,1)
   await views('retry')
   const t=Date.now()
   await prepare({stall:true});await assert.rejects(ready(),/timed out/)
   const failed=await observe()
   console.log(results,Date.now()-t,failed.timeouts)
   assert.equal(failed.timeouts,2);assert.deepEqual(failed.stations,before.stations)
   await prepare({});await ready();await views('recovered')
  }
  writeFileSync(join(out,'errors-'+which+'.json'),JSON.stringify(errors))
  assert.deepEqual(errors,[])
  }catch(e){console.error(e);failure.push(which)}finally{await page.close()}
  }
  assert.deepEqual(failure,[])
 }finally{try{await browser?.close()}finally{server.kill()}}
})
