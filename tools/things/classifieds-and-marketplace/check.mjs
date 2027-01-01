// From the synchronized source run node tools/things/classifieds-and-marketplace/check.mjs ../proof --legacy
// Add --only=1-3, 4, 5, 6 or one part such as 6-glass to run that alone.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {load} from '../../world/wishlist.mjs'
import {sale} from './sale.mjs'
const read=name=>JSON.parse(readFileSync('public/assets/'+name+'.json'))
const m=read('campus'),people=read('population').people,adult=people.filter(p=>p.age>=18)
const out=resolve(process.argv[2])
if(out===process.cwd()||out.startsWith(process.cwd()+'/'))throw Error('Use a sibling output directory')
mkdirSync(out,{recursive:true})
const only=process.argv.find(v=>v.startsWith('--only='))?.slice(7)
const report={legacy:process.argv.includes('--legacy'),startupShaderErrors:0,captureErrors:[],survey:m.date,people:people.length,adults:adult.length,students:adult.filter(p=>p.duty==='student').length,
  areas:m.areas.filter(a=>a.type==='parking').length,banks:m.parking.length,lots:new Set(m.parking.map(b=>b.lot)).size,
  lot:m.areas.find(a=>a.lot===182399002),consumers:load().filter(x=>x.deps.includes('classifieds-and-marketplace')).map(x=>x.id),views:[]}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const a=(condition,why)=>{if(!condition)throw Error(why)}
  const date=new Date('2026-04-24T16:00:00Z'),starting=new Set()
  async function ready(page){
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(()=>{walk.freeze();walk.clockQA.pin(Date.parse('2026-04-24T16:00:00Z'),'Clear')})
  if(report.legacy)await page.evaluate(async()=>{
    walk.renderer.shadowMap.enabled=false
    await walk.materialQA.mode({legacy:true})
    await walk.materialQA.settled()
  })
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  starting.delete(page)
  page.setDefaultTimeout(4000)
  }
  // Every scene starts from an empty save.
  async function fresh(){
  const page=await (await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})).newPage()
  starting.add(page)
  page.on('pageerror',console.error)
  page.on('console',m=>{
    if(m.type()!=='error')return
    if(starting.has(page)&&m.text().includes('MAX_TEXTURE_IMAGE_UNITS(16)'))report.startupShaderErrors++
    else report.captureErrors.push(m.text().slice(0,250))
  })
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null}}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
  await ready(page)
  return page
  }
  async function again(page){starting.add(page);await page.reload({timeout:90000});await ready(page)}
  if(!only||only==='1-3'){
  const page=await fresh()
  const run=fn=>page.evaluate(fn)
  const pause=async()=>{await page.waitForTimeout(250)}
  const panel=page.locator('#phonePanel')
  const click=async text=>{
    const b=panel.locator('div button').filter({hasText:text}).first()
    try{await b.click();await pause()}catch(e){console.log(await panel.innerText());throw e}
  }
  const input=async (name,text)=>panel.getByLabel(name).fill(text)
  const shot=async name=>{await page.screenshot({path:resolve(out,name+'.jpg')})}
  const info=async()=>console.log(await panel.innerText())
  const open=async()=>{await page.keyboard.press('p');await pause();await click('Local listings');await click('Classifieds')}
  const reset=async wide=>{
    if(report.legacy)await run(async()=>{
      walk.renderer.shadowMap.enabled=false
      await walk.materialQA.mode({legacy:true})
      await walk.materialQA.settled()
    })
    await page.evaluate(async wide=>{
      if(!walk.classifiedsQA)throw Error(JSON.stringify(walk.things.trace().filter(e=>JSON.stringify(e).includes('classifieds'))))
      const q=walk.classifiedsQA
      q.reset()
      const candidates=q.sellers()
      for(const [i,k] of ['furniture','bike','sublet','roommate','pet','job','book'].entries()){
        q.setClock(Date.parse('2026-04-24T16:00:00Z')-(6-i)*1000)
        q.seedSource(k,k==='book'?'p0003':candidates[i])
      }
      if(!await walk.go(-31.995,81.866,.471166,.18))throw Error('rejected pose')
      await walk.streaming.drain()
      while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
      walk.update(0,true)
      const c=walk.chase.camera
      if(wide){c.position.set(-25,walk.p.y+6,80);c.lookAt(-33,walk.p.y+1,81);c.fov=70}
      else c.fov=55
      c.updateProjectionMatrix();c.updateMatrixWorld(true)
      walk.render();walk.render()
    },wide)
    await open()
  }
  try{
  for(const wide of [false,true]){
    const tag=wide?'wide':'close'
    await reset(wide)
    await info();await shot(tag)
    const rows=()=>run(()=>walk.classifiedsQA.session().query().rows)
    const listings=await rows()
    a(listings.length===7&&listings[0].price===30,'book')
    await click(/^Search$/);await input('Keywords','CoUrSe BoOk');await input('Maximum','29');await click('Apply')
    a((await panel.innerText()).includes('No matching'),'ceiling')
    await click(/^Search$/);await input('Maximum','30');await click('Apply')
    await click('Course book');await click('Back')
    a((await panel.innerText()).includes('CoUrSe BoOk'),'back')
    await run(()=>walk.classifiedsQA.seedSource('furniture','player',false))
    await click('Post an ad');await click('Folding stool');await click('Publish')
    a((await rows()).length===8,'publish')
    await click('Post an ad');await click('Folding stool');await click('Publish')
    a((await rows()).length===8&&await panel.getByLabel('Price').count(),'duplicate')
    await run(()=>walk.classifiedsQA.setClient('Computer'));await click('Local listings');await click('Classifieds')
    const ids=(await rows()).map(x=>x.id)
    a(ids.length===8&&listings.every(p=>ids.includes(p.id)),'computer')
    await click('Folding stool');await click('Withdraw')
    a((await rows()).length===7,'withdraw')
    await click(/^Back$/);await click('Used laptops');a(/used laptops/i.test(await panel.innerText()),'laptop link')
    await run(()=>walk.city.listings());await click('Used phones');a(/used phones/i.test(await panel.innerText()),'phone link')
    const restart=()=>run(async()=>{walk.things.flush();walk.things.stop();await walk.things.restart();return walk.classifiedsQA?.service.save().posts.length})
    a(await restart()===8,'restart')
    a(await run(()=>walk.city.state.data.cash===45&&walk.classifiedsQA.inv.owned('player').filter(x=>x.def.kind==='folding stool').length===1),'property')
    console.log(tag,'check 1 passed')
    // REPLIES
    await reset(wide)
    for(const [name,action,msg] of [['sublet','Request viewing'],['Roommate','Enquire','Is the room available?'],['Missing','Report sighting','Dana Porter Library lot at noon, by the parked cars.'],['Carry boxes','Offer to help']]){
      await click(name);await click(action)
      if(msg)await input('Message',msg)
      await click(/^Send$/)
    }
    const results=await run(()=>{
      const q=walk.classifiedsQA,d=q.service.save(),s=q.session(),cmd=d.receipts.at(-1).command
      const original=s.submit(cmd)
      let conflict=''
      try{s.submit({...cmd,text:'Other'})}catch(e){conflict=e.message}
      q.advanceTo(q.now()+300000)
      const pet=d.posts.find(p=>p.title.startsWith('Missing'))
      const reporter=q.session(pet.author)
      if(s.detail(pet.id).state!=='open')throw Error('Pet already resolved')
      reporter.submit(reporter.command({op:'resolve',target:pet.id,expected:1}))
      const chats=q.service.save().chats
      return {conflict,original,counts:chats.map(c=>c.lines.length),unread:s.query().unread,open:s.query().rows.length,
        private:chats.every(c=>q.session('p0004').thread(c.id)===null),cash:walk.city.state.data.cash}
    })
    console.log(tag,results)
    a(results.unread===4&&results.open===6&&results.private&&results.cash===45&&results.conflict==='Conflict'&&results.counts.join()==='2,2,2,2','replies')
    await click('My ads');await click('sublet');await shot(tag+'-reply')
    await click('Back');await click('sublet');await click('Back')
    a(await run(()=>walk.classifiedsQA.session().query().unread===3),'read')
    await reset(wide)
    await click('Course book');await click('Enquire')
    await input('Message','Discard this');await page.keyboard.press('Escape');await pause()
    await click('Enquire')
    a(await panel.getByLabel('Message').inputValue()==='','discard')
    await input('Message','é'.repeat(401));await page.keyboard.press('Enter');await pause()
    a(await run(()=>!walk.classifiedsQA.service.save().chats.length),'401')
    await input('Message','é'.repeat(400))
    const result=await run(()=>{
      const q=walk.classifiedsQA,s=q.session(),target=s.query().rows[0].id
      const command=s.command({op:'send',target,expected:1,intent:'question',text:s.draft(target)})
      const before=q.counters().used
      const h=s.prepare(command)
      q.setRoute(1)
      let reason=''
      try{h.finish()}catch(e){reason=e.message}
      const admission=q.eventLog().filter(e=>e.bytes).at(-1)
      const encoded=new TextEncoder().encode(JSON.stringify(admission.req)+JSON.stringify(admission.result)).length
      const used=q.counters().used-before
      const bars=q.network.status().bars
      q.setRoute(4);q.setEndpoint('p0003',false)
      return {reason,used,encoded,bars,draft:s.draft(target).length,chats:q.service.save().chats.length}
    })
    console.log(tag,result)
    a(result.reason&&result.used===result.encoded&&result.bars===1&&result.draft===400&&!result.chats,'interruption')
    await click(/^Send$/)
    a(await run(()=>{
      const q=walk.classifiedsQA
      if(q.service.save().chats[0].lines[0].delivered)return false
      q.setEndpoint('p0003',true);q.setEndpoint('p0003',true)
      return q.eventLog().filter(e=>e.type==='messageDelivered').length===1
    }),'delivery')
    await click('My ads');await click('Course book');await shot(tag+'-delivery')
    await run(()=>{window.oldRead=walk.classifiedsQA.connect().page()})
    await page.keyboard.press('p');await pause();await open()
    a(await run(()=>{try{oldRead.finish();return false}catch{return true}}),'stale read')
    await run(()=>{window.oldService=walk.classifiedsQA.service;window.oldRead=walk.classifiedsQA.connect().page()})
    await restart()
    a(await run(()=>oldService.count()===0&&walk.classifiedsQA.service.save().chats[0].lines.length===1),'handle leak')
    await run(()=>walk.city.listings())
    a(await panel.locator('div button').filter({hasText:'Classifieds'}).count()===1,'duplicate link')
    console.log(tag,'checks 2 and 3 passed')
  }
  }catch(error){await info();await shot('failure');throw error}
  await page.context().close()
  }
  if(only!=='1-3'){
    const failures=await sale({fresh,again,only,say:console.log,shot:(page,name)=>page.screenshot({path:resolve(out,name+'.jpg')})})
    a(!failures.length,failures.join('\n'))
  }
  const ours=report.captureErrors.filter(s=>s.includes('classifieds-and-marketplace'))
  console.log(report.startupShaderErrors,report.captureErrors.length,ours.slice(0,3))
  a(!ours.length,'classifieds errors')
  writeFileSync(resolve(out,'report.json'),JSON.stringify(report,null,2))
 }finally{try{await browser?.close()}finally{server.kill()}}
})
