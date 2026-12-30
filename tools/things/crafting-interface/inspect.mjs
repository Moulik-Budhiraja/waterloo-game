import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function inspect(page,out,{call,images,reset,key,button}){
  const menu=page.locator('.workbench'),canvas=menu.locator('canvas')
  const seek=dt=>call('seekPreview',dt)
  const ready=()=>canvas.waitFor({state:'visible',timeout:12000})
  const close=()=>page.keyboard.press('Escape')
  const requests=[],states=[]
  const listen=r=>{if(r.url().endsWith('.glb'))requests.push(new URL(r.url()).pathname)}
  const capture=async(name,angle)=>{
    const state=await seek(0)
    states.push({name,...state})
    console.log(name,state)
    assert.equal(state.angle,angle)
    await images(name)
  }
  await reset()
  await call('knowledge','hidden')
  page.on('request',listen)
  await key()
  for(const [state,rows,methods] of [['hidden',0,0],['seen',1,0],['known',1,2],['hidden',0,0]]){
    await call('knowledge',state)
    assert.equal(await menu.locator('[data-control^=result-]').count(),rows)
    assert.equal(await menu.locator('[data-control^=method-]').count(),methods)
    if(state==='seen'){
      await ready()
      const tree=await menu.ariaSnapshot()
      assert.match(tree,/Unidentified design/)
      assert.doesNotMatch(tree,/light|lamp|battery|solder|strip|switch/i)
      assert(!requests.some(url=>/instruments|lamp|light/.test(url)))
      states.push({tree,requests:[...requests]})
      await images('outline')
      await button('search').fill('light')
      assert.equal(await menu.locator('[data-control^=result-]').count(),0)
      await button('search').fill('')
    }
    if(state==='hidden')assert.equal(await canvas.count(),0)
    await call('advance',80)
  }
  page.off('request',listen)
  await close()
  await reset();await key();await ready()
  await capture('front',0)
  await seek(2.4);await capture('side',90)
  await seek(7.2);await capture('turn',0)
  await button('previous').click()
  await seek(.3);await capture('oblique',315)
  await seek(.3);await capture('left',270)
  await button('next').click();await seek(.3)
  await button('play').click();assert.equal((await seek(2.4)).angle,315)
  await button('play').click();assert.equal((await seek(2.4)).angle,45)
  await close()
  await page.emulateMedia({reducedMotion:'reduce'})
  await reset();await key();await ready()
  assert.equal((await seek(2.4)).angle,0)
  await button('previous').click();assert.equal((await seek(0)).angle,270)
  await button('play').click();assert.equal((await seek(2.4)).angle,0)
  await close()
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const mode of ['retry','dismiss','reject']){
    await reset()
    if(mode==='reject')await page.route('**/electronics-bench/instruments.glb',route=>route.abort(),{times:1})
    else await call('resolveModel','hold')
    await key()
    if(mode!=='reject')await page.waitForFunction(()=>workbenchQA.seekPreview().held===1)
    if(mode==='dismiss'){
      await close();await call('resolveModel','release')
      await page.waitForFunction(()=>!workbenchQA.seekPreview().held)
      assert.equal(await canvas.count(),0)
      continue
    }
    if(mode==='retry'){
      await page.waitForFunction(()=>document.querySelector('.workbench aside[role=img]'))
      assert.equal((await seek(4.999)).failed,false)
      assert.equal((await seek(.001)).failed,true)
    }
    await button('retry').waitFor()
    assert.match(await menu.innerText(),/160 g/)
    await images(mode+'-error')
    await button('retry').click();await ready()
    if(mode==='retry')await call('resolveModel','release')
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    assert.equal(await canvas.count(),1)
    assert.equal((await call('record')).trace.filter(e=>e.type==='previewReady').length,1)
    await close()
  }
  writeFileSync(resolve(out,'inspection.json'),JSON.stringify(states,null,2)+'\n')
  console.log('Inspection passed')
}

export async function spoon(page,{call,images}){
  const key=await page.evaluate(async()=>{
    const w=workbenchQA,s=sedraQA,{c}=s
    w.releaseKnowledge()
    const id=await s.mount(true)
    s.service.access(true)
    w.releaseKnowledge=c.registerKnowledge({read:(_,key)=>key==='wooden-spoon'?'known':'hidden'})
    c.select('player',id)
    c.supply('player','preview-wood','hardwood-blank','player',{parent:s.bench.unit,slot:'input'},'fixture')
    s.bench.draw()
    const cam=walk.chase.camera,normal=cam.clone(),{x,y,z}=s.bench.point
    cam.lookAt(x,y,z);cam.updateMatrixWorld(true)
    walk.controls.arbitration.present(-1.074429512,true)
    cam.copy(normal);cam.updateMatrixWorld(true)
    return walk.controls.arbitration.service.current().interact?.key
  })
  assert.match(key,/\/inspect$/)
  await page.keyboard.press('e')
  await page.locator('.workbench canvas').waitFor({timeout:10000})
  assert.match(await page.locator('.workbench').innerText(),/300 × 45 × 16 mm/)
  const front=await call('seekPreview',0)
  assert.equal(front.triangles,496)
  console.log('Spoon dimensions',front.size)
  await images('spoon')
  assert.equal((await call('seekPreview',2.4)).angle,90)
  await images('spoon-side')
  await page.keyboard.press('Escape')
}
