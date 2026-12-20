// Node 24 from source. Uses the offline loader and TextService observer from spec-phone-shell/replay.mjs.
// Record the game before phone-in-hand. All gameplay input comes through the web page.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {pack} from '../../../things/world-streaming/pack.mjs'
import {catalogSource} from '../../../things/feature-modules/catalog.mjs'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,realpathSync} from 'node:fs'
import {basename,dirname,extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2]??'.')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep),'Pass a proof directory outside source')
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const temp=mkdtempSync(resolve(out,'view-'))
const epoch=Date.parse('2026-10-06T17:00:00Z')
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
  for(const [width,height,touch] of [[960,540,false],[320,480,true]]){
    const context=await browser.newContext({hasTouch:touch,isMobile:touch,viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',locale:'en-CA',timezoneId:'America/Toronto'})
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
    let seed=37
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    window.__take=true
    Date.now=()=>t
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },epoch)
  page.on('requestfailed',r=>console.error(new URL(r.url()).pathname,r.failure()))
  await page.goto('http://127.0.0.1/?qa',{waitUntil:'commit',timeout:90000})
  await page.waitForFunction(()=>window.walk?.things.ready&&window.probe&&walk.ui&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000}).catch(async error=>{
    console.error(await page.evaluate(()=>[document.readyState,document.body?.className,document.getElementById('status')?.textContent]))
    throw error
  })
  await page.waitForFunction(()=>walk.avatar.body&&walk.inventoryQA?.service&&walk.city.devices.mobile&&walk.phoneQA?.phone)
  await page.evaluate(async()=>{
    await document.fonts.ready
    const w=walk,c=w.chase.camera
    probe.go=async({pose,minute,sky})=>{
      w.controls.clear()
      c.fov=56;c.updateProjectionMatrix()
      w.waterloo.set({minute,sky})
      if(!await w.go(...pose))throw Error('Travel to '+pose)
      await w.streaming.drain()
      w.update(0,true);w.render()
    }
    probe.read=(steps=0)=>{
      const b=w.p,r=()=>w.crowd.selected.find(v=>v.id===100064)
      const trace=[]
      for(let i=1;i<=steps;i++){
        w.update(.04)
        trace.push([i,b.x,b.y,b.z,b.speed,r()?.x,r()?.z])
      }
      const counts=()=>{
        w.render()
        const {calls,triangles,textures}=w.info()
        return [calls,triangles,textures]
      }
      const {year,month,day,minute,sky,altitude,cloud}=w.waterloo.value
      const {owner,page}=w.ui.read(),person=r(),s=w.inventoryQA.service
      const phone=s.byProvider('city-property').find(v=>v.def.kind==='phone')
      const panel=document.getElementById('phonePanel')
      const region=panel.querySelector('.ui-pages'),tiles=region?.querySelectorAll('button:not(.contextual)')
      return {owner,page,year,month,day,minute,sky,altitude,cloud,twilight:w.atmosphere.air.twilight.value,
        place:document.querySelector('h1').innerText,pose:[b.x,b.y,b.z,w.chase.yaw,w.chase.pitch,b.heading],
        speed:b.speed,trace,eye:c.position.toArray(),fov:c.fov,blocked:w.info().blocked,wet:w.info().wet,
        lamp:w.site.lamps.find(q=>q.x===56.4&&q.z===67.1),person:person&&[person.x,person.y,person.z,person.a,person.actor?.person.group.visible],
        hand:w.controls.activity.read().hands,selection:s.selection('player'),item:phone&&[phone.id,phone.place,phone.grip,phone.revision],
        visible:w.city.devices.mobile.visible,launcher:document.getElementById('phone').getAttribute('aria-label'),
        names:tiles&&Array.from(tiles,b=>b.innerText),clip:tiles?.length&&tiles[tiles.length-1].getBoundingClientRect().bottom-region.getBoundingClientRect().bottom,
        input:{...w.controls.input},keys:[...w.controls.keys],signal:w.phoneQA.phone.status().reason,
        data:w.phoneQA.phone.plan().remaining,counts:[counts(),counts()]}
    }
    probe.camera=({view,left})=>{
      const {x,y,z,heading:a}=w.p
      const forward=view==='wide'?-2.8:1.35,side=view==='wide'?(left?-3.2:3.2):1
      probe.saved=c.clone(false)
      c.position.set(x+side*Math.cos(a)-forward*Math.sin(a),y+(view==='wide'?2.9:1.55),z-side*Math.sin(a)-forward*Math.cos(a))
      c.fov=view==='wide'?76:36
      c.lookAt(x,y+(view==='wide'?1.1:1.4),z);c.updateProjectionMatrix();c.updateMatrixWorld()
    }
    probe.restore=()=>{c.copy(probe.saved,false);c.updateProjectionMatrix();c.updateMatrixWorld();w.render()}
  })
  const rows=[],cdp=await page.context().newCDPSession(page)
  const press=k=>page.keyboard.press(k),down=k=>page.keyboard.down(k),up=k=>page.keyboard.up(k)
  const read=async(label,steps=0,capture=false)=>{
    const row=await page.evaluate(n=>probe.read(n),steps)
    rows.push({label,...row})
    console.log(width,label,row.owner,row.pose.slice(0,3).map(v=>v.toFixed(4)).join(','),row.input.forward,row.speed.toFixed(3),row.counts[1].join(','))
    if(capture)await page.screenshot({path:resolve(out,width+'-'+label+'.jpg'),quality:90})
    return row
  }
  const go=async(label,pose,minute=780,sky='Clear')=>{
    await page.evaluate(o=>probe.go(o),{pose,minute,sky})
    const base=await read(label,0,true)
    for(const view of ['wide','face']){
      await page.evaluate(v=>probe.camera(v),{view,left:label==='L'})
      try{assert.deepEqual((await read(label+'-'+view,0,true)).pose,base.pose)}
      finally{await page.evaluate(()=>probe.restore())}
    }
    assert.equal(base.minute,minute)
    assert.equal(base.sky,sky)
    return base
  }
  const quad=[57.8,58.1,1.438,.084]
  const first=await go('Q',quad)
  if(!touch){
    await press('q');await read('Q-key')
    await down('w');await read('walk',5,true)
    await press('p');await read('interrupted',5,true)
    await press('Escape');await read('old-down',5)
    await up('w')
    await press('p');await down('w');await read('blocked',5);await up('w')
    await press('Escape');await down('w');await read('fresh',5)
    await down('Shift');await read('run',5)
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
    await read('blur',5);await up('w');await up('Shift')
    for(const [label,pose] of [['R',[47.81,42.16,Math.PI/2,.22]],['L',[56.4,69.1,0,.12]]]){
      await go(label,pose)
      const frames=[]
      const expose=async()=>frames.push(await page.screenshot({type:'jpeg',quality:82}))
      await expose()
      for(const [key,start,end] of [['w',1,25],['s',26,35]]){
        await down(key)
        for(let i=start;i<=end;i++){
          const frame=await page.evaluate(()=>{walk.update(.04);walk.render();const {x,y,z,speed}=walk.p;return [x,y,z,speed]})
          rows.push({label,index:i,frame})
          await expose()
        }
        await up(key)
        await read(label+(key==='w'?'-contact':'-away'))
      }
      writeFileSync(resolve(out,label+'-25fps.mjpeg'),Buffer.concat(frames))
    }
    await go('N',quad,1260)
    await page.evaluate(()=>walk.phoneQA.phone.airplane(true))
    await press('p');await press('3');await read('denied',0,true);await press('Escape')
    await page.evaluate(()=>walk.phoneQA.phone.airplane(false))
    await press('p');await press('3');await read('retry',0,true);await press('Escape')
    await go('P',[268.4,-239.2,.534,.069],1140,'Rain')
    await press('p');await read('arrived',0,true);await press('Escape')
    await down('w');await read('after-travel',5);await up('w')
  }else{
    const box=await page.locator('#stick').boundingBox()
    const x=box.x+box.width/2,y=box.y+box.height/2
    const finger=(type,dy=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'||type==='touchMove'?[{x,y:y-dy,id:1}]:[]})
    for(const d of [18,40]){
      await finger('touchStart');await finger('touchMove',d)
      await read('stick'+d,5,true);await finger('touchCancel');await read('cancel'+d,5)
    }
    await page.tap('#phone');await read('panel',0,true)
    const map=page.locator('#phonePanel [data-control=Map]')
    await map.scrollIntoViewIfNeeded()
    const b=await map.boundingBox()
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]})
    await finger('touchCancel');await read('cancel-map')
    await map.tap();await page.waitForFunction(()=>walk.ui.read().owner==='map')
    await read('fresh-map');await press('Escape')
    await page.evaluate(()=>{probe.pref=probe.text.preview({locale:'fr-CA',text:2})})
    await page.tap('#phone');await read('fr',0,true)
    await page.tap('#phonePanel > button')
    await page.evaluate(()=>probe.pref.cancel())
    await finger('touchStart');await finger('touchMove',18);await read('fresh-stick',5);await finger('touchEnd')
  }
  await cdp.detach()
  writeFileSync(resolve(out,width+'.json'),JSON.stringify(rows,null,2)+'\n')
  assert.deepEqual(errors,[])
  assert.equal(first.item[1].slot,'pocket2')
  const at=label=>rows.find(r=>r.label===label)
  if(touch){
    assert(Math.abs(at('stick18').input.forward-18/36.48)<1e-6)
    assert.equal(at('stick40').input.run,true)
    assert.equal(at('cancel40').input.forward,0)
    assert.equal(at('cancel-map').owner,'phone')
    assert.equal(at('fresh-map').owner,'map')
    assert(at('fresh-stick').input.forward>0)
  }else{
    assert.deepEqual(at('Q-key').item,first.item)
    assert.equal(at('interrupted').owner,'phone')
    for(const k of ['interrupted','old-down','blocked','blur'])assert.equal(at(k).input.forward,0)
    assert.equal(at('fresh').input.forward,1)
    assert.equal(at('run').input.run,true)
    for(const [label,axis,value] of [['L',2,67.70],['R',0,47.26]]){
      assert(Math.abs(at(label+'-contact').pose[axis]-value)<.001)
      assert(at(label+'-away').pose[axis]>value)
    }
    assert.equal(at('denied').data-at('retry').data,1024)
    assert.equal(at('arrived').data,at('retry').data)
    assert.equal(at('after-travel').input.forward,1)
  }
}
