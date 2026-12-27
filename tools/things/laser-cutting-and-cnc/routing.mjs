import {qualify} from './qualification.mjs'
import {coverage} from './coverage.mjs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const shifted=[[190,120],[190,180],[270,180],[270,120]]
export async function routing({page,dir,kind,number,press,at,views,capture,start,record}){
  if(number===8){
    const parts=k=>process.env[k]?.split(",")??[]
    await page.exposeFunction("saveVariant",(kind,data)=>{record("detail-"+kind,data);console.log("Qualified",kind)})
    const result=await page.evaluate(qualify,{variants:parts("VARIANTS"),poses:parts("POSES")})
    record("detail",result)
    assert.ok(result.rows.length)
    for(const r of result.rows){
      assert.ok(r.pair.max<=2&&r.calls<=8&&r.triangles<=8000,JSON.stringify(r))
      if(r.view!=="T")assert.equal(r.mask.count===0,r.view==="H",JSON.stringify(r))
    }
    assert.ok(result.isolated.every(r=>r.coverage>0&&r.level===0))
    assert.equal(result.bytes,0)
    return
  }
  if(number===7){
    const result=await page.evaluate(coverage)
    record("groups",result)
    assert.equal(result.rows.filter(r=>r.type==="laser").length,9)
    assert.equal(result.rows.filter(r=>r.type==="router").length,5)
    assert.equal(result.aliases.length,11)
    return
  }
  const custom=kind.startsWith('custom'),jig=kind.startsWith('jig'),touch=kind.endsWith('-touch'),laser=kind==='laser'
  const show=!touch&&['jig','panel','custom','production'].includes(kind)
  const initial=await at(0)
  if(show)await views('before')
  assert.ok(initial.offer?.endsWith(custom?'/drawings':'/work'),JSON.stringify(initial))
  await press(0)
  if(custom){
    async function click(t,name,point){
      await at(t)
      const b=await page.locator(point?'[data-grid]':'[data-cut="'+name+'"]').boundingBox({timeout:4000})
      const x=b.x+(point?240+(point[0]-250)*13/15:b.width/2),y=b.y+(point?20+point[1]*13/15:b.height/2)
      if(touch)await page.touchscreen.tap(x,y)
      else{await page.mouse.move(x,y);await page.mouse.down();await at(t+.08);await page.mouse.up()}
    }
    await click(.2,'bat-house-panel');await click(.4,'new')
    for(const [i,p] of [[190,120],[270,120],[270,180],[190,180],[190,120]].entries())await click(.6+i*.2,'corner',p)
    await click(1.9,'save')
    assert.deepEqual(await page.evaluate(()=>cutQA.service.drawings('player').at(-1)?.opening),shifted)
    await page.screenshot({path:resolve(dir,'drawing.jpg'),quality:96})
    await click(2.1,'run')
  }
  let delay=custom?2.1:0
  const contact=await at(delay+.5)
  assert.equal(contact.machine?.status,'setup',JSON.stringify(contact))
  if(show)await views('contact')
  if(kind==='remove'||kind==='destroy'){
    await at(1,kind==='remove'?{remove:true}:{})
    const end=await at(2,kind==='destroy'?{destroy:true}:{})
    assert.equal(end.events.filter(e=>e.type==='cancel').length,1)
    assert.equal(end.events.some(e=>e.type==='result'),false)
    assert.equal(end.machine,undefined)
    return
  }
  if(kind==='staff'||kind==='alone'){
    await at(1,{away:true,unsupervised:kind==='alone'})
    const away=await at(31,{return:true})
    if(kind==='alone'){
      assert.equal(away.machine.status,'paused')
      assert.ok(Math.abs(away.machine.remaining-29.6)<1e-6)
      delay=30
    }else assert.equal(away.machine,undefined)
  }else{
    if(jig)assert.equal((await at(6.6)).frame.holes,2)
    if(!laser)assert.equal((await at(delay+12.6)).frame.holes,jig?4:1)
    const mid=await at(delay+15.6)
    assert.equal(mid.frame.gain,laser?.22:.34)
    if(kind!=='silent'){
      assert.equal(mid.voice.gain,mid.frame.gain)
      for(const [i,key] of ['x','y','z'].entries())assert.ok(Math.abs(mid.voice.point[i]-mid.frame.tip[key])<.001)
    }
    if(!laser){
      assert.equal(mid.frame.chips,4)
      assert.equal(mid.frame.wisps,0)
      assert.equal(mid.frame.glow,false)
      assert.ok(Math.abs(mid.frame.y-.976)<.001)
      const width=jig?.2:.5,depth=jig?.15:.3
      assert.ok(Math.abs(mid.frame.x-(-width/2+2.4*(2*(width+depth)+.01*Math.PI)/16.1))<.001)
      assert.ok(Math.abs(mid.frame.z-(.16-depth/2-.005))<.001)
    }
    if(show)await views('half',['normal','wide','tip','high'])
    if(kind==='custom'&&process.env.PRODUCTION){
      const materials=legacy=>page.evaluate(async legacy=>{
        await walk.materialQA.mode({legacy})
        walk.renderer.shadowMap.enabled=!legacy
        await walk.materialQA.settled()
      },legacy)
      await materials(false)
      try{await views('production',['normal','wide','tip'])}
      finally{await materials(true)}
    }
    if(kind==='clearance')await at(29,{fill:true})
    const raised=await at(delay+30.1)
    assert.equal(raised.frame.gain,laser?.11:.17)
    if(kind!=='silent')assert.equal(raised.voice.gain,raised.frame.gain)
  }
  let outcome=await at(Math.max(delay+30.6,kind==='staff'?31:0))
  if(kind==='clearance'){
    assert.equal(outcome.machine.status,'clearance')
    await at(30.6,{roll:0});outcome=await at(31,{empty:true})
  }
  const results=outcome.events.filter(e=>e.type==='result')
  assert.equal(results.length,1,JSON.stringify(outcome))
  const receipt=results[0].result
  assert.equal(receipt.waste,jig?2380:laser?610:1800)
  assert.equal(outcome.product.mass,jig?120:laser?90:700)
  assert.equal(outcome.practice,2)
  assert.equal(outcome.cut.stock,start.stock)
  if(custom)assert.deepEqual(outcome.cut.opening,shifted)
  if(show)await views('result')
  await at(delay+31.1);await press(delay+31.1)
  const collected=await at(delay+31.3)
  assert.equal(collected.held,receipt.item,JSON.stringify(collected))
  assert.equal(await page.evaluate(item=>sedraQA.c.collect('player',sedraQA.id,item).status,receipt.item),'refused')
  if(show)await views('collected')
  console.log('Delivered',kind,receipt.item,receipt.waste)
  if(kind==='jig'||kind==='panel'){
    await at(31.6)
    await page.mouse.move(400,225);await page.mouse.down()
    const used=await at(31.68)
    await page.mouse.up()
    assert.equal(used.uses,39)
    assert.equal(used.effects.length,1)
    assert.equal(used.effects[0].by,jig?4:20)
  }
  if(kind==='custom'&&process.env.RESTART){
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>['inventory-and-ownership','crafting-system','laser-cutting-and-cnc'].every(id=>sedraQA.store.snapshot(id).status==='durable'))
    console.log('Durable',receipt.item)
    // Fully dispose of the scene and its WebGL resources before loading
    // the durable game again in the same browser storage partition.
    const address=page.url()
    await page.goto('about:blank')
    await page.goto(address,{timeout:90000})
    await page.waitForFunction(()=>window.cutQA?.service&&window.sedraQA?.c,null,{timeout:90000})
    const restored=await page.evaluate(id=>({cut:cutQA.service.cutFor(id),slot:cutQA.service.drawings('player').at(-1)}),receipt.item)
    assert.deepEqual(restored.cut.opening,shifted);assert.deepEqual(restored.slot.opening,shifted)
    record('restored',restored)
  }
}
