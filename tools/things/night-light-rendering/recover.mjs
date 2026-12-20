import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Keep the player at tick zero. Capture both sides of the transient material
// refresh so a clean settled draw cannot hide a regression on restoration.
export async function recover(page,id,out,errors,device){
  const {first,settled,...state}=await page.evaluate(async id=>{
    const {renderer,gfx}=walk,canvas=renderer.domElement,gl=renderer.getContext()
    const event=name=>new Promise((resolve,reject)=>{
      const timeout=realTimers[0].call(window,()=>reject(Error('Timeout '+name)),30000)
      canvas.addEventListener(name,()=>{realTimers[1].call(window,timeout);resolve()},{once:true})
    })
    const read=()=>{
      const v=capture.observe(0).observations[id]
      if(v)return {instant:v.instant,twilight:v.twilight,count:v.count,power:v.power,bindings:v.costs.bindings,points:v.costs.points}
    }
    const before=read(),initial=gl.getError()
    const down=event('webglcontextlost')
    renderer.forceContextLoss()
    await down
    if(read()||gfx.air.transport)throw Error('Night light binding survived context loss')
    await new Promise(resolve=>realTimers[0].call(window,resolve,150))
    const up=event('webglcontextrestored')
    renderer.forceContextRestore()
    await up
    const restored=gl.getError(),rebound=read()
    // Attribute first-update errors to a particular operation. Retain the
    // original code even when a diagnostic read clears the error flag.
    const copy=renderer.copyTextureToTexture,uploads=[]
    renderer.copyTextureToTexture=function(...args){
      const prior=gl.getError()
      const result=copy.apply(this,args)
      uploads.push({prior,copy:gl.getError(),width:args[0].image.width})
      return result
    }
    try{walk.update(0,true)}finally{renderer.copyTextureToTexture=copy}
    const tail=gl.getError()
    const applied=uploads.flatMap(u=>[u.prior,u.copy]).find(Boolean)||tail
    walk.render()
    const firstDraw=gl.getError(),first=canvas.toDataURL().split(',')[1]
    await walk.skyQA.settled()
    walk.update(0,true)
    await capture.ready([id+'/applied'])
    walk.render()
    const clean=gl.getError(),settled=canvas.toDataURL().split(',')[1]
    walk.render()
    return {before,rebound,after:read(),first,settled,uploads,tail,
      gl:{initial,restored,applied,firstDraw,settled:clean,repeat:gl.getError()}}
  },id)
  writeFileSync(join(out,device+'-context-first.png'),Buffer.from(first,'base64'))
  writeFileSync(join(out,device+'-context-settled.png'),Buffer.from(settled,'base64'))
  writeFileSync(join(out,device+'-context-recovery.json'),JSON.stringify(state))
  console.log('GL recovery',state)
  assert.deepEqual(errors,['Error: Lost WebGL context'])
  errors.length=0
  const {applied,firstDraw,...clean}=state.gl
  assert.deepEqual(clean,{initial:0,restored:0,settled:0,repeat:0})
  // The same run on the pre-binding game reports INVALID_OPERATION while
  // reapplying and INVALID_VALUE on first draw. Keep both visible in logs.
  assert(state.uploads.every(u=>u.copy===0))
  assert(applied===0||applied===0x0502)
  assert(firstDraw===0||firstDraw===0x0501)
  assert.equal(state.before.bindings,1)
  assert.deepEqual(state.rebound,state.before)
  assert.deepEqual(state.after,state.before)
}
