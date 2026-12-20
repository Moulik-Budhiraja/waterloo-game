import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function grid({page,save,snap,reset,advance,out}){
  const timing=async loaded=>{
    await reset('F')
    return page.evaluate(loaded=>{
      const l=walk.bodyLab
      l.traceSteps(false)
      if(loaded)l.grid()
      const initial=walk.p.elapsed,batches=[]
      let faults=0,impacts=0,peak=0
      l.service.on('fault',()=>faults++)
      l.service.on('impact',()=>impacts++)
      const start=l.service.states()
      for(let i=0;i<21;i++){
        if(loaded&&i&&i%2===0)l.grid()
        const t=wallClock()
        for(let j=0;j<30;j++)walk.update(1/60)
        if(i)batches.push((wallClock()-t)/30)
        const states=l.service.states()
        if(states.length!==(loaded?76:0)||states.some(b=>b.mode!=='awake'&&b.mode!=='sleeping'))throw Error('lost bodies')
        if(loaded&&i===20)for(const b of states){
          const hits=l.service.overlap({kind:'sphere',radius:.001},b,{owner:b.owner})
          const hit=hits.find(hit=>hit.body.id===b.id&&hit.body.generation===b.generation)
          if(!hit||!l.service.read(hit.body))throw Error('unqueryable '+b.owner+'/'+b.id)
        }
        for(const b of states)peak=Math.max(peak,Math.hypot(...b.spin))
      }
      const sorted=batches.slice().sort((a,b)=>a-b)
      return {median:sorted[9],p95:sorted[18],batches,tick:l.tick,elapsed:walk.p.elapsed-initial,
        count:start.length,kg:start.reduce((n,b)=>n+b.mass,0),impacts,faults,peak}
    },loaded)
  }
  const empty=await timing(false)
  save('empty',empty)
  const cdp=process.argv.includes('--cpu')?await page.context().newCDPSession(page):undefined
  if(cdp){
    await cdp.send('Profiler.enable')
    await cdp.send('Profiler.start')
  }
  const loaded=await timing(true)
  if(cdp){
    const {profile}=await cdp.send('Profiler.stop')
    writeFileSync(resolve(out,'grid.cpuprofile'),JSON.stringify(profile))
    await cdp.detach()
  }
  save('grid',loaded)
  for(const t of [empty,loaded]){
    assert.equal(t.tick,1260);assert(Math.abs(t.elapsed-10.5)<1e-8);assert.equal(t.faults,0)
  }
  assert.equal(loaded.kg,316)
  const increase=loaded.p95-empty.p95
  save('budget',{increase,pass:increase<=3})
  const budget=()=>assert(increase<=3,'p95 increase '+increase.toFixed(3)+' ms exceeds 3 ms')
  if(process.argv.includes('--metrics'))return budget()
  await reset('F')
  await page.evaluate(()=>walk.bodyLab.grid())
  await advance(.25)
  await snap('normal','normal')
  const result=await page.evaluate(()=>{
    const ground=walk.plan.terrain.surfaces,detail=window.courtDetail
    const gl=walk.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const draw=full=>{
      ground.full=detail.full=full
      const image=walk.bodyLab.record('wide')
      const pixels=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      if(gl.isContextLost()||gl.getError())throw Error('WebGL read failed')
      return {image,pixels}
    }
    const a=draw(true),b=draw(false)
    let max=0,changed=0
    for(let i=0;i<a.pixels.length;i++)if(i%4!==3){
      const d=Math.abs(a.pixels[i]-b.pixels[i])
      max=Math.max(max,d)
      if(d)changed++
    }
    return {max,changed,w,h,full:a.image,reduced:b.image}
  })
  const {full,reduced,...difference}=result
  for(const [name,data] of Object.entries({full,reduced}))writeFileSync(resolve(out,name+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
  save('pixels',difference)
  assert(difference.max<=1)
  budget()
}
