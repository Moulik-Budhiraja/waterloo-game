import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
// From the project root, Node 24, Playwright Chromium. No build or server needed.
import assert from 'node:assert/strict'
import {basename} from 'node:path'
import {writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {busway} from '../../../../src/rail-line.ts'
import {terminalStops,layovers} from '../../../../src/terminal-plan.ts'

for(const s of terminalStops){
  console.log(s.code,busway.world(s.u,s.v),s.routes,layovers.find(t=>t.stop===s.code)?.head)
}

// Serve the ordinary game from memory in this isolated context. No live weather.
const bundle=await build({plugins:[catalogPlugin()],entryPoints:['src/main.ts'],external:['/assets/*'],bundle:true,
  write:false,format:'esm',target:'es2022',outdir:'dist'})
const files=new Map(bundle.outputFiles.map(f=>['/'+basename(f.path),Buffer.from(f.contents)]))
const browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:850,height:520}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async route=>{
    const {origin,pathname:path}=new URL(route.request().url())
    if(origin!=='http://127.0.0.1')return route.abort()
    if(files.has(path))return route.fulfill({body:files.get(path),contentType:path.endsWith('.js')?'application/javascript':'text/css'})
    if(path==='/conditions')return route.fulfill({json:{}})
    const font=path.match(/^\/assets\/(inter|barlow-condensed)-(\d+)\.woff2$/)
    if(font)return route.fulfill({path:'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2'})
    return route.fulfill({path:path==='/'?'index.html':'public'+path})
  })
  await page.goto('http://127.0.0.1/?qa')
  await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:120000})
  await page.evaluate(()=>walk.freeze())

  // Fix the clock phase and approach only. Use the same input on both islands.
  for(const side of [0,1])for(const delay of [12,20.5]){
    const result=await page.evaluate(async({side,delay})=>{
      const w=walk,{transit,p}=w,t=transit.trains.find(t=>t.path.south===(side===0))
      const advance=(code,n)=>{
        if(code)window.dispatchEvent(new KeyboardEvent('keydown',{code}))
        for(let i=0;i<n;i++)w.update(1/48)
        if(code)window.dispatchEvent(new KeyboardEvent('keyup',{code}))
      }
      const delta=t.schedule.runs[0].end+delay-t.time
      for(const train of transit.trains)train.time+=delta
      w.update(0,true)
      const q=t.poses[1],v=-t.dir*2.075
      await w.go(q.x+v*Math.sin(q.a),q.z+v*Math.cos(q.a),q.a-(t.dir===1?Math.PI:0))
      function state(){
        return {x:p.x,z:p.z,at:t.state.at,wait:t.state.wait,door:t.state.open,riding:t.boarded,shift:!!transit.shift}
      }
      const start=state()
      w.render()
      const frame=w.renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1]
      advance('KeyW',30)
      const forward=state()
      advance('KeyS',30)
      advance('',12)
      return {start,forward,back:state(),frame}
    },{side,delay})
    const {frame,start,forward,back}=result
    console.log({side,delay,start,forward,back})
    if(process.env.STATION_SHOTS)writeFileSync(process.env.STATION_SHOTS+'/play-'+side+'-'+delay+'.jpg',Buffer.from(frame,'base64'))
    assert.equal(start.at,side)
    assert.ok(Math.abs(start.wait-delay)<1e-6)
    assert.ok(!start.shift&&!start.riding&&!back.riding)
    assert.equal(forward.riding,delay===12)
    assert.equal(back.at,delay===12?side:-1)
  }
  // The task pin, nearest station contact, and a second bus shelter.
  const terminal=await page.evaluate(async()=>{
    const w=walk,rows=[]
    for(const q of [[40,-427,-1.08],[53.63938,-431.34315,.48831],[185.73731,-501.60612,.48831]]){
      await w.go(...q)
      for(let i=0;i<12;i++)w.update(1/48)
      const label=w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.label
      const row={q,label,contact:w.city.stops.find(t=>t.place==='UW Station')}
      if(label==='Talk'){
        for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}))
        const panel=w.city.panel
        const choose=name=>[...panel.querySelectorAll('button')].find(b=>b.textContent===name).click()
        choose('Ask directions')
        row.reply=panel.querySelector('p').textContent
        choose('Leave')
      }
      rows.push(row)
    }
    return rows
  })
  console.log(terminal)
  assert.match(terminal[2].reply,/food counters/)
  const dialogue=await page.evaluate(async()=>{
    const {go,city,update}=walk
    const key=()=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}))}
    const click=text=>{
      const button=[...city.panel.querySelectorAll('button')].find(b=>b.textContent===text)
      if(!city.open||!button)throw Error(text+' missing in '+city.panel.innerText)
      button.click()
    }
    const read=()=>city.panel.querySelector('p').textContent
    const data=()=>city.state.data.work?.kind??null
    const uw=[50.25358,-381.87861,-2.52623],park=[591.81383,110.8789,-2.24068]
    const visit=async spot=>{
      await go(...spot)
      for(let i=0;i<12;i++)update(1/48)
      key()
    }
    const result=[]
    for(const spot of [uw,park]){
      await visit(spot)
      click('What are you up to?')
      const need=read()
      if(spot===uw){click('I’m heading that way');click('I can’t promise that')}
      else click('See you around')
      key()
      click('Ask directions')
      result.push({spot,need,work:data(),reply:read()})
      click('Leave')
    }
    await visit(uw)
    click('What are you up to?')
    click('I’m heading that way')
    click('I’ll pass it on')
    for(const spot of [uw,park]){
      await visit(spot)
      click('Ask directions')
      result.push({spot,work:data(),reply:read()})
      click('Leave')
    }
    return result
  })
  console.log(dialogue)
  assert.deepEqual(dialogue.map(q=>q.work),[null,null,'message','message'])
  assert.match(dialogue[0].need,/phone died/)
  assert.match(dialogue[1].need,/friend/)
  for(const q of dialogue.slice(0,2))assert.match(q.reply,/food counters/)
  for(const q of dialogue.slice(2))assert.match(q.reply,/Dani .*meeting spot/)
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
}
