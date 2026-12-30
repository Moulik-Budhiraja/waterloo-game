import {engineering} from './street.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export async function flight(page,dir,save){
  save('engineering',await page.evaluate(engineering))
  const g=await page.evaluate(()=>{walk.render();return walk.renderer.domElement.toDataURL().split(',')[1]})
  writeFileSync(dir+'/G.png',Buffer.from(g,'base64'))
  const entrance=await page.evaluate(()=>{
    const c=walk.chase.camera,old=c.clone()
    const result=[]
    try{
      for(const d of [30,10,60]){
        c.position.set(165.261522494-d*.4762339613,7.72,-351.682830551-d*.8793186078)
        c.lookAt(165.261522494,7.72,-351.682830551)
        walk.gfx.sky.position.copy(c.position)
        walk.render()
        result.push(walk.renderer.domElement.toDataURL().split(',')[1])
      }
    }finally{c.copy(old);walk.gfx.sky.position.copy(c.position);walk.render()}
    return result
  })
  entrance.forEach((png,i)=>writeFileSync(dir+'/entrance-'+i+'.png',Buffer.from(png,'base64')))
  await page.evaluate(()=>{
    const raf=requestAnimationFrame.bind(window)
    let t=0
    window.requestAnimationFrame=fn=>raf(()=>fn(t+=65))
  })
  const failures=[]
  for(const mode of ['hold','reject','late','retry','reduced']){
    if(mode==='reject'||mode==='reduced')await page.evaluate(engineering)
    if(mode==='reduced')await page.emulateMedia({reducedMotion:'reduce'})
    console.log('starting flight',mode)
    const result=await page.evaluate(async mode=>{
      const w=walk,r=w.renderer,c=w.chase.camera,s=detailQA.stream
      const target={x:17.65,z:66.70,yaw:2.45,pitch:.38}
      const apex=370+.16*Math.hypot(w.p.x-target.x,w.p.z-target.z)
      const frames=[],prepare=s.prepare,gl=r.getContext()
      const gate=Promise.withResolvers()
      let ticket,overhead=false,delay=0,early=false,late=false
      let held=false,disposed=0,published=0
      const remove=s.register({id:'flight-test',layer:'detail',async stage(page,signal,local){
        const block=!!local.target&&!held&&['hold','reject','late'].includes(mode)
        if(block){held=true;await gate.promise}
        return {publish(){if(block)published++},rollback(){},snapshot(){},dispose(){if(block)disposed++}}
      }})
      s.prepare=function(q,reason){
        const job=prepare.call(this,q,reason)
        if(reason==='flight'&&!ticket)ticket=job
        return job
      }
      detailQA.flight((mix,ground,restore)=>{
        const matrix=c.matrixWorld.toArray()
        const shot={matrix,mix,projection:c.projectionMatrix.toArray(),
          pass:mix===0?'ground':mix===1?'overview':'blend'}
        if(mode==='hold'){
          const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
          shot.white=data.every(x=>x===255)
          shot.png=r.domElement.toDataURL().split(',')[1]
          const ref=new Uint8Array(data.length)
          courtDetail.full=true
          try{
            ground()
            gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,ref)
            if(gl.getError())throw Error('Flight read failed')
            if(!matrix.every((x,i)=>x===c.matrixWorld.elements[i])||
              !shot.projection.every((x,i)=>x===c.projectionMatrix.elements[i]))throw Error('Reference camera moved')
            let max=0,worst=0,alpha=0,errors=0
            for(let i=0;i<data.length;i++){
              const d=Math.abs(ref[i]-data[i])
              if(d>1)errors++
              if((i&3)===3&&d)alpha++
              if(d>max){max=d;worst=i}
            }
            const pixel=worst>>>2
            Object.assign(shot,{max,worst,errors,alpha,x:pixel%gl.drawingBufferWidth,
              y:gl.drawingBufferHeight-1-Math.floor(pixel/gl.drawingBufferWidth),channel:'RGBA'[worst&3],
              values:[ref[worst],data[worst]]})
            if((max>1||alpha)&&!frames.some(f=>f.pass===shot.pass&&(f.max>1||f.alpha)))shot.reference=r.domElement.toDataURL().split(',')[1]
          }finally{courtDetail.full=false;restore()}
          // The normal restore already redrew the automatic pass. Compare
          // it too, so time-dependent differences cannot masquerade as LOD.
          if(shot.pass==='ground'&&(shot.max>1||shot.alpha)){
            gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,ref)
            if(gl.getError())throw Error('Flight restore read failed')
            let repeat=0
            for(let i=0;i<data.length;i++)repeat=Math.max(repeat,Math.abs(ref[i]-data[i]))
            shot.repeat=repeat
          }
        }
        frames.push(shot)
        if(overhead&&!delay&&c.position.y<apex-.001)early=true
        if(!overhead&&Math.abs(c.position.y-apex)<.001&&Math.abs(c.position.x-target.x)<.001){
          overhead=true
          const start=performance.now()
          setTimeout(()=>{
            delay=performance.now()-start
            if(mode==='reject')gate.reject(Error('Destination rejected'))
            else if(mode==='late'){
              ticket.cancel()
              setTimeout(gate.resolve,10)
              late=true
            }else gate.resolve()
          },mode==='hold'?2820:0)
        }
      })
      try{
        await w.travel(0,target)
        if(late){await ticket.ready.catch(()=>{});await new Promise(done=>setTimeout(done,50))}
        window.flightShots=frames
        return {mode,apex,delay,early,late,held,disposed,published,frames:frames.map(({png,reference,...data})=>data),
          x:w.p.x,y:w.p.y,z:w.p.z,overlay:document.body.classList.contains('flying')||!!w.site.railFlight||!!document.body.style.getPropertyValue('--mist')}
      }finally{detailQA.flight();s.prepare=prepare;remove()}
    },mode)
    save(mode,result)
    if(mode==='hold')for(let i=0;i<result.frames.length;i++){
      const {png,reference}=await page.evaluate(i=>flightShots[i],i)
      if(reference)writeFileSync(dir+'/ground-'+i+'.png',Buffer.from(reference,'base64'))
      writeFileSync(dir+'/flight-'+i+'.png',Buffer.from(png,'base64'))
    }
    console.log(mode,result.frames.length,result.x,result.y,result.z,result.delay)
    if(mode==='hold'){
      const bad=result.frames.filter(f=>f.max>1||f.alpha)
      for(const pass of ['ground','blend','overview']){
        const frames=result.frames.filter(f=>f.pass===pass)
        console.log(pass,frames.filter(f=>f.max>1||f.alpha).length,'failed of',frames.length)
      }
      if(bad.length)failures.push(bad.length+' flight frames differ from live L0')
    }
    if(result.overlay||result.early||result.frames.some(f=>f.white))failures.push(mode+' overlay, early descent or white frame')
    if(mode==='late'&&!(result.late&&result.disposed===1&&result.published===0))failures.push('late cleanup')
    if(mode==='hold'&&!(result.delay>=2820&&result.published===1))failures.push('hold or publish')
    const failed=['reject','late'].includes(mode)
    const expected=failed?[153.918780562,6.002,-369.626498451]:[17.65,5.6905,66.70]
    if(![result.x,result.y,result.z].every((x,i)=>Math.abs(x-expected[i])<.001))failures.push(mode+' landing')
    if(mode==='reject'&&!result.held)failures.push('rejection never staged')
    if((result.frames.length===0)!==(mode==='reduced'))failures.push(mode+' flight count')
  }
  save('flight-errors',failures)
  assert.deepEqual(failures,[])
}
