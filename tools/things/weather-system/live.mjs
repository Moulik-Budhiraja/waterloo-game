import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {settle} from '../../../src/things/capture-harness/browser.mjs'
import {integration} from './integration.mjs'

const Q=1791306000000,O={'*':{1:.2,2:.2,8:.6}}
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' differs from '+y)
const patch={sky:'Rain',celsius:8.8,humidityPct:95,wind:[13.4/3.6*1.5,13.4/3.6*Math.cos(270*Math.PI/180)*1.5],
  precipitation:'rain',rateMmH:(71-1.4)/13.79*.75/3,cloud:1,visibilityM:4000,storm:false}
export async function baseline(page){
  await page.evaluate(fields=>{
    walk.environmentQA.register('constant','weather-system',()=>fields)
  },patch)
}

export async function live(page,mode,c,pair,save,checkReads){
  const bound=mode==='live'
  const change=async(fn,arg)=>{
    await page.evaluate(fn,arg)
    await page.evaluate(()=>{walk.update(0,true)})
  }
  if(bound)await change(rows=>walk.weatherQA.bind(rows),O)
  else await change(()=>walk.waterloo.set({minute:780},false))
  const front=await pair('front','Rain','provider')
  const {env}=front
  near(env.rateMmH,1.261784);near(env.rain,.588166);near(env.wetness,.828166);near(env.mist,.152923)
  near(env.wind[0],5.583333);near(env.wind[1],0)
  assert.deepEqual([env.precipitation,env.snow,env.cloud,env.humidityPct,env.celsius,env.visibilityM],['rain',0,1,95,8.8,4000])
  const reverse=await pair('reverse','Rain','provider',c.cameras,true)
  assert.deepEqual(reverse.actors,front.actors)
  assert.deepEqual(reverse.env,front.env)
  if(!bound)return
  assert.deepEqual(reverse.plan,front.plan)
  await checkReads()
  const set=async(owner,values)=>change(({owner,values})=>walk.environmentQA.replacePins(owner,values),{owner,values})
  await set('debug',{precipitation:'none',rateMmH:0})
  await pair('dry','Overcast','pin')
  await set('capture',{precipitation:'snow',rateMmH:1})
  near((await pair('pin','Snow','pin')).env.snow,.546)
  await assert.rejects(set('capture',{precipitation:'none',rateMmH:1}),/Invalid environment/)
  near((await pair('rejected','Snow','pin')).env.snow,.546)
  await set('capture',null)
  await pair('debug','Overcast','pin')
  await set('debug',null)
  const recovered=await pair('recovered','Rain','provider')
  assert.deepEqual({...recovered.env,revision:env.revision},env)
  await change(()=>walk.waterloo.set({minute:780,sky:'Clear'},false))
  await pair('manual','Clear')
  await change(time=>walk.weatherQA.packet({time,source:'Open-Meteo',code:63,wind:18,direction:270,cloud:90,rate:2,celsius:6}),Q)
  await pair('packet','Clear')
  await change(()=>walk.waterloo.set({minute:780},false))
  const released=await pair('release','Rain','provider')
  assert.deepEqual(released.plan,front.plan)
  near(released.env.rateMmH,env.rateMmH)
  assert.equal(released.env.reportTime,Q)
  await change(()=>walk.weatherQA.unbind())
  await change(()=>walk.waterloo.set({minute:780,sky:'Clear'}))
  const before=await pair('check8')
  const results=await page.evaluate(integration)
  save('decisions',results)
  const after=await pair('after8')
  assert.deepEqual(after.actors,before.actors)
  assert.deepEqual(after.env,before.env)
  console.log('Projections',results.readings.length,results.history.map(x=>[x.mode,x.picnic.permit]))
  await page.evaluate(()=>__take.close())
  const views=[c.cameras[0],{id:'wide',type:'fixed',at:[169.0124,13.002,-366.311],angles:[.59,.47]}]
  const start=await page.evaluate(settle,{...c,pose:[165.0124,-371.311,1.4,.16],sky:'Rain'})
  near(start.y,6.002)
  await pair('arrival','Rain','manual',views)
  await change(rows=>walk.weatherQA.bind(rows),O)
  const plaza=await pair('plaza','Rain','provider',views)
  const contacts=()=>page.evaluate(()=>{
    const q=walk.environmentQA,s=walk.weatherQA.service,front=s.current()
    const points=[{x:165.0124,y:6.371245,z:-371.311},{x:160.98249,y:6.395088,z:-378.7517}]
    return points.map(p=>({sample:q.at(p),listener:q.probe('listener',p),phaseId:front.natural.phaseId,revision:front.revision}))
  })
  const receipts=await contacts()
  const again=await pair('observer','Rain','provider',views,true)
  assert.deepEqual(again.actors,plaza.actors)
  assert.deepEqual(await contacts(),receipts)
  for(const [i,r] of receipts.entries()){
    assert.equal(r.sample.instant,Q)
    assert.equal(r.sample.revision,r.revision)
    assert.equal(r.phaseId,plaza.plan.phases[0].id)
    assert.equal(r.sample.exposure,i?'covered':'open')
    assert.equal(r.sample.precipitation,i?'none':'rain')
    near(r.sample.rateMmH,i?0:env.rateMmH)
    near(r.listener.rain,i?0:env.rain)
  }
  // The streaming view's resident set can be smaller than the full city.
  const manifest=[...new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)].sort()
  const audit=await page.evaluate(keys=>{
    const q=walk.environmentQA,s=walk.weatherQA.service,t=walk.terrain
    const front=s.current()
    const stats=()=>[s.stats(),t.pending.size,t.ground.pages.size,__take.seed,performance.getEntriesByType('resource').length]
    const before=stats(),original=Storage.prototype.setItem,load=t.loadStart
    let writes=0,loads=0
    try{
      Storage.prototype.setItem=function(...args){writes++;return original.apply(this,args)}
      t.loadStart=function(...args){loads++;return load.apply(this,args)}
      for(const key of [...keys,...keys.slice().reverse()]){
        const [x,z]=key.split('_').map(n=>Number(n)*256+128)
        const r=q.at({x,y:0,z,enclosure:{exposure:'open'}})
        if(r.instant!==front.natural.instant||r.revision!==front.revision||r.rateMmH!==front.natural.rateMmH||
          r.precipitation!=='rain'||s.current()!==front)throw Error('Divergent tile '+key)
      }
      return {before,after:stats(),writes,loads,keys,resident:t.all.size,points:keys.length*2}
    }finally{Storage.prototype.setItem=original;t.loadStart=load}
  },manifest)
  assert.deepEqual(audit.before,audit.after)
  assert.equal(audit.writes+audit.loads,0)
  assert(audit.keys.includes('-1_-1')&&audit.keys.length===manifest.length)
  save('contacts',{receipts,audit})
  console.log('Engineering 7',receipts.map(r=>r.listener.rain),'tile samples',audit.points)
  await change(()=>walk.weatherQA.unbind())
}

export async function take(page,c,label,pair){
  const fixture={seed:17,draws:O,automatic:true}
  const options={...c,fixtures:{'environment-state':{},'game-clock':{instant:Q},'weather-system':fixture},
    wait:[...c.wait,'weather-system/published']}
  const state=()=>page.evaluate(()=>[localStorage.getItem('waterloo.atmosphere.v1'),walk.weatherQA.service.save()])
  const before=await state()
  if(label==='cancel'){
    await assert.rejects(page.evaluate(()=>capture.prepare({'weather-system':{draws:{'*':{1:1}}}},17)),/Invalid weather draw/)
    await page.evaluate(async fixtures=>{await capture.prepare(fixtures,17);capture.dispose()},options.fixtures)
  }else{
    await page.evaluate(settle,options)
    const row=await pair(label,'Rain','provider')
    assert.equal(row.capture.current.natural.phaseId,'1/17/2026-10-06/liquid')
    await page.evaluate(()=>capture.dispose())
  }
  assert.deepEqual(await state(),before)
  assert.deepEqual(await page.evaluate(()=>[walk.waterloo.choice.sky,walk.environmentQA.trace().held]),['Clear',false])
}
