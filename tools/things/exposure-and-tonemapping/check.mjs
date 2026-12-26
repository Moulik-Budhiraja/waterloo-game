// node tools/things/exposure-and-tonemapping/check.mjs --case 1 --out ../exposure-1
// A comma list shares one build and browser. Each take starts in a fresh context.
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {install,instrument,extra} from './capture.mjs'
import {expected,adapt,region} from './reference.mjs'
import {probes} from './probes.mjs'
import {flight} from './flight.mjs'
import {recovery} from './recovery.mjs'
import {pairedAmbient} from './ambient.mjs'

const id='exposure-and-tonemapping'
let interrupted=false
process.once('SIGTERM',()=>{interrupted=true})
process.once('SIGINT',()=>{interrupted=true})
const cases=process.argv[3].split(',').map(Number),out=resolve(process.argv[5])
assert(process.argv[2]==='--case'&&cases.every(n=>Number.isInteger(n)&&n>=1&&n<=7)&&process.argv[4]==='--out')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const save=(name,data)=>writeFileSync(join(out,name+'.json'),JSON.stringify(data))
const image=(name,b64)=>writeFileSync(join(out,name+'.png'),Buffer.from(b64,'base64'))
const issues=[]
function requireResult(valid,message){
  if(valid)return
  if(!issues.includes(message)){console.error('FAIL',message);issues.push(message)}
  process.exitCode=1
}
const road=[280.32,-101.35,.67,.16],over=[293,20,-86,.68,.53],entry=[-9,10,58,.46342,.41]
const night='2026-06-21T23:00:00-04:00',day='2026-06-21T13:24:00-04:00'
const places={
  snow:[road,over,'2026-12-21T12:20:00-05:00',[[780,290,100,50],[109,338,72,34]]],
  lamps:[road,over,night,[[330,395,48,36],[560,283,40,26]]],
  street:[[781.755,891.005,.535,.16],[790,26,904,.535,.52],night,[[543,355,100,55],[305,365,100,56]]]
}
const replay=new Map()
// Optional short diagnostic for shared GPUs. The numbered acceptance run
// always uses a 30 Hz cadence unless the operator requests keyframes.
const quick=process.argv.includes('--keyframes')
const stills=short=>short?[0,34,94,150,220,246,300]:[0,154,158,186,218,270,298,300,370,380,520,600]
function take(name){
  const c=select('design/specs/capture-harness.md','quad')
  const short=['enter','exit'].includes(name),solo=name.endsWith('Solo')
  const motion=!Object.hasOwn(places,name)
  const [pose,wide,when,crops]=places[name]??[short?[-13.771073584,49.693757157,.46342,.146]:
    [-11.983033567,53.271872988,.46342,.146],entry,name.startsWith('night')||name==='exit'?night:day]
  const global={sky:'Clear',cloud:0,storm:false,precipitation:'none',rateMmH:0,snowDepthM:name==='snow'?.05:0,wetness:0,wind:[0,0]}
  const cameras=[{id:'close',type:'player'},{id:'wide',type:'fixed',at:wide.slice(0,3),angles:wide.slice(3)}]
  if(solo)cameras.pop()
  // Same-snapshot control. Measure the same physical views under new
  // logical ids, interleaving the dimmed camera before a second wide.
  // This does not replace the fresh-context solo and dim replays.
  if(process.argv.includes('--interleave')&&name==='dayWalk'){
    cameras.push({...cameras[0],id:'dimClose'},{...cameras[1],id:'wideCopy'},{...cameras[0],id:'closeCopy'})
  }
  const ticks=motion?short?300:600:0
  const schedule=motion&&quick?stills(short):Array.from({length:1+ticks/2},(_,i)=>2*i)
  const fixture={cameras:cameras.map(v=>v.id),ticks:schedule,freeze:true}
  if(fixture.cameras.includes('dimClose'))fixture.dim={id:'dimClose',first:158,last:299,scale:1/16}
  if(name==='dim')fixture.dim={id:'close',first:158,last:299,scale:1/16}
  Object.assign(c,{pose,when,cameras,ticks,level:'ground',stills:[0],inputs:!motion?[]:short?
    [[0,'down','KeyW'],[94,'up','KeyW'],[150,'down','KeyS'],[245,'up','KeyS']]:
    [[0,'down','KeyW'],[218,'up','KeyW'],[300,'down','KeyW'],[520,'up','KeyW']],
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global},[id]:fixture}})
  // District leaves can now require an explicit interaction. Keep the
  // specified forward-only route as the default, including its assertions.
  if(motion&&!short&&process.argv.includes('--operate-doors')){
    for(const t of [139,333])c.inputs.push([t,'down','KeyE'],[t+3,'up','KeyE'])
    c.inputs.sort((a,b)=>a[0]-b[0])
  }
  c.wait.push('environment-state/published','time-of-day-lighting/applied','ambient-light-and-occlusion/applied',id+'/ready')
  return {c,short,solo,motion,crops}
}
function budget(name,views,allocations){
  const ledger=views.wide.ledger
  const layers=ledger.map(t=>{
    assert.equal(t.format,1023) // RGBA
    assert.equal(t.type,t.name==='Exposure/state'?1015:1016)
    const format=t.type===1015?0x8814:0x881a
    const matching=allocations.filter(a=>a.format===format&&a.w===t.width&&a.h===t.height)
    assert(matching.some(a=>a.name==='texStorage2D'||a.name==='texImage2D'),JSON.stringify({t,matching}))
    if(t.samples)assert(matching.some(a=>a.name==='renderbufferStorageMultisample'&&a.n===t.samples))
    const bytes=t.name==='Exposure/state'?16:t.depth?4:8
    return {...t,bytes:bytes*t.width*t.height*(1+t.samples)}
  })
  const bytes=layers.reduce((sum,t)=>sum+t.bytes,0)
  const eight=bytes+(8-2)*16
  console.log(name,'incremental bytes',bytes,'eight',eight)
  save(name+'-budget',{views,layers,bytes,eight,allocations})
  requireResult(eight<=14515456,name+' storage')
  for(const [key,{legacy,auto}] of Object.entries(views)){
    console.log(name,key,legacy.calls,legacy.triangles,'to',auto.calls,auto.triangles,auto.post)
    requireResult([legacy,auto].every(d=>d.draws===1)&&auto.post.length===legacy.post.length+2&&
      ['Exposure/meter','Exposure/horizontal','Exposure/display'].every(p=>auto.post.includes(p))&&
      auto.calls<=legacy.calls+2&&auto.triangles<=legacy.triangles+2,name+' '+key+' draw budget')
  }
}
async function run(browser,url,name,checks){
  const {c,short,solo,motion,crops}=take(name),errors=[]
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Exposure'))console.log(m.text().slice(0,1500))})
  try{
    console.log('Starting',name,checks,new Date().toISOString())
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript({content:'window.realTimers=[window.setTimeout,window.clearTimeout];('+prime.toString()+')('+JSON.stringify(c)+')'})
    await page.addInitScript({content:'window.boundaryTake='+boundary.toString()})
    if(checks.includes(5)||checks.includes(6))await page.addInitScript(instrument)
    await page.addInitScript({content:'window.drawTake='+draw.toString()+';window.readRegion='+region.toString()})
    await page.goto(url+'?qa',{timeout:120000})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:240000})
    // These ledgers measure the lens in isolation, including its original
    // storage and post-draw limits. Release only the optional QA provider.
    await page.evaluate(()=>window.glareQA?.enabled(false))
    const initial=await page.evaluate(settle,c)
    assert.equal(initial.minute,Number(c.when.slice(11,13))*60+Number(c.when.slice(14,16)))
    const conditions=await page.evaluate(()=>walk.waterloo.value)
    assert.equal(conditions.snowDepthM,c.fixtures['environment-state'].global.snowDepthM)
    assert.equal(conditions.sky,'Clear')
    await page.evaluate(async()=>{
      await walk.skyQA.settled()
      await detailQA.ready('settled')
      await __take.drain()
      exposureQA.reset()
    })
    await page.evaluate(install)
    const stats={keyframesOnly:motion&&quick,maxError:0,colour:0,coverage:0,reduced:0,views:0,actorChanges:0,rooms:[],replay:0}
    const prior=new Map(),trace=[],start=Date.now()
    let actors,lastRoom,previousTick=-1
    const schedule=c.fixtures[id].ticks
    const boundaries=[...new Set([...schedule,...c.inputs.map(v=>v[0])])].sort((a,b)=>a-b)
    for(const tick of boundaries){
      if(interrupted)throw Error('Recording interrupted')
      const still=!motion||stills(short).includes(tick)
      const state=await page.evaluate(async({tick,previousTick,views,long,id})=>{
        let row
        for(let t=previousTick+1;t<=tick;t++){
          row=await window.boundaryTake({tick:t,views:t===tick?views:[]})
          if(t<tick&&long&&t>=240&&t<300)walk.chase.rotate(-Math.PI/(60*.004),0)
        }
        const {player,environment,cameras,actors,observations}=row
        return {player,environment,cameras,actors,observations:{[id]:observations[id]}}
      },{tick,previousTick,views:schedule.includes(tick)?c.cameras:[],long:!short,id})
      previousTick=tick
      assert.equal(state.environment.minute,initial.minute)
      if(!tick){
        actors=state.actors
        save(name+'-initial',{c,initial,actors})
      }
      if(JSON.stringify(actors.people)!==JSON.stringify(state.actors.people)||JSON.stringify(actors.traffic)!==JSON.stringify(state.actors.traffic))stats.actorChanges++
      if(schedule.includes(tick)){
        const info=await page.evaluate(async moving=>{
          await walk.rooms.active?.ready
          await courtDetail.settled
          await __take.drain()
          // Doors and nearby surfaces invalidate the asynchronous atlas.
          // Complete that work before either camera consumes the snapshot.
          if(moving){
            const seed=__take.seed
            try{
              for(let attempt=0;;attempt++){
                try{await ambientQA.ready('applied');break}
                catch(error){
                  // Under memory pressure the surface worker can expire
                  // before its first reply. Retry the same frozen snapshot
                  // and still require the normal 'applied' gate to pass.
                  if(attempt>=2||!String(error).includes('No surface progress'))throw error
                  console.warn('Exposure surface retry',attempt+1)
                  ambientQA.prepare({retry:true})
                }
              }
            }finally{__take.seed=seed}
          }
          const {generation,pending,failure}=ambientQA.observe()
          return {ambient:{generation,pending,failure},inside:walk.gfx.inside.value,room:walk.rooms.active?.l.b.ref??null,level:walk.rooms.active?.level??null,blocked:walk.info().blocked,contacts:walk.controllerTest?.read().contacts}
        },motion)
        if(lastRoom!==info.room){stats.rooms.push([tick,info.room,info.level]);lastRoom=info.room}
        const views={}
        for(const view of c.cameras){
          const key=view.id,file=name+'-'+key+'-'+tick
          const {png,reference,off,baseline,...row}=await page.evaluate(args=>window.pair(args),
            {view,tick,still,budget:checks.includes(5),lamp:name==='lamps'&&checks.includes(4),crops:key==='close'?crops:undefined})
          if(png)image(file,png)
          if(reference&&still)image(file+'-full',reference)
          if(off)image(file+'-off',off)
          if(baseline)image(file+'-legacy',baseline)
          const previous=prior.get(key)
          const scale=(key==='dimClose'||name==='dim'&&key==='close')&&tick>=158&&tick<300?1/16:1
          const [L,T]=expected(row.samples,scale)
          const E=adapt(previous?.E,T,previous?(tick-previous.tick)/60:0)
          const values=row.state.values
          const error=Math.max(Math.abs(L-values[0]),Math.abs(T-values[1]),Math.abs(E-values[2]),Math.abs(Math.log2(values[3])-E))
          stats.maxError=Math.max(stats.maxError,error)
          stats.colour=Math.max(stats.colour,row.colour.max)
          stats.coverage+=row.coverage.pixels
          stats.reduced=Math.max(stats.reduced,row.auto.reduced.length)
          stats.views++
          requireResult(error<=.002&&row.state.serial===(previous?.serial??0)+1,name+' '+key+' meter/serial')
          requireResult(row.state.lightingRevision!==null,name+' '+key+' lighting sample')
          requireResult(row.colour.max<=1&&!row.coverage.pixels&&row.coverage.covered>0,name+' '+key+' detail parity')
          prior.set(key,{E,tick,serial:row.state.serial})
          views[key]=row
          if(key.endsWith('Copy')){
            const first=views[key.slice(0,-4)]
            requireResult(first.hash===row.hash&&first.state.values[2]===values[2],name+' '+key+' same-snapshot')
          }
          if(key==='dimClose'&&tick===158)requireResult(views.close.state.values[1]===1.5||
            values[1]>views.close.state.values[1],name+' isolated dim target')
          if(row.lamp){
            console.log(name,key,row.lamp)
            requireResult(row.lamp.maximum>0&&row.lamp.max>0&&(key!=='close'||row.lamp.near>0),name+' '+key+' visible bloom')
          }
          if(row.crops){
            const [a,b]=row.crops
            console.log(name,row.crops,'LTE gain',values,'legacy',row.legacyCrops)
            requireResult(name==='snow'?a.median>=170&&a.median<=245&&a.spread>=4&&a.median-b.median>=35&&!a.white:
              a.median>=12&&a.median<=105&&b.median-a.median>=12,name+' original crop')
          }
        }
        appendFileSync(join(out,name+'.jsonl'),JSON.stringify({tick,views,info,player:state.player,cameras:state.cameras,before:state.observations[id]})+'\n')
        if(!motion&&checks.includes(5))budget(name,views,await page.evaluate(()=>colourStorage))
        const sample={player:state.player,hash:views.close.hash,values:views.close.state.values,wide:views.wide?.hash}
        if(solo||name==='dim'){
          const other=replay.get(solo?name.replace('Solo',''):'dayWalk')?.[trace.length]
          assert(other)
          if(JSON.stringify(other.player)!==JSON.stringify(sample.player)||(solo?
            other.hash!==sample.hash||other.values[2]!==sample.values[2]:other.wide!==sample.wide))stats.replay++
          if(name==='dim'&&tick===158)requireResult(other.values[1]===1.5||sample.values[1]>other.values[1],'dim target')
        }
        trace.push(sample)
        if(motion&&(tick===(short?94:218)||tick===(short?246:380))){
          const entering=tick===(short?94:218)
          requireResult(!info.blocked&&(entering?info.room==='LIB'&&info.level===2:!info.room),name+' crossing '+tick)
        }
        if(motion&&(still||tick%60===0))console.log(name,tick,info,views.close.state.values,stats,(Date.now()-start)/1000)
      }
      if(!short&&tick>=240&&tick<300)await page.evaluate(()=>walk.chase.rotate(-Math.PI/(60*.004),0))
      for(const [t,event,key] of c.inputs)if(t===tick)await page.keyboard[event](key)
    }
    replay.set(name,trace)
    save(name+'-summary',stats)
    console.log(name,stats)
    requireResult(!stats.actorChanges&&!stats.replay,name+' actors or camera replay')
    for(const which of checks.filter(n=>n===3&&name==='snow'||n===4&&name==='lamps')){
      const result=await page.evaluate(probes,which)
      save('probes-'+which,result)
      console.log('Passed probes',which,JSON.stringify(result.slice(-2)))
    }
    if(name==='street'&&(checks.includes(1)||checks.includes(5))){
      save('interruption',await page.evaluate(extra))
      console.log('Passed interrupted draw and recovery')
    }
    if(checks.includes(6))await flight(page,c,save,image,requireResult)
    if(checks.includes(7)&&!motion)await recovery(page,c,save,image,errors)
    assert.deepEqual(errors,[])
    await page.evaluate(()=>{__take.close?.();capture.dispose()})
  }finally{
    try{await page.evaluate(()=>window.glareQA?.enabled(true))}
    finally{await page.context().close()}
  }
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    const selected=process.argv.indexOf('--takes')
    for(const [name,group] of [['snow',[1,3]],['lamps',[1,4,6]],['street',[1,7]],['snow',[5]],['street',[5]],
      ...['dayWalk','nightWalk','enter','exit','dim','dayWalkSolo','nightWalkSolo'].map(name=>[name,['dayWalk','nightWalk'].includes(name)?[2,7]:[2]])]){
      if(interrupted)break
      if(selected>=0&&!process.argv[selected+1].split(',').includes(name))continue
      if(process.argv.includes('--only-ambient'))continue
      const requested=group.filter(n=>cases.includes(n))
      if(!requested.length)continue
      try{await run(browser,url,name,requested)}
      catch(e){console.error(e);requireResult(false,name+' aborted: '+e.message)}
    }
    if(!interrupted&&(process.argv.includes('--ambient')||process.argv.includes('--only-ambient')))await pairedAmbient(browser,url,out)
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
    save('failures',issues)
  }
})
