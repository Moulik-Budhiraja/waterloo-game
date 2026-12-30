import {aimOwner,approachBag,assaultFees,returnStart} from './contact.mjs'
import assert from 'node:assert/strict'

// Measure only connected pixels changed by a material swap. Removing the bag
// also removes its shadow, which would count even behind the backpack.
function visibleBag(){
  const {city,crowd,render,p,chase}=walk
  const bags=city.satchels.pool.filter(b=>b.visible&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<3)
  if(bags.length!==1)throw Error('Expected one satchel')
  // Read the resolved framebuffer directly. A second canvas adds a
  // colour conversion and a browser-dependent readback to each control.
  const bag=bags[0],gl=walk.renderer.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  function capture(){
    render()
    const bytes=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    if(gl.getError()!==gl.NO_ERROR)throw Error('Return framebuffer unavailable')
    return bytes
  }
  const original=capture(),control=capture(),material=bag.material,probe=material.clone()
  probe.emissive.setRGB(1,0,1)
  let changed
  try{bag.material=probe;changed=capture()}
  finally{bag.material=material;probe.dispose();render()}
  const mask=new Uint8Array(w*h)
  let noise=0,patch=0,firstDifference
  for(let i=0;i<mask.length;i++){
    const j=i*4
    for(let k=j;k<j+3;k++){
      if(original[k]!==control[k]){
        noise++
        firstDifference??={x:i%w,y:Math.floor(i/w),channel:k-j,a:original[k],b:control[k]}
      }
      if(Math.abs(original[k]-changed[k])>12)mask[i]=1
    }
  }
  const stack=[]
  function visit(i){if(mask[i]){mask[i]=0;stack.push(i)}}
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue
    visit(i)
    let n=0
    while(stack.length){
      const j=stack.pop()
      n++
      if(j%w)visit(j-1)
      if(j%w!==w-1)visit(j+1)
      visit(j-w);visit(j+w)
    }
    patch=Math.max(patch,n)
  }
  const v=chase.camera.position
  const receiver=crowd.selected.find(r=>r.id===100064)
  const axis=Math.atan2(p.x-receiver.x,p.z-receiver.z)
  const view=Math.atan2(v.x-p.x,v.z-p.z)
  const grip=(person,offset)=>{
    const handle=bag.position.clone()
    handle.y+=.381
    handle.x+=offset*Math.sin(bag.rotation.y)
    handle.z+=offset*Math.cos(bag.rotation.y)
    return person.bones.HandL.getWorldPosition(v.clone()).distanceTo(handle)
  }
  return {w,h,noise,firstDifference,patch,held:crowd.encounters.carrying??null,yaw:chase.yaw,
    cross:Math.sin(view-axis),side:Math.sin(view-chase.yaw),
    giver:grip(walk.avatar,-.093),receiver:grip(receiver.actor.person,.093)}
}

export async function returnView(page,advance,screens,mode){
  const {width,height}=page.viewportSize()
  const step=n=>advance(page,n),key=k=>page.keyboard.press(k)
  const click=()=>page.mouse.click(width/2,height*.48)
  async function hold(k,n){await page.keyboard.down(k);await step(n);await page.keyboard.up(k)}
  async function give(){await key('e');await page.getByText('Return satchel',{exact:true}).click()}
  await page.evaluate(async()=>{walk.freeze();await walk.go(45.899,42.648,5.342,.22)})
  await page.waitForFunction(()=>!!walk.city.satchels.model)
  for(let i=0;i<4;i++){
    await click();await step(30)
    if(!i)assert(await page.evaluate(()=>!walk.city.impact||walk.crowd.encounters.bags.has(100064)))
  }
  await page.keyboard.down('Shift');await page.keyboard.down('w');await click();await step(30)
  await page.keyboard.up('w');await page.keyboard.up('Shift');await step(25)
  const owed=await assaultFees(page)+18
  await approachBag(page,step)
  await key('e');await step(72);await returnStart(page);await step(1300);await hold('ArrowLeft',87)
  await aimOwner(page)
  await give();await step(70)
  assert.equal(await page.evaluate(()=>walk.crowd.encounters.carrying),100064)
  await hold('w',30);await step(20)
  await aimOwner(page)
  if(mode.startsWith('right'))await hold('ArrowRight',Number(mode.slice(5)))
  if(mode.startsWith('left'))await hold('ArrowLeft',Number(mode.slice(4)))
  if(mode==='closer'){
    await hold('ArrowRight',32)
    await hold('w',4)
  }
  if(mode==='angle'){
    await hold('ArrowRight',9)
    await page.mouse.wheel(0,500)
    await page.waitForFunction(()=>walk.chase.distance>6)
  }
  if(mode==='cancel'){
    await give();await step(21)
    const before=await page.evaluate(visibleBag)
    await hold('s',1)
    const reversing=await page.evaluate(visibleBag)
    assert.ok(before.side<-.8&&Math.abs(before.side-reversing.side)<.1)
    await step(60)
    const after=await page.evaluate(visibleBag)
    assert.ok(Math.abs(after.side)<.01)
    assert.equal(after.held,100064)
    assert.equal(await page.evaluate(()=>walk.city.state.data.owed),owed)
    console.log(JSON.stringify({mode,before,reversing,after}))
    return
  }
  if(mode==='wall')await page.evaluate(()=>{
    const {p,phys,chase}=walk,a=chase.yaw-1.73
    phys.walls.box(p.x+2*Math.sin(a),p.z+2*Math.cos(a),.6,.6,0,p.y,5)
  })
  const yaw=await page.evaluate(()=>walk.chase.yaw)
  await give()
  // Include the receiver turning away and the boom easing back to walking.
  for(let frame=1;frame<=96;frame++){
    await step(1)
    if([18,33,34,44,46,47,48,50,53,60,68,80,96].includes(frame))await screens(page,'return-'+mode+'-'+frame)
    const row=await page.evaluate(visibleBag)
    console.log(JSON.stringify({mode,frame,...row}))
    assert.equal(row.noise,0)
    assert.ok(row.patch>=row.h**2*.0006,mode+' hidden at '+frame)
    assert.equal(row.held,frame<34?100064:null)
    assert.equal(row.yaw,yaw)
    if(frame===34){
      assert.ok(mode==='wall'?row.side<-.74&&row.side>-.93:Math.abs(row.cross)>.85)
      assert.ok(row.giver<.11)
    }
    if(frame>=34)assert.ok(row.receiver<.001)
    if(frame===96)assert.ok(Math.abs(row.side)<.01)
  }
  await step(60)
  assert.equal(await page.evaluate(()=>walk.city.state.data.history.filter(h=>h.startsWith('Returned satchel')).length),1)
  assert.ok(Math.abs((await page.evaluate(visibleBag)).side)<.01)
  if(mode==='standard'){
    const state=()=>page.evaluate(()=>{
      const {city,crowd}=walk
      return [city.state.data.cash,city.state.data.owed,city.state.data.history.filter(h=>h.startsWith('Returned satchel')).length,
        crowd.encounters.active.has(100064),crowd.encounters.carrying??null]
    })
    assert.deepEqual(await state(),[45,owed,1,false,null])
    await page.reload()
    await page.waitForSelector('body.ready',{timeout:45000})
    assert.deepEqual(await state(),[45,owed,1,false,null])
  }
}
