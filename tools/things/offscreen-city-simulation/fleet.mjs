import assert from 'node:assert/strict'
import {avenue} from './audit.mjs'

const median=ms=>[...ms].sort((a,b)=>a-b)[5]
// Called only after frame 30, in the continuous run. The capture harness
// pins performance.now, so read the original browser timer for both tests.
export async function measure(page,epoch,json){
 const points=await page.evaluate(()=>[850,860,870].map(s=>walk.traffic.lanes[9].at(s)))
 const lane=avenue(points,false)
 const rows=[]
 for(const wide of [false,true]){
  const geometry=await page.evaluate(async({wide,lane,epoch})=>{
   const {cityServices:qa,chase,traffic}=walk
   await qa.reset({epoch,edges:lane.edges,observer:lane.goal})
   const cam=chase.camera
   if(wide){cam.position.set(508,22,-265);cam.rotation.set(-.45,2.08,0,'YXZ')}
   cam.updateMatrixWorld();walk.render()
   const timer=Performance.prototype.now.bind(performance),times=[]
   const road=traffic.lanes[9]
   let sum=0
   for(let i=0;i<11;i++){
    const at=timer()
    for(let j=0;j<500;j++)for(let k=0;k<256;k++)sum+=road.at(850+k/16)[0]
    times.push(timer()-at)
   }
   const {calls,triangles}=walk.renderer.info.render
   return {times,sum,calls,triangles}
  },{wide,lane,epoch})
  assert(geometry.sum>0)
  for(const count of [0,256,4096]){
   const batches=[]
   for(let i=0;i<11;i++){
    let timer
    try{
     const result=await Promise.race([page.evaluate(n=>walk.cityServices.fleet(n),count),
      new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('Fleet batch timeout')),90000))])
     assert.equal(result.arrivals,count);assert.equal(result.sum,count*852.5)
     assert.equal(result.inspections,500);assert.equal(result.samples,0)
     if(i)assert.deepEqual(result.retained,batches[0].retained)
     batches.push(result)
    }finally{clearTimeout(timer)}
   }
   const after=await page.evaluate(()=>{
    walk.render()
    const {calls,triangles}=walk.renderer.info.render
    return {calls,triangles}
   })
   assert.equal(after.calls,geometry.calls);assert.equal(after.triangles,geometry.triangles)
   const ms=median(batches.map(b=>b.ms))
   rows.push({wide,count,ms,geometry,reference:median(geometry.times),batches,after})
   json('fleet',rows)
   console.log('9',wide?'wide':'chase',count,'median',ms,'ms, geometry',median(geometry.times))
  }
 }
 await page.evaluate(()=>walk.cityServices.stop())
 assert(rows.every(r=>r.ms>0&&r.ms<=50),'Fleet median outside budget')
}
