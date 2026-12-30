// Diagnostic only. A readback after each draw drains the queue, so the
// following update does not accidentally measure a previous GPU submission.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {select} from '../capture-harness/schema.mjs'
import {game} from '../performance-budget/session.mjs'

const out=resolve(process.argv[2]),id='night-light-rendering'
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
await game(out,async session=>{
  for(const phone of [false,true]){
    const diagnose=process.argv.includes('--diagnose')
    if(diagnose&&phone)continue
    const c=Object.assign(select('design/specs/capture-harness.md','quad'),{
      id:'night-ring-road',device:phone?'phone':'desktop',viewport:phone?[844,390]:[1280,720],
      when:'2026-06-21T23:00:00-04:00',pose:[280.32,-101.35,.67,.16],level:'ground',
      ticks:120,inputs:[],stills:[0],cameras:[{id:'close',type:'player'}]})
    c.wait.push('environment-state/published',id+'/applied')
    await session(c,'draw',async({page})=>{
      const stats=await page.evaluate(async({id,diagnose})=>{
        const {renderer,scene}=walk,gl=renderer.getContext(),pixel=new Uint8Array(4)
        const wait=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const lamps=scene.children.filter(o=>o.name==='Night light lenses')
        const u=lamps[0].material.uniforms
        const {costs}=capture.observe(0).observations[id]
        const meter=budgetMeter.costs.recordCosts(()=>{throw Error('Uncalibrated')},realNow)
        const rows=[],views=[]
        try{
          await sampleBoundary({tick:0,views:[]})
          walk.render();wait()
          meter.closeFrame()
          for(let tick=1;tick<=24;tick++){
            const t=realNow()
            __take.advance(tick)
            const update=realNow()-t,seed=__take.seed
            const owner=meter.closeFrame()[id]??0
            const start=realNow()
            walk.render()
            const submit=realNow()-start
            wait()
            rows.push({tick,update,owner,submit,drain:realNow()-start-submit})
            __take.seed=seed
          }
          const bins=['night','motion'].map(name=>{
            const field=u.nightData.value.image.data
            const [x,z,w,h]=u[name+'Grid'].value.toArray()
            const base=(name==='night'?0:u.motionOffset.value*256)+u[name+'Headers'].value
            const counts=Array.from({length:w*h},(_,i)=>field[(base+i)*4+1])
            const cell=u[name+'Cell'].value
            const near=counts.filter((v,i)=>Math.hypot(x+i%w*cell-280,z+Math.floor(i/w)*cell+101)<70)
            return {name,x,z,w,h,cell,near,max:Math.max(...counts)}
          })
          const enabled=u.nightEnabled.value
          const a=u.nightGrid.value.clone(),b=u.motionGrid.value.clone()
          for(let i=0;i<6;i++)for(const mode of (i%2?['control','fixed','motion','full']:['full','motion','fixed','control'])){
            u.nightEnabled.value=mode==='control'?0:enabled
            u.nightGrid.value.copy(a);u.motionGrid.value.copy(b)
            if(mode==='motion'||mode==='control')u.nightGrid.value.z=0
            if(mode==='fixed'||mode==='control')u.motionGrid.value.z=0
            lamps.forEach((o,j)=>o.visible=mode==='full'||(j?'motion':'fixed')===mode)
            const seed=__take.seed,t=realNow()
            walk.render()
            const submit=realNow()-t
            wait()
            views.push({mode,submit,total:realNow()-t})
            __take.seed=seed
          }
          const breakdown=[],samples=[]
          if(diagnose){
            u.nightEnabled.value=enabled
            u.nightGrid.value.copy(a);u.motionGrid.value.copy(b)
            const tex=u.nightData.value,buffer=tex.image.data,saved=buffer.slice()
            for(let i=0;i<u.nightHeaders.value*4;i+=16){
              if(buffer[i+3])samples.push([...buffer.slice(i,i+16)])
            }
            for(const mode of ['all','no glow','no walls','ranges','poles','facades','bulbs','close','far']){
              buffer.set(saved)
              lamps.forEach(o=>o.visible=mode==='all')
              for(let i=0;i<u.nightHeaders.value*4;i+=16){
                const type=Math.floor(Math.abs(buffer[i+15])*.5)
                const dist=Math.hypot(buffer[i]-280,buffer[i+2]+101)
                if(mode==='no walls')buffer[i+14]=0
                if(mode==='ranges'||mode==='poles'&&type!==0||mode==='facades'&&type!==2||
                  mode==='bulbs'&&type!==1||mode==='close'&&dist>35||mode==='far'&&dist<=35)buffer[i+7]=0
              }
              tex.needsUpdate=true
              const samples=[]
              for(let i=0;i<4;i++){
                const seed=__take.seed,t=realNow()
                walk.render();wait()
                __take.seed=seed
                if(i)samples.push(realNow()-t)
              }
              breakdown.push({mode,samples})
            }
            buffer.set(saved);tex.needsUpdate=true
          }
          return {costs,bins,rows,views,breakdown,samples,gl:gl.getError(),eye:walk.chase.camera.position.toArray()}
        }finally{meter.disconnect()}
      },{id,diagnose})
      assert.equal(stats.gl,0)
      writeFileSync(join(out,c.device+'.json'),JSON.stringify(stats))
      const median=a=>a.toSorted((x,y)=>x-y)[a.length>>1]
      if(diagnose)console.log(stats.breakdown)
      console.log(c.device,stats.eye,stats.costs,
        Object.fromEntries(['owner','update','submit','drain'].map(k=>[k,median(stats.rows.map(r=>r[k]))])),
        Object.fromEntries(['full','fixed','motion','control'].map(k=>[k,median(stats.views.filter(r=>r.mode===k).map(r=>r.total))])))
    })
  }
})
