// From the synchronized source run node tools/world/findings/spec-classifieds-and-marketplace/baseline.mjs ../probe
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
const read=name=>JSON.parse(readFileSync('public/assets/'+name+'.json'))
const m=read('campus'),people=read('population').people,adult=people.filter(p=>p.age>=18)
const out=resolve(process.argv[2])
if(out===process.cwd()||out.startsWith(process.cwd()+'/'))throw Error('Use a sibling output directory')
mkdirSync(out,{recursive:true})
const report={legacy:process.argv.includes('--legacy'),startupShaderErrors:0,captureErrors:[],survey:m.date,people:people.length,adults:adult.length,students:adult.filter(p=>p.duty==='student').length,
  areas:m.areas.filter(a=>a.type==='parking').length,banks:m.parking.length,lots:new Set(m.parking.map(b=>b.lot)).size,
  lot:m.areas.find(a=>a.lot===182399002),consumers:load().filter(x=>x.deps.includes('classifieds-and-marketplace')).map(x=>x.id),views:[]}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  page.on('pageerror',console.error)
  let starting=true
  page.on('console',m=>{
    if(m.type()!=='error')return
    if(starting&&m.text().includes('MAX_TEXTURE_IMAGE_UNITS(16)'))report.startupShaderErrors++
    else report.captureErrors.push(m.text().slice(0,250))
  })
  const date=new Date('2026-04-24T16:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(()=>{walk.freeze();walk.clockQA.pin(Date.parse('2026-04-24T16:00:00Z'),'Clear')})
  if(report.legacy)await page.evaluate(async()=>{
    walk.renderer.shadowMap.enabled=false
    await walk.materialQA.mode({legacy:true})
    await walk.materialQA.settled()
  })
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  starting=false
  for(const [i,pose] of [[-31.995,81.866,.471166,.18],[-32.449,80.975,.471166,.18],[-33.357,79.193,.471166,.18],[-31.995,81.866,.471166,.18]].entries()){
   const row=await page.evaluate(async ({i,pose})=>{
    if(!await walk.go(...pose))throw Error('rejected pose')
    await walk.streaming.drain()
    while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    walk.update(0,true)
    const c=walk.chase.camera
    if(i===3){
      c.position.set(-25,walk.p.y+6,80)
      c.lookAt(-33,walk.p.y+1,81);c.fov=70;c.updateProjectionMatrix();c.updateMatrixWorld(true)
    }
    walk.render()
    walk.render()
    const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info()
    const before=[calls,triangles]
    const maxUnits=walk.renderer.getContext().getParameter(walk.renderer.getContext().MAX_TEXTURE_IMAGE_UNITS)
    walk.render()
    const {year,month,day}=walk.waterloo.value
    return {maxUnits,pose,x,y,z,inside,blocked,wet,year,month,day,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,
      cash:walk.city.state.data.cash,camera:c.position.toArray(),fov:c.fov,before,after:[walk.info().calls,walk.info().triangles]}
   },{i,pose})
   report.views.push(row);console.log(row)
   await page.screenshot({path:resolve(out,i+'.jpg')})
  }
  await page.evaluate(()=>walk.city.phone())
  await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished.catch(()=>{}))))
  await page.screenshot({path:resolve(out,'home.jpg')})
  report.home=await page.locator('#phonePanel').innerText()
  await page.evaluate(()=>walk.city.listings())
  await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished.catch(()=>{}))))
  report.listings=await page.locator('#phonePanel').innerText()
  await page.screenshot({path:resolve(out,'listings.jpg')})
  console.log(report.home,report.listings)
  writeFileSync(resolve(out,'baseline.json'),JSON.stringify(report,null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
