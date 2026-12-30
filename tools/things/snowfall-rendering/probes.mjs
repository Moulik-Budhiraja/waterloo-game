import assert from 'node:assert/strict'
import {draw} from '../../../src/things/capture-harness/browser.mjs'

const near=(x,y,t=1e-6)=>assert(Math.abs(x-y)<=t,x+' != '+y)
export async function profiles(page){
  const values=await page.evaluate(()=>{
    const q=walk.snowQA,before=q.trace()
    const inputs=[{},{rate:4,temperature:-1},{index:2325},...[0,.5,1].map(gain=>({rate:1,gain})),
      {rate:.01,gain:.01},...[10461,10462,10463].map(index=>({index,rate:2.125,temperature:-2.5,speed:7.5})),
      {rate:0,snowDepthM:.05},...['icePellets','mixed','freezingRain'].map(family=>({rate:1,family})),
      {exposure:'inside'},{exposure:'covered'},{exposure:'unknown',map:false},{roof:0},{roof:-.05},
      {position:[21.5,15,21.5]},...[1.4,17.5].map(d=>({position:[0,0,-d]})),
      ...[-7.25,14.25].map(y=>({position:[0,y,-5]})),{position:[0,3,-10],roof:2},
      {eye:[0,136,0],position:[0,136,-10],twilight:.5}]
    const samples=inputs.map(input=>q.readback(input))
    let rejected=false
    try{q.probe({rate:NaN})}catch(e){rejected=e instanceof RangeError}
    if(!rejected||JSON.stringify(before)!==JSON.stringify(q.trace()))throw Error('Fixture changed live state')
    return samples
  })
  for(const sample of values){
    const expected=[...sample.colour,sample.alpha,sample.radius,sample.near*sample.far*sample.vertical*sample.flight,0,1]
    sample.gpu.forEach((v,i)=>near(v,expected[i],.001))
  }
  near(values[0].radius,.0133);near(values[0].alpha,.32445)
  near(values[1].radius,.0238);near(values[1].alpha,.63)
  near(values[2].alpha,0)
  for(const [i,v] of [0,.343,.686,.0041].entries())near(values[i+3].A,v)
  for(const [i,v] of [1,.5,0].entries()){
    near(values[i+7].M,10462.5);near(values[i+7].weight,v);near(values[i+7].radius,.014175)
  }
  for(const sample of values.slice(10,18))near(sample.alpha,0)
  near(values[18].alpha,.32445)
  assert.deepEqual(values[19].wrapped,[-21.5,-8,-21.5])
  for(const sample of values.slice(20,22))near(sample.alpha,.32445/2)
  for(const sample of values.slice(22,24))near(sample.vertical,.5)
  near(values[24].alpha,.32445)
  return values
}
export async function recovery(page,c){
  const steps=await page.evaluate(()=>{
    const q=walk.snowQA,steps=[]
    q.reset('F');q.stepTo(500)
    for(const op of [()=>q.fault('attach'),q.restart,q.stop,q.stop,q.restart,()=>q.fault('late')]){
      op()
      steps.push(q.trace())
    }
    return steps
  })
  assert.deepEqual(steps.map(s=>s.reading.ready),[false,true,false,false,true,true])
  assert.deepEqual(steps[4],steps[5])
  await page.evaluate(()=>walk.snowQA.reset('F'))
  const pairs=await costs(page,c,4650)
  const replay=await page.evaluate(()=>{
    walk.snowQA.stepTo(500);walk.snowQA.stepTo(1000)
    return walk.snowQA.trace()
  })
  return {steps,pairs,replay}
}
export async function costs(page,c,triangles){
  const pairs=[]
  for(const view of c.cameras){
    const opts={view,tick:0,control:true}
    await page.evaluate(draw,opts)
    const a=await page.evaluate(draw,opts)
    await page.evaluate(()=>walk.snowQA.mute(true))
    const b=await page.evaluate(draw,opts)
    await page.evaluate(()=>walk.snowQA.mute(false))
    assert.equal(a.calls-b.calls,view.id==='flight'?0:1)
    assert.equal(a.triangles-b.triangles,view.id==='flight'?0:triangles)
    pairs.push([a,b])
  }
  return pairs
}
