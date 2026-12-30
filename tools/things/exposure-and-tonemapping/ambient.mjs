// Control for upstream surfaces. Run before assessing the display grade.
// Reuse ambient M2's exact reflection reader, warmup, ranks and thresholds.
import {reflectionRead} from '../ambient-light-and-occlusion/reflections.mjs'
import {bench} from '../ambient-light-and-occlusion/budget.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'

export async function pairedAmbient(browser,url,out){
  const c=select('design/specs/capture-harness.md','quad')
  const [june,winter]=['2026-06-21','2026-12-21']
  const settings=[[june,'13:24'],[june,'13:24','Overcast'],[june,'13:24','Rain'],
    [june,'23:00','Rain'],[winter,'12:20','Snow'],[june,'13:24']]
  const cameras=[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[32.8,6.7,-48.8],angles:[.25,.28]},
    {id:'rack',type:'fixed',at:[33.695,4.3,-56.772],angles:[.463022251,.19]}]
  const high={id:'high',type:'fixed',at:[32,155,-54],angles:[0,Math.PI/2]}
  Object.assign(c,{ticks:1,inputs:[],stills:[0],level:'ground',pose:[34.586905,-52.74677,.463022251,.22],
    when:june+'T13:24:00-04:00',cameras})
  c.wait.push('environment-state/published','time-of-day-lighting/applied','ambient-light-and-occlusion/applied','exposure-and-tonemapping/ready')
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const results=[],timing=[],lensTiming=[]
  try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.addInitScript({content:'window.drawTake='+draw.toString()})
    await page.goto(url+'?qa',{timeout:120000})
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:240000})
    async function pin(row){
      const [date,time,sky='Clear']=settings[row]
      const instant=Date.parse(date+'T'+time+':00'+(date===june?'-04:00':'-05:00'))
      const global={sky,cloud:+(sky!=='Clear'),storm:false,precipitation:sky==='Rain'?'rain':sky==='Snow'?'snow':'none',
        rateMmH:['Rain','Snow'].includes(sky)?3.6792175370199374:0,snowDepthM:sky==='Snow'?.05:0,wetness:+(sky==='Rain'),wind:[0,0]}
      const fixtures={'game-clock':{instant},'environment-state':{global}}
      if(!row)await page.evaluate(settle,{...c,fixtures})
      else await page.evaluate(async({fixtures,sky,wait,seed})=>{
        await capture.prepare(fixtures,seed)
        walk.clockQA.pin(fixtures['game-clock'].instant,sky)
        walk.update(0,true);await capture.ready(wait);await __take.drain()
      },{fixtures,sky,wait:c.wait,seed:c.seed})
      await page.evaluate(()=>exposureQA.reset())
      await page.evaluate(boundary,{views:[...cameras,high],tick:0})
    }
    for(const row of settings.keys()){
      await pin(row)
      for(const view of cameras){
        const pair={row,view:view.id}
        for(const legacy of [true,false]){
          await page.evaluate(v=>exposureQA.legacy(v),legacy)
          await page.evaluate(draw,{view,tick:0,control:true})
          const read=await page.evaluate(reflectionRead,{view,row})
          assert.equal(read.gl,0)
          pair[legacy?'before':'after']=read.picks.map(({c,xy,gpu,gpuError,error})=>({c,xy,gpu,gpuError,error}))
        }
        results.push(pair)
        writeFileSync(join(out,'reflections.json'),JSON.stringify(results))
        assert.deepEqual(pair.after,pair.before)
        console.log('Pre-grade match',row,view.id,pair.after.map(p=>p.gpuError))
      }
    }
    const all=results.flatMap(p=>p.after).map(p=>p.gpuError).filter(Number.isFinite)
    assert.equal(all.length,54)
    const report={samples:all.length,over:all.filter(x=>x>.02).length,worst:Math.max(...all),timing,lensTiming}
    const snapshot=()=>writeFileSync(join(out,'ambient-summary.json'),JSON.stringify(report))
    snapshot()
    console.log('Pre-grade control',report.samples,report.over,report.worst)
    // Reapply the rainy 23:00 snapshot independently after the six
    // reflection settings. Timing must not affect the reflection reads.
    await pin(3)
    for(const view of [cameras[0],cameras[1],high]){
      const measured=await page.evaluate(timeLens,view)
      lensTiming.push(measured)
      snapshot()
      console.log('Lens overhead',view.id,measured.delta)
    }
    await page.evaluate(()=>exposureQA.reset())
    for(const legacy of [true,false]){
      await page.evaluate(v=>exposureQA.legacy(v),legacy)
      for(const view of [cameras[0],cameras[1],high]){
        const {delta}=await bench(page,view,draw,out,legacy?'baseline':'hdr')
        timing.push({legacy,view:view.id,delta,within:delta[0]<=3&&delta[1]<=5})
        snapshot()
      }
    }
    console.log('Ambient control',JSON.stringify(report))
    await page.evaluate(()=>{__take.close();capture.dispose()})
  }finally{await page.context().close()}
}

// Hold ambient ON in both draws. Keep both screens warm, progress only
// the lens sample time, alternate order, and synchronize after display.
// bench() above instead switches ambient within a fixed lens.
function timeLens(view){
  const gl=walk.renderer.getContext(),now=Performance.prototype.now.bind(performance)
  const samples={legacy:[],hdr:[]},rgb=new Uint8Array(4),q=exposureQA
  const seed=__take.seed
  q.reset()
  try{
    for(let i=0;i<25;i++)for(const legacy of i%2?[false,true]:[true,false]){
      q.legacy(legacy,true)
      const start=now()
      const {draws}=drawTake({view,tick:i,control:true})
      gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgb)
      const elapsed=now()-start
      if(draws!==1||gl.getError()||seed!==__take.seed)throw Error('Unstable lens benchmark')
      if(!legacy&&q.state(view.id).serial!==i+1)throw Error('Benchmark skipped meter')
      if(i>=5)samples[legacy?'legacy':'hdr'].push(elapsed)
    }
    const ranks=values=>[9,18].map(i=>[...values].sort((a,b)=>a-b)[i])
    const legacy=ranks(samples.legacy),hdr=ranks(samples.hdr)
    return {view:view.id,samples,legacy,hdr,delta:hdr.map((v,i)=>v-legacy[i])}
  }finally{q.legacy(false);q.reset()}
}
