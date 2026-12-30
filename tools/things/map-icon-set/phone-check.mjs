import assert from 'node:assert/strict'
import {luminance,performancePair} from './compare.mjs'

const labels=['Find work','Wallet','Local listings','Map','Weather','Activity']
const keys=['work','wallet','listings','map','weather','activity']
const colours=['c87510','177866','785bc2','2875c0','2679aa','c44249']
const apps='#phonePanel div button:not(.contextual)'
const bindings=['bind icon','bind phone']
const released=[...bindings,'remove phone','remove icon']

async function tiles(page,{contrast=false,working=false,legacy=false}={}){
  const expected=[...labels]
  if(working)expected[0]='Current job'
  const rows=await page.locator(apps).evaluateAll(buttons=>buttons.map(b=>{
    const tile=b.querySelector('span'),svg=tile.querySelector('svg')
    const r=b.getBoundingClientRect(),t=tile.getBoundingClientRect(),s=svg.getBoundingClientRect()
    const view=b.closest('.ui-pages').getBoundingClientRect()
    const box=({x,y,width,height})=>[x,y,width,height]
    return {label:b.textContent,id:b.dataset.control,button:box(r),tile:box(t),svg:box(s),
      visible:r.top>=view.top-1&&r.bottom<=view.bottom+1&&r.left>=view.left&&r.right<=view.right,
      colour:getComputedStyle(tile).backgroundColor.match(/\d+/g).map(Number),
      key:svg.dataset.mapDrawing,hidden:svg.getAttribute('aria-hidden'),count:b.querySelectorAll('svg').length,
      inert:getComputedStyle(svg).pointerEvents==='none'&&svg.getAttribute('focusable')==='false'&&!svg.textContent,
      matched:svg.children.length===1&&svg.firstElementChild.getAttribute('fill')==='#ffffff'&&
        svg.firstElementChild.getAttribute('d')===iconProbe.icons.lookup(svg.dataset.mapDrawing)?.path}
  }))
  assert.deepEqual(rows.map(r=>r.label),expected)
  assert.deepEqual(rows.map(r=>r.id),expected)
  const size=page.viewportSize().height<=495?40:54
  for(const [i,r] of rows.entries()){
    assert.equal(r.count,1)
    assert.equal(r.hidden,'true')
    assert.equal(r.key,legacy?undefined:keys[i])
    if(!legacy)assert(r.matched&&r.inert,r.label)
    const [x,y,w,h]=r.tile
    assert.deepEqual([w,h],[size,size])
    assert.deepEqual(r.svg,[x+(size-32)/2,y+(size-32)/2,32,32])
    assert.deepEqual(r.colour,contrast?[0,0,0]:colours[i].match(/../g).map(hex=>parseInt(hex,16)))
    r.ratio=1.05/(luminance(r.colour)+.05)
    assert(r.ratio>=3)
  }
  return rows
}

export async function phoneChecks({page,at,file,shot,setup,ready,touch}){
  const report={}
  const press=k=>page.keyboard.press(k)
  const open=()=>touch?page.tap('#phone'):press('p')
  const read=()=>page.evaluate(()=>walk.ui.read())
  const trace=()=>page.evaluate(()=>walk.ui.trace())
  const phone=page.locator('#phonePanel')
  const map=phone.locator('[data-control="Map"]')
  const world=()=>page.evaluate(()=>{
    const {x,y,z,yaw,pitch}=walk.info(),{keys,stickX,stickY}=walk.controls
    return [x,y,z,yaw,pitch,[...keys],stickX,stickY,walk.city.state.data.cash,capture.observe(0).updates]
  })
  const record=async(label,before)=>{
    const events=await trace()
    assert(!events.some(e=>e.type==='world'))
    assert.deepEqual(await world(),before)
    assert.equal((await read()).owner,'play')
    report[label]=events
    return events
  }
  const visible=async()=>{await map.evaluate(n=>n.scrollIntoView({block:'nearest'}));await page.evaluate(()=>new Promise(requestAnimationFrame))}
  const pose=async(reduce=false,weather)=>{
    await page.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'})
    await page.mouse.move(1,1)
    await setup(weather)
    await at(0)
    return world()
  }
  const initial=await pose()
  await open()
  await at(240)
  const {owner,focus}=await read()
  assert.deepEqual([owner,focus],['phone','phonePanel'])
  assert.equal(await phone.locator('time').textContent(),'12:00')
  report.noon=await tiles(page)
  assert(report.noon.slice(0,3).every(r=>r.visible))
  const contexts=phone.locator('.contextual')
  report.context=await contexts.allTextContents()
  assert(report.context.includes('Timetable')&&report.context.some(n=>n.startsWith('Messages')))
  assert.equal(await contexts.locator('svg,span').count(),0)
  const client=await page.context().newCDPSession(page)
  const {nodes}=await client.send('Accessibility.getFullAXTree')
  await client.detach()
  report.names=nodes.filter(n=>!n.ignored&&n.role.value==='button'&&labels.includes(n.name.value)).map(n=>n.name.value)
  assert.deepEqual(report.names,labels)
  await shot('phone')
  await page.screenshot({clip:await phone.boundingBox(),path:file('phone-close.jpg'),quality:98})
  await page.locator(apps).last().scrollIntoViewIfNeeded()
  report.scrolled=await tiles(page)
  assert(report.scrolled.slice(3).every(r=>r.visible))
  if(touch)await shot('phone-row-two')
  const balance=await phone.locator('strong').textContent()
  await at(320);await press('2')
  assert.equal(await phone.locator('strong').textContent(),'Wallet  ·  '+balance)
  assert.equal(await phone.locator('svg').count(),0)
  assert(!await phone.evaluate(n=>n.getAnimations().some(a=>a.currentTime<240)))
  await shot('wallet')
  await at(360);await press('Escape')
  const events=await record('walletTrace',initial)
  assert.deepEqual(events.filter(e=>e.type==='open').map(e=>e.snapshot.owner),['phone'])
  assert.equal(events.filter(e=>e.type==='change'&&e.snapshot.page.startsWith('Wallet')).length,1)
  assert.equal(events.filter(e=>e.type==='close').length,1)
  await pose()
  await open();await at(240)
  report.performance=await performancePair(page,ms=>at(240+ms))
  await press('Escape')

  for(const contrast of [false,true]){
    const before=await pose(true,{sky:'Rain',minute:1140})
    assert.equal(await page.evaluate(()=>walk.waterloo.value.sky),'Rain')
    await at(40);await open()
    assert.deepEqual(await phone.evaluate(n=>[n.classList.contains('evening'),n.querySelector('time').textContent,n.getAnimations().length]),[true,'19:00',0])
    await at(80);await visible()
    if(contrast){
      await map.focus()
      await press('Shift+Tab');await press('Tab')
      assert(await map.evaluate(n=>{
        const p=n.closest('.ui-pages'),top=p.scrollTop,revision=walk.ui.read().revision
        return iconProbe.style('contrast')&&!iconProbe.style('contrast')&&iconProbe.repeat()===0&&
          document.activeElement===n&&p.scrollTop===top&&revision===walk.ui.read().revision
      }))
    }
    const rows=await tiles(page,{contrast})
    assert(rows[3].visible)
    report[contrast?'contrast':'evening']=rows
    await shot(contrast?'phone-contrast':'phone-night')
    if(contrast){
      await at(200);await page.keyboard.down('Space')
      assert.equal((await read()).owner,'phone')
      await at(240);await page.keyboard.up('Space')
    }else{
      const [x,y]=rows[3].svg.map(v=>v+16)
      const cdp=await page.context().newCDPSession(page)
      const finger=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[{x,y}]:[]})
      await at(120)
      if(touch)await finger('touchStart')
      else{await page.mouse.move(x,y);await page.mouse.down()}
      assert.equal((await read()).owner,'phone')
      await at(160)
      if(touch)await finger('touchCancel')
      else{await map.dispatchEvent('pointercancel',{pointerId:1,pointerType:'mouse'});await page.mouse.up()}
      assert.equal((await read()).owner,'phone')
      assert((await trace()).some(e=>e.type==='cancel'))
      await at(200)
      if(touch)await finger('touchStart')
      else await page.mouse.down()
      assert.equal((await read()).owner,'phone')
      await at(240)
      if(touch)await finger('touchEnd')
      else await page.mouse.up()
      await cdp.detach()
    }
    assert.equal((await read()).owner,'map')
    assert(await phone.isHidden())
    assert.equal(await phone.locator('[data-map-drawing]').count(),0)
    assert.equal(await page.locator('nav [data-place]').count(),10)
    assert.equal(await page.locator('#chart [data-place]').count(),10)
    assert.equal(await page.locator('#chart [data-map-layer] g').count(),touch?2:7)
    assert(await page.evaluate(()=>pin.hidden&&pinTravel.hidden))
    await shot(contrast?'map-key':'map-pointer')
    await at(280);await press('Escape')
    const events=await record(contrast?'keyboardTrace':'pointerTrace',before)
    assert.equal(events.filter(e=>e.type==='open'&&e.snapshot.owner==='map').length,1)
    assert.equal(events.filter(e=>e.type==='commit'&&e.snapshot.owner==='phone').length,1)
  }
  await at(320);await page.evaluate(()=>iconProbe.phoneHome(true))
  await tiles(page,{contrast:true,working:true})
  await shot('current-job')
  await press('Escape')
  await page.evaluate(()=>walk.city.show('University Shops Plaza','Meet here.',[['Map',()=>walk.city.close()]]))
  assert.equal(await phone.locator('header,svg,span,.ui-pages').count(),0)
  assert.equal(await phone.locator('div button').textContent(),'Map')
  await press('1')
  assert.equal((await read()).owner,'play')

  // Extra: cross both theme boundaries on the same focused, scrolled page.
  await pose(true)
  await page.evaluate(()=>iconProbe.phoneHome(false))
  await visible();await map.focus()
  report.boundaries=await map.evaluate(button=>{
    const p=button.closest('.ui-pages'),top=p.scrollTop,svg=button.querySelector('svg')
    return [419,420,1139,1140].map(minute=>{
      walk.waterloo.set({sky:'Clear',minute})
      walk.city.refreshClock()
      return [phonePanel.querySelector('time').textContent,phonePanel.classList.contains('evening'),
        document.activeElement===button&&p.scrollTop===top&&button.querySelector('svg')===svg]
    })
  })
  assert.deepEqual(report.boundaries,[['06:59',true,true],['07:00',false,true],['18:59',false,true],['19:00',true,true]])
  // A blur cancels a held pointer even when it ends over the right tile.
  // An assistive click without pointer history must still be accepted.
  const centre=await map.locator('svg').boundingBox()
  await page.mouse.move(centre.x+16,centre.y+16)
  await page.mouse.down()
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await page.mouse.up()
  assert.equal((await read()).owner,'phone')
  await phone.locator('[data-control=Weather]').evaluate(n=>n.click())
  assert.equal((await read()).page,'weather')
  await press('Escape')
  report.interrupt=await trace()
  assert.equal(report.interrupt.filter(e=>e.type==='open'&&e.snapshot.owner==='map').length,1)
  assert(!report.interrupt.some(e=>e.type==='world'))

  const restart=async(occupied=false,fail=false)=>{
    const events=await page.evaluate(async([occupied,fail])=>{
      iconProbe.occupy(occupied)
      iconProbe.fail(fail?'after-bind':null)
      const old=iconProbe.icons,life=iconLifecycle
      walk.things.stop();walk.things.stop()
      if(old.available||old.setStyle('contrast')||window.iconProbe||walk.city.handsetRenderer||
        document.querySelector('#icon-proof,[data-map-drawing],img[data-map-icon],[data-map-layer],[id^=map-icons-]'))throw Error('Incomplete teardown')
      await walk.things.restart()
      if(document.querySelectorAll('[data-map-layer]').length!==(iconProbe.icons.available?2:0))throw Error('Map registration count')
      return {previous:life.events,current:iconLifecycle.events,available:iconProbe.icons.available,
        diagnostic:iconProbe.icons.diagnostic,apps:iconProbe.icons.list('phone').length}
    },[occupied,fail])
    assert.deepEqual(events.current,occupied?[]:fail?released:bindings)
    assert.equal(events.available,!occupied&&!fail)
    assert.equal(events.apps,events.available?6:0)
    if(!events.available)assert.match(events.diagnostic,occupied?/map-icon-set: .*Invalid UI provider/:/map-icon-set: .*probe after bind/)
    else assert.equal(events.diagnostic,undefined)
    return events
  }
  const geometry=rows=>rows.map(({label,button,tile,svg,visible})=>({label,button,tile,svg,visible}))
  await pose()
  console.log('Phone provider occupied')
  report.occupied=await restart(true)
  await pose()
  await page.evaluate(()=>iconProbe.incumbent())
  assert.equal(await page.locator('#icon-proof [data-control=test]').textContent(),'Incumbent provider')
  await page.evaluate(()=>iconProbe.reset())
  await open();await at(240)
  report.legacy=await tiles(page,{legacy:true})
  assert.deepEqual(geometry(report.legacy),geometry(report.noon))
  await shot('phone-legacy')
  await press('2')
  assert.equal(await phone.locator('strong').textContent(),'Wallet  ·  '+balance)
  await press('Escape')
  await at(40)
  console.log('Phone pickup interruption')
  report.recovered=await restart()
  await pose()
  await at(80);await press('p')
  await at(120)
  assert(await page.evaluate(()=>{
    const animation=phonePanel.getAnimations()[0]
    window.oldTile=phonePanel.querySelector('[data-control=Map]')
    return iconProbe.style('contrast')&&iconProbe.style('standard')&&animation===phonePanel.getAnimations()[0]&&
      animation.currentTime===120&&oldTile===phonePanel.querySelector('[data-control=Map]')
  }))
  await at(160);await press('Escape')
  await at(320)
  await page.evaluate(()=>{oldTile.click();delete window.oldTile})
  assert.equal((await read()).owner,'play')
  assert.equal(await phone.locator('[data-map-drawing]').count(),0)
  report.dismissed=await trace()
  assert.deepEqual(report.dismissed.filter(e=>['open','close'].includes(e.type)).map(e=>e.type),['open','close'])
  report.restarted=await restart()
  assert.deepEqual(report.restarted.previous,released)
  await pose();await press('p');await at(240)
  assert.equal((await trace()).filter(e=>e.type==='open').length,1)
  await tiles(page)
  // Stop only the drawing service on a mounted page. Both the framework
  // and the original callbacks must keep working without its bindings.
  assert(await map.evaluate(n=>{
    iconProbe.style('contrast')
    iconLifecycle.stop();iconLifecycle.stop()
    fixture.ui.bind('icon',()=>{})()
    return n===phonePanel.querySelector('[data-control=Map]')&&!walk.city.handsetRenderer
  }))
  assert.deepEqual(geometry(await tiles(page,{legacy:true})),geometry(report.noon))
  await press('2');assert.equal(await phone.locator('strong').textContent(),'Wallet  ·  '+balance)
  await press('Escape')
  await pose()
  console.log('Phone rollback')
  report.failure=await restart(false,true)
  assert.deepEqual(report.failure.previous,released)
  await page.evaluate(()=>fixture.ui.bind('icon',()=>{})())
  await pose();await open();await at(240)
  await tiles(page,{legacy:true})
  await press('Escape')
  report.retry=await restart()
  assert.deepEqual(report.retry.previous,released)
  await pose();await open();await at(240)
  await tiles(page)
  await page.evaluate(()=>{
    walk.things.flush()
    iconProbe.style('contrast')
    phonePanel.querySelector('[data-control=Wallet]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:23}))
  })
  console.log('Phone reload')
  await page.reload()
  await ready()
  assert.equal((await read()).owner,'play')
  assert(await page.evaluate(()=>phonePanel.hidden&&iconProbe.icons.available&&iconProbe.read().mode==='standard'&&
    !document.querySelector('img[data-map-icon],[data-map-drawing],.ui-held')&&
    !Object.keys(localStorage).some(k=>k.includes('map-icon-set'))&&
    walk.waterloo.value.sky==='Clear'&&walk.waterloo.value.minute===720))
  await pose();await press('p');await at(240)
  assert.equal((await trace()).filter(e=>e.type==='open').length,1)
  await tiles(page)
  await press('Escape')
  return report
}
