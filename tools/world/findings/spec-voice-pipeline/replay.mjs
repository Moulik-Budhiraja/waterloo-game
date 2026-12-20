// From source, pass a fresh output directory outside source. Inspect lester.mjpeg at 25 fps.
// Reuse the caption team's isolated view to observe real dialogue without injecting speech.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withGame} from '../../../things/subtitles-and-captions/build.mjs'
import {benchmark} from '../../../things/resident-model/scale.mjs'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const path=name=>resolve(out,name)
const epoch=Date.parse('2026-09-17T21:03:00Z')
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const variant of ['main','accept','deadline']){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      try{await run(page,url,variant)}finally{await page.close()}
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})

async function run(page,url,variant){
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(t=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    Date.now=()=>t
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  await page.goto(url,{timeout:120000})
  await page.waitForFunction(()=>window.walk?.things.ready&&window.captionProbe?.ready&&
    document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
  async function pose(x){
    await page.evaluate(async x=>{
      await walk.go(x,-688.55,-.32,.17)
      walk.chase.distance=2.7
      walk.chase.place(-.32,.17)
      walk.update(0,true)
      walk.render()
      await document.fonts.ready
    },x)
    await page.waitForLoadState('networkidle')
  }
  await pose(461.62)
  await page.click('#audio')
  await page.evaluate(async()=>{
    await walk.sound.engine.ready
    walk.audioQA.record()
    await walk.streaming.auditTown()
  })
  if(variant!=='main'){
    // Dispatch identical keys. Only the second household reaches the retry minute.
    for(const [key,dt] of [['e',.04],['1',.12],['1',.04]]){
      await page.evaluate(dt=>walk.step(dt),dt)
      if(variant==='deadline'&&dt===.04&&key==='1')
        await page.evaluate(()=>walk.homes.update({...walk.waterloo.value,minute:1027},0,false))
      await page.keyboard.press(key)
      await page.evaluate(()=>{walk.update(0,true);walk.render()})
    }
    const result=await page.evaluate(()=>{
      const h=walk.homes
      return {phase:h.s.phase,revision:h.s.revision,holder:h.s.inventory.books,
        agreements:walk.residents.service.recall('p0003',{kind:'books'}).filter(m=>m.outcome==='agreed').length}
    })
    console.log(variant,result)
    writeFileSync(path(variant+'.json'),JSON.stringify(result))
    assert.deepEqual(errors,[])
    assert.deepEqual(result,{phase:variant==='accept'?'agreed':'retry',revision:2,
      holder:'p0003',agreements:variant==='accept'?1:0})
    return
  }
  const pics=[],rows=[],metrics=[]
  async function pair(id){
    for(const wide of [false,true]){
      metrics.push(await page.evaluate(wide=>{
        walk.residents.renderPair(wide)
        const {calls,triangles,textures}=walk.info()
        return {wide,calls,triangles,textures}
      },wide))
      await page.screenshot({path:path(id+(wide?'-wide':'-follow')+'.jpg'),quality:90})
    }
    await page.evaluate(()=>walk.render())
  }
  await pair('near')
  const sample=await page.evaluate(source=>{
    walk.residents.renderPair(true)
    const ids=walk.homes.town.people.map(p=>p.id).sort()
    const r=walk.residents.service
    const stats=Function('return ('+source+')')()(r,ids)
    return {count:ids.length,stats,nora:r.get('p0003'),position:walk.homes.actors[2].group.position.toArray(),
      selected:walk.crowd.selected.map(a=>a.id),minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,
      fighting:walk.crowd.encounters.active.size,fleeing:walk.crowd.flee.size}
  },String(benchmark))
  // Browser filter measurements only. The game does not ship these routes yet.
  const responses=await page.evaluate(()=>{
    const c=new OfflineAudioContext(1,48000,48000)
    const hz=Float32Array.of(100,1000,8000)
    function magnitude(type,cut){
      const filter=c.createBiquadFilter(),result=new Float32Array(3)
      filter.type=type
      filter.frequency.value=cut
      filter.Q.value=-3.0103
      filter.getFrequencyResponse(hz,result,new Float32Array(3))
      return result
    }
    return [[300,3400,.8],[80,12000,.75],[180,6500,.9],[450,2600,.7]].map(([h,l,g])=>{
      const hp=magnitude('highpass',h),lp=magnitude('lowpass',l)
      return Array.from(hp,(x,i)=>x*lp[i]*g)
    })
  })
  console.log(sample,responses)
  const inputs=['rest','down','repeat','up','1','Escape','e','1','2','e','1','Escape','away','e','return','e','1','Escape']
  for(const [index,input] of inputs.entries()){
    if(input==='away'||input==='return'){
      await pose(input==='away'?460.9:461.62)
      if(input==='away')await pair('far')
    }else if(input==='down'||input==='repeat')await page.keyboard.down('e')
    else if(input==='up')await page.keyboard.up('e')
    else if(input!=='rest')await page.keyboard.press(input)
    const row=await page.evaluate(async index=>{
      captionProbe.clock(index*40)
      if(index)walk.step(.04)
      else walk.render()
      await captionProbe.settled()
      const {x,y,z,yaw,pitch,inside,wet,blocked}=walk.info(),h=walk.homes,r=walk.residents.service
      const panel=document.querySelector('#phonePanel')
      return {x,y,z,yaw,pitch,inside,wet,blocked,offer:h.offer()?.[0],phase:h.s.phase,revision:h.s.revision,
        holder:h.s.inventory.books,id:r.forBody(h.actors[2]),meetings:r.edge('p0003','player').familiarity,
        panel:panel.getClientRects().length?panel.innerText:'',captions:captionProbe.snapshot().active.length}
    },index)
    rows.push({index,input,...row})
    pics.push(await page.screenshot({type:'jpeg',quality:88}))
    console.log(index,input,row.phase,row.meetings,row.panel.split('\n').slice(0,3),row.captions)
  }
  const cues=await page.evaluate(()=>walk.audioQA.trace().filter(e=>e.bus==='speech'))
  writeFileSync(path('lester.mjpeg'),Buffer.concat(pics))
  writeFileSync(path('observed.json'),JSON.stringify({sample,responses,metrics,rows,cues,errors},null,2))
  assert.deepEqual(errors,[])
  assert.equal(sample.count,2493)
  assert.equal(sample.sky,'Clear')
  assert.equal(Math.floor(sample.minute),1023)
  assert(rows.every(row=>row.id==='p0003'&&!row.blocked&&!row.wet&&!row.inside))
  assert.equal(rows[12].offer,undefined)
  assert.equal(rows[0].offer,'hello')
  assert.equal(rows[3].meetings,1)
  assert.match(rows[4].panel,/missed our pickup/)
  assert.equal(rows[5].panel,'')
  assert.equal(rows[8].phase,'retry')
  assert.match(rows[10].panel,/walk over/)
  assert.equal(rows[13].meetings,rows[11].meetings)
  assert.equal(rows[16].meetings,rows[11].meetings+1)
  assert.equal(rows[16].panel,rows[10].panel)
  console.log({metrics,speechCues:cues.length})
}
