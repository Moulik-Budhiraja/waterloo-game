import assert from 'node:assert/strict'

export async function checkMap({test,width,height,touch,page,at,view,read,state,capture,centre,press,pose,rows}){
  const {mouse,keyboard}=page
  const click=selector=>touch?page.tap(selector):page.click(selector)
  const focus=async id=>assert.equal((await read()).focus,id)
  const text=id=>page.textContent('#'+id)
  const muted=()=>page.evaluate(()=>walk.sound.enabled)
  const paused=()=>page.evaluate(()=>walk.sound.paused)
  const pin=()=>page.evaluate(()=>[pinName.textContent,pinMeta.textContent,depart.hidden,depart.onclick===null])
  const waitPin=()=>page.waitForFunction(()=>!document.getElementById('pinTravel').hidden)
  const box=()=>page.locator('#full').boundingBox()
  const mark=async()=>{
    const r=await box()
    const x=Math.round(r.x+.81*r.width),y=Math.round(r.y+.644*r.height)
    if(touch)await page.touchscreen.tap(x,y)
    else await mouse.click(x,y)
    await waitPin()
    const {marks,pointer}=await page.evaluate(()=>window.proof)
    const [a,b,result]=marks.at(-1)
    assert(Math.abs(a-(95.76+((pointer[0]-r.x)/r.width-.5)*2949))<1e-6)
    assert(Math.abs(b-(30.51+((pointer[1]-r.y)/r.height-.5)*2949))<1e-6)
    assert(result)
    assert.equal((await pin())[1],result.offset?'Safe landing · '+result.offset+' m from pin':'Dropped pin')
    assert.deepEqual((await pin()).slice(2),[false,false])
    return result
  }
  const targets=async()=>{
    await page.waitForFunction(()=>full.width===chart.clientWidth)
    const bad=await page.evaluate(()=>{
      const elements=[...document.querySelectorAll('nav button,#chart button,#credit,#clearPin,#depart')]
      return elements.filter(n=>{
        const r=n.getBoundingClientRect()
        return !r.width||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
          !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }).map(n=>n.id||n.textContent)
    })
    assert.deepEqual(bad,[])
  }
  await pose(false)
  if(test===5)await page.evaluate(()=>walk.waterloo.set({sky:'Rain',minute:1140}))
  await page.evaluate(()=>{
    window.proof={marks:[],rechecks:0}
    const h=walk.hud
    if(!window.instrumented){
      window.instrumented=true
      const mark=h.mark
      h.mark=(x,z)=>{const q=mark(x,z);proof.marks.push([x,z,q]);return q}
      h.full.addEventListener('click',e=>proof.pointer=[e.clientX,e.clientY])
    }
  })
  const earlier=[]
  const before=await state(),audio=await muted()
  await at(0);await keyboard.down('m');await at(40);await keyboard.up('m')
  await focus('resume');await mouse.move(2,2)
  assert(await paused())
  assert.equal((await read()).capture,'blocking')
  if(test===4){
    for(const selector of ['nav','#chart']){
      assert.equal(await page.locator(selector+' button').count(),10)
      assert.equal(await page.locator(selector+' .highlight').getAttribute('data-place'),'0')
    }
    if(touch){await page.touchscreen.tap(2,2);await page.focus("#resume");await press("Shift+Tab");await press("Tab")}
    await capture('map-'+view,true)
    await mouse.move(...await centre('nav [data-place="1"]'))
    assert.equal(await page.locator('#chart .highlight').getAttribute('data-place'),'1')
    await at(80);await mouse.move(...await centre('#conditions'));await mouse.down()
    await at(120);assert.equal((await read()).page,'map')
    await at(160);await mouse.up()
    await focus('returnMap')
    assert.equal(await page.locator('output[for="timeOfDay"]').innerText(),'12:00 PM')
    assert.equal(await page.locator('#skies button').count(),6)
    assert.equal(await page.locator('#skies [aria-pressed=true]').innerText(),'Clear')
    // This weather is chosen, not reported, so there is no provider to credit.
    assert.equal(await page.evaluate(()=>walk.waterloo.value.reported),false)
    assert.equal(await page.locator('#weather a[href]:visible').count(),0)
    assert(await page.isVisible('#credit'))
    await capture('weather-'+view)
    await page.focus('#timeOfDay');await press('ArrowRight')
    assert.equal(await page.inputValue('#timeOfDay'),'721')
    await press('2');await focus('timeOfDay')
    assert.equal(await page.locator('output[for="timeOfDay"]').innerText(),'12:01 PM')
    await click('#returnMap');await focus('conditions')
    await press('Escape');assert.equal(await muted(),audio)
    assert.equal(await paused(),false)
    await click('#map');await focus('resume');await mouse.move(2,2)
    await press('Shift+Tab');await focus('credit');await press('Tab');await focus('resume');await mouse.move(2,2)
    await click('#conditions');await focus('returnMap')
    await click('#resume')
    await page.evaluate(()=>walk.waterloo.set({sky:'Clear',minute:720}))
  }
  if(test===5){
    const r=await box()
    await mouse.click(r.x+5,r.y+5);await waitPin()
    assert.deepEqual(await pin(),['Outside the playable area','Choose another point',true,true])
    await capture('miss-'+view)
    await click('#clearPin');await focus('conditions')
    const result=await mark(),label=await pin()
    await targets()
    await capture('pin-'+view)
    if(width===320){
      for(const w of [550,551]){
        await page.setViewportSize({width:w,height:500})
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
        await targets()
        const b=await box()
        if(w===550)assert(Math.abs(b.x+b.width/2-275)<=1)
        else {const list=await page.locator('nav').boundingBox();assert(list.x+list.width<=b.x)}
        assert.deepEqual(await pin(),label)
        assert.deepEqual(await page.evaluate(()=>proof.marks.at(-1)[2]),result)
        await capture('resize-'+w+'-'+view)
      }
      await page.setViewportSize({width,height})
    }
    await click('#clearPin');await focus('conditions')
    await press('m')
  }
  if(test===6){
    await page.focus('#full')
    for(const k of ['Home','Shift+ArrowRight','ArrowDown'])await press(k)
    await capture('cursor-'+view)
    await press('Enter');await waitPin()
    const result=await pin(),r=await box()
    await click('#clearPin')
    await page.evaluate(([x,y])=>{
      // Preserve subpixel coordinates even where MouseEvent rounds to integers.
      const event=new PointerEvent('click',{bubbles:true,cancelable:true})
      Object.defineProperties(event,{clientX:{value:x},clientY:{value:y}})
      walk.hud.full.dispatchEvent(event)
    },[r.x+r.width/2+10,r.y+r.height/2+1])
    await waitPin();assert.deepEqual(await pin(),result)
    const marks=await page.evaluate(()=>proof.marks)
    assert.equal(marks.length,2)
    for(const i of [0,1])assert(Math.abs(marks[0][i]-marks[1][i])<1e-6)
    await click('#clearPin');await page.focus('#resume')
    await keyboard.down('Space');await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
    await keyboard.up('Space');await focus('resume');await mouse.move(2,2)
    await page.focus('#resume');await press('Space');assert.equal(await paused(),false)
    await page.emulateMedia({reducedMotion:'reduce'})
    await press('m');const q=await mark()
    await page.evaluate(q=>{
      const phys=walk.phys,original=phys.blocked
      phys.blocked=function(x,y,z,...rest){
        if(Math.hypot(q.x-x,q.z-z)<1e-5){proof.rechecks++;return true}
        return original.call(this,x,y,z,...rest)
      }
      proof.restore=()=>phys.blocked=original
    },q)
    await click('#depart')
    await page.waitForFunction(()=>pinName.textContent==='Landing no longer clear')
    assert.equal(await page.evaluate(()=>{proof.restore();return proof.rechecks}),1)
    assert.deepEqual((await pin()).slice(2),[true,true])
    await capture('rejected-'+view)
    await click('#clearPin');await focus('conditions');await press('Escape')
    earlier.push(...await page.evaluate(()=>walk.ui.trace()))
    assert.deepEqual(await state(),before)
    await pose(true);await press('m');await mouse.move(2,2);await capture('library-map-'+view,true);await press('Escape')
  }
  if(test!==6)assert.deepEqual(await state(),before)
  assert.equal((await read()).owner,'play')
  const trace=earlier.concat(await page.evaluate(()=>walk.ui.trace()))
  assert.equal(trace.filter(n=>n.type==='open').length,test===4?2:test===5?1:3)
  assert.equal(trace.filter(n=>n.type==='close').length,trace.filter(n=>n.type==='open').length)
  assert(!trace.some(e=>e.type==='world'))
  rows.push({view,trace,commands:trace.filter(e=>e.type==='commit').length,world:0,proof:await page.evaluate(()=>proof)})
}
