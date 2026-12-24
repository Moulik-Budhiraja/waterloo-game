// One private packed build and an empty headless context per pass.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {pack} from '../world-streaming/pack.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {existsSync,readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {basename,dirname,extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

export async function game(out,run){
  const temp=mkdtempSync(resolve(out,'private-'))
  let browser
  try{
    pack(temp)
    const bundle=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,
      outdir:'/view',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'touch-probe',setup(b){
        b.onResolve({filter:/.*/},({path,importer})=>{
          if(path.startsWith('/assets/'))return {path,external:true}
          return {namespace:'game',path:path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path):fileURLToPath(import.meta.resolve(path))}
        })
        b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
          contents:"import {inject} from '../../../tools/things/touch-hud-layout/fixture.mjs'\n"+
            catalogSource().replace('export function catalogue','function game')+'\nexport function catalogue(){return inject(game())}',
          loader:'ts',resolveDir:resolve('src/things/feature-modules')
        }))
        b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:readFileSync(path),loader:path.endsWith('.mjs')?'js':extname(path).slice(1)}))
      }}]})
    const files=new Map(bundle.outputFiles.map(f=>[basename(f.path),f.text]))
    browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
    console.log('Chrome',browser.version())
    await run((options,fn)=>visit(browser,temp,files,options,fn))
    assert.equal(browser.contexts().length,0)
  }finally{try{await browser?.close()}finally{rmSync(temp,{recursive:true,force:true})}}
}

const epoch=Date.parse('2026-12-19T17:00:00Z')
async function visit(browser,temp,files,{width,height,touch=true,wide=false,init},fn){
  const context=await browser.newContext({hasTouch:touch,isMobile:touch,viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',locale:'en-CA'})
  const errors=[],requests=[]
  try{
    const page=await context.newPage()
    page.setDefaultTimeout(60000)
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    page.on('request',r=>requests.push(r.url()))
    await page.route('**/*',r=>{
      const url=new URL(r.request().url()),name=url.pathname.slice(1)
      if(url.origin!=='http://127.0.0.1'||name.startsWith('/')||name.includes('..'))return r.abort()
      if(!name)return r.fulfill({path:resolve('index.html')})
      if(name==='conditions')return r.fulfill({json:{clock:epoch,report:null}})
      if(files.has(name))return r.fulfill({body:files.get(name),contentType:name.endsWith('.css')?'text/css':'text/javascript'})
      const f=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      const file=f?'node_modules/@fontsource/'+f[1]+'/files/'+f[1]+'-latin-'+f[2]+'-normal.woff2':
        [resolve(temp,name),resolve('public',name)].find(existsSync)
      return file?r.fulfill({path:file}):r.fulfill({status:404})
    })
    await page.addInitScript(t=>{
      let seed=12345
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      window.__take=true
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    },epoch)
    if(init)await page.addInitScript(init)
    await page.goto('http://127.0.0.1/?qa',{waitUntil:'commit',timeout:90000})
    await page.waitForFunction(()=>window.walk?.things.ready&&window.touchQa&&walk.ui&&document.body.matches('.ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:240000})
    const cdp=await context.newCDPSession(page)
    await page.evaluate(prepare)
    const probe=driver(page,cdp,{touch,wide,requests,size:[width,height]})
    await fn(probe)
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}

async function prepare(){
  await document.fonts.ready
  const w=walk,events=[],edges=[]
  w.controls.arbitration.service.subscribe(e=>events.push({event:e.event,key:e.key}))
  for(const type of ['pointerdown','pointerup','pointercancel','click'])
    window.addEventListener(type,e=>edges.push({type,id:e.pointerId,target:e.target.id??''}),true)
  const box=n=>{const {x,y,width,height}=n.getBoundingClientRect();return [x,y,width,height]}
  window.touchProbe={events,edges,box,
    async reset(place){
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
      events.length=edges.length=0
    },
    step(ms){for(;ms>0;ms-=40)w.update(Math.min(ms,40)/1000)},
    view(){
      const c=w.chase.camera,b=w.p
      this.saved=c.clone(false)
      c.position.lerp({x:b.x,y:b.y+1.4,z:b.z},.2);c.position.y+=.35
      c.fov=76;c.lookAt(b.x,b.y+1.2,b.z)
      c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
    },
    restore(){const c=w.chase.camera;c.copy(this.saved,false);c.updateProjectionMatrix();c.updateMatrixWorld();w.render()},
    draw(){w.render();const {calls,triangles,textures}=w.info();return {calls,triangles,textures}},
    read(){
      const {input,stickX,stickY,sprint}=w.controls,{x,y,z}=w.p
      const visible=n=>n&&!n.hidden&&n.getClientRects().length&&getComputedStyle(n).visibility==='visible'
      const nodes={};for(const id of ['stick','map','jump','sprint','phone','audio','pause','primary','act','place','credit','routeHint','boundary']){
        const n=document.getElementById(id);if(visible(n))nodes[id]=box(n)
      }
      const contacts=[...document.querySelectorAll('.touch-pressed')].map(n=>n.id)
      return {owner:touchQa.ui.read().owner,layout:touchQa.read(),nodes,contacts,input:{...input},stick:[stickX,stickY],sprint,
        thumb:document.querySelector('#stick i').style.transform,yaw:w.chase.yaw,pitch:w.chase.pitch,player:[x,y,z],level:w.rooms.active?.level,
        act:act.textContent.trim(),primary:primary.textContent,focus:document.activeElement?.id||document.activeElement?.dataset.stop,
        title:document.querySelector('h1').textContent,events:events.splice(0),edges:edges.splice(0)}
    },
    // Each target must own its centre and the four points one pixel inside its corners.
    hits(ids){
      const wrong=[]
      for(const id of ids){
        const n=document.getElementById(id),[x,y,w,h]=box(n)
        for(const [px,py] of [[x+w/2,y+h/2],[x+1,y+1],[x+w-1.01,y+1],[x+1,y+h-1.01],[x+w-1.01,y+h-1.01]]){
          const hit=document.elementFromPoint(px,py)
          if(hit?.closest('#'+id)!==n)wrong.push([id,px,py,hit?.id])
        }
      }
      return wrong
    }}
}

function driver(page,cdp,facts){
  const fingers=new Map()
  const send=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[...fingers].map(([id,[x,y]])=>({id,x,y}))})
  const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const seen=type=>page.waitForFunction(t=>touchProbe.edges.some(e=>e.type===t),type)
  return {page,cdp,...facts,frame,
    reset:place=>page.evaluate(p=>touchProbe.reset(p),place),
    read:()=>page.evaluate(()=>touchProbe.read()),
    step:ms=>page.evaluate(ms=>touchProbe.step(ms),ms),
    async down(id,point){fingers.set(id,point);await send('touchStart')},
    async move(points){for(const [id,p] of Object.entries(points))fingers.set(Number(id),p);await send('touchMove');await frame()},
    // Chrome lifts only the finger named in the touch end.
    async up(id){
      const [x,y]=fingers.get(id)
      fingers.delete(id)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{id,x,y}]})
    },
    async cancel(){fingers.clear();await send('touchCancel')},seen,
    async centre(id){const {x,y,width,height}=await page.locator('#'+id).boundingBox();return [x+width/2,y+height/2]},
    press:id=>facts.touch?page.tap('#'+id):page.click('#'+id),
    async insets(left,top,right,bottom){
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left,top,right,bottom,leftMax:left,topMax:top,rightMax:right,bottomMax:bottom}});await frame()
    },
    async clean({width,height}){
      if(fingers.size)await this.cancel()
      if(!facts.touch)return
      await this.insets(0,0,0,0);await this.viewport(width,height)
      await page.evaluate(()=>{
        if(document.body.matches('.touch-recovery'))document.querySelector('.touch-resume').click()
        if(document.body.matches('.paused'))document.getElementById('resume').click()
        if(walk.city.open)walk.city.close()
        if(!touchQa.read())touchQa.on()
      })
    },
    async viewport(width,height){await page.setViewportSize({width,height});await frame()},
    async shot(out,name){
      if(facts.wide)await page.evaluate(()=>touchProbe.view())
      else await page.evaluate(()=>walk.render())
      const file=resolve(out,name+(facts.wide?'-wide':'')+'.jpg')
      await page.screenshot({path:file,quality:90})
      if(facts.wide)await page.evaluate(()=>touchProbe.restore())
      return file
    }}
}
