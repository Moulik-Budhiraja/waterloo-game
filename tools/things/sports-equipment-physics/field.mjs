import {strokes} from '../../../src/things/sports-equipment-physics/tools.ts'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
// Run from the original synchronized source with a separate output directory.


import {withViewBuild as withGame} from '../../build.mjs'

import {mkdirSync} from 'node:fs'
import {parseArgs} from 'node:util'
const {values:args}=parseArgs({options:{case:{type:'string'},out:{type:'string'}}})
if(!['1','2','3','4','5','6','7','8','9','sessions','strikes','all'].includes(args.case)||!args.out)throw Error('--case 1|2|3|4|5|6|7|8|9|sessions|strikes --out DIR')
const out=resolve(args.out)
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH??chromium.executablePath(),headless:true,args:['--disable-gpu-watchdog','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:960,height:600}})
 page.on('pageerror',e=>console.error(e))
 page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,300))})
 page.setDefaultTimeout(600000)
 await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
 await page.addInitScript(()=>{const take=window.__take={seed:138};Math.random=()=>((take.seed=Math.imul(1664525,take.seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:600000})
 for(const number of args.case==='all'?['1','2','3','4','5','6','7','8','9']:args.case==='sessions'?['8','9']:args.case==='strikes'?['6','7']:[args.case]){
 console.log('Field ready',number)
 if(number==='8'){await sessionCase(page,out);await roam(page,out);continue}
 if(number==='9'){await performanceCase(page,out);continue}
 if(+number>=6){await strikeCases(page,number,out);continue}
 if(+number>=4){await handCases(page,number,out);continue}
 // The isolated matrix has no scenery or input. Use the same solver and
 // registrations in Node to avoid loading the pitch for every single row.
 if(number==='2')execFileSync(process.execPath,['--test','--test-name-pattern=material matrix',
   'src/things/sports-equipment-physics/field.test.mjs'],{stdio:'inherit'})
 const kinds=await page.evaluate(()=>walk.sportLab.kinds)
 const trials=number==='1'?[...kinds,'spin+','spin-','tail','head','east','sideways','bank+','bank-']:
   number==='2'?['drop','turf','slow','threshold','fast','concrete','grass','sand','wet']:
   ['puck','left','right','straight','left-swept','right-swept','straight-swept','pair','glass']
 for(const name of trials){
  const {images,trace,result}=await page.evaluate(async ([name,launch])=>{
    localStorage.clear()
    const lab=walk.sportLab,images={},result={}
    const snap=(label,...views)=>{for(const v of views)images[label+'-'+v]=lab.record(v)}
    const place=(...args)=>{
      const r=lab.place(...args)
      if(!r.ok)throw Error(r.reason)
      return r.body
    }
    const step=()=>lab.advance(1/120)[0]
    const hit=()=>lab.trace().events.find(e=>e.kind==='impact'&&(e.a.owner==='sports'||e.b?.owner==='sports'))
    const untilHit=()=>{
      for(let i=0;i<240&&!hit();i++)step()
      const event=hit()
      if(!event)throw Error('missing impact '+name)
      result.time=event.time
      result.material=event.materials
      return event
    }
    const ice=/^(puck|left|right|straight|pair)/.test(name)&&!launch
    const speed={slow:.49,threshold:.5,fast:1}
    const surface={turf:'field',grass:'turf',sand:'sand',wet:'wood',concrete:'concrete'}
    const wind={tail:[0,0,-10],head:[0,0,10],east:[5,0,0]}

    const origin=await lab.reset(ice?'ice':surface[name]??'hard',{wind:wind[name],air:launch||name==='drop',wet:+(name==='wet')},name==='glass')
    if(!lab.ready||!lab.actor())throw Error('field unavailable')
    if(launch){
      const kind=lab.kinds.includes(name)?name:name==='sideways'?'shuttle':name.startsWith('bank')?'disc':'tennis'
      const sign=name.endsWith('-')?-1:1
      const q=name==='sideways'?[0,Math.SQRT1_2,0,Math.SQRT1_2]:name.startsWith('bank')?[0,0,sign*Math.sin(Math.PI/12),Math.cos(Math.PI/12)]:undefined
      place(kind,[1,2,-3],[0,0,-10],[name.startsWith('spin')?100*sign:0,0,0],q)
      result.first=step().velocity
      snap('first','normal','wide')
      if(kind==='basketball')snap('first','close')
      untilHit()
      snap('contact','normal','wide')
    }else if(name==='drop'||name==='turf'){
      const turf=name==='turf'
      place(turf?'soccer':'tennis',[1,turf?1:2.5735,-3])
      const e=untilHit()
      snap('impact','normal')
      const dot=v=>v.reduce((sum,x,i)=>sum+x*e.normal[i],0)
      result.ratio=Math.abs(dot(e.outgoing[e.a.owner==='sports'?0:1])/e.closing)
      if(!turf){
        let b=step()
        for(let i=0;i<240&&b.velocity[1]>0;i++)b=step()
        result.peak=b.position[1]-origin[1]-.0335
        snap('peak','normal')
      }
    }else if(name==='glass'){
      result.rejected=!lab.place('golf',[1,1,-2],[0,0,-100.01]).ok
      place('golf',[1,1,-2],[0,0,-100])
      result.out=lab.advance(1/30,30)[0].velocity
      untilHit();snap('hit','wide','close')
    }else if(ice){
      const puck=name==='puck',pair=name==='pair'
      place(puck?'puck':'stone',[1,puck?.0127:.058445,-2],[0,0,puck?-4:pair?-2:-2.5],[0,name.startsWith('left')?1:name.startsWith('right')?-1:0,0])
      if(pair)place('stone',[1,.058445,-2.29])
      if(name.endsWith('swept'))lab.command(0,'broom',1)
      result.first=lab.advance(1/120).map(b=>b.velocity)
      result.curl=lab.trace().forces[0].curl
      if(pair)result.impulse=lab.trace().events.find(e=>e.kind==='impact'&&e.b?.owner==='sports'&&e.a.owner==='sports')?.impulse
      result.end=lab.advance(119/120).map(b=>b.position.map((x,i)=>x-origin[i]))
      snap('end','wide','close')
    }else{
      place(speed[name]?'tennis':'basketball',[1,speed[name]?.0335:.12,-3],[0,-(speed[name]??4),0],undefined,undefined,false)
      const e=untilHit()
      result.out=e.outgoing[e.a.owner==='sports'?0:1][1]
      snap('bounce','normal')
    }
    const {steps, ...trace}=lab.trace()
    return {images,trace,result}
  },[name,number==="1"])
  for(const [key,url] of Object.entries(images))writeFileSync(resolve(out,number+'-'+name+'-'+key+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
  writeFileSync(resolve(out,number+'-'+name+'.json'),JSON.stringify({result,trace}))
  console.log(name,JSON.stringify(result))
 }
 }
 }finally{try{await browser?.close()}finally{server.kill()}}
})

async function handCases(page,number,out){
 const rows=number==='4'?['basketball set','volleyball set','football spiral','baseball pitch','tennis pass','disc disc','stone stone','tennis toss','baseball drop']
   .flatMap(row=>['mouse','touch','resident'].map(route=>row+' '+route)):
   ['baseball catch mouse 10 2','baseball catch mouse 10 3','baseball catch mouse 10 3.1',
    'baseball catch mouse 15 3','baseball catch mouse 15.01 3.002','baseball catch far 10 2','baseball pickup mouse 0 0',
    ...[.19,.2,.21,.1].map(t=>'basketball set mouse 0 0 '+t),'disc disc left']
 for(const row of rows){
  const result=await page.evaluate(async row=>{
   localStorage.clear()
   const [kind,motion,route,speed,gap,cancel]=row.split(' '),lab=walk.sportLab
   const images={},snap=(tag,...views)=>{for(const view of views)images[tag+'-'+view]=lab.record(view)}
   await lab.reset(kind==='stone'?'ice':'hard',{air:false})
   const start=lab.cue(kind,motion,route,+speed||0,+gap||0,+cancel,cancel==='0.1'?'takeover':'cancel')
   let t=0
   const advance=at=>{lab.advance(at-t);t=at}
   advance(.1)
   const repeat=lab.press('down')
   advance(.15)
   if(row==='basketball set mouse')snap('guide','normal','wide','side','close')
   advance(.2)
   if(row==='basketball set mouse')snap('release','side')
   if(row==='baseball catch mouse 10 2')snap('catch','wide','close')
   advance(.25);lab.press('up')
   if(row==='stone stone mouse')snap('delivery','side')
   advance(['pitch','spiral'].includes(motion)?1.87:kind==='stone'?1:.5)
   const {actions}=lab.trace()
   return {images,actions,start,repeat}
  },row)
  const key=number+'-'+row.replaceAll(' ','-')
  for(const [name,url] of Object.entries(result.images))writeFileSync(resolve(out,key+'-'+name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
  delete result.images
  writeFileSync(resolve(out,key+'.json'),JSON.stringify(result))
  const markers=result.actions.filter(e=>e.kind!=='sample')
  const [kind,motion,route,speed,gap,cancel]=row.split(' ')
  const events=name=>markers.filter(e=>e.kind===name)
  const near=(a,b)=>assert.ok(Math.abs(a-b)<=1/120+1e-8,row+' '+a+' vs '+b)
  assert.ok(result.start.ok&&!result.repeat.ok,row)
  const [shot]=events('released')
  if(motion==='catch'||motion==='pickup'){
   const win=route!=='far'&&+speed<=15&&+gap<=3
   assert.equal(events('held').length,+win,row)
   assert.equal(events('ownership').length,+win,row)
   if(win){
    near(events('held')[0].time,+gap===3&&+speed===10?.3:.2)
    near(events('reaction')[0].impulse[2],.145*+speed)
   }
  }else if(cancel){
   assert.equal(events('cancelled').length,1)
   assert.equal(events('released').length,+(+cancel>.2||+cancel===.1))
   if(shot)assert.equal(shot.drop,+cancel===.1)
  }else{
   assert.equal(events('released').length,1,row)
   const [v,angle,w,t,end]={
    set:kind==='basketball'?[8,55,12,.2,.5]:[7,70,2,.2,.5],
    pitch:[30,4,150,1.26,1.86],spiral:[20,22,60,1.26,1.86],pass:[10,12,0,.2,.5],
    disc:[10,12,55,.2,.5],stone:[2.5,0,1,.49,1],toss:[4.6,90,0,.2,.5],drop:[0,0,0,0,.3]
   }[motion]
   near(shot.time,t);near(events('finished')[0].time,end)
   near(shot.velocity[1],v*Math.sin(angle*Math.PI/180));near(shot.velocity[2],-v*Math.cos(angle*Math.PI/180))
   near(Math.hypot(...shot.spin),w)
   if(motion==='spiral')near(shot.spin[2],3*shot.velocity[2])
   if(motion==='pitch'||motion==='set')near(shot.spin[0],w)
   for(const sample of result.actions.filter(e=>e.kind==='sample')){
    if(motion==='set')assert.equal(sample.hands.length,sample.age<=.1500001?2:1)
    assert.ok(sample.hands.every(h=>h.status==='fit'&&h.error<=.005&&h.angle<=.05236))
   }
  }
  console.log('pass',row)
 }
}

async function strikeCases(page,number,out){
 const rows=number==='6'?['normal','resident','left','vacuum','cancel','shift','turn','ceiling'].map(v=>['serve',v]):
   Object.keys(strokes).filter(m=>m!=='serve').flatMap(m=>['normal','miss',
    ...(m==='hockey'?['resident','toe']:[]),...(strokes[m][2]===.11&&m!=='palm'?['feed']:[]),
    ...(m==='racket'?['spin','wall','glass','door','clear']:[])].map(v=>[m,v]))
 const errors=[]
 let bladeX
 for(const [motion,variant] of rows){
  const key=number+'-'+motion+'-'+variant
  const [,peak,hit,end]=strokes[motion]
  const data=await page.evaluate(async ({motion,variant,peak,hit,end})=>{
   localStorage.clear()
   const lab=walk.sportLab,images={},serve=motion==='serve'
   const origin=await lab.reset(motion==='hockey'?'ice':'hard',{air:serve&&variant!=='vacuum'})
   if(!lab.ready||!lab.actor())throw Error('not ready')
   const start=await lab.strike(motion,variant)
   let t=0
   const advance=at=>{const [b]=lab.advance(at-t,60);t=at;return b}
   const snap=(tag,...views)=>{for(const v of views)images[tag+'-'+v]=lab.record(v)}
   if(serve){
    advance(.04);lab.press('up');advance(.2)
    if(variant==='normal')snap('toss','normal','side','wide')
    advance(.4)
    if(variant==='shift'&&!lab.shift())throw Error('placement')
   }
   if(peak){
    advance(peak)
    if(variant==='normal'&&motion!=='club')snap('peak','normal','wide',...(serve?['side']:[]))
   }
   const before=advance(hit-1/120)
   const contact=advance(hit)
   if(variant==='normal'&&(serve||motion==='hockey'))snap('contact','normal','wide','close',...(serve?['side']:[]))
   if(variant==='shift')snap('miss','side')
   const final=advance(end+.009)
   if(variant==='normal'&&(serve||motion==='hockey'))snap('finish','normal')
   const {actions,events}=lab.trace()
   return {start,images,actions,events:events.filter(e=>e.kind==='impact'),origin,before,contact,final}
  },{motion,variant,peak,hit,end})
  for(const [name,url] of Object.entries(data.images))writeFileSync(resolve(out,key+'-'+name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
  delete data.images
  writeFileSync(resolve(out,key+'.json'),JSON.stringify(data))
  const all=k=>data.actions.filter(e=>e.kind===k)
  console.log(key,data.start.reason??'',data.actions.filter(e=>!['sample','swing','reaction'].includes(e.kind)).map(e=>e.kind+' '+(e.cause??e.time)).join(', '))
  try{
   const blocked=['wall','glass','door','ceiling'].includes(variant)
   const miss=['miss','turn','shift'].includes(variant)
   const cancel=['cancel','vacuum'].includes(variant)
   assert.equal(all('hit').length,+(!miss&&!cancel&&!blocked))
   assert.equal(all('miss').length,+miss)
   if(blocked){
    assert.ok(!data.start.ok||all('cancelled').length)
    if(variant==='ceiling'){
     assert.ok(data.events.some(e=>e.a.id==='ceiling'||e.b.id==='ceiling'))
     assert.ok(all('cancelled')[0].cause.includes('ceiling'))
    }
    continue
   }
   assert.ok(data.start.ok)
   assert.equal(all('released').length,+(motion==='serve'))
   if(variant==='vacuum')assert.ok(Math.abs(data.contact.position[1]-data.origin[1]-2.57375)<.005)
   if(cancel){assert.equal(all('cancelled').length,1);continue}
   assert.ok(Math.abs(all('finished')[0].time-end)<=1/120)
   assert.ok(data.final&&all('swing').every(e=>e.hands.every(h=>h.error<=.005&&h.angle<=.05236)))
   if(miss)assert.ok(Math.abs(all('miss')[0].time-hit-.05)<1e-8)
   if(!miss){
    const e=all('hit')[0]
    assert.ok(Math.abs(e.time-hit)<=.05&&e.episode&&e.impulse>0)
    assert.ok(data.events.some(i=>i.episode===e.episode))
    if(motion==='serve'){
     assert.equal(data.events.filter(i=>i.a.owner==='stroke'||i.b.owner==='stroke').length,1)
     assert.ok(e.materials.includes('face'))
     assert.ok(Math.abs(all('released')[0].time-.2)<1e-8)
     const face=all('swing').find(s=>Math.abs(s.age-.70)<1e-8).point
     const distance=(e.point[2]-face[2])*Math.cos(Math.PI/36)+(e.point[1]-face[1])*Math.sin(Math.PI/36)
     assert.ok(Math.abs(distance+.0015)<.005)
    }
    if(motion==='hockey'){
     assert.ok(Math.hypot(...data.before.velocity)<.01)
     assert.ok(all('swing').every(s=>s.hands.length===2))
     if(variant==='normal')bladeX=e.point[0]
     if(variant==='toe')assert.ok(Math.abs(e.point[0]-bladeX-.12)<.005)
    }
    if(variant==='spin'){
     const solver=data.events.find(i=>i.episode===e.episode)
     assert.ok(Math.hypot(...e.friction)>0)
     assert.deepEqual(solver.friction,e.friction)
     assert.ok(e.spin.every((v,i)=>Math.abs(v-data.final.spin[i])<.01))
    }
   }
  }catch(e){errors.push(key+' '+e.message)}
 }
 if(errors.length){console.error(errors);process.exitCode=1}
}

function evidence(out,label,{images,...data}){
 for(const [name,url] of Object.entries(images))writeFileSync(resolve(out,label+'-'+name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
 writeFileSync(resolve(out,label+'.json'),JSON.stringify(data,null,2))
 console.log(label,JSON.stringify(data).slice(0,900))
}
async function performanceCase(page,out){
 const result=await page.evaluate(async()=>{
   const {sportLab:l,bodyLab:b,update,p}=walk,images={},rates=[],timing=[],diff=[]
   async function start(){
     localStorage.clear()
     await l.reset('field')
     b.traceSteps(false)
   }
   for(const loaded of [false,true,"bare"]){
     await start()
     const times=[]
     for(let i=0;i<21;i++){
       if(loaded&&i%2===0)l.grid(loaded==="bare")
       const t=performance.now()
       for(let j=0;j<30;j++)update(1/60)
       if(i)times.push((performance.now()-t)/30)
     }
     times.sort((a,b)=>a-b)
     timing.push({loaded,median:times[9],p95:times[18],elapsed:p.elapsed,tick:b.tick,count:l.count(),times})
     console.log('timing',JSON.stringify(timing.at(-1)))
   }
   function compare(name){
     // Fixtures have only one detail level. Compare the complete hierarchy
     // with ordinary culling enabled, including all its shadow passes.
     const pixels=()=>{
       l.record('wide',true)
       const gl=walk.renderer.getContext(),a=new Uint8Array(960*600*4)
       gl.readPixels(0,0,960,600,gl.RGBA,gl.UNSIGNED_BYTE,a)
       return a
     }
     images[name+'-normal']=l.record()
     images[name+'-wide']=l.record('wide')
     window.courtDetail.full=true
     const full=pixels()
     window.courtDetail.full=false
     const normal=pixels()
     l.visible(false)
     const empty=pixels()
     l.visible(true)
     let max=0,coverage=0
     for(let i=0;i<full.length;i+=4){
       let visible=false
       for(let j=i;j<i+3;j++){
         max=Math.max(max,Math.abs(full[j]-normal[j]))
         visible||=full[j]!==empty[j]
       }
       if(visible)coverage++
     }
     diff.push({name,max,coverage})
   }
   let initial
   for(const hz of [60,30,120,144,0]){
     await start()
     l.grid()
     if(hz===60){l.advance(.25);compare('grid')}
     if(!hz){update(.4);update(.1)}else l.advance(hz===60?.25:.5,hz)
     const state=l.advance(0).flatMap(s=>[...s.position,...s.orientation,...s.velocity,...s.spin])
     initial??=state
     rates.push({hz,tick:b.tick,max:Math.max(...state.map((v,i)=>Math.abs(v-initial[i])))})
   }
   await l.reset()
   const r=await l.strike('serve')
   if(!r.ok)throw Error(r.reason)
   l.advance(.59);compare('serve')
   l.clear()
   return {images,timing,rates,diff,disposed:l.count()}
 })
 evidence(out,'9',result)
 for(const t of result.timing){assert.equal(t.tick,1260);assert(Math.abs(t.elapsed-10.5)<1e-6)}
 for(const t of result.rates){assert.equal(t.tick,60);assert(t.max<.005)}
 for(const d of result.diff)assert(d.coverage>0&&d.max<=1)
 assert.deepEqual(result.disposed,[0,0,0])
 assert(result.timing[1].p95-result.timing[0].p95<=1.5,'equipment p95')
}

async function sessionCase(page,out){
 const {load}=await import('../../world/wishlist.mjs')
 const owners=load().filter(i=>i.deps.includes('sports-equipment-physics')).map(i=>i.id)
 assert.equal(owners.length,52)
 const result=await page.evaluate(async owners=>{
   const l=walk.sportLab,images={},trials=[]
   function snap(name,...views){for(const v of views)images[name+'-'+v]=l.record(v)}
   const state=b=>[...b.position,...b.orientation,...b.velocity,...b.spin]
   const error=(a,b)=>Math.max(...state(a).map((v,i)=>Math.abs(v-state(b)[i])))
   async function start(){
     localStorage.clear();await l.reset()
     if(!l.ready)throw Error('not ready')
   }
   for(const serve of [false,true]){
     let reference
     for(const reload of [false,true]){
       await start()
       const r=serve?await l.strike('serve','session'):l.cue('basketball','set','session')
       if(!r.ok)throw Error(r.reason)
       l.advance(.25)
       const record=JSON.parse(JSON.stringify(l.save()))
       if(record.saved.objects[0].outcome!=='released')throw Error('no transfer')
       const label=serve?'serve':'set'
       if(reload){
         snap(label,'normal','wide','close')
         if(!await walk.go(-285.43,-180.96,1.28,.09))throw Error('SLC')
         walk.update(0,true)
         const areas=walk.bodyLab.audit()
         const [frozen]=l.advance(.4)
         const missing=walk.bodyLab.service.regions.missing()
         if(!missing.includes('2_0')||error(frozen,record.state)>.00001||
           areas.missing.length||areas.stale.length||areas.duplicates.length)throw Error('stream suspension')
         record.trip={pages:areas.pages.length,levels:areas.levels,descriptors:areas.descriptors,missing}
         l.stop()
         const result=await l.restore(record)
         if(!result.ok)throw Error(result.reason)
         snap(label+'-restored','normal','wide')
       }else if(!l.cancel(r.token))throw Error('cancel')
       const path=Array.from({length:120},()=>l.advance(1/120)[0])
       reference??=path
       const events=l.trace().actions.map(e=>e.kind).filter(k=>!['sample','swing','reaction'].includes(k))
       trials.push({label,reload,trip:record.trip,events,max:Math.max(...path.map((s,i)=>error(s,reference[i]))),count:l.count(),record:record.saved})
     }
   }
   await start()
   const initial=l.place('tennis',[1,2,-3],[0,0,-10]).body
   const before=JSON.stringify(l.trace())
   const paths=[0,.1,4].map(s=>l.predict(s))
   const unchanged=before===JSON.stringify(l.trace())
   const actual=[initial]
   while(actual.length<361&&!l.trace().events.some(e=>e.kind==='impact'))actual.push(l.advance(1/120)[0])
   const impact=l.trace().events.find(e=>e.kind==='impact')
   const last=paths[2].at(-1)
   const prediction={unchanged,lengths:paths.map(p=>p.length),actual:actual.length,
     max:Math.max(...paths.flatMap(p=>p.slice(0,actual.length-1).map((b,i)=>error(b,actual[i])))),
     gap:Math.abs(last.position[1]-l.trace().origin[1]-.0335),time:impact?.time}
   await start()
   l.place('tennis',[1,2,-3],[0,0,-1])
   const wind=[true,false,true].map(closed=>{
     l.environment({closed,wind:[2.435925,0,-.562378]})
     l.advance(1/120)
     return l.trace().forces.at(-1).wind
   })
   const late=await l.failLoad()
   await start()
   l.advance(1)
   const audit=l.audit(owners)
   l.clear()
   return {images,trials,prediction,wind,late,audit}
 },owners)
 evidence(out,'8',result)
 const {prediction:p,late,audit}=result
 for(const t of result.trials){
   assert(t.max<.005&&t.count[1]===1&&t.count[2]===1)
   assert.equal(t.events.filter(e=>e==='released').length,+!t.reload)
   assert(!t.events.includes('hit'))
 }
 assert.deepEqual(p.lengths,[1,13,p.actual])
 assert(p.unchanged&&p.gap<=.005&&p.max<=.005)
 assert.deepEqual(result.wind,[[0,0,0],[2.435925,0,-.562378],[0,0,0]])
 assert(!late.failure.ok&&!late.late.ok&&late.released===1&&late.count[2]===1&&late.travel>.5)
 assert.deepEqual(audit.checked,owners)
 assert.equal(audit.marks,22)
 for(const key of ['missing','stale','duplicates'])assert.deepEqual(audit.areas[key],[])
}

async function roam(page,out){
 const {plays}=await import('../../../src/park-games.ts')
 const {local}=await import('../../../src/geo.ts')
 const {origin,yaw}=plays().find(p=>p.kind==='football')
 const [x,z]=local(...origin,yaw,0,-1.61)
 await page.evaluate(async pose=>{
   walk.bodyLab.clear()
   if(!await walk.go(...pose))throw Error('practice mark')
   walk.update(0,true)
 },[x,z,yaw,.128])
 const sample=frames=>page.evaluate(([frames,x,z])=>{
   const {life,scene,p,update}=walk
   for(let i=0;i<frames;i++)update(1/60)
   const balls=[]
   scene.traverseVisible(o=>{if(o.name==='football ball')balls.push(o.position.toArray())})
   const dist=b=>Math.hypot(b[0]-x,b[2]-z)
   return {motion:life.motion??null,ball:balls.sort((a,b)=>dist(a)-dist(b))[0],pose:[p.x,p.y,p.z]}
 },[frames,...origin])
 const before=await sample(2)
 await page.keyboard.press('e')
 const away=await sample(3)
 await page.evaluate(yaw=>{walk.chase.place(yaw,.128);walk.update(0,true)},yaw+Math.PI)
 await sample(2)
 await page.keyboard.press('e')
 const kick=await sample(4),flight=await sample(25),recovered=await sample(360)
 evidence(out,'roam',{images:{},before,away,kick,flight,recovered})
 assert(!away.motion&&kick.motion==='kick'&&!recovered.motion)
 assert.deepEqual(recovered.ball,before.ball)
 assert(Math.hypot(...flight.ball.map((v,i)=>v-before.ball[i]))>1)
}
