import assert from 'node:assert/strict'

export async function preferences({page,pose,O,P,report,snap,enable,ready}){
  // The levels are rows of the settings menu.
  const row='#settings-audio-mix-and-priorities-'
  const stored='waterloo.thing.1.audio-mix-and-priorities'
  const key=k=>page.keyboard.press(k)
  const state=()=>page.evaluate(()=>walk.mixQA.levels())
  const captions=()=>page.evaluate(()=>['subtitles-and-captions-speech','subtitles-and-captions-sounds','settings-menu-subtitle-size'].map(id=>{
    const n=document.getElementById('settings-'+id)
    return n.getAttribute('aria-checked')??n.value
  }))
  const open=async touch=>{
    await key('m')
    for(const id of ['#settings-open','#settings-tab-audio'])await page.locator(id)[touch?'tap':'click']()
    assert.equal(await page.evaluate(()=>document.activeElement.id),'settings-tab-audio')
    assert.equal(await page.getByRole('dialog',{name:'Settings',exact:true}).count(),1)
    assert.equal(await page.getByRole('tabpanel',{name:'Audio',exact:true}).count(),1)
  }
  const close=async()=>{
    await key('Escape')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'settings-open')
    await key('Escape')
    assert(await page.isHidden('#overlay'))
  }
  const reload=async()=>{
    await page.reload({timeout:120000})
    await ready()
    assert.deepEqual(await page.evaluate(()=>[starts,walk.sound.enabled,!!walk.sound.engine]),[0,false,false])
  }
  const local=()=>page.evaluate(k=>localStorage.getItem(k),stored)
  const flush=()=>page.evaluate(()=>walk.things.flush())
  const point=async(id,percent=50)=>{
    const el=page.locator(row+id)
    await el.scrollIntoViewIfNeeded()
    const b=await el.boundingBox()
    return [b.x+8+(b.width-16)*percent/100,b.y+b.height/2]
  }
  const cdp=await page.context().newCDPSession(page)
  const touch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{x:pt[0],y:pt[1],id:0}]:[]})
  const log=report.preferences=[]
  for(const [name,at,finger] of [['O',O,false],['P',P,true]]){
    await pose(at)
    await snap(name+'-cold')
    await page.evaluate(name=>{window.restoreCamera=walk.mixQA.pair(name);walk.render()},name)
    await snap(name+'-cold-wide')
    await page.evaluate(()=>{restoreCamera();walk.render()})
    const before=await captions()
    await open(finger)
    const tap=async(id,n)=>{
      const pt=await point(id,n)
      if(finger)await page.touchscreen.tap(...pt)
      else await page.mouse.click(...pt)
    }
    if(finger)await page.tap('#settings-reset')
    const start=(await state()).revision
    await tap('master',50);await tap('radio',25)
    const first=await state()
    assert.deepEqual([first.committed.master.percent,first.committed.radio.percent],[50,25])
    assert.equal(first.revision,start+2)
    const t0=performance.now()
    const tick=async(ms,fn)=>{
      const remaining=t0+ms-performance.now()
      if(remaining>0)await page.waitForTimeout(remaining)
      const sentMs=Math.round(performance.now()-t0)
      await fn()
      const {revision,preview,committed,factors}=await state()
      log.push({name,ms,sentMs,revision,radio:preview.radio,saved:committed.radio,gain:factors.buses.radio.user})
      return log.at(-1)
    }
    const toggle=()=>page.locator(row+'radio-mute')[finger?'tap':'click']()
    assert.equal((await tick(200,toggle)).gain,0)
    await snap(name+'-audio')
    assert(await page.evaluate(()=>{
      // Eight rows of 52 px and their gaps are taller than the panel, so it scrolls down only.
      const page=document.querySelector('#settings-panel-audio')
      return page.scrollWidth<=page.clientWidth&&
        [...page.querySelectorAll('button:not([hidden]),input')].every(n=>n.getBoundingClientRect().height>=44)
    }))
    assert.equal((await tick(300,toggle)).gain,.0625)
    const drag=await point('radio',80)
    const preview=await tick(400,async()=>{
      if(finger){await touch('Start',await point('radio',50));await touch('Move',drag)}
      else{await page.mouse.move(...drag);await page.mouse.down()}
    })
    assert(Math.abs(preview.gain-.64)<.00001)
    assert.equal(preview.saved.percent,25)
    const cancelled=await tick(500,async()=>{
      if(finger)await touch('Cancel')
      else{
        await page.dispatchEvent(row+'radio','pointercancel',{pointerId:1,pointerType:'mouse'})
        await page.mouse.up()
      }
    })
    assert.equal(cancelled.gain,.0625)
    assert.equal(cancelled.revision,start+4)
    await page.focus(row+'radio')
    const step=await tick(600,()=>key('ArrowRight'))
    assert.equal(step.saved.percent,26);assert(Math.abs(step.gain-.0676)<.00001)
    assert.equal(step.revision,start+5)
    if(finger){
      const pt=await point('radio-mute')
      await touch('Start',pt);await touch('Move',[4,4]);await touch('End')
      const invalid=await page.evaluate(()=>[-1,101,.5,NaN].map(percent=>walk.mixQA.configure({radio:{percent,muted:false}})))
      assert(invalid.every(s=>s==='rejected'))
      assert.equal((await state()).revision,step.revision)
      for(const [command,n] of [['left',25],['right',26]]){
        await page.focus(row+'radio')
        await page.evaluate(c=>walk.mixQA.dispatch(c,'down','gamepad'),command)
        assert.equal((await state()).committed.radio.percent,n)
      }
      for(const [code,n] of [['Home',0],['ArrowLeft',0],['End',100],['ArrowRight',100]]){
        await key(code)
        assert.equal((await state()).committed.radio.percent,n)
      }
      await tap('radio',26)
    }
    if(!finger){
      await page.focus(row+'effects-mute')
      await page.keyboard.down('Space');await page.keyboard.down('Space')
      assert.equal((await state()).committed.effects.muted,false)
      await page.keyboard.up('Space')
      assert.equal((await state()).committed.effects.muted,true)
      await page.keyboard.down('Enter');await page.keyboard.down('Enter');await page.keyboard.up('Enter')
      assert.equal((await state()).committed.effects.muted,false)
      const rev=(await state()).revision
      await page.mouse.move(...drag);await page.mouse.down()
      await page.focus(row+'speech')
      await page.mouse.up()
      assert.equal((await state()).revision,rev)
      assert.equal((await state()).preview.radio.percent,26)
      await page.evaluate(()=>{window.translate=walk.mixQA.language()})
      for(const [width,height] of [[320,480],[480,320]]){
        await page.setViewportSize({width,height})
        await page.locator(row+'radio').scrollIntoViewIfNeeded()
        await snap('fr-'+width)
        assert(await page.evaluate(()=>{
          const page=document.querySelector('#settings-panel-audio')
          return page.scrollWidth<=page.clientWidth&&page.scrollHeight>page.clientHeight&&
            document.querySelector('#settings-audio-mix-and-priorities-vehicles-label').textContent==='Véhicules'
        }))
      }
      await page.setViewportSize({width:960,height:540})
      await page.evaluate(()=>translate.cancel())
    }
    await close();await flush()
    assert.deepEqual(await captions(),before)
    assert.equal(await page.evaluate(()=>starts),0)
    await reload()
    const data=(await state()).committed
    assert.deepEqual([data.master.percent,data.radio.percent],[50,26])
    assert.deepEqual(await captions(),before)
    console.log(name,'preferences',log.filter(r=>r.name===name).map(r=>r.gain))
  }
  await pose(P);await open(false);await page.click('#settings-reset')
  assert(Object.values((await state()).committed).every(r=>r.percent===100&&!r.muted))
  await page.evaluate(()=>walk.mixQA.fault())
  await page.focus(row+'radio')
  await key('ArrowLeft')
  assert.equal((await state()).committed.radio.percent,99)
  assert.equal(JSON.parse(await local()).data.radio.percent,100)
  await flush();assert.equal(JSON.parse(await local()).data.radio.percent,99)
  await page.click('#settings-reset');await close();await flush()
  const saved=await local(),future='{"version":7,"data":{"future":true}}'
  const set=v=>page.evaluate(([k,v])=>localStorage.setItem(k,v),[stored,v])
  await set(future);await reload()
  await page.evaluate(()=>walk.mixQA.configure({music:{percent:42,muted:true}}))
  await flush();assert.equal(await local(),future)
  await set(saved);await reload();await pose(O)
  await enable()
  assert.equal(await page.evaluate(()=>starts),1)
  console.log('One device after reset, denied write, retry and future record')
}
