// Milestones 1–3. Curator pose and seed, with the current streamed build and capture harness.
import {mkdirSync,readFileSync,writeFileSync,statSync,realpathSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle,boundary} from '../../../src/things/capture-harness/browser.mjs'
import {draft,audit} from './audit.mjs'
import {finalOptions,finalCases,registryCases} from './finals.mjs'
import {publicInput,projection,sweep} from './scale.mjs'
import {parsePage} from './pages.mjs'
import {mc,other,lab,phr,office,day,fixture,examFixture,section,patterns,samples,failures,errors as rejectionReasons} from './fixtures.mjs'
import {budget} from './cost.mjs'

import {cases as exercise,options} from './cases.mjs'
const milestone=Number(process.argv[2])
assert([1,2,3].includes(milestone))
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const {root:draftRoot,reader,venues,buildings}=await draft(out)
const census=milestone===3?await audit(join(out,'census')):null
let stress
const place=JSON.parse(readFileSync('tools/world/findings/system-learning/baseline.json')).places['MC 2065']
assert.deepEqual(place.pose,[-131.44527,3.973,-206.92355,2.67327,.14])
assert.equal(venues.find(v=>v.type==='office').id,office)
const cases={},captures=[]
function save(name,value){
  writeFileSync(join(out,name+'.json'),JSON.stringify(value,null,2)+'\n')
}
async function setup(page,url,phone){
  const [x,,z,yaw,pitch]=place.pose
  const c={device:phone?'phone':'desktop',when:'2026-10-06T09:50:00-04:00',sky:'Clear',seed:12345,
    pose:[x,z,yaw,pitch],wait:['game','fonts','terrain','pose']}
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null,stale:false}}))
  if(!phone)await page.route('**/assets/things/campus-room-registry/**',r=>{
    const name=new URL(r.request().url()).pathname.split('/campus-room-registry/')[1]
    assert(/^(release|[a-f0-9]{64}\/(manifest|index|[a-f0-9]{64}))\.json$/.test(name))
    return r.fulfill({path:join(draftRoot,name),contentType:'application/json'})
  })
  await page.addInitScript({content:'window.realNow=performance.now.bind(performance);\n('+prime+')('+JSON.stringify(c)+');'})
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&walk.timetableQA&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0'
  })
  await page.evaluate(settle,c)
  const ready=await page.evaluate(async({building,level,pose:[x,y,z,yaw,pitch]})=>{
    const w=walk
    const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===building),level)
    await r.ready
    w.rooms.enter(r);w.p.teleport(x,y,z,yaw);w.chase.place(yaw,pitch);w.update(0,true)
    await __take.drain();w.render();await document.fonts.ready
    const gl=w.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {room:r.at(x,z),level:r.level,info:w.info(),prompt:document.querySelector('#act')?.innerText,
      gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),state:w.timetableQA.read(),sky:w.waterloo.value.sky}
  },place)
  console.log('M',ready.room,ready.prompt,ready.gpu,ready.state.live,ready.state.now.date,ready.state.now.minute)
  assert.equal(ready.room,'MC 2065');assert.equal(ready.level,2)
  assert(!ready.info.blocked&&!ready.info.wet)
  assert.equal(ready.sky,'Clear')
  if(!phone)assert.match(ready.prompt,/Sit down/)
  assert.equal(ready.state.now.instant,Date.parse(c.when))
  assert.equal(ready.state.live.ready,false)
  assert.equal(ready.state.production.exam.status,'unknown')
  assert.equal(ready.state.production.demand.status,'unknown')
  assert.equal(ready.state.production.itinerary.status,'unknown')
  assert.equal(ready.state.rooms,phone?'unavailable':'ready')
  assert(ready.gpu&&!/swiftshader|llvmpipe|software/i.test(ready.gpu))
  return ready
}
async function snap(page,name){
  const path=join(out,name+'.jpg')
  await page.screenshot({path,quality:90})
  assert(statSync(path).size>1000)
  captures.push(name)
}
async function pair(page,name){
  const counts=[],seed=await page.evaluate(()=>__take.seed)
  for(const wide of [false,true]){
    counts.push(await page.evaluate(async wide=>{
      await __take.drain()
      const qa=walk.timetableQA
      let last
      for(let i=0;i<10;i++){
        qa.renderPair(wide)
        const {calls,triangles}=walk.info()
        if(last?.calls===calls&&last.triangles===triangles)return last
        last={calls,triangles}
      }
      throw Error('Unstable draw')
    },wide))
    await snap(page,name+(wide?'-wide':'-normal'))
  }
  await page.evaluate(s=>{walk.render();__take.seed=s},seed)
  return counts
}
async function verify(page){
  const registry=[]
  for(const [code,label,id] of [['MC','2065',mc],['MC','2066',other],['PHR','2019',lab],['PHR','1008',null]]){
    const hit=await page.evaluate(([code,label])=>walk.timetableQA.verify(code,label),[code,label])
    registry.push(hit)
    if(!id){assert.equal(hit.status,'missing');continue}
    const row=venues.find(v=>v.id===id)
    assert.equal(buildings.get(row.parent).code,code)
    assert.equal(hit.id,id);assert.equal(hit.revision,reader.revision)
    assert.equal(hit.limit,row.limit);assert.equal(hit.physical,row.physical)
    assert(!hit.teaching&&!hit.complete)
  }
  const initial=await page.evaluate(boundary,{tick:0,views:[]})
  save('actors',initial.actors)
  const input=fixture()
  const before=await pair(page,'1-before')
  const first=await page.evaluate(({input,day,mc,office})=>{
    const q=walk.timetableQA,t=q.create(input)
    const phases=[509,510,589,590,599,600,679,680].map(m=>{
      q.pin(day,m)
      const b=q.query(mc)
      return b.group??b.status
    })
    const a=q.pin(day,590),b=q.pin(day,600)
    q.pin(day,590)
    return {phases,next:t.next(mc,a).group,between:t.bookings(mc,a,b).length,office:q.query(office).status,
      missing:q.query('absent').status,trace:q.trace(),status:t.status()}
  },{input,day,mc,office})
  assert.deepEqual(first.phases,['free','A','A','free','free','B','B','free'])
  assert.equal(first.office,'free');assert.equal(first.missing,'unknown')
  assert.equal(first.next,'B');assert.equal(first.between,0)
  const seed=await page.evaluate(()=>__take.seed)
  await page.keyboard.press('p')
  await page.waitForTimeout(1000)
  await page.getByRole('button',{name:'Timetable',exact:true}).click({timeout:6000})
  const phone=await page.evaluate(()=>({body:walk.city.panel.innerText,header:document.body.innerText}))
  await snap(page,'1-elective')
  await page.waitForTimeout(1000)
  await page.keyboard.press('Escape')
  // A frozen scene does not refresh the ordinary action after closing a panel.
  // Preserve the harness random stream across draw-time UUID allocation.
  const prompt=await page.evaluate(s=>{
    walk.update(0,true);walk.render();__take.seed=s
    return document.querySelector('#act')?.innerText
  },seed)
  assert.match(prompt,/Sit down/)
  assert.match(phone.body,/MC 2054/);assert.match(phone.header,/9:50/)
  const afterPhone=await page.evaluate(mc=>({status:walk.timetableQA.read().status,room:walk.timetableQA.query(mc).status}),mc)
  assert.deepEqual(afterPhone,{status:first.status,room:'free'})
  cases[1]={registry,first,phone:phone.body,before,after:await pair(page,'1-after')}
  console.log('1',first.phases,phone.body.slice(0,140))

  await pair(page,'2-before')
  const winter=patterns('1271')
  winter.sections=[section('F',510,1,{term:'1271',component:'TUT',patterns:[{id:'1',days:[5],start:510,end:560,room:mc}]})]
  cases[2]=await page.evaluate(({mc,fall,spring,winter})=>{
    const q=walk.timetableQA
    let t=q.create(fall)
    const daily=d=>t.bookings(mc,q.pin(d,0),q.pin(d,1439))
    const week=[5,6,7,8,9].flatMap(d=>daily('2026-10-0'+d))
    for(const b of week){
      if(t.roomAt(mc,b.start).meeting!==b.meeting||t.roomAt(mc,b.end-1).meeting!==b.meeting||
        t.roomAt(mc,b.end).status!=='free')throw Error('Failed boundary '+b.meeting)
    }
    const empty=[...Array.from({length:9},(_,i)=>'10-'+(10+i)),'12-09','12-10','12-24']
    if(empty.some(d=>daily('2026-'+d).length))throw Error('Unexpected class')
    t=q.create(spring)
    const substitute=daily('2026-08-04')
    t=q.create(winter)
    return [week.length,week.reduce((n,r)=>n+r.endMinute-r.startMinute,0),empty.length,substitute.length,
      substitute.at(-1).endMinute,daily('2026-04-06').length]
  },{mc,fall:patterns(),spring:patterns('1265'),winter})
  assert.deepEqual(cases[2],[39,2310,12,9,1040,1])
  console.log('2',cases[2])
  await pair(page,'2-after')

  await pair(page,'3-before')
  const variants=failures()
  cases[3]=await page.evaluate(({mc,phr,lab,day,data,variants})=>{
    const q=walk.timetableQA,t=q.create(data)
    const list=(id,date)=>t.bookings(id,q.pin(date,0),q.pin(date,1439))
    const found=[[mc,day],[phr,day],[lab,day],[phr,'2026-10-05'],[phr,'2026-10-08']].map(([id,d])=>{
      const records=list(id,d)
      if(records.length!==1)throw Error('Duplicate '+id)
      const [b]=records
      return [b.members[0].number,b.startMinute,b.endMinute,b.count]
    })
    const rejected={}
    for(const [key,input] of Object.entries(variants)){
      try{q.install(input)}catch(e){rejected[key]=String(e)}
      if(!rejected[key]||q.query(lab,q.pin(day,600)).count!==41||t.status().revision!==data.revision)
        throw Error('Atomic refresh failed '+key)
    }
    q.install({...data,revision:'recovered'})
    return {found,rejected,late:list(phr,'2026-10-29').length,recovered:t.status()}
  },{mc,phr,lab,day,data:samples(),variants})
  assert.deepEqual(cases[3].found,[['6365',690,770,51],['7195',960,1070,125],['7388',510,620,41],
    ['7195',780,950,125],['7195',750,920,125]])
  assert.equal(cases[3].late,0);assert.equal(cases[3].recovered.revision,'recovered')
  assert.equal(cases[3].recovered.fault,undefined)
  for(const [k,reason] of Object.entries(rejectionReasons))assert.match(cases[3].rejected[k],reason)
  const orphan='Level: Undergraduate , Term: 1269 , Subject: CS , Course Number: <P><TABLE><TR>'+
    '<TD></TD>'.repeat(10)+'<TD>08:30-09:50T</TD><TD></TD></TR></TABLE></main>'+
    'Information last updated: <B>2026/12/20</B></HTML>'
  assert.throws(()=>parsePage(orphan,'under','1269','CS'),/Orphan continuation/)
  cases[3].rejected.orphan='Orphan continuation at import'
  cases[3].interruption=await page.evaluate(({input,mc,day})=>{
    const q=walk.timetableQA
    const {clock,service,dispose}=q.isolated(input,q.pin(day,590))
    try{
      const at=m=>clock.resolve(day,m)[0]
      const ask={owner:'probe',id:'1',reason:'wait',untilMs:at(690)}
      clock.registerSchedule('call','phone',{once:[{id:'test',instant:at(600),kind:'interrupt',reason:'call'}]})
      const preview=clock.preview(ask),old=service.roomAt(mc)
      const stop=clock.skip(ask),held=service.roomAt(mc)
      const resume=clock.skip({...ask,id:'2'})
      return [preview.status,old.status,stop.status,held.group,stop.reached-stop.old,
        resume.status,service.roomAt(mc).status,resume.reached-resume.old,q.read().now.minute]
    }finally{dispose()}
  },{input,mc,day})
  assert.deepEqual(cases[3].interruption,['interrupted','free','interrupted','B',600000,
    'complete','free',5400000,590])
  console.log('3',cases[3].found,cases[3].interruption)
  await pair(page,'3-after')

  if(milestone>=2)for(const n of [4,5,6]){
    const before=await pair(page,n+'-before')
    cases[n]=await page.evaluate(exercise,options(n))
    const after=await pair(page,n+'-after')
    assert.deepEqual(after,before)
    console.log(n,cases[n])
    save('checks',{cases,captures})
  }
  if(milestone===3){
    for(const n of [7,8]){
      const before=await pair(page,n+'-before')
      cases[n]=await page.evaluate(finalCases,finalOptions(n))
      assert.deepEqual(await pair(page,n+'-after'),before)
      console.log(n,cases[n])
    }
    const before=await pair(page,'9-before')
    assert(!census.ready&&reader.revision===census.report.registry)
    const handles=await page.evaluate(([revision,venues])=>walk.timetableQA.audit(revision,venues),[reader.revision,venues])
    assert.equal(handles.checked,venues.length)
    assert.equal(handles.named,2)
    assert.equal(handles.authorized,0)
    const data=examFixture([10],['MC']),next=examFixture([10],['MC'],'2027-04-15')
    next.year=2027
    const registry=await page.evaluate(registryCases,{data,next,mc})
    const terms={}
    for(const [term,stats] of Object.entries(census.report.terms)){
      const source=publicInput(term,reader.revision,venues)
      const live=await page.evaluate(input=>walk.timetableQA.fullData(input),source)
      assert.equal(live.revision,stats.revision)
      assert.equal(live.occurrences,stats.occurrences)
      assert.equal(live.papers,stats.exams.estimatedPapers)
      assert.equal(live.writers,stats.exams.writers)
      assert.equal(live.unavailable,3*venues.length*live.boundaries)
      assert(!live.complete&&!live.live&&!live.teaching)
      const input=projection(source)
      const result=await page.evaluate(sweep,{input})
      const repeat=await page.evaluate(sweep,{input})
      assert.deepEqual(repeat,result)
      assert.equal(result.writers,live.writers)
      assert.equal(result.papers,live.papers)
      terms[term]={live,projection:result}
      console.log('9',term,live.unavailable,result)
      if(!stress||stress.result.writers<result.writers)stress={input,result}
    }
    cases[9]={ready:census.ready,registry,handles,terms}
    save('checks',{cases,captures})
    assert.deepEqual(await pair(page,'9-after'),before)
  }
  await page.evaluate(data=>{walk.timetableQA.create(data)},input)
  const start=await pair(page,'10-before')
  const measure=async (input,sample)=>page.evaluate(({input,day,mc,sample})=>{
    const q=walk.timetableQA,instant=sample?.instant??q.pin(day,590),t=q.create(input,instant),expected=sample?.expected??'free'
    const clock=performance.now,original=window.fetch,storage=Storage.prototype
    const saved=new Map(),nodes=()=>{let n=0;walk.scene.traverse(()=>n++);return n}
    let network=0,io=0,success=0
    const times=[],before=nodes()
    for(const name of ['getItem','setItem','removeItem','clear','key']){
      const fn=storage[name]
      saved.set(name,fn)
      storage[name]=function(...args){io++;return fn.apply(this,args)}
    }
    window.fetch=(...args)=>{network++;return original(...args)}
    try{
      performance.now=realNow
      for(let i=0;i<6;i++){
        const start=performance.now()
        for(let j=0;j<100000;j++)success+=Number(t.roomAt(mc,instant).status===expected)
        times.push(performance.now()-start)
      }
      return {times,success,median:times.slice(1).sort((a,b)=>a-b)[2],network,io,nodes:nodes()-before}
    }finally{
      window.fetch=original;performance.now=clock
      for(const [k,v] of saved)storage[k]=v
    }
  },{input,day,mc,sample})
  const bench=await measure(input)
  const projected=stress&&await measure(stress.input,stress.result)
  if(projected){
    assert.equal(projected.success,600000)
    assert.equal(projected.network+projected.io+Math.abs(projected.nodes),0)
    assert(projected.median<=20)
  }
  const end=await pair(page,'10-after')
  cases[10]={start,end,...bench,projected}
  console.log('10',cases[10])
  assert.deepEqual(end,start)
  assert.equal(bench.success,600000)
  assert(bench.median<=20)
  assert.equal(bench.network+bench.io+Math.abs(bench.nodes),0)
  const final=await page.evaluate(boundary,{tick:0,views:[]})
  assert.deepEqual(final.actors,initial.actors)
  assert.equal(captures.length,milestone===3?41:milestone===2?29:17)
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(90000)})
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      '--use-angle=metal','--ignore-gpu-blocklist','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
    for(const phone of [false,true]){
      const device=phone?'phone':'desktop',errors=[]
      const context=await browser.newContext({viewport:phone?{width:844,height:390}:{width:960,height:540},
        deviceScaleFactor:1,hasTouch:phone,isMobile:phone,timezoneId:'America/Toronto',locale:'en-CA'})
      try{
        const page=await context.newPage()
        page.setDefaultTimeout(90000)
        page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
        page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,250))})
        const ready=await setup(page,url,phone)
        save(device,ready)
        if(!phone)await verify(page)
        // The phone profile skips the case captures. Wait for its streamed
        // region too, including loads scheduled by the first interior draw.
        await page.evaluate(boundary,{tick:0,views:[]})
        await page.evaluate(async()=>{
          let last='',same=0
          for(let i=0;i<120;i++){
            await new Promise(requestAnimationFrame)
            await __take.drain()
            walk.render()
            const {calls,triangles,geometries,textures}=walk.info()
            const next=[calls,triangles,geometries,textures].join('/')
            same=last===next?same+1:0
            last=next
            if(same>=12)return
          }
          throw Error('Unstable interior before budget pairs')
        })
        cases[device]=await budget(page,phone,milestone,stress)
        console.log('cost',device,cases[device].summary)
        await page.evaluate(()=>walk.timetableQA.dispose())
        assert.deepEqual(errors,[])
        save('checks',{cases,captures})
      }finally{await context.close()}
    }
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null&&!server.signalCode){const done=once(server,'exit');server.kill();await done}
    }
  }
})
