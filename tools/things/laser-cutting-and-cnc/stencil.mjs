import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const rectangle=[[40,20],[40,80],[120,80],[120,20]]
const triangle=[[80,30],[40,70],[120,70]]
export async function trial({page,dir,kind,number,press,at,views,capture,series,start,combined}){
  const touch=kind.endsWith('-touch'),draw=number===3
  const screenshot=name=>page.screenshot({path:resolve(dir,name+'.jpg'),quality:96})
  const initial=await at(0)
  const click=async(t,label,uv)=>{
    await at(t)
    const selector=uv?'[data-grid]':'[data-cut="'+label+'"]'
    const b=await page.locator(selector).boundingBox({timeout:4000})
    assert.ok(b,label)
    const x=b.x+(uv?32+uv[0]*2.6:b.width/2),y=b.y+(uv?20+uv[1]*2.6:b.height/2)
    if(touch)await page.touchscreen.tap(x,y)
    else{await page.mouse.move(x,y);await page.mouse.down();await at(t+.08);await page.mouse.up()}
  }
  const primary=async down=>touch?page.evaluate(v=>walk.controls.arbitration.edge('primary',v,'touch','touch'),down):
    down?page.mouse.down():page.mouse.up()
  if(kind==='small'){
    assert.equal(start.preview.preview.status,'blocked')
    assert.ok(['tools','bed'].includes(start.preview.preview.reason))
    await press(0)
    assert.equal((await at(1)).stock,start.stock)
    assert.equal((await at(1)).machine,undefined)
    await page.keyboard.press('Escape')
    return
  }
  if(!series||kind==='draw')await views('before')
  if(draw){
    assert.ok(initial.offer?.endsWith('/drawings'),initial.offer)
    await press(0)
    await click(.2,'birch');await click(.4,'new')
    const points=[[40,20],[120,20],[120,80],[40,80],[40,20]]
    if(kind==='cross')[points[1],points[2]]=[points[2],points[1]]
    for(const [i,p] of points.entries())await click(.6+i*.2,'corner',p)
    const run=page.locator('[data-cut="run"]')
    if(kind==='cross'){
      assert.ok(await run.isDisabled())
      await screenshot('refusal')
      for(let i=0;i<4;i++)await click(1.6+i*.2,'undo')
      for(const [i,p] of [[120,20],[120,80],[40,80],[40,20]].entries())await click(2.4+i*.2,'corner',p)
      assert.ok(await run.isEnabled())
      await screenshot('corrected')
      for(const [i,width] of [896,1728,896,480].entries()){
        await click(3.2+i*.2,i<2?'in':'out')
        assert.equal((await page.locator('[data-grid]').boundingBox()).width,width)
      }
      await page.keyboard.press('Escape')
      return
    }
    await at(1.8)
    await page.waitForTimeout(410)
    assert.ok(await run.isEnabled())
    await click(1.9,'save')
    assert.deepEqual(await page.evaluate(()=>cutQA.service.drawings('player').at(-1)?.opening),rectangle)
    await screenshot('saved')
    await click(2.1,'run')
  }else{
    assert.ok(initial.offer?.endsWith('/work'),initial.offer)
    await press(0)
  }
  const delay=draw?2.1:0
  const setup=await at(delay+.5)
  assert.equal(setup.machine?.status,'setup',JSON.stringify(setup))
  if(!series||kind==='draw')await views('contact')
  if(kind==='lid'){
    await at(2,{lid:false})
    const held=await at(2.02)
    assert.equal(held.machine.status,'paused')
    assert.equal(held.frame.wisps,0)
    const restored=await at(4,{lid:true})
    assert.equal(restored.frame.s,held.frame.s)
  }else{
    const active=await at(delay+4.6)
    const expected={'thin-birch-ply':5,'acrylic-sheet':2,'cardboard-sheet':4}[start.material]
    assert.equal(active.frame.wisps,expected)
    assert.equal(active.frame.opened,false)
    if(!touch)await capture('opening-tip','tip')
    if(!draw)await at(5,{overwrite:true})
  }
  const pause=kind==='lid'?2:0
  const inside=await at(delay+pause+9.6)
  assert.equal(inside.frame.opened,true)
  assert.equal(inside.frame.glow,false)
  assert.equal((await at(delay+pause+10.6)).frame.glow,true)
  const mid=await at(delay+pause+15.6)
  assert.ok(mid.frame.opened&&mid.frame.glow)
  if(!touch&&kind!=='lid')await views('half',draw||kind==='birch'?['normal','wide','tip','high']:['tip'])
  if(!touch&&draw){await at(29);await capture('edge-tip','tip')}
  const finish=delay+pause+30.6
  const outcome=await at(finish)
  assert.equal(outcome.events.filter(e=>e.type==='commit').length,2)
  const results=outcome.events.filter(e=>e.type==='result')
  assert.equal(results.length,1,JSON.stringify(outcome))
  const receipt=results[0].result
  assert.equal(receipt.waste,{'thin-birch-ply':390,'acrylic-sheet':690,'cardboard-sheet':290}[start.material])
  assert.equal(outcome.product.mass,10)
  assert.deepEqual(outcome.cut.opening,rectangle)
  assert.equal(outcome.cut.stock,start.stock)
  assert.equal(outcome.ready.filter(e=>e.type==='cutReady').length,1)
  if(!draw&&kind!=='lid')assert.deepEqual(await page.evaluate(()=>cutQA.service.previewCut('player',sedraQA.id,cutQA.slot).drawing.opening),triangle)
  if(!series||kind==='draw')await views('result')
  await at(finish+.5);await press(finish+.5)
  const collected=await at(finish+.7)
  assert.equal(collected.held,receipt.item)
  assert.equal(await page.evaluate(item=>sedraQA.c.collect('player',sedraQA.id,item).status,receipt.item),'refused')
  await at(finish+.9)
  await page.mouse.move(400,225);await primary(true)
  const used=await at(finish+.98);await primary(false)
  assert.equal(used.uses,39,JSON.stringify(used))
  assert.equal(used.effects.length,1)
  assert.deepEqual(used.effects[0].mark.opening,rectangle.map(([x,y])=>[x+70,y+50]))
  if(!series||kind==='draw')await views('used')
  console.log('Delivered',kind,receipt.item,receipt.waste,used.uses)
  if(combined?kind==='production':kind==='draw'){
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>['inventory-and-ownership','crafting-system','laser-cutting-and-cnc'].every(id=>sedraQA.store.snapshot(id).status==='durable'))
    const address=page.url()
    await page.goto('about:blank')
    await page.goto(address,{timeout:90000})
    await page.waitForFunction(()=>window.cutQA?.service&&window.sedraQA?.c,null,{timeout:90000})
    const restored=await page.evaluate(({item,board})=>{
      const marks=[]
      cutQA.service.registerBoard(board,()=>undefined,(mark,restored)=>marks.push({mark,restored}))
      return {marks,cut:cutQA.service.cutFor(item),uses:sedraQA.c.product(item)?.uses}
    },{item:receipt.item,board:kind==='draw'?'test-board':'test-board-'+kind})
    assert.equal(restored.cut.item,receipt.item)
    assert.deepEqual(restored.cut.opening,rectangle)
    assert.equal(restored.uses,39)
    assert.deepEqual(restored.marks,[{mark:used.effects[0].mark,restored:true}])
    console.log('Restored',restored)
  }
}
