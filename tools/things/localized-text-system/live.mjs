import assert from 'node:assert/strict'

// All input goes through the running game. Only the loader fault and offer
// revocation are synthetic. Never leave the recording camera in charge of aim.
export async function live({number,page,pose,rows,configure,snapshot,at,ready,injected,prefix,compare}){
  const key=async(name,edge='press')=>{await at();await page.keyboard[edge](name)}
  const lang=locale=>configure({locale})
  const trace=()=>page.evaluate(()=>textProbe.trace())
  const count=async(type,pageName)=>(await trace()).ui.filter(e=>e.type===type&&(!pageName||e.snapshot?.page===pageName)).length
  const read=()=>page.evaluate(()=>walk.ui.read())
  const focused=async selector=>assert(await page.locator(selector).evaluate(n=>n===document.activeElement))
  const paired=async surface=>{
    for(const locale of ['en-CA','fr-CA','en-CA']){
      await lang(locale)
      await page.evaluate(()=>textProbe.settled())
      const counters=await compare()
      rows.push({surface,locale,counters})
    }
    const stable=await page.evaluate(()=>textProbe.stable())
    assert.deepEqual(stable,{mutations:0,canvas:0,formatters:0})
    rows.push({surface,stable})
  }
  if(number===4){
    const start=await page.evaluate(()=>[walk.p.x,walk.p.y,walk.p.z])
    const control=page.locator('#conditions')
    const centre=async()=>{
      const b=await control.boundingBox()
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    }
    await key('m','down')
    assert.equal((await read()).page,'map')
    await focused('#resume')
    await key('m','up')
    const map=await snapshot('map')
    assert.equal(await count('open','map'),1)
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('nav [data-place]')].map(b=>
      [b.dataset.place,b.ariaLabel,document.querySelector('#chart [data-place="'+b.dataset.place+'"]').ariaLabel])),
      await page.evaluate(()=>[...document.querySelectorAll('nav [data-place]')].map((b,i)=>[String(i),b.lastChild.nodeValue,b.lastChild.nodeValue])))
    assert.equal(await page.locator('[data-place]').count(),20)
    assert(map.ax.some(n=>n.name==='Resume'&&n.focused))
    await at();await centre();await page.mouse.down()
    await at();assert.equal((await read()).page,'map')
    await at();await page.mouse.up()
    assert.equal((await read()).page,'weather')
    assert.equal(await count('change','weather'),1)
    assert.equal(await page.locator('#skies button').count(),6)
    const selected=page.locator('#skies [aria-pressed=true]')
    assert.equal(await selected.textContent(),'Clear')
    await snapshot('weather')
    await at()
    await page.locator('#timeOfDay').evaluate(n=>{n.focus();window.rangeNode=n})
    await lang('fr-CA')
    assert.equal(await page.locator('output[for=timeOfDay]').textContent(),'12 h 00')
    await key('ArrowRight')
    const french=await snapshot('french')
    assert.deepEqual(await page.evaluate(()=>[walk.waterloo.value.minute,rangeNode===document.activeElement,rangeNode.ariaValueText,
      document.querySelector('#wallTime output').value]),[721,true,'12 h 01','12 h 01'])
    assert.equal(await selected.textContent(),'Dégagé')
    assert(french.ax.some(n=>n.role==='slider'&&n.name==='Heure à Waterloo'&&n.focused))
    assert(french.ax.some(n=>n.role==='button'&&n.name==='Dégagé'))
    await lang('en-CA')
    assert.equal(await page.locator('#timeOfDay').getAttribute('aria-valuetext'),'12:01 PM')
    await focused('#timeOfDay')
    await snapshot('english')
    await key('Escape')
    assert.equal((await read()).owner,'play')
    assert.deepEqual(await page.evaluate(()=>[walk.p.x,walk.p.y,walk.p.z]),start)
    assert.equal(await count('world'),0)
    rows.push(await trace())
    for(const cancel of [false,true]){
      await page.evaluate(()=>textProbe.reset())
      await pose()
      await key('m')
      await centre();await at();await page.mouse.down()
      await at()
      if(cancel)await control.dispatchEvent('pointercancel',{pointerId:1,pointerType:'mouse',bubbles:true})
      else await page.mouse.move(2,2)
      await at();await page.mouse.up()
      assert.equal((await read()).page,'map')
      assert.equal(await count('change','weather'),0)
      rows.push(await trace())
      await key('Escape')
    }
    // A selected target must survive a language change without a second mark.
    await key('m')
    await page.locator('nav [data-place="3"]').focus()
    await lang('fr-CA')
    assert.deepEqual(await page.locator('[data-place="3"].highlight').evaluateAll(nodes=>nodes.map(n=>n.ariaLabel)),['Centre Davis','Centre Davis'])
    await focused('nav [data-place="3"]')
    await snapshot('selection')
    await page.locator('#full').focus()
    await key('Home');await key('Enter')
    await page.waitForSelector('#pinTravel:visible')
    const pin=await page.evaluate(()=>[document.querySelector('#pin').style.cssText,document.querySelector('#depart').hidden])
    await lang('en-CA')
    assert.deepEqual(await page.evaluate(()=>[document.querySelector('#pin').style.cssText,document.querySelector('#depart').hidden]),pin)
    await page.locator('#clearPin').click()
    await control.click()
    await paired('weather')
    await key('Escape')
    await lang('fr-CA')
    rows.push(await trace())
    // Inspect the actual activation synchronously. Loading the audio files has
    // its own wall-clock timeout, independent of the frozen input timeline.
    await page.evaluate(()=>{
      const audio=document.querySelector('#audio')
      window.soundCheck=new Promise(resolve=>audio.addEventListener('click',()=>{
        const engine=walk.sound.engine
        const before=audio.ariaLabel
        textProbe.configure({locale:'en-CA'})
        resolve([before,audio.title,walk.sound.enabled,!!engine&&walk.sound.engine===engine])
      },{once:true}))
    })
    await page.locator('#audio').click()
    const audio=await page.evaluate(()=>soundCheck)
    assert.deepEqual(audio,['Couper le son','Mute sound',true,true])
    if(await page.evaluate(()=>walk.sound.enabled))await page.locator('#audio').click()
    await lang('fr-CA')
    assert.equal(await page.locator('#audio').getAttribute('aria-pressed'),'false')
    rows.push({audio})
    let release,requests=0
    const gate=new Promise(yes=>{release=yes})
    const block=async r=>{await gate;await r.continue()}
    const unavailable=r=>++requests===1?r.fulfill({status:503,body:''}):r.continue()
    await page.route('**/main.js*',block)
    await page.route('**/assets/exchange.glb',unavailable)
    const before=injected.length
    try{
      await page.reload({waitUntil:'commit'})
      try{
        await page.waitForFunction(()=>document.documentElement.lang==='fr-CA'&&document.querySelector('#status')?.textContent==='Chargement du campus')
        await page.screenshot({path:prefix+'-loading.jpg'})
      }finally{release()}
      const retry=page.locator('#retry')
      await retry.waitFor({state:'visible',timeout:90000})
      assert.equal(await retry.textContent(),'Réessayer')
      assert.match(await page.locator('#status').textContent(),/^Impossible de charger le campus/)
      await page.screenshot({path:prefix+'-retry.jpg'})
      await retry.click()
      await ready()
      assert.equal(requests,2)
      const hud=await snapshot('recovered')
      assert.equal(hud.document,'fr-CA')
      assert.equal(await page.locator('.ready #hud').count(),1)
      assert.equal(await page.locator('#audio').getAttribute('title'),'Activer le son')
      assert.equal(await page.locator('#map').getAttribute('aria-label'),'Ouvrir la carte du campus')
      assert(hud.ax.some(n=>n.name==='Activer le son'))
      assert(hud.ax.some(n=>n.role==='heading'&&n.description==='Cour des arts · Nord et codes des bâtiments'))
      assert.equal(injected.length-before,2,JSON.stringify(injected))
      rows.push({requests,injected:injected.slice(before)})
    }finally{
      release()
      await page.unroute('**/main.js*',block)
      await page.unroute('**/assets/exchange.glb',unavailable)
    }
  }else{
    const lift=async()=>{
      const state=await pose(true)
      assert(Math.abs(state.y-6.788)<.01)
      return state
    }
    rows.push(await lift())
    await at()
    const en=await snapshot('offer')
    assert.equal(en.screen.level,2)
    assert(en.ax.some(n=>n.role==='button'&&n.name==='Elevator'))
    await lang('fr-CA')
    const fr=await snapshot('ascenseur')
    assert(fr.ax.some(n=>n.role==='button'&&n.name==='Ascenseur'))
    const primary=await page.locator('#primary').boundingBox()
    if(primary){
      const prompt=await page.locator('#act').boundingBox()
      assert(prompt.y+prompt.height<=primary.y||prompt.x+prompt.width<=primary.x)
      assert.equal(await page.locator('#primary').getAttribute('aria-label'),'Action principale : Frapper')
    }
    assert.equal(fr.screen.winner,en.screen.winner)
    assert.deepEqual(fr.screen.position,en.screen.position)
    await key('e','down')
    assert.equal((await read()).owner,'lift')
    await page.evaluate(()=>window.stopNode=document.activeElement)
    await key('e','down')
    await key('e','up')
    const picker=async name=>{
      const result=await snapshot(name)
      assert.deepEqual(await page.locator('#stops button').evaluateAll(buttons=>buttons.map(n=>n.dataset.stop)),['1','2','3','6','7','8','9','10'])
      assert(await page.evaluate(()=>stopNode===document.activeElement&&stopNode.dataset.stop==='2'&&stopNode.ariaCurrent==='true'))
      assert.equal(result.ax.filter(n=>n.role==='button'&&/^(Étage|Floor) /.test(n.name)).length,8)
      assert.equal(result.screen.level,2)
      assert.equal(await count('open','stops'),1)
      return result
    }
    const open=await picker('picker')
    assert(open.ax.some(n=>n.role==='dialog'&&n.name==='Ascenseur'))
    await configure({text:2})
    await picker('large')
    assert.equal(await page.locator('#stops .current').evaluate(b=>parseFloat(getComputedStyle(b).fontSize)),34)
    await lang('en-CA')
    await picker('english')
    await key('Escape')
    const back=await snapshot('dismissed')
    assert.equal(await count('world'),0)
    if(primary){
      const button=page.locator('#primary')
      assert.equal(await button.textContent(),'Punch')
      assert.equal(await button.getAttribute('aria-label'),'Primary Punch')
      assert(await button.evaluate(n=>n.scrollWidth===n.clientWidth&&n.offsetHeight<75))
    }
    assert.equal(back.screen.level,2)
    assert.deepEqual(back.screen.position,en.screen.position)
    assert.equal(back.ax.filter(n=>n.role==='button'&&n.name==='Elevator').length,1)
    rows.push(await trace())
    await page.evaluate(()=>textProbe.reset())
    await lift()
    await page.evaluate(()=>textProbe.revoke())
    await key('e')
    assert.equal(await count('open','stops'),0)
    assert.equal((await read()).owner,'play')
    rows.push(await trace())
    await lang('fr-CA')
    await pose()
    assert(await page.locator('#act').isHidden())
    await lift()
    const again=await snapshot('return')
    assert.equal(again.ax.filter(n=>n.role==='button'&&n.name==='Ascenseur').length,1)
    await key('e')
    await paired('picker')
    await key('Escape')
  }
}
