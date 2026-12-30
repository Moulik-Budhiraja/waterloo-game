import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

export async function instrument(page){
  const script=await build({entryPoints:['tools/things/performance-budget/meter.mjs'],
    bundle:true,write:false,format:'iife',globalName:'ambientMeter'})
  await page.addInitScript({content:script.outputFiles[0].text+';ambientMeter.install("ambient-m2",true);window.ambientStorage=budgetMeter.storage;ambientMeter.install("ambient-m2",false)'})
}
export async function bench(page,view,draw,out,row){
  await page.evaluate(()=>{
    const {renderer,render}=walk,gl=renderer.getContext(),v=new Uint8Array(4)
    const now=Performance.prototype.now.bind(performance)
    const elapsed={legacy:[],active:[]}
    const before=JSON.stringify([walk.crowd.selected.map(n=>[n.id,n.x,n.y,n.z,n.action]),walk.traffic.visible.map(n=>[n.id,n.x,n.z,n.s]),__take.seed])
    let mode
    window.timing={elapsed,set(m){mode=m;ambientQA.prepare({mode})},done(){
      walk.render=render
      ambientQA.prepare({})
      const after=JSON.stringify([walk.crowd.selected.map(n=>[n.id,n.x,n.y,n.z,n.action]),walk.traffic.visible.map(n=>[n.id,n.x,n.z,n.s]),__take.seed])
      if(before!==after||gl.getError())throw Error('Benchmark drift or error')
      delete window.timing
      return elapsed
    }}
    walk.render=function(){
      const start=now()
      render()
      gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,v)
      elapsed[mode].push(now()-start)
    }
  })
  const samples=[]
  for(let i=0;i<25;i++){
    const pair={}
    for(const mode of i%2?['active','legacy']:['legacy','active']){
      await page.evaluate(mode=>timing.set(mode),mode)
      const metrics=await page.evaluate(draw,{view,tick:0,control:true})
      assert.equal(metrics.draws,1)
      pair[mode]=metrics
    }
    samples.push(pair)
  }
  const elapsed=await page.evaluate(()=>timing.done())
  const rank=mode=>elapsed[mode].slice(5).sort((a,b)=>a-b)
  const legacy=rank('legacy'),active=rank('active')
  const delta=[9,18].map(i=>active[i]-legacy[i])
  const record={legacy,active,delta,samples}
  writeFileSync(join(out,row+'-'+view.id+'-timing.json'),JSON.stringify(record))
  console.log('Timing',row,view.id,legacy[9],legacy[18],active[9],active[18],delta,samples.at(-1))
  return record
}
