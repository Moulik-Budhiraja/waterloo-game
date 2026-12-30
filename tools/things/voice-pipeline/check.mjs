// node tools/things/voice-pipeline/check.mjs 1 ../voice-proof
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync,copyFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from '../subtitles-and-captions/build.mjs'
import {audit} from '../sound-asset-pipeline/pack.mjs'
import {messages} from '../../../src/things/localized-text-system/messages.ts'
import {levels} from '../sound-asset-pipeline/meter.mjs'
import {auditRelease,rehearsal} from './pack.mjs'
import {devices} from './devices.mjs'
import {city,capacity,street,auditCity} from './city.mjs'

const milestone=Number(process.argv[2])
assert([1,2,3].includes(milestone))
const out=resolve(process.argv[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const path=name=>resolve(out,name)
const save=(name,value)=>writeFileSync(path(name+'.json'),JSON.stringify(value,null,2))
const epoch=Date.parse('2026-09-17T21:03:00Z'),L=461.62,F=460.9
const release=await auditRelease(audit())
const pack=await rehearsal(out,milestone>=2,milestone===3)
if(milestone===3)auditCity(pack,save)
const written=new Set(['connections.speech.i-can-wait-amount-job-kept','connections.speech.step-closer-to-check-in',
  'connections.speech.and-trade-numbers'])
const ledger=messages.filter(m=>m.channel==='speech'&&(['neighbours','connections'].includes(m.owner)||
  m.id==='subtitles-and-captions.speech.arrival'))
  .map(m=>({key:m.id,reference:pack.takes.filter(t=>t.line.key===m.id).length,
    missing:written.has(m.id)?'written only':('no approved take for '+m.id)}))
save('coverage',{release,ledger,referenceOnly:pack.takes.map(t=>({
  asset:t.asset,languages:t.score.phrases.map(p=>p.language),review:t.rights.review
})),limits:'Local English inferred. No accent, language or listening sign-off. No face deformation.'})
console.log('Prepared',pack.takes.length,'original rehearsals,',release,'production takes')
await withGame(out,async root=>{
  for(const d of pack.deliveries)copyFileSync(path(d.path),resolve(root,d.path))
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist','--disable-partial-raster']})
    const cases=['cast','faults','accept','deadline','fallback','rapid']
    if(milestone>=2)cases.push('routes','programme','languages')
    if(milestone===3)cases.unshift('city','capacity','street')
    for(const variant of cases){
      if(process.env.VOICE_CASES&&!process.env.VOICE_CASES.split(',').includes(variant))continue
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      try{await run(page,url,variant)}finally{await page.close()}
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
},'../../../tools/things/voice-pipeline/fixture.mjs',true)

async function run(page,url,variant){
  console.log(variant)
  const errors=[],rows=[],pictures=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(([epoch,pack])=>{
    if(location.protocol!=='http:')return
    window.voiceRehearsal=pack
    window.reverseCast=sessionStorage.getItem('reverse')==='true'
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    Date.now=()=>epoch
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },[epoch,variant==='fallback'?null:pack])
  async function start(){
    await page.goto(url,{timeout:120000})
    await page.waitForFunction(()=>window.walk?.things.ready&&window.captionProbe?.ready&&walk.voiceQA&&
      document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
    await page.evaluate(async x=>{
      await document.fonts.ready
      await walk.voiceQA.pose(x)
      await walk.streaming.auditTown()
    },L)
    await page.waitForLoadState('networkidle')
    if(!await page.evaluate(()=>walk.sound.enabled))await page.click('#audio')
    await page.evaluate(async()=>{await walk.sound.engine.ready;walk.audioQA.record()})
    await page.waitForFunction(()=>walk.sound.engine.active&&walk.sound.engine.ctx.state==='running')
    const start=await page.evaluate(()=>{
      const {homes,voiceQA:q,residents:r,crowd}=walk,{s}=homes
      return {cast:q.service.cast('p0003'),minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,phase:s.phase,
        revision:s.revision,holder:s.inventory.books,position:homes.actors[2].group.position.toArray(),
        actors:homes.actors.map(a=>r.service.forBody(a)),selected:crowd.selected.map(a=>a.id),fighting:crowd.encounters.active.size,
        fleeing:crowd.flee.size,offer:homes.offer()?.[0],...walk.info()}
    })
    console.log('L',start.cast,start.actors,start.position,start.selected,start.y,start.offer)
    assert.equal(start.cast.key,'C')
    assert.equal(start.cast.style,'measured-engaged')
    assert.equal(start.offer,'hello')
    assert.equal(start.phase,'offered')
    assert.equal(start.revision,1)
    assert.equal(start.holder,'p0003')
    assert.equal(start.sky,'Clear')
    assert.equal(Math.floor(start.minute),1023)
    assert(!start.blocked&&!start.wet&&!start.fighting&&!start.fleeing)
    assert(Math.abs(start.y-11.42875)<.001)
    assert(start.position.every((v,i)=>Math.abs(v-[462.8,11.44325,-689.15][i])<.001))
    assert.deepEqual(start.actors,['p0001','p0002','p0003','p0004'])
    assert.deepEqual(start.selected,[1116,499,498,1119,503,1457,1118])
    return start
  }
  async function warm(){
    const results=await page.evaluate(()=>walk.voiceQA.warm())
    console.log('warm',results)
    assert.equal(results.filter(v=>v==='ready').length,variant==='fallback'?0:3)
  }
  async function pair(id){
    for(const wide of [false,true]){
      pictures.push(await page.evaluate(wide=>{
        const q=walk.voiceQA
        q.renderPair(wide)
        const {calls,triangles,textures}=walk.info()
        return {wide,calls,triangles,textures,mix:q.mix().filter(c=>c.owner==='voice-pipeline'),
          captions:q.sample().active,mouth:q.trace().at(-1)}
      },wide))
      await page.screenshot({path:path(id+(wide?'-wide':'-follow')+'.jpg'),quality:91})
    }
    await page.evaluate(()=>walk.render())
  }
  const starts=()=>page.evaluate(()=>walk.voiceQA.trace().filter(e=>e.event==='started'))
  async function row(input){
    const result=await page.evaluate(()=>{
      const {homes:h,voiceQA:q,residents:r}=walk
      return {phase:h.s.phase,revision:h.s.revision,holder:h.s.inventory.books,offer:h.offer()?.[0],
        meetings:r.service.edge('p0003','player').familiarity,agreements:r.service.recall('p0003',{kind:'books'}).filter(m=>m.outcome==='agreed').length,
        busy:h.busy,caption:q.sample().active.filter(c=>c.channel==='speech'),last:q.trace().at(-1),
        active:q.mix().filter(c=>c.bus==='speech'),panel:walk.city.open?walk.city.panel.querySelector('p').innerText:'',y:walk.info().y}
    })
    rows.push({input,...result})
    console.log(input,result.phase,result.meetings,result.last?.event,result.last?.line,result.last?.reason,result.caption.length)
    return result
  }
  let now=0
  async function step(to,key){
    const dt=to-now
    now=to
    await page.evaluate(([dt,to])=>{captionProbe.clock(to*1000);walk.update(dt)},[dt,to])
    if(key==='F'||key==='L')await page.evaluate(x=>walk.voiceQA.pose(x),key==='F'?F:L)
    else if(key==='down'||key==='repeat')await page.keyboard.down('e')
    else if(key==='up')await page.keyboard.up('e')
    else if(key){
      if(variant==='deadline'&&to===.20)await page.evaluate(()=>walk.homes.update({...walk.waterloo.value,minute:1027},0,false))
      await page.keyboard.press(key)
    }
    await page.evaluate(()=>{captionProbe.tick()})
    return row(key)
  }
  const initial=await start()
  await pair(variant+'-before')
  try{
    if(variant==='city'||variant==='capacity'||variant==='street'){
      await ({city,capacity,street})[variant]({page,pair,save})
      if(variant==='capacity')save('capacity-views',await performanceCheck(page))
    }else if(['routes','programme','languages'].includes(variant)){
      await devices({page,variant,pair,path,save,pack})
    }else if(variant==='cast'){
      const pins=await page.evaluate(()=>rehearsal.pins())
      assert.equal(pins[0].key,'B')
      assert.equal(pins[0].reason,undefined)
      assert.equal(pins[1].key,'B')
      assert.equal(pins[1].reason,'unavailable pin')
      save('pins',pins)
      await step(.1)
      await warm()
      const r=await step(.2,'e')
      assert.equal(r.active.length,1)
      assert.equal(r.active[0].speaker,'p0003')
      assert.equal(r.caption.length,1)
      await page.evaluate(async()=>{
        // Sample the actual context between positive frames. Screenshot I/O
        // must not determine whether a short line was interrupted.
        await new Promise(resolve=>setTimeout(resolve,55))
        walk.voiceQA.service.update()
        captionProbe.tick()
        walk.render()
      })
      const trace=await page.evaluate(()=>walk.voiceQA.trace())
      assert.equal((await starts()).length,1)
      assert(trace.some(e=>e.bound&&e.sample>0&&e.weights?.rest!==1))
      await step(.3,'Escape')
      const data=await page.evaluate(()=>{
        walk.things.flush()
        sessionStorage.setItem('reverse','true')
        return {trace:walk.voiceQA.trace(),save:walk.voiceQA.service.save(),stats:rehearsal.stats()}
      })
      save('initial',data)
      assert.equal(data.trace.at(-1).weights.rest,1)
      assert.notEqual(data.trace.at(-1).reason,'complete')
      const second=await start()
      assert.deepEqual(second.cast,initial.cast)
      await warm()
      await page.keyboard.press('e')
      await page.evaluate(async()=>{
        await new Promise(resolve=>setTimeout(resolve,60))
        walk.voiceQA.service.update()
        captionProbe.tick()
        walk.render()
      })
      await pair('greeting')
      await page.keyboard.press('Escape')
      await offline(page)
      save('performance',await performanceCheck(page))
      const drained=await page.evaluate(async()=>{
        walk.voiceQA.service.clear()
        await new Promise(resolve=>setTimeout(resolve,50))
        return {stats:rehearsal.stats(),service:walk.voiceQA.inventory()}
      })
      save('drained',drained)
      assert.equal(drained.stats.leases+drained.stats.pins+drained.stats.jobs+drained.stats.voice,0)
      assert(drained.stats.maxVoice>0&&drained.stats.maxVoice<=16000000)
      assert.equal(drained.service.live+drained.service.registrations,0)
    }else if(variant==='rapid'){
      await warm()
      const script=['down','repeat','up','1','Escape','e','1','2','e','1','Escape','F','e','L','e','1','Escape']
      for(const [i,key] of script.entries()){
        const r=await step((i+1)/25,key)
        if(key==='F'){assert(!r.offer);assert(Math.abs(r.y-11.41075)<.001);await pair('far')}
        if(key==='Escape'||key==='2'){assert(!r.caption.length&&!r.active.length);assert.equal(r.last.weights.rest,1)}
      }
      const expected=['hello','request','hello','request','hello','walk','hello','walk']
      const admitted=await page.evaluate(()=>walk.voiceQA.trace().filter(e=>e.event==='phrase'))
      save('phrases',{expected,admitted})
      assert.deepEqual(admitted.map(e=>e.phrase),expected)
      assert.deepEqual((await starts()).map(e=>e.line.split('.').at(-1)),expected)
      assert.deepEqual((await starts()).filter(e=>e.line==='neighbours.speech.hello').map(e=>e.take),['2','3','0','1'])
      assert((await starts()).every(e=>e.cast==='C'))
      assert.equal(rows[2].meetings,1)
      assert.equal(rows[4].revision,1)
      assert.equal(rows[7].phase,'retry')
      assert.equal(rows[7].revision,2)
      assert.equal(rows[12].meetings,3)
      assert.equal(rows.at(-1).meetings,4)
      assert(rows.every(r=>!r.agreements&&r.holder==='p0003'))
      assert.match(rows[3].panel,/missed our pickup/)
      assert.match(rows[9].panel,/walk over/)
      assert.equal(rows[9].panel,rows[15].panel)
      await pair('returned')
      // A pointer must take the same path, including when the player has
      // switched subtitles off. Bus mute must interrupt even without Escape.
      await page.evaluate(()=>captionProbe.configure({speech:false}))
      const silent=await step(.72,'e')
      assert.equal(silent.caption.length,0)
      assert.equal(silent.active.length,1)
      await page.locator('#phonePanel > div button').first().click()
      const reply=await row('pointer')
      assert.match(reply.panel,/walk over/)
      assert.equal(reply.active.length,1)
      const ended=await page.evaluate(()=>{
        const a=walk.sound.service
        const {user,policy,duck}=a.levels().buses.speech
        a.setBus('speech',0,policy,duck)
        a.setBus('speech',user,policy,duck)
        return {last:walk.voiceQA.trace().at(-1),active:a.activeCues().filter(c=>c.bus==='speech')}
      })
      assert.equal(ended.last.reason,'interrupted')
      assert.equal(ended.last.weights.rest,1)
      assert.equal(ended.active.length,0)
      await page.keyboard.press('Escape')
    }else if(variant==='faults'){
      await page.click('#audio')
      for(const [i,fault] of ['disabled','404','decode','timeout','held'].entries()){
        if(i===1){
          await page.click('#audio')
          await page.waitForFunction(()=>walk.sound.engine.active&&walk.sound.engine.ctx.state==='running')
          // Let proximity prepare its own set first. The forced failure
          // below then has one producer and a known completion point.
          await page.evaluate(async()=>{walk.update(.001);await walk.voiceQA.warm()})
        }
        await page.evaluate(async fault=>{
          const q=walk.voiceQA
          q.service.clear()
          rehearsal.fault(fault==='timeout'?'held':fault)
          window.pending=q.warm()
          if(fault!=='held')await pending
        },fault)
        if(fault==='held')await page.waitForFunction(()=>rehearsal.waiting()===8)
        const r=await step(i*.08+.04,'e')
        assert(!r.active.length&&!r.caption.length)
        assert.match(r.panel,/nice to see you/)
        assert.equal(r.last.event,'ended')
        if(fault==='disabled')assert.equal(r.last.reason,'disabled')
        if(fault==='404')assert.match(r.last.reason,/Missing audio/)
        if(fault==='decode')assert.match(r.last.reason,/decod/i)
        if(fault==='timeout')assert.match(r.last.reason,/timeout/)
        if(fault==='held')assert.equal(r.last.reason,'pending')
        await step(i*.08+.08,'Escape')
      }
      assert.equal((await starts()).length,0)
      await page.evaluate(async()=>{
        const old=rehearsal
        walk.things.stop();walk.things.stop()
        await walk.things.restart()
        await walk.sound.engine.ready
        old.resume()
        await pending
        walk.update(0,true)
      })
      await page.waitForFunction(()=>walk.sound.engine.active&&walk.sound.engine.ctx.state==='running')
      await warm()
      assert.equal((await starts()).length,0)
      now=0
      const fresh=await step(.04,'e')
      assert.equal(fresh.active.length,1)
      assert.equal(fresh.caption.length,1)
      assert.equal((await starts()).length,1)
      assert.equal(await page.evaluate(()=>captionProbe.trace().filter(e=>e.type==='start').length),1)
      await pair('recovered')
      await step(.08,'Escape')
    }else if(variant==='fallback'){
      await warm()
      const r=await step(.04,'e')
      assert.match(r.panel,/nice to see you/)
      assert(!r.caption.length&&!r.active.length)
      assert.equal(r.last.reason,'missing rendition')
      await pair('written')
      await step(.08,'Escape')
    }else{
      await warm()
      await step(.04,'e');await step(.16,'1')
      const r=await step(.20,'1')
      assert.equal(r.phase,variant==='accept'?'agreed':'retry')
      assert.equal(r.agreements,variant==='accept'?1:0)
      assert.equal(r.revision,2)
      assert.equal(r.holder,'p0003')
      assert(!r.busy&&!r.caption.length&&!r.active.length)
      await pair(variant)
    }
    assert.deepEqual(errors,[])
  }finally{
    save(variant,{initial,rows,pictures,errors,...await page.evaluate(()=>({trace:walk.voiceQA.trace(),
      cues:walk.audioQA.trace().filter(e=>e.owner==='voice-pipeline'),stats:window.rehearsal?.stats(),coverage:walk.voiceQA.inventory()}))})
  }
}
async function offline(page){
  const sets=new Map(),rows=[]
  for(const [i,take] of pack.takes.entries()){
    const bytes=Buffer.from(await page.evaluate(i=>rehearsal.dry(i),i),'base64')
    const pcm=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
    assert.equal(pcm.length,take.score.frames)
    assert(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
    const expected=readFileSync(path(take.asset+'.f32le')),control=new Float32Array(expected.buffer,expected.byteOffset,expected.length/4)
    let xx=0,xy=0,yy=0
    for(let j=0;j<pcm.length;j++){xx+=pcm[j]**2;xy+=pcm[j]*control[j];yy+=control[j]**2}
    const correlation=xy/Math.sqrt(xx*yy)
    assert(correlation>.99)
    const line=take.single?take.asset:take.line.key
    if(!sets.has(line))sets.set(line,[])
    sets.get(line).push({id:take.take,pcm:[pcm]})
    rows.push({asset:take.asset,line,original:take.original,frames:pcm.length,correlation})
    writeFileSync(path(take.asset+'-chrome.f32le'),bytes)
  }
  const meters=Object.fromEntries([...sets].map(([k,set])=>[k,levels('speech',set)]))
  save('chrome',{rows,meters,stats:await page.evaluate(()=>rehearsal.stats())})
  for(const result of Object.values(meters))assert(result.pass)
  for(const stop of [false,true]){
    const data=Buffer.from(await page.evaluate(s=>rehearsal.transfer(s),stop),'base64')
    writeFileSync(path((stop?'cancel':'complete')+'.f32le'),data)
    const pcm=new Float32Array(data.buffer,data.byteOffset,data.length/4)
    assert.equal(pcm.findIndex(v=>v!==0),4800)
    assert.equal(pcm.findLastIndex(v=>v!==0),stop?25199:47999)
    if(stop)assert(Math.abs(pcm[24720]-.0625)<.00001)
  }
}
async function performanceCheck(page){
  const result=await page.evaluate(()=>{
    const q=walk.voiceQA,ids=walk.homes.town.people.map(p=>p.id).sort()
    q.observe(false)
    const timing=q.bench(ids)
    const views=[false,true].map(wide=>{
      const draw=enabled=>{
        q.observe(enabled);q.renderPair(wide)
        const {calls,triangles,textures}=walk.info(),gl=walk.renderer.getContext(),pixels=new Uint8Array(960*540*4)
        gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return {stats:[calls,triangles,textures],pixels}
      }
      draw(true)
      const a=draw(true),b=draw(false)
      let max=0
      for(let i=0;i<a.pixels.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(a.pixels[i]-b.pixels[i]))
      return {wide,on:a.stats,off:b.stats,max}
    })
    q.observe(true)
    return {...timing,views}
  })
  console.log(result)
  for(const v of result.views){assert.deepEqual(v.on,v.off);assert(v.max<=1)}
  assert(result.median<50)
  return result
}
