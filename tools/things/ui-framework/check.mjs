import {pack} from '../world-streaming/pack.mjs'
import {checkMap} from './map-check.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
// On Ralph the native bundler can stall while walking ancestor directories.
// Resolve the same game and asset imports through Node in this isolated view.
import {build} from 'esbuild'
import {copyFileSync,cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {basename,dirname,extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

async function withGame(out,run){
  const dir=mkdtempSync(resolve(out,'view-'))
  try{
    cpSync('public',dir,{recursive:true})
    pack(dir)
    for(const [face,wt] of [['inter',600],['inter',700],['barlow-condensed',700]]){
      copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2',
        resolve(dir,'assets',face+'-'+wt+'.woff2'))
    }
    const result=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,
      outdir:'/dist',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'probe-ui',setup(b){
        b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
          contents:"import probe from '../../../tools/things/ui-framework/fixture.mjs'\n"+
            catalogSource().replace('return [','return [probe,'),
          loader:'ts',resolveDir:resolve('src/things/feature-modules')
        }))
      }},{
        name:'game-files',
        setup(builder){
          builder.onResolve({filter:/.*/},({path,importer})=>{
            if(path.startsWith('/assets/'))return {path,external:true}
            const file=path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path)
              :fileURLToPath(import.meta.resolve(path))
            return {path:file,namespace:'game'}
          })
          builder.onLoad({filter:/.*/,namespace:'game'},({path})=>({
            contents:readFileSync(path),loader:path.endsWith('.mjs')?'js':extname(path).slice(1)
          }))
        }
      }]})
    for(const file of result.outputFiles)writeFileSync(resolve(dir,basename(file.path)),file.contents)
    writeFileSync(resolve(dir,'index.html'),readFileSync('index.html','utf8').replaceAll('__BUILD__','replay'))
    return await run(dir)
  }finally{rmSync(dir,{recursive:true,force:true})}
}

// Run against the pre-migration game from source. Keep the frame sequences outside source.
import {chromium} from 'playwright-core'


import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const milestone=Number(process.argv[2])
assert([1,2,3].includes(milestone))
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd(),'Keep output outside source')
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const test of (milestone===3?[9,7,8,4,5,6,1,2,3]:milestone===2?[4,5,6,1,2,3]:[1,2,3]))for(const [width,height,touch] of [[320,480,true],[480,320,true],[960,540,false]]){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch})
      console.log(test,width)
      const errors=[],fonts=new Set()
      page.on('request',r=>{if(r.resourceType()==='font')fonts.add(new URL(r.url()).pathname)})
      page.on('console',m=>{if(m.type()==='error'&&!(test===9&&m.text().includes('ui-framework setup Error: probe rollback'))){console.error(m.text());errors.push(m.text())}})
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      const epoch=Date.parse('2026-12-19T17:00:00Z')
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
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
      await page.waitForFunction(()=>walk.things.ready&&walk.ui&&window.fixture)
      await page.evaluate(()=>document.fonts.ready)
      const rows=[]
      const at=ms=>page.evaluate(([t,ms])=>{window.at=t+ms;walk.ui.seek(ms)},[epoch,ms])
      const read=()=>page.evaluate(()=>walk.ui.read())
      const state=()=>page.evaluate(()=>{
        const {x,y,z,yaw,pitch}=walk.info(),{keys,input,stickX,stickY}=walk.controls
        return {x,y,z,yaw,pitch,keys:[...keys],stickX,stickY,jump:!!input.jump||!!input.jumpHeld,
          forward:input.forward,right:input.right,lock:!!document.pointerLockElement,level:walk.rooms.active?.level}
      })
      let ran=0
      const capture=async(name,compare=false)=>{
        const file=resolve(out,width+'-'+name)
        const render=()=>page.evaluate(()=>{
          for(let i=0,last='';i<20;i++){
            walk.render()
            const {calls,triangles,textures}=walk.info(),now=JSON.stringify([calls,triangles,textures])
            if(now===last)return now
            last=now
          }
          throw Error('render did not settle')
        })
        // Compare across frames after streamed room textures finish uploading.
        await page.evaluate(()=>walk.streaming.drain())
        let counters=await render(),stable=0
        for(let i=0;i<40&&stable<3;i++){
          await page.evaluate(()=>new Promise(requestAnimationFrame))
          const next=await render()
          stable=next===counters?stable+1:0
          counters=next
        }
        assert.equal(stable,3)
        assert.equal(await page.evaluate(()=>window.capture.observe(0).updates),ran)
        if(compare){
          await page.evaluate(()=>fixture.hide(true))
          assert.equal(await render(),counters)
          await page.evaluate(()=>fixture.hide(false))
          assert.equal(await render(),counters)
          // Compare the same frozen framebuffer, independently of the paired render counts.
          const settled=async()=>{
            let last
            for(let i=0;i<12;i++){
              const current=await page.screenshot()
              if(last?.equals(current))return current
              last=current
            }
            throw Error('Unsettled '+name)
          }
          const original=await settled()
          await page.evaluate(()=>fixture.hide(true))
          await page.screenshot()
          await page.evaluate(()=>fixture.hide(false))
          const restored=await settled()
          const delta=await page.evaluate(async images=>{
            const pixels=async data=>{
              const img=new Image()
              img.src='data:image/png;base64,'+data
              await img.decode()
              const c=document.createElement('canvas')
              c.width=img.width;c.height=img.height
              const g=c.getContext('2d')
              g.drawImage(img,0,0)
              return g.getImageData(0,0,c.width,c.height).data
            }
            const [a,b]=await Promise.all(images.map(pixels))
            let max=0
            for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]))
            return max
          },[original,restored].map(b=>b.toString('base64')))
          if(delta>1){
            writeFileSync(file+'-before.png',original)
            writeFileSync(file+'-after.png',restored)
          }
          assert(delta<=1,name+' RGB '+delta)
          assert.equal(await page.evaluate(()=>{
            const observer=new MutationObserver(()=>{})
            observer.observe(document.getElementById('game'),{subtree:true,childList:true,attributes:true,characterData:true})
            const [,revision,,binding,adjacent,,label]=walk.lift.last
            for(let i=0;i<10;i++){
              if(document.body.classList.contains('paused')){walk.hud.map(walk.p);walk.waterloo.onChange()}
              else walk.lift.sync(label,adjacent,revision,binding)
            }
            const count=observer.takeRecords().length
            observer.disconnect()
            return count
          }),0)
        }
        await page.screenshot({path:file+'.jpg',quality:94})
        rows.push({name,counters,snapshot:await read(),state:await state()})
      }
      const centre=async selector=>{
        const r=await page.locator(selector).boundingBox()
        assert(r,selector)
        return [r.x+r.width/2,r.y+r.height/2]
      }
      const press=k=>page.keyboard.press(k)
      const mouse=page.mouse
      const cdp=await page.context().newCDPSession(page)
      const finger=(type,[x,y])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[{x,y}]:[]})
      for(const wide of [false,true]){
        const view=wide?'wide':'normal'
        const pose=async library=>page.evaluate(async([library,wide])=>{
          const w=walk,c=w.chase.camera,p=w.p
          c.fov=56;c.updateProjectionMatrix()
          await w.go(57.8,58.1,1.438,.084)
          if(library){
            const l=w.plan.layouts.find(l=>l.b.ref==='LIB')
            await w.go(...l.origin,0)
            const r=w.rooms.load(l);w.rooms.enter(r)
            p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
            await r.ready;w.update(0,true)
          }
          window.widen=()=>{
            if(!wide)return
            c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2);c.position.y+=.35
            c.fov=76;c.updateProjectionMatrix();c.lookAt(p.x,p.y+1.2,p.z);c.updateMatrixWorld()
          }
          widen()
          w.render()
          w.ui.resetTrace()
        },[library,wide])
        // The player presses the elevator's call button by hand, so its picker
        // opens once the world has run through the reach. Offer it again first.
        // Nothing else may run the world, so count only these steps.
        const advance=async frames=>{
          const [before,after,open]=await page.evaluate(frames=>{
            const count=()=>window.capture.observe(0).updates,before=count()
            for(let i=0;i<frames&&!walk.lift.visible;i++)walk.update(1/60)
            // The steps put the camera back behind the player.
            widen()
            walk.render()
            return [before,count(),walk.lift.visible]
          },frames)
          assert.equal(before,ran)
          ran=after
          return open
        }
        const offer=()=>advance(1)
        const reach=async()=>assert(await advance(66),'The elevator picker did not open')
        const call=async()=>{await offer();await press('e');await reach()}
        const hud=async library=>{
          const {occupied:o}=await read()
          assert.equal(await page.locator('h1').textContent(),library?'Dana Porter Library':'Arts Quad')
          assert.equal(await page.locator('#hud').count(),1)
          assert.equal(await page.locator('#map:visible').count(),1)
          assert.equal(await page.locator('.actions button:visible').count(),3)
          assert.equal(await page.locator('#crosshair').isVisible(),!touch)
          if(library){
            assert.match(await page.locator('#act').innerText(),/Elevator/)
            if(touch)for(const b of [o.stick,o.jump]){
              const a=o.act
              assert(a.y+a.height+8<=b.y||a.x+a.width+8<=b.x||a.x>=b.x+b.width+8)
              if(width===320)assert(a.y+a.height<=o.stick.y-8)
            }
          }
        }
        await at(0)
        if(test>6){
          await checkPanels({test,width,height,touch,page,at,view,read,state,capture,centre,press,pose,call,rows})
          continue
        }
        if(test>3){
          await checkMap({test,width,height,touch,page,at,view,read,state,capture,centre,press,pose,rows})
          continue
        }
        if(test===1){
          await pose(false);await hud(false);await capture('Q-'+view,true)
        }
        await pose(true)
        await hud(true)
        // The first reach steps up to the button. Later ones start from there.
        await call();await press('Escape');await offer()
        await page.evaluate(()=>walk.ui.resetTrace())
        const before=await state()
        assert.equal(before.level,2)
        await hud(true)
        const bounds=(await read()).occupied.act
        if(test===1){
          await capture('L-'+view,true)
          for(const tap of touch?[true,false]:[false]){
            const point=await centre('#act')
            await at(40)
            if(tap)await finger('touchStart',point)
            else {await mouse.move(...point);await mouse.down()}
            assert.equal((await read()).owner,'play')
            await at(80)
            if(tap)await finger('touchEnd',point)
            else await mouse.up()
            await reach()
            await at(120)
            await page.locator('#closeLift').click()
            await offer()
            assert.deepEqual((await read()).occupied.act,bounds)
            assert.deepEqual(await state(),before)
          }
        }
        if(test===2){
          await page.keyboard.down('e');await at(40);await page.keyboard.down('e')
          await at(80);await page.keyboard.up('e');await reach()
          assert.equal((await read()).focus,'2')
          assert.deepEqual(await page.locator('#stops button').evaluateAll(bs=>bs.map(b=>+b.dataset.stop)),[1,2,3,6,7,8,9,10])
          await capture('picker-'+view,true)
          await at(120);await press('Escape');await offer()
          await capture('restored-'+view)
          assert.deepEqual((await read()).occupied.act,bounds)
          await call();await press('ArrowRight');assert.equal((await read()).focus,'3')
          await press('ArrowLeft');assert.equal((await read()).focus,'2')
          await press('m');assert.equal((await read()).owner,'play')
          await call()
          await mouse.move(width-5,10);await mouse.down();await mouse.up()
          assert.equal((await read()).owner,'play')
          await call()
          await mouse.move(...await centre('[data-stop="3"]'));await mouse.down()
          await page.evaluate(()=>document.activeElement.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:1})))
          await mouse.up()
          assert.equal((await read()).owner,'lift')
          await press('Escape')
          await page.keyboard.down('w')
          await page.evaluate(()=>{for(const type of ['blur','focus'])window.dispatchEvent(new Event(type))})
          await call();await press('Escape');await page.keyboard.up('w')
          assert.deepEqual(await state(),before)
        }
        if(test===3){
          await page.evaluate(()=>fixture.present(1))
          await mouse.move(...await centre('#act'));await mouse.down()
          await at(40);await page.evaluate(()=>fixture.present(2))
          assert.equal(await page.locator('#act').isVisible(),true)
          await at(60);await mouse.up()
          await at(80);await page.evaluate(()=>fixture.dismiss())
          assert.equal(await page.locator('#act').boundingBox(),null)
          assert.deepEqual(await page.evaluate(()=>fixture.inputs),[])
          assert.deepEqual(await state(),before)
        }
        const trace=await page.evaluate(()=>walk.ui.trace())
        const count=type=>trace.filter(n=>n.type===type).length
        rows.push({view,trace,commands:count('commit'),world:count('world')})
        assert.equal(count('world'),0)
        assert.equal(count('open'),test===1?(touch?2:1):test===2?5:0)
        assert.equal(count('open'),count('close'))
        if(test===2&&wide){
          // Confirm actual callbacks, including a real change of floor after the cancellation cases.
          await call();await press('Tab');assert.equal((await read()).focus,'3')
          await press('Shift+Tab');assert.equal((await read()).focus,'2')
          await press('Space');assert.equal((await read()).owner,'play')
          await call()
          if(width===320)await page.tap('[data-stop="3"]')
          else if(width===480)await page.click('[data-stop="3"]')
          else {await press('ArrowRight');await press('Enter')}
          assert.equal((await state()).level,3)
          assert.equal(await page.evaluate(()=>walk.ui.trace().filter(n=>n.kind==='floor').length),2)
        }
        if(test===3){
          assert.deepEqual(trace.filter(n=>n.type==='change').map(n=>!!n.snapshot.occupied.act),[true,true,false])
          assert.equal(count('commit'),0)
          if(wide){
            await page.evaluate(()=>fixture.present(3))
            await press('e');await press('e')
            assert.equal(await page.evaluate(()=>fixture.inputs.length),1)
            await page.evaluate(()=>{fixture.restart();fixture.present(4);fixture.finish(true)})
            assert.equal((await read()).owner,'probe-ui')
            await page.evaluate(()=>fixture.remove())
            assert.equal(await page.locator('#act').isVisible(),false)
          }
        }
      }
      assert.deepEqual(await page.evaluate(()=>[walk.hud.atlas.width,walk.hud.atlas.height,document.querySelector('#mini').width]),touch?[2048,2048,384]:[4096,4096,384])
      assert([...fonts].every(f=>/^\/assets\/(inter-[67]00|barlow-condensed-700)\.woff2$/.test(f)))
      writeFileSync(resolve(out,width+'-'+test+'.json'),JSON.stringify({rows,fonts:[...fonts]}))
      assert.deepEqual(errors,[])
      await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
import {checkPanels} from './panel-check.mjs'
