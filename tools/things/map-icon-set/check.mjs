// node tools/things/map-icon-set/check.mjs 3 ../proof
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {copyFileSync,cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {basename,resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {pack} from '../world-streaming/pack.mjs'
import {sheet,performancePair,verifyPalette} from './compare.mjs'
import {phoneChecks} from './phone-check.mjs'
import {mapChecks} from './map-check.mjs'

const out=resolve(process.argv[3])
const milestone=Number(process.argv[2])
assert([1,2,3].includes(milestone))
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd(),'Keep evidence outside source')
mkdirSync(out,{recursive:true})
const save=(name,data)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(data,null,2))
const epoch=Date.parse('2026-12-19T17:00:00Z')

// Same private packed assets and fixture as ui-framework/check.mjs. Replace
// just the icon descriptor in this bundle for the fault-injection exercise.
async function prepare(root){
  cpSync('public',root,{recursive:true})
  pack(root)
  for(const [face,weight] of [['inter',600],['inter',700],['barlow-condensed',700]]){
    copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+weight+'-normal.woff2',
      resolve(root,'assets',face+'-'+weight+'.woff2'))
  }
  const result=await build({entryPoints:['src/main.ts'],bundle:true,minify:true,outdir:root,
    target:['es2022','safari16'],format:'esm',external:['/assets/*'],plugins:[{name:'probe-icons',setup(b){
      b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
        contents:`import uiProbe from '../../../tools/things/ui-framework/fixture.mjs'
          import iconProbe,{instrumented} from '../../../tools/things/map-icon-set/fixture.mjs'
          ${catalogSource().replace('return [','return [uiProbe,iconProbe,').replace(/import (item\d+) from '\.\.\/map-icon-set\/thing.ts'/,'const $1=instrumented')}`,
        loader:'ts',resolveDir:resolve('src/things/feature-modules')
      }))
    }}],write:false})
  for(const file of result.outputFiles)writeFileSync(resolve(root,basename(file.path)),file.contents)
  writeFileSync(resolve(root,'index.html'),readFileSync('index.html','utf8').replaceAll('__BUILD__','icons'))
}
async function start(page,url){
  page.setDefaultTimeout(120000)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(t=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    window.__take=true
    window.at=t
    Date.now=()=>window.at
    if(!localStorage.getItem('waterloo.atmosphere.v1'))localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  await page.goto(url+'?qa')
  await ready(page)
}
async function ready(page){
  await page.waitForFunction(()=>window.walk?.things.ready&&walk.ui&&window.fixture&&window.iconProbe&&
    document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  await page.evaluate(()=>document.fonts.ready)
}
async function pose(page,wide,weather={sky:'Clear',minute:720}){
  const state=await page.evaluate(async ([wide,weather])=>{
    iconProbe.reset()
    walk.controls.clear()
    walk.waterloo.set(weather)
    const c=walk.chase.camera,p=walk.p
    c.fov=56;c.updateProjectionMatrix()
    if(!await walk.go(268.4,-239.2,.534,.069))throw Error('Failed to reach plaza')
    await walk.streaming.drain()
    if(wide){
      c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2);c.position.y+=.35
      c.fov=76;c.updateProjectionMatrix();c.lookAt(p.x,p.y+1.2,p.z);c.updateMatrixWorld()
    }
    walk.render()
    walk.ui.resetTrace()
    const {x,y,z,yaw,pitch,arm,inside}=walk.info()
    return {x,y,z,yaw,pitch,arm,inside,fov:c.fov,eye:c.position.toArray(),title:document.querySelector('h1').textContent,
      owner:walk.ui.read().owner,updates:capture.observe(0).updates}
  },[wide,weather])
  assert.equal(state.title,'University Shops Plaza')
  assert.equal(state.owner,'play')
  assert(!state.inside)
  assert.equal(state.updates,0)
  const expected=[268.4,6.966,-239.2,.534,.069,4.85,wide?76:55,...(wide?[270.37,8.968,-235.868]:[270.863,8.68,-235.035])]
  const measured=[state.x,state.y,state.z,state.yaw,state.pitch,state.arm,state.fov,...state.eye]
  assert(measured.every((v,i)=>Math.abs(v-expected[i])<.01),JSON.stringify(state))
  return state
}

async function run(page,width,wide){
  const name=width+'-'+(wide?'wide':'normal'),file=s=>resolve(out,name+'-'+s)
  console.log('Plaza',name)
  const at=ms=>page.evaluate(([epoch,ms])=>{window.at=epoch+ms;walk.ui.seek(ms)},[epoch,ms])
  const shot=label=>page.screenshot({path:file(label+'.jpg'),quality:96})
  const reset=()=>page.evaluate(()=>iconProbe.reset())
  const controls=()=>page.evaluate(()=>['mini','map','phone','pause'].map(id=>{
    const {x,y,width,height}=document.getElementById(id).getBoundingClientRect()
    return [id,x,y,width,height]
  }))
  const report={pose:await pose(page,wide),palette:await verifyPalette(page),sheets:[]}
  const catalogue=await page.evaluate(()=>iconProbe.icons.list())
  const keys=catalogue.map(i=>i.key)
  const bytes=gzipSync(JSON.stringify(catalogue),{level:9}).length
  assert(bytes<=32768)
  report.gzip=bytes
  assert.equal(catalogue.length,80)
  for(const field of ['key','label','path'])assert.equal(new Set(catalogue.map(i=>i[field])).size,80)
  if(!wide&&width===960)save('index',catalogue)
  const original=await controls()
  assert(original.every(([,x,y,w,h])=>x>=0&&y>=0&&w>0&&h>0))
  assert.equal(original[0][3],width===960?132:76)
  await at(0)
  await shot('play')
  await at(40)
  async function show(size,selected=false){
    assert(await page.evaluate(([size,selected])=>iconProbe.show(undefined,size,selected),[size,selected]))
    await page.waitForFunction(()=>document.querySelectorAll('#icon-proof aside svg').length===80)
    assert(await page.evaluate(()=>[...document.querySelectorAll('#icon-proof svg')].every((svg,i)=>
      !svg.textContent&&svg.getAttribute('aria-hidden')==='true'&&getComputedStyle(svg).pointerEvents==='none'&&
      svg.querySelector('path').getAttribute('d')===iconProbe.icons.list()[i].path)))
    assert.deepEqual(await controls(),original)
  }
  async function compare(size,style,selected=false){
    const id=style+'-'+size+(selected?'-selected':'')
    const result=await sheet(page,file(id),keys,size,style,selected)
    report.sheets.push({id,...result})
    if(style==='standard'&&size===32&&!selected){
      const clip=await page.locator('#icon-proof aside').boundingBox()
      await page.screenshot({path:file('close.jpg'),clip,quality:98})
      await shot('context')
    }
    if(style==='contrast'&&size===16&&!selected)console.log(name,'closest',result.closest)
  }
  await show(16)
  await compare(16,'standard')
  await shot('display')
  await at(80)
  assert(await page.evaluate(()=>iconProbe.style('contrast')))
  await compare(16,'contrast')
  await at(120)
  assert(await page.evaluate(()=>iconProbe.style('standard')))
  await shot('restored')
  for(const style of ['standard','contrast']){
    await page.evaluate(s=>iconProbe.style(s),style)
    for(const size of [20,32]){
      await show(size)
      await compare(size,style)
    }
    await show(16,true)
    await compare(16,style,true)
  }
  await reset()
  await page.evaluate(()=>iconProbe.reference())
  await shot('wallet-map')
  await reset()
  report.sheetTrace=await page.evaluate(()=>walk.ui.trace())
  assert(!report.sheetTrace.some(e=>e.type==='world'||e.type==='commit'))
  await pose(page,wide)
  await at(0)
  const panel=async(revision,icon,extra=false)=>{
    assert(await page.evaluate(args=>iconProbe.panel(...args),[revision,icon,extra]))
    await page.evaluate(()=>Promise.all([...document.querySelectorAll('#icon-proof img')].map(n=>n.decode())))
  }
  const display=page.locator('#icon-proof .ui-display')
  const count=sel=>display.locator(sel).count()
  await panel(1,'map:cafe')
  assert.equal(await count('img[data-control]'),1)
  assert.equal(await count('button img[alt=""][aria-hidden="true"]'),1)
  assert.equal(await count('svg'),0)
  assert.equal(await display.getByRole('button',{name:'Café',exact:true}).count(),1)
  assert.equal(await display.getByRole('img',{name:'Coffee counter'}).count(),1)
  assert.equal(await display.locator('[data-control=unknown]').innerText(),'No picture')
  assert.equal(await display.locator('[data-control=empty]').innerText(),'<svg>')
  assert.equal(await display.locator('button[data-control]').innerText(),'✓ Café Campus C')
  assert.doesNotMatch(await display.innerText(),/data:|map:/)
  report.accessible=await display.ariaSnapshot()
  // The snapshot includes the button's visible detail as well as its name.
  // Check computed names on the actual controls in Chrome's accessibility tree.
  const client=await page.context().newCDPSession(page)
  const {nodes}=await client.send('Accessibility.getFullAXTree')
  await client.detach()
  report.names=nodes.filter(n=>!n.ignored&&['button','image'].includes(n.role.value)&&
    /Café|Coffee counter/.test(n.name?.value)).map(n=>[n.role.value,n.name.value])
  assert.deepEqual(report.names.sort(),[['button','Café'],['image','Coffee counter']])
  assert.doesNotMatch(report.accessible,/data:image|map:cafe/)
  await shot('panel')
  await at(40)
  assert.equal(await page.evaluate(()=>iconProbe.repeat()),0)
  assert(!await page.evaluate(()=>iconProbe.panel(1,'map:bank')))
  await at(80)
  await panel(2,'map:bank')
  await at(120)
  await page.evaluate(()=>iconProbe.fail('previous'))
  assert.equal(await count('button img[data-map-icon="map:bank"]'),1)
  await page.evaluate(()=>{iconProbe.fail('image');iconProbe.fail('button')})
  assert.equal(await count('img'),0)
  assert.equal(await display.locator('[data-control=image]').innerText(),'Coffee counter')
  assert.equal(await display.locator('[data-control=button]').innerText(),'✓ Café Campus C')
  await shot('fallback')
  await at(160)
  await panel(3,'map:cafe',true)
  assert.equal(await count('img'),4)
  assert.equal(await count('strong img'),1)
  assert.equal(await count('[data-control=closed]:disabled[title="Closed"]'),1)
  // Extra case: a live style switch retains the exact button, focus, disabled
  // reason and selection. A late error from the old style cannot remove it.
  assert(await page.evaluate(async()=>{
    const btn=document.querySelector('#icon-proof [data-control=button]'),old=btn.querySelector('img')
    btn.focus()
    const state=iconProbe.read()
    iconProbe.style('contrast')
    old.dispatchEvent(new Event('error'))
    const current=btn.querySelector('img')
    await current.decode()
    return old!==current&&document.activeElement===btn&&state.revision===iconProbe.read().revision&&
      decodeURIComponent(current.src).includes('#000000')&&btn.classList.contains('ui-selected')&&
      !iconProbe.style('contrast')&&!iconProbe.style('invalid')&&iconProbe.repeat()===0
  }))
  await shot('contrast-panel')
  await at(200)
  report.tags=await page.evaluate(()=>['hospitals','parking',undefined,'nonsense'].map(tag=>iconProbe.icons.list(tag).map(i=>i.key)))
  assert.deepEqual(report.tags,[['hospital'],['parking','garage','bike-rack','ev'],keys,[]])
  await reset()
  assert.equal(await page.locator('#icon-proof [data-control],#icon-proof .ui-display').count(),0)
  report.panelTrace=await page.evaluate(()=>walk.ui.trace())
  assert(!report.panelTrace.some(e=>e.type==='commit'||e.type==='world'))
  for(const surface of ['play','display']){
    await pose(page,wide)
    if(surface==='display')await show(16)
    await at(0)
    report[surface]=await performancePair(page,at)
    console.log(name,surface,report[surface])
    await reset()
  }
  if(milestone>=2){
    if(milestone>=3){
      console.log(name,'maps')
      report.maps=await mapChecks({page,at,file,shot,setup:()=>pose(page,wide),touch:width===480,catalogue})
      save(name,report)
      console.log(name,'maps passed',report.maps.performance)
    }
    console.log(name,'phone')
    report.phone=await phoneChecks({page,at,file,shot,setup:weather=>pose(page,wide,weather),ready:()=>ready(page),touch:width===480})
    console.log(name,'phone passed',report.phone.performance)
    save(name,report)
    return
  }
  // Compare the existing handset with and without this provider. At 480x320
  // the network summary can push row two below the initial scroll window.
  const phoneBounds=async()=>{
    await pose(page,wide)
    await at(0)
    if(width===480)await page.tap('#phone')
    else await page.keyboard.press('p')
    await at(240)
    await page.waitForFunction(()=>walk.ui.read().owner==='phone')
    const bounds=await page.evaluate(()=>{
      const pages=document.querySelector('#phonePanel .ui-pages')
      pages.scrollTop=0
      const view=pages.getBoundingClientRect()
      return [...pages.querySelectorAll('button:not(.contextual)')].map(n=>{
        const {top,bottom}=n.getBoundingClientRect()
        const r=n.querySelector('svg').getBoundingClientRect()
        return {label:n.textContent,top,bottom,clipped:bottom>view.bottom+1,size:r.width}
      })
    })
    assert.deepEqual(bounds.map(b=>b.label),['Find work','Wallet','Local listings','Map','Weather','Activity'])
    assert(bounds.every(b=>b.size===32))
    await page.locator('#phonePanel div button:not(.contextual)').last().scrollIntoViewIfNeeded()
    assert(await page.evaluate(()=>{
      const pages=document.querySelector('#phonePanel .ui-pages'),view=pages.getBoundingClientRect()
      return [...pages.querySelectorAll('button:not(.contextual)')].slice(3).every(n=>{
        const r=n.getBoundingClientRect()
        return r.top>=view.top-1&&r.bottom<=view.bottom+1
      })
    }))
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(()=>walk.ui.read().owner),'play')
    return bounds
  }
  report.phone=await phoneBounds()
  const diagnostic=await page.evaluate(async()=>{
    const old=iconProbe.icons
    iconProbe.fail('after-bind')
    walk.things.stop()
    await walk.things.restart()
    if(old.available||iconProbe.icons.available||iconProbe.icons.list().length)throw Error('Setup rollback failed')
    fixture.ui.bind('icon',()=>{})()
    return iconProbe.icons.diagnostic
  })
  assert.match(diagnostic,/probe after bind/)
  assert.deepEqual(await phoneBounds(),report.phone)
  await page.evaluate(async()=>{
    iconProbe.fail(null)
    walk.things.stop()
    await walk.things.restart()
    if(!iconProbe.icons.available)throw Error('Provider did not recover')
  })
  save(name,report)
}
const root=mkdtempSync(resolve(out,'view-'))
let browser,server
try{
  await prepare(root)
  server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const [width,height,touch] of [[960,540,false],[480,320,true]]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:touch,hasTouch:touch})
    const errors=[],requests=[]
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('request',r=>{if(r.url().startsWith('http')&&/map-icon|\.svg(?:\?|$)/.test(r.url())&&!r.url().includes('/mark.svg'))requests.push(r.url())})
    try{
      await start(page,url)
      for(const wide of [false,true])await run(page,width,wide)
      save(width+'-events',{errors,requests,missingOwners:['city-map-data','minimap-radar','full-map-screen','phone-maps-app'].filter(id=>!catalogSource().includes('/'+id+'/'))})
      assert.deepEqual(errors,[])
      assert.deepEqual(requests,[])
    }finally{await page.close()}
  }
}finally{
  try{await browser?.close()}finally{
    server?.kill()
    rmSync(root,{recursive:true,force:true})
  }
}
