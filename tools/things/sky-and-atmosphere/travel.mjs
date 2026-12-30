// Exercise the real travel path, then compare the sky in the recorded
// camera transforms with the simulation frozen. No changes to flight timing.
import assert from 'node:assert/strict'
export async function travel(page,output){
  for(const trial of ['short','interrupted','cancelled','long','reduced']){
    const short=trial==='short',reduced=trial==='reduced'
    await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'})
    const track=await page.evaluate(async trial=>{
      const q=walk.skyQA
      q.dispose()
      walk.waterloo.set({sky:'Clear',minute:780},true,false)
      if(!await walk.go(57.8,58.1,1.438,-.18))throw Error('Bad departure')
      walk.update(0,true);walk.render()
      const {renderer}=walk,render=renderer.render,direct=renderer.renderBufferDirect
      const cam=walk.chase.camera,frames=[]
      const dest=trial==='short'?{x:46.24,z:44.16,yaw:.644,pitch:.19}:{x:246.28,z:-244.24,yaw:-1.15,pitch:.19}
      let held=0,flight=false,current
      const handoffs=[]
      renderer.renderBufferDirect=function(c,s,g,m,o,group){
        const result=direct.call(this,c,s,g,m,o,group)
        if(current&&c===cam&&s.isScene&&!current.coefficients){
          const u=renderer.properties.get(m).uniforms
          if(u?.columnLight)current.coefficients=[...u.columnLight.value,...u.columnSun.value.toArray()]
        }
        return result
      }
      renderer.render=function(scene,c,...args){
        if(c===cam&&document.body.classList.contains('flying')&&scene.isScene){
          flight=true
          const e=cam.rotation.clone().setFromQuaternion(cam.quaternion,'YXZ')
          const pose=[...cam.position.toArray(),e.y,-e.x]
          current={pose,near:scene===walk.scene,instant:walk.environmentQA.current().instant,
            mist:+document.body.style.getPropertyValue('--mist'),table:q.resources().mode,
            sun:walk.gfx.air.toSun.value.toArray(),time:performance.now()}
          frames.push(current)
          const result=render.call(this,scene,c,...args)
          const prev=frames.at(-2)
          // Matching all eight spectral vectors and the sun gives the same
          // T and I on every common ray and range, including the nadir.
          if(current.near&&prev&&!prev.near&&pose.every((v,i)=>v===prev.pose[i])){
            const diff=current.coefficients.map((v,i)=>Math.abs(v-prev.coefficients[i]))
            handoffs.push({pose,max:Math.max(...diff)})
          }
          current=undefined
          return result
        }
        return render.call(this,scene,c,...args)
      }
      const gate=trial==='reduced'?null:q.gate(trial==='interrupted')
      try{
        const trip=walk.travel(0,{label:'test',...dest})
        if(trial==='long'){window.stale?.();delete window.stale}
        if(gate){
          await Promise.race([gate.ready,trip.then(()=>{throw Error('Missed gate')})])
          await new Promise(resolve=>setTimeout(resolve,1150))
          held=cam.position.y
          if(trial==='cancelled'){
            window.stale=gate.open
            const a=walk.controls.activity
            if(!a.cancel(a.read().action.token,'test interruption'))throw Error('Cancellation denied')
          }else gate.open()
        }
        await trip
      }finally{renderer.render=render;renderer.renderBufferDirect=direct}
      walk.update(0,true);walk.render()
      const cleanup=!document.body.classList.contains('flying')&&!document.body.style.getPropertyValue('--mist')
      return {frames,handoffs,held,flight,cleanup,position:[walk.p.x,walk.p.y,walk.p.z],anchor:q.stats().sun,
        light:walk.gfx.air.toSun.value.toArray(),status:q.resources(),error:renderer.getContext().getError()}
    },trial)
    output('trip-'+trial,track)
    console.log('trip',trial,track.frames.length,track.position,track.held)
    assert.ok(track.cleanup&&!track.error)
    assert.equal(track.flight,!reduced)
    if(trial==='long')assert.ok(track.handoffs.length>=2&&track.handoffs.every(h=>h.max===0))
    assert.ok(track.anchor.every((v,i)=>Math.abs(v-track.light[i])<1e-6))
    assert.ok(track.frames.every(f=>f.mist<=.42&&f.table==='table'))
    if(trial==='interrupted'||trial==='cancelled'){assert.ok(Math.abs(track.position[0]-57.8)<.01);continue}
    assert.ok(Math.abs(track.position[1]-(short?5.4864:7.54643))<.01)
    if(reduced)continue
    const height=short?202:427.004518782286
    assert.ok(Math.abs(track.held-height)<.01)
    const pairs=await page.evaluate(({frames,height})=>{
      const q=walk.skyQA,gl=walk.renderer.getContext()
      q.reset()
      const first=frames.findIndex(f=>f.pose[1]>=height-.001)
      const last=frames.findLastIndex(f=>f.pose[1]>=height-.001)
      const picks=new Set([0,first,Math.round((first+last)/2),last,frames.length-1])
      for(let i=1;i<frames.length;i++)if(frames[i].near!==frames[i-1].near){
        picks.add(i-1);picks.add(i)
      }
      for(const [start,end] of [[0,first],[frames.length-1,last]]){
        const base=frames[start].pose[1]
        for(const delta of [8.5,17,44.5,72,(height-base+72)/2]){
          let best=start
          for(let i=start;i!==end;i+=Math.sign(end-start)){
            if(Math.abs(frames[i].pose[1]-base-delta)<Math.abs(frames[best].pose[1]-base-delta))best=i
          }
          picks.add(best)
        }
      }
      const a=new Uint8Array(1280*720*4),b=a.slice()
      const pairs=[]
      for(const i of [...picks].sort((a,b)=>a-b)){
        q.pose(frames[i].pose)
        const row=[]
        for(const mode of ['full','automatic','constrained']){
          q.mode(mode);only()
          const dst=mode==='full'?a:b
          gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,dst)
          let max=0
          if(dst!==a)for(let p=0;p<a.length;p++)max=Math.max(max,Math.abs(a[p]-b[p]))
          row.push({mode,max,bytes:q.resources().bytes})
        }
        pairs.push({i,row})
      }
      q.dispose()
      return pairs
    },{frames:track.frames,height})
    output('sky-'+trial,{pairs})
    console.log('flight pairs',pairs.length,Math.max(...pairs.flatMap(p=>p.row.map(r=>r.max))))
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
}
