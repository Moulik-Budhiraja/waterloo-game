import assert from 'node:assert/strict'
export async function checkPanels({test,width,touch,page,at,view,read,state,capture,press,pose,call,rows}){
  const click=selector=>touch?page.tap(selector):page.click(selector)
  const count=selector=>page.locator(selector).count()
  const peek=()=>page.evaluate(()=>[phonePanel.getBoundingClientRect().top,phonePanel.querySelector('time')?.textContent,phonePanel.className])
  const open=async()=>{if(touch)await click('#phone');else await press('p')}
  if(test===7)await page.evaluate(()=>walk.waterloo.set({sky:'Clear',minute:720}))
  await pose(test===8)
  const before=await state()
  if(test===7){
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.evaluate(()=>walk.waterloo.set({sky:'Clear',minute:720}))
    await open()
    assert.equal((await read()).focus,'phonePanel')
    for(const [ms,y] of [[0,545.49],[120,194.36],[240,32.81],[280,32.81]]){
      await at(ms)
      const [top,clock]=await peek()
      if(!touch)assert(Math.abs(top-y)<1,top+' expected '+y)
      assert.equal(clock,'12:00')
      assert.equal(await count('.actions button:visible'),0)
      await capture('phone-'+ms+'-'+view,ms===280)
    }
    const tiles=await page.locator('#phonePanel div button:not(.contextual)').allTextContents()
    assert.deepEqual(tiles,['Find work','Wallet','Local listings','Map','Weather','Activity'])
    assert(await page.evaluate(()=>{
      const region=phonePanel.querySelector('.ui-pages').getBoundingClientRect()
      return [...phonePanel.querySelectorAll('div button:not(.contextual)')].every(n=>{
        const rect=n.getBoundingClientRect()
        return rect.top>=region.top&&rect.bottom<=region.bottom+1
      })
    }),'All six tiles and names must fit at rest')
    const contexts=await page.locator('#phonePanel .contextual').allTextContents()
    assert(contexts.includes('Timetable')&&contexts.some(n=>n.startsWith('Messages')),JSON.stringify(contexts))
    rows.push({view,contexts})
    const balance=await page.textContent('#phonePanel strong')
    await page.evaluate(()=>window.pickup=phonePanel.getAnimations()[0]?.animationName)
    await at(320);await press('2')
    assert.equal(await page.textContent('#phonePanel strong'),'Wallet  ·  '+balance)
    assert.equal(await page.evaluate(()=>phonePanel.getAnimations().some(a=>a.currentTime<240)),false)
    await at(360);await press('Escape')
    assert.equal((await read()).owner,'play')
    assert.equal(await page.evaluate(()=>walk.ui.trace().filter(e=>e.type==='close').length),1)
    await open();await at(280)
    await click('#phonePanel button:text-is("Wallet")')
    await click('#phonePanel button:text-is("Back")')
    await click('#phonePanel button:text-is("Weather")')
    assert.equal((await read()).page,'weather')
    assert.equal(await page.evaluate(()=>walk.ui.trace().filter(e=>e.type==='open'&&e.snapshot.owner==='map').length),1)
    await press('Escape')
    await open();await at(120);await press('2')
    assert.match(await page.textContent('#phonePanel strong'),/Wallet/)
    assert.equal(await page.evaluate(()=>phonePanel.getAnimations()[0]?.currentTime),120)
    await press('p')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.evaluate(()=>walk.waterloo.set({sky:'Rain',minute:1140}))
    await open()
    const [top,clock,theme]=await peek()
    assert.equal(clock,'19:00');assert.match(theme,/evening/)
    assert.equal(await page.evaluate(()=>phonePanel.getAnimations().length),0)
    assert(top>=0)
    await capture('evening-'+view)
    await page.locator('#phonePanel div button').last().focus()
    assert(await page.evaluate(()=>{
      const close=phonePanel.querySelector(':scope > button'),a=close.getBoundingClientRect(),b=document.activeElement.getBoundingClientRect()
      return a.bottom<=b.top&&b.bottom<=phonePanel.getBoundingClientRect().bottom&&close.contains(document.elementFromPoint(a.x+22,a.y+22))
    }))
    await capture('scrolled-'+view)
    await page.locator('#phonePanel div button').first().focus()
    await press('Escape')
    assert.deepEqual(await state(),before)
  }
  if(test===8)await menu({page,view,capture,at,read,press,call})
  if(test===9)await lifecycle({page,view,rows,capture,at,read,press,pose})
  const trace=await page.evaluate(()=>walk.ui.trace())
  rows.push({view,trace,commands:trace.filter(e=>e.type==='commit').length,world:trace.filter(e=>e.type==='world').length})
  assert.equal(rows.at(-1).world,0)
}

async function menu({page,view,capture,at,read,press,call}){
  await call()
  const labels=await page.locator('#stops button').evaluateAll(ns=>ns.map(n=>n.dataset.stop))
  assert.deepEqual(labels,['1','2','3','6','7','8','9','10'])
  await press('Escape')
  await page.evaluate(labels=>{fixture.labels=labels;fixture.inputs.length=0},labels)
  for(const error of [false,true]){
    await at(0)
    await page.evaluate(()=>fixture.menu(1))
    assert.equal((await read()).focus,'2')
    await at(40);await press('ArrowDown')
    assert.equal((await read()).focus,'6')
    if(!error){
      await capture('menu-'+view,true)
      await page.locator('[data-control="10"]').focus()
      assert(await page.evaluate(()=>{const n=document.activeElement,b=n.getBoundingClientRect();return n.contains(document.elementFromPoint(b.x+20,b.y+20))}))
      await page.locator('[data-control="6"]').focus()
    }
    await at(80);await press('Enter');await press('Enter')
    assert.equal(await page.evaluate(()=>fixture.inputs.at(-1).control),'6')
    await at(120)
    await page.evaluate(()=>{fixture.unmount();fixture.menu(1)})
    const fresh=await read()
    await at(160);await page.evaluate(error=>fixture.finish(error),error)
    assert.deepEqual(await read(),fresh)
    assert.equal(await page.evaluate(()=>fixture.inputs.length),error?2:1)
    await page.evaluate(()=>fixture.unmount())
  }
  await page.evaluate(()=>fixture.menu(1))
  assert(await page.evaluate(()=>{try{fixture.duplicate()}catch{return true}}))
  await page.evaluate(()=>fixture.menu(2,['2']))
  assert.equal((await read()).focus,'6')
  await press('Enter')
  await page.evaluate(()=>fixture.finish('Request declined'))
  assert.equal(await page.textContent('.ui-menu output'),'Request declined')
  assert.equal(await page.locator('[data-control="6"]').isEnabled(),true)
  await page.evaluate(()=>fixture.menu(3,fixture.labels))
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Close')
  await press('Escape')
  await page.evaluate(()=>{
    fixture.unmount()
    window.calls=0
    walk.city.show(document.querySelector('h1').textContent,'Meet me here.',[['Close',()=>{calls++;walk.city.close()}]])
    window.stale=phonePanel.querySelector('div button')
  })
  assert.equal(await page.locator('#phonePanel header').count(),0)
  await capture('conversation-'+view,true)
  await press('1')
  await page.evaluate(()=>stale.click())
  assert.equal(await page.evaluate(()=>calls),1)
}

async function lifecycle({page,view,rows,read,press,pose}){
  for(const library of [false,true,false]){
    await pose(library)
    assert.equal(await page.locator('#hud').count(),1)
    assert.equal(await page.locator('.ui-cursor').count(),1)
  }
  const slots=await page.evaluate(async()=>{
    const {ui}=fixture,results=[]
    const show=(slot,id=slot,model={})=>{
      const remove=ui.register('probe-ui',{id,kind:'hud',slot,title:id,capture:'passive'})
      const put=(revision,patch)=>ui.present('probe-ui',id,{revision,title:id,...model,...patch})
      put(0)
      return {remove,put,element:document.querySelector('[data-slot="'+slot+'"]:last-child')}
    }
    for(const group of [['status'],['notice','notice'],['caption'],['preview'],['display']]){
      const slots=group.map((slot,i)=>show(slot,slot+i,slot==='preview'?{preview(n){
        const c=document.createElement('canvas');c.width=c.height=32;n.append(c)
        return ()=>{c.remove();window.cleaned=true}
      }}:{}))
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      results.push([...document.querySelectorAll('.ui-value')].map(n=>{
        const {x,y,width,height}=n.getBoundingClientRect()
        return [n.dataset.slot,x,y,width,height,getComputedStyle(n).visibility]
      }))
      slots.forEach(s=>s.remove())
    }
    const p=show('action','track',{progress:0})
    const values=[0,.5,1].map((progress,i)=>{p.put(i+1,{progress});return p.element.querySelector('progress').value})
    p.remove()
    return [results,values,window.cleaned,document.querySelectorAll('.ui-value').length]
  })
  assert.deepEqual(slots.slice(1),[[0,.5,1],true,0])
  const {width,height}=page.viewportSize()
  for(const group of slots[0])for(const [,x,y,w,h,visibility] of group){
    assert(x>=0&&y>=0&&x+w<=width+1&&y+h<=height+1&&w>0&&h>0&&visibility==='visible',JSON.stringify(slots))
  }
  rows.push({view,slots})
  await page.evaluate(()=>{
    fixture.labels=['1','2']
    fixture.menu(1)
    window.leaks=[]
    const log=e=>leaks.push(e.code)
    window.addEventListener('keydown',log)
    const nodes=[...document.querySelectorAll('[data-ui-body]')]
    window.restoreAdapters=nodes.map(n=>{
      const {hidden,onclick}=n
      n.onclick=()=>leaks.push(n.dataset.uiBody)
      return ()=>{n.hidden=hidden;n.onclick=onclick}
    })
    window.restoreAdapters.push(()=>window.removeEventListener('keydown',log))
  })
  for(const hidden of [false,true]){
    assert(await page.evaluate(hidden=>[...document.querySelectorAll('[data-ui-body]')].every(n=>{
      n.hidden=hidden;n.click();return n.inert&&getComputedStyle(n).visibility==='hidden'
    }),hidden))
    for(const k of 'j r f o b h c g v l t a'.split(' '))await press(k)
  }
  assert.deepEqual(await page.evaluate(()=>{restoreAdapters.forEach(fn=>fn());fixture.unmount();return leaks}),[])
  for(let i=0;i<2;i++){
    assert(await page.evaluate(()=>{
      const old=fixture.ui
      walk.things.stop();walk.things.stop()
      return !walk.ui&&!walk.controls.filter&&!window.fixture&&!document.querySelector('.ui-cursor,.ui-menu,.ui-value')&&!old.present('probe-ui','offer',{revision:2,title:'old'})
    }))
    await page.evaluate(()=>walk.things.restart())
    await press('p')
    assert.equal((await read()).owner,'phone')
    assert.equal(await page.evaluate(()=>walk.ui.trace().filter(e=>e.type==='open').length),1)
    await press('Escape')
  }
  const rollback=await page.evaluate(async()=>{
    walk.things.stop()
    const classes=document.body.classList,add=classes.add
    classes.add=function(...args){if(args.includes('ui-ready'))throw Error('probe rollback');return add.apply(this,args)}
    try{await walk.things.restart()}catch(e){
      return /ui-framework setup.*probe rollback/.test(String(e))&&!walk.controls.filter&&!walk.city.surface&&!walk.ui&&!document.querySelector('.ui-cursor')
    }finally{delete classes.add}
  })
  assert(rollback)
  await page.evaluate(()=>walk.things.restart())
  const saved=await page.evaluate(()=>{
    walk.waterloo.set({...walk.waterloo.choice,sky:'Rain'})
    walk.things.flush()
    const {cash,item,keys}=walk.city.state.data
    return [cash,item,keys]
  })
  await page.reload()
  await page.waitForFunction(()=>window.walk?.things.ready&&window.fixture&&document.body.classList.contains('ready'))
  assert.equal((await read()).owner,'play')
  assert.deepEqual(await page.evaluate(()=>{
    const {cash,item,keys}=walk.city.state.data
    return [cash,item,keys]
  }),saved)
  assert.deepEqual(await page.evaluate(()=>[walk.waterloo.value.sky,walk.waterloo.value.minute,pinTravel.hidden]),['Rain',720,true])
}
