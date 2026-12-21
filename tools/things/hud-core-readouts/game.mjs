import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {basename,resolve,sep} from 'node:path'
import {copyFileSync,cpSync,existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pack} from '../world-streaming/pack.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {draw} from '../../../src/things/capture-harness/browser.mjs'


export async function game(out,run){
  const root=mkdtempSync(resolve(out,'private-'))
  let browser
  try{
    cpSync('public',root,{recursive:true})
    pack(root)
    for(const [face,weight] of [['inter',600],['inter',700],['barlow-condensed',700]]){
      copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+weight+'-normal.woff2',
        resolve(root,'assets',face+'-'+weight+'.woff2'))
    }
    const result=await build({entryPoints:['src/main.ts'],bundle:true,minify:true,outdir:root,
      target:['es2022','safari16'],format:'esm',external:['/assets/*'],plugins:[{name:'probe-readouts',setup(b){
        b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
          contents:"import {inject} from '../../../tools/things/hud-core-readouts/fixture.mjs'\n"+
            catalogSource().replace('export function catalogue','function game')+
            '\nexport function catalogue(){return inject(game())}',
          loader:'ts',resolveDir:resolve('src/things/feature-modules')
        }))
      }}],write:false})
    for(const file of result.outputFiles)writeFileSync(resolve(root,basename(file.path)),file.contents)
    writeFileSync(resolve(root,'index.html'),readFileSync('index.html','utf8').replaceAll('__BUILD__','body'))
    browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    async function visit(options,fn){
      const {width,height}=options
      const epoch=Date.parse(options.trial==='clinic'?'2026-12-17T19:00:00Z':'2026-12-19T17:00:00Z')
      const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',
        hasTouch:width<620,isMobile:width<620,locale:'en-CA'})
      const errors=[],requests=[]
      try{
        const page=await context.newPage()
        page.setDefaultTimeout(120000)
        page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
        const faultExpected=['trip','abort'].includes(options.trial)
        page.on('console',m=>{
          if(faultExpected&&m.text().includes('hud-core-readouts setup Error: probe rollback'))return
          if(m.type()==='error'||/WebGL context lost/i.test(m.text())){
            errors.push(m.text());console.error(m.text())
          }
        })
        page.on('request',r=>requests.push(r.url()))
        await page.route('**/*',route=>{
          const u=new URL(route.request().url()),name=u.pathname.slice(1)
          if(u.hostname!=='127.0.0.1')return route.abort()
          if(name==='conditions')return route.fulfill({json:{clock:epoch,report:null}})
          const file=resolve(root,name||'index.html')
          return file.startsWith(root+sep)&&existsSync(file)?route.fulfill({path:file}):route.fulfill({status:404})
        })
        await page.addInitScript(({epoch,seedBody,trial})=>{
          let seed=12345
          Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
          Object.defineProperty(window,'captureLoads',{set(manager){
            manager.onStart=()=>{window.loadingScene=true}
            manager.onLoad=()=>{window.loadingScene=false}
          }})
          window.__take={observers:new Map(),get seed(){return seed},set seed(n){seed=n},
            animations(){for(const a of document.getAnimations())a.pause()}}
          Object.assign(window,{seedBody,trial})
          Date.now=()=>epoch
          localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
          Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
        },{epoch,...options})
        await page.goto('http://127.0.0.1/?qa')
        await page.waitForFunction(()=>window.walk?.things.ready&&walk.ui&&window.probe&&document.body.matches('.ready')&&
          getComputedStyle(document.querySelector('#loading')).opacity==='0')
        await page.evaluate(()=>document.fonts.ready)
        const pose=await page.evaluate(async ({place,wide})=>{
          const {chase:{camera:c},p}=walk
          walk.controls.clear()
          async function land(coords){
            c.fov=56;c.updateProjectionMatrix()
            if(!await walk.go(...coords))throw Error('Landing rejected')
            await walk.streaming.drain()
          }
          if(place==='C'){
            const w=walk,r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='HLTH'),1)
            const [x,z]=r.world(27.26,45.566)
            if(!await w.go(...r.world(30.4,51.7),r.yaw,.14))throw Error('Landing failed')
            await r.ready
            w.p.teleport(x,r.y,z,r.yaw)
            w.chase.place(r.yaw,.162)
            w.update(0,true);await w.streaming.drain();w.render()
            const attempts=[]
            for(const a of [0,.25,-.25,.5,-.5,.75]){
              w.chase.place(r.yaw+a,.162);w.update(0,true);w.render()
              attempts.push([a,document.getElementById('act').innerText])
            }
            if(!/coffee/i.test(document.getElementById('act').innerText))throw Error(JSON.stringify(attempts))
            const {y,inside,yaw,pitch,arm}=w.info()
            return {attempts,x,y,z,inside,level:w.rooms.active?.level,yaw,pitch,arm,eye:w.chase.camera.position.toArray(),minute:w.waterloo.value.minute,sky:w.waterloo.value.sky}
          }
          await land([57.8,58.1,1.438,.084])
          if(place==='P'){
            walk.waterloo.set({sky:'Rain',minute:1140})
            await land([268.4,-239.2,.534,.069])
          }
          window.normal=c.clone()
          if(wide){
            c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2);c.position.y+=.35
            c.fov=76;c.updateProjectionMatrix();c.lookAt(p.x,p.y+1.2,p.z);c.updateMatrixWorld()
          }
          walk.ui.resetTrace()
          const {x,y,z,yaw,pitch,arm}=walk.info(),{minute,sky}=walk.waterloo.value
          return {x,y,z,yaw,pitch,arm,minute,sky,fov:c.fov,eye:c.position.toArray(),title:document.querySelector('h1').textContent,
            owner:walk.ui.read().owner}
        },options)
        if(options.place==='C')assert.equal(pose.level,1)
        else {
          const plaza=options.place==='P'
          assert.equal(pose.title,plaza?'University Shops Plaza':'Arts Quad')
          assert(Math.abs(pose.y-(plaza?6.966:5.207))<.01,JSON.stringify(pose))
          assert.equal(pose.sky,plaza?'Rain':'Clear')
          assert.equal(pose.minute,plaza?1140:720)
          assert.equal(pose.owner,'play')
        }
        const render=async()=>{
          const {calls,triangles,draws}=await page.evaluate(draw,{view:{id:'body'},tick:0,control:true})
          assert.equal(draws,1)
          return {calls,triangles,textures:await page.evaluate(()=>walk.info().textures)}
        }
        if(options.place!=='C')await render()
        await fn({page,pose,render,requests,cdp:await context.newCDPSession(page)})
        assert.deepEqual(errors,[])
      }finally{await context.close()}
    }
    await run(visit)
    assert.equal(browser.contexts().length,0)
  }finally{
    try{await browser?.close()}finally{rmSync(root,{recursive:true,force:true})}
  }
}
