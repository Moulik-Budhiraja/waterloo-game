import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'

export async function rhythm({page,out,pass,frame,traces,near,n}){
  const open=(count,ongoing=true)=>page.evaluate(([count,ongoing,reverse])=>motionCourt.group.open(count,ongoing,reverse),[count,ongoing,!!pass])
  const show=i=>page.evaluate(i=>motionCourt.reset(undefined,false,i),i)
  const advance=t=>page.evaluate(t=>motionCourt.advanceTo(t),t)
  const close=async()=>assert.deepEqual(await page.evaluate(()=>{motionCourt.dispose();return motionCourt.group.close()}),{leases:0,loads:0})
  const compare=(a,b)=>a.flat().forEach((v,i)=>near(v,b.flat()[i],.00001))
  await page.evaluate(async()=>{await motionCourt.reset();motionCourt.dispose()})
  if(n===5){
    const slots=await open(100)
    for(const [i,s] of slots.entries()){
      assert.equal(s.slot,i);assert.equal(s.phase*.4,i*.003125)
      assert(s.key.endsWith('-'+'abcd'[i%4]+'/solo'))
    }
    assert.equal(new Set(slots.map(s=>s.rate)).size,100)
    const runs=await page.evaluate(async()=>{
      const sheets={},runs=[]
      for(let i=0;i<100;i++){
        await motionCourt.reset(undefined,false,i)
        const run=[]
        for(const t of [0,.2,.4]){
          const f=motionCourt.advanceTo(t)
          if(f.closed||!f.results.every(r=>r.status==='fit'))throw Error('fit '+i)
          run.push(f)
          for(const view of ['C','W']){
            const camera=walk.chase.camera
            camera.copy(original)
            if(view==='W'){camera.position.set(23,10,62);camera.lookAt(16,6.5,68)}
            camera.updateMatrixWorld();walk.render()
            const key=view+Math.round(10*t)
            if(!sheets[key]){
              const canvas=document.createElement('canvas')
              canvas.width=3600;canvas.height=2250
              sheets[key]=canvas.getContext('2d')
            }
            sheets[key].drawImage(walk.renderer.domElement,i%10*360,Math.floor(i/10)*225,360,225)
          }
        }
        runs.push(run)
      }
      window.sheets=sheets
      return runs
    })
    assert.equal(new Set(runs.map(run=>JSON.stringify(run.map(f=>f.matrices)))).size,100)
    if(pass)assert.deepEqual(runs,traces.runs)
    else Object.assign(traces,{runs,slots})
    for(const name of ['C0','W0','C2','W2','C4','W4']){
      const data=Buffer.from(await page.evaluate(k=>sheets[k].canvas.toDataURL('image/jpeg',.95).split(',')[1],name),'base64')
      const path=out+'/'+name+'.jpg'
      if(pass)assert(data.equals(readFileSync(path)),name)
      else writeFileSync(path,data)
    }
    await page.evaluate(()=>delete window.sheets)
    await show(37);await advance(.2);await frame(pass+'-p037','CWS')
    await advance(.5)
    const record=await page.evaluate(()=>motionCourt.save())
    assert.equal(record.slot,37)
    const live=await advance(.9)
    await page.evaluate(()=>motionCourt.dispose())
    const restored=await page.evaluate(r=>motionCourt.reset(undefined,false,37,{...r,elapsed:.9}),record)
    compare(live.matrices,restored.matrices);assert(!restored.events.length)
    await close()
    const overflow=await open(129)
    assert.deepEqual(overflow.slice(0,100),slots)
    assert.equal(overflow[127].slot,127);assert.equal(overflow[128].block,1);assert.equal(overflow[128].slot,0)
    await close()
    await open(100,false)
    const peaks=await page.evaluate(()=>motionCourt.group.peaks())
    assert.equal(new Set(peaks).size,100)
    for(let i=0;i<100;i++){
      near(peaks[i],[.05,.08,.12,.15][i%4]+.02*(i/127-.5),1e-9)
      await show(i)
      const f=await advance(.4)
      assert.deepEqual(f.events.filter(e=>e.type==='marker').map(e=>e.time),[.2,.4])
    }
    traces.peaks=peaks
  }else if(n===6)await streaming({page,open,show,close,advance,compare,frame,pass,traces})
  else await costs({page,open,close,advance,frame,pass,traces})
  await close()
}

async function streaming({page,open,show,close,advance,compare,frame,pass,traces}){
  for(const [i,width] of [.285,.30,.36].entries()){
    await page.evaluate(()=>motionCourt.reset())
    for(const [j,age] of [215,216,779,780].entries()){
      await advance(j*.4)
      const cell=await page.evaluate(([age,width])=>motionCourt.bin(age,width),[age,width])
      assert.equal(cell,['youth','adult','adult','older'][j]+'-'+['narrow','regular','broad'][i]+'-a')
    }
  }
  await open(38)
  await show(37)
  await advance(.2)
  const live=await advance(.4)
  await show(37);await advance(.2)
  const record=await page.evaluate(()=>{const r=motionCourt.save();motionCourt.detach();return r})
  await page.evaluate(()=>motionCourt.bind())
  const restored=await page.evaluate(r=>motionCourt.reset(undefined,false,37,{...r,elapsed:.4}),record)
  compare(live.matrices,restored.matrices)
  assert(!restored.events.length)
  await frame(pass+'-restored','CW')
  await show(37);await advance(.2)
  await page.evaluate(()=>motionCourt.detach())
  await close()
  await page.evaluate(()=>motionCourt.bind())
  await frame(pass+'-base','CW')
  assert.deepEqual(await page.evaluate(()=>motionCourt.resources()),{leases:0,loads:0})
  await page.evaluate(()=>motionCourt.reset())
  const pixels=[]
  for(let i=0;i<=12;i++){
    await advance(i/30)
    await frame(pass+'-review'+i,'CW')
    pixels.push(await page.evaluate(()=>{
      const {avatar,chase:{camera},renderer}=walk
      const ctx=document.createElement('canvas')
      ctx.width=1440;ctx.height=900
      const c=ctx.getContext('2d',{willReadFrequently:true})
      function read(visible){
        avatar.group.visible=visible
        walk.render()
        c.drawImage(renderer.domElement,0,0)
        return c.getImageData(0,0,1440,900).data
      }
      return ['C','W'].map(v=>{
        camera.copy(original)
        if(v==='W'){camera.position.set(23,10,62);camera.lookAt(16,6.5,68)}
        camera.updateMatrixWorld()
        const full=read(true),empty=read(false),fallback=read(true)
        let coverage=0,changed=0,max=0
        for(let j=0;j<full.length;j+=4){
          let a=false,b=false
          for(let k=j;k<j+3;k++){
            a||=full[k]!==empty[k];b||=fallback[k]!==empty[k]
            max=Math.max(max,Math.abs(full[k]-fallback[k]))
          }
          coverage+=Number(a);changed+=Number(a!==b)
        }
        return {v,coverage,changed,max}
      })
    }))
  }
  for(const p of pixels.flat())assert(p.coverage>0&&!p.changed&&p.max<=2,JSON.stringify(p))
  traces.pixels=pixels
}

async function costs({page,open,close,advance,frame,pass,traces}){
  await page.evaluate(()=>motionCourt.cycles())
  const draws=[],idle=[]
  for(const t of [0,.2])for(const v of ['C','W']){
    await page.evaluate(()=>motionCourt.reset())
    await advance(t)
    await frame(pass+'-cost'+t,v)
    const pair=await page.evaluate(()=>{
      const {avatar,renderer}=walk
      const read=()=>{
        walk.render()
        const {calls,triangles}=walk.info()
        return {calls,triangles,textures:renderer.info.memory.textures,
          pose:Object.values(avatar.bones).map(b=>b.matrixWorld.toArray())}
      }
      read()
      const a=read()
      motionCourt.dispose()
      return [a,read()]
    })
    assert.deepEqual(pair[0],pair[1])
    const {pose,...counts}=pair[0]
    draws.push({v,t,...counts})
  }
  for(const v of ['C','W'])for(const installed of [false,true]){
    await page.evaluate(async yes=>{
      if(yes){await motionCourt.reset();motionCourt.dispose()}
      else motionCourt.unload()
      walk.characterCourt.resetCourt(1,'speed')
    },installed)
    await frame(pass+'-idle'+installed,v)
    const times=await page.evaluate(()=>{
      const {avatar:a,phys}=walk
      a.feet.support=undefined;a.feet.reset()
      const input={x:17.65,y:5.6905,z:66.7,heading:2.45,grounded:true,moving:1,running:0,land:0,vy:0,phase:0,elapsed:0}
      const floor=(x,z)=>phys.height(x,z)
      return Array.from({length:35},(_,i)=>{
        const start=performance.now()
        for(let k=0;k<1000;k++){
          input.elapsed=(i*1000+k)/60;input.phase=2*Math.PI*(k%60)/60
          a.pose(input,floor,true);a.group.updateWorldMatrix(true,true)
        }
        return performance.now()-start
      })
    })
    idle.push({v,installed,times,p95:times.slice(5).sort((a,b)=>a-b)[28]})
  }
  await open(100)
  const sample=await page.evaluate(()=>motionCourt.group.measure())
  assert(Number.isFinite(sample.sum)&&sample.p95<=100,JSON.stringify(sample))
  if(pass)assert.equal(sample.sum,traces.cost0.sample.sum)
  traces['cost'+pass]={sample,draws,idle}
  await close()
}
