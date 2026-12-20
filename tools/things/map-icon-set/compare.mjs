import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {mask,compare} from './masks.mjs'

export function luminance(rgb){
  return rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
}
export async function verifyPalette(page){
  const colours=await page.evaluate(()=>{
    const {ink,gold}=fixture.ui.tokens()
    return [ink,gold,'#ffffff','#000000'].map(hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16)))
  })
  assert.deepEqual(colours,[[25,33,35],[255,207,54],[255,255,255],[0,0,0]])
  const [ink,gold,white,black]=colours.map(luminance)
  const ratios=[(white+.05)/(ink+.05),(gold+.05)/(ink+.05),(white+.05)/(black+.05)]
  assert(ratios.every(r=>r>=3))
  return {colours,ratios}
}
async function rgba(buffer){
  const im=await loadImage(buffer)
  const ctx=createCanvas(im.width,im.height).getContext('2d')
  ctx.drawImage(im,0,0)
  return ctx.getImageData(0,0,im.width,im.height).data
}
export async function performancePair(page,at){
  await page.evaluate(()=>walk.streaming.drain())
  const counts=()=>page.evaluate(()=>{
    walk.render()
    const {calls,triangles,textures}=walk.info()
    return [calls,triangles,textures]
  })
  let before=await counts(),stable=0
  for(let i=0;i<40&&stable<3;i++){
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    const next=await counts()
    stable=next.every((v,j)=>v===before[j])?stable+1:0
    before=next
  }
  assert.equal(stable,3)
  await at(40)
  await page.evaluate(()=>iconProbe.hide(true))
  const hidden=await counts()
  await at(80)
  await page.evaluate(()=>iconProbe.hide(false))
  const restored=await counts()
  assert.deepEqual(hidden,before)
  assert.deepEqual(restored,before)
  // Use the same frozen framebuffer for both sides of the pixel test.
  const a=await rgba(await page.screenshot())
  await page.evaluate(()=>iconProbe.hide(true))
  await page.screenshot()
  await page.evaluate(()=>iconProbe.hide(false))
  const b=await rgba(await page.screenshot())
  let delta=0
  for(let i=0;i<a.length;i++)delta=Math.max(delta,Math.abs(a[i]-b[i]))
  assert(delta<=1,'Restored channel delta '+delta)
  await page.evaluate(()=>iconProbe.forceFull(true))
  const full=await rgba(await page.screenshot())
  let fullDelta=0
  for(let i=0;i<a.length;i++)fullDelta=Math.max(fullDelta,Math.abs(a[i]-full[i]))
  assert(fullDelta<=1,'Full detail channel delta '+fullDelta)
  await page.evaluate(()=>iconProbe.forceFull(false))
  const mutations=await page.evaluate(()=>iconProbe.repeat())
  assert.equal(mutations,0)
  return {before,hidden,restored,delta,fullDelta,mutations}
}

// Stitch actual viewport pixels on the compact display, never resize a glyph.
export async function sheet(page,file,keys,size,style,selected=false){
  const locator=page.locator('#icon-proof aside')
  await page.waitForFunction(rev=>document.querySelector('#icon-proof aside>div')?.dataset.revision===String(rev),
    await page.evaluate(()=>iconProbe.read().revision))
  const rect=await locator.boundingBox()
  const {width}=page.viewportSize()
  assert.deepEqual(rect,width===480?{x:40,y:40,width:400,height:240}:{x:512,y:110,width:400,height:320})
  const canvas=createCanvas(400,320),ctx=canvas.getContext('2d')
  await locator.evaluate(n=>n.scrollTop=0)
  const state=await page.evaluate(()=>iconProbe.read())
  assert.equal(state.boxes.length,80)
  assert.equal(state.owner,'play')
  assert.equal(state.mode,style)
  for(const [i,box] of state.boxes.entries()){
    assert.equal(box.id,keys[i])
    assert.deepEqual([box.width,box.height],[size,size])
    assert.deepEqual(box.centre,[rect.x+i%10*40+20,rect.y+Math.floor(i/10)*40+20])
  }
  for(const top of rect.height===320?[0]:[0,80]){
    await locator.evaluate((n,t)=>n.scrollTop=t,top)
    assert.equal(await locator.evaluate(n=>n.scrollTop),top)
    const shot=await loadImage(await page.screenshot({clip:rect}))
    assert.equal(shot.width,400);assert.equal(shot.height,rect.height)
    ctx.drawImage(shot,0,top)
  }
  await locator.evaluate(n=>n.scrollTop=0)
  writeFileSync(file+'.png',canvas.toBuffer('image/png'))
  const pixels=ctx.getImageData(0,0,400,320)
  const data=pixels.data
  const base=style==='standard'?[25,33,35]:[0,0,0]
  const cue=style==='standard'?[255,207,54]:[255,255,255]
  for(let i=0;i<keys.length;i++){
    const x=i%10*40+20-size/2,y=Math.floor(i/10)*40+20-size/2
    const at=(u,v)=>Array.from(ctx.getImageData(x+u,y+v,1,1).data.slice(0,3))
    assert.deepEqual(at(0,size/2),base,keys[i])
    if(selected){
      assert.deepEqual(at(0,0),cue,keys[i])
      assert.deepEqual(at(size-1,size-1),cue,keys[i])
    }
  }
  for(let i=0;i<data.length;i+=4){
    const grey=Math.round(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])
    data[i]=data[i+1]=data[i+2]=grey
  }
  ctx.putImageData(pixels,0,0)
  const greySheet=canvas.toBuffer('image/png')
  writeFileSync(file+'-grey.png',greySheet)
  if(size!==16)return state
  const masks=keys.map((key,i)=>{
    const {data}=ctx.getImageData(i%10*40+12,Math.floor(i/10)*40+12,16,16)
    const grey=data.filter((_,j)=>j%4===0)
    if(selected){
      for(const j of [0,1,16,255,254,239])assert(grey[j]>=180,key+' missing corner '+j)
      for(const j of [34,221])assert(grey[j]<128,key+' missing separator '+j)
    }
    const m=mask(grey)
    assert(m.on.length>=24&&m.on.length<=150&&m.block,key+' '+m.on.length)
    return m
  })
  if(!selected){
    const {closest,comparisons}=compare(masks)
    assert.equal(comparisons,28440)
    assert(closest.score>=16,JSON.stringify(closest))
    state.masks=masks.map(m=>m.on)
    state.comparisons=comparisons
    state.closest={...closest,keys:[keys[closest.i],keys[closest.j]]}
  }
  return state
}
