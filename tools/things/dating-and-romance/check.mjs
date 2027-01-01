// Offline view build adapted from spec-phone-calls and spec-messaging-backend. Lester pose from relationships/check.
import {trial,cases} from './trials.mjs'
import {couples} from './couples.mjs'
import {realpathSync} from 'node:fs'
import {build} from 'esbuild'
import {catalogPlugin} from '../feature-modules/catalog.mjs'
import {cpSync,readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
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
  const {version}=(await import('../world-streaming/pack.mjs')).pack(scratch);(await import('../navigation/pack.mjs')).pack(scratch)
  // The game's build adds the footprint pages the same way.
  const footprints='/assets/things/building-classification'
  cpSync('public'+footprints,scratch+footprints,{recursive:true})
  ;(await import('../building-classification/pages.mjs')).packPages(scratch,version,JSON.parse(readFileSync('public/assets/campus.json')).tiles)
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  console.log('Chrome',browser.version())
  assert(['1','2'].includes(process.argv[2]))
  const model=(await build({entryPoints:['tools/things/dating-and-romance/couples.mjs'],bundle:true,format:'iife',globalName:'coupleTrials',footer:{js:'globalThis.coupleTrials=coupleTrials'},write:false})).outputFiles[0].text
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
      // A kept window is the same player coming back to the same browser.
      if(window.name!=='kept'){localStorage.clear();sessionStorage.clear()}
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
    for(const mode of (process.argv.length>4?process.argv.slice(4):['click','cancel','door','miss','held','touch','books','phone','models',...process.argv[2]==='2'?['couples','date','together']:[]])){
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
    const text=()=>panel.innerText()
    // After a long skip the town draws a frame before anybody can press a key.
    const skip=t=>page.evaluate(t=>{walk.datingQA.advanceTo(t);walk.update(0,true);walk.ui.seek(500);walk.render()},t)
    const french=()=>page.evaluate(()=>{
      const n=document.createElement('div');document.body.append(n)
      const menu=walk.settingsQA.mountOptions(n,['settings-menu.language'])
      n.querySelector('#settings-settings-menu-language-fr-ca').click();menu.remove();n.remove()
      walk.update(0,true);walk.ui.seek(500)
    })
    let time=0
    const later=async ms=>at(time+=ms)
    const say=async(name,answer,shot)=>{
      await click(name);await later(566);assert.doesNotMatch(await text(),answer)
      await later(1);assert.match(await text(),answer)
      if(shot)await snap(shot)
    }
    const record=async()=>{
      await key('p');await panel.getByText(/^Messages/).first().click();await click('Dating');await click('Dates and partner')
      return text()
    }
    const nora=()=>page.evaluate(()=>walk.datingQA.service.evenings('player').map(e=>[e.status,e.start,e.end,e.key]))
    try{
    if(mode==='couples'){
      await page.evaluate(model)
      for(const [n,variants] of Object.entries(couples)){
        await pair('trial-'+n+'-before')
        for(const variant of variants)console.log(n,await page.evaluate(([n,v])=>coupleTrials.couple(Number(n),v),[n,variant]))
        await pair('trial-'+n+'-after')
      }
    }else if(mode==='date'){
      await pair('date-before')
      await page.evaluate(()=>walk.datingQA.service.issue('p0003','profile','p0003',{open:true,willing:true,activity:'walks',publish:true,enrolled:false,prompt:false}))
      await key('e');assert.doesNotMatch(await text(),/Talk about us/)
      await say('Ask about going out',/Yes, I’d like that/)
      await key('Escape');await key('e');await snap('date-hello')
      await click('Talk about us');await snap('date-us')
      await click('Make a plan together')
      assert.match(await text(),/A walk at 5:45/i);await snap('date-plan-start')
      await later(300);await click('15 minutes later')
      assert.match(await text(),/A walk at 6:00/i);assert.match(await text(),/5:45.* to 6:15/i)
      await later(32);assert.match(await text(),/5:45.* to 6:15/i)
      await later(1);assert.match(await text(),/6:00.* to 6:30/i);assert.match(await text(),/Updating the plan/)
      await later(166);assert.match(await text(),/Updating the plan/)
      await later(1);assert.match(await text(),/Ask Nora now/);await snap('date-plan')
      await say('Ask',/See you then/,'date-yes')
      await key('Escape')
      const [booked]=await nora()
      assert.deepEqual(booked.slice(0,3),['booked',epoch+57*60000,epoch+87*60000])
      console.log(await record());await snap('date-record')
      await key('Escape')
      // The same browser, closed and opened again.
      await page.evaluate(()=>{window.name='kept';return walk.phoneQA.flush()})
      await page.reload();starting=true
      await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
      await page.evaluate(async()=>{
        await walk.materialQA.mode({legacy:true});await walk.materialQA.settled()
        window.name='';walk.residents.pin();walk.datingQA.seed()
        await walk.go(461.62,-688.55,-.32,.17);await walk.streaming?.drain()
        walk.chase.distance=2.7;walk.chase.place(-.32,.17);walk.update(0,true)
      })
      starting=false
      assert.deepEqual(await nora(),[booked]);await pair('date-reloaded')
      await skip(booked[1]-1);assert.equal((await nora())[0][0],'booked')
      await skip(booked[1]);assert.equal((await nora())[0][0],'kept');await snap('date-started')
      await key('e');await click('Talk about us');await snap('date-closing')
      await click("I'd like to do this again");assert.match(await text(),/Thanks for telling me/)
      await key('Escape')
      await skip(booked[2]);assert.equal((await nora())[0][0],'completed');await snap('date-over')
      const score=await scores();console.log(score)
      assert.deepEqual(score.map(v=>v[3]),[3,3])
      console.log(await record());await snap('date-record-after')
      await french();assert.match(await text(),/Nora/);assert.doesNotMatch(await text(),/Dates and partner|Walk with|Back/)
      console.log(await text());await snap('date-record-french')
      await pair('date-after')
    }else if(mode==='together'){
      await pair('together-before')
      // Two earlier dates that went well. Everything after this is played.
      await page.evaluate(()=>{
        walk.datingQA.service.issue('p0003','profile','p0003',{open:true,willing:true,activity:'walks',publish:true,enrolled:false,prompt:false})
        for(const n of [1,2]){
          const r=walk.residents.service.get('p0003').revision,minute=Math.floor(walk.datingQA.now()/60000),receipt='earlier/'+n
          const {status}=walk.relationshipProbe.commit(receipt,1,{p0003:r},[{kind:'date',actor:'player',subject:'p0003',minute,receipt,fact:receipt,
            eligible:true,related:false,ages:[21,28],consent:[true,true],interested:[true,true]}])
          if(status!=='committed')throw Error(status)
        }
      })
      await key('e');await say('Ask about going out',/Yes, I’d like that/)
      await key('Escape');await key('e');await click('Talk about us')
      await say('Ask to be exclusive',/Then it's us/,'together-yes')
      await click('Word every 2 days, time together every 7');assert.match(await text(),/remember that/)
      await key('Escape')
      const page1=await record();console.log(page1);await snap('together-record')
      assert.match(page1,/Nora hopes to hear from you by 5:03.*September 19, 2026/i)
      await key('Escape')
      time=2*86400000;await skip(epoch+time);await later(2000)
      await key('e');assert.match(await text(),/What's on your mind/);await snap('together-hello')
      await say("What's on your mind?",/I'd like us to talk more/,'together-need')
      await click('I hear you');await snap('together-topics')
      await click('End the relationship');assert.match(await text(),/End your relationship with Nora/);await snap('together-end')
      await click('Never mind');assert.equal(await page.evaluate(()=>walk.datingQA.service.partner('player')),'p0003')
      await click('End the relationship');await click('Yes, end it');assert.match(await text(),/Take care of yourself/);await snap('together-ended')
      assert.equal(await page.evaluate(()=>walk.datingQA.service.partner('player')??null),null)
      await key('Escape');await key('e');await click('Talk about us')
      assert.doesNotMatch(await text(),/End the relationship|living together/);await snap('together-apart')
      // The player may bring it up again. Nora has to like them enough first.
      await key('Escape');await key('e');await say('Ask about going out',/I’d rather stay friends/,'together-again')
      assert.equal(await page.evaluate(()=>walk.datingQA.service.partner('player')??null),null)
      await pair('together-after')
    }else if(mode==='models'){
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
    }catch(e){
      await snap(mode+'-failed')
      console.error(mode,'failed with',await text(),await page.evaluate(()=>[walk.homes.offer(),walk.datingQA.now(),walk.datingQA.service.evenings('player')]))
      throw e
    }
    assert.deepEqual(errors,[])
    await page.goto('about:blank')
    starting=true
    }
 }finally{
  await browser?.close()
  rmSync(scratch,{recursive:true,force:true})
}
