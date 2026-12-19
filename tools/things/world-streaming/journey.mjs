import {join} from 'node:path'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {start,settle,pair} from './scale.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'

async function flight(browser,url,out,whole){
  const {page,errors}=await start(browser,url)
  try{
    await settle(page,'A')
    await page.evaluate(async whole=>{
      const w=walk,s=w.streaming,c=w.chase.camera,r=w.renderer
      if(whole)s.reference(await (await fetch('/assets/campus.json')).json())
      const raf=requestAnimationFrame.bind(window)
      let t=0
      window.requestAnimationFrame=fn=>raf(()=>fn(t+=65))
      const draw=r.render.bind(r)
      window.framesQA=[]
      r.render=(scene,camera)=>{
        draw(scene,camera)
        if(!document.body.classList.contains('flying')||r.getRenderTarget())return
        const matrix=c.matrixWorld.toArray()
        const prev=framesQA.at(-1)
        const shot={matrix,projection:c.projectionMatrix.toArray(),png:r.domElement.toDataURL().split(',')[1]}
        if(prev&&matrix.every((v,i)=>v===prev.matrix[i]))framesQA.pop()
        framesQA.push(shot)
      }
      const gate=s.hold(false)
      window.trip=w.travel(9)
      await gate
    },whole)
    await page.waitForFunction(()=>document.body.classList.contains('flying')&&walk.chase.camera.position.y===545&&Math.abs(walk.chase.camera.position.x-1219.8)<.001)
    await page.evaluate(async()=>{
      const w=walk,c=w.chase.camera
      const n=framesQA.length
      await new Promise(resolve=>setTimeout(resolve,2000))
      if(c.position.y!==545||w.p.x!==57.8||n!==framesQA.length)throw Error('early descent')
      w.streaming.release();await trip
    })
    const state=await settle(page,'W',false)
    assert(!state.wet&&!state.blocked&&Math.hypot(state.x-1219.8,state.z-505.07,state.y+4.39645)<.001)
    assert(await page.evaluate(()=>!document.body.classList.contains('flying')&&!walk.site.railFlight&&!document.body.style.getPropertyValue('--mist')))
    const tag=whole?'whole':'flight'
    await pair(page,out,'W',tag)
    const frames=await page.evaluate(()=>framesQA.map(({png,...meta})=>meta))
    const heights=frames.map(f=>f.matrix[13])
    const descent=heights.slice(heights.lastIndexOf(545)+1)
    const end=descent.at(-1)
    // Synthetic 65 ms display intervals give 6, 5 and 8 callbacks.
    assert.equal(descent.length,19)
    assert(Math.abs(descent[5]-end-72)<.001&&Math.abs(descent[10]-end-17)<.001)
    assert(descent.every((y,i)=>!i||y<=descent[i-1]))
    console.log(tag,frames.length,state.x,state.y,state.z)
    writeFileSync(join(out,tag+'.json'),JSON.stringify(frames))
    for(let i=0;i<frames.length;i++){
      const bytes=Buffer.from(await page.evaluate(i=>framesQA[i].png,i),'base64')
      writeFileSync(join(out,tag+i+'.png'),bytes)
    }
    assert.deepEqual(errors,[])
    return frames
  }finally{await page.close()}
}
async function failures(browser,url,out){
  const {page,errors}=await start(browser,url,true)
  try{
    await page.emulateMedia({reducedMotion:'reduce'})
    for(const fault of ['http','key','version','stall']){
      await settle(page,'A')
      await page.evaluate(fault=>{
        const s=walk.streaming
        s.trace.length=0
        const timeout=AbortSignal.timeout.bind(AbortSignal)
        if(fault==='stall'){
          window.clocks=[]
          AbortSignal.timeout=ms=>{
            if(ms!==45000)return timeout(ms)
            const c=new AbortController()
            clocks.push({ms,c})
            return c.signal
          }
          window.tick=n=>{for(const a of clocks)if((a.ms-=n)<=0)a.c.abort(new DOMException('timeout','TimeoutError'))}
          window.restore=()=>AbortSignal.timeout=timeout
        }
      },fault)
      const path='**/4_1.json'
      let blocked
      const seen=new Promise(r=>blocked=r)
      await page.route(path,async r=>{
        if(fault==='http')return r.fulfill({status:404})
        if(fault==='stall'){blocked();return}
        const data=await (await r.fetch()).json()
        return r.fulfill({json:{...data,[fault]:'wrong'}})
      })
      await page.evaluate(()=>{window.trip=walk.travel(9)})
      if(fault==='stall'){
        await seen
        assert(await page.evaluate(()=>{tick(44999);return !walk.streaming.trace.some(e=>e.event==='failed')}))
        await page.evaluate(()=>{tick(1);restore()})
      }
      await page.evaluate(()=>trip)
      await page.unroute(path)
      const report=await page.evaluate(()=>({x:walk.p.x,fail:walk.streaming.trace.filter(e=>e.event==='failed').length,ready:walk.streaming.trace.filter(e=>e.event==='ready').length}))
      console.log(fault,report)
      assert.deepEqual(report,{x:57.8,fail:1,ready:0})
      await page.evaluate(async()=>{
        const held=walk.streaming.hold(false),trip=walk.travel(9)
        await held
        if(document.body.classList.contains('flying')||walk.p.x!==57.8)throw Error('reduced flight')
        walk.streaming.release();await trip
      })
      const state=await settle(page,'W',false)
      assert(!state.wet&&!state.blocked&&state.x===1219.8)
      await pair(page,out,'W',fault)
    }
    assert.deepEqual(errors.filter(e=>!e.includes('404')),[])
    await settle(page,'A')
    await page.evaluate(async()=>{
      const s=walk.streaming,held=s.hold(),ticket=s.prepare({x:1219.8,z:505.07})
      await held
      const transition=(type,persisted)=>window.dispatchEvent(new PageTransitionEvent(type,{persisted}))
      transition('pagehide',true);transition('pageshow',true)
      if(!walk.things.ready||s.stats().pages!==25)throw Error('resume')
      s.trace.length=0
      transition('pagehide',false);s.release()
      await ticket.staged.catch(()=>{})
      await s.drain()
      if(s.stats().pages||s.trace.some(e=>e.event==='ready'))throw Error('late publication')
    })
  }finally{await page.close()}
}
export async function journey(browser,url,root,out){
  await failures(browser,url,out)
  const frames=await flight(browser,url,out,false)
  const reference=await flight(browser,url,out,true)
  assert.equal(frames.length,reference.length)
  const ctx=createCanvas(960,540).getContext('2d')
  const pixels=async file=>{
    ctx.drawImage(await loadImage(readFileSync(join(out,file+'.png'))),0,0)
    return ctx.getImageData(0,0,960,540).data
  }
  for(let i=0;i<frames.length;i++){
    assert.deepEqual(frames[i],reference[i])
    const a=await pixels('flight'+i),b=await pixels('whole'+i)
    let max=0,min=255,high=0
    for(let j=0;j<a.length;j++)if(j%4!==3){
      max=Math.max(max,Math.abs(a[j]-b[j]));min=Math.min(min,a[j]);high=Math.max(high,a[j])
    }
    assert(max<=1&&high-min>10,'flight '+i+' difference '+max)
  }
}
