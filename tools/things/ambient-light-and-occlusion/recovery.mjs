import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Force the same interruption with the legacy view and the bound view.
// Preserve first-frame errors separately from the settled readback.
export async function recovery(page,out,errors){
  for(const mode of ['legacy','active']){
    const {first,settled,...record}=await page.evaluate(async mode=>{
      const {renderer}=walk,canvas=renderer.domElement,gl=renderer.getContext()
      const wait=name=>new Promise((resolve,reject)=>{
        const timer=realTimers[0].call(window,()=>reject(Error('Missing '+name)),30000)
        canvas.addEventListener(name,()=>{realTimers[1].call(window,timer);resolve()},{once:true})
      })
      // Interrupt an in-flight page refresh on the bound path. This must
      // discard its late publication even if the context returns first.
      ambientQA.prepare({mode,retry:mode==='active'})
      walk.render()
      const before=ambientQA.observe(),initial=gl.getError()
      if(mode==='active'&&!before.pending)throw Error('No in-flight refresh')
      const down=wait('webglcontextlost')
      renderer.forceContextLoss()
      await down
      const lost=ambientQA.observe()
      await new Promise(resolve=>realTimers[0].call(window,resolve,150))
      const up=wait('webglcontextrestored')
      renderer.forceContextRestore()
      await up
      const restored=gl.getError()
      walk.update(0,true)
      const update=gl.getError()
      walk.render()
      const firstDraw=gl.getError(),first=canvas.toDataURL().split(',')[1]
      await walk.skyQA.settled()
      walk.update(0,true)
      await capture.ready(['time-of-day-lighting/applied','ambient-light-and-occlusion/applied'])
      walk.render()
      const clean=gl.getError(),settled=canvas.toDataURL().split(',')[1]
      walk.render()
      return {mode,before,lost,after:ambientQA.observe(),first,settled,
        codes:{initial,restored,update,firstDraw,settled:clean,repeat:gl.getError()}}
    },mode)
    for(const [phase,data] of Object.entries({first,settled}))
      writeFileSync(join(out,mode+'-'+phase+'.png'),Buffer.from(data,'base64'))
    writeFileSync(join(out,mode+'-recovery.json'),JSON.stringify(record,null,2))
    console.log('Context recovery',mode,record.codes)
    assert.equal(record.lost.bytes,0)
    assert.equal(record.lost.bindings,0)
    if(mode==='active')assert(record.after.bytes&&record.after.bindings&&!record.after.failure)
    assert(!record.codes.settled&&!record.codes.repeat)
    assert(errors.every(s=>s==='Error: Lost WebGL context'))
    errors.length=0
  }
}
