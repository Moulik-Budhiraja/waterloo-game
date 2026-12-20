import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,statSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {withGame} from './build.mjs'
import {vectors,invalid} from './vectors.mjs'

import {city} from './city.mjs'
import {live} from './live.mjs'
import {verifyShell} from './shell.mjs'
import {report} from './inventory.mjs'
const milestone=Number(process.argv[2])
assert([1,2,3].includes(milestone))
verifyShell()
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd(),'Keep evidence outside source')
mkdirSync(out,{recursive:true})
if(milestone===3)report(out)
const epoch=Date.parse('2026-12-19T17:00:00Z')
const store='waterloo.thing.1.localized-text-system'
const cases=[[1,'UTC'],[1,'UTC',true],[2,'UTC'],[2,'Asia/Tokyo'],[3,'UTC'],[9,'UTC']]

if(milestone>=2)cases.unshift([4,'UTC'],[5,'UTC'])
if(milestone>=3)cases.unshift([6,'UTC'],[7,'UTC'],[8,'UTC'])
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [number,zone,blocked=false] of cases.filter(([id])=>!process.env.TEXT_CASES||process.env.TEXT_CASES.split(',').includes(String(id))))for(const [width,height] of [[960,540],[320,480]]){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===320,isMobile:width===320,
        timezoneId:zone,reducedMotion:'reduce'})
      try{await check(page,url,number,width,zone,blocked)}finally{await page.close()}
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})

async function check(page,url,number,width,zone,blocked){
  const test=[number,width,zone.replace('/','-'),blocked?'denied':'normal'].join('-')
  console.log(test)
  const errors=[],fonts=new Set(),injected=[]
  page.on('request',r=>{if(r.resourceType()==='font')fonts.add(new URL(r.url()).pathname)})
  page.on('console',m=>{
    if(m.type()==='error'&&!(number===3&&m.text().includes('localized-text-system setup Error: text provider rollback'))){
      if(number===4&&/503 \(Service Unavailable\)|exchange\.glb.*503/.test(m.text()))injected.push(m.text())
      else {console.error(m.text());errors.push(m.text())}
    }
  })
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(({epoch,blocked,store})=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    window.__take=true
    window.at=epoch
    Date.now=()=>window.at
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    if(blocked){
      const set=Storage.prototype.setItem
      Storage.prototype.setItem=function(key,value){
        if(key===store)throw new DOMException('Blocked','SecurityError')
        return set.call(this,key,value)
      }
    }
    Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
  },{epoch,blocked,store})
  const ready=async()=>{
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.ui&&window.textProbe&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
    await page.evaluate(()=>document.fonts.ready)
  }
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Accessibility.enable')
  await page.goto(url,{timeout:120000})
  await ready()
  for(const wide of [false,true]){
    const prefix=resolve(out,test+(wide?'-wide':'-close'))
    const rows=[]
    let ms=0
    const at=async()=>{
      await page.evaluate(t=>{window.at=t;walk.ui.seek(t-Date.parse('2026-12-19T17:00:00Z'))},epoch+ms)
      ms+=40
    }
    const pose=async(library=false)=>page.evaluate(async ([wide,library])=>{
      const w=walk,c=w.chase.camera,p=w.p
      w.waterloo.set({sky:'Clear',minute:720})
      w.chase.distance=4.85
      await w.go(57.8,58.1,1.438,.084)
      if(library){
        const l=w.plan.layouts.find(l=>l.b.ref==='LIB')
        await w.go(...l.origin,0)
        const r=w.rooms.load(l);w.rooms.enter(r)
        p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
        await r.ready;w.update(0,true)
      }
      // Chase chooses its lens during the snap. Set the recording lens afterwards.
      c.fov=56;c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render();w.ui.resetTrace()
      return {place:document.querySelector('h1').textContent,y:w.info().y,eye:c.position.toArray(),fov:c.fov}
    },[wide,library])
    await page.evaluate(()=>textProbe.reset())
    const start=await pose()
    assert.equal(start.place,'Arts Quad')
    assert.equal(start.fov,56)
    assert(Math.abs(start.y-5.207)<.01)
    rows.push(start)
    const snapshot=async(name,image=true)=>{
      const state=await page.evaluate(async()=>{await textProbe.settled();return textProbe.snapshot()})
      const {nodes}=await cdp.send('Accessibility.getFullAXTree')
      const ax=nodes.filter(n=>!n.ignored).map(n=>({role:n.role?.value,name:n.name?.value,description:n.description?.value,
        value:n.value?.value,focused:n.properties?.find(p=>p.name==='focused')?.value.value}))
      if(image){
        const path=prefix+'-'+name+'.jpg'
        if(wide)await page.evaluate(()=>textProbe.camera(true))
        try{await page.screenshot({path,quality:94,timeout:90000})}
        finally{if(wide)await page.evaluate(()=>textProbe.camera(false))}
        assert(statSync(path).size>0)
      }
      rows.push({name,ms:ms-40,state,ax})
      assert.equal(state.providers,1)
      if(state.menu){
        assert.equal(state.revision,String(state.settings.revision))
        assert.equal(state.overflow,false)
        assert(ax.some(n=>n.role==='dialog'&&n.name===state.dialog),JSON.stringify(ax))
      }
      return {...state,ax}
    }
    const publish=async(kind,value)=>{
      await at()
      const data=await page.evaluate(([kind,value])=>textProbe.publish(kind,value),[kind,value])
      assert(data.accepted)
      return data
    }
    const configure=async patch=>{await at();return page.evaluate(p=>textProbe.configure(p),patch)}
    const preview=async(patch,index)=>{await at();return page.evaluate(([p,i])=>textProbe.preview(p,i),[patch,index])}
    async function compare(){
      if(wide)await page.evaluate(()=>textProbe.camera(true))
      try{
        const counters=await page.evaluate(async()=>{
          const read=()=>{
            walk.render()
            const {calls,triangles,textures}=walk.info()
            return [calls,triangles,textures]
          }
          let last=read(),count=0
          for(let i=0;i<40&&count<3;i++){
            await new Promise(requestAnimationFrame)
            const next=read()
            count=JSON.stringify(last)===JSON.stringify(next)?count+1:0
            last=next
          }
          if(count!==3)throw Error('Unsettled render')
          const ui=[...document.querySelectorAll('.ui-menu,#phonePanel,#hud,#place,#credit,#crosshair,#lift,#overlay')]
          const original=ui.map(n=>n.style.opacity)
          ui.forEach(n=>n.style.opacity='0')
          const hidden=read()
          ui.forEach((n,i)=>n.style.opacity=original[i])
          return [last,hidden,read()]
        })
        assert.deepEqual(counters[0],counters[1])
        assert.deepEqual(counters[1],counters[2])
        return counters
      }finally{if(wide)await page.evaluate(()=>textProbe.camera(false))}
    }
    if(number===4||number===5)await live({number,width,page,pose,rows,configure,snapshot,at,ready,injected,prefix,compare})
    if(number>=6&&number<=8)await city({number,page,pose,rows,configure,snapshot,at,ready,compare,publish})
    if(number===1){
      await publish()
      const en=await snapshot('wallet')
      assert.equal(en.heading,'Wallet')
      assert.equal(en.sameFocus,true)
      assert.equal(await configure({locale:'fr-CA'}),'changed')
      const fr=await snapshot('french')
      assert.deepEqual([fr.document,fr.heading,fr.dialog,fr.line,fr.pay,fr.name,fr.description,fr.close],
        ['fr-CA','Portefeuille','Portefeuille','Solde','Payer Montant','Payer Montant','Indisponible','Fermer'])
      assert(fr.ax.some(n=>n.role==='button'&&n.name==='Payer Montant'&&n.description==='Indisponible'))
      assert(fr.ax.some(n=>n.role==='button'&&n.name==='Fermer'&&n.focused))
      assert(!/Wallet|Balance|Pay Amount|Unavailable|Close/.test(fr.dom))
      assert.equal(await configure({locale:'fr-CA'}),'unchanged')
      const repeat=await snapshot('repeat',false)
      assert.equal(repeat.settings.revision,en.settings.revision+1)
      assert.equal(repeat.sameFocus,true)
      assert.equal(repeat.commits,0)
      const first=await preview({text:1.5})
      assert.deepEqual((await snapshot('medium')).size,[24,33])
      const second=await preview({text:2})
      assert.deepEqual((await snapshot('large')).size,[32,44])
      assert.equal(await page.locator('.ui-menu strong').evaluate(n=>n.offsetHeight),50)
      await page.evaluate(()=>walk.things.flush())
      const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key))?.data??null,store)
      assert.deepEqual(await saved(),blocked?null:{locale:'fr-CA',text:1,subtitle:1})
      assert.equal(await preview('cancel',second),'changed')
      assert.equal(await preview('confirm',first),'unchanged')
      assert.deepEqual((await snapshot('cancel',false)).size,[16,22])
      assert.equal(await preview('confirm',await preview({text:2})),'changed')
      const confirmed=await snapshot('confirmed',false)
      assert(confirmed.sameFocus&&confirmed.commits===0)
      assert.deepEqual(await saved(),blocked?null:{locale:'fr-CA',text:2,subtitle:1})
      rows.push(await page.evaluate(()=>textProbe.trace()))
      await page.reload({timeout:120000});await ready();await pose()
      const reload=await snapshot('reload')
      assert.equal(reload.menu,false)
      assert.equal(reload.settings.locale,blocked?'en-CA':'fr-CA')
      assert.equal(reload.settings.text,blocked?1:2)
    }
    if(number===2){
      assert.equal(await page.evaluate(()=>Intl.DateTimeFormat().resolvedOptions().timeZone),zone)
      for(const [i,locale] of ['en-CA','fr-CA'].entries()){
        if(i)assert.equal(await configure({locale}),'changed')
        for(const [index,[name,value,...expected]] of vectors.entries()){
          const {result,category}=await publish(name,value)
          const sample=await snapshot(locale+'-'+name+'-'+index,true)
          assert.equal(sample.pay,expected[i])
          assert.equal(sample.name,expected[i])
          assert.equal(result.locale,locale)
          assert.equal(result.fallback,undefined)
          assert.equal(category,expected[2+i])
          assert(sample.ax.some(n=>n.role==='button'&&n.name===expected[i]),JSON.stringify(sample.ax))
        }
        for(const input of invalid){
          const {result}=await publish(...input)
          assert.equal(result.fallback,'arguments')
          assert.equal(result.text,i?'Texte indisponible':'Text unavailable')
          assert.equal((await snapshot('invalid',false)).commits,0)
        }
      }
    }
    if(number===3){
      await page.evaluate(()=>{textProbe.configure({locale:'fr-CA'});textProbe.fault('omit')})
      await publish('unread',0)
      const fallback=await snapshot('fallback')
      assert.equal(fallback.lang,'en-CA')
      assert.equal(fallback.pay,'0 new messages')
      assert(fallback.ax.some(n=>n.name==='0 new messages'))
      await at()
      await page.evaluate(()=>{textProbe.fault('clear');textProbe.publish('unknown');textProbe.publish('unknown')})
      const emergency=await snapshot('unknown')
      assert.equal(emergency.pay,'Texte indisponible')
      assert.equal(emergency.diagnostics.normal.unknown,1)
      const literal='<b>{count}</b> & Éloïse'
      await publish('literal',literal)
      const verbatim=await snapshot('literal')
      assert.equal(verbatim.pay,literal)
      assert.equal(await page.locator('.ui-menu b').count(),0)
      assert.equal(await page.locator('.ui-list bdi').count(),1)
      await publish('mixed')
      const mixed=await snapshot('mixed')
      assert.equal(mixed.pay,'Payer menu/1/close')
      assert(mixed.ax.some(n=>n.role==='button'&&n.name==='Payer menu/1/close'))
      assert.equal(await page.locator('[data-ui-name] bdi[lang="en-CA"]').count(),1)
      assert.equal(await configure({locale:'fr-FR'}),'rejected')
      rows.push(await page.evaluate(()=>textProbe.validateImport()))
      await publish('fields')
      await page.evaluate(()=>{
        const input=document.querySelector('.ui-list input')
        input.focus();input.setSelectionRange(0,4)
        window.retained=input
        window.retainedIcons=[...document.querySelectorAll('.ui-menu img[data-map-icon]')]
      })
      await configure({locale:'en-CA'})
      const fields=await snapshot('fields')
      assert.equal(await page.evaluate(()=>retained===document.activeElement&&retained.value==='J’ai 2 $'&&
        retained.selectionStart===0&&retained.selectionEnd===4&&retained.placeholder==='Amount'&&
        retainedIcons.length===3&&retainedIcons.every(n=>n.isConnected&&n.naturalWidth>0)&&
        retainedIcons[0].src!==retainedIcons[2].src&&!document.querySelector('.ui-menu').textContent.includes('data:image')&&
        document.querySelector('.ui-list img').alt==='Wallet'&&document.querySelector('progress').getAttribute('aria-label')==='Wallet'&&
        document.querySelector('.ui-list [type=range]').getAttribute('aria-valuetext')==='50%'),true)
      assert.equal(fields.commits,0)
      const pending=page.locator('[data-control=pending]')
      await pending.click()
      assert(await pending.isDisabled())
      await configure({locale:'fr-CA'})
      assert(await pending.isDisabled())
      await page.evaluate(()=>textProbe.reject())
      assert.equal(await page.locator('.ui-menu output').textContent(),'Échec de l’action')
      assert(await pending.isEnabled())
      await pending.click()
      rows.push(await page.evaluate(()=>textProbe.trace()))
      const restart=await page.evaluate(async()=>{
        const old=textProbe
        walk.things.stop();walk.things.stop()
        const cleaned=!window.textProbe&&!document.querySelector('.ui-menu')&&!document.documentElement.style.getPropertyValue('--ui-text')
        await walk.things.restart()
        textProbe.publish()
        const before=textProbe.snapshot()
        old.reject()
        await Promise.resolve()
        const after=textProbe.snapshot()
        textProbe.configure({locale:'en-CA'})
        return {cleaned,stale:before.dom!==after.dom,providers:after.providers,
          notifications:textProbe.trace().events.filter(e=>e.event==='change').length}
      })
      assert.deepEqual(restart,{cleaned:true,stale:false,providers:1,notifications:1})
      const rollback=await page.evaluate(async()=>{
        textProbe.fault('setup')
        walk.things.stop()
        try{await walk.things.restart()}catch(error){
          return /localized-text-system setup.*text provider rollback/.test(String(error))&&!window.textProbe&&
            !walk.ui&&!document.documentElement.style.getPropertyValue('--ui-text')&&!document.querySelector('.ui-menu')
        }
        return false
      })
      assert(rollback)
      rows.push({restart,rollback})
      await page.evaluate(()=>walk.things.restart())
      await publish()
      const recovered=await snapshot('recovered')
      assert(recovered.sameFocus&&recovered.heading==='Wallet')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.ui-menu').count(),0)
    }
    if(number===9){
      await publish()
      for(const locale of ['en-CA','fr-CA','en-CA']){
        if(rows.length>1)await configure({locale})
        const sample=await snapshot(locale+'-'+ms)
        assert.equal(sample.settings.locale,locale)
        const counters=await compare()
        rows.push({locale,counters})
      }
      const stable=await page.evaluate(()=>textProbe.stable())
      assert.deepEqual(stable,{mutations:0,canvas:0,formatters:0})
      await page.keyboard.press('Escape')
      const sizes=await page.evaluate(()=>textProbe.sizes())
      assert.deepEqual(sizes,width===320?[[21,28.5],[28,38]]:[[24,33],[32,44]])
      rows.push({stable,sizes})
    }
    assert([...fonts].every(f=>/^\/assets\/(inter-[67]00|barlow-condensed-700)\.woff2$/.test(f)))
    rows.push(await page.evaluate(()=>textProbe.trace()))
    writeFileSync(prefix+'.json',JSON.stringify({test,wide,rows,fonts:[...fonts],errors},null,2))
    assert.deepEqual(errors,[])
  }
}
