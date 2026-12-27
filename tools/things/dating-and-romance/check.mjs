// Offline view build adapted from spec-phone-calls and spec-messaging-backend. Lester pose from relationships/check.
import {trial,cases} from './trials.mjs'
import {realpathSync} from 'node:fs'
import {build} from 'esbuild'
import {catalogPlugin} from '../feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const out=resolve(process.argv[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const url='http://127.0.0.1:58916/?qa'
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin()],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'view-'))
let browser
try{
  for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../'+name+'/pack.mjs')
    pack(scratch)
  }
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  console.log('Chrome',browser.version())
  assert.equal(process.argv[2],'1')
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[]
  let starting=true,bootShaders=0
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){
    if(starting&&m.text().startsWith('THREE.WebGLProgram: Shader Error')&&m.text().includes('texture image units count exceeds MAX_TEXTURE_IMAGE_UNITS(16)'))bootShaders++
    else {errors.push(m.text());console.error(m.text())}
  }})
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const item=outputFiles.find(f=>f.path===out+path)
      if(item)return r.fulfill({body:Buffer.from(item.contents),contentType:path.endsWith('.css')?'text/css':'text/javascript'})
      if(path==='/')return r.fulfill({path:'index.html',contentType:'text/html'})
      const match=path.match(/^\/assets\/([a-z-]+)-(\d+)\.woff2$/)
      if(match)return r.fulfill({path:'node_modules/@fontsource/'+match[1]+'/files/'+match[1]+'-latin-'+match[2]+'-normal.woff2'})
      if(existsSync(scratch+path))return r.fulfill({path:scratch+path})
      if(existsSync('public'+path))return r.fulfill({path:'public'+path})
      errors.push('missing '+path)
      return r.abort()
    })
    const epoch=Date.parse('2026-09-17T21:03:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      if(location.protocol!=='http:')return
      localStorage.clear();sessionStorage.clear()
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.__take=true;Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){
        w.freeze();w.renderer.shadowMap.enabled=false;w.materialQA?.mode({legacy:true});Object.defineProperty(window,'walk',{value:w})
      }})
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    for(const mode of (process.argv.length>4?process.argv.slice(4):['click','cancel','door','miss','held','touch','books','phone','models'])){
    bootShaders=0
    console.log('loading',mode)
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
    await page.evaluate(async()=>{await walk.materialQA.mode({legacy:true});await walk.materialQA.settled()})
    starting=false
    console.log('startup sampler errors before legacy mode',bootShaders)
    const snap=name=>page.screenshot({path:resolve(out,name+'.png')})
    const result=await page.evaluate(async()=>{
      const w=walk,c=w.chase.camera,h=w.homes,t=h.town
      await document.fonts.ready
      w.residents.pin()
      w.datingQA.seed()
      if(t.people.length<2493)await w.streaming.auditTown()
      await w.go(461.62,-688.55,-.32,.17)
      await w.streaming?.drain()
      w.chase.distance=2.7
      w.chase.place(-.32,.17)
      w.update(0,true)
      window.follow=c.clone()
      window.measure=()=>{
        w.render()
        const {x,y,z,yaw,pitch,wet,blocked,calls,triangles,textures}=w.info()
        return {x,y,z,yaw,pitch,wet,blocked,calls,triangles,textures,eye:c.position.toArray(),fov:c.fov}
      }
      const {year,month,day,minute,sky}=w.waterloo.value
      return {year,month,day,minute,sky,follow:measure(),nora:h.actors[2].group.position.toArray(),
        phase:h.s.phase,offer:h.offer(),crowd:w.crowd.selected.map(x=>x.id),
        adults:t.people.filter(p=>p.age>=18).length,singles:t.people.filter(p=>p.age>=18&&!t.edges.some(([a,r,b])=>r==='partners'&&[a,b].includes(p.id))).length,
        people:new Set(t.people.map(p=>p.id)).size,households:t.households.length,
        shared:t.households.filter(x=>x.type==='nonFamilyShared').length,
        shared3:t.households.filter(x=>x.type==='nonFamilyShared'&&x.members.length>=3).length,
        ties:Object.fromEntries(['friend','housemates','partners','parentOf'].map(k=>[k,t.edges.filter(e=>e[1]===k).length]))}
    })
    console.log(result.crowd)
    assert.equal(result.offer[0],'hello')
    assert.deepEqual(result.crowd,[1116,499,498,1119,503,1457,1118])
    assert.equal(result.people,2493)
    assert(!result.follow.wet&&!result.follow.blocked)
    assert(Math.abs(result.follow.y-11.42875)<.001)
    result.nora.forEach((v,i)=>assert(Math.abs(v-[462.8,11.44325,-689.15][i])<.001))
    const pair=async name=>{
      for(const wide of [false,true]){
        await page.evaluate(w=>walk.datingQA.renderPair(w),wide)
        await snap(name+(wide?'-wide':'-close'))
      }
      await page.evaluate(()=>walk.render())
    }
    const panel=page.locator('#phonePanel')
    const at=async ms=>assert.equal(await page.evaluate(t=>walk.datingQA.advanceTo(t),epoch+ms),epoch+ms)
    const key=async k=>{await page.keyboard.press(k);await page.evaluate(()=>{walk.update(0,true);walk.ui.seek(500)})}
    const click=async name=>panel.getByText(name,{exact:true}).first().click({timeout:3000})
    const scores=()=>page.evaluate(()=>['player','p0003'].map((a,i)=>walk.relationshipProbe.pair(a,i?'player':'p0003').tuple))
    if(mode==='models'){
      for(const variant of cases){
        await pair(variant+'-before')
        console.log(await page.evaluate(trial,variant))
        await pair(variant+'-after')
      }
    }else{
      await pair(mode+'-before')
      console.log(await page.evaluate(phone=>{
        if(phone)walk.datingQA.seed(['p0003'])
        const s=walk.datingQA.service
        const p={open:true,willing:true,activity:'walks',publish:true,enrolled:phone,prompt:false}
        return [s.issue('p0003','profile','p0003',p),s.partner('p0001'),walk.datingQA.now(),s.canAsk('player','p0003')]
      },mode==='phone'))
      if(mode==='phone'){
        await key('p');await at(16);await panel.getByText(/^Messages/).first().click()
        await at(32);await click('Dating')
        await at(48);await click('Join · walks')
        console.log(await panel.innerText())
        assert.match(await panel.innerText(),/Nora, 28/)
        await at(64);await click('Like')
        await at(397);assert.doesNotMatch(await panel.innerText(),/Saved/)
        await at(398);assert.match(await panel.innerText(),/Saved/)
        await at(998);assert.doesNotMatch(await panel.innerText(),/Saved/)
        assert.match(await panel.innerText(),/No more profiles/)
        await at(999);assert.equal(await page.evaluate(()=>walk.datingQA.service.status('player').matches.length),0)
        await at(1000)
        assert.equal(await page.evaluate(()=>walk.datingQA.service.review('p0003')),'committed')
        assert.equal(await page.evaluate(()=>walk.datingQA.service.status('player').matches.length),1)
        await pair('matched')
        await click('Message Nora')
        await at(2000);await click('Ask about favourite activities')
        await at(3033)
        const line=()=>page.evaluate(()=>walk.messagingQA.snapshot().lines)
        assert.equal((await line())[0].legs[0].read,undefined)
        await at(3034);assert.equal((await line())[0].legs[0].read,epoch+3034)
        await at(3768);assert.equal((await line())[1].legs[0].delivered,epoch+3768)
        await page.evaluate(()=>walk.step(.001))
        for(const v of await scores())assert.deepEqual(v,[1,1,0,0,0])
        await pair('answered')
        await panel.getByText(/^Leave Match/).click()
        assert.equal(await page.evaluate(()=>walk.datingQA.service.status('player').matches.length),0)
      }else{
        await key('e')
        console.log(await panel.innerText(),await scores())
        await at(16)
        if(mode==='books'){
          const state=()=>page.evaluate(()=>{const s=walk.homes.s;return [s.phase,s.revision,s.inventory.books]})
          assert.deepEqual(await state(),['offered',1,'p0003'])
          await key('1');assert.deepEqual(await state(),['offered',1,'p0003'])
          await at(32);await key('1');assert.deepEqual(await state(),['agreed',2,'p0003'])
          assert.equal((await scores())[0][3],0)
        }else{
          const label='Ask about going out',target=panel.getByRole('button',{name:label,exact:true})
          if(mode==='held'){
            const n=await target.evaluate(b=>[...document.querySelectorAll('#phonePanel div button')].indexOf(b)+1)
            await page.keyboard.down(String(n));await page.keyboard.down(String(n));await page.keyboard.up(String(n))
          }else if(mode==='miss'){
            const pos=await target.boundingBox()
            await page.mouse.move(pos.x+10,pos.y+5);await page.mouse.down();await page.mouse.move(5,5);await page.mouse.up()
          }else if(mode==='touch'){
            const pos=await target.boundingBox(),cdp=await page.context().newCDPSession(page)
            await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pos.x+10,y:pos.y+5}]})
            await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
          }else await click(label)
          await at(249);assert.deepEqual(await page.evaluate(()=>walk.datingQA.trace()),[])
          await at(250)
          assert.deepEqual(await page.evaluate(()=>walk.datingQA.trace()),mode==='miss'?[]:[{stage:'heard',instant:epoch+250}])
          await at(582)
          assert.equal((await scores())[0][3],0)
          if(mode==='cancel')await key('Escape')
          if(mode==='door')await page.evaluate(()=>walk.datingQA.fault(true))
          await at(583)
          const gain=['held','touch','click'].includes(mode)?1:0
          console.log(await scores(),await panel.textContent())
          for(const v of await scores()){assert.equal(v[3],gain);assert.equal(v[0],1)}
          if(mode==='click'){
            await pair('welcome')
            await key('Escape');await key('e');await click(label);await at(1150)
            assert.equal((await scores())[0][3],1)
          }
        }
      }
      await pair(mode+'-after')
    }
    assert.deepEqual(errors,[])
    await page.goto('about:blank')
    starting=true
    }
 }finally{
  await browser?.close()
  rmSync(scratch,{recursive:true,force:true})
}
