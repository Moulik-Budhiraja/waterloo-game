// Record the pre-shell game. The isolated catalogue, routes and cameras follow spec-touch-hud-layout/replay.mjs.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {pack} from '../../../things/world-streaming/pack.mjs'
import {catalogSource} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {basename,dirname,extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2]??'.')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep),'Pass a proof directory outside source')
mkdirSync(out,{recursive:true})
const temp=mkdtempSync(resolve(out,'view-'))
const epoch=Date.parse('2026-12-19T17:00:00Z')
let browser
try{
  pack(temp)
  const bundle=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,
    outdir:'/view',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'phone-observation',setup(b){
      b.onResolve({filter:/.*/},({path,importer})=>{
        if(path.startsWith('/assets/'))return {path,external:true}
        return {namespace:'game',path:path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path):fileURLToPath(import.meta.resolve(path))}
      })
      b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
        contents:catalogSource().replace('return [','return [probe,')+`
          const probe={id:'probe-readouts',requires:['ui-framework','localized-text-system'],
            setup(ctx){
              window.probe={ui:ctx.get('ui-framework'),text:ctx.get('localized-text-system')}
              ctx.onCleanup(()=>{delete window.probe})
              return {}
            }}`,loader:'ts',resolveDir:resolve('src/things/feature-modules')
      }))
      b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:readFileSync(path),loader:extname(path).slice(1)}))
    }}]})
  const files=new Map(bundle.outputFiles.map(f=>[basename(f.path),f.text]))
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  console.log('Chrome',browser.version())
  for(const [width,height,touch] of [[960,540,false],[480,320,true],[320,480,true],[768,1024,true]]){
    const context=await browser.newContext({hasTouch:touch,isMobile:touch,viewport:{width,height},deviceScaleFactor:1,reducedMotion:touch?'reduce':'no-preference'})
    try{await inspect(await context.newPage(),files,width,touch)}finally{await context.close()}
  }
}finally{try{await browser?.close()}finally{rmSync(temp,{recursive:true,force:true})}}

async function inspect(page,files,width,touch){
  const errors=[]
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  await page.route('**/*',r=>{
    const url=new URL(r.request().url()),name=url.pathname.slice(1)
    if(url.origin!=='http://127.0.0.1'||name.startsWith('/')||name.includes('..'))return r.abort()
    if(!name)return r.fulfill({path:resolve('index.html')})
    if(name==='conditions')return r.fulfill({json:{clock:epoch,report:null}})
    if(files.has(name))return r.fulfill({body:files.get(name),contentType:name.endsWith('.css')?'text/css':'text/javascript'})
    if(name==='core.js')return r.fulfill({path:resolve('node_modules/three/build/three.core.js')})
    const f=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
    const path=f?'node_modules/@fontsource/'+f[1]+'/files/'+f[1]+'-latin-'+f[2]+'-normal.woff2':resolve(name.startsWith('assets/things/world-streaming/')?temp:'public',name)
    return r.fulfill({path})
  })
  await page.addInitScript(t=>{
    let seed=12345
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    window.__take=true
    Date.now=()=>t
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  page.on('requestfailed',r=>console.error(new URL(r.url()).pathname,r.failure()))
  await page.goto('http://127.0.0.1/?qa',{waitUntil:'commit',timeout:90000})
  await page.waitForFunction(()=>window.walk?.things.ready&&window.probe&&walk.ui&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000}).catch(async error=>{
    console.error(await page.evaluate(()=>[document.readyState,document.body?.className,document.getElementById('status')?.textContent]))
    throw error
  })
  await page.evaluate(async()=>{
    await document.fonts.ready
    const p=probe,w=walk
    p.rect=n=>{
      const {x,y,width,height}=n.getBoundingClientRect()
      return [x,y,width,height]
    }
    p.go=async place=>{
      w.controls.clear()
      const c=w.chase.camera
      c.fov=56;c.updateProjectionMatrix()
      const rain=place==='P'
      w.waterloo.set(rain?{sky:'Rain',minute:1140}:{sky:'Clear',minute:720})
      if(!await w.go(...(rain?[268.4,-239.2,.534,.069]:[57.8,58.1,1.438,.084])))throw Error(place)
      await w.streaming.drain()
      w.update(0,true);w.render()
    }
    p.view=wide=>{
      const c=w.chase.camera,b=w.p
      if(wide){
        p.saved=c.clone(false)
        c.position.lerp({x:b.x,y:b.y+1.4,z:b.z},.2);c.position.y+=.35
        c.fov=76;c.lookAt(b.x,b.y+1.2,b.z)
        c.updateProjectionMatrix();c.updateMatrixWorld()
      }
      w.render()
    }
    p.restore=()=>{
      const c=w.chase.camera
      c.copy(p.saved,false);c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
    }
  })
  const rows=[],film=[]
  const cdp=await page.context().newCDPSession(page)
  const accessibleNames=async()=> (await cdp.send('Accessibility.getFullAXTree')).nodes
    .filter(n=>!n.ignored&&['button','dialog'].includes(n.role.value)).map(n=>n.name?.value)
  const press=key=>page.keyboard.press(key)
  const open=()=>touch?page.tap('#phone'):press('p')
  const close=()=>touch?page.tap('#phonePanel > button'):press('Escape')
  const read=async(label,ms,record=false)=>{
    const row=await page.evaluate(ms=>{
      const w=walk,p=probe,panel=document.querySelector('#phonePanel'),region=panel.querySelector('.ui-pages')
      if(ms!==undefined)w.ui.seek(ms)
      const rect=p.rect
      const tiles=region&&panel.classList.contains('apps')?[...region.querySelectorAll('button:not(.contextual)')].map(b=>({
        name:b.innerText,key:b.dataset.control,symbol:b.querySelector('svg')?.dataset.mapDrawing,
        font:getComputedStyle(b).fontSize,box:rect(b),icon:rect(b.querySelector('span'))
      })):[]
      const counts=()=>{w.render();const {calls,triangles,textures}=w.info();return [calls,triangles,textures]}
      const b=w.p,c=w.chase.camera,u=w.ui.read()
      return {title:document.querySelector('h1').innerText,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,
        owner:u.owner,page:u.page,focus:u.focus,revision:u.revision,safe:u.safe,input:{...w.controls.input},
        player:[b.x,b.y,b.z,w.chase.yaw,w.chase.pitch],eye:c.position.toArray(),fov:c.fov,
        locale:p.text.read(),launcher:document.getElementById('phone').getAttribute('aria-label'),panel:rect(panel),time:panel.querySelector('time')?.innerText,
        text:panel.hidden?'':panel.innerText,actions:panel.hidden?[]:[...panel.querySelectorAll('div button')].map(n=>n.dataset.control),
        scroll:region&&[...rect(region),region.scrollTop,region.scrollHeight,region.scrollWidth],tiles,
        clip:tiles.length?Math.max(0,...tiles.slice(3).map(t=>t.box[1]+t.box[3]-region.getBoundingClientRect().bottom)):0,
        remaining:w.phoneQA.phone.plan().remaining,reason:w.phoneQA.phone.status().reason,notice:w.city.message,counts:[counts(),counts()]}
    },ms)
    if(['home','fr','wallet','access'].includes(label))row.names=await accessibleNames()
    rows.push({label,...row})
    const shot=await page.screenshot({type:'jpeg',quality:88})
    if(record)film.push(shot)
    else writeFileSync(resolve(out,width+'-'+label+'.jpg'),shot)
    return row
  }
  async function pose(place){
    await page.evaluate(k=>probe.go(k),place)
    const base=await read(place)
    await page.evaluate(()=>probe.view(true))
    const wide=await read(place+'-wide')
    await page.evaluate(()=>probe.restore())
    assert.deepEqual(base.player,wide.player)
    assert(Math.abs(base.player[1]-(place==='Q'?5.207:6.966))<.01)
    assert.equal(base.sky,place==='Q'?'Clear':'Rain')
    assert.equal(base.minute,place==='Q'?720:1140)
    assert.equal(wide.fov,76)
  }
  await page.waitForFunction(()=>walk.city.devices.mobile&&walk.phoneQA.phone)
  await pose('Q')
  const frame=ms=>read('f'+film.length,ms,true)
  await frame()
  await open()
  for(let i=0;i<=7;i++)await frame(i*40)
  const home=await read('home')
  assert.equal(home.focus,'phonePanel')
  assert.deepEqual(home.tiles.map(t=>t.symbol),['work','wallet','listings','map','weather','activity'])
  assert(home.tiles.every(t=>home.names.includes(t.name)))
  await page.keyboard.down('2');await frame()
  await page.keyboard.up('2');await frame()
  assert.match((await read('wallet')).page,/Wallet/)
  const back=page.locator('#phonePanel [data-control=Back]')
  await back.scrollIntoViewIfNeeded()
  const b=await back.boundingBox()
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
  await page.mouse.down();await frame();await frame();await page.mouse.up()
  assert.equal((await frame()).page,home.page)
  await page.keyboard.down('Escape');await frame()
  await page.keyboard.up('Escape');await frame()
  await page.evaluate(()=>{walk.city.devices.a.revoked=true})
  await open();await frame()
  assert.equal((await read('access')).page,'Devices')
  await close();await frame()
  await page.evaluate(()=>{walk.city.devices.a.revoked=false})
  await open();await frame(240)
  await page.evaluate(()=>document.querySelector('#phonePanel .ui-pages').scrollTop=90)
  const after=await read('scroll')
  console.log(width,'second row clipped before and after scroll',home.clip,after.clip)
  assert.equal(after.clip,0)
  const map=page.locator('#phonePanel [data-control=Map]')
  await map.scrollIntoViewIfNeeded()
  const r=await map.boundingBox()
  const x=r.x+r.width/2,y=r.y+r.height/2
  const finger=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[{x,y}]:[]})
  if(touch)await finger('touchStart')
  else{await page.mouse.move(x,y);await page.mouse.down()}
  await frame()
  if(touch)await finger('touchCancel')
  else{await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.mouse.up()}
  assert.equal((await frame()).owner,'phone')
  if(touch)await finger('touchStart')
  else await page.mouse.down()
  await frame()
  if(touch)await finger('touchEnd')
  else await page.mouse.up()
  await page.waitForFunction(()=>walk.ui.read().owner==='map')
  assert.equal((await frame()).owner,'map')
  await press('Escape')
  assert.equal((await frame()).owner,'play')
  writeFileSync(resolve(out,width+'-25fps.mjpeg'),Buffer.concat(film))
  await page.emulateMedia({reducedMotion:'reduce'})
  await pose('P')
  await open()
  await map.focus()
  await page.evaluate(()=>{probe.pref=probe.text.preview({locale:'fr-CA',text:2})})
  const live=await read('fr-focused')
  assert.equal(live.focus,'Map')
  await close()
  await page.evaluate(()=>document.fonts.ready)
  await open()
  const fr=await read('fr')
  console.log(width,'fr',fr.launcher,fr.tiles.map(t=>[t.name,t.font]),fr.clip,fr.scroll)
  assert.equal(fr.locale.text,2)
  assert.equal(fr.time,'19:00')
  await press('2')
  await read('fr-wallet')
  await close()
  await page.evaluate(()=>{probe.pref.cancel();walk.phoneQA.phone.airplane(true)})
  await open()
  await press('3')
  const denied=await read('offline')
  await close()
  await page.evaluate(()=>walk.phoneQA.phone.airplane(false))
  await open()
  await press('3')
  const online=await read('online')
  assert.equal(denied.reason,'airplane')
  assert.equal(denied.page,home.page)
  assert.equal(denied.remaining,home.remaining)
  assert.match(online.page,/Local listings/)
  assert.equal(denied.remaining-online.remaining,1024)
  console.log(width,'listings',denied.page,denied.notice,online.page,online.remaining)
  await close()
  await page.evaluate(()=>probe.go('Q'))
  await open()
  assert.equal((await read('returned')).remaining,online.remaining)
  // Compare identical W input with the existing blocking panel and in free roam.
  const step=async()=>{
    await page.keyboard.down('w')
    const forward=await page.evaluate(()=>{
      for(let i=0;i<5;i++)walk.update(.04)
      return walk.controls.input.forward
    })
    await page.keyboard.up('w')
    return forward
  }
  const blocked=await step()
  const held=await read('blocked')
  await close()
  const moving=await step()
  const moved=await read('walking')
  const delta=Math.hypot(moved.player[0]-held.player[0],moved.player[2]-held.player[2])
  console.log(width,'W in panel, W on foot, distance in metres',blocked,moving,delta)
  assert.equal(blocked,0)
  assert(moving>0&&delta>0)
  await cdp.detach()
  writeFileSync(resolve(out,width+'.json'),JSON.stringify(rows,null,2))
  assert.deepEqual(errors,[])
}
