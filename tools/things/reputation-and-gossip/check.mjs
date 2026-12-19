import {isCatalog,catalogSource} from '../feature-modules/catalog.mjs'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'

import assert from 'node:assert/strict'

import {pack} from '../world-streaming/pack.mjs'
const root=resolve(process.argv[3],'assets-stage')
pack(root)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--disable-breakpad']})
try {
const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
const errors=[];page.on("console",m=>{if(m.type()==="error"){console.error(m.text());errors.push(m.text())}});page.on("pageerror",e=>{console.error(e);errors.push(String(e))})
await page.route('**/*',r=>{
 const u=new URL(r.request().url()),path=u.pathname
 if(u.hostname!=='127.0.0.1'||path.includes('..'))return r.abort()
 const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
 if(path==='/')return send(read('index.html').replace('<script type="module"',`<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/","three/":"/three/"}}</script><script type="module"`),'text/html')
 if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css'),'text/css')
 if(path==='/main.js'||path.endsWith('.ts')){
  const f=path==='/main.js'?'src/main.ts':'src'+path
  const source=f
  return send(stripTypeScriptTypes((isCatalog(source)?catalogSource():read(source)).replace(/import '.+\.css'/g,''),{mode:'transform'}))
 }
 if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
 if(path.endsWith('.woff2')){
  const [,face,wt]=path.match(/assets\/(.+)-(\d+)/)
  return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'})
 }
 if(existsSync(root+path))return r.fulfill({path:root+path})
 return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
})
const cfg={when:'2026-10-13T13:00:00-04:00',seed:73,sky:'Clear',pose:[44,-425,-.96,.19],wait:[]}
await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(cfg.when),report:null}}))
await page.addInitScript(c=>{
 let seed=c.seed
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 Date.now=()=>Date.parse(c.when)
 window.__take={drain:async()=>{await document.fonts.ready;await Promise.all(walk.terrain.pending.values())}}
},cfg)
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
assert(['1','2','3'].includes(process.argv[2]))
const extra=Number(process.argv[2])>=2?['staff','anonymous','retry','interrupt','floor','removed','skip','reload','feed','block']:[]
for(const variant of [...extra,'key','touch','repeat','cancel','speech','early','late','pane','ambient']){
 if(process.argv[4]&&!process.argv.slice(4).includes(variant))continue
 console.log(variant)
 await page.goto('http://127.0.0.1/?qa')
 await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent);return window.walk?.things.ready&&document.body.classList.contains('ready')},null,{timeout:125000})
 console.log('ready')
 console.log(await page.evaluate(settle,cfg))
 await page.evaluate(({rows,variant})=>{
  const w=walk,q=window.q=w.gossipQA
  q.reset()
  for(const [id,x,z,heading] of rows)Object.assign(w.response.residents.find(b=>b.id===id),{x,z,heading})
  w.update(0,true);if(variant!=='ambient')q.pin();q.capture()
  if(w.response.cases.some(c=>c.state!=='quiet'||c.owner.trust||c.holder!==c.owner)||w.response.offer(w.p)?.act!=='push'||q.occurrence())throw Error('Station not ready')
 },{rows:station.actors,variant})
 async function pair(stage){
  const views=await page.evaluate(()=>{
   const c=walk.chase.camera,old=c.clone(),trace=JSON.stringify(q.trace())
   const capture=()=>{q.capture();if(trace!==JSON.stringify(q.trace()))throw Error('Render changed trace');return walk.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
   try{
    const follow=capture()
    c.position.set(44,11.341439,-417);c.lookAt(49,7.341439,-428);c.updateMatrixWorld()
    return [follow,capture()]
   }finally{c.copy(old);c.updateMatrixWorld();q.capture()}
  })
  views.forEach((v,i)=>writeFileSync(resolve(out,variant+'-'+stage+'-'+(i?'wide':'close')+'.jpg'),Buffer.from(v,'base64')))
 }
 await pair('reset')
 if(extra.includes(variant)){
  await overnight(page,variant,pair,cfg)
  await page.evaluate(()=>localStorage.clear())
  assert.deepEqual(errors,[])
  continue
 }
 const step=ms=>page.evaluate(ms=>walk.update(ms/1000),ms)
 if(variant==='touch')await page.locator('#act').tap({timeout:5000})
 else if(variant!=='cancel')await page.keyboard.down('e')
 else await page.keyboard.press('Escape')
 if(variant!=='cancel'&&variant!=='touch')assert.equal(await page.evaluate(()=>q.occurrence()),1)
 if(variant==='repeat'){await step(20);await page.keyboard.down('e');await step(20)}
 else await step(40)
 await page.keyboard.up('e');await step(10)
 const state=await page.evaluate(()=>{
  const c=walk.response.cases[0]
  return {state:c.state,trust:c.owner.trust,bag:c.owner===c.holder,reports:c.reports.length,actors:q.actors(),...q.trace()}
 })
 console.log(JSON.stringify(state))
 await pair('result')
 assert(state.bag)
 if(variant==='cancel'){
  assert.equal(state.stories.length+state.reports,0);assert.equal(state.trust,0)
 }else{
  assert.equal(state.state,'queued');assert.equal(state.trust,-1);assert.equal(state.stories.length,1)
  const direct=await page.evaluate(()=>['A','B'].map(k=>{
   const id=q.actors()[k],a=q.trace().stories[0].accounts.find(a=>a.person===id)
   return walk.perception.installed.account(id,a.handle,['visible','heard'])
  }))
  assert.equal(direct[0].visible.action,'shove')
  assert.equal(direct[1].visible,undefined)
  assert.equal(direct[1].heard.kind,'impact')
  assert.equal(direct[1].heard.subtype,undefined)
  const story=state.stories[0]
  for(const [name,kind] of [['A','contact'],['B','impact'],['owner10','participant'],['player','participant']])
   assert.equal(story.accounts.find(a=>a.person===(state.actors[name]??name))?.kind,kind)
 }
 if(['speech','early','late','pane'].includes(variant)){
  const advance=async ms=>page.evaluate(ms=>{q.advance(ms);walk.update(0,true);q.capture();return q.inspect()},ms)
  const count=t=>t.stories[0].statements.length
  await advance(1000)
  assert(await page.evaluate(pane=>{q.pane(pane);return q.turn()},variant==='pane'))
  const phrase=await advance(1500)
  assert(phrase.active[0].spoken&&phrase.active[0].voice)
  assert.equal(phrase.active[0].words,variant!=='pane')
  assert.equal(count(await advance(1999)),0)
  if(variant==='early')assert(await page.evaluate(()=>q.cancel()))
  const end=await advance(2000)
  assert.equal(count(end),['early','pane'].includes(variant)?0:1)
  if(variant==='late'){await advance(2001);assert(await page.evaluate(()=>q.cancel()))}
  if(variant==='speech'){
   assert.match(await page.locator('#routeHint').innerText(),/I saw someone shove/)
   await page.screenshot({path:resolve(out,'spoken.jpg'),quality:93})
  }
  const released=await advance(2700)
  assert.equal(released.active.length,0)
  assert.equal(count(released),count(end))
  await pair('release')
  if(variant==='speech'){
   const [s]=end.stories[0].statements
   assert.equal(s.from,state.actors.A);assert.equal(s.to,'player')
   assert.equal(s.learned-end.stories[0].instant,2000)
   assert.deepEqual(await page.evaluate(s=>[q.replay(s),q.replay(s)],s),['duplicate','duplicate'])
   assert.equal(count(await advance(2701)),1)
  }
  if(variant==='pane'){
   await advance(3000)
   assert(await page.evaluate(()=>{q.pane(false);return q.turn()}))
   await advance(3500)
   assert.equal(count(await advance(4000)),1)
   await pair('clear')
   await advance(5000)
   assert.equal(await page.evaluate(()=>q.withdraw()),'committed')
   const corrected=await advance(5000)
   const [s]=corrected.stories[0].statements
   assert(s.correction&&s.withdrawn===s.learned+1000)
   assert.deepEqual(corrected.stories[0].accounts,state.stories[0].accounts)
   await page.evaluate(()=>{walk.update(0,true);q.capture()})
   assert.match(await page.locator('#routeHint').innerText(),/take back/)
   await pair('withdrawn')
  }
 }
 if(variant==='ambient'){
  const result=await page.evaluate(()=>{
   for(let i=0;i<140;i++)walk.update(.02)
   walk.render()
   return {trace:q.trace(),caption:walk.city.hint.innerText}
  })
  assert.equal(result.trace.stories[0].statements.length,1)
  assert.equal(result.trace.active.length,0)
  assert.match(result.caption,/I saw someone shove/)
  await pair('ambient')
  await page.screenshot({path:resolve(out,'ambient.jpg'),quality:94})
 }
 await page.evaluate(()=>localStorage.clear())
 assert.deepEqual(errors,[])
}
}finally{await browser.close()}
import {settle} from '../../../src/things/capture-harness/browser.mjs'
import {resolve} from 'node:path'
import {writeFileSync,mkdirSync} from 'node:fs'
import station from '../../world/findings/spec-reputation-and-gossip/station.json' with {type:'json'}

async function overnight(page,variant,pair,cfg){
 const base=Date.parse('2026-10-13T17:00:00Z'),minute=60000
 const floor=['floor','removed','skip','reload'].includes(variant),feed=['feed','block'].includes(variant)
 const mode=floor?'floor':feed?'feed':'staff'
 const run=ms=>page.evaluate(ms=>q.run(ms),ms)
 const view=()=>page.evaluate(()=>q.transport())
 const skip=async(ms,interrupt=ms)=>{
  const receipt=await page.evaluate(([ms,end])=>q.skip(ms,end),[ms,interrupt])
  assert.equal(receipt.reached,base+interrupt,JSON.stringify(receipt).slice(0,500))
  assert.equal(receipt.status,ms===interrupt?'complete':'interrupted')
  return view()
 }
 async function restart(){
  await page.evaluate(async()=>{
   const old=q
   await old.restart()
   window.q=walk.gossipQA;q.pin()
   if(!walk.things.ready||old.revoke()!=='disposed')throw Error('Stale generation')
   walk.things.flush()
  })
  // Exercise durable storage in a fresh document and reload the streamed station.
  await page.reload()
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready'),null,{timeout:125000})
  await page.evaluate(settle,cfg)
  await page.evaluate(rows=>{
   window.q=walk.gossipQA
   for(const [id,x,z,heading] of rows)Object.assign(walk.response.residents.find(b=>b.id===id),{x,z,heading})
   walk.update(0,true);q.pin();q.capture()
  },station.actors)
 }
 const opinion=(id,g)=>page.evaluate(([id,g])=>q.opinion(q.people[id],g),[id,g])
 const stories=id=>page.evaluate(id=>q.news(q.people[id]),id)
 const at=floor?584*minute:0
 assert.equal((await view()).now,base)
 await run(at)
 assert.equal(await page.evaluate(([mode,variant])=>{
  q.roster(mode,false,variant==='block')
  return q.incident(mode==='staff'?'robbery':'fight',variant!=='anonymous')
 },[mode,variant]),'committed')
 const send=floor?585*minute:feed?15*minute:0
 const reserved=await run(send)
 assert.equal(reserved.drafts[0]?.start,base+send,JSON.stringify(reserved).slice(-1200))
 assert.equal((await run(send+250)).drafts[0].stage,'typing')
 assert.equal((await run(send+1068)).drafts[0].stage,'ready')
 const accepted=await run(send+2052)
 assert.equal(accepted.sends[0].at,base+send+2052)
 assert.equal(accepted.accounts.length,1)
 await pair('sent')
 if(floor){
  if(variant==='reload')await restart()
  const next=variant==='skip'?skip:run
  const morning=1080*minute
  assert.equal((await next(morning+1729)).accounts.length,1)
  assert.equal((await next(morning+1730)).accounts.length,2)
  const [story]=await stories('Ivo')
  assert.equal(story.place,'Bar door');assert.equal(story.depth,1)
  assert.equal(story.source,await page.evaluate(()=>q.people.Nora))
  assert.equal(story.learned,base+morning+1730)
  assert.equal((await opinion('Ivo','floor')).points,-4)
  for(const id of ['Maya','Bea'])assert.deepEqual(await stories(id),[])
  await pair('breakfast')
  await next(morning+minute)
  const removed=variant==='removed'
  assert.equal(await page.evaluate(remove=>{
   if(remove)q.roster('floor',true)
   q.device(q.people.Maya,{online:true})
   return q.open(q.people.Maya)
  },removed),!removed)
  await next(morning+minute+1730)
  assert.equal((await stories('Maya')).length,removed?0:1)
  if(!removed)assert.equal((await stories('Maya'))[0].learned,base+morning+minute+1730)
  await pair('reconnect')
 }else if(feed){
  const first=await run(30*minute+1730)
  assert.equal(first.inbox.length,1);assert.equal(first.inbox[0].read,base+30*minute+1730)
  assert.deepEqual(await stories('Bea'),[])
  assert.equal(await page.evaluate(()=>q.read(q.transport().sends[0].key,q.people.Ivo)),'duplicate')
  await pair('view')
  const team=await run(60*minute+1730)
  assert.equal(team.sends[1].at,base+45*minute+2052)
  assert.equal((await stories('Maya'))[0].learned,base+60*minute+1730)
  assert.equal((await opinion('Maya','team')).points,-2)
  await pair('team')
  const work=await run(90*minute+1730)
  if(variant==='block'){assert.deepEqual(await stories('Bea'),[]);assert.equal(work.sends.length,2)}
  else{
   assert.equal(work.sends[2].at,base+75*minute+2052)
   assert.equal((await stories('Bea'))[0].learned,base+90*minute+1730)
   assert.equal((await opinion('Bea','workplace')).points,-2)
   assert.deepEqual(await page.evaluate(()=>[q.conversation(q.people.Bea,q.people.extra,'',true),
    q.conversation(q.people.Ivo,q.people.Nora,'',true)]),[false,false])
  }
  await pair('work')
  await run(91*minute)
  assert.equal(await page.evaluate(()=>q.revoke()),'committed')
  for(const [id,g] of [['Ivo','team'],['Maya','team'],['Bea','workplace']]){
   assert.equal((await opinion(id,g)).points,0)
   if(variant!=='block'||id!=='Bea')assert.equal((await stories(id))[0].act,'fight')
  }
  await pair('revoked')
 }else if(variant==='interrupt'){
  const s=await skip(5000,3000)
  assert.equal(s.inbox.length,1);assert.equal(s.inbox[0].read,undefined)
  assert.equal(s.accounts.length,1)
  await pair('interrupted')
 }else{
  assert.equal((await run(3781)).accounts.length,1)
  if(variant==='retry')await page.evaluate(()=>q.storageFault())
  assert.equal((await run(3782)).accounts.length,2)
  if(variant==='retry'){
   assert(await page.evaluate(()=>{const count=q.storageFault(false);walk.things.flush();return count}))
   for(let j=0;j<2;j++){
    await restart()
    const s=await view()
    assert.equal(s.inbox.length,1);assert.equal(s.inbox[0].read,base+3782)
    assert.equal((await opinion('Bea','staff')).reasons.length,1)
    await pair('restart'+j)
   }
  }
  await run(4000)
  const results=await page.evaluate(()=>[false,true].map(mask=>{
   const id=q.people.Bea,subject=q.matchInputs(id,mask)
   return [subject,q.opinion(id,'staff',subject).band,q.opinion(id,'other',subject).points]
  }))
  assert.deepEqual(results,[[variant==='anonymous'?null:'player',variant==='anonymous'?'ordinary':'wary',0],[null,'ordinary',0]])
  await pair('recognition')
  if(variant==='staff')for(const [ms,points] of [[86400000-1,-4],[86400000,-2],[604800000-1,-2],[604800000,0]]){
   await run(ms)
   assert.equal((await opinion('Bea','staff')).points,points)
   await pair('age'+ms)
  }
 }
 console.log('passed',variant)
}
