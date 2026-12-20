// Run from the synchronized source. The HUD fixture and the mixer are independent.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from '../../../things/localized-text-system/build.mjs'
import {messages} from '../../../../src/things/localized-text-system/messages.ts'
import {resolver} from '../../../../src/things/localized-text-system/index.ts'
import {cueRef,cueLine,cueRecords} from '../../../../src/things/localized-text-system/cues.ts'
import {load} from '../../wishlist.mjs'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
const save=(file,data)=>writeFileSync(resolve(out,file+'.json'),JSON.stringify(data,null,2))
const deps=load().filter(x=>x.deps.includes('subtitles-and-captions')).map(x=>x.id)
const counts=['speech','sound'].map(channel=>{
  const rows=messages.filter(x=>x.channel===channel)
  return {channel,rows:rows.length,untranslated:rows.filter(x=>x['fr-CA']===null).length}
})
const catalogue=resolver()
const fr=r=>catalogue.resolve(r,'fr-CA')
const speech={phase:'start',bus:'speech',owner:'probe',key:'one',sequence:1,language:'ar',active:true,
  time:0,right:0,forward:1,gain:1,elevation:0,speaker:'private-id'}
const original='وصلت الحافلة.'
const sample=(change,args={})=>{
  const record=cueRef({...speech,...change},args)
  return [fr(record.field),fr(cueLine({resolve:fr},record))]
}
const arrival='subtitles-and-captions.speech.arrival'
const fallback=sample({language:'en-CA',textKey:'neighbours.speech.later'},{name:'Alex'})
const missing=sample({})
const wrong=sample({bus:'effects',textKey:arrival})
const literal=sample({},{original})
const keyed=sample({textKey:arrival},{original})
const records=cueRecords()
records.accept(speech,{original})
records.accept({...speech,phase:'end',active:false})
const repeated=records.accept(speech,{original})
assert.equal(fallback[0].fallback,'translation')
assert.equal(fallback[0].locale,'en-CA')
assert(fallback[1].runs.some(r=>r.lang==='en-CA'))
assert.equal(missing[0].text,'Paroles indisponibles')
assert.equal(wrong[0].text,'[Son indisponible]')
assert.equal(literal[0].runs[0].lang,'ar')
assert.equal(keyed[0].text,'L’autobus est là.')
save('catalogue',{deps,counts,fallback,missing,wrong,literal,keyed,repeated})
console.log(deps,counts,{repeated})

const epoch=Date.parse('2026-12-19T17:00:00Z')
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [width,height] of [[960,540],[320,480],[480,320]]){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width!==960,
        isMobile:width!==960,timezoneId:'UTC',reducedMotion:'reduce'})
      try{await record(page,url,width)}finally{await page.close()}
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})

async function record(page,url,width){
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(epoch=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    window.__take=true
    window.at=epoch
    Date.now=()=>window.at
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  await page.goto(url,{timeout:120000})
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.ui&&window.textProbe&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
  const pose=library=>page.evaluate(async library=>{
    const w=walk,c=w.chase.camera,p=w.p
    w.waterloo.set({sky:'Clear',minute:720})
    w.chase.distance=4.85
    await w.go(57.8,58.1,1.438,.084)
    if(library){
      const l=w.plan.layouts.find(l=>l.b.ref==='LIB')
      await w.go(...l.origin,0)
      const r=w.rooms.load(l);w.rooms.enter(r)
      p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
      await r.ready;w.update(0,true)
    }
    c.fov=56;c.updateProjectionMatrix();c.updateMatrixWorld()
    w.render();w.ui.resetTrace()
    await textProbe.settled()
  },library)
  for(const wide of [false,true]){
    const rows=[],film=[]
    const tick=async fn=>{
      const i=rows.length
      await page.evaluate(t=>{window.at=t;walk.ui.seek(t-Date.parse('2026-12-19T17:00:00Z'))},epoch+i*40)
      await fn?.()
      const row=await page.evaluate(async wide=>{
        await textProbe.settled()
        if(wide)textProbe.camera(true)
        const c=walk.chase.camera,n=document.querySelector('.ui-value[data-slot=caption]')
        const read=()=>{
          walk.render()
          const {calls,triangles,textures}=walk.info()
          return [calls,triangles,textures]
        }
        let prev=read(),same=0
        for(let i=0;i<40&&same<3;i++){
          await new Promise(requestAnimationFrame)
          const next=read()
          same=String(prev)===String(next)?same+1:0
          prev=next
        }
        if(same<3)throw Error('Unstable render')
        const style=n&&getComputedStyle(n),alpha=n?.style.opacity
        if(n)n.style.opacity='0'
        const hidden=read()
        if(n)n.style.opacity=alpha
        const after=read()
        const {x,y,z,yaw,pitch}=walk.info()
        return {place:document.querySelector('h1').textContent,position:[x,y,z,yaw,pitch],level:walk.rooms.active?.level,
          eye:c.position.toArray(),fov:c.fov,hud:walk.ui.read(),cue:textProbe.captions(),text:n?.innerText,
          rect:n?.getBoundingClientRect().toJSON(),visible:style?.visibility,size:style?.fontSize,line:style?.lineHeight,
          counters:[prev,hidden,after]}
      },wide)
      assert.deepEqual(row.counters[0],row.counters[1])
      assert.deepEqual(row.counters[1],row.counters[2])
      rows.push(row)
      film.push(await page.screenshot({type:'jpeg',quality:89,timeout:90000}))
      if(wide)await page.evaluate(()=>textProbe.camera(false))
    }
    await page.evaluate(()=>textProbe.reset())
    await pose(false)
    await tick()
    await tick(()=>page.evaluate(()=>{textProbe.cue('start');textProbe.cue('start','bark')}))
    await tick(()=>page.evaluate(()=>{textProbe.cue('update','speech',1,40,'Alex');textProbe.configure({locale:'fr-CA'})}))
    await tick(()=>page.evaluate(()=>textProbe.configure({text:1.5,subtitle:2})))
    await tick(()=>page.evaluate(()=>textProbe.cue('start','bark',2,120)))
    await tick(()=>page.evaluate(()=>textProbe.cue('end','bark',1,160)))
    await tick(()=>page.evaluate(()=>textProbe.cue('end','speech',1,200)))
    await tick(async()=>{
      await page.evaluate(()=>textProbe.cue('clear'))
      await pose(true)
      await page.evaluate(()=>textProbe.cue('update','speech',1,240))
    })
    await tick(()=>page.evaluate(()=>{textProbe.cue('start','speech',2);textProbe.cue('start','bark',3)}))
    await tick(()=>page.keyboard.down('e'))
    await tick(()=>page.keyboard.up('e'))
    await tick(()=>page.keyboard.press('Escape'))
    await tick(()=>page.evaluate(()=>textProbe.cue('clear')))
    await tick(()=>pose(false))
    assert.deepEqual(rows.map(r=>r.cue.records.length),[0,2,2,2,2,2,1,0,2,2,2,2,0,0])
    assert.equal(rows[7].level,2)
    assert.equal(rows[0].place,'Arts Quad')
    assert.equal(rows[5].cue.records.find(c=>c.key==='bark').sequence,2)
    assert.deepEqual(rows.slice(8,12).map(r=>r.hud.owner),['play','lift','lift','play'])
    assert.equal(rows[3].size,width===960?'32px':'28px')
    assert.equal(rows[3].line,width===960?'44px':'38px')
    const path=width+(wide?'-wide':'-normal')
    save(path,rows)
    writeFileSync(resolve(out,path+'.mjpeg'),Buffer.concat(film))
    console.log(path,rows.map(r=>r.visible?.[0]??'-').join(''),rows[3].counters[0])
  }
  if(width===960){
    await page.evaluate(()=>{textProbe.reset();walk.audioQA.record()})
    await page.click('#audio')
    await page.evaluate(()=>walk.sound.engine.ready)
    const during=await page.evaluate(async()=>{
      const {engine,service}=walk.sound
      engine.ring(service.pose.ear)
      const asset=engine.ctx.createBuffer(1,engine.ctx.sampleRate,engine.ctx.sampleRate)
      window.voice=service.register('probe','line',{bus:'speech',asset,language:'en-CA',
        textKey:'subtitles-and-captions.speech.arrival',point:service.pose.ear})
      if(!voice.start({loop:true}))throw Error('Mixer rejected the test loop')
      await new Promise(requestAnimationFrame)
      return {events:walk.audioQA.trace().filter(e=>e.owner==='probe'||e.kind==='bell'),
        captions:document.querySelectorAll('[data-slot=caption]').length}
    })
    await page.waitForFunction(()=>walk.audioQA.trace().some(e=>e.kind==='bell'&&e.phase==='end'))
    await page.keyboard.press('m')
    await page.waitForFunction(()=>walk.ui.read().owner==='map'&&!walk.sound.engine.active)
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>walk.sound.engine.active&&walk.audioQA.trace().filter(e=>e.owner==='probe'&&e.phase==='start').length===2)
    const live=await page.evaluate(()=>{
      voice.dispose()
      return {events:walk.audioQA.trace().filter(e=>e.owner==='probe'||e.kind==='bell'),captions:document.querySelectorAll('[data-slot=caption]').length}
    })
    save('mixer',{...live,during})
    assert(during.events.some(e=>e.kind==='bell'&&e.phase==='start'))
    assert(during.events.some(e=>e.owner==='probe'&&e.phase==='start'))
    assert.deepEqual(live.events.filter(e=>e.kind==='bell').map(e=>e.phase),['start','end'])
    assert.deepEqual(live.events.filter(e=>e.owner==='probe').map(e=>e.phase),['start','end','start','end'])
    await page.click('#audio')
  }
  assert.deepEqual(errors,[])
}
