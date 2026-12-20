import {strict as assert} from 'node:assert'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const percentile=a=>[...a].sort((a,b)=>a-b)[Math.ceil(a.length*.95)-1]

export async function migration({reset,advance,checked,edge,sample,dir}){
  const only=process.env.DOOR_CASES?.split(',')
  const selected=name=>!only||only.includes(name)
  const save=(name,value)=>writeFileSync(resolve(dir,name+'.json'),JSON.stringify(value,null,2))
  const stream=mode=>checked(mode=>walk.doorQA.stream(mode),mode)
  const start=async()=>{
    await edge(0,'w',true)
    return checked(()=>walk.doorQA.untilSensor())
  }
  if(selected('stream')){
    await reset('stream','slide')
    const t=await start()
    const first=await sample('approach',t,false)
    if(!process.env.DOOR_SMOKE){
      const pair=await checked(()=>walk.doorQA.capturePair(true))
      for(const [view,{image}] of Object.entries(pair)){
        const bytes=Buffer.from(image.split(',')[1],'base64')
        assert(bytes.length>20000)
        writeFileSync(resolve(dir,'arts-'+view+'.jpg'),bytes)
      }
    }
    const gone=await stream('unload')
    assert.equal(gone.bodies,0)
    await advance(t+.10)
    const back=await stream('restore')
    assert.equal(back.status,'live');assert.equal(back.bodies,4)
    await advance(t+.20)
    const late=await stream('late')
    assert.equal(late.retired,1);assert.equal(late.writes,0)
    assert.equal(late.generation,back.generation)
    const failed=await stream('fail')
    assert.equal(failed.status,'failed');assert.equal(failed.failed,2)
    const retry=await stream('retry')
    for(const stage of [late,failed,retry]){
      assert.equal(stage.bodies,4)
      assert.equal(stage.generation,back.generation)
      assert.equal(stage.providers,first.owners.providers)
    }
    assert.equal(retry.status,'live')
    save('stream',{t,gone,back,late,failed,retry})
    await edge(3.40,'w',false)
    const inside=await sample('inside',3.40,false)
    assert.equal(inside.inside,'AL')
    assert.equal(inside.trace.filter(e=>e.event==='ready').length,1)
    await edge(4.9,'s',true);await edge(8.4,'s',false)
    const out=await sample('outside',8.4,false)
    assert(!out.inside)
    assert.deepEqual(out.trace.filter(e=>e.event==='crossed').map(e=>e.side),[1,-1])
    console.log('Stream passed',JSON.stringify({t,gone,back,late,failed,retry}))
  }
  if(selected('timing')&&!process.env.DOOR_SKIP_TIMING){
    await reset('timing','plate')
    const pairs=[]
    for(let i=-5;i<20;i++){
      const pair=await checked(reverse=>{
        const gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
        function draw(active){
          const counts=walk.doorQA.fault(active?'restore':'unload')
          if(counts.bodies!==(active?4:0))throw Error('Unexpected binding count')
          const t=performance.now()
          walk.render()
          gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const ms=performance.now()-t,{calls,triangles,textures}=walk.info()
          if(gl.isContextLost())throw Error('Lost WebGL')
          return {ms,calls,triangles,textures,pixel:[...pixel]}
        }
        return reverse?[draw(true),draw(false)].reverse():[draw(false),draw(true)]
      },i%2!==0)
      if(i>=0)pairs.push(pair)
    }
    const [disabled,enabled]=[0,1].map(k=>percentile(pairs.map(p=>p[k].ms)))
    const differences=pairs.map(([a,b])=>b.ms-a.ms)
    const result={disabled,enabled,delta:enabled-disabled,pairedP95:percentile(differences),
      min:Math.min(...differences),max:Math.max(...differences),withinBudget:enabled-disabled<=2}
    console.log('Plate readback',JSON.stringify(result))
    save('render',{...result,pairs})
    for(const [off,on] of pairs){
      assert.equal(on.calls,off.calls)
      assert.equal(on.triangles,off.triangles)
      assert.equal(on.textures,off.textures)
    }
  }
  const details={}
  for(const pose of ['plate','push','pull','gate','slide','half']){
    if(!selected(pose))continue
    await reset('detail-'+pose,pose==='half'?'slide':pose)
    if(pose==='half'){
      const t=await start()
      const row=await advance(t+.40)
      assert(Math.abs(row.leaves[0].q-.5)<.012)
      await edge(t+.40,'w',false)
    }
    const comparison=await checked(()=>walk.doorQA.detail())
    for(const [angle,view] of Object.entries(comparison)){
      for(const mode of ['full','reduced']){
        const image=Buffer.from(view[mode].split(',')[1],'base64')
        assert(image.length>20000)
        writeFileSync(resolve(dir,pose+'-'+angle+'-'+mode+'.jpg'),image)
        delete view[mode]
      }
    }
    details[pose]=comparison
    console.log('Detail',pose,JSON.stringify(comparison))
    save('detail',details)
    for(const view of Object.values(comparison)){
      assert.equal(view.width,960)
      assert.equal(view.height,540)
      assert.equal(view.changed,0)
      assert(view.max<=1)
    }
  }
}
