import {writeFileSync,copyFileSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

export async function inspect(page,root,out,photos){
  await build({entryPoints:['src/things/art-reference-set/probe.ts'],bundle:true,format:'esm',outfile:root+'/inspection.js',preserveSymlinks:true})
  const ids=['bench','light','stop','bay','sedan','person']
  for(const id of ids)copyFileSync(photos+'/candidate-'+id+'.png',root+'/candidate-'+id+'.png')
  const records=[]
  await page.evaluate(async()=>{
    await window.artInspection.prepare({},312)
    window.probe=window.artInspection.probe
  })
  try{
    const control=await page.evaluate(async()=>{
      walk.chase.distance=7.2
      if(!await walk.go(17.48,67.57,2.97,.48))throw Error('Wide control pose')
      walk.update(0,true)
      walk.render()
      const meshes=['BackedTimber','BackedFrameyellow'].map(name=>{
        const m=walk.site.furniture.pools.get(name).mesh.clone()
        m.count=1
        m.setMatrixAt(0,m.matrix.clone().identity())
        m.frustumCulled=false
        return m
      })
      const counts=()=>[3,12,60,240].flatMap(r=>[0,1,2,3].map(i=>{
        const {calls,triangles}=probe.frame([0,.4,0],r,i)
        return [calls,triangles]
      }))
      const empty=counts()
      probe.scene.add(...meshes)
      const positive=counts()
      probe.scene.remove(...meshes)
      for(const m of meshes)m.dispose()
      return {empty,positive}
    })
    console.log('control',control.empty[0],control.positive[0])
    assert(control.empty.every(([c,t])=>!c&&!t))
    assert(control.positive.every(([c,t])=>c===2&&t===2558))
    for(const name of [...ids,'lit']){
      const result=await page.evaluate(async name=>{
        const lit=name==='lit',id=lit?'light':name
        async function chase(distance,yaw,pitch){
          walk.chase.distance=distance
          if(!await walk.go(17.48,67.57,yaw,pitch))throw Error('Lost court pose')
          walk.update(0,true)
          walk.render()
        }
        await chase(2.7,1.2,.32)
        const request=probe.inspect(id,false,lit)
        await window.artInspection.ready('referenceReady')
        const model=await request
        const views=[],frames=[],pairs=[],saved=[]
        for(const radius of [3,12,60,240])for(let i=0;i<4;i++){
          if(i===0&&radius===12)await chase(7.2,2.97,.48)
          if(i===0&&radius===60)await chase(4.85,1.73,.35)
          const {calls,triangles,pixels,extent}=probe.frame(model.center,radius,i)
          const canvas=document.createElement('canvas')
          canvas.width=1280;canvas.height=800
          const context=canvas.getContext('2d'),image=context.createImageData(1280,800)
          for(let y=0;y<800;y++)image.data.set(pixels.subarray(y*5120,(y+1)*5120),(799-y)*5120)
          context.putImageData(image,0,0)
          frames.push(canvas.toDataURL().split(',')[1])
          views.push({radius,i,calls,triangles,extent})
          if(radius>=60)saved.push(pixels)
        }
        const reduced=await probe.inspect(id,true,lit)
        function compare({radius,i,triangles:full,calls,extent},ref,limit){
          const {pixels,triangles}=probe.frame(model.center,radius,i)
          let max=0,changed=0
          for(let j=0;j<pixels.length;j+=4){
            let delta=0
            for(let c=0;c<4;c++)delta=Math.max(delta,Math.abs(pixels[j+c]-ref[j+c]))
            if(delta>1)changed++
            max=Math.max(max,delta)
          }
          const selected=probe.select(extent,limit,!changed,full,triangles,calls)
          return {radius,i,full,triangles,max,changed,extent,limit,selected}
        }
        for(const view of views.slice(8))pairs.push(compare(view,saved.shift(),view.extent))
        const edges=[]
        for(const offset of [-.001,.001]){
          await probe.inspect(id,false,lit)
          for(const view of views.slice(8))saved.push(probe.frame(model.center,view.radius+offset,view.i))
          await probe.inspect(id,true,lit)
          for(const view of views.slice(8)){
            const {pixels,extent}=saved.shift()
            edges.push(compare({...view,radius:view.radius+offset,extent},pixels,view.extent))
          }
        }
        probe.cancel()
        const fallback=await probe.inspect(id,false,lit,undefined,'',true)
        probe.cancel()
        walk.render()
        return {model,reduced,views,pairs,edges,frames,fallback}
      },name)
      const {frames,...data}=result
      frames.forEach((png,i)=>writeFileSync(out+'/'+name+'-'+i+'.png',Buffer.from(png,'base64')))
      console.log(name,data.views[0],data.pairs[0],Math.max(...data.pairs.map(p=>p.max)))
      assert.equal(data.fallback.compressed,false)
      assert(data.fallback.bytes<=67108860)
      assert(data.model.bytes<=(data.model.compressed?16777296:67108860))
      records.push({name,...data})
      writeFileSync(out+'/results.json',JSON.stringify({control,records},null,2))
    }
    const recovery=await page.evaluate(async()=>{
      const before={camera:walk.chase.camera.position.toArray(),foot:walk.info().y,count:walk.site.furniture.items.length,
        prompt:document.body.innerText.includes('Sit down')}
      let resume,decoded
      const atDecode=new Promise(r=>decoded=r)
      const hold=new Promise(r=>resume=r)
      const late=probe.inspect('bench',false,false,hold,'',false,decoded).catch(()=>null)
      await Promise.race([atDecode,late.then(()=>{throw Error('Bench did not reach decode')})])
      await new Promise(r=>setTimeout(r,250))
      probe.cancel()
      const next=probe.inspect('stop')
      await new Promise(r=>setTimeout(r,250))
      resume()
      await Promise.all([late,next])
      const current=probe.counters(),faults=[]
      for(const fault of ['photo','file','normal']){
        try{await probe.inspect('stop',false,false,undefined,fault)}
        catch{faults.push(probe.counters())}
        await probe.inspect('stop')
        if(probe.counters().handles!==1||probe.counters().ready!=='stop')throw Error('Failed retry '+fault)
      }
      const fallback=await probe.inspect('stop',false,false,undefined,'',true)
      probe.close()
      walk.render()
      const after={camera:walk.chase.camera.position.toArray(),foot:walk.info().y,count:walk.site.furniture.items.length,
        prompt:document.body.innerText.includes('Sit down')}
      return {current,faults,fallback,closed:probe.counters(),before,after}
    })
    writeFileSync(out+'/recovery.json',JSON.stringify(recovery,null,2))
    assert.equal(recovery.current.ready,'stop')
    assert.equal(recovery.current.handles,1)
    assert.deepEqual(recovery.before,recovery.after)
    assert.equal(recovery.closed.handles,0)
    assert.equal(recovery.closed.allocations,0)
    assert.equal(recovery.closed.failures,3)
    assert.equal(recovery.faults.length,3)
    assert(recovery.faults.every((f,i)=>!f.handles&&!f.allocations&&f.failures===i+1))
    assert(records.every(r=>[...r.pairs,...r.edges].every(p=>p.max<=1&&p.triangles<p.full)))
  }finally{await page.evaluate(()=>{window.artInspection.dispose();delete window.probe})}
}
