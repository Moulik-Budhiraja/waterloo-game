// node tools/things/lawn-grass-system/check.mjs --case 1,2,3,9,10 --out DIR
// Milestone 1 trials of design/specs/lawn-grass-system.md. One build serves
// every trial, and each opens its own page. Leave --case out to run them all.
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'

const {values}=parseArgs({options:{case:{type:'string',default:'1,2,3,9,10'},out:{type:'string'}}})
assert(values.out,'Choose --out')
const out=values.out,chosen=values.case.split(',').map(Number)
assert(!(realpathSync(join(out,'..'))+sep).startsWith(realpathSync('.')+sep),'Choose an output directory outside source')
mkdirSync(out,{recursive:true})

const lawn=[-705,-694,0,.53],summer='2026-07-16T12:00:00-04:00',winter='2026-01-16T12:00:00-05:00'
const views=[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[-705,38,-655],angles:[0,.46]},
 {id:'macro',type:'fixed',at:[-705.6,16.78,-696.2],angles:[.25,.42]}]
const began=performance.now(),results={}
let failed=0,trial
function check(name,ok,detail=''){
 (results[trial]??=[]).push({name,ok:!!ok,detail})
 if(!ok)failed++
 console.log(((performance.now()-began)/1000).toFixed(0)+'s',ok?'ok  ':'FAIL',trial+':',name,typeof detail==='string'?detail:JSON.stringify(detail))
}
const near=(a,b,e=.001)=>Math.abs(a-b)<=e
const all=(a,b,e)=>a.length===b.length&&a.every((v,i)=>near(v,b[i],e))

const trials={
 async 1({open}){
  const {page,shots}=await open(summer,'Clear')
  await shots('lawn')
  const roots=await page.evaluate(()=>{
   const q=walk.grassQA,{surfaces}=walk.terrain.ground
   let total=0,off=0,pitch=0,unknown=0
   for(let i=-718;i<-692;i++)for(let j=-707;j<-681;j++){
    const rows=q.rootList(i,j)
    if(!rows)unknown++
    for(const r of rows??[]){total++;if(surfaces.groundAt(r.x,r.z)?.part!=='area-904')off++}
   }
   for(let i=-712;i<-698;i++)for(let j=-662;j<-648;j++)pitch+=q.rootList(i,j)?.length??0
   return {total,off,pitch,unknown,legacy:walk.grass.mesh.count}
  })
  check('roots stand only on the lawn',roots.total>50000&&!roots.off&&!roots.unknown,roots)
  check('no new blade in the pitch',!roots.pitch)
  const profiles=await page.evaluate(async()=>{
   const q=walk.grassQA,rows=[]
   for(const profile of ['fine','sport','lawn','boulevard','rough']){
    const s=q.patch({control:{profile},season:{vigour:1,stress:0},x:-704.5,z:-696.5},{jitter:.5,height:.5})
    const blades=(walk.render(),q.read(-705,-697,[0,0]))
    rows.push({profile,mean:s.mean,stated:s.blades,colour:s.colour,drawn:blades.reduce((a,b)=>a+b.share,0),
     low:Math.min(...blades.map(b=>b.height))*1000,high:Math.max(...blades.map(b=>b.height))*1000})
   }
   q.patch(null)
   return rows
  })
  const linear=hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>((v+.055)/1.055)**2.4)
  for(const [i,[height,count,hex]] of [[8,192,'567841'],[35,192,'50763e'],[80,160,'597541'],[110,144,'657941'],[180,128,'7a803e']].entries()){
   const p=profiles[i]
   check(p.profile+' height, count and midtone',near(p.mean,height)&&near(p.low,height,.1)&&near(p.high,height,.1)&&
    near(p.stated,count)&&near(p.drawn,count,.01)&&all(p.colour,linear(hex),1e-6),{low:p.low,high:p.high,drawn:p.drawn})
  }
  const edges=await page.evaluate(()=>{
   const q=walk.grassQA,wall=[[0,-1,0,1]],strip=[[0,-1,0,1],[.1,-1,.1,1]]
   return [q.edge(.005,0,1,0,.008,wall),q.edge(.004,0,1,0,.008,wall),q.edge(.05,0,1,0,.008,strip)]
  })
  check('8 mm base clears at 5 mm and is rejected at 4 mm',edges[0]&&!edges[1],edges)
  check('a base fits the 0.10 m strip with 46 mm each side',edges[2]&&near(.05-.004,.046,1e-9))
  // Blades away from the haze need faces of more than one brightness.
  const faces=await page.evaluate(v=>{
   const q=walk.grassQA,c=walk.chase.camera.clone()
   c.position.fromArray(v.at);c.rotation.set(-v.angles[1],v.angles[0],0,'YXZ')
   return q.compare([{at:c.position.toArray(),rotation:c.quaternion.toArray()}],['full']).rows[0]
  },views[2])
  check('a blade mask close up',faces.pixels>500&&faces.pixels<300000,faces)
 },
 async 2({open}){
  const {page,shots}=await open(summer,'Clear')
  for(const [water,height,count] of [[20,80,160],[12.5,72,140],[5,64,120]]){
   const s=await page.evaluate(async water=>{
    await capture.prepare({'seasonal-phenology':{march:0,september:0,liquidMm:water}},17)
    const s=walk.grassQA.patch({control:{profile:'lawn'},x:-704.5,z:-696.5},{jitter:.5,height:.5})
    walk.render()
    const blades=walk.grassQA.read(-705,-697,[0,0])
    return {...s,drawn:blades.reduce((a,b)=>a+b.share,0),tall:Math.max(...blades.map(b=>b.height))*1000}
   },water)
   check(water+' mm of water',near(s.height,height)&&near(s.blades,count)&&near(s.drawn,count,.05)&&near(s.tall,height,.1),
    {stress:s.season.stress,height:s.tall,blades:s.drawn})
  }
  // The last take left 5 mm of water, so the calendar calls for straw.
  const held=await page.evaluate(()=>{const q=walk.grassQA;q.patch(null);walk.render();return {plot:q.patch({control:{profile:'lawn'},x:-704.5,z:-696.5}).stress,...(q.patch(null),q.sample())}})
  check('until milestone 3 the lawn in play ignores the dry spell',held.plot===1&&july(held),{height:held.height,blades:held.blades})
  const wind=await page.evaluate(async()=>{
   await capture.prepare({'seasonal-phenology':{march:0,september:0,liquidMm:20}},17)
   const q=walk.grassQA
   q.patch({control:{profile:'lawn'},x:-704.5,z:-696.5},{jitter:.5,height:.5});walk.render()
   const start=walk.environmentQA.at({x:-705,y:17,z:-694}).instant
   const air=walk.windQA.sandbox(start,[]),service=air.start({base:[5,0],pulse:{origin:[-705,-694],startMs:start+4000,amplitude:1}})
   const flow=s=>{air.stepTo(start+s*1000);return [...service.batch([-705,16.385,-694],[0,0])]}
   const rows=[['calm',[0,0]],['east',[5,0]],['west',[-5,0]],...[4,4.5,6.2].map(s=>[s+' s',flow(s)])].map(([name,v])=>{
    const blades=q.read(-705,-697,v)
    return {name,v,tip:[Math.min(...blades.map(b=>b.air[0])),Math.max(...blades.map(b=>b.air[0]))].map(x=>x*1000),
     side:Math.max(...blades.map(b=>Math.hypot(b.air[1],b.air[2])))*1000,roots:JSON.stringify(blades.map(b=>b.root))}
   })
   air.dispose()
   return rows
  })
  const tips=[0,12,-12,12,23.333,12],speeds=[0,5,-5,5,9.722222,5]
  for(const [i,r] of wind.entries())check('tip in '+r.name+' air',near(r.v[0],speeds[i],1e-5)&&r.tip.every(t=>near(t,tips[i],.01))&&r.side<.01&&
   r.roots===wind[0].roots,{speed:r.v[0],tip:r.tip})
  await page.evaluate(()=>{walk.grassQA.patch(null);walk.grassQA.wind([12,0]);walk.grassQA.stepTo(1.2)})
  await shots('gust')
  await page.close()
  const snow=await open(winter,'Snow')
  const dormant=await snow.page.evaluate(()=>{
   const q=walk.grassQA,s=q.patch({control:{profile:'lawn'},x:-704.5,z:-696.5},{jitter:.5,height:.5})
   walk.render()
   const rows=[1,.56,.32,.08].map(cover=>{
    const blades=q.read(-705,-697,[0,0],0,cover)
    return {cover,height:Math.max(...blades.map(b=>b.height))*1000,roots:JSON.stringify(blades.map(b=>b.root))}
   })
   q.patch(null)
   return {height:s.height,colour:s.colour,rows,play:q.sample()}
  })
  check('dormant height',near(dormant.height,48)&&all(dormant.colour,linear8('8c805f'),1e-6),{height:dormant.height})
  check('snow leaves 0, 0, 24 and 48 mm',all(dormant.rows.map(r=>r.height),[0,0,24,48],.05)&&
   dormant.rows.every(r=>r.roots===dormant.rows[0].roots),dormant.rows.map(r=>r.height))
  check('until milestone 3 the lawn in play ignores the winter',july(dormant.play),{height:dormant.play.height,blades:dormant.play.blades})
  // The same covers through the weather, on the real lawn, as milestone 3
  // will have it and as it is played now.
  for(const [name,season,colour] of [['dormant','calendar','8c805f'],['in play',undefined,'5f7939']]){
   const melt=[]
   for(const cover of [1,.56,.32,.08]){
    const r=await snow.page.evaluate(({cover,v,season})=>{
     const q=walk.grassQA
     q.season(season);q.climate({snowDepthM:.05*cover});walk.update(0,true);walk.render()
     const c=walk.chase.camera.clone()
     c.position.fromArray(v.at);c.rotation.set(-v.angles[1],v.angles[0],0,'YXZ')
     const {colour}=q.sample(),ids=JSON.stringify(q.rootList(-706,-697))
     return {cover:walk.gfx.air.snowpack.value,colour,ids,...q.compare([{at:c.position.toArray(),rotation:c.quaternion.toArray()}],['full']).rows[0]}
    },{cover,season,v:views[2]})
    melt.push(r)
    await snow.shots(name.replace(' ','-')+'-melt-'+cover,['macro'])
   }
   check(name+': covered blades leave nothing and thin snow shows them',melt.every((r,i)=>near(r.cover,[1,.56,.32,.08][i]))&&
    !melt[0].pixels&&!melt[1].pixels&&melt[2].pixels>100&&melt[3].pixels>melt[2].pixels&&melt[3].pixels<300000,melt.map(r=>r.pixels))
   check(name+': melting changes neither colour nor roots',melt.every(r=>all(r.colour,linear8(colour),1e-6)&&r.ids===melt[0].ids))
  }
 },
 async 3({open}){
  const {page}=await open(summer,'Clear')
  const swap=await page.evaluate(async()=>{
   const q=walk.grassQA,gl=walk.renderer.getContext(),log=[]
   const image=()=>{
    for(let i=0;i<4;i++)walk.render()
    const px=new Uint8Array(960*540*4);gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,px)
    return px
   }
   const change=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)n=Math.max(n,Math.abs(a[i]-b[i]));return n}
   const ids=()=>JSON.stringify([q.rootList(-705,-697),q.rootList(-700,-690)])
   const memory=()=>({geometries:walk.renderer.info.memory.geometries,textures:walk.renderer.info.memory.textures})
   const first=image(),roots=ids(),before=memory()
   const note=async(t,s)=>{const {owners,pending,error,live}=await s;log.push({t,owners,pending,error,live})}
   await note(0,q.fault('gate'))
   await holdTo(1);await note(1,q.fault('cancel'))
   await holdTo(2);await note(2,q.fault('retry'));await q.settled()
   await holdTo(3);await note(3,q.fault('late'))
   return {log,change:change(first,image()),same:roots===ids(),before,after:memory(),
    ticket:await q.deadline([45000],0,[44999,45000]),
    pair:await q.deadline([8000,8000],2000,[7999,9999,10000,17999,18000])}
  })
  const last=swap.log.at(-1)
  check('the late blade changes nothing',last.owners===1&&!last.pending&&swap.same&&!swap.change&&
   swap.before.geometries===swap.after.geometries&&swap.before.textures===swap.after.textures,{...last,change:swap.change,before:swap.before,after:swap.after})
  const [wait,late]=swap.ticket.seen
  check('a ticket waits at 44.999 s and fails once at 45 s',wait.fails===0&&wait.pending===1&&late.fails===1&&!late.pending&&
   !wait.released&&!late.released&&/timeout/.test(late.error),swap.ticket.seen)
  check('two standalone tries end at 18 s',swap.pair.seen.map(s=>[s.calls,s.fails]).join()==='1,0,1,0,2,0,2,0,2,1'&&
   !swap.pair.timers&&!swap.pair.seen.at(-1).released,swap.pair.seen.map(s=>[s.at,s.calls,s.fails]))
  const bad=await page.evaluate(async()=>{
   const q=walk.grassQA,{surfaces}=walk.terrain.ground
   const ground=()=>JSON.stringify([surfaces.revision,surfaces.groundAt(-705,-696)])
   const refuse=fn=>{try{fn();return ''}catch(e){return e.name}}
   const before=ground()
   const level=q.at(-705,-696,'roof'),nan=refuse(()=>q.at(NaN,0)),reversed=refuse(()=>q.region([0,0,-1,1]))
   const lane=refuse(()=>q.region([0,0,NaN,1]))
   walk.render();const normal=q.stats().squares
   await q.fault('reduction');walk.render();const full=q.stats().squares
   q.reset();await q.settled();walk.render()
   return {level,nan,reversed,lane,normal,full,restored:q.stats().squares,ground:before===ground()}
  })
  check('a bad level and bad numbers are refused',bad.level.available===false&&bad.level.reason&&bad.nan==='RangeError'&&
   bad.reversed==='RangeError'&&bad.lane==='RangeError'&&bad.ground,bad)
  check('without proof every square is drawn',bad.full>bad.normal&&bad.restored===bad.normal,[bad.normal,bad.full,bad.restored])
  const again=await page.evaluate(async()=>{
   const q=walk.grassQA,memory=()=>({...walk.renderer.info.memory})
   const render=()=>{walk.update(0,true);for(let i=0;i<4;i++)walk.render()}
   render();const start={...q.stats(),...memory()}
   await q.fault('stop');await q.fault('stop');render()
   const stopped={...q.stats(),clumps:walk.grass.mesh.count}
   await q.fault('retry');await q.settled();render()
   return {start,stopped,restarted:{...q.stats(),...memory(),clumps:walk.grass.mesh.count}}
  })
  check('two stops bring the old meadow back',!again.stopped.owners&&!again.stopped.finished&&again.stopped.clumps>3000,
   {owners:again.stopped.owners,clumps:again.stopped.clumps})
  check('one generation lives after a restart',again.restarted.owners===1&&!again.restarted.pending&&!again.restarted.waiting&&
   again.restarted.subscribers===again.start.subscribers&&again.restarted.geometries===again.start.geometries&&
   again.restarted.textures===again.start.textures&&again.restarted.squares===again.start.squares,
   {geometries:[again.start.geometries,again.restarted.geometries],textures:[again.start.textures,again.restarted.textures]})
  await page.close()
  const cold=await open(summer,'Clear',{missing:true})
  const fallback=await cold.page.evaluate(async()=>{
   const q=walk.grassQA
   // The first try failed on arrival. Its gap ends on the test clock.
   await holdTo(1);const held=q.stats().pending;await holdTo(3)
   const answer=await q.settled().then(()=>'resolved',e=>String(e))
   walk.update(0,true);walk.render()
   return {answer,held,...q.stats(),clumps:walk.grass.mesh.count,ground:walk.terrain.ground.surfaces.groundAt(-705,-696)?.part}
  })
  check('a missing blade keeps the old meadow and says so',/blade/.test(fallback.answer)&&fallback.held===1&&!fallback.owners&&!fallback.finished&&
   fallback.clumps>3000&&fallback.ground==='area-904'&&cold.errors.some(e=>e.includes('lawn-grass-system')),
   {answer:fallback.answer,clumps:fallback.clumps,reported:cold.errors.filter(e=>e.includes('lawn-grass-system')).length})
 },
 async 9({open}){
  // Winter runs as milestone 3 will have it, then as it is played now.
  let take
  for(const [name,when,sky,season] of [['lawn',summer,'Clear'],['winter',winter,'Snow','calendar'],['winter-in-play',winter,'Snow']]){
   if(take?.when!==when){await take?.page.close();take={when,...await open(when,sky)}}
   const {page,cameras}=take
   await page.evaluate(season=>walk.grassQA.season(season),season)
   const path=Array.from({length:121},(_,i)=>i/120)
   const found=await page.evaluate(({close,wide,path})=>{
    const a=walk.chase.camera.clone(),b=a.clone(),c=a.clone(),q=walk.grassQA
    a.position.fromArray(close.at);a.quaternion.fromArray(close.rotation);b.position.fromArray(wide.at);b.quaternion.fromArray(wide.rotation)
    const poses=path.map(t=>{c.position.lerpVectors(a.position,b.position,t);c.quaternion.slerpQuaternions(a.quaternion,b.quaternion,t)
     return {at:c.position.toArray(),rotation:c.quaternion.toArray()}})
    return [q.compare([...poses]),q.compare(poses.reverse())]
   },{close:cameras.close,wide:cameras.wide,path})
   writeFileSync(join(out,'9-'+name+'.json'),JSON.stringify(found))
   for(const [i,{rows,worst}] of found.entries()){
    check(name+(i?' wide to close':' close to wide')+': same mask, colour and residual',rows.length===121&&!worst.mask&&worst.colour<=1&&worst.residual<=1,worst)
    const close=rows[i?120:0],wide=rows[i?0:120]
    if(name==='lawn')check('blades show close up',close.pixels>500&&close.pixels<300000,close.pixels)
    check(name+': the reference submits its whole window',close.full>=Math.max(close.automatic,300)&&close.full<=625,close)
    // Wide looks down from above the pitch, which has no blades before the
    // second milestone. Its own counts are both zero, so judge the whole path.
    const turf=rows.filter(r=>r.full),idle=turf.filter(r=>!r.automatic)
    check(name+': fewer squares in automatic wherever the window holds turf',turf.length>20&&idle.length>0&&turf.every(r=>r.automatic<r.full),
     {poses:turf.length,drawingNone:idle.length,wide:[wide.full,wide.automatic]})
   }
  }
 },
 async 10({open}){
  const {page,cameras}=await open(summer,'Clear')
  const runs=[]
  for(const mode of ['turf','legacy','legacy','turf','turf','legacy']){
   await page.evaluate(async mode=>{
    const q=walk.grassQA
    if(mode==='legacy')await q.fault('stop');else if(!q.stats().owners){await q.fault('retry');await q.settled()}
    walk.update(0,true)
   },mode)
   const view=async(v)=>page.evaluate(draw,{view:v,tick:0,control:true})
   await view(views[0]);const wide=await view({...views[1]});await view(views[0])
   runs.push({mode,wide:{calls:wide.calls,triangles:wide.triangles},...await page.evaluate(()=>{
    const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
    for(let i=0;i<35;i++){
     const t=elapsedNow()
     walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
     if(i>=5)ms.push(elapsedNow()-t)
    }
    ms.sort((a,b)=>a-b)
    const {calls,triangles}=walk.renderer.info.render,{geometries,textures}=walk.renderer.info.memory
    return {median:ms[14],p95:ms[28],calls,triangles,geometries,textures,clumps:walk.grass.mesh.count,turf:walk.grassQA.stats(),error:gl.getError()}
   })})
   const r=runs.at(-1)
   console.log(mode,r.median.toFixed(1),r.p95.toFixed(1),'ms',r.calls,'calls',r.triangles,'triangles',r.geometries,r.textures)
  }
  const of=(mode,k)=>{const v=runs.filter(r=>r.mode===mode).map(r=>r[k]).sort((a,b)=>a-b);return v[1]}
  const cost={median:of('turf','median')-of('legacy','median'),p95:of('turf','p95')-of('legacy','p95')}
  const [turf]=runs,legacy=runs[1]
  results.cost={runs,cost}
  check('no more than 2 ms at the median and 4 ms at p95 over the old meadow',cost.median<=2&&cost.p95<=4,cost)
  check('one more draw call at most two',turf.calls-legacy.calls<=2,[legacy.calls,turf.calls])
  check('inside the window limits',turf.turf.squares<=625&&turf.turf.blades<=120000&&turf.turf.triangles<=360000&&!turf.error,
   {squares:turf.turf.squares,blades:turf.turf.blades,triangles:turf.turf.triangles,bytes:turf.turf.bytes,textures:turf.textures-legacy.textures})
  const gone=await page.evaluate(async()=>{
   const q=walk.grassQA,before={...walk.renderer.info.memory}
   await walk.things.stop()
   const {owners,pending,waiting,subscribers,blocks,finished,live}=q.stats()
   return {owners,pending,waiting,subscribers,blocks,finished,live,probe:!!walk.grassQA,before,after:{...walk.renderer.info.memory}}
  })
  check('nothing is left after disposal',!gone.owners&&!gone.pending&&!gone.waiting&&!gone.subscribers&&!gone.blocks&&!gone.finished&&!gone.live&&!gone.probe,gone)
 }
}
const july=s=>near(s.height,80)&&near(s.blades,160)&&all(s.colour,linear8('5f7939'),1e-6)
function linear8(hex){return [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>((v+.055)/1.055)**2.4)}

await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 const stop=setTimeout(()=>{console.error('time limit');browser?.close().catch(()=>{});server.kill();setTimeout(()=>process.exit(3),3000)},600000)
 try{
  const [line]=await once(server.stdout,'data'),origin=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--js-flags=--expose-gc','--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist']})
  async function open(when,sky,{missing=false}={}){
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:lawn,when,sky,cameras:structuredClone(views),
    fixtures:{'game-clock':{instant:Date.parse(when)},'seasonal-phenology':{march:0,september:0,liquidMm:20},'environment-state':{global:{sky,wind:[5,0]}}}})
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>{errors.push(String(e));console.error(String(e).slice(0,600))})
   page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,600))}})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
   if(missing)await page.route('**/lawn-grass-system/blade.glb*',r=>r.fulfill({status:404,body:''}))
   await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
   await page.addInitScript(prime,c)
   // Run the timers up to a test second without stepping the city.
   await page.addInitScript(()=>{window.holdTo=async s=>{
    const step=walk.advance
    walk.advance=()=>{}
    try{__take.advance(s*60)}finally{walk.advance=step}
    await __take.drain();for(let i=0;i<20;i++)await Promise.resolve()
   }})
   await page.goto(origin+'?qa')
   await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   },null,{timeout:150000})
   const s=await page.evaluate(settle,c)
   assert.equal(s.level,'ground')
   if(!missing)await page.evaluate(()=>walk.grassQA.settled())
   const {cameras}=await page.evaluate(boundary,{views:c.cameras,tick:0})
   async function shots(name,ids=views.map(v=>v.id)){
    for(const v of c.cameras.filter(v=>ids.includes(v.id))){
     const {png}=await page.evaluate(draw,{view:v,tick:0}),path=join(out,trial+'-'+name+'-'+v.id+'.png')
     if(png)writeFileSync(path,Buffer.from(png,'base64'));else await page.screenshot({path})
    }
   }
   return {page,shots,errors,cameras}
  }
  for(trial of chosen){
   assert(trials[trial],'Unknown case '+trial)
   try{await trials[trial]({open})}
   catch(e){check('ran to the end',false,String(e).slice(0,900))}
   finally{for(const p of browser.contexts().flatMap(c=>c.pages()))await p.close().catch(()=>{})}
   writeFileSync(join(out,'results.json'),JSON.stringify(results,null,1))
  }
 }finally{clearTimeout(stop);await browser?.close().catch(()=>{});server.kill()}
})
console.log(failed?failed+' failed':'all passed')
process.exitCode=failed?1:0
