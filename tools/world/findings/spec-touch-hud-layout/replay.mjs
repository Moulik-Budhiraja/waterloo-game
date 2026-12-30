// Baseline only. Isolated catalogue and loopback routing follow the arbitration check.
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
    outdir:'/view',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'touch-observation',setup(b){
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
  for(const [width,height,touch] of [[320,480,true],[480,320,true],[768,1024,true],[960,540,false]]){
    const context=await browser.newContext({hasTouch:touch,isMobile:touch,viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'})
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
    p.records=[]
    p.edges=[]
    for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
      document.addEventListener(type,e=>p.edges.push([type,e.pointerId,e.target.id,e.clientX,e.clientY]),true)
    }
    w.controls.arbitration.service.subscribe(e=>p.records.push(e))
    p.go=async place=>{
      w.controls.clear()
      const c=w.chase.camera
      c.fov=56;c.updateProjectionMatrix()
      const rain=place==='P'
      w.waterloo.set(rain?{sky:'Rain',minute:1140}:{sky:'Clear',minute:720})
      if(place==='L'){
        const l=w.plan.layouts.find(l=>l.b.ref==='LIB')
        if(!await w.go(...l.origin,0))throw Error('Library arrival')
        const r=w.rooms.load(l)
        w.rooms.enter(r)
        w.p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle)
        w.chase.place(r.lift.angle,.063)
        await r.ready
      }else if(!await w.go(...(rain?[268.4,-239.2,.534,.069]:[57.8,58.1,1.438,.084])))throw Error(place)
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
    p.boxes=(sizes,reserve=false)=>{
      const ui=p.ui,owner='probe-readouts',undo=[]
      try{
        const b=primary.getBoundingClientRect()
        if(reserve)undo.push(ui.reserve(owner,'primary',{x:b.x,y:b.y,width:b.width,height:b.height}))
        for(const [i,slot] of ['status','balance'].entries()){
          const id=i?'b':'a'
          undo.push(ui.register(owner,{id,title:id,kind:'hud',slot,capture:'passive'}))
          ui.present(owner,id,{title:id,revision:1,localize:()=>n=>{
            n.style.cssText='box-sizing:border-box;padding:0;width:'+sizes[i][0]+'px;height:'+sizes[i][1]+'px'
            n.style.color='transparent'
          }})
        }
        const o=ui.read().occupied
        return [o['["probe-readouts","a"]'],o['["probe-readouts","b"]']]
      }finally{for(const f of undo.reverse())f()}
    }
  })
  const rows=[]
  async function snap(label){
    const data=await page.evaluate(()=>{
      const w=walk,p=probe,c=w.chase.camera,u=p.ui.read(),region=document.querySelector('#phonePanel .ui-pages')
      const info=()=>{w.render();const {calls,triangles,textures}=w.info();return [calls,triangles,textures]}
      return {title:document.querySelector('h1').innerText,level:w.rooms.active?.level,owner:u.owner,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,
        player:[w.p.x,w.p.y,w.p.z,w.chase.yaw,w.chase.pitch],eye:c.position.toArray(),fov:c.fov,
        boxes:Object.fromEntries(['place','phone','pause','audio','primary','act','jump','stick','map','credit','routeHint','boundary'].map(k=>[k,p.rect(document.getElementById(k))])),
        safe:u.safe,act:act.innerText,primary:primary.innerText,input:{...w.controls.input},stick:[w.controls.stickX,w.controls.stickY],
        page:region&&[...p.rect(region),region.scrollTop,region.scrollHeight],tiles:region&&[...region.querySelectorAll('button:not(.contextual)')].map(n=>[n.innerText,...p.rect(n)]),
        edges:p.edges.splice(0),events:p.records.splice(0),counts:[info(),info()]}
    })
    rows.push({label,...data})
    await page.screenshot({path:resolve(out,width+'-'+label+'.jpg'),quality:90})
    writeFileSync(resolve(out,width+'.json'),JSON.stringify(rows,null,2))
  }
  async function pose(place){
    await page.evaluate(place=>probe.go(place),place)
    await snap(place)
    await page.evaluate(()=>probe.view(true))
    await snap(place+'-wide')
    await page.evaluate(()=>probe.restore())
  }
  const press=id=>touch?page.tap('#'+id):page.click('#'+id)
  await pose('Q')
  if(touch){
    const sizes=await page.evaluate(()=>[probe.boxes([[112,54],[132,50]]),probe.boxes([[100,46],[176,46]]),probe.boxes([[112,54],[132,50]],true)])
    console.log(width,'passive QA fixtures',JSON.stringify(sizes))
    const [,y]=rows[0].boxes.primary
    const balance=sizes[0][1]
    if(width===320&&balance)console.log('QA balance bottom minus live primary top',balance.y+balance.height-y)
    rows.push({label:'slots',sizes})
    await press('phone')
    await snap('phone')
    await page.evaluate(()=>document.querySelector('#phonePanel .ui-pages').scrollTop=90)
    await snap('scroll')
    await press('phonePanel > button')
    await snap('closed')
    await press('map')
    await snap('map')
    await press('resume')
    await snap('resumed')
  }
  if(width===320){
    const client=await page.context().newCDPSession(page)
    const at=async (id,selector)=>{
      const {x,y,width,height}=await page.locator(selector).boundingBox()
      return {id,x:x+width/2,y:y+height/2}
    }
    const input=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
    const frame=async (n,step=true)=>{
      if(n&&step)await page.evaluate(()=>walk.update(.04))
      await snap('f'+n)
    }
    await page.evaluate(()=>probe.go('Q'))
    const stickPoint=await at(1,'#stick'),look={id:2,x:170,y:240},foot=await at(3,'#jump')
    const walkPoint={...stickPoint,y:stickPoint.y-18},run={...stickPoint,y:stickPoint.y-40}
    await frame(0)
    await input('Start',stickPoint);await frame(1)
    await input('Move',walkPoint)
    await page.waitForFunction(()=>walk.controls.stickY>0);await frame(2)
    await input('Start',walkPoint,look);await frame(3)
    await input('Move',run,{...look,x:195,y:250})
    await page.waitForFunction(()=>walk.controls.stickY>.91&&walk.chase.yaw<1.4);await frame(4)
    await input('Start',run,{...look,x:195,y:250},foot);await frame(5)
    await frame(6)
    await input('Cancel');await frame(7)
    await frame(8)
    await page.evaluate(()=>probe.go('Q'))
    await frame(9)
    const fist=await at(4,'#primary')
    await input('Start',fist);await frame(10)
    await input('End');await frame(11)
    await input('Start',fist);await frame(12)
    await input('End');await frame(13)
    for(let k=14;k<=24;k++)await frame(k)
    await input('Start',stickPoint);await input('Move',run)
    await page.waitForFunction(()=>walk.controls.stickY>.91);await frame(25)
    await page.keyboard.press('m');await frame(26,false)
    await input('End');await frame(27,false)
    await press('resume');await frame(28)
    await input('Start',stickPoint);await input('Move',walkPoint)
    await page.waitForFunction(()=>walk.controls.stickY>0);await frame(29)
    await input('End');await frame(30)
    await press('phone');await frame(31,false)
    await press('phonePanel > button');await frame(32,false)
    await press('map');await frame(33,false)
    await press('resume');await frame(34,false)
    await page.evaluate(()=>probe.go('L'))
    await frame(35,false)
    const e=await at(5,'#act')
    await input('Start',e);await frame(36,false)
    await input('End');await frame(37,false)
    await press('closeLift');await frame(38,false)
    await client.detach()
    const sample=n=>rows.find(r=>r.label==='f'+n)
    assert(Math.abs(sample(2).input.forward-18/36.48)<.0001)
    assert(Math.abs(sample(4).player[3]-1.296)<.0001&&Math.abs(sample(4).player[4]-.13512)<.0001)
    assert(sample(4).input.run&&sample(5).input.jumpHeld)
    assert(sample(5).player[1]>sample(4).player[1]&&sample(7).player[1]>sample(5).player[1])
    assert.equal(sample(7).input.jumpHeld,false)
    assert.deepEqual(sample(7).stick,[0,0])
    const hits=rows.filter(r=>/^f\d/.test(r.label)).flatMap(r=>r.events)
    assert.deepEqual(hits.filter(e=>e.serial&&e.key==='equipment/fists/swing').map(e=>e.event),['begin','miss','finish'])
    assert(sample(12).events.some(e=>e.event==='refusal'))
    assert(sample(25).input.run&&!sample(26).input.run)
    assert.deepEqual([26,27,28,31,32,33,34,36,37,38].map(n=>sample(n).owner),
      ['map','map','play','phone','play','map','play','lift','lift','play'])
    assert(sample(29).input.forward>0&&!sample(30).input.forward)
  }
  await pose('P')
  await page.evaluate(()=>{probe.pref=probe.text.preview({locale:'fr-CA',text:2})})
  await page.evaluate(()=>document.fonts.ready)
  await snap('fr')
  await page.evaluate(()=>probe.pref.cancel())
  await pose('L')
  await page.evaluate(()=>{probe.pref=probe.text.preview({locale:'fr-CA',text:2})})
  await page.evaluate(()=>document.fonts.ready)
  await snap('lift-fr')
  await page.evaluate(()=>probe.pref.cancel())
  await press('act')
  await snap('lift')
  await press('closeLift')
  await snap('lift-closed')
  assert.deepEqual(errors,[])
  const sample=label=>rows.find(r=>r.label===label)
  for(const [place,sky,minute,floor] of [['Q','Clear',720,5.207],['P','Rain',1140,6.966],['L','Clear',720,6.788]]){
    const normal=sample(place),wide=sample(place+'-wide')
    assert.equal(normal.sky,sky)
    assert.equal(normal.minute,minute)
    assert(Math.abs(normal.player[1]-floor)<.01)
    assert.deepEqual(normal.player,wide.player)
    assert.equal(wide.fov,76)
    assert.notDeepEqual(normal.eye,wide.eye)
  }
  assert.match(sample('lift-fr').act,/Ascenseur/)
  assert.equal(sample('lift').owner,'lift')
  assert.equal(sample('lift-closed').owner,'play')
  assert.equal(sample('lift-closed').level,2)
  assert.equal(sample('fr').primary,'Frapper')
  if(touch){
    const clips=label=>{
      const {page,tiles}=sample(label)
      assert.equal(tiles.length,6)
      return Math.max(...tiles.slice(3).map(t=>t[2]+t[4]-page[1]-page[3]),0)
    }
    assert.equal(clips('scroll'),0)
    console.log(width,'second row clipped pixels before/after 90 px scroll',clips('phone'),clips('scroll'))
  }
  console.log(width,'views recorded',rows.length-Number(touch))
}
