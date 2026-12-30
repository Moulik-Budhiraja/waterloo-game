import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {draw} from '../../../src/things/capture-harness/browser.mjs'

export async function roadChecks(page,id){
  return page.evaluate(async id=>{
    const q=walk.iceQA,g=walk.plan.terrain.surfaces
    const hit=id==='D'?g.groundAt(960,474,'deck-2'):g.groundAt(76,-300)
    const strip={yaw:.68,from:-3,to:13,left:-3,right:3}
    const road={x:76,z:-300,bounds:[65,-313,82,-295],strip}
    const rows=[]
    for(const L of [0,.25])for(const mode of id==='D'?['clear']:['clear','glass','opaque']){
      q.reset(id,'Clear');q.shadeRay(mode)
      q.force({...id==='D'?{level:'deck-2',bounds:[955,469,965,479]}:road,L})
      q.advanceFilm(1800);await q.ready()
      const {I,H,contactC,part,level,family,triangle}=q.probe(hit)
      const expected=!L?0:id==='D'?1:mode==='opaque'?.5:0
      if(H!==expected||I!==.25*expected||q.probe(hit).L!==L-I)throw Error(JSON.stringify({mode,L,I,H,contactC,hit}))
      rows.push({mode,initial:L,I,H,L:q.probe(hit).L,contactC,part,level,family,triangle})
    }
    const ground=g.groundAt(960,474)
    if(id==='D'&&(ground||hit.material!=='wood'||hit.code!==3||hit.triangle!=='deck-2/2902'))throw Error('Wrong deck')
    if(id==='R')for(const d of [-2,0,2,4,6,8,10,12])for(const t of [-1,0,1]){
      const h=g.groundAt(76-d*Math.sin(.68)+t*Math.cos(.68),-300-d*Math.cos(.68)-t*Math.sin(.68))
      if(!h||h.part!=='line-5043'||h.code!==5||q.probe(h).H!==.5)throw Error('Road hole '+[d,t,h?.part,q.probe(h)?.H])
    }
    const before=q.trace()
    const ticket=g.world.previewPage(id==='D'?'0_-2':'3_1')
    try{await ticket.staged}finally{ticket.cancel()}
    const unchanged=JSON.stringify(before)===JSON.stringify(q.trace())
    if(!unchanged)throw Error('Preview wrote ice')
    return {rows,unchanged,before,hit,ground}
  },id)
}

export async function drive(page,dir,pose,views){
  const runs=[]
  async function shots(name){
    for(const view of views){
      const {png}=await page.evaluate(draw,{view,tick:0})
      const path=join(dir,name+'-'+view.id+'.png')
      if(png)writeFileSync(path,Buffer.from(png,'base64'))
      else await page.screenshot({path})
    }
  }
  for(const trial of ['dry','ice','left','traffic-dry','traffic-ice']){
    const start=await page.evaluate(async({pose,trial})=>{
      const lab=walk.bodyLab,h=walk.handling,q=walk.iceQA,env=walk.environmentQA
      env.release()
      await lab.reset(pose,17)
      lab.traceSteps(false)
      walk.waterloo.set({sky:'Clear',minute:780})
      const global={wind:[0,0],celsius:0,humidityPct:100,precipitation:'none',rateMmH:0}
      await capture.prepare({'environment-state':{global}},17)
      env.refresh()
      walk.update(0,true)
      await capture.prepare({'surface-weather-layer':{row:'Clear'},'ice-and-black-ice':{letter:'R',weather:'Clear'}},17)
      await capture.ready(['environment-state/published','surface-weather-layer/committed','ice-and-black-ice/committed'])
      q.shadeRay('clear')
      if(!trial.endsWith('dry'))q.force({I:.25,x:76,z:-300,bounds:[65,-313,82,-295],
        strip:{yaw:.68,from:-3,to:13,left:-3,right:trial==='left'?0:3}})
      await q.ready()
      q.car(trial.startsWith('traffic'))
      lab.advance(1,60)
      h.start()
      return h.read('ice-car')
    },{pose,trial})
    if(trial==='ice'||trial==='dry')await shots(trial+'-start')
    const result=await page.evaluate(()=>{
      const lab=walk.bodyLab,h=walk.handling
      lab.advance(.5,60)
      const after=h.read('ice-car'),{samples}=h.trace('ice-car')
      const loaded=samples.find(v=>v.wheels.every(w=>w.load>0))
      return {after,loaded,orientations:samples.map(s=>s.orientation)}
    })
    if(trial==='ice'||trial==='dry')await shots(trial+'-half')
    const end=await page.evaluate(()=>{
      walk.bodyLab.advance(.5,60)
      walk.bodyLab.advance(.1,60)
      const end=walk.handling.read('ice-car')
      walk.handling.clear()
      return end
    })
    const {after,loaded}=result
    const distance=(start.position[0]-after.position[0])*Math.sin(.68)+(start.position[2]-after.position[2])*Math.cos(.68)
    runs.push({trial,start,...result,end,distance})
    writeFileSync(join(dir,'brakes.json'),JSON.stringify(runs,null,2)+'\n')
    console.log('Braking',trial,distance,after.speed,loaded?.wheels.map(w=>w.target))
  }
  for(const {trial,start,loaded,orientations} of runs){
    assert.ok(start.wheels.every(w=>!w.load))
    assert.ok(loaded)
    assert.deepEqual(loaded.wheels.map(w=>w.target),trial==='left'?[.12,1,.12,1]:Array(4).fill(trial.endsWith('dry')?1:.12))
    for(let i=1;i<orientations.length;i++)assert.ok(Math.abs(orientations[i].reduce((s,x,j)=>s+x*orientations[i-1][j],0))>.99)
  }
  for(const i of [0,3]){
    assert.ok(runs[i+1].distance>runs[i].distance)
    assert.ok(runs[i+1].after.speed>runs[i].after.speed)
  }
}

export async function audit(page,dir,reverse){
  const report=await page.evaluate(async reverse=>{
    const q=walk.iceQA,g=walk.plan.terrain.surfaces
    q.reset('E','Clear')
    q.shadeRay('clear')
    q.force({bounds:[162,-371.5,168.25,-371.25],I:.25})
    await q.ready()
    const strip=[]
    for(let i=0;i<25;i++){
      const hit=g.groundAt(162.125+i*.25,-371.375)
      strip.push([hit?.part,q.probe(hit)?.H,hit&&walk.surfaceWeatherQA.worldDiagnostic(hit).ice])
    }
    const bindings=q.bindings()
    const result=await q.scan(reverse)
    return {result,strip,bindings}
  },reverse)
  writeFileSync(join(dir,'scan.json'),JSON.stringify(report,null,2)+'\n')
  const {pages,levels,sources,additionalHandles,retained}=report.result
  console.log('Scan',Object.keys(pages).length,Object.keys(levels).length,Object.keys(sources).length,additionalHandles,retained)
  assert.equal(Object.keys(pages).length,141)
  assert.equal(Object.keys(levels).length,8)
  assert.equal(Object.keys(sources).length,73)
  assert.equal(additionalHandles,0)
  assert.equal(retained,0)
  assert.ok(report.strip.every(([,a,b])=>a===1&&Math.abs(b-1)<.005))
}
